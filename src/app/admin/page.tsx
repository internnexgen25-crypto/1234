"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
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
  const [loginBusy, setLoginBusy] = useState(false);

  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"pending" | "all" | "approved" | "rejected">("pending");
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string>("");
  const [actionBanner, setActionBanner] = useState<string>("");

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/payments", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setPayments(data.payments || []);
        setUsers(data.users || []);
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
    setLoginBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLoginErr(extractErrorMessage(data.error, `Sign in failed (${res.status}).`));
        return;
      }
      if (data.user?.role !== "admin") {
        setLoginErr("This account does not have owner/admin privileges.");
        return;
      }
      await refreshAuth();
    } catch {
      setLoginErr("Network error while signing in. Please try again.");
    } finally {
      setLoginBusy(false);
    }
  };

  const handleAction = async (
    paymentId: string,
    action: "approve" | "reject"
  ) => {
    setBusyId(paymentId);
    setActionBanner("");
    try {
      const note = (notesById[paymentId] || "").trim();
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, paymentId, note }),
      });
      if (res.ok) {
        setActionBanner(
          action === "approve"
            ? "Payment accepted — user account unlocked for all 20 Kathas."
            : "Payment rejected — user account remains locked."
        );
      }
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

  const filteredPayments = useMemo(() => {
    if (filter === "all") return payments;
    return payments.filter((p) => p.status === filter);
  }, [payments, filter]);

  const pendingCount = useMemo(
    () => payments.filter((p) => p.status === "pending").length,
    [payments]
  );

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-md px-4 pb-24 pt-12">
        <div className="rounded-3xl border border-amber-400/30 bg-kailash-900/90 p-6 shadow-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-amber-300" />
            <h1 className="font-serif text-xl font-bold text-amber-50">
              Owner Verification Login
            </h1>
          </div>
          <p className="mt-2 text-xs text-slate-300">
            Sign in with your owner admin account to manually review ₹11 GPay payment proofs and accept or reject unlock requests.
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
            {loginErr && <p className="text-xs text-rose-300">{loginErr}</p>}
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full rounded-full bg-amber-400 py-2.5 text-sm font-semibold text-kailash-950 hover:bg-amber-300 disabled:opacity-60"
            >
              {loginBusy ? "Signing in..." : "Sign In as Owner"}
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
            Owner Manual Verification
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold text-amber-50">
            Verify ₹11 GPay Payments (Accept or Reject)
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Check each ₹11 payment in your GPay app against the account Ref Code and 12-digit UTR, then click Accept &amp; Unlock or Reject.
          </p>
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

      {actionBanner && (
        <div className="mt-5 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-100">
          {actionBanner}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { key: "pending", label: `Pending (${pendingCount})` },
            { key: "all", label: `All (${payments.length})` },
            {
              key: "approved",
              label: `Accepted (${payments.filter((p) => p.status === "approved").length})`,
            },
            {
              key: "rejected",
              label: `Rejected (${payments.filter((p) => p.status === "rejected").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              filter === tab.key
                ? "bg-amber-400 text-kailash-950"
                : "border border-slate-700 bg-kailash-900 text-slate-300 hover:border-amber-400/40"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Payments Table */}
      <div className="mt-5 rounded-3xl border border-amber-500/20 bg-kailash-900/70 p-6">
        {filteredPayments.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Clock className="h-4 w-4 text-amber-300" />
            <span>No {filter === "all" ? "" : filter} payment requests.</span>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPayments.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-kailash-950/75 p-4 lg:flex-row lg:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-amber-100">
                      {p.userName}
                    </span>
                    <span className="text-xs text-slate-400">({p.userEmail})</span>
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[11px] text-amber-300">
                      QR Ref: {p.qrRefCode}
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
                      {p.status === "approved" ? "Accepted" : p.status}
                    </span>
                  </div>

                  <div className="font-mono text-xs text-slate-200">
                    UTR: {p.utr} • Amount: ₹{p.amountInr} •{" "}
                    <span className="text-slate-400">
                      {new Date(p.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {p.userSmsText && (
                    <div className="text-xs italic text-slate-300">
                      User Confirmation Msg: &ldquo;{p.userSmsText}&rdquo;
                    </div>
                  )}

                  {p.note && p.status !== "pending" && (
                    <div className="text-xs text-slate-400">
                      Owner Note: {p.note}
                    </div>
                  )}
                </div>

                {p.status === "pending" && (
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={notesById[p.id] || ""}
                      onChange={(e) =>
                        setNotesById((prev) => ({
                          ...prev,
                          [p.id]: e.target.value,
                        }))
                      }
                      placeholder="Optional note (e.g. Verified in GPay)"
                      className="rounded-xl border border-slate-700 bg-kailash-900 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-amber-400"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => handleAction(p.id, "approve")}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Accept &amp; Unlock</span>
                      </button>
                      <button
                        type="button"
                        disabled={busyId === p.id}
                        onClick={() => handleAction(p.id, "reject")}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 px-4 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Registered User Accounts */}
      <div className="mt-8 rounded-3xl border border-amber-500/20 bg-kailash-900/70 p-6">
        <h2 className="font-serif text-xl font-bold text-amber-50">
          Registered User Accounts ({users.length})
        </h2>

        {users.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            No user accounts registered yet.
          </p>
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
                  {u.unlocked
                    ? "Unlocked (Click to Lock)"
                    : "Locked (Click to Accept)"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
