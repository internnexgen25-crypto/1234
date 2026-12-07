import { NextRequest, NextResponse } from "next/server";
import {
  createUserAccount,
  getEffectiveSessionSecret,
  setSessionCookieOnResponse,
  signSessionToken,
  toPublicUser,
} from "@/lib/server/auth";
import { readStore } from "@/lib/server/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const user = await createUserAccount({ name, email, phone, password });
    const store = await readStore();
    const token = signSessionToken(
      user.id,
      getEffectiveSessionSecret(store.sessionSecret)
    );
    const cookieSpec = setSessionCookieOnResponse(token);
    const publicUser = await toPublicUser(user);

    const res = NextResponse.json({ user: publicUser }, { status: 201 });
    res.cookies.set(cookieSpec.name, cookieSpec.value, cookieSpec.options);
    return res;
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
