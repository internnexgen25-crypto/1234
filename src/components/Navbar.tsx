"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  Globe,
  LockOpen,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_LIST } from "@/data/languages";
import { templeAmbience } from "@/lib/temple-ambience";
import { LanguageCode } from "@/types/katha";

export function Navbar() {
  const pathname = usePathname();
  const { lang, setLang, t, user, tanpuraEnabled, toggleTanpura } = useApp();

  const navLinks = [
    { href: "/", label: t.navHome, icon: Sparkles },
    { href: "/katha/1", label: t.navKatha, icon: BookOpen, activePrefix: "/katha" },
    {
      href: "/account",
      label: user ? (user.unlocked ? user.name.split(" ")[0] : t.unlockAllKathasCta) : t.navAccount,
      icon: user?.unlocked ? UserCheck : LockOpen,
    },
    ...(user?.role === "admin"
      ? [{ href: "/admin", label: t.navAdmin, icon: ShieldCheck }]
      : []),
  ];

  const isActive = (href: string, activePrefix?: string) => {
    if (href === "/") return pathname === "/";
    if (activePrefix) return pathname.startsWith(activePrefix);
    return pathname === href;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-amber-500/20 bg-kailash-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-400/40 bg-gradient-to-br from-amber-500/25 to-indigo-900/60 text-xl font-serif text-amber-300 shadow-inner transition-transform group-hover:scale-105">
            ॐ
          </span>
          <div>
            <div className="text-base font-semibold tracking-wide text-amber-100 sm:text-lg">
              {t.appTitle}
            </div>
            <div className="hidden text-xs text-amber-200/70 sm:block">
              {t.appSubtitle}
            </div>
          </div>
        </Link>

        <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto pb-1 lg:order-2 lg:w-auto lg:pb-0">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href, link.activePrefix);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40"
                    : "text-slate-300 hover:bg-white/5 hover:text-amber-100"
                }`}
              >
                <Icon className="h-4 w-4 text-amber-400/80" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            type="button"
            onClick={() => templeAmbience.playTempleBell()}
            title={t.templeBell}
            aria-label={t.templeBell}
            className="flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-kailash-900/80 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:border-amber-400/60 hover:bg-amber-500/15"
          >
            <Bell className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">{t.templeBell}</span>
          </button>

          <button
            type="button"
            onClick={toggleTanpura}
            title={t.tanpuraAmbience}
            aria-label={t.tanpuraAmbience}
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              tanpuraEnabled
                ? "border-amber-400/60 bg-amber-500/20 text-amber-100"
                : "border-slate-700 bg-kailash-900/80 text-slate-300 hover:border-amber-500/40"
            }`}
          >
            {tanpuraEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-amber-300" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-slate-400" />
            )}
            <span className="hidden xl:inline">{t.tanpuraAmbience}</span>
          </button>

          <div className="relative flex items-center">
            <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-amber-300" />
            <select
              aria-label={t.languageLabel}
              value={lang}
              onChange={(e) => setLang(e.target.value as LanguageCode)}
              className="appearance-none rounded-full border border-amber-500/30 bg-kailash-900 py-1.5 pl-8 pr-7 text-xs font-medium text-amber-100 outline-none transition hover:border-amber-400/60 focus:border-amber-400"
            >
              {LANGUAGE_LIST.map((item) => (
                <option key={item.code} value={item.code} className="bg-kailash-900 text-slate-100">
                  {item.nativeName}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2.5 text-[10px] text-amber-300">
              ▾
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
