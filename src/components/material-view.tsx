import type { Material } from "@/db/schema";
import { formatDate, languageName, textDirection } from "@/lib/format";
import { getI18n } from "@/lib/i18n";

/** Language, level, genre and topic on one line. */
export async function MaterialMeta({
  material,
}: {
  material: Pick<Material, "language" | "level" | "genre" | "topic">;
}) {
  const { locale, t } = await getI18n();
  const { language, level, genre, topic } = material;
  return [
    `${languageName(language, locale)} ${level}`,
    t.genres[genre as keyof typeof t.genres] ?? genre,
    t.topics[topic] ?? topic,
  ].join(", ");
}

export async function MaterialView({ material }: { material: Material }) {
  const { locale } = await getI18n();
  const { language, title } = material;
  return (
    <article dir={textDirection(language)}>
      <h2
        lang={language}
        className="text-4xl leading-[1.05] font-bold tracking-tight text-balance md:text-6xl"
      >
        {title}
      </h2>
      <p className="mt-4 text-sm text-muted">
        <bdi>
          <MaterialMeta material={material} />,{" "}
          {formatDate(material.createdAt, locale)}
        </bdi>
      </p>
      <div
        lang={language}
        className="mt-6 border-t-2 border-ink pt-6 font-serif text-xl leading-relaxed whitespace-pre-line md:mt-8 md:pt-8"
      >
        <div className="max-w-[62ch]">{material.content.text}</div>
      </div>
    </article>
  );
}
