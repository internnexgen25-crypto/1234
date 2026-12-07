import { NextRequest, NextResponse } from "next/server";
import {
  getEffectiveSessionSecret,
  setSessionCookieOnResponse,
  signSessionToken,
  toPublicUser,
  verifyPassword,
} from "@/lib/server/auth";
import { readStore } from "@/lib/server/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const store = await readStore();
    const user = store.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = signSessionToken(
      user.id,
      getEffectiveSessionSecret(store.sessionSecret)
    );
    const cookieSpec = setSessionCookieOnResponse(token);
    const publicUser = await toPublicUser(user);

    const res = NextResponse.json({ user: publicUser });
    res.cookies.set(cookieSpec.name, cookieSpec.value, cookieSpec.options);
    return res;
  } catch (err) {
    console.error("[api/auth/login] error:", err);
    const msg =
      err instanceof Error &&
      /connect|ENOTFOUND|ECONNREFUSED|timeout|password authentication|database/i.test(
        err.message
      )
        ? "Database connection failed. Check DATABASE_URL in your Vercel environment variables."
        : "Unable to sign in right now.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
