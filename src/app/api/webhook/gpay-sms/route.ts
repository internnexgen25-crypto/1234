import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { readStore } from "@/lib/server/store";
import { verifyAndUnlockFromSms } from "@/lib/server/verify-sms";

function secretsMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Automated Webhook for Android SMS Forwarder / MacroDroid / Tasker.
 * Receives incoming HDFC / GPay credit notifications and auto-unlocks matching accounts.
 */
export async function POST(req: NextRequest) {
  try {
    const store = await readStore();
    const expectedSecret = process.env.WEBHOOK_SECRET || store.webhookSecret;

    const headerSecret =
      req.headers.get("x-webhook-secret") ||
      req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
      "";

    const body = await req.json().catch(() => ({}));
    const bodySecret = typeof body?.secret === "string" ? body.secret : "";
    const provided = headerSecret || bodySecret;

    if (!secretsMatch(provided, expectedSecret)) {
      return NextResponse.json({ error: "Unauthorized webhook secret." }, { status: 401 });
    }

    const smsMessage = [
      body?.message,
      body?.text,
      body?.body,
      body?.sms,
      body?.notification,
    ]
      .find((v) => typeof v === "string" && v.trim().length > 0)
      ?.trim() || "";

    if (!smsMessage) {
      return NextResponse.json(
        { error: "Missing SMS/notification message text." },
        { status: 400 }
      );
    }

    const result = await verifyAndUnlockFromSms(smsMessage, "auto-sms-webhook");
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    if (err instanceof Error && err.message === "NO_SIGNALS") {
      return NextResponse.json(
        { ok: true, ignored: true, reason: "No 12-digit UTR or SK ref found in message." },
        { status: 200 }
      );
    }
    if (err instanceof Error && err.message === "AMOUNT_MISMATCH") {
      return NextResponse.json(
        { ok: true, ignored: true, reason: "Message amount did not match ₹11." },
        { status: 200 }
      );
    }
    return NextResponse.json(
      { error: "Webhook processing error." },
      { status: 500 }
    );
  }
}
