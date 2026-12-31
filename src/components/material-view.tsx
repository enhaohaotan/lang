import { AudioPlayer } from "@/components/audio-player";
import { VoiceRecorder } from "@/components/voice-recorder";
import { WritingAnswer } from "@/components/writing-answer";
import type { Material } from "@/db/schema";
import {
  capitalize,
  formatDate,
  languageName,
  textDirection,
} from "@/lib/format";
import { getI18n } from "@/lib/i18n";

/** Language, level, genre and topic on one line. */
export async function MaterialMeta({
  material,
}: {
  material: Pick<Material, "language" | "level" | "genre" | "topic">;
}) {
  const { locale } = await getI18n();
  const { language, level, genre, topic } = material;
  return (
    <>
      {languageName(language, locale)} {level},{" "}
      <bdi lang={language}>{capitalize(genre)}</bdi>,{" "}
      <bdi lang={language}>{capitalize(topic)}</bdi>
    </>
  );
}

export async function MaterialView({ material }: { material: Material }) {
  const { locale, t } = await getI18n();
  const { language, title, skill } = material;
  const { content } = material;
  return (
    <article dir={textDirection(language)}>
      <h2
        lang={language}
        className="text-[1.75rem] leading-[1.1] font-bold tracking-tight text-balance md:text-6xl md:leading-[1.05]"
      >
        {title}
      </h2>
      <p className="mt-2 text-sm text-muted md:mt-4">
        <bdi>
          <MaterialMeta material={material} />,{" "}
          {formatDate(material.createdAt, locale)}
        </bdi>
      </p>
      <div className="mt-4 border-t-2 border-ink pt-4 text-[1.0625rem] leading-normal md:mt-8 md:pt-8 md:text-xl md:leading-relaxed">
        {"segments" in content ? (
          <>
            <AudioPlayer
              key={material.id}
              src={`/audio/${material.id}`}
              t={{
                play: t.play,
                pause: t.pause,
                position: t.position,
                speed: t.speed,
              }}
            />
            <details key={`transcript-${material.id}`} className="mt-4">
              <summary className="w-fit cursor-pointer py-2 text-sm">
                {t.transcript}
              </summary>
              <div lang={language} className="mt-2 max-w-[62ch] space-y-2">
                {content.segments.map(({ speaker, text }, index) => (
                  <p key={index} className="whitespace-pre-line">
                    {speaker && <strong>{speaker}: </strong>}
                    {text}
                  </p>
                ))}
              </div>
            </details>
          </>
        ) : (
          <div lang={language} className="max-w-[62ch] whitespace-pre-line">
            {content.text}
          </div>
        )}
        {skill === "speaking" && (
          <div className="mt-6">
            <VoiceRecorder
              key={material.id}
              materialId={material.id}
              t={{
                play: t.play,
                pause: t.pause,
                position: t.position,
                record: t.record,
                stopRecording: t.stopRecording,
                recordAgain: t.recordAgain,
                microphoneFailed: t.microphoneFailed,
                submit: t.submit,
                submitted: t.submitted,
              }}
            />
          </div>
        )}
        {skill === "writing" && (
          <div className="mt-6">
            <WritingAnswer
              key={material.id}
              materialId={material.id}
              language={language}
              t={{
                yourAnswer: t.yourAnswer,
                submit: t.submit,
                submitted: t.submitted,
              }}
            />
          </div>
        )}
      </div>
    </article>
  );
}
