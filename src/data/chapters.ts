import { ChapterContent, LanguageCode } from "@/types/katha";
import { CHAPTERS_EN } from "./chapters-en";
import { CHAPTERS_HI } from "./chapters-hi";
import { CHAPTERS_MR } from "./chapters-mr";
import { CHAPTERS_GU } from "./chapters-gu";
import { CHAPTERS_BN } from "./chapters-bn";
import { CHAPTERS_TA } from "./chapters-ta";

export const CHAPTERS_BY_LANGUAGE: Record<LanguageCode, ChapterContent[]> = {
  en: CHAPTERS_EN,
  hi: CHAPTERS_HI,
  mr: CHAPTERS_MR,
  gu: CHAPTERS_GU,
  bn: CHAPTERS_BN,
  ta: CHAPTERS_TA,
};

export function getChapters(lang: LanguageCode): ChapterContent[] {
  return CHAPTERS_BY_LANGUAGE[lang] ?? CHAPTERS_EN;
}

export function getChapterById(
  lang: LanguageCode,
  id: number
): ChapterContent | undefined {
  return getChapters(lang).find((c) => c.id === id);
}
