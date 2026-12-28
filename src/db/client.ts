import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import { connection } from "next/server";
import * as schema from "./schema";

/** Waits for a real request first, so queries stay out of the prerender. */
export async function getDb() {
  await connection();
  return drizzle(getCloudflareContext().env.DB, { schema });
}
