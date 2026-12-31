import "server-only";
import OpenAI from "openai";
import { OpenAIRealtimeWebSocket } from "openai/realtime/websocket";
import { type LanguageCode, LANGUAGES } from "@/types";
import type { Segment } from "./schemas";

/** OpenAI's replacement for its text-to-speech models, which are retired. */
const SPEECH_MODEL = "gpt-realtime-2.1-mini";

const VOICES: Record<Segment["voice"], string[]> = {
  female: ["marin", "coral", "shimmer", "sage"],
  male: ["cedar", "ash", "verse", "echo"],
};

const SAMPLE_RATE = 24000;
const BYTES_PER_SAMPLE = 2;
const PAUSE = Buffer.alloc(SAMPLE_RATE * 0.4 * BYTES_PER_SAMPLE);
const TIMEOUT_MS = 120_000;

/** Reads a script aloud, with a voice for each speaker, as one WAV file. */
export async function createSpeech(
  segments: Segment[],
  language: LanguageCode,
  apiKey: string,
) {
  const speakers = Map.groupBy(segments, (segment) => segment.speaker);
  const used = { female: 0, male: 0 };
  const audio = new Map<Segment, Buffer>();

  await Promise.all(
    [...speakers.values()].map(async (lines) => {
      // A single speaker is always read by the same male voice.
      const voice = speakers.size > 1 ? lines[0].voice : "male";
      const voices = VOICES[voice];
      const clips = await readLines(
        lines.map((line) => line.text),
        voices[used[voice]++ % voices.length],
        language,
        apiKey,
      );
      lines.forEach((line, index) => audio.set(line, clips[index]));
    }),
  );

  return toWav(
    segments.flatMap((segment, index) => [
      ...(index > 0 ? [PAUSE] : []),
      audio.get(segment)!,
    ]),
  );
}

/** The model speaks many languages, and slips into English if not told. */
const getInstructions = (language: string) =>
  `You are a native speaker of ${language}, recording audio for people who learn it. Read the supplied text aloud exactly as written. Do not answer it or add anything.
Speak only ${language}, with the same native accent from start to finish. Pronounce every word as a native speaker of ${language} does, also names, short words and words that look like English.`;

/** Reads one speaker's lines in order. A connection keeps a single voice. */
async function readLines(
  lines: string[],
  voice: string,
  language: LanguageCode,
  apiKey: string,
) {
  const connection = new OpenAIRealtimeWebSocket(
    { model: SPEECH_MODEL },
    new OpenAI({ apiKey }),
  );
  const clips: Buffer[] = [];
  let chunks: Buffer[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  const output = {
    format: { type: "audio/pcm", rate: SAMPLE_RATE } as const,
    voice,
  };

  const readNext = () =>
    connection.send({
      type: "response.create",
      response: {
        // Leaves earlier lines out of the context, so they are not billed again.
        conversation: "none",
        output_modalities: ["audio"],
        audio: { output },
        reasoning: { effort: "minimal" },
        instructions: getInstructions(LANGUAGES[language]),
        input: [
          {
            type: "message",
            role: "user",
            content: [{ type: "input_text", text: lines[clips.length] }],
          },
        ],
      },
    });

  try {
    await new Promise<void>((resolve, reject) => {
      // Only the code is kept: OpenAI repeats part of the key in its messages.
      const fail = (reason: string) =>
        reject(new Error(`Speech failed: ${reason}`));
      timer = setTimeout(() => fail("timed out"), TIMEOUT_MS);

      connection.on("error", ({ error }) => fail(error?.code ?? "connection"));
      connection.socket.addEventListener("close", () => fail("closed early"));
      // A voice given only with a response is ignored, so the session sets it.
      connection.socket.addEventListener("open", () =>
        connection.send({
          type: "session.update",
          session: { type: "realtime", audio: { output } },
        }),
      );
      connection.on("session.updated", ({ session }) => {
        const audio = session.type === "realtime" ? session.audio : undefined;
        // Checked before any audio is made, as audio is the expensive part.
        if (audio?.output && audio.output.voice !== voice) {
          return fail(`got the voice ${audio.output.voice}, not ${voice}`);
        }
        readNext();
      });
      connection.on("response.output_audio.delta", ({ delta }) => {
        chunks.push(Buffer.from(delta, "base64"));
      });
      connection.on("response.done", ({ response }) => {
        if (response.status !== "completed" || chunks.length === 0) {
          return fail(response.status ?? "no audio");
        }
        const usedVoice = response.audio?.output?.voice;
        if (usedVoice && usedVoice !== voice) {
          console.warn(`Asked for the voice ${voice}, got ${usedVoice}`);
        }
        clips.push(Buffer.concat(chunks));
        chunks = [];
        if (clips.length < lines.length) readNext();
        else resolve();
      });
    });
  } finally {
    clearTimeout(timer);
    connection.close();
  }
  return clips;
}

/** Joins 16-bit mono samples and puts a WAV header in front. */
function toWav(clips: Buffer[]) {
  const samples = Buffer.concat(clips);
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + samples.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // Mono
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(SAMPLE_RATE * BYTES_PER_SAMPLE, 28);
  header.writeUInt16LE(BYTES_PER_SAMPLE, 32);
  header.writeUInt16LE(BYTES_PER_SAMPLE * 8, 34);
  header.write("data", 36);
  header.writeUInt32LE(samples.length, 40);
  return Buffer.concat([header, samples]);
}
