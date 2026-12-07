"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import QRCode from "qrcode";
import { UI_STRINGS, UIStrings } from "@/data/ui-strings";
import { templeAmbience } from "@/lib/temple-ambience";
import { LanguageCode, PublicUser } from "@/types/katha";

export type ReadingTheme = "twilight" | "parchment";

export interface PerAccountQrInfo {
  upiLink: string;
  qrDataUrl: string;
  amountInr: number;
  qrRefCode: string;
}

interface AppContextValue {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: UIStrings;
  theme: ReadingTheme;
  setTheme: (theme: ReadingTheme) => void;
  completedChapters: number[];
  markChapterCompleted: (id: number) => void;
  lastChapterId: number;
  setLastChapterId: (id: number) => void;
  user: PublicUser | null;
  qr: PerAccountQrInfo | null;
  authLoading: boolean;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
  tanpuraEnabled: boolean;
  toggleTanpura: () => void;
  setTanpuraDucked: (ducked: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>("en");
  const [theme, setThemeState] = useState<ReadingTheme>("twilight");
  const [completedChapters, setCompletedChapters] = useState<number[]>([]);
  const [lastChapterId, setLastChapterIdState] = useState<number>(1);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [qr, setQr] = useState<PerAccountQrInfo | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [tanpuraEnabled, setTanpuraEnabled] = useState(false);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        if (data.qr?.upiLink) {
          const qrDataUrl =
            data.qr.qrDataUrl ||
            (await QRCode.toDataURL(data.qr.upiLink, {
              width: 320,
              margin: 2,
              errorCorrectionLevel: "M",
              color: { dark: "#111827", light: "#FFFFFF" },
            }));
          setQr({
            upiLink: data.qr.upiLink,
            qrDataUrl,
            amountInr: data.qr.amountInr ?? 11,
            qrRefCode: data.qr.qrRefCode,
          });
        } else {
          setQr(null);
        }
      }
    } catch {
      // ignore
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setUser(null);
    setQr(null);
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("shivkatha_lang") as LanguageCode | null;
      if (savedLang && savedLang in UI_STRINGS) {
        setLangState(savedLang);
      }
      const savedTheme = localStorage.getItem("shivkatha_theme") as ReadingTheme | null;
      if (savedTheme === "twilight" || savedTheme === "parchment") {
        setThemeState(savedTheme);
      }
      const savedDone = localStorage.getItem("shivkatha_completed");
      if (savedDone) {
        const parsed = JSON.parse(savedDone);
        if (Array.isArray(parsed)) setCompletedChapters(parsed);
      }
      const savedLast = localStorage.getItem("shivkatha_last_chapter");
      if (savedLast) {
        const num = Number(savedLast);
        if (num >= 1 && num <= 20) setLastChapterIdState(num);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    try {
      localStorage.setItem("shivkatha_lang", next);
    } catch {
      // ignore
    }
  }, []);

  const setTheme = useCallback((next: ReadingTheme) => {
    setThemeState(next);
    try {
      localStorage.setItem("shivkatha_theme", next);
    } catch {
      // ignore
    }
  }, []);

  const markChapterCompleted = useCallback((id: number) => {
    setCompletedChapters((prev) => {
      if (prev.includes(id)) return prev;
      const updated = [...prev, id].sort((a, b) => a - b);
      try {
        localStorage.setItem("shivkatha_completed", JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  }, []);

  const setLastChapterId = useCallback((id: number) => {
    setLastChapterIdState(id);
    try {
      localStorage.setItem("shivkatha_last_chapter", String(id));
    } catch {
      // ignore
    }
  }, []);

  const toggleTanpura = useCallback(() => {
    if (tanpuraEnabled) {
      templeAmbience.stopTanpura();
      setTanpuraEnabled(false);
    } else {
      const ok = templeAmbience.startTanpura(false);
      if (ok) setTanpuraEnabled(true);
    }
  }, [tanpuraEnabled]);

  const setTanpuraDucked = useCallback((ducked: boolean) => {
    templeAmbience.setDucked(ducked);
  }, []);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: UI_STRINGS[lang],
        theme,
        setTheme,
        completedChapters,
        markChapterCompleted,
        lastChapterId,
        setLastChapterId,
        user,
        qr,
        authLoading,
        refreshAuth,
        logout,
        tanpuraEnabled,
        toggleTanpura,
        setTanpuraDucked,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
