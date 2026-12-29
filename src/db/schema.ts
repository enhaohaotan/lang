import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import type { MaterialContent } from "@/lib/schemas";
import {
  AI_MODELS,
  CEFR_LEVELS,
  INTERFACE_LANGUAGES,
  LANGUAGE_CODES,
  SKILLS,
  TOPICS,
  USER_LEVELS,
} from "@/types";

const now = () => new Date();

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  preferredLanguage: text("preferred_language", {
    enum: INTERFACE_LANGUAGES,
  }).notNull(),
  /** The one language materials are generated in. */
  learningLanguage: text("learning_language", { enum: LANGUAGE_CODES }),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(now),
});

/** Languages the user already knows. They will support AI explanations. */
export const knownLanguages = sqliteTable(
  "known_languages",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    language: text("language", { enum: LANGUAGE_CODES }).notNull(),
    level: text("level", { enum: USER_LEVELS }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(now),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(now)
      .$onUpdateFn(now),
  },
  (table) => [primaryKey({ columns: [table.userId, table.language] })],
);

/** Every language the user has studied. `users.learningLanguage` is current. */
export const learningLanguages = sqliteTable(
  "learning_languages",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    language: text("language", { enum: LANGUAGE_CODES }).notNull(),
    listeningLevel: text("listening_level", { enum: CEFR_LEVELS }).notNull(),
    speakingLevel: text("speaking_level", { enum: CEFR_LEVELS }).notNull(),
    readingLevel: text("reading_level", { enum: CEFR_LEVELS }).notNull(),
    writingLevel: text("writing_level", { enum: CEFR_LEVELS }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(now),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(now)
      .$onUpdateFn(now),
  },
  (table) => [primaryKey({ columns: [table.userId, table.language] })],
);

/** A row exists only while the user has an API key saved. */
export const aiSettings = sqliteTable("ai_settings", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  model: text("model", { enum: AI_MODELS }).notNull(),
  encryptedKey: text("encrypted_key").notNull(),
  /** Shown in Settings to tell keys apart. */
  keyLast4: text("key_last4").notNull(),
});

export const materials = sqliteTable(
  "materials",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    language: text("language", { enum: LANGUAGE_CODES }).notNull(),
    skill: text("skill", { enum: SKILLS }).notNull(),
    level: text("level", { enum: CEFR_LEVELS }).notNull(),
    genre: text("genre").notNull(),
    topic: text("topic", { enum: TOPICS }).notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    // SQLite has no jsonb column type: stored as JSON text, typed by Drizzle.
    content: text("content", { mode: "json" })
      .$type<MaterialContent>()
      .notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(now),
  },
  (table) => [
    index("materials_user_skill_created_idx").on(
      table.userId,
      table.skill,
      table.createdAt,
    ),
  ],
);

export type User = typeof users.$inferSelect;
export type Material = typeof materials.$inferSelect;
export type NewMaterial = typeof materials.$inferInsert;
