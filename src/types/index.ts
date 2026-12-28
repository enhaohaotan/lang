export const SKILLS = ["listening", "speaking", "reading", "writing"] as const;

export type Skill = (typeof SKILLS)[number];

export const GENRES = {
  listening: ["dialogue", "interview", "announcement"],
  speaking: ["roleplay", "discussion", "description"],
  reading: ["story", "news", "essay"],
  writing: ["email", "opinion", "narrative"],
} as const satisfies Record<Skill, readonly string[]>;

export const TOPICS = [
  "family",
  "home",
  "food",
  "health",
  "work",
  "education",
  "shopping",
  "travel",
  "culture",
  "nature",
  "technology",
] as const;

export type Topic = (typeof TOPICS)[number];

export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

export type CefrLevel = (typeof CEFR_LEVELS)[number];

export const USER_LEVELS = [...CEFR_LEVELS, "native"] as const;

export type UserLevel = (typeof USER_LEVELS)[number];

export const LANGUAGES = {
  zh: "Chinese (Simplified)",
  en: "English",
  ar: "Arabic",
  cs: "Czech",
  da: "Danish",
  de: "German",
  el: "Greek",
  es: "Spanish",
  fi: "Finnish",
  fr: "French",
  grc: "Ancient Greek",
  hu: "Hungarian",
  it: "Italian",
  ja: "Japanese",
  ko: "Korean",
  la: "Latin",
  nb: "Norwegian (Bokmål)",
  nl: "Dutch",
  pl: "Polish",
  pt: "Portuguese",
  ro: "Romanian",
  ru: "Russian",
  sv: "Swedish",
  uk: "Ukrainian",
} as const;

export type LanguageCode = keyof typeof LANGUAGES;

export const LANGUAGE_CODES = Object.keys(LANGUAGES) as [
  LanguageCode,
  ...LanguageCode[],
];

/** Classical languages can be learned and known, but not preferred. */
export type InterfaceLanguage = Exclude<LanguageCode, "la" | "grc">;

export const isInterfaceLanguage = (
  code: LanguageCode,
): code is InterfaceLanguage => code !== "la" && code !== "grc";

export const INTERFACE_LANGUAGES = LANGUAGE_CODES.filter(
  isInterfaceLanguage,
) as [InterfaceLanguage, ...InterfaceLanguage[]];
