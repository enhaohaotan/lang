import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { NextRequest } from "next/server";
import { getCurrentUser, getMaterial } from "@/db/queries";

/** Plays the audio of a listening material to the user who owns it. */
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/audio/[id]">,
) {
  const { id } = await params;
  const user = await getCurrentUser();
  const material = await getMaterial(user.id, "listening", Number(id));
  if (!material || !("audio" in material.content)) return notFound();

  const { AUDIO } = getCloudflareContext().env;
  const { audio } = material.content;
  const file = await AUDIO.head(audio);
  if (!file) return notFound();

  const headers = {
    "Content-Type": "audio/wav",
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=31536000, immutable",
  };

  // Safari only plays audio from servers that can send a part of the file.
  const range = parseRange(request.headers.get("range"), file.size);
  const object = await AUDIO.get(audio, { range });
  if (!object) return notFound();
  if (!range) {
    return new Response(object.body, {
      headers: { ...headers, "Content-Length": String(file.size) },
    });
  }
  const { offset, length } = range;
  return new Response(object.body, {
    status: 206,
    headers: {
      ...headers,
      "Content-Length": String(length),
      "Content-Range": `bytes ${offset}-${offset + length - 1}/${file.size}`,
    },
  });
}

const notFound = () => new Response("Not found", { status: 404 });

/** Reads `bytes=0-99`, `bytes=100-` and `bytes=-100`. */
function parseRange(header: string | null, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? "");
  if (!match || (!match[1] && !match[2])) return undefined;
  const [, first, last] = match;
  const offset = first ? Number(first) : Math.max(0, size - Number(last));
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
  // A range that makes no sense may be ignored: the whole file is sent.
  return offset <= end ? { offset, length: end - offset + 1 } : undefined;
}
