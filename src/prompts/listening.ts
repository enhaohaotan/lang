import type { CefrLevel } from "@/types";
import { buildPrompt, type PromptContext } from "./shared";

/** About half a minute to a little over a minute of speech. */
const WORD_COUNT: Record<CefrLevel, number> = {
  A1: 40,
  A2: 60,
  B1: 90,
  B2: 130,
  C1: 170,
  C2: 200,
};

/** What the learner can do, summarized from the CEFR self-assessment grid. */
const LEVEL_GUIDE: Record<CefrLevel, string> = {
  A1: "recognizes everyday words and basic phrases about themselves, their family and things around them, if speech is slow and clear",
  A2: "follows very common words and phrases about daily life, such as family, shopping and work, and gets the point of short, simple messages",
  B1: "follows the main points of clear, standard speech about work, school, free time and topics of personal interest",
  B2: "follows longer speech and complex arguments on fairly familiar topics, including news and films in standard language",
  C1: "follows long speech even when it is loosely structured and connections are implied rather than stated",
  C2: "follows any natural speech at full native speed",
};

export const listeningPrompt = (ctx: PromptContext) =>
  buildPrompt(
    "listening",
    ctx,
    LEVEL_GUIDE[ctx.level],
    `Write a short script of about ${WORD_COUNT[ctx.level]} words in natural spoken language, meant to be heard, not read.
If it is a conversation, make each turn a segment with the speaker's name. Otherwise return a single segment without a name. A man reads it, so when the speaker talks about himself, use masculine forms wherever the language marks gender, such as in adjectives and participles. Names are not read aloud, so never put them in front of the text.`,
  );
