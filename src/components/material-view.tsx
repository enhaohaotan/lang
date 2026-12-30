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
  const { locale } = await getI18n();
  const { language, title } = material;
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
      <div
        lang={language}
        className="mt-4 border-t-2 border-ink pt-4 text-[1.0625rem] leading-normal whitespace-pre-line md:mt-8 md:pt-8 md:text-xl md:leading-relaxed"
      >
        <div className="max-w-[62ch]">{material.content.text}</div>
      </div>
    </article>
  );
}
