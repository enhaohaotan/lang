import type { Metadata } from "next";
import { SkillPage } from "@/components/skill-page";
import { getI18n } from "@/lib/i18n";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.speaking };
}

export default function SpeakingPage({ searchParams }: PageProps<"/speaking">) {
  return <SkillPage skill="speaking" searchParams={searchParams} />;
}
