import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser, listMaterials } from "@/db/queries";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { MaterialMeta } from "@/components/material-view";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.history };
}

export default async function HistoryPage() {
  const { t } = await getI18n();
  return (
    <div className="page pt-3 pb-12 md:pt-6 md:pb-20">
      <h1 className="mb-4 text-[1.75rem] leading-[1.1] font-bold tracking-tight md:mb-10 md:text-8xl md:leading-none md:tracking-normal">{t.history}</h1>
      <MaterialList />
    </div>
  );
}

async function MaterialList() {
  const user = await getCurrentUser();
  const { locale, t } = await getI18n();
  const items = await listMaterials(user.id);

  if (items.length === 0) {
    return (
      <p className="border-t-2 border-ink pt-4">
        {t.noMaterial}{" "}
        <Link href="/reading" className="underline underline-offset-4">
          {t.startReading}
        </Link>
      </p>
    );
  }
  return (
    <ul className="border-t-2 border-ink">
      {items.map((item) => (
        <li key={item.id} className="border-b border-rule">
          <Link
            href={`/${item.skill}?id=${item.id}`}
            className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-3 md:py-4 md:grid-cols-[8rem_1fr_22rem_7rem]"
          >
            <span className="text-sm md:text-base">
              {t[item.skill]}
            </span>
            <span dir="auto" lang={item.language} className="text-lg leading-snug font-bold decoration-2 max-md:col-span-2 md:text-xl underline-offset-4 group-hover:underline">
              {item.title}
            </span>
            <span className="text-sm max-md:col-span-2">
              <MaterialMeta material={item} />
            </span>
            <span className="text-sm tabular-nums max-md:col-start-2 max-md:row-start-1 md:text-end">
              {formatDate(item.createdAt, locale)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
