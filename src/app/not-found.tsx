import { getI18n } from "@/lib/i18n";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <div className="page pt-6">
      <h1 className="text-6xl font-bold">{t.pageNotFound}</h1>
    </div>
  );
}
