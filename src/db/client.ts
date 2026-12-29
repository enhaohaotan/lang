import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { drizzle } from "drizzle-orm/d1";
import { requireAccess } from "@/lib/access";
import * as schema from "./schema";

/** All data goes through here, so this is where access is checked. */
export async function getDb() {
  await requireAccess();
  return drizzle(getCloudflareContext().env.DB, { schema });
}
