import type { CefrLevel } from "@/types";
import { buildPrompt, type PromptContext } from "./shared";

/** Short enough to read in a spare two or three minutes. */
const WORD_COUNT: Record<CefrLevel, number> = {
  A1: 100,
  A2: 150,
  B1: 220,
  B2: 300,
  C1: 400,
  C2: 500,
};

/** What the learner can do, summarized from the CEFR self-assessment grid. */
const LEVEL_GUIDE: Record<CefrLevel, string> = {
  A1: "understands familiar names, words and very simple sentences",
  A2: "understands very short, simple texts about everyday things, and short, simple personal messages",
  B1: "understands texts in common everyday or work language, including descriptions of events, feelings and wishes",
  B2: "understands articles on current issues that take a clear position, and contemporary prose fiction",
  C1: "understands long, complex factual and literary texts, notices differences in style, and copes with specialist subjects outside their field",
  C2: "easily understands practically any text, including abstract or literary ones with complex structure and language",
};

export const readingPrompt = (ctx: PromptContext) =>
  buildPrompt(
    "reading",
    ctx,
    LEVEL_GUIDE[ctx.level],
    `Write a short reading passage of about ${WORD_COUNT[ctx.level]} words.
Put only the passage in content.text, with a blank line between paragraphs.`,
  );
