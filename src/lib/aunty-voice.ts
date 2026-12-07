"use client";

import { LANGUAGES } from "@/data/languages";
import { LanguageCode } from "@/types/katha";

export interface AuntyVoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  isPreferredFemale: boolean;
}

export function isSpeechSynthesisAvailable(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

/**
 * Scores available system voices to find the warmest, peaceful Aunty voice
 * matching the chosen language.
 */
export function selectBestAuntyVoice(
  voices: SpeechSynthesisVoice[],
  lang: LanguageCode,
  preferredVoiceURI?: string
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  if (preferredVoiceURI) {
    const exact = voices.find((v) => v.voiceURI === preferredVoiceURI);
    if (exact) return exact;
  }

  const meta = LANGUAGES[lang];
  const langPrefix = lang.toLowerCase();

  const scoreVoice = (voice: SpeechSynthesisVoice): number => {
    const vLang = voice.lang.toLowerCase();
    const vName = voice.name.toLowerCase();
    let score = 0;

    if (vLang === meta.speechLang.toLowerCase()) {
      score += 120;
    } else if (
      meta.fallbackSpeechLangs.some((fb) => vLang === fb.toLowerCase())
    ) {
      score += 95;
    } else if (vLang.startsWith(langPrefix)) {
      score += 80;
    } else if (vLang.includes("in") && lang !== "en") {
      score += 20;
    }

    // Prioritize natural / female / Indian voices for warm Aunty timbre
    for (let i = 0; i < meta.preferredVoiceHints.length; i++) {
      if (vName.includes(meta.preferredVoiceHints[i])) {
        score += 45 - i * 2;
      }
    }

    if (vName.includes("natural") || vName.includes("neural")) {
      score += 35;
    }
    if (vName.includes("google") || vName.includes("microsoft")) {
      score += 15;
    }
    if (
      vName.includes("male") ||
      vName.includes("david") ||
      vName.includes("mark") ||
      vName.includes("rishi") ||
      vName.includes("hemant") ||
      vName.includes("prabhat") ||
      vName.includes("valluvar") ||
      vName.includes("niranjan")
    ) {
      score -= 25;
    }

    return score;
  };

  const sorted = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return sorted[0] || null;
}

export function getVoicesForLanguage(
  voices: SpeechSynthesisVoice[],
  lang: LanguageCode
): AuntyVoiceOption[] {
  const prefix = lang.toLowerCase();
  const meta = LANGUAGES[lang];

  const matching = voices.filter((v) => {
    const vl = v.lang.toLowerCase();
    return (
      vl.startsWith(prefix) ||
      meta.fallbackSpeechLangs.some((fb) => vl.startsWith(fb.slice(0, 2).toLowerCase()))
    );
  });

  const pool = matching.length > 0 ? matching : voices.slice(0, 12);

  return pool.map((v) => {
    const lower = v.name.toLowerCase();
    const isPreferredFemale = meta.preferredVoiceHints.some((hint) =>
      lower.includes(hint)
    );
    return {
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
      isPreferredFemale,
    };
  });
}

/**
 * Splits a long paragraph into gentle breath-sized sentences so Web Speech
 * never truncates and reads with calm, unhurried pauses.
 */
export function splitIntoCalmSentences(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  // Split at English periods/question/exclamation, Devanagari danda (।), Tamil/Bengali/Gujarati punctuation
  const rawParts = cleaned
    .split(/(?<=[.!?।॥])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  // Further split very long sentences (> 170 chars) at commas or semicolons for breathing space
  const chunks: string[] = [];
  for (const part of rawParts) {
    if (part.length <= 170) {
      chunks.push(part);
    } else {
      const subParts = part
        .split(/(?<=[,;—–])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      let current = "";
      for (const sub of subParts) {
        if ((current + " " + sub).trim().length > 165 && current) {
          chunks.push(current.trim());
          current = sub;
        } else {
          current = current ? `${current} ${sub}` : sub;
        }
      }
      if (current.trim()) chunks.push(current.trim());
    }
  }

  return chunks;
}
