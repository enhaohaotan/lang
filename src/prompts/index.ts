import type { Skill } from "@/types";
import { listeningPrompt } from "./listening";
import { readingPrompt } from "./reading";
import type { Prompt, PromptContext } from "./shared";
import { speakingPrompt } from "./speaking";
import { writingPrompt } from "./writing";

export const prompts: Record<Skill, (ctx: PromptContext) => Prompt> = {
  listening: listeningPrompt,
  speaking: speakingPrompt,
  reading: readingPrompt,
  writing: writingPrompt,
};
