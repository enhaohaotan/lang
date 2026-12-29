import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

const IV_BYTES = 12;

async function encryptionKey() {
  const { ENCRYPTION_KEY } = getCloudflareContext().env;
  if (!ENCRYPTION_KEY) throw new Error("ENCRYPTION_KEY is required.");
  return crypto.subtle.importKey(
    "raw",
    Buffer.from(ENCRYPTION_KEY, "base64"),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
}

/** AES-GCM with a random IV in front of the ciphertext, as base64. */
export async function encrypt(text: string) {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await encryptionKey(),
    new TextEncoder().encode(text),
  );
  return Buffer.concat([iv, new Uint8Array(data)]).toString("base64");
}

export async function decrypt(encrypted: string) {
  const bytes = Buffer.from(encrypted, "base64");
  const data = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes.subarray(0, IV_BYTES) },
    await encryptionKey(),
    bytes.subarray(IV_BYTES),
  );
  return new TextDecoder().decode(data);
}
