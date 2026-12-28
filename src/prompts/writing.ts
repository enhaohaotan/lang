import { buildPrompt, type PromptContext } from "./shared";

export const writingPrompt = (ctx: PromptContext) =>
  buildPrompt(
    ctx,
    `Write a writing assignment. Do not write the answer.
Put only the assignment in content.text: 2 to 4 sentences with the situation, the reader, the purpose and a word count suited to the level.`,
  );
