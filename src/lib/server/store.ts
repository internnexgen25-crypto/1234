import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Pool } from "pg";

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  passwordSalt: string;
  role: "user" | "admin";
  unlocked: boolean;
  unlockedAt?: string;
  qrRefCode: string;
  createdAt: string;
}

export interface StoredPayment {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  qrRefCode: string;
  amountInr: number;
  utr: string;
  userSmsText: string;
  adminSmsMatch?: string;
  status: "pending" | "approved" | "rejected";
  note?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface StoreData {
  sessionSecret: string;
  users: StoredUser[];
  payments: StoredPayment[];
}

let writeQueue: Promise<void> = Promise.resolve();
let pgPool: Pool | null = null;
let pgBootstrapped = false;

export function getConfiguredAdminCreds(): { email: string; password: string } {
  const email = (
    process.env.ADMIN_EMAIL || "dharam.mehra@shivkatha.local"
  )
    .trim()
    .toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || "ShivAdmin@11").trim();
  return { email, password };
}

function hashPasswordSync(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function createAdminUser(): StoredUser {
  const { email, password } = getConfiguredAdminCreds();
  const salt = crypto.randomBytes(16).toString("hex");
  return {
    id: crypto.randomUUID(),
    name: "Dharam Mehra (Owner)",
    email,
    phone: "",
    passwordHash: hashPasswordSync(password, salt),
    passwordSalt: salt,
    role: "admin",
    unlocked: true,
    unlockedAt: new Date().toISOString(),
    qrRefCode: "SKADMIN11",
    createdAt: new Date().toISOString(),
  };
}

function createInitialStore(): StoreData {
  const fallbackSeed =
    process.env.SESSION_SECRET?.trim() ||
    (process.env.VERCEL
      ? crypto
          .createHash("sha256")
          .update(
            `shivkatha:${process.env.ADMIN_EMAIL || ""}:${process.env.ADMIN_PASSWORD || "ShivAdmin@11"}`
          )
          .digest("hex")
      : crypto.randomBytes(32).toString("hex"));

  return {
    sessionSecret: fallbackSeed,
    users: [createAdminUser()],
    payments: [],
  };
}

/**
 * Ensures an owner admin exists and stays synced with ADMIN_EMAIL / ADMIN_PASSWORD env vars.
 */
function ensureAdminAccount(store: StoreData): boolean {
  const { email, password } = getConfiguredAdminCreds();
  const existingAdmin = store.users.find((u) => u.role === "admin");

  if (!existingAdmin) {
    store.users.push(createAdminUser());
    return true;
  }

  let changed = false;
  if (existingAdmin.email !== email) {
    existingAdmin.email = email;
    changed = true;
  }
  if (!existingAdmin.passwordSalt || !existingAdmin.passwordHash) {
    const salt = crypto.randomBytes(16).toString("hex");
    existingAdmin.passwordSalt = salt;
    existingAdmin.passwordHash = hashPasswordSync(password, salt);
    changed = true;
  } else {
    // Verify if env password changed; if so, update hash so Vercel env updates take effect immediately
    const computed = crypto.scryptSync(password, existingAdmin.passwordSalt, 64);
    const expected = Buffer.from(existingAdmin.passwordHash, "hex");
    const matches =
      computed.length === expected.length &&
      crypto.timingSafeEqual(computed, expected);
    if (!matches) {
      const salt = crypto.randomBytes(16).toString("hex");
      existingAdmin.passwordSalt = salt;
      existingAdmin.passwordHash = hashPasswordSync(password, salt);
      changed = true;
    }
  }

  if (!existingAdmin.unlocked) {
    existingAdmin.unlocked = true;
    changed = true;
  }
  return changed;
}

function getPool(): Pool | null {
  const rawUrl = process.env.DATABASE_URL?.trim();
  if (!rawUrl) return null;
  if (!pgPool) {
    const isLocal = rawUrl.includes("localhost") || rawUrl.includes("127.0.0.1");
    // Strip sslmode from URL so our explicit ssl config applies reliably across pg drivers
    const cleanUrl = rawUrl.replace(/([?&])sslmode=[^&]+&?/i, "$1").replace(/[?&]$/, "");
    pgPool = new Pool({
      connectionString: cleanUrl,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
      connectionTimeoutMillis: 8000,
    });
  }
  return pgPool;
}

async function ensurePgBootstrapped(pool: Pool): Promise<void> {
  if (pgBootstrapped) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sk_state (
      id TEXT PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  const res = await pool.query(`SELECT payload FROM sk_state WHERE id = 'main'`);
  if (res.rowCount === 0) {
    const initial = createInitialStore();
    await pool.query(
      `INSERT INTO sk_state (id, payload) VALUES ('main', $1::jsonb) ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(initial)]
    );
  }
  pgBootstrapped = true;
}

async function resolveStoreFilePath(): Promise<string> {
  const localDir = path.join(process.cwd(), "data");
  try {
    await fs.mkdir(localDir, { recursive: true });
    return path.join(localDir, "store.json");
  } catch {
    const tmpDir = path.join(os.tmpdir(), "shivkatha-data");
    await fs.mkdir(tmpDir, { recursive: true });
    return path.join(tmpDir, "store.json");
  }
}

async function readFileStore(): Promise<StoreData> {
  const storePath = await resolveStoreFilePath();
  try {
    const raw = await fs.readFile(storePath, "utf-8");
    const parsed = JSON.parse(raw) as StoreData;
    if (
      !parsed.sessionSecret ||
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.payments)
    ) {
      throw new Error("Invalid store shape");
    }
    if (ensureAdminAccount(parsed)) {
      await writeFileStore(parsed);
    }
    return parsed;
  } catch {
    const initial = createInitialStore();
    await writeFileStore(initial);
    return initial;
  }
}

async function writeFileStore(data: StoreData): Promise<void> {
  const storePath = await resolveStoreFilePath();
  const tmpPath = `${storePath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmpPath, storePath);
}

export async function readStore(): Promise<StoreData> {
  const pool = getPool();
  if (pool) {
    await ensurePgBootstrapped(pool);
    const res = await pool.query(`SELECT payload FROM sk_state WHERE id = 'main'`);
    const payload = res.rows[0]?.payload as StoreData | undefined;
    if (payload) {
      if (ensureAdminAccount(payload)) {
        await pool.query(
          `UPDATE sk_state SET payload = $1::jsonb, updated_at = NOW() WHERE id = 'main'`,
          [JSON.stringify(payload)]
        );
      }
      return payload;
    }
    const initial = createInitialStore();
    await pool.query(
      `INSERT INTO sk_state (id, payload) VALUES ('main', $1::jsonb) ON CONFLICT (id) DO NOTHING`,
      [JSON.stringify(initial)]
    );
    return initial;
  }
  return readFileStore();
}

export async function mutateStore<T>(
  mutator: (store: StoreData) => T | Promise<T>
): Promise<T> {
  const pool = getPool();
  if (pool) {
    await ensurePgBootstrapped(pool);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const res = await client.query(
        `SELECT payload FROM sk_state WHERE id = 'main' FOR UPDATE`
      );
      const store = (res.rows[0]?.payload as StoreData) || createInitialStore();
      ensureAdminAccount(store);
      const result = await mutator(store);
      await client.query(
        `UPDATE sk_state SET payload = $1::jsonb, updated_at = NOW() WHERE id = 'main'`,
        [JSON.stringify(store)]
      );
      await client.query("COMMIT");
      return result;
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  let result!: T;
  const task = writeQueue.then(async () => {
    const store = await readFileStore();
    result = await mutator(store);
    await writeFileStore(store);
  });
  writeQueue = task.catch(() => {});
  await task;
  return result;
}
