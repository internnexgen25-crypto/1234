import QRCode from "qrcode";

export const MERCHANT_UPI_PA = "dharam.mehra4-1@okhdfcbank";
export const MERCHANT_UPI_PN = "dharam mehra";
export const MERCHANT_UPI_AID = "uGICAgIDdyZqfVg";
export const KATHA_UNLOCK_AMOUNT_INR = 11;

/**
 * Generates a unique personal GPay/UPI link per account, built upon the
 * owner's exact personal UPI parameters plus per-account reference & Rs 11 amount.
 */
export function buildPerAccountUpiLink(qrRefCode: string): string {
  const encodedPn = encodeURIComponent(MERCHANT_UPI_PN);
  const encodedTn = encodeURIComponent(`ShivKatha ${qrRefCode}`);
  const encodedTr = encodeURIComponent(qrRefCode);

  return (
    `upi://pay?pa=${MERCHANT_UPI_PA}` +
    `&pn=${encodedPn}` +
    `&am=${KATHA_UNLOCK_AMOUNT_INR}.00` +
    `&cu=INR` +
    `&tr=${encodedTr}` +
    `&tn=${encodedTn}` +
    `&aid=${MERCHANT_UPI_AID}`
  );
}

export async function generatePerAccountQrDataUrl(
  qrRefCode: string
): Promise<{ upiLink: string; qrDataUrl: string }> {
  const upiLink = buildPerAccountUpiLink(qrRefCode);
  const qrDataUrl = await QRCode.toDataURL(upiLink, {
    width: 320,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#111827",
      light: "#FFFFFF",
    },
  });
  return { upiLink, qrDataUrl };
}

export interface ParsedSmsSignals {
  utrs: string[];
  refCodes: string[];
  hasAmount11: boolean;
}

/**
 * Extracts 12-digit UPI UTR numbers, per-account SK reference codes,
 * and checks whether ₹11 / Rs 11 appears in a pasted GPay or bank SMS message.
 */
export function extractPaymentSignalsFromText(text: string): ParsedSmsSignals {
  const utrs = Array.from(new Set(text.match(/\b\d{12}\b/g) || []));
  const refCodes = Array.from(
    new Set(
      (text.toUpperCase().match(/\bSK[A-Z0-9]{4,12}\b/g) || []).map((c) =>
        c.trim()
      )
    )
  );
  const hasAmount11 =
    /(?:rs\.?|inr|₹)\s*11(?:\.00?)?\b/i.test(text) ||
    /\b11\.00\b/.test(text) ||
    /\bpaid\s+₹?\s*11\b/i.test(text);

  return { utrs, refCodes, hasAmount11 };
}
