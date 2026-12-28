import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser, listMaterials } from "@/db/queries";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import { MaterialMeta } from "@/components/material-view";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.history };
}

export default async function HistoryPage() {
  const { t } = await getI18n();
  return (
    <div className="page pt-6 pb-20">
      <h1 className="mb-10 text-[min(12vw,3.75rem)] leading-none font-bold md:text-8xl">{t.history}</h1>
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
            className="group grid grid-cols-1 items-baseline gap-x-4 py-4 md:grid-cols-[8rem_1fr_22rem_7rem]"
          >
            <span className="text-sm md:text-base">
              {t[item.skill]}
            </span>
            <span dir="auto" lang={item.language} className="text-xl font-bold decoration-2 underline-offset-4 group-hover:underline">
              {item.title}
            </span>
            <span className="text-sm">
              <MaterialMeta material={item} />
            </span>
            <span className="text-sm tabular-nums md:text-end">
              {formatDate(item.createdAt, locale)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
