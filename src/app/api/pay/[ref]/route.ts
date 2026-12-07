import { NextRequest, NextResponse } from "next/server";
import { readStore } from "@/lib/server/store";
import { generatePerAccountQrDataUrl } from "@/lib/server/upi";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: { ref: string } }
) {
  const ref = (context.params?.ref || "").trim().toUpperCase();
  if (!/^SK[A-Z0-9]{4,14}$/.test(ref)) {
    return NextResponse.json({ error: "Invalid payment reference" }, { status: 404 });
  }

  const store = await readStore();
  const user = store.users.find((u) => u.qrRefCode.toUpperCase() === ref);
  if (!user) {
    return NextResponse.json({ error: "Payment reference not found" }, { status: 404 });
  }

  const qr = await generatePerAccountQrDataUrl(user.qrRefCode);
  return NextResponse.json({
    qrRefCode: user.qrRefCode,
    amountInr: 11,
    unlocked: user.unlocked || user.role === "admin",
    upiLink: qr.upiLink,
    qrDataUrl: qr.qrDataUrl,
    payeeName: "dharam mehra",
    payeeUpi: "dharam.mehra4-1@okhdfcbank",
  });
}
