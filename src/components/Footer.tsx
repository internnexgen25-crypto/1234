"use client";

import React from "react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_LIST } from "@/data/languages";

export function Footer() {
  const { lang, setLang, t } = useApp();

  return (
    <footer className="mt-20 border-t border-amber-500/15 bg-kailash-950/90 py-10 text-center text-sm text-slate-400">
      <div className="mx-auto max-w-5xl px-4">
        <div className="mb-2 font-serif text-lg text-amber-200">
          ॐ नमः शिवाय • {t.footerBlessing}
        </div>
        <p className="text-xs text-slate-400">{t.footerNote}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {LANGUAGE_LIST.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              className={`rounded-full px-3 py-1 text-xs transition ${
                lang === item.code
                  ? "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40"
                  : "bg-kailash-900 text-slate-400 hover:text-amber-100"
              }`}
            >
              {item.nativeName}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}
