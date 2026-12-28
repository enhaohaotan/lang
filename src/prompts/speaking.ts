import { buildPrompt, type PromptContext } from "./shared";

export const speakingPrompt = (ctx: PromptContext) =>
  buildPrompt(
    ctx,
    `Write a speaking exercise the learner can do alone, out loud.
Put only the exercise in content.text: 2 to 4 sentences that set the situation, the learner's role and what to talk about.`,
  );
