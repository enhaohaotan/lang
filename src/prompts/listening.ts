import { buildPrompt, type PromptContext } from "./shared";

export const listeningPrompt = (ctx: PromptContext) =>
  buildPrompt(
    ctx,
    `Write a script meant to be heard, not read: 8 to 14 turns of natural spoken language. An announcement may use a single speaker.
Put only the script in content.text, one turn per line, each starting with the speaker's name and a colon.`,
  );
