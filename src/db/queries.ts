import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { connection } from "next/server";
import type {
  CefrLevel,
  InterfaceLanguage,
  LanguageCode,
  Skill,
  UserLevel,
} from "@/types";
import { db } from "./client";
import {
  knownLanguages,
  learningLanguages,
  materials,
  users,
  type NewMaterial,
  type User,
} from "./schema";

// better-sqlite3 is synchronous, so reads call `connection()` first to keep
// them out of the static prerender.

/** The MVP has no sign-in: the first (seeded) user is the current user. */
export async function getCurrentUser() {
  await connection();
  const user = db.select().from(users).orderBy(asc(users.id)).get();
  if (!user) throw new Error("No user found. Run `npm run db:setup` first.");
  return user;
}

export async function updateUser(
  userId: number,
  values: { name?: string; preferredLanguage?: InterfaceLanguage },
) {
  db.update(users).set(values).where(eq(users.id, userId)).run();
}

export async function getKnownLanguages(userId: number) {
  await connection();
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
  db.insert(knownLanguages)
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
  db.delete(knownLanguages).where(isKnownLanguage(userId, language)).run();
}

/** The language the user is learning now, with a level for each skill. */
export async function getLearningLanguage(user: User) {
  await connection();
  if (!user.learningLanguage) return undefined;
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
  db.transaction((tx) => {
    const known = tx
      .select()
      .from(knownLanguages)
      .where(isKnownLanguage(userId, language))
      .get();
    const level = known && known.level !== "native" ? known.level : "A1";
    tx.insert(learningLanguages)
      .values({
        userId,
        language,
        listeningLevel: level,
        speakingLevel: level,
        readingLevel: level,
        writingLevel: level,
      })
      .onConflictDoNothing()
      .run();
    tx.update(users)
      .set({ learningLanguage: language })
      .where(eq(users.id, userId))
      .run();
  });
}

export async function saveSkillLevels(
  userId: number,
  language: LanguageCode,
  levels: Record<`${Skill}Level`, CefrLevel>,
) {
  db.update(learningLanguages)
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
  await connection();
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
  await connection();
  return db
    .select()
    .from(materials)
    .where(and(eq(materials.userId, userId), eq(materials.skill, skill)))
    .orderBy(desc(materials.createdAt), desc(materials.id))
    .get();
}

export async function listMaterials(userId: number, limit = 100) {
  await connection();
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
  await connection();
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
  return db.insert(materials).values(values).returning().get();
}
