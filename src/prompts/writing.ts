import type { CefrLevel } from "@/types";
import { buildPrompt, type PromptContext } from "./shared";

/** How much the learner should write. */
const WORD_COUNT: Record<CefrLevel, number> = {
  A1: 30,
  A2: 50,
  B1: 80,
  B2: 120,
  C1: 160,
  C2: 200,
};

/** What the learner can do, summarized from the CEFR self-assessment grid. */
const LEVEL_GUIDE: Record<CefrLevel, string> = {
  A1: "writes a short, simple postcard and fills in personal details on a form",
  A2: "writes short, simple notes and messages, and a very simple personal letter",
  B1: "writes simple connected text on familiar topics, and personal letters about experiences and impressions",
  B2: "writes clear, detailed text on many subjects, including essays and reports that argue for or against a view",
  C1: "writes clear, well-structured text on complex subjects, stresses what matters most and adapts the style to the reader",
  C2: "writes smooth, stylish and complex letters, reports and articles with an effective logical structure, as well as summaries and reviews",
};

export const writingPrompt = (ctx: PromptContext) =>
  buildPrompt(
    "writing",
    ctx,
    LEVEL_GUIDE[ctx.level],
    `Write a writing task that asks for about ${WORD_COUNT[ctx.level]} words. Do not write the answer.
Put only the task in content.text: 2 to 4 short sentences with the situation, the reader, the purpose and the word count.`,
  );
