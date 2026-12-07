import { NextResponse } from "next/server";
import { getCurrentStoredUser } from "@/lib/server/auth";
import { readStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentStoredUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin required" }, { status: 403 });
  }

  const store = await readStore();
  return NextResponse.json({
    webhookPath: "/api/webhook/gpay-sms",
    webhookSecret: process.env.WEBHOOK_SECRET?.trim() || store.webhookSecret,
  });
}
