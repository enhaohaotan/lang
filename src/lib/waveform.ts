/** Width of one bar of the waveform and the gap after it, in pixels. */
export const BAR_WIDTH = 6;

/** Low, as the samples are only drawn. */
const SAMPLE_RATE = 8000;

/** Loudness from 0 to 1, raised so that normal speech is easy to see. */
export function getLevel(samples: Float32Array) {
  if (!samples.length) return 0;
  const power = samples.reduce((sum, sample) => sum + sample ** 2, 0);
  return Math.min(1, 1.8 * (power / samples.length) ** 0.25);
}

/**
 * Spreads this many bars over a whole recording. Each shows a short moment, as
 * while recording: averaged over its full stretch, every bar looks the same.
 */
export function getLevels(samples: Float32Array, bars: number) {
  return Array.from({ length: bars }, (_, bar) => {
    const start = Math.floor((bar / bars) * samples.length);
    return getLevel(samples.subarray(start, start + SAMPLE_RATE * 0.04));
  });
}

/** Reads the samples of an audio file. */
export async function readSamples(src: string, signal: AbortSignal) {
  const response = await fetch(src, { signal });
  const context = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const audio = await context.decodeAudioData(await response.arrayBuffer());
  return audio.getChannelData(0);
}
