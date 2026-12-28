import { buildPrompt, type PromptContext } from "./shared";

export const readingPrompt = (ctx: PromptContext) =>
  buildPrompt(
    ctx,
    `Write a reading passage of 3 to 5 paragraphs, about 100 words in total at A1 and up to 500 at C2.
Put only the passage in content.text, with a blank line between paragraphs.`,
  );
