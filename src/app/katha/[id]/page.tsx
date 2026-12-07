"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Images,
  Lock,
  Moon,
  Sparkles,
  Sun,
} from "lucide-react";
import {
  AuntyVoicePlayer,
  NarrationBlock,
} from "@/components/AuntyVoicePlayer";
import { UnlockKathaPanel } from "@/components/UnlockKathaPanel";
import { useApp } from "@/context/AppContext";
import { LANGUAGES } from "@/data/languages";
import { ChapterContent, ChapterPreview } from "@/types/katha";

interface KathaApiResponse {
  unlocked: boolean;
  isFree: boolean;
  preview: ChapterPreview;
  chapter: ChapterContent | null;
}

export default function KathaReaderPage() {
  const params = useParams<{ id: string }>();
  const chapterId = Math.min(20, Math.max(1, Number(params?.id || 1) || 1));

  const {
    lang,
    t,
    theme,
    setTheme,
    user,
    completedChapters,
    markChapterCompleted,
    setLastChapterId,
  } = useApp();

  const meta = LANGUAGES[lang];

  const [payload, setPayload] = useState<KathaApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeBlockIndex, setActiveBlockIndex] = useState<number | null>(null);
  const [autoScroll, setAutoScroll] = useState<boolean>(true);
  const [jumpRequestIndex, setJumpRequestIndex] = useState<number | null>(null);
  const [fontSize, setFontSize] = useState<"md" | "lg" | "xl">("lg");
  const blockRefs = useRef<Record<number, HTMLElement | null>>({});

  const fetchChapter = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/katha/${chapterId}?lang=${lang}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as KathaApiResponse;
        setPayload(data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [chapterId, lang]);

  useEffect(() => {
    setLastChapterId(chapterId);
    setActiveBlockIndex(null);
    fetchChapter();
  }, [chapterId, setLastChapterId, fetchChapter, user?.unlocked]);

  const chapter = payload?.chapter ?? null;
  const preview = payload?.preview ?? null;

  const narrationBlocks: NarrationBlock[] = useMemo(() => {
    if (!chapter) return [];
    const list: NarrationBlock[] = [];
    list.push({
      id: "title",
      text: `${t.chapterLabel} ${chapter.id}. ${chapter.title}. ${chapter.subtitle}`,
      isHeading: true,
    });
    list.push({
      id: "intro",
      text: chapter.auntyIntro,
    });
    list.push({
      id: "mantra",
      text: `${chapter.mantra.transliteration}. ${chapter.mantra.meaning}`,
    });

    chapter.sections.forEach((sec, sIdx) => {
      list.push({
        id: `sec-${sIdx}-head`,
        text: sec.heading,
        isHeading: true,
      });
      sec.paragraphs.forEach((p, pIdx) => {
        list.push({
          id: `sec-${sIdx}-p-${pIdx}`,
          text: p,
        });
      });
      if (sec.bullets) {
        sec.bullets.forEach((b, bIdx) => {
          list.push({
            id: `sec-${sIdx}-b-${bIdx}`,
            text: b,
          });
        });
      }
    });

    list.push({
      id: "lessons-head",
      text: t.keyLessonsTitle,
      isHeading: true,
    });
    chapter.keyLessons.forEach((lesson, lIdx) => {
      list.push({
        id: `lesson-${lIdx}`,
        text: lesson,
      });
    });

    list.push({
      id: "closing",
      text: `${chapter.auntyClosing} ${meta.auntyBlessing}`,
    });

    return list;
  }, [chapter, meta.auntyBlessing, t.chapterLabel, t.keyLessonsTitle]);

  const blockIndexById = useMemo(() => {
    const map: Record<string, number> = {};
    narrationBlocks.forEach((b, idx) => {
      map[b.id] = idx;
    });
    return map;
  }, [narrationBlocks]);

  useEffect(() => {
    if (!autoScroll || activeBlockIndex === null) return;
    const el = blockRefs.current[activeBlockIndex];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeBlockIndex, autoScroll]);

  const handleJumpHandled = useCallback(() => {
    setJumpRequestIndex(null);
  }, []);

  const isCompleted = completedChapters.includes(chapterId);
  const isParchment = theme === "parchment";

  const textSizeClass =
    fontSize === "xl"
      ? "text-lg sm:text-xl leading-loose"
      : fontSize === "lg"
      ? "text-base sm:text-lg leading-relaxed"
      : "text-sm sm:text-base leading-relaxed";

  const getHighlightClass = (blockId: string) => {
    const idx = blockIndexById[blockId];
    if (idx === undefined) return "";
    if (activeBlockIndex === idx) {
      return isParchment
        ? "rounded-xl bg-amber-200/70 px-3 py-2 ring-2 ring-amber-500/60 transition-all"
        : "rounded-xl bg-amber-500/15 px-3 py-2 ring-1 ring-amber-400/60 transition-all";
    }
    return "cursor-pointer rounded-xl px-2 py-1 transition hover:bg-amber-500/5";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6">
      {/* Top Breadcrumb + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/#all-kathas"
          className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-kailash-900/80 px-4 py-1.5 text-xs font-medium text-amber-200 transition hover:border-amber-400/50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.backToAllChapters}</span>
        </Link>

        {chapter && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-full border border-slate-700/80 bg-kailash-900/80 p-0.5 text-xs">
              {(["md", "lg", "xl"] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  className={`rounded-full px-2.5 py-1 font-medium transition ${
                    fontSize === sz
                      ? "bg-amber-400 text-kailash-950"
                      : "text-slate-300 hover:text-amber-100"
                  }`}
                >
                  {sz === "md" ? "A" : sz === "lg" ? "A+" : "A++"}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTheme(isParchment ? "twilight" : "parchment")}
              className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-kailash-900/80 px-3 py-1.5 text-xs font-medium text-amber-100 transition hover:border-amber-400/50"
            >
              {isParchment ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-amber-300" />
                  <span>Twilight</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                  <span>Parchment</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => markChapterCompleted(chapter.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                isCompleted
                  ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                  : "border border-slate-700 bg-kailash-900/80 text-slate-300 hover:border-amber-400/50"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isCompleted ? "Completed" : "Mark Read"}</span>
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="mt-8 h-96 animate-pulse rounded-3xl border border-amber-500/15 bg-kailash-900/60" />
      ) : !payload?.unlocked || !chapter ? (
        /* LOCKED KATHA VIEW (Not readable, not hearable) */
        <div className="mt-6 space-y-8">
          <div className="relative overflow-hidden rounded-3xl border border-amber-500/25 bg-kailash-900/80 p-6 shadow-2xl sm:p-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/35">
                <Lock className="h-3.5 w-3.5" />
                {t.lockedBadge}
              </span>
              <span className="text-xs text-slate-400">
                {t.chapterLabel} {chapterId} / 20
                {preview ? ` • ${preview.durationMinutes} ${t.minutesRead}` : ""}
              </span>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-bold text-amber-50 sm:text-4xl">
              {preview?.title || `${t.chapterLabel} ${chapterId}`}
            </h1>
            {preview?.subtitle && (
              <p className="mt-2 text-base italic text-amber-200/80">
                {preview.subtitle}
              </p>
            )}
            {preview?.summary && (
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {preview.summary}
              </p>
            )}

            {/* Non-readable blurred placeholder visual lines */}
            <div
              aria-hidden="true"
              className="mt-6 select-none space-y-3 rounded-2xl border border-slate-800 bg-kailash-950/70 p-6 opacity-45 blur-[4px]"
            >
              <div className="h-4 w-3/4 rounded bg-slate-700" />
              <div className="h-4 w-full rounded bg-slate-700" />
              <div className="h-4 w-5/6 rounded bg-slate-700" />
              <div className="h-4 w-2/3 rounded bg-slate-700" />
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-amber-300">
              <Lock className="h-4 w-4" />
              <span>{t.lockedNotice}</span>
            </div>
          </div>

          <UnlockKathaPanel onUnlocked={fetchChapter} />

          {/* Quick Jump Index */}
          <div className="rounded-3xl border border-amber-500/20 bg-kailash-900/70 p-5">
            <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-amber-200">
              {t.allChapters} (1–5 {t.freeBadge} • 6–20 ₹11)
            </div>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={`/katha/${n}`}
                  className={`flex h-10 items-center justify-center rounded-xl text-xs font-semibold transition ${
                    n === chapterId
                      ? "bg-amber-400 text-kailash-950"
                      : n <= 5
                      ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30 hover:bg-emerald-500/25"
                      : "bg-kailash-950/75 text-slate-300 hover:bg-amber-500/15"
                  }`}
                >
                  {n}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* UNLOCKED KATHA READER & AUNTY VOICE STUDIO */
        <>
          <div className="sticky top-[68px] z-30 mt-4">
            <AuntyVoicePlayer
              blocks={narrationBlocks}
              activeBlockIndex={activeBlockIndex}
              onActiveBlockChange={setActiveBlockIndex}
              autoScroll={autoScroll}
              onAutoScrollChange={setAutoScroll}
              onChapterFinished={() => markChapterCompleted(chapter.id)}
              jumpRequestIndex={jumpRequestIndex}
              onJumpHandled={handleJumpHandled}
            />
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Story Column */}
            <article
              className={`lg:col-span-8 rounded-3xl border p-6 shadow-xl sm:p-10 ${
                isParchment
                  ? "border-amber-700/25 bg-sacred-cream text-stone-800"
                  : "border-amber-500/20 bg-kailash-900/75 text-slate-200"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-500">
                <BookOpen className="h-4 w-4" />
                <span>
                  {t.chapterLabel} {chapter.id} / 20 • {chapter.durationMinutes}{" "}
                  {t.minutesRead}
                </span>
              </div>

              <div
                ref={(el) => {
                  blockRefs.current[blockIndexById["title"]] = el;
                }}
                onClick={() => setJumpRequestIndex(blockIndexById["title"])}
                className={`mt-3 ${getHighlightClass("title")}`}
              >
                <h1
                  className={`font-serif text-3xl font-bold sm:text-4xl ${
                    isParchment ? "text-stone-900" : "text-amber-50"
                  }`}
                >
                  {chapter.title}
                </h1>
                <p
                  className={`mt-2 text-base italic ${
                    isParchment ? "text-amber-800" : "text-amber-200/80"
                  }`}
                >
                  {chapter.subtitle}
                </p>
              </div>

              {/* Aunty Warm Opening */}
              <div
                ref={(el) => {
                  blockRefs.current[blockIndexById["intro"]] = el;
                }}
                onClick={() => setJumpRequestIndex(blockIndexById["intro"])}
                className={`mt-6 rounded-2xl border p-4 sm:p-5 ${
                  isParchment
                    ? "border-amber-500/30 bg-amber-50 text-stone-800"
                    : "border-amber-400/25 bg-kailash-950/60 text-amber-100"
                } ${
                  activeBlockIndex === blockIndexById["intro"]
                    ? "ring-2 ring-amber-400"
                    : "cursor-pointer"
                }`}
              >
                <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-amber-500">
                  🪔 {meta.auntyName}
                </div>
                <p className={`${textSizeClass} italic`}>{chapter.auntyIntro}</p>
              </div>

              {/* Sacred Mantra Card */}
              <div
                ref={(el) => {
                  blockRefs.current[blockIndexById["mantra"]] = el;
                }}
                onClick={() => setJumpRequestIndex(blockIndexById["mantra"])}
                className={`mt-6 rounded-2xl border p-5 text-center ${
                  isParchment
                    ? "border-amber-600/30 bg-gradient-to-br from-amber-100/70 to-orange-50 text-stone-900"
                    : "border-amber-400/30 bg-gradient-to-br from-amber-500/10 to-indigo-950/70 text-amber-50"
                } ${
                  activeBlockIndex === blockIndexById["mantra"]
                    ? "ring-2 ring-amber-400"
                    : "cursor-pointer"
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-widest text-amber-500">
                  {t.sacredMantraTitle}
                </div>
                <div className="mt-2 font-serif text-xl font-bold sm:text-2xl">
                  {chapter.mantra.sanskrit}
                </div>
                <div className="mt-1 text-sm font-medium opacity-90">
                  {chapter.mantra.transliteration}
                </div>
                <div className="mt-1 text-xs opacity-75">
                  {chapter.mantra.meaning}
                </div>
              </div>

              {/* Sections */}
              <div className="mt-8 space-y-7">
                {chapter.sections.map((sec, sIdx) => {
                  const headId = `sec-${sIdx}-head`;
                  return (
                    <section key={headId} className="space-y-3.5">
                      <h2
                        ref={(el) => {
                          blockRefs.current[blockIndexById[headId]] = el;
                        }}
                        onClick={() => setJumpRequestIndex(blockIndexById[headId])}
                        className={`font-serif text-xl font-bold sm:text-2xl ${
                          isParchment ? "text-amber-900" : "text-amber-200"
                        } ${getHighlightClass(headId)}`}
                      >
                        {sec.heading}
                      </h2>

                      {sec.paragraphs.map((p, pIdx) => {
                        const pid = `sec-${sIdx}-p-${pIdx}`;
                        return (
                          <p
                            key={pid}
                            ref={(el) => {
                              blockRefs.current[blockIndexById[pid]] = el;
                            }}
                            onClick={() => setJumpRequestIndex(blockIndexById[pid])}
                            className={`${textSizeClass} ${getHighlightClass(pid)}`}
                          >
                            {p}
                          </p>
                        );
                      })}

                      {sec.bullets && (
                        <ul className="space-y-2.5 pl-4">
                          {sec.bullets.map((b, bIdx) => {
                            const bid = `sec-${sIdx}-b-${bIdx}`;
                            return (
                              <li
                                key={bid}
                                ref={(el) => {
                                  blockRefs.current[blockIndexById[bid]] = el;
                                }}
                                onClick={() => setJumpRequestIndex(blockIndexById[bid])}
                                className={`flex items-start gap-2.5 ${textSizeClass} ${getHighlightClass(
                                  bid
                                )}`}
                              >
                                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-amber-400" />
                                <span>{b}</span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </section>
                  );
                })}
              </div>

              {/* Key Lessons */}
              <div
                className={`mt-9 rounded-2xl border p-5 sm:p-6 ${
                  isParchment
                    ? "border-amber-600/25 bg-amber-50/80"
                    : "border-amber-400/20 bg-kailash-950/60"
                }`}
              >
                <h3
                  ref={(el) => {
                    blockRefs.current[blockIndexById["lessons-head"]] = el;
                  }}
                  onClick={() => setJumpRequestIndex(blockIndexById["lessons-head"])}
                  className={`flex items-center gap-2 font-serif text-lg font-bold ${
                    isParchment ? "text-amber-900" : "text-amber-200"
                  } ${getHighlightClass("lessons-head")}`}
                >
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span>{t.keyLessonsTitle}</span>
                </h3>
                <ul className="mt-3 space-y-2">
                  {chapter.keyLessons.map((lesson, lIdx) => {
                    const lid = `lesson-${lIdx}`;
                    return (
                      <li
                        key={lid}
                        ref={(el) => {
                          blockRefs.current[blockIndexById[lid]] = el;
                        }}
                        onClick={() => setJumpRequestIndex(blockIndexById[lid])}
                        className={`flex items-start gap-2.5 text-sm sm:text-base ${getHighlightClass(
                          lid
                        )}`}
                      >
                        <span className="text-amber-400">✦</span>
                        <span>{lesson}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Aunty Closing Blessing */}
              <div
                ref={(el) => {
                  blockRefs.current[blockIndexById["closing"]] = el;
                }}
                onClick={() => setJumpRequestIndex(blockIndexById["closing"])}
                className={`mt-7 rounded-2xl border p-5 ${
                  isParchment
                    ? "border-amber-600/30 bg-amber-100/60 text-stone-800"
                    : "border-amber-400/25 bg-gradient-to-r from-amber-500/10 to-indigo-950/60 text-amber-100"
                } ${
                  activeBlockIndex === blockIndexById["closing"]
                    ? "ring-2 ring-amber-400"
                    : "cursor-pointer"
                }`}
              >
                <p className={`${textSizeClass} italic`}>{chapter.auntyClosing}</p>
                <p className="mt-2 text-xs font-medium text-amber-500">
                  — {meta.auntyName} • {meta.auntyBlessing}
                </p>
              </div>

              {/* References */}
              <div className="mt-8 border-t border-amber-500/15 pt-5 text-xs opacity-75">
                <div className="font-semibold uppercase tracking-wider">
                  {t.referencesTitle}
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {chapter.references.map((ref, idx) => (
                    <li key={idx}>{ref}</li>
                  ))}
                </ul>
              </div>

              {/* Prev / Next Chapter Footer */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-amber-500/20 pt-6">
                {chapter.id > 1 ? (
                  <Link
                    href={`/katha/${chapter.id - 1}`}
                    className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 px-4 py-2 text-sm font-medium hover:bg-amber-500/15"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>
                      {t.previousChapter} ({chapter.id - 1})
                    </span>
                  </Link>
                ) : (
                  <span />
                )}

                {chapter.id < 20 && (
                  <Link
                    href={`/katha/${chapter.id + 1}`}
                    className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-2 text-sm font-semibold text-kailash-950 hover:bg-amber-300"
                  >
                    <span>
                      {t.nextChapter} ({chapter.id + 1})
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </article>

            {/* Right Sidebar: Artwork + Quick Chapter Index */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="overflow-hidden rounded-3xl border border-amber-500/20 bg-kailash-900/75 shadow-lg">
                <div className="flex items-center gap-2 border-b border-amber-500/15 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-amber-200">
                  <Images className="h-4 w-4 text-amber-300" />
                  <span>{t.visualDarshanTitle}</span>
                </div>
                <img
                  src={chapter.media.image}
                  alt={chapter.media.imageCaption}
                  className="w-full object-cover"
                />
                <p className="p-3.5 text-xs text-slate-300">
                  {chapter.media.imageCaption}
                </p>
              </div>

              <div className="rounded-3xl border border-amber-500/20 bg-kailash-900/75 p-4">
                <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-amber-200">
                  {t.allChapters}
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => {
                    const active = n === chapter.id;
                    const done = completedChapters.includes(n);
                    const isLockedItem = n > 5 && !user?.unlocked;
                    return (
                      <Link
                        key={n}
                        href={`/katha/${n}`}
                        className={`flex h-9 items-center justify-center gap-0.5 rounded-xl text-xs font-semibold transition ${
                          active
                            ? "bg-amber-400 text-kailash-950"
                            : done
                            ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30 hover:bg-emerald-500/25"
                            : isLockedItem
                            ? "bg-kailash-950/70 text-slate-500 hover:bg-amber-500/10 hover:text-amber-200"
                            : "bg-kailash-950/70 text-slate-300 hover:bg-amber-500/15 hover:text-amber-100"
                        }`}
                      >
                        {isLockedItem ? <Lock className="h-2.5 w-2.5" /> : null}
                        <span>{n}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
