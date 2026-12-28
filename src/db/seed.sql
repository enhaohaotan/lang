-- Demo user. Safe to run again: existing rows are kept.
INSERT OR IGNORE INTO users (id, name, email, preferred_language, learning_language, created_at)
VALUES (1, 'Demo', 'demo@example.com', 'en', 'en', unixepoch() * 1000);

INSERT OR IGNORE INTO known_languages (user_id, language, level, created_at, updated_at)
VALUES (1, 'en', 'native', unixepoch() * 1000, unixepoch() * 1000);

INSERT OR IGNORE INTO learning_languages (user_id, language, listening_level, speaking_level, reading_level, writing_level, created_at, updated_at)
VALUES (1, 'en', 'B1', 'B1', 'B1', 'B1', unixepoch() * 1000, unixepoch() * 1000);
