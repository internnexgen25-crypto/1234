import crypto from "node:crypto";
import { mutateStore } from "./store";
import { extractPaymentSignalsFromText, KATHA_UNLOCK_AMOUNT_INR } from "./upi";

export interface SmsVerificationResult {
  signals: {
    utrs: string[];
    refCodes: string[];
    hasAmount11: boolean;
  };
  matchedPaymentsCount: number;
  unlockedUsers: string[];
}

/**
 * Shared server-side verifier used by both the Admin Console and the automated
 * phone SMS / GPay notification webhook (`/api/webhook/gpay-sms`).
 */
export async function verifyAndUnlockFromSms(
  smsMessage: string,
  reviewerLabel: string
): Promise<SmsVerificationResult> {
  const signals = extractPaymentSignalsFromText(smsMessage);
  if (signals.utrs.length === 0 && signals.refCodes.length === 0) {
    throw new Error("NO_SIGNALS");
  }

  // If the SMS mentions a specific rupee amount, ensure ₹11 is present (avoid unlocking on a ₹1 test)
  const mentionsAnyRupee = /(?:rs\.?|inr|₹)\s*\d+/i.test(smsMessage);
  if (mentionsAnyRupee && !signals.hasAmount11) {
    throw new Error("AMOUNT_MISMATCH");
  }

  return mutateStore((store) => {
    const matchedPayments: string[] = [];
    const unlockedUsers: string[] = [];

    for (const p of store.payments) {
      if (p.status !== "pending") continue;
      const utrMatch = signals.utrs.includes(p.utr);
      const refMatch = signals.refCodes.includes(p.qrRefCode.toUpperCase());
      if (utrMatch || refMatch) {
        p.status = "approved";
        p.adminSmsMatch = smsMessage.slice(0, 600);
        p.reviewedAt = new Date().toISOString();
        p.reviewedBy = reviewerLabel;
        p.note = `Verified via ${reviewerLabel}`;
        matchedPayments.push(p.id);

        const usr = store.users.find((u) => u.id === p.userId);
        if (usr) {
          usr.unlocked = true;
          usr.unlockedAt = new Date().toISOString();
          unlockedUsers.push(usr.email);
        }
      }
    }

    // Also auto-unlock directly if the bank/GPay message contains the unique per-account SK reference code
    for (const ref of signals.refCodes) {
      const usr = store.users.find(
        (u) => u.qrRefCode.toUpperCase() === ref && !u.unlocked
      );
      if (usr) {
        usr.unlocked = true;
        usr.unlockedAt = new Date().toISOString();
        unlockedUsers.push(usr.email);

        if (!store.payments.some((p) => p.userId === usr.id && p.status === "approved")) {
          store.payments.push({
            id: crypto.randomUUID(),
            userId: usr.id,
            userEmail: usr.email,
            userName: usr.name,
            qrRefCode: usr.qrRefCode,
            amountInr: KATHA_UNLOCK_AMOUNT_INR,
            utr: signals.utrs[0] || "AUTO-SMS-REF",
            userSmsText: "",
            adminSmsMatch: smsMessage.slice(0, 600),
            status: "approved",
            note: `Auto-unlocked via ${reviewerLabel} (${ref})`,
            createdAt: new Date().toISOString(),
            reviewedAt: new Date().toISOString(),
            reviewedBy: reviewerLabel,
          });
        }
      }
    }

    return {
      signals,
      matchedPaymentsCount: matchedPayments.length,
      unlockedUsers: Array.from(new Set(unlockedUsers)),
    };
  });
}
