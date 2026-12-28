import { db } from "./client";
import { knownLanguages, learningLanguages, users } from "./schema";

if (db.select().from(users).get()) {
  console.log("Users already exist, nothing to seed.");
} else {
  db.transaction((tx) => {
    const user = tx
      .insert(users)
      .values({
        name: "Demo",
        email: "demo@example.com",
        preferredLanguage: "zh",
        learningLanguage: "en",
      })
      .returning()
      .get();
    tx.insert(knownLanguages)
      .values({ userId: user.id, language: "zh", level: "native" })
      .run();
    tx.insert(learningLanguages)
      .values({
        userId: user.id,
        language: "en",
        listeningLevel: "B1",
        speakingLevel: "B1",
        readingLevel: "B1",
        writingLevel: "B1",
      })
      .run();
  });
  console.log("Seeded demo user.");
}
