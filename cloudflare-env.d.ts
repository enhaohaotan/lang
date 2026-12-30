interface CloudflareEnv {
  DB: D1Database;
  /** Audio of the listening materials. */
  AUDIO: R2Bucket;
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  /** Secret: 32 random bytes as base64. Encrypts the saved OpenAI key. */
  ENCRYPTION_KEY?: string;
}
