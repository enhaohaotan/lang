import { GenerateButton } from "@/components/generate-button";
import { MaterialView } from "@/components/material-view";
import {
  getAiSettings,
  getCurrentUser,
  getLatestMaterial,
  getMaterial,
} from "@/db/queries";
import { getI18n } from "@/lib/i18n";
import type { Skill } from "@/types";

/** The page shared by all four skill routes. */
export async function SkillPage({
  skill,
  searchParams,
}: {
  skill: Skill;
  searchParams: PageProps<"/reading">["searchParams"];
}) {
  const { id } = await searchParams;
  const { t } = await getI18n();
  const user = await getCurrentUser();
  const ready = Boolean(
    user.learningLanguage && (await getAiSettings(user.id)),
  );
  const material =
    id === undefined
      ? await getLatestMaterial(user.id, skill)
      : await getMaterial(user.id, skill, Number(id));

  return (
    <div className="page pt-3 pb-12 md:pt-6 md:pb-20">
      <h1 className="sr-only">{t[skill]}</h1>
      {material ? (
        <MaterialView material={material} />
      ) : (
        <p className="max-w-[24ch] text-3xl leading-tight font-bold">
          {id === undefined ? t.noMaterial : t.materialNotFound}
        </p>
      )}
      <div className="mt-8 md:mt-12">
        <GenerateButton
          skill={skill}
          ready={ready}
          outlined={
            Boolean(material) && (skill === "speaking" || skill === "writing")
          }
          t={t}
        />
      </div>
    </div>
  );
}
