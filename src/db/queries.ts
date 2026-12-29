import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import { requireAccess } from "@/lib/access";
import type {
  AiModel,
  CefrLevel,
  InterfaceLanguage,
  LanguageCode,
  Skill,
  UserLevel,
} from "@/types";
import { getDb } from "./client";
import {
  aiSettings,
  knownLanguages,
  learningLanguages,
  materials,
  users,
  type NewMaterial,
  type User,
} from "./schema";

/** The user with the signed-in email, created on their first visit. */
export async function getCurrentUser() {
  const email = await requireAccess();
  const db = await getDb();
  const findUser = () =>
    db.select().from(users).where(eq(users.email, email)).get();

  let user = await findUser();
  if (!user) {
    await createUser(email);
    user = await findUser();
  }
  if (!user) throw new Error("The user could not be created.");
  return user;
}

/** Safe to run twice: the layout and the page load the user in parallel. */
async function createUser(email: string) {
  const db = await getDb();
  await db.batch([
    db
      .insert(users)
      .values({ name: email.split("@")[0], email, preferredLanguage: "en" })
      .onConflictDoNothing(),
    // The preferred language is always one of the known languages.
    db
      .insert(knownLanguages)
      .values({
        userId: sql`(select ${users.id} from ${users} where ${users.email} = ${email})`,
        language: "en",
        level: "native",
      })
      .onConflictDoNothing(),
  ]);
}

export async function updateUser(
  userId: number,
  values: { name?: string; preferredLanguage?: InterfaceLanguage },
) {
  const db = await getDb();
  await db.update(users).set(values).where(eq(users.id, userId)).run();
}

export async function getKnownLanguages(userId: number) {
  const db = await getDb();
  return db
    .select()
    .from(knownLanguages)
    .where(eq(knownLanguages.userId, userId))
    .all();
}

export async function saveKnownLanguage(
  userId: number,
  language: LanguageCode,
  level: UserLevel,
) {
  const db = await getDb();
  await db.insert(knownLanguages)
    .values({ userId, language, level })
    .onConflictDoUpdate({
      target: [knownLanguages.userId, knownLanguages.language],
      set: { level },
    })
    .run();
}

export async function removeKnownLanguage(
  userId: number,
  language: LanguageCode,
) {
  const db = await getDb();
  await db.delete(knownLanguages).where(isKnownLanguage(userId, language)).run();
}

/** The language the user is learning now, with a level for each skill. */
export async function getLearningLanguage(user: User) {
  if (!user.learningLanguage) return undefined;
  const db = await getDb();
  return db
    .select()
    .from(learningLanguages)
    .where(isLearningLanguage(user.id, user.learningLanguage))
    .get();
}

/** Makes a language the current one. Levels saved for it earlier are kept. */
export async function setLearningLanguage(
  userId: number,
  language: LanguageCode,
) {
  const db = await getDb();
  const known = await db
    .select()
    .from(knownLanguages)
    .where(isKnownLanguage(userId, language))
    .get();
  const level = known && known.level !== "native" ? known.level : "A1";
  // D1 has no interactive transactions; a batch succeeds or fails as a whole.
  await db.batch([
    db
      .insert(learningLanguages)
      .values({
        userId,
        language,
        listeningLevel: level,
        speakingLevel: level,
        readingLevel: level,
        writingLevel: level,
      })
      .onConflictDoNothing(),
    db
      .update(users)
      .set({ learningLanguage: language })
      .where(eq(users.id, userId)),
  ]);
}

export async function saveSkillLevels(
  userId: number,
  language: LanguageCode,
  levels: Record<`${Skill}Level`, CefrLevel>,
) {
  const db = await getDb();
  await db.update(learningLanguages)
    .set(levels)
    .where(isLearningLanguage(userId, language))
    .run();
}

function isKnownLanguage(userId: number, language: LanguageCode) {
  return and(
    eq(knownLanguages.userId, userId),
    eq(knownLanguages.language, language),
  );
}

function isLearningLanguage(userId: number, language: LanguageCode) {
  return and(
    eq(learningLanguages.userId, userId),
    eq(learningLanguages.language, language),
  );
}

export async function getMaterial(userId: number, skill: Skill, id: number) {
  const db = await getDb();
  return db
    .select()
    .from(materials)
    .where(
      and(
        eq(materials.id, id),
        eq(materials.userId, userId),
        eq(materials.skill, skill),
      ),
    )
    .get();
}

export async function getLatestMaterial(userId: number, skill: Skill) {
  const db = await getDb();
  return db
    .select()
    .from(materials)
    .where(and(eq(materials.userId, userId), eq(materials.skill, skill)))
    .orderBy(desc(materials.createdAt), desc(materials.id))
    .get();
}

export async function listMaterials(userId: number, limit = 100) {
  const db = await getDb();
  return db
    .select({
      id: materials.id,
      skill: materials.skill,
      language: materials.language,
      level: materials.level,
      genre: materials.genre,
      topic: materials.topic,
      title: materials.title,
      createdAt: materials.createdAt,
    })
    .from(materials)
    .where(eq(materials.userId, userId))
    .orderBy(desc(materials.createdAt), desc(materials.id))
    .limit(limit)
    .all();
}

/** Metadata for the prompt, so the model can avoid repeating itself. */
export async function getRecentMaterials(
  userId: number,
  skill: Skill,
  limit = 30,
) {
  const db = await getDb();
  return db
    .select({
      language: materials.language,
      level: materials.level,
      genre: materials.genre,
      topic: materials.topic,
      title: materials.title,
      summary: materials.summary,
    })
    .from(materials)
    .where(and(eq(materials.userId, userId), eq(materials.skill, skill)))
    .orderBy(desc(materials.createdAt), desc(materials.id))
    .limit(limit)
    .all();
}

export async function createMaterial(values: NewMaterial) {
  const db = await getDb();
  return db.insert(materials).values(values).returning().get();
}

export async function getAiSettings(userId: number) {
  const db = await getDb();
  return db
    .select()
    .from(aiSettings)
    .where(eq(aiSettings.userId, userId))
    .get();
}

export async function saveAiSettings(
  userId: number,
  values: { model: AiModel; encryptedKey: string; keyLast4: string },
) {
  const db = await getDb();
  await db
    .insert(aiSettings)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: aiSettings.userId, set: values })
    .run();
}

export async function removeAiSettings(userId: number) {
  const db = await getDb();
  await db.delete(aiSettings).where(eq(aiSettings.userId, userId)).run();
}
