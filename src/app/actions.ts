"use server";

import { getCloudflareContext } from "@opennextjs/cloudflare";
import { revalidatePath } from "next/cache";
import {
  createMaterial,
  getAiSettings,
  getCurrentUser,
  getKnownLanguages,
  getLearningLanguage,
  getRecentMaterials,
  removeAiSettings,
  removeKnownLanguage,
  saveAiSettings,
  saveKnownLanguage,
  saveSkillLevels,
  setLearningLanguage,
  updateUser,
} from "@/db/queries";
import {
  type AiCredentials,
  aiErrorMessage,
  checkCredentials,
  generateMaterial,
} from "@/lib/ai";
import { decrypt, encrypt } from "@/lib/crypto";
import { getI18n } from "@/lib/i18n";
import { createSpeech } from "@/lib/speech";
import {
  aiSettingsInputSchema,
  generateInputSchema,
  knownLanguageInputSchema,
  languageInputSchema,
  listeningMaterialSchema,
  preferredLanguageInputSchema,
  profileInputSchema,
  skillLevelsInputSchema,
  textMaterialSchema,
} from "@/lib/schemas";
import { prompts } from "@/prompts";
import type { Prompt } from "@/prompts/shared";
import type { LanguageCode, Skill } from "@/types";

export type FormState = { error?: string; saved?: boolean };

export async function generateAction(
  input: Skill,
): Promise<{ id?: number; error?: string }> {
  const { skill } = generateInputSchema.parse({ skill: input });

  const user = await getCurrentUser();
  const { t } = await getI18n();
  const learning = await getLearningLanguage(user);
  const ai = await getAiSettings(user.id);
  if (!learning || !ai) return { error: t.setUpFirst };

  const { language } = learning;
  const level = learning[`${skill}Level`];

  const prompt = prompts[skill]({
    language,
    level,
    recent: await getRecentMaterials(user.id, skill),
  });

  let id: number;
  try {
    const credentials = {
      model: ai.model,
      apiKey: await decrypt(ai.encryptedKey),
    };
    const generated =
      skill === "listening"
        ? await generateListening(prompt, language, credentials)
        : await generateMaterial(prompt, textMaterialSchema, credentials);
    const material = await createMaterial({
      userId: user.id,
      language,
      skill,
      level,
      ...generated,
    });
    id = material.id;
  } catch (error) {
    return { error: t[aiErrorMessage(error) ?? "generationFailed"] };
  }

  revalidatePath("/", "layout");
  return { id };
}

/** Writes the script, then reads it aloud and stores the audio. */
async function generateListening(
  prompt: Prompt,
  language: LanguageCode,
  credentials: AiCredentials,
) {
  const { content, ...metadata } = await generateMaterial(
    prompt,
    listeningMaterialSchema,
    credentials,
  );
  const { segments } = content;
  const speech = await createSpeech(segments, language, credentials.apiKey);
  const audio = `${crypto.randomUUID()}.wav`;
  await getCloudflareContext().env.AUDIO.put(audio, speech);
  return { ...metadata, content: { segments, audio } };
}

export async function setLearningLanguageAction(formData: FormData) {
  const { language } = languageInputSchema.parse(Object.fromEntries(formData));
  const user = await getCurrentUser();
  await setLearningLanguage(user.id, language);
  revalidatePath("/", "layout");
}

export async function saveSkillLevelsAction(formData: FormData) {
  const levels = skillLevelsInputSchema.parse(Object.fromEntries(formData));
  const user = await getCurrentUser();
  if (!user.learningLanguage) return;
  await saveSkillLevels(user.id, user.learningLanguage, levels);
  revalidatePath("/", "layout");
}

export async function saveKnownLanguageAction(formData: FormData) {
  const { language, level } = knownLanguageInputSchema.parse(
    Object.fromEntries(formData),
  );
  const user = await getCurrentUser();
  await saveKnownLanguage(user.id, language, level);
  revalidatePath("/", "layout");
}

export async function removeKnownLanguageAction(formData: FormData) {
  const { language } = languageInputSchema.parse(Object.fromEntries(formData));
  const user = await getCurrentUser();
  if (language === user.preferredLanguage) return;
  await removeKnownLanguage(user.id, language);
  revalidatePath("/", "layout");
}

export async function setPreferredLanguageAction(formData: FormData) {
  const { language } = preferredLanguageInputSchema.parse(
    Object.fromEntries(formData),
  );
  const user = await getCurrentUser();
  const isKnown = (await getKnownLanguages(user.id)).some(
    (row) => row.language === language,
  );
  if (!isKnown) return;
  await updateUser(user.id, { preferredLanguage: language });
  revalidatePath("/", "layout");
}

export async function updateProfileAction(formData: FormData) {
  const values = profileInputSchema.parse(Object.fromEntries(formData));
  const user = await getCurrentUser();
  await updateUser(user.id, values);
  revalidatePath("/", "layout");
}

export async function saveAiSettingsAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const input = aiSettingsInputSchema.parse(Object.fromEntries(formData));
  const { model } = input;
  const user = await getCurrentUser();
  const { t } = await getI18n();

  try {
    const saved = await getAiSettings(user.id);
    const apiKey =
      input.apiKey || (saved && (await decrypt(saved.encryptedKey)));
    if (!apiKey) return { error: t.keyRejected };

    await checkCredentials({ apiKey, model });
    await saveAiSettings(user.id, {
      model,
      encryptedKey: await encrypt(apiKey),
      keyLast4: apiKey.slice(-4),
    });
  } catch (error) {
    return { error: t[aiErrorMessage(error) ?? "keyCheckFailed"] };
  }

  revalidatePath("/settings");
  return { saved: true };
}

export async function removeAiSettingsAction() {
  const user = await getCurrentUser();
  await removeAiSettings(user.id);
  revalidatePath("/settings");
}
