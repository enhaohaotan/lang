import {
  type CefrLevel,
  type LanguageCode,
  LANGUAGES,
  type Skill,
} from "@/types";

export type RecentMaterial = {
  language: LanguageCode;
  level: CefrLevel;
  genre: string;
  topic: string;
  title: string;
  summary: string;
};

export type PromptContext = {
  language: LanguageCode;
  level: CefrLevel;
  /** Metadata of the latest materials for the skill, newest first. */
  recent: RecentMaterial[];
};

export type Prompt = { system: string; user: string };

/**
 * Wraps skill-specific instructions with the parts every skill shares.
 * The level guides come from the CEFR self-assessment grid:
 * https://europass.europa.eu/system/files/2020-05/CEFR%20self-assessment%20grid%20EN.pdf
 */
export function buildPrompt(
  skill: Skill,
  ctx: PromptContext,
  levelGuide: string,
  instructions: string,
): Prompt {
  const language = LANGUAGES[ctx.language];

  const system = [
    `You write learning material for people studying ${language} and decide what the learner should get next.`,
    `Write the genre, topic, title and material in ${language}. Write the summary in English.`,
    `The learner is at CEFR level ${ctx.level} in ${skill}: ${levelGuide}. Match the material to this level.`,
    "Return plain text in every field, without Markdown.",
    "",
    instructions,
  ].join("\n");

  const user = [
    "Choose a genre that suits the exercise and a specific topic, then write the next material. Favor topics from everyday life, with something different now and then.",
    ...(ctx.recent.length > 0
      ? [
          "",
          "The learner's latest materials, newest first. Vary the genre and topic, and try not to repeat a story, situation or angle.",
          ...ctx.recent.map((material) => JSON.stringify(material)),
        ]
      : []),
  ].join("\n");

  return { system, user };
}
