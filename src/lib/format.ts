import {
  LANGUAGE_CODES,
  type InterfaceLanguage,
  type LanguageCode,
} from "@/types";
import { messages } from "./messages";

export function formatDate(date: Date, locale: InterfaceLanguage) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, {
    dateStyle: "medium",
  }).format(date);
}

/** A language's name in the interface language, such as "Danish" or "丹麦语". */
export function languageName(code: LanguageCode, locale: InterfaceLanguage) {
  // Cloudflare Workers has no name for this one.
  if (code === "grc") return messages[locale].ancientGreek;
  const name =
    new Intl.DisplayNames([locale], { type: "language" }).of(code) ?? code;
  return name[0].toLocaleUpperCase(locale) + name.slice(1);
}

/** All languages, sorted by their name in the interface language. */
export function languageOptions(locale: InterfaceLanguage) {
  return LANGUAGE_CODES.map((code) => ({
    code,
    name: languageName(code, locale),
  })).sort((a, b) => a.name.localeCompare(b.name, locale));
}

export const textDirection = (language: LanguageCode) =>
  language === "ar" ? "rtl" : "ltr";

export const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);
