"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Lock,
  LogOut,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { extractErrorMessage } from "@/lib/error-utils";

interface UnlockKathaPanelProps {
  onUnlocked?: () => void;
}

export function UnlockKathaPanel({ onUnlocked }: UnlockKathaPanelProps) {
  const { t, user, qr, authLoading, refreshAuth, logout } = useApp();

  const [authMode, setAuthMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [utr, setUtr] = useState("");
  const [smsText, setSmsText] = useState("");
  const [payMsg, setPayMsg] = useState("");
  const [payErr, setPayErr] = useState("");
  const [payBusy, setPayBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // Auto-poll account unlock status every 4s while user is on the QR / Pending screen
  useEffect(() => {
    if (!user || user.unlocked) return;
    const timer = setInterval(async () => {
      await refreshAuth();
    }, 4000);
    return () => clearInterval(timer);
  }, [user, refreshAuth]);

  useEffect(() => {
    if (user?.unlocked) {
      onUnlocked?.();
    }
  }, [user?.unlocked, onUnlocked]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const endpoint =
        authMode === "register"
          ? "/api/auth/register"
          : "/api/auth/login";
      const payload =
        authMode === "register"
          ? { name, email, phone, password }
          : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(extractErrorMessage(data.error, "Authentication failed."));
        return;
      }
      await refreshAuth();
      if (data.user?.unlocked) {
        onUnlocked?.();
      }
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayErr("");
    setPayMsg("");
    setPayBusy(true);
    try {
      const res = await fetch("/api/payments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ utr, smsText }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPayErr(
          extractErrorMessage(data.error, "Could not submit payment proof.")
        );
        return;
      }
      setPayMsg(t.pendingDesc);
      setUtr("");
      setSmsText("");
      await refreshAuth();
    } catch {
      setPayErr("Network error. Please try again.");
    } finally {
      setPayBusy(false);
    }
  };

  const handleCopyRef = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  if (authLoading) {
    return (
      <div className="rounded-3xl border border-amber-500/20 bg-kailash-900/75 p-8 text-center text-sm text-amber-200">
        Loading account...
      </div>
    );
  }

  // 1. Not logged in: show Login / Create Account to generate unique per-account QR
  if (!user) {
    return (
      <div className="rounded-3xl border border-amber-400/30 bg-gradient-to-br from-kailash-900 via-kailash-950 to-indigo-950 p-6 shadow-2xl sm:p-8">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-bold text-amber-50 sm:text-2xl">
              {t.loginRequiredTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              {t.loginRequiredDesc}
            </p>
          </div>
        </div>

        <div className="mt-6 flex gap-2 rounded-full border border-slate-800 bg-kailash-950 p-1">
          <button
            type="button"
            onClick={() => {
              setAuthMode("register");
              setAuthError("");
            }}
            className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
              authMode === "register"
                ? "bg-amber-400 text-kailash-950"
                : "text-slate-300 hover:text-amber-100"
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode("login");
              setAuthError("");
            }}
            className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
              authMode === "login"
                ? "bg-amber-400 text-kailash-950"
                : "text-slate-300 hover:text-amber-100"
            }`}
          >
            Sign In
          </button>
        </div>

        <form onSubmit={handleAuthSubmit} className="mt-5 space-y-3.5">
          {authMode === "register" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-amber-200">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full rounded-xl border border-slate-700 bg-kailash-950/80 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-amber-200">
                  Mobile Number (Optional, helps match GPay)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-700 bg-kailash-950/80 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-amber-400"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-amber-200">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-700 bg-kailash-950/80 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-amber-200">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-slate-700 bg-kailash-950/80 px-3.5 py-2.5 text-sm text-slate-100 outline-none focus:border-amber-400"
            />
          </div>

          {authError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={authBusy}
            className="w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400 py-3 text-sm font-semibold text-kailash-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 disabled:opacity-60"
          >
            {authBusy
              ? "Please wait..."
              : authMode === "register"
              ? "Create Account & Get My ₹11 GPay QR"
              : "Sign In to My Account"}
          </button>
        </form>
      </div>
    );
  }

  // 2. Logged in AND unlocked!
  if (user.unlocked) {
    return (
      <div className="rounded-3xl border border-emerald-400/35 bg-gradient-to-br from-emerald-950/40 via-kailash-900 to-kailash-950 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                {t.unlockedBadge} • {user.qrRefCode}
              </div>
              <h2 className="font-serif text-xl font-bold text-amber-50">
                Om Namah Shivaya, {user.name}!
              </h2>
              <p className="text-xs text-slate-300">
                All 20 Sacred Kathas & Aunty Narration are unlocked for your account ({user.email}).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-kailash-950 hover:bg-amber-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Open GPay Verification</span>
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Logged in & locked -> Show Unique Per-Account ₹11 GPay QR + Proof Submission
  return (
    <div className="rounded-3xl border border-amber-400/35 bg-gradient-to-br from-kailash-900 via-kailash-950 to-indigo-950 p-6 shadow-2xl sm:p-8">
      {/* Logged in header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/15 pb-4">
        <div>
          <div className="text-xs text-amber-300">
            Signed in as <span className="font-semibold">{user.name}</span> ({user.email})
          </div>
          <h2 className="mt-0.5 font-serif text-xl font-bold text-amber-50 sm:text-2xl">
            {t.pay11Title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              await refreshAuth();
              onUnlocked?.();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-kailash-900 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/15"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Check Status</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <p className="mt-3 text-sm text-slate-300">{t.pay11Desc}</p>

      {/* Pending notice if user already submitted */}
      {user.latestPaymentStatus === "pending" && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/10 p-4 text-xs text-amber-100">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <div className="font-semibold text-amber-200">
              {t.pendingTitle} • Ref: {user.qrRefCode}
              {user.latestPaymentUtr ? ` • UTR: ${user.latestPaymentUtr}` : ""}
            </div>
            <p className="mt-1 text-slate-200">{t.pendingDesc}</p>
          </div>
        </div>
      )}

      {user.latestPaymentStatus === "rejected" && (
        <div className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-950/50 p-4 text-xs text-rose-200">
          Previous payment entry could not be matched ({user.latestPaymentNote || "invalid/unmatched UTR"}). Please verify your ₹11 GPay payment and submit the exact 12-digit UTR or SMS below.
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Unique Per-Account GPay QR */}
        <div className="lg:col-span-5 flex flex-col items-center rounded-2xl border border-amber-400/30 bg-white p-5 text-center text-slate-900 shadow-lg">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
            <QrCode className="h-4 w-4" />
            <span>Google Pay / UPI • ₹11.00</span>
          </div>

          {qr?.qrDataUrl ? (
            <img
              src={qr.qrDataUrl}
              alt={`Per-account ₹11 GPay QR (${user.qrRefCode})`}
              className="mt-3 h-56 w-56 rounded-xl border border-slate-200"
            />
          ) : (
            <div className="mt-3 flex h-56 w-56 items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-500">
              Generating QR...
            </div>
          )}

          <div className="mt-3 w-full rounded-xl bg-amber-50 p-2.5 text-xs">
            <div className="font-semibold text-slate-700">
              {t.qrRefLabel}:{" "}
              <span className="font-mono font-bold text-amber-800">
                {user.qrRefCode}
              </span>
            </div>
            <div className="mt-0.5 text-[11px] text-slate-600">
              Pay to: <span className="font-semibold">dharam mehra</span>
            </div>
            <div className="text-[11px] font-mono text-slate-600">
              dharam.mehra4-1@okhdfcbank
            </div>
          </div>

          <div className="mt-3 flex w-full flex-col gap-2">
            {qr?.upiLink && (
              <a
                href={qr.upiLink}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{t.openUpiApp}</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => handleCopyRef(`ShivKatha ${user.qrRefCode}`)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>
                {copied ? "Copied Ref Note!" : `Copy Note: ShivKatha ${user.qrRefCode}`}
              </span>
            </button>
            <Link
              href={`/pay/?ref=${user.qrRefCode}`}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open Shareable Payment Page</span>
            </Link>
          </div>
        </div>

        {/* Right: Submit GPay UTR / SMS Message */}
        <div className="lg:col-span-7 flex flex-col justify-center rounded-2xl border border-amber-500/20 bg-kailash-950/65 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>{t.submitProofTitle}</span>
          </div>
          <p className="mt-1 text-xs text-slate-300">
            After sending ₹11 via GPay using the QR on the left, enter the 12-digit UPI Ref / UTR number or paste the payment confirmation SMS so we can verify & unlock your account.
          </p>

          <form onSubmit={handleSubmitProof} className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-medium text-amber-200">
                {t.utrLabel}
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                placeholder="e.g. 434219876543"
                className="w-full rounded-xl border border-slate-700 bg-kailash-900 px-3.5 py-2.5 font-mono text-sm text-slate-100 outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-amber-200">
                {t.smsLabel}
              </label>
              <textarea
                rows={3}
                value={smsText}
                onChange={(e) => setSmsText(e.target.value)}
                placeholder={`Example: Paid Rs.11 to dharam mehra via GPay UPI Ref No 434219876543 (Note: ShivKatha ${user.qrRefCode})`}
                className="w-full rounded-xl border border-slate-700 bg-kailash-900 px-3.5 py-2.5 text-xs text-slate-100 outline-none focus:border-amber-400"
              />
            </div>

            {payErr && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 px-3.5 py-2 text-xs text-rose-200">
                {payErr}
              </div>
            )}
            {payMsg && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-3.5 py-2 text-xs text-emerald-200">
                {payMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={payBusy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 py-3 text-sm font-semibold text-kailash-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              <span>{payBusy ? "Submitting..." : t.submitProofBtn}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
