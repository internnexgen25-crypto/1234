"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { extractErrorMessage } from "@/lib/error-utils";

interface AdminPaymentRow {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  qrRefCode: string;
  amountInr: number;
  utr: string;
  userSmsText: string;
  adminSmsMatch?: string;
  status: "pending" | "approved" | "rejected";
  note?: string;
  createdAt: string;
  reviewedAt?: string;
}

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  qrRefCode: string;
  unlocked: boolean;
  unlockedAt?: string;
  createdAt: string;
}

export default function AdminVerifyPage() {
  const { user, refreshAuth } = useApp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(false);

  const [smsMessage, setSmsMessage] = useState("");
  const [smsResult, setSmsResult] = useState("");
  const [smsErr, setSmsErr] = useState("");
  const [busyId, setBusyId] = useState<string>("");
  const [webhookSecret, setWebhookSecret] = useState<string>("");
  const [originUrl, setOriginUrl] = useState<string>("");

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [payRes, hookRes] = await Promise.all([
        fetch("/api/admin/payments", { cache: "no-store" }),
        fetch("/api/admin/webhook-info", { cache: "no-store" }),
      ]);
      if (payRes.ok) {
        const data = await payRes.json();
        setPayments(data.payments || []);
        setUsers(data.users || []);
      }
      if (hookRes.ok) {
        const hook = await hookRes.json();
        setWebhookSecret(hook.webhookSecret || "");
      }
      if (typeof window !== "undefined") {
        setOriginUrl(window.location.origin);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadAdminData();
    }
  }, [user, loadAdminData]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setLoginErr(extractErrorMessage(data.error, "Sign in failed."));
      return;
    }
    if (data.user?.role !== "admin") {
      setLoginErr("This account does not have owner/admin privileges.");
      return;
    }
    await refreshAuth();
  };

  const handleAction = async (
    paymentId: string,
    action: "approve" | "reject"
  ) => {
    setBusyId(paymentId);
    try {
      await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, paymentId }),
      });
      await loadAdminData();
    } finally {
      setBusyId("");
    }
  };

  const handleToggleUser = async (userId: string, unlock: boolean) => {
    setBusyId(userId);
    try {
      await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unlock_user", userId, unlock }),
      });
      await loadAdminData();
    } finally {
      setBusyId("");
    }
  };

  const handleVerifySms = async (e: React.FormEvent) => {
    e.preventDefault();
    setSmsErr("");
    setSmsResult("");
    const res = await fetch("/api/admin/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify_sms", smsMessage }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setSmsErr(extractErrorMessage(data.error, "Could not match SMS."));
      return;
    }
    setSmsResult(
      `Matched ${data.matchedPaymentsCount} pending payment(s). Unlocked accounts: ${
        data.unlockedUsers?.length ? data.unlockedUsers.join(", ") : "none matched yet"
      }.`
    );
    setSmsMessage("");
    await loadAdminData();
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-md px-4 pb-24 pt-12">
        <div className="rounded-3xl border border-amber-400/30 bg-kailash-900/90 p-6 shadow-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-amber-300" />
            <h1 className="font-serif text-xl font-bold text-amber-50">
              Owner GPay Verification Login
            </h1>
          </div>
          <p className="mt-2 text-xs text-slate-300">
            Sign in with your owner admin account to verify ₹11 GPay payments using your received bank/GPay SMS messages.
          </p>

          <form onSubmit={handleAdminLogin} className="mt-5 space-y-3.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email"
              className="w-full rounded-xl border border-slate-700 bg-kailash-950 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-amber-400"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin Password"
              className="w-full rounded-xl border border-slate-700 bg-kailash-950 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-amber-400"
            />
            {loginErr && (
              <p className="text-xs text-rose-300">{loginErr}</p>
            )}
            <button
              type="submit"
              className="w-full rounded-full bg-amber-400 py-2.5 text-sm font-semibold text-kailash-950 hover:bg-amber-300"
            >
              Sign In as Owner
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link href="/" className="text-xs text-amber-300 hover:underline">
              ← Back to Sanctuary
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/35">
            <ShieldCheck className="h-3.5 w-3.5" />
            Owner Verification Console
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold text-amber-50">
            Verify ₹11 GPay Payments via Messages
          </h1>
        </div>
        <button
          type="button"
          onClick={loadAdminData}
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-kailash-900 px-4 py-2 text-xs font-medium text-amber-100 hover:bg-amber-500/15"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* SMS Matcher Card */}
      <div className="mt-6 rounded-3xl border border-amber-400/30 bg-kailash-900/80 p-6 shadow-xl">
        <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
          <MessageSquareText className="h-4 w-4 text-amber-300" />
          <span>Paste Received GPay / Bank Credit SMS to Auto-Verify & Unlock</span>
        </div>
        <p className="mt-1 text-xs text-slate-300">
          Paste your HDFC / GPay notification message containing the 12-digit UPI UTR or the per-account <code className="text-amber-300">SK...</code> reference note. Matching accounts unlock Kathas 6–20 immediately.
        </p>

        <form onSubmit={handleVerifySms} className="mt-4 space-y-3">
          <textarea
            rows={3}
            value={smsMessage}
            onChange={(e) => setSmsMessage(e.target.value)}
            placeholder="e.g. Credited Rs.11.00 to HDFC A/c via UPI/434219876543 (ShivKatha SKA1B2C3)"
            className="w-full rounded-xl border border-slate-700 bg-kailash-950 px-3.5 py-2.5 text-xs text-slate-100 outline-none focus:border-amber-400"
          />
          {smsErr && <p className="text-xs text-rose-300">{smsErr}</p>}
          {smsResult && <p className="text-xs text-emerald-300">{smsResult}</p>}
          <button
            type="submit"
            className="rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-2.5 text-xs font-semibold text-kailash-950 hover:brightness-105"
          >
            Match Message & Unlock Account
          </button>
        </form>
      </div>

      {/* Automatic Phone SMS Forwarder Webhook Card */}
      {webhookSecret && (
        <div className="mt-6 rounded-3xl border border-emerald-400/30 bg-emerald-950/20 p-6 shadow-xl">
          <h2 className="font-serif text-lg font-bold text-emerald-200">
            Zero-Click Automation: Connect Android SMS / GPay Forwarder
          </h2>
          <p className="mt-1 text-xs text-slate-300">
            Point any free Android SMS Forwarder / MacroDroid / Tasker rule for HDFC/GPay credit SMS to this webhook so ₹11 payments unlock users automatically in real time:
          </p>
          <div className="mt-3 grid gap-2 rounded-2xl border border-slate-800 bg-kailash-950 p-4 font-mono text-xs text-amber-200">
            <div>
              <span className="text-slate-400">POST URL:</span>{" "}
              {originUrl}/api/webhook/gpay-sms
            </div>
            <div>
              <span className="text-slate-400">Header:</span>{" "}
              x-webhook-secret: {webhookSecret}
            </div>
            <div>
              <span className="text-slate-400">JSON Body:</span>{" "}
              {`{"message": "{SMS_TEXT}"}`}
            </div>
          </div>
        </div>
      )}

      {/* Payments Table */}
      <div className="mt-8 rounded-3xl border border-amber-500/20 bg-kailash-900/70 p-6">
        <h2 className="font-serif text-xl font-bold text-amber-50">
          Submitted Payment Proofs ({payments.length})
        </h2>

        {payments.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">No payment submissions yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {payments.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-kailash-950/75 p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-amber-100">
                      {p.userName}
                    </span>
                    <span className="text-xs text-slate-400">({p.userEmail})</span>
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] text-amber-300">
                      Ref: {p.qrRefCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${
                        p.status === "approved"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : p.status === "rejected"
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-amber-500/20 text-amber-200"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                  <div className="font-mono text-xs text-slate-300">
                    UTR: {p.utr} • ₹{p.amountInr}
                  </div>
                  {p.userSmsText && (
                    <div className="text-xs italic text-slate-400">
                      User Msg: &ldquo;{p.userSmsText}&rdquo;
                    </div>
                  )}
                </div>

                {p.status === "pending" && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === p.id}
                      onClick={() => handleAction(p.id, "approve")}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Approve & Unlock</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === p.id}
                      onClick={() => handleAction(p.id, "reject")}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 px-3.5 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Accounts Table */}
      <div className="mt-8 rounded-3xl border border-amber-500/20 bg-kailash-900/70 p-6">
        <h2 className="font-serif text-xl font-bold text-amber-50">
          Registered User Accounts ({users.length})
        </h2>

        {users.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">No user accounts registered yet.</p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {users.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-kailash-950/70 p-3.5 text-xs"
              >
                <div>
                  <span className="font-semibold text-amber-100">{u.name}</span>{" "}
                  <span className="text-slate-400">({u.email})</span>
                  {u.phone && (
                    <span className="ml-2 text-slate-400">• {u.phone}</span>
                  )}
                  <span className="ml-2 font-mono text-amber-300">
                    QR Ref: {u.qrRefCode}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={busyId === u.id}
                  onClick={() => handleToggleUser(u.id, !u.unlocked)}
                  className={`rounded-full px-3.5 py-1 font-semibold transition ${
                    u.unlocked
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40 hover:bg-rose-500/20 hover:text-rose-200"
                      : "border border-amber-400/40 text-amber-200 hover:bg-amber-400 hover:text-kailash-950"
                  }`}
                >
                  {u.unlocked ? "Unlocked (Click to Lock)" : "Locked (Click to Unlock)"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
