import "server-only";
import { getCurrentUser } from "@/db/queries";
import { messages } from "./messages";

/** The interface follows the user's preferred language. */
export async function getI18n() {
  const { preferredLanguage: locale } = await getCurrentUser();
  return { locale, t: messages[locale] };
}
