export type LanguageCode = "en" | "hi" | "mr" | "gu" | "bn" | "ta";

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  nativeName: string;
  speechLang: string;
  fallbackSpeechLangs: string[];
  auntyName: string;
  auntyGreeting: string;
  auntyBlessing: string;
  preferredVoiceHints: string[];
}

export interface ChapterSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ChapterContent {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  auntyIntro: string;
  summary: string;
  mantra: {
    sanskrit: string;
    transliteration: string;
    meaning: string;
  };
  sections: ChapterSection[];
  keyLessons: string[];
  auntyClosing: string;
  references: string[];
  media: {
    image: string;
    imageCaption: string;
    gif: string;
    gifCaption: string;
    video: string;
    videoTitle: string;
  };
  durationMinutes: number;
}

export interface ChapterPreview {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  durationMinutes: number;
  image: string;
  sanskritMantra: string;
  isFree: boolean;
  unlocked: boolean;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "user" | "admin";
  unlocked: boolean;
  qrRefCode: string;
  latestPaymentStatus: "none" | "pending" | "approved" | "rejected";
  latestPaymentUtr?: string;
  latestPaymentNote?: string;
}
