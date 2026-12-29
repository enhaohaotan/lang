import "server-only";
import OpenAI, { APIError } from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { Prompt } from "@/prompts/shared";
import type { AiModel, Skill } from "@/types";
import { generatedMaterialSchema, type GeneratedMaterial } from "./schemas";

export type AiCredentials = { apiKey: string; model: AiModel };

export async function generateMaterial(
  skill: Skill,
  prompt: Prompt,
  { apiKey, model }: AiCredentials,
): Promise<GeneratedMaterial> {
  const schema = generatedMaterialSchema(skill);
  const response = await new OpenAI({ apiKey }).responses.parse({
    model,
    instructions: prompt.system,
    input: prompt.user,
    text: { format: zodTextFormat(schema, "material") },
  });
  if (!response.output_parsed) {
    throw new Error("The model returned no usable material.");
  }
  return response.output_parsed;
}

/** Throws if the key is rejected or cannot use the model. Costs no tokens. */
export async function checkCredentials({ apiKey, model }: AiCredentials) {
  await new OpenAI({ apiKey }).models.retrieve(model);
}

/**
 * Logs an AI error and returns the message to show for it. OpenAI repeats part
 * of the key in its error text, so only the status and code are logged.
 */
export function aiErrorMessage(error: unknown) {
  if (!(error instanceof APIError)) {
    console.error("AI request failed", error);
    return undefined;
  }
  console.error("AI request failed", error.status, error.code);
  if (error.status === 401) return "keyRejected";
  if (error.status === 403 || error.status === 404) return "modelUnavailable";
  return undefined;
}
