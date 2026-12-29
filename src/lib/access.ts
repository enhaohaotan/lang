import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { headers } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";

let keys: ReturnType<typeof createRemoteJWKSet> | undefined;

/**
 * Returns the signed-in email from the token Cloudflare Access adds to each
 * request, and throws without a valid one. `next dev` runs without Access, so
 * a demo user is signed in there.
 */
export const requireAccess = cache(async (): Promise<string> => {
  // Waits for a real request, so nothing here runs in the prerender.
  await connection();
  if (process.env.NODE_ENV === "development") {
    return "demo@example.com";
  }

  const { ACCESS_TEAM_DOMAIN, ACCESS_AUD } = getCloudflareContext().env;
  if (!ACCESS_TEAM_DOMAIN || !ACCESS_AUD) {
    throw new Error("ACCESS_TEAM_DOMAIN and ACCESS_AUD are required.");
  }
  const token = (await headers()).get("cf-access-jwt-assertion");
  if (!token) throw new Error("Not signed in.");

  keys ??= createRemoteJWKSet(
    new URL("/cdn-cgi/access/certs", ACCESS_TEAM_DOMAIN),
  );
  const { payload } = await jwtVerify(token, keys, {
    issuer: ACCESS_TEAM_DOMAIN,
    audience: ACCESS_AUD,
    algorithms: ["RS256"],
  });
  if (typeof payload.email !== "string") throw new Error("Not signed in.");
  return payload.email.toLowerCase();
});
