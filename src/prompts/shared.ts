import {
  type CefrLevel,
  type LanguageCode,
  LANGUAGES,
  type Topic,
  TOPICS,
} from "@/types";

export type RecentMaterial = {
  language: LanguageCode;
  level: CefrLevel;
  genre: string;
  topic: Topic;
  title: string;
  summary: string;
};

export type PromptContext = {
  language: LanguageCode;
  level: CefrLevel;
  /** Allowed genres for the skill. */
  genres: readonly string[];
  /** Metadata of the latest materials for the skill, newest first. */
  recent: RecentMaterial[];
};

export type Prompt = { system: string; user: string };

const LEVEL_GUIDE: Record<CefrLevel, string> = {
  A1: "Very short sentences, present tense, everyday words only.",
  A2: "Short, simple sentences, common tenses, familiar everyday situations.",
  B1: "Clear standard language, connected sentences, some less common words.",
  B2: "Varied sentence structure, some abstract ideas and idiomatic phrasing.",
  C1: "Complex, nuanced language with implicit meaning and idioms.",
  C2: "Fully natural, sophisticated language with stylistic subtlety.",
};

/** Wraps skill-specific instructions with the parts every skill shares. */
export function buildPrompt(ctx: PromptContext, instructions: string): Prompt {
  const language = LANGUAGES[ctx.language];

  const system = [
    `You write learning material for people studying ${language} and decide what the learner should get next.`,
    `Write the title and the material in ${language}. Write the summary in English.`,
    `Match CEFR level ${ctx.level}: ${LEVEL_GUIDE[ctx.level]}`,
    "Return plain text in every field, without Markdown.",
    "",
    instructions,
  ].join("\n");

  const user = [
    `Genre: choose one of ${ctx.genres.join(", ")}`,
    `Topic: choose one of ${TOPICS.join(", ")}`,
    ...(ctx.recent.length > 0
      ? [
          "",
          "The learner's latest materials, newest first. Make the next one clearly different: vary the genre and topic, and never reuse a story, situation or angle.",
          ...ctx.recent.map((material) => JSON.stringify(material)),
        ]
      : []),
  ].join("\n");

  return { system, user };
}
