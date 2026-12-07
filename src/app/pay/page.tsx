"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  ExternalLink,
  QrCode,
  RefreshCw,
} from "lucide-react";

interface PayLinkData {
  qrRefCode: string;
  amountInr: number;
  unlocked: boolean;
  upiLink: string;
  qrDataUrl: string;
  payeeName: string;
  payeeUpi: string;
}

function PayContent() {
  const searchParams = useSearchParams();
  const refCode = (searchParams.get("ref") || "").trim().toUpperCase();

  const [data, setData] = useState<PayLinkData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!refCode) {
      setNotFound(true);
      return;
    }
    let active = true;

    const load = async () => {
      try {
        const res = await fetch(
          `/api/pay.php?ref=${encodeURIComponent(refCode)}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const json = await res.json();
        const qrDataUrl = await QRCode.toDataURL(json.upiLink, {
          width: 320,
          margin: 2,
          errorCorrectionLevel: "M",
          color: { dark: "#111827", light: "#FFFFFF" },
        });
        if (active) {
          setData({ ...json, qrDataUrl });
        }
      } catch {
        // ignore
      }
    };

    load();
    const timer = setInterval(load, 4000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [refCode]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  if (notFound) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="font-serif text-2xl font-bold text-amber-100">
          Payment Link Not Found
        </h1>
        <Link
          href="/account"
          className="mt-4 inline-block rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-kailash-950"
        >
          Go to Account Unlock
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-20 pt-10">
      <Link
        href="/account"
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-kailash-900 px-4 py-1.5 text-xs font-medium text-amber-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Account</span>
      </Link>

      {!data ? (
        <div className="h-96 animate-pulse rounded-3xl border border-amber-500/20 bg-kailash-900/70" />
      ) : data.unlocked ? (
        <div className="rounded-3xl border border-emerald-400/40 bg-emerald-950/35 p-8 text-center shadow-2xl">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
          <h1 className="mt-4 font-serif text-2xl font-bold text-amber-50">
            Payment Verified!
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Reference{" "}
            <span className="font-mono font-bold text-emerald-300">
              {data.qrRefCode}
            </span>{" "}
            is unlocked. All 20 Shiva Kathas are now open.
          </p>
          <Link
            href="/katha/6"
            className="mt-6 inline-block rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-kailash-950 hover:bg-amber-300"
          >
            Listen to Katha 6 Now →
          </Link>
        </div>
      ) : (
        <div className="rounded-3xl border border-amber-400/35 bg-white p-6 text-center text-slate-900 shadow-2xl sm:p-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800">
            <QrCode className="h-4 w-4" />
            <span>Shiv Katha • ₹{data.amountInr}.00</span>
          </div>

          <h1 className="mt-3 font-serif text-2xl font-bold text-slate-900">
            Scan & Pay ₹11 via GPay / UPI
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Payee: <strong>{data.payeeName}</strong> ({data.payeeUpi})
          </p>

          <img
            src={data.qrDataUrl}
            alt={`UPI QR ${data.qrRefCode}`}
            className="mx-auto mt-4 h-64 w-64 rounded-2xl border border-slate-200"
          />

          <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-slate-700">
            Account Ref:{" "}
            <span className="font-mono font-bold text-amber-800">
              {data.qrRefCode}
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            <a
              href={data.upiLink}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Pay ₹11 in GPay / UPI App</span>
            </a>

            <button
              type="button"
              onClick={copyLink}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-300 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>
                {copied ? "Payment Link Copied!" : "Share / Copy Payment Link"}
              </span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <RefreshCw className="h-3 w-3 animate-spin" />
            <span>Waiting for verification — page updates automatically...</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShareablePayPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-amber-200">
          Loading payment page...
        </div>
      }
    >
      <PayContent />
    </Suspense>
  );
}
