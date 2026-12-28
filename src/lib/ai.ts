import "server-only";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { Prompt } from "@/prompts/shared";
import type { Skill } from "@/types";
import { mockMaterial } from "./mock";
import { generatedMaterialSchema, type GeneratedMaterial } from "./schemas";

/** Real requests are opt-in, so development never spends tokens by accident. */
const isMockMode = () => process.env.AI_MODE !== "live";

export async function generateMaterial(
  skill: Skill,
  prompt: Prompt,
): Promise<GeneratedMaterial> {
  const schema = generatedMaterialSchema(skill);

  if (isMockMode()) {
    console.info(`[ai:mock] ${skill}\n${prompt.system}\n---\n${prompt.user}`);
    await new Promise((resolve) => setTimeout(resolve, 600));
    return schema.parse(mockMaterial(skill));
  }

  const model = process.env.OPENAI_MODEL;
  if (!model) throw new Error("OPENAI_MODEL is required when AI_MODE=live.");

  const response = await new OpenAI().responses.parse({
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
