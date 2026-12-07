"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { UnlockKathaPanel } from "@/components/UnlockKathaPanel";
import { useApp } from "@/context/AppContext";

export default function AccountPage() {
  const { t, user } = useApp();

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-kailash-900/80 px-4 py-1.5 text-xs font-medium text-amber-200 hover:border-amber-400/50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.backToAllChapters}</span>
        </Link>

        {user?.role === "admin" && (
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-4 py-1.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/40"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{t.navAdmin}</span>
          </Link>
        )}
      </div>

      <UnlockKathaPanel />
    </div>
  );
}
