import { NextResponse } from "next/server";
import { getCurrentStoredUser, toPublicUser } from "@/lib/server/auth";
import { generatePerAccountQrDataUrl } from "@/lib/server/upi";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentStoredUser();
  if (!user) {
    return NextResponse.json({ user: null, qr: null });
  }

  const publicUser = await toPublicUser(user);
  const qr = await generatePerAccountQrDataUrl(user.qrRefCode);

  return NextResponse.json({
    user: publicUser,
    qr: {
      upiLink: qr.upiLink,
      qrDataUrl: qr.qrDataUrl,
      amountInr: 11,
      qrRefCode: user.qrRefCode,
    },
  });
}

