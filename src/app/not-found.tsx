import { getI18n } from "@/lib/i18n";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <div className="page pt-3 md:pt-6">
      <h1 className="text-[1.75rem] leading-[1.1] font-bold tracking-tight md:text-6xl">{t.pageNotFound}</h1>
    </div>
  );
}
