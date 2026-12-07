import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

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
  webhookSecret: string;
  users: StoredUser[];
  payments: StoredPayment[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

let writeQueue: Promise<void> = Promise.resolve();

function hashPasswordSync(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function createInitialStore(): StoreData {
  const adminEmail = (
    process.env.ADMIN_EMAIL || "dharam.mehra@shivkatha.local"
  )
    .trim()
    .toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || "ShivAdmin@11";
  const salt = crypto.randomBytes(16).toString("hex");

  return {
    sessionSecret:
      process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"),
    webhookSecret:
      process.env.WEBHOOK_SECRET || crypto.randomBytes(20).toString("hex"),
    users: [
      {
        id: crypto.randomUUID(),
        name: "Dharam Mehra (Owner)",
        email: adminEmail,
        phone: "",
        passwordHash: hashPasswordSync(adminPass, salt),
        passwordSalt: salt,
        role: "admin",
        unlocked: true,
        unlockedAt: new Date().toISOString(),
        qrRefCode: "SKADMIN11",
        createdAt: new Date().toISOString(),
      },
    ],
    payments: [],
  };
}

export async function readStore(): Promise<StoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as StoreData;
    if (
      !parsed.sessionSecret ||
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.payments)
    ) {
      throw new Error("Invalid store shape");
    }
    if (!parsed.webhookSecret) {
      parsed.webhookSecret =
        process.env.WEBHOOK_SECRET || crypto.randomBytes(20).toString("hex");
      await writeStoreInternal(parsed);
    }
    return parsed;
  } catch {
    const initial = createInitialStore();
    await writeStoreInternal(initial);
    return initial;
  }
}

async function writeStoreInternal(data: StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  await fs.rename(tmpPath, STORE_PATH);
}

export async function mutateStore<T>(
  mutator: (store: StoreData) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const task = writeQueue.then(async () => {
    const store = await readStore();
    result = await mutator(store);
    await writeStoreInternal(store);
  });
  writeQueue = task.catch(() => {});
  await task;
  return result;
}
