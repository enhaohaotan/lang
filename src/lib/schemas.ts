import { z } from "zod";
import {
  AI_MODELS,
  CEFR_LEVELS,
  GENRES,
  INTERFACE_LANGUAGES,
  LANGUAGE_CODES,
  type Skill,
  SKILLS,
  TOPICS,
  USER_LEVELS,
} from "@/types";

/* ---------- AI output ---------- */

/** Shape of `materials.content`. */
export const contentSchema = z.object({
  text: z.string().describe("The full material as plain text"),
});
export type MaterialContent = z.infer<typeof contentSchema>;

/** Full object the model must return for a skill. */
export function generatedMaterialSchema(skill: Skill) {
  return z.object({
    genre: z.enum(GENRES[skill]),
    topic: z.enum(TOPICS),
    title: z.string(),
    summary: z.string().describe("One sentence in English"),
    content: contentSchema,
  });
}
export type GeneratedMaterial = z.infer<
  ReturnType<typeof generatedMaterialSchema>
>;

/* ---------- Form input ---------- */

export const generateInputSchema = z.object({ skill: z.enum(SKILLS) });

export const languageInputSchema = z.object({
  language: z.enum(LANGUAGE_CODES),
});

export const preferredLanguageInputSchema = z.object({
  language: z.enum(INTERFACE_LANGUAGES),
});

const cefrLevel = z.enum(CEFR_LEVELS);
export const skillLevelsInputSchema = z.object({
  listeningLevel: cefrLevel,
  speakingLevel: cefrLevel,
  readingLevel: cefrLevel,
  writingLevel: cefrLevel,
} satisfies Record<`${Skill}Level`, z.ZodType>);

export const knownLanguageInputSchema = languageInputSchema.extend({
  level: z.enum(USER_LEVELS),
});

export const profileInputSchema = z.object({
  name: z.string().trim().min(1).max(60),
});

/** An empty key keeps the saved one. */
export const aiSettingsInputSchema = z.object({
  /** Left out when only the model changes. */
  apiKey: z.string().trim().max(500).optional(),
  model: z.enum(AI_MODELS),
});
