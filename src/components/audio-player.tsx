"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Messages } from "@/lib/messages";
import { BAR_WIDTH, getLevels, readSamples } from "@/lib/waveform";

const SPEEDS = [0.5, 0.75, 0.9, 1];

export const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export function AudioPlayer({
  src,
  knownDuration = 0,
  t,
  children,
}: {
  src: string;
  /** For fresh recordings, as browsers leave the length out of the file. */
  knownDuration?: number;
  /** The speed can be changed only if its label is given. */
  t: Pick<Messages, "play" | "pause" | "position"> & { speed?: string };
  /** Shown at the end of the row. */
  children?: ReactNode;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [fileDuration, setFileDuration] = useState(0);
  const duration = fileDuration || knownDuration;

  const waveform = useRef<HTMLDivElement>(null);
  const [bars, setBars] = useState(0);
  const [samples, setSamples] = useState(new Float32Array());
  const levels = useMemo(() => getLevels(samples, bars), [samples, bars]);
  const playedBars = duration && Math.round((time / duration) * bars);

  // Loads here, so the duration event cannot fire before React listens for it.
  useEffect(() => audio.current?.load(), [src]);

  useEffect(() => {
    const controller = new AbortController();
    readSamples(src, controller.signal).then(
      (next) => !controller.signal.aborted && setSamples(next),
      // The player works without the waveform, which then stays flat.
      () => {},
    );
    return () => controller.abort();
  }, [src]);

  useEffect(() => {
    if (!waveform.current) return;
    const observer = new ResizeObserver(([{ contentRect }]) =>
      setBars(Math.floor(contentRect.width / BAR_WIDTH)),
    );
    observer.observe(waveform.current);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    if (playing) audio.current?.pause();
    else audio.current?.play();
  }

  function seek(to: number) {
    if (audio.current) audio.current.currentTime = to;
    setTime(to);
  }

  function changeSpeed(speed: number) {
    if (audio.current) audio.current.playbackRate = speed;
  }

  return (
    <div className="flex items-center gap-4">
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onDurationChange={({ currentTarget }) =>
          setFileDuration(
            Number.isFinite(currentTarget.duration)
              ? currentTarget.duration
              : 0,
          )
        }
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? t.pause : t.play}
        className="grid size-12 shrink-0 place-items-center bg-ink text-paper transition-colors hover:bg-muted"
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-4 fill-current">
          <path
            d={playing ? "M3 2h3v12H3zM10 2h3v12h-3z" : "M3 1l11 7-11 7z"}
          />
        </svg>
      </button>
      <div className="relative min-w-0 flex-1">
        <div ref={waveform} aria-hidden className="waveform">
          {levels.map((level, index) => (
            <span
              key={index}
              className={index < playedBars ? undefined : "bg-rule"}
              style={{ height: `${level * 100}%` }}
            />
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={duration}
          step="any"
          value={time}
          onChange={(event) => seek(Number(event.target.value))}
          aria-label={t.position}
          aria-valuetext={formatTime(time)}
          className="seek"
        />
      </div>
      <span dir="ltr" className="shrink-0 text-sm tabular-nums">
        {formatTime(time)} / {formatTime(duration)}
      </span>
      {t.speed && (
        <select
          aria-label={t.speed}
          defaultValue={1}
          onChange={(event) => changeSpeed(Number(event.target.value))}
          className="field w-auto shrink-0 text-sm tabular-nums"
        >
          {SPEEDS.map((speed) => (
            <option key={speed} value={speed}>
              {speed}×
            </option>
          ))}
        </select>
      )}
      {children}
    </div>
  );
}
