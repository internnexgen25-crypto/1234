"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Headphones,
  Lock,
  LockOpen,
  Play,
  Search,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGE_LIST, LANGUAGES } from "@/data/languages";
import { isSpeechSynthesisAvailable, selectBestAuntyVoice } from "@/lib/aunty-voice";
import { FREE_KATHA_LIMIT } from "@/lib/constants";
import { templeAmbience } from "@/lib/temple-ambience";
import { ChapterPreview } from "@/types/katha";

export default function HomePage() {
  const {
    lang,
    setLang,
    t,
    user,
    completedChapters,
    lastChapterId,
    tanpuraEnabled,
    toggleTanpura,
  } = useApp();

  const [query, setQuery] = useState("");
  const [chapters, setChapters] = useState<ChapterPreview[]>([]);
  const [loading, setLoading] = useState(true);
  const meta = LANGUAGES[lang];

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/chapters.php?lang=${lang}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (active && Array.isArray(data.chapters)) {
          setChapters(data.chapters);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lang, user?.unlocked]);

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        String(c.id) === q
    );
  }, [chapters, query]);

  const handleHearGreeting = () => {
    templeAmbience.playSoftChime();
    if (!isSpeechSynthesisAvailable()) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(meta.auntyGreeting);
      const voices = window.speechSynthesis.getVoices();
      const best = selectBestAuntyVoice(voices, lang);
      if (best) {
        utter.voice = best;
        utter.lang = best.lang;
      } else {
        utter.lang = meta.speechLang;
      }
      utter.rate = 0.86;
      utter.pitch = 0.96;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech errors
    }
  };

  const targetStartChapter =
    user?.unlocked || lastChapterId <= FREE_KATHA_LIMIT ? lastChapterId : 1;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:pt-10">
      {/* Hero Sanctuary */}
      <section className="relative overflow-hidden rounded-[2rem] border border-amber-400/25 bg-gradient-to-br from-kailash-900 via-kailash-950 to-indigo-950 p-6 shadow-2xl shadow-black/60 sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-indigo-500/15 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/10 px-4 py-1 text-xs font-medium tracking-wide text-amber-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {t.heroBadge}
            </span>

            <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-amber-50 sm:text-5xl">
              {t.heroHeading}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {t.heroDescription}
            </p>

            {/* Quick Language Selector Pills */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {LANGUAGE_LIST.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    lang === item.code
                      ? "bg-amber-400 text-kailash-950 shadow-md shadow-amber-500/25"
                      : "border border-slate-700/80 bg-kailash-900/70 text-slate-300 hover:border-amber-400/50 hover:text-amber-100"
                  }`}
                >
                  {item.nativeName}
                </button>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={`/katha/${targetStartChapter}`}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-6 py-3 text-sm font-semibold text-kailash-950 shadow-lg shadow-amber-500/25 transition hover:brightness-105"
              >
                <Headphones className="h-4 w-4" />
                <span>{t.startListening}</span>
              </Link>

              <a
                href="#all-kathas"
                className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-kailash-900/80 px-5 py-3 text-sm font-medium text-amber-100 transition hover:bg-amber-500/15"
              >
                <BookOpen className="h-4 w-4 text-amber-300" />
                <span>{t.exploreChapters}</span>
              </a>

              {!user?.unlocked && (
                <Link
                  href="/account"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                >
                  <LockOpen className="h-4 w-4" />
                  <span>{t.unlockAllKathasCta}</span>
                </Link>
              )}
            </div>
          </div>

          {/* Right Hero Visual Showcase */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-amber-400/30 bg-kailash-950 shadow-2xl">
              <img
                src="/images/shiva/kailash-meditation.png"
                alt="Lord Shiva meditating on Mount Kailash"
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-kailash-950 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-amber-400/25 bg-kailash-950/85 p-3.5 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-serif text-sm font-semibold text-amber-200">
                      ॐ नमः शिवाय
                    </div>
                    <div className="text-xs text-slate-300">
                      {meta.auntyName} • {completedChapters.length}/20
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleHearGreeting}
                    className="flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-200 ring-1 ring-amber-400/40 transition hover:bg-amber-500/30"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>{t.testAuntyVoice}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Peaceful Aunty & Ambience Feature Strip */}
      <section className="mt-8 grid gap-4 rounded-3xl border border-amber-500/20 bg-kailash-900/60 p-5 sm:p-6 md:grid-cols-3">
        <div className="md:col-span-2 flex items-start gap-4">
          <div className="animate-diya flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/15 text-2xl">
            🪔
          </div>
          <div>
            <h2 className="text-base font-semibold text-amber-100">
              {t.auntyVoiceBannerTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              {t.auntyVoiceBannerDesc}
            </p>
            <p className="mt-2 italic text-xs text-amber-200/80">
              &ldquo;{meta.auntyGreeting}&rdquo;
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-start gap-2 md:justify-end">
          <button
            type="button"
            onClick={handleHearGreeting}
            className="rounded-full bg-amber-500/20 px-4 py-2 text-xs font-medium text-amber-100 ring-1 ring-amber-400/40 transition hover:bg-amber-500/30"
          >
            {t.testAuntyVoice}
          </button>
          <button
            type="button"
            onClick={toggleTanpura}
            className={`rounded-full px-4 py-2 text-xs font-medium ring-1 transition ${
              tanpuraEnabled
                ? "bg-amber-400 text-kailash-950 ring-amber-300"
                : "bg-kailash-950/70 text-slate-300 ring-slate-700 hover:ring-amber-400/50"
            }`}
          >
            {t.tanpuraAmbience}: {tanpuraEnabled ? "ON" : t.off}
          </button>
        </div>
      </section>

      {/* All 20 Kathas Directory */}
      <section id="all-kathas" className="mt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-serif text-2xl font-bold text-amber-50 sm:text-3xl">
              {t.chaptersHeading}
            </h2>
            <p className="mt-1 text-sm text-slate-300">{t.chaptersSubheading}</p>
          </div>
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-300/70" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-full border border-amber-500/25 bg-kailash-900/90 py-2 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-400 outline-none transition focus:border-amber-400"
            />
          </div>
        </div>

        {loading && chapters.length === 0 ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-amber-500/10 bg-kailash-900/50"
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredChapters.map((chapter) => {
              const done = completedChapters.includes(chapter.id);
              const isLocked = !chapter.unlocked;

              return (
                <Link
                  key={chapter.id}
                  href={`/katha/${chapter.id}`}
                  className={`group flex flex-col overflow-hidden rounded-2xl border transition hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40 ${
                    isLocked
                      ? "border-slate-700/70 bg-kailash-900/50 hover:border-amber-400/40"
                      : "border-amber-500/20 bg-kailash-900/75 hover:border-amber-400/60"
                  }`}
                >
                  <div className="relative h-44 overflow-hidden bg-kailash-950">
                    <img
                      src={chapter.image}
                      alt={chapter.title}
                      className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${
                        isLocked ? "opacity-55 grayscale-[35%]" : ""
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-kailash-950/95 via-kailash-950/25 to-transparent" />

                    <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-kailash-950/85 px-2.5 py-1 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-400/30">
                      <span>
                        {t.chapterLabel} {chapter.id}
                      </span>
                    </div>

                    <div
                      className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
                        chapter.isFree
                          ? "bg-emerald-500/20 text-emerald-200 ring-emerald-400/40"
                          : chapter.unlocked
                          ? "bg-amber-500/20 text-amber-200 ring-amber-400/40"
                          : "bg-slate-900/90 text-amber-300 ring-amber-500/40"
                      }`}
                    >
                      {chapter.isFree ? (
                        <span>{t.freeBadge}</span>
                      ) : chapter.unlocked ? (
                        <span>{t.unlockedBadge}</span>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" />
                          <span>{t.lockedBadge}</span>
                        </>
                      )}
                    </div>

                    {done && !isLocked && (
                      <div className="absolute bottom-2.5 left-3 rounded-full bg-emerald-500/20 p-1 text-emerald-300 ring-1 ring-emerald-400/40">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </div>
                    )}

                    <div className="absolute bottom-2.5 right-3 rounded-full bg-kailash-950/80 px-2.5 py-0.5 text-[11px] text-slate-300">
                      {chapter.durationMinutes} {t.minutesRead}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-serif text-base font-semibold text-amber-50 group-hover:text-amber-300">
                      {chapter.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                      {chapter.summary}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-4 text-xs font-medium">
                      {isLocked ? (
                        <span className="inline-flex items-center gap-1.5 text-amber-300">
                          <Lock className="h-3.5 w-3.5" />
                          {t.unlockToRead}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-emerald-300">
                          <Play className="h-3.5 w-3.5 fill-current" />
                          {t.readAndListen}
                        </span>
                      )}
                      <span className="text-amber-200/70">
                        {chapter.sanskritMantra}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
