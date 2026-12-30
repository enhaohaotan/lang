import type { CefrLevel } from "@/types";
import { buildPrompt, type PromptContext } from "./shared";

/** How long the learner should speak. */
const DURATION: Record<CefrLevel, string> = {
  A1: "20 seconds",
  A2: "30 seconds",
  B1: "45 seconds",
  B2: "1 minute",
  C1: "1.5 minutes",
  C2: "2 minutes",
};

/** What the learner can do, summarized from the CEFR self-assessment grid. */
const LEVEL_GUIDE: Record<CefrLevel, string> = {
  A1: "uses simple phrases to describe where they live and people they know, and handles simple questions on very familiar topics",
  A2: "describes family, living conditions, education and work in a few simple sentences, and manages short routine exchanges",
  B1: "links simple phrases to tell a story, describe experiences and plans, and briefly explain opinions, and copes with most travel situations",
  B2: "speaks in clear detail on many subjects, defends a viewpoint and weighs the pros and cons of options",
  C1: "speaks fluently and precisely about complex subjects, develops particular points and reaches a fitting conclusion",
  C2: "speaks effortlessly on anything, with idioms, fine shades of meaning and a style that fits the context",
};

export const speakingPrompt = (ctx: PromptContext) =>
  buildPrompt(
    "speaking",
    ctx,
    LEVEL_GUIDE[ctx.level],
    `Write a speaking task the learner can do alone, out loud, in about ${DURATION[ctx.level]}.
Put only the task in content.text: 2 to 4 short sentences with the situation, the learner's role, what to talk about and how long to speak.`,
  );
