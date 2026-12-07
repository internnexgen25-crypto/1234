import { NextRequest, NextResponse } from "next/server";
import { getCurrentStoredUser } from "@/lib/server/auth";
import { mutateStore, readStore } from "@/lib/server/store";

export const dynamic = "force-dynamic";

async function requireAdmin() {
  const user = await getCurrentStoredUser();
  if (!user || user.role !== "admin") {
    return null;
  }
  return user;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin login required." }, { status: 403 });
  }

  const store = await readStore();
  const payments = [...store.payments].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  const users = store.users
    .filter((u) => u.role !== "admin")
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      qrRefCode: u.qrRefCode,
      unlocked: u.unlocked,
      unlockedAt: u.unlockedAt,
      createdAt: u.createdAt,
    }));

  return NextResponse.json({ payments, users });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin login required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const action = body?.action;

    if (action === "approve" || action === "reject") {
      const paymentId = typeof body?.paymentId === "string" ? body.paymentId : "";
      const note = typeof body?.note === "string" ? body.note.trim() : "";

      const updated = await mutateStore((store) => {
        const payment = store.payments.find((p) => p.id === paymentId);
        if (!payment) throw new Error("NOT_FOUND");
        payment.status = action === "approve" ? "approved" : "rejected";
        payment.reviewedAt = new Date().toISOString();
        payment.reviewedBy = admin.email;
        if (note) {
          payment.note = note;
        } else {
          payment.note =
            action === "approve"
              ? "Accepted by owner"
              : "Rejected by owner";
        }

        const usr = store.users.find((u) => u.id === payment.userId);
        if (usr) {
          if (action === "approve") {
            usr.unlocked = true;
            usr.unlockedAt = new Date().toISOString();
          } else {
            // Only keep unlocked if user has another approved payment
            const hasOtherApproved = store.payments.some(
              (p) => p.userId === usr.id && p.id !== payment.id && p.status === "approved"
            );
            if (!hasOtherApproved) {
              usr.unlocked = false;
              usr.unlockedAt = undefined;
            }
          }
        }
        return payment;
      });

      return NextResponse.json({ ok: true, payment: updated });
    }

    if (action === "unlock_user") {
      const userId = typeof body?.userId === "string" ? body.userId : "";
      await mutateStore((store) => {
        const usr = store.users.find((u) => u.id === userId);
        if (!usr) throw new Error("NOT_FOUND");
        usr.unlocked = Boolean(body?.unlock ?? true);
        usr.unlockedAt = usr.unlocked ? new Date().toISOString() : undefined;
      });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Unable to process admin verification." },
      { status: 500 }
    );
  }
}
