import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentStoredUser, toPublicUser } from "@/lib/server/auth";
import { mutateStore } from "@/lib/server/store";
import {
  extractPaymentSignalsFromText,
  KATHA_UNLOCK_AMOUNT_INR,
} from "@/lib/server/upi";

export async function POST(req: NextRequest) {
  const user = await getCurrentStoredUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to submit your GPay payment details." },
      { status: 401 }
    );
  }

  if (user.unlocked || user.role === "admin") {
    return NextResponse.json({
      message: "Your account already has full access to all 20 Kathas.",
      user: await toPublicUser(user),
    });
  }

  try {
    const body = await req.json();
    const rawUtr = typeof body?.utr === "string" ? body.utr.trim() : "";
    const smsText = typeof body?.smsText === "string" ? body.smsText.trim() : "";

    const signals = extractPaymentSignalsFromText(smsText);
    const cleanedUtr = rawUtr.replace(/\D/g, "");
    const resolvedUtr = /^\d{12}$/.test(cleanedUtr)
      ? cleanedUtr
      : signals.utrs[0] || "";

    if (!resolvedUtr && smsText.length < 10) {
      return NextResponse.json(
        {
          error:
            "Please enter your 12-digit UPI Ref / UTR number or paste the full GPay / bank confirmation message.",
        },
        { status: 400 }
      );
    }

    if (cleanedUtr && !/^\d{12}$/.test(cleanedUtr)) {
      return NextResponse.json(
        { error: "UPI Ref / UTR number must be exactly 12 digits." },
        { status: 400 }
      );
    }

    const payment = await mutateStore((store) => {
      if (resolvedUtr) {
        const duplicate = store.payments.find(
          (p) =>
            p.utr === resolvedUtr &&
            p.userId !== user.id &&
            p.status !== "rejected"
        );
        if (duplicate) {
          throw new Error("UTR_DUPLICATE");
        }
      }

      const record = {
        id: crypto.randomUUID(),
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        qrRefCode: user.qrRefCode,
        amountInr: KATHA_UNLOCK_AMOUNT_INR,
        utr: resolvedUtr || "SMS-SUBMITTED",
        userSmsText: smsText.slice(0, 600),
        status: "pending" as const,
        createdAt: new Date().toISOString(),
      };
      store.payments.push(record);
      return record;
    });

    return NextResponse.json({
      payment,
      user: await toPublicUser(user),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UTR_DUPLICATE") {
      return NextResponse.json(
        { error: "This UTR number has already been submitted by another account." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Unable to submit payment details right now." },
      { status: 500 }
    );
  }
}
