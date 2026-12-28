import type { LanguageCode } from "@/types";

/**
 * Flag colours from left to right. Repeat a colour to make it wider.
 * Each comment names the source of the values. "No standard" means no official
 * shade was found, so a commonly used one is kept.
 */
const FLAG_COLORS: Record<LanguageCode, string[]> = {
  // National People's Congress, flag image for online use
  zh: ["#ee1c25", "#ffff00", "#ee1c25", "#ee1c25", "#ee1c25", "#ee1c25"],
  // United Kingdom: Flag Institute, Pantone 280 C and 186 C
  en: ["#012169", "#ffffff", "#c8102e", "#ffffff", "#012169"],
  // Pan-Arab colours, no standard
  ar: ["#000000", "#ffffff", "#007a3d", "#ce1126"],
  // Interior ministry guidance; white, red, blue is the national order
  cs: ["#ffffff", "#d70c0f", "#00469b"],
  // Nordic Council, RGB approximation of Pantone 186 C
  da: ["#d21034", "#ffffff", "#d21034", "#d21034"],
  // Federal government style guide
  de: ["#000000", "#ff0000", "#ffcc00"],
  // No standard: the law only names the colour
  el: ["#0d5eaf", "#ffffff", "#0d5eaf", "#ffffff", "#0d5eaf"],
  // Royal Decree 441/1981, converted from CIELAB
  es: ["#ad1519", "#fabd00", "#fabd00", "#ad1519"],
  // Government Decision 827/1993, converted from CIELAB
  fi: ["#ffffff", "#18447e", "#ffffff", "#ffffff"],
  // Government brand guidelines (Marque de l'État)
  fr: ["#000091", "#ffffff", "#e1000f"],
  // No flag: Attic pottery
  grc: ["#1a1a1a", "#c8642b", "#1a1a1a"],
  // Standard MSZ 1361:2009
  hu: ["#ce2939", "#ffffff", "#477050"],
  // 2006 decree, converted from Pantone textile colours
  it: ["#008c45", "#f4f5f0", "#cd212a"],
  // No standard: the law only names the colour
  ja: ["#ffffff", "#bc002d", "#ffffff"],
  // 1997 government standard, converted from CIE
  ko: ["#ffffff", "#cd2e3a", "#0047a0", "#ffffff"],
  // No flag: Tyrian purple and gold, worn by Roman emperors
  la: ["#66023c", "#d4a017", "#66023c"],
  // No standard: Pantone 200 and 281, used by flag makers
  nb: ["#ba0c2f", "#ffffff", "#00205b", "#ffffff", "#ba0c2f", "#ba0c2f"],
  // NEN standard of 1958, converted from CIE
  nl: ["#ae1c28", "#ffffff", "#21468b"],
  // Coat of Arms Act, converted from CIE
  pl: ["#e9e8e7", "#d4213d"],
  // Portugal, no standard
  pt: ["#006600", "#006600", "#ff0000", "#ff0000", "#ff0000"],
  // Law 176/2023
  ro: ["#002b7f", "#fcd116", "#ce1126"],
  // Government flag orders, Pantone 286 C and 485 C
  ru: ["#ffffff", "#0032a0", "#da291c"],
  // Official Sweden brand guide, NCS 4055-R95B and 0580-Y10R
  sv: ["#005293", "#fecb00", "#005293", "#005293"],
  // Standard DSTU 4512:2006
  uk: ["#0057b7", "#ffd700"],
};

/** A CSS gradient with one hard-edged band per colour. */
export function flagGradient(language: LanguageCode) {
  const colors = FLAG_COLORS[language];
  const stops = colors.map(
    (color, i) =>
      `${color} ${(i / colors.length) * 100}% ${((i + 1) / colors.length) * 100}%`,
  );
  return `linear-gradient(to right, ${stops.join(", ")})`;
}
