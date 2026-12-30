import { z } from "zod";
import {
  AI_MODELS,
  CEFR_LEVELS,
  INTERFACE_LANGUAGES,
  LANGUAGE_CODES,
  type Skill,
  SKILLS,
  USER_LEVELS,
} from "@/types";

/* ---------- AI output ---------- */

const metadata = {
  genre: z.string().describe("Kind of text, one or two words"),
  topic: z.string().describe("Subject, one to three words"),
  title: z.string(),
  summary: z.string().describe("One sentence in English"),
};

const textContentSchema = z.object({
  text: z.string().describe("The full material as plain text"),
});

const segmentSchema = z.object({
  speaker: z
    .string()
    .nullable()
    .describe("The speaker's name in a conversation, otherwise null"),
  voice: z
    .enum(["female", "male"])
    .describe("The voice that suits the speaker, the same in all their turns"),
  text: z.string().describe("Only the words that are spoken"),
});
export type Segment = z.infer<typeof segmentSchema>;

/** What the model must return for speaking, reading and writing. */
export const textMaterialSchema = z.object({
  ...metadata,
  content: textContentSchema,
});

/** What the model must return for listening. */
export const listeningMaterialSchema = z.object({
  ...metadata,
  content: z.object({ segments: z.array(segmentSchema).min(1) }),
});

/** Shape of `materials.content`. */
export type MaterialContent =
  | z.infer<typeof textContentSchema>
  /** `audio` is the name of the file in the AUDIO bucket. */
  | { segments: Segment[]; audio: string };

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
