import crypto from "node:crypto";
import { cookies } from "next/headers";
import { PublicUser } from "@/types/katha";
import { mutateStore, readStore, StoredUser } from "./store";

export const SESSION_COOKIE_NAME = "shivkatha_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30;

export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

export function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): boolean {
  if (!password || !salt || !expectedHash) return false;
  try {
    const computed = crypto.scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expectedHash, "hex");
    if (computed.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(computed, expectedBuf);
  } catch {
    return false;
  }
}

export function getEffectiveSessionSecret(storeSecret: string): string {
  return process.env.SESSION_SECRET?.trim() || storeSecret;
}

export function signSessionToken(userId: string, secret: string): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SEC;
  const payload = `${userId}.${exp}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: string,
  secret: string
): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expStr, sigHex] = parts;
  const exp = Number(expStr);
  if (!userId || !Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return null;
  }
  const payload = `${userId}.${expStr}`;
  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  const sigBuf = Buffer.from(sigHex, "hex");
  const expBuf = Buffer.from(expectedHex, "hex");
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return userId;
}

export async function getCurrentStoredUser(): Promise<StoredUser | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const store = await readStore();
    const secret = getEffectiveSessionSecret(store.sessionSecret);
    const userId = verifySessionToken(token, secret);
    if (!userId) return null;

    return store.users.find((u) => u.id === userId) ?? null;
  } catch {
    return null;
  }
}

export async function toPublicUser(user: StoredUser): Promise<PublicUser> {
  const store = await readStore();
  const userPayments = store.payments
    .filter((p) => p.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const latest = userPayments[0];

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    unlocked: user.unlocked || user.role === "admin",
    qrRefCode: user.qrRefCode,
    latestPaymentStatus: latest ? latest.status : "none",
    latestPaymentUtr: latest?.utr,
    latestPaymentNote: latest?.note,
  };
}

export function setSessionCookieOnResponse(
  token: string
): { name: string; value: string; options: Record<string, unknown> } {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SEC,
      secure: process.env.NODE_ENV === "production",
    },
  };
}

export async function generateUniqueQrRefCode(): Promise<string> {
  const store = await readStore();
  const existing = new Set(store.users.map((u) => u.qrRefCode));
  for (let i = 0; i < 20; i++) {
    const candidate = `SK${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    if (!existing.has(candidate)) return candidate;
  }
  return `SK${Date.now().toString(36).toUpperCase()}`;
}

export async function createUserAccount(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<StoredUser> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const { salt, hash } = hashPassword(input.password);
  const qrRefCode = await generateUniqueQrRefCode();

  return mutateStore((store) => {
    if (store.users.some((u) => u.email === normalizedEmail)) {
      throw new Error("EMAIL_EXISTS");
    }
    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      email: normalizedEmail,
      phone: input.phone.trim(),
      passwordHash: hash,
      passwordSalt: salt,
      role: "user",
      unlocked: false,
      qrRefCode,
      createdAt: new Date().toISOString(),
    };
    store.users.push(newUser);
    return newUser;
  });
}
