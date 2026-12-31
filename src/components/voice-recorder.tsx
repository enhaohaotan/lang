"use client";

import { useEffect, useRef, useState } from "react";
import { useAnswer } from "@/components/answers";
import { AudioPlayer, formatTime } from "@/components/audio-player";
import type { Messages } from "@/lib/messages";
import { BAR_WIDTH, getLevel } from "@/lib/waveform";

/** Records the learner's answer and plays it back. Nothing is uploaded. */
export function VoiceRecorder({
  materialId,
  t,
}: {
  materialId: number;
  t: Pick<
    Messages,
    | "play"
    | "pause"
    | "position"
    | "record"
    | "stopRecording"
    | "recordAgain"
    | "microphoneFailed"
    | "submit"
    | "submitted"
  >;
}) {
  const [status, setStatus] = useState<"idle" | "starting" | "recording">(
    "idle",
  );
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>([]);
  const { answer, updateAnswer } = useAnswer(materialId);
  const { recording, submitted = false } = answer;
  const [failed, setFailed] = useState(false);
  const recorder = useRef<MediaRecorder>(null);
  const analyser = useRef<AnalyserNode>(null);
  const waveform = useRef<HTMLSpanElement>(null);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // Keeps what was recorded so far.
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  useEffect(() => {
    if (status !== "recording") return;
    const startedAt = performance.now();
    const timer = setInterval(() => {
      setSeconds((performance.now() - startedAt) / 1000);
      if (!analyser.current || !waveform.current) return;
      const samples = new Float32Array(analyser.current.fftSize);
      analyser.current.getFloatTimeDomainData(samples);
      const level = getLevel(samples);
      const visible = Math.floor(waveform.current.clientWidth / BAR_WIDTH);
      setLevels((all) => [...all, level].slice(-visible));
    }, 100);
    return () => clearInterval(timer);
  }, [status]);

  async function start() {
    setStatus("starting");
    setFailed(false);
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const release = () =>
        stream?.getTracks().forEach((track) => track.stop());
      // The page may have changed while the browser asked for permission.
      if (!mounted.current) return release();

      const context = new AudioContext();
      analyser.current = context.createAnalyser();
      context.createMediaStreamSource(stream).connect(analyser.current);

      const next = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      let startedAt = 0;
      next.onstart = () => {
        startedAt = performance.now();
      };
      next.ondataavailable = ({ data }) => chunks.push(data);
      next.onstop = () => {
        release();
        context.close();
        const blob = new Blob(chunks, { type: next.mimeType });
        updateAnswer({
          recording: {
            src: URL.createObjectURL(blob),
            seconds: (performance.now() - startedAt) / 1000,
          },
        });
        setStatus("idle");
      };
      recorder.current = next;
      next.start();
      setSeconds(0);
      setLevels([]);
      if (recording) URL.revokeObjectURL(recording.src);
      updateAnswer({ recording: undefined });
      setStatus("recording");
    } catch {
      stream?.getTracks().forEach((track) => track.stop());
      setFailed(true);
      setStatus("idle");
    }
  }

  const isRecording = status === "recording";

  return (
    <div>
      {recording ? (
        <>
          <AudioPlayer
            src={recording.src}
            knownDuration={recording.seconds}
            t={t}
          />
          <div className="mt-4 flex items-center gap-6">
            <button
              type="button"
              // TODO: Send the recording once there is feedback on it.
              onClick={() => updateAnswer({ submitted: true })}
              disabled={submitted}
              className="button button-outlined"
            >
              {submitted ? t.submitted : t.submit}
            </button>
            {!submitted && (
              <button
                type="button"
                onClick={start}
                disabled={status === "starting"}
                className="text-button"
              >
                {t.recordAgain}
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="flex items-center gap-4 text-sm">
          <button
            type="button"
            onClick={isRecording ? () => recorder.current?.stop() : start}
            disabled={status === "starting"}
            aria-label={isRecording ? t.stopRecording : t.record}
            className="grid size-12 shrink-0 place-items-center bg-ink text-paper transition-colors hover:bg-muted"
          >
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="size-5 fill-current"
            >
              {isRecording ? (
                <path d="M3 3h10v10H3z" />
              ) : (
                <path d="M8 1a2.5 2.5 0 0 0-2.5 2.5v4a2.5 2.5 0 0 0 5 0v-4A2.5 2.5 0 0 0 8 1zM3 7v.5a5 5 0 0 0 4.4 4.96V15h1.2v-2.54A5 5 0 0 0 13 7.5V7h-1.2v.5a3.8 3.8 0 0 1-7.6 0V7z" />
              )}
            </svg>
          </button>
          <span ref={waveform} aria-hidden className="waveform">
            {levels.map((level, index) => (
              <span key={index} style={{ height: `${level * 100}%` }} />
            ))}
          </span>
          <span dir="ltr" className="shrink-0 tabular-nums">
            {formatTime(seconds)}
          </span>
        </div>
      )}
      {failed && (
        <p role="alert" className="mt-3 text-sm text-alert">
          {t.microphoneFailed}
        </p>
      )}
    </div>
  );
}
