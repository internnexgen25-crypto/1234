"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Clock,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { LANGUAGES } from "@/data/languages";
import {
  AuntyVoiceOption,
  getVoicesForLanguage,
  isSpeechSynthesisAvailable,
  selectBestAuntyVoice,
  splitIntoCalmSentences,
} from "@/lib/aunty-voice";
import { templeAmbience } from "@/lib/temple-ambience";

export interface NarrationBlock {
  id: string;
  text: string;
  isHeading?: boolean;
}

interface AuntyVoicePlayerProps {
  blocks: NarrationBlock[];
  activeBlockIndex: number | null;
  onActiveBlockChange: (index: number | null) => void;
  autoScroll: boolean;
  onAutoScrollChange: (val: boolean) => void;
  onChapterFinished?: () => void;
  jumpRequestIndex?: number | null;
  onJumpHandled?: () => void;
}

export function AuntyVoicePlayer({
  blocks,
  activeBlockIndex,
  onActiveBlockChange,
  autoScroll,
  onAutoScrollChange,
  onChapterFinished,
  jumpRequestIndex,
  onJumpHandled,
}: AuntyVoicePlayerProps) {
  const {
    lang,
    t,
    tanpuraEnabled,
    toggleTanpura,
    setTanpuraDucked,
  } = useApp();

  const meta = LANGUAGES[lang];
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [rate, setRate] = useState<number>(0.86);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>("");
  const [sleepMinutes, setSleepMinutes] = useState<number>(0);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);

  const statusRef = useRef(status);
  statusRef.current = status;
  const rateRef = useRef(rate);
  rateRef.current = rate;
  const currentIndexRef = useRef<number>(0);
  const sentenceQueueRef = useRef<string[]>([]);
  const sentenceIdxRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionIdRef = useRef<number>(0);

  useEffect(() => {
    const supported = isSpeechSynthesisAvailable();
    setSpeechSupported(supported);
    if (!supported) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        setVoices(list);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  const voiceOptions: AuntyVoiceOption[] = useMemo(
    () => getVoicesForLanguage(voices, lang),
    [voices, lang]
  );

  // Pick default best female voice whenever language or voices list updates
  useEffect(() => {
    if (voices.length === 0) return;
    const best = selectBestAuntyVoice(voices, lang);
    if (best) {
      setSelectedVoiceURI(best.voiceURI);
    }
  }, [voices, lang]);

  const clearPendingTimers = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopNarration = useCallback(() => {
    sessionIdRef.current += 1;
    clearPendingTimers();
    if (isSpeechSynthesisAvailable()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setStatus("idle");
    onActiveBlockChange(null);
    setTanpuraDucked(false);
  }, [clearPendingTimers, onActiveBlockChange, setTanpuraDucked]);

  // Cleanup when unmounting or changing language
  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
      clearPendingTimers();
      if (isSpeechSynthesisAvailable()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      setTanpuraDucked(false);
    };
  }, [clearPendingTimers, setTanpuraDucked]);

  const speakBlockFrom = useCallback(
    (blockIdx: number, sessionId: number) => {
      if (sessionId !== sessionIdRef.current) return;
      if (blockIdx >= blocks.length) {
        stopNarration();
        templeAmbience.playSoftChime();
        onChapterFinished?.();
        return;
      }

      currentIndexRef.current = blockIdx;
      onActiveBlockChange(blockIdx);
      const block = blocks[blockIdx];
      const sentences = splitIntoCalmSentences(block.text);

      if (sentences.length === 0) {
        speakBlockFrom(blockIdx + 1, sessionId);
        return;
      }

      sentenceQueueRef.current = sentences;
      sentenceIdxRef.current = 0;

      const speakNextSentence = () => {
        if (sessionId !== sessionIdRef.current) return;
        if (statusRef.current !== "playing") return;

        const sIdx = sentenceIdxRef.current;
        if (sIdx >= sentenceQueueRef.current.length) {
          const gapMs = block.isHeading ? 680 : 480;
          timerRef.current = setTimeout(() => {
            speakBlockFrom(blockIdx + 1, sessionId);
          }, gapMs);
          return;
        }

        const chunk = sentenceQueueRef.current[sIdx];
        const canSpeak = isSpeechSynthesisAvailable() && voices.length > 0;

        if (!canSpeak) {
          // Graceful visual reading pace fallback when no TTS voices exist
          const readMs = Math.max(2200, Math.min(6000, chunk.length * 65));
          timerRef.current = setTimeout(() => {
            sentenceIdxRef.current += 1;
            speakNextSentence();
          }, readMs);
          return;
        }

        try {
          const utterance = new SpeechSynthesisUtterance(chunk);
          const chosenVoice = selectBestAuntyVoice(voices, lang, selectedVoiceURI);
          if (chosenVoice) {
            utterance.voice = chosenVoice;
            utterance.lang = chosenVoice.lang;
          } else {
            utterance.lang = meta.speechLang;
          }
          // Warm, unhurried Aunty voice settings
          utterance.rate = block.isHeading
            ? Math.max(0.72, rateRef.current - 0.05)
            : rateRef.current;
          utterance.pitch = 0.96;
          utterance.volume = 0.95;

          utterance.onend = () => {
            if (sessionId !== sessionIdRef.current) return;
            if (statusRef.current !== "playing") return;
            sentenceIdxRef.current += 1;
            timerRef.current = setTimeout(speakNextSentence, 320);
          };

          utterance.onerror = () => {
            if (sessionId !== sessionIdRef.current) return;
            // Advance gently instead of getting stuck
            sentenceIdxRef.current += 1;
            timerRef.current = setTimeout(speakNextSentence, 450);
          };

          window.speechSynthesis.speak(utterance);
        } catch {
          sentenceIdxRef.current += 1;
          timerRef.current = setTimeout(speakNextSentence, 1800);
        }
      };

      speakNextSentence();
    },
    [
      blocks,
      lang,
      meta.speechLang,
      onActiveBlockChange,
      onChapterFinished,
      selectedVoiceURI,
      stopNarration,
      voices,
    ]
  );

  const startFromIndex = useCallback(
    (startIdx: number) => {
      clearPendingTimers();
      if (isSpeechSynthesisAvailable()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      sessionIdRef.current += 1;
      const sid = sessionIdRef.current;
      statusRef.current = "playing";
      setStatus("playing");
      setTanpuraDucked(true);
      templeAmbience.playSoftChime();

      timerRef.current = setTimeout(() => {
        speakBlockFrom(Math.max(0, Math.min(blocks.length - 1, startIdx)), sid);
      }, 350);
    },
    [blocks.length, clearPendingTimers, setTanpuraDucked, speakBlockFrom]
  );

  // Handle click-to-jump from story paragraphs
  useEffect(() => {
    if (jumpRequestIndex !== null && jumpRequestIndex !== undefined) {
      startFromIndex(jumpRequestIndex);
      onJumpHandled?.();
    }
  }, [jumpRequestIndex, onJumpHandled, startFromIndex]);

  const handlePlayPause = () => {
    if (status === "idle") {
      startFromIndex(0);
      return;
    }
    if (status === "playing") {
      clearPendingTimers();
      if (isSpeechSynthesisAvailable()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
      statusRef.current = "paused";
      setStatus("paused");
      setTanpuraDucked(false);
    } else {
      // Resume calmly from the current block
      startFromIndex(currentIndexRef.current);
    }
  };

  const handlePrevBlock = () => {
    const target = Math.max(0, (activeBlockIndex ?? currentIndexRef.current) - 1);
    startFromIndex(target);
  };

  const handleNextBlock = () => {
    const target = Math.min(
      blocks.length - 1,
      (activeBlockIndex ?? currentIndexRef.current) + 1
    );
    startFromIndex(target);
  };

  const handleHearGreeting = () => {
    if (!isSpeechSynthesisAvailable()) {
      templeAmbience.playTempleBell();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(meta.auntyGreeting);
      const chosen = selectBestAuntyVoice(voices, lang, selectedVoiceURI);
      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang;
      } else {
        utterance.lang = meta.speechLang;
      }
      utterance.rate = rate;
      utterance.pitch = 0.96;
      window.speechSynthesis.speak(utterance);
    } catch {
      templeAmbience.playTempleBell();
    }
  };

  // Sleep timer countdown
  useEffect(() => {
    if (sleepMinutes <= 0) {
      setSleepRemainingSec(0);
      return;
    }
    setSleepRemainingSec(sleepMinutes * 60);
  }, [sleepMinutes]);

  useEffect(() => {
    if (sleepRemainingSec <= 0) return;
    const interval = setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev <= 1) {
          stopNarration();
          if (tanpuraEnabled) toggleTanpura();
          setSleepMinutes(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [sleepRemainingSec, stopNarration, tanpuraEnabled, toggleTanpura]);

  const progressPct =
    activeBlockIndex !== null && blocks.length > 0
      ? Math.round(((activeBlockIndex + 1) / blocks.length) * 100)
      : 0;

  return (
    <div className="rounded-3xl border border-amber-400/30 bg-gradient-to-br from-kailash-900/95 via-kailash-900/90 to-indigo-950/90 p-5 shadow-xl shadow-black/40 backdrop-blur-md">
      {/* Top row: Aunty Persona + Status */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-full border border-amber-400/50 bg-gradient-to-br from-amber-500/30 to-rose-900/40 text-xl shadow-inner">
            <span aria-hidden="true">🪔</span>
            {status === "playing" && (
              <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-amber-400" />
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-amber-100">
                {meta.auntyName} • {t.auntyPlayerTitle}
              </h2>
              {status === "playing" && (
                <span className="flex items-end gap-0.5 h-4" aria-hidden="true">
                  <span className="voice-wave-bar w-0.5 rounded-full bg-amber-300" style={{ animationDelay: "0ms" }} />
                  <span className="voice-wave-bar w-0.5 rounded-full bg-amber-300" style={{ animationDelay: "180ms" }} />
                  <span className="voice-wave-bar w-0.5 rounded-full bg-amber-300" style={{ animationDelay: "360ms" }} />
                </span>
              )}
            </div>
            <p className="text-xs text-amber-200/80">
              {status === "playing"
                ? t.auntyReadingStatus
                : status === "paused"
                ? t.auntyPausedStatus
                : t.auntyReadyStatus}
              {activeBlockIndex !== null && (
                <span className="ml-2 text-amber-300">({progressPct}%)</span>
              )}
            </p>
          </div>
        </div>

        {/* Main transport controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevBlock}
            title={t.prevParagraph}
            aria-label={t.prevParagraph}
            className="rounded-full border border-slate-700 bg-kailash-950/70 p-2.5 text-slate-300 transition hover:border-amber-400/50 hover:text-amber-200"
          >
            <SkipBack className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handlePlayPause}
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-2.5 text-sm font-semibold text-kailash-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105"
          >
            {status === "playing" ? (
              <>
                <Pause className="h-4 w-4 fill-current" />
                <span>{t.pauseStory}</span>
              </>
            ) : status === "paused" ? (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>{t.resumeStory}</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                <span>{t.playStory}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleNextBlock}
            title={t.nextParagraph}
            aria-label={t.nextParagraph}
            className="rounded-full border border-slate-700 bg-kailash-950/70 p-2.5 text-slate-300 transition hover:border-amber-400/50 hover:text-amber-200"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          {status !== "idle" && (
            <button
              type="button"
              onClick={stopNarration}
              title={t.stopStory}
              aria-label={t.stopStory}
              className="rounded-full border border-rose-500/30 bg-rose-950/40 p-2.5 text-rose-200 transition hover:bg-rose-900/60"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-kailash-950">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Secondary peaceful controls */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5 text-xs">
        {/* Pace */}
        <label className="flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-kailash-950/70 px-3 py-1.5 text-slate-300">
          <span>{t.voiceSpeed}:</span>
          <select
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="bg-transparent font-medium text-amber-200 outline-none"
          >
            <option value={0.76} className="bg-kailash-900">0.76x ({t.slowPeaceful})</option>
            <option value={0.86} className="bg-kailash-900">0.86x ({meta.auntyName})</option>
            <option value={0.98} className="bg-kailash-900">0.98x ({t.normalPace})</option>
          </select>
        </label>

        {/* Voice select */}
        {voiceOptions.length > 0 && (
          <label className="flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-kailash-950/70 px-3 py-1.5 text-slate-300">
            <span>{t.voiceSelectLabel}:</span>
            <select
              value={selectedVoiceURI}
              onChange={(e) => setSelectedVoiceURI(e.target.value)}
              className="max-w-[160px] truncate bg-transparent font-medium text-amber-200 outline-none"
            >
              {voiceOptions.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI} className="bg-kailash-900">
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>
        )}

        {/* Test Aunty greeting */}
        <button
          type="button"
          onClick={handleHearGreeting}
          className="flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 font-medium text-amber-200 transition hover:bg-amber-500/20"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span>{t.testAuntyVoice}</span>
        </button>

        {/* Tanpura drone toggle */}
        <button
          type="button"
          onClick={toggleTanpura}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-medium transition ${
            tanpuraEnabled
              ? "border-amber-400/50 bg-amber-500/20 text-amber-100"
              : "border-slate-700/80 bg-kailash-950/70 text-slate-300 hover:border-amber-500/40"
          }`}
        >
          {tanpuraEnabled ? (
            <Volume2 className="h-3.5 w-3.5 text-amber-300" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-slate-400" />
          )}
          <span>{t.tanpuraAmbience}</span>
        </button>

        {/* Temple Bell */}
        <button
          type="button"
          onClick={() => templeAmbience.playTempleBell()}
          className="flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-kailash-950/70 px-3 py-1.5 text-slate-300 transition hover:border-amber-400/50 hover:text-amber-200"
        >
          <Bell className="h-3.5 w-3.5 text-amber-300" />
          <span>{t.templeBell}</span>
        </button>

        {/* Sleep Timer */}
        <label className="flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-kailash-950/70 px-3 py-1.5 text-slate-300">
          <Clock className="h-3.5 w-3.5 text-amber-300" />
          <span>{t.sleepTimer}:</span>
          <select
            value={sleepMinutes}
            onChange={(e) => setSleepMinutes(Number(e.target.value))}
            className="bg-transparent font-medium text-amber-200 outline-none"
          >
            <option value={0} className="bg-kailash-900">{t.off}</option>
            <option value={5} className="bg-kailash-900">5 min</option>
            <option value={15} className="bg-kailash-900">15 min</option>
            <option value={30} className="bg-kailash-900">30 min</option>
          </select>
          {sleepRemainingSec > 0 && (
            <span className="text-amber-300">
              ({Math.floor(sleepRemainingSec / 60)}:
              {(sleepRemainingSec % 60).toString().padStart(2, "0")})
            </span>
          )}
        </label>

        {/* Auto-scroll */}
        <label className="flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-700/80 bg-kailash-950/70 px-3 py-1.5 text-slate-300">
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={(e) => onAutoScrollChange(e.target.checked)}
            className="accent-amber-400"
          />
          <span>{t.autoFollowScroll}</span>
        </label>
      </div>

      {(!speechSupported || voices.length === 0) && (
        <p className="mt-3 text-xs text-amber-200/70">
          {t.noSpeechSupportNote}
        </p>
      )}
    </div>
  );
}
