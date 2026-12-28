import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  removeKnownLanguageAction,
  saveKnownLanguageAction,
  saveSkillLevelsAction,
  setLearningLanguageAction,
  setPreferredLanguageAction,
} from "@/app/actions";
import { AutoSubmitForm } from "@/components/auto-submit-form";
import { ProfileForm } from "@/components/profile-form";
import {
  getCurrentUser,
  getKnownLanguages,
  getLearningLanguage,
} from "@/db/queries";
import { languageName, languageOptions } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import {
  CEFR_LEVELS,
  SKILLS,
  USER_LEVELS,
  isInterfaceLanguage,
} from "@/types";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.settings };
}

export default async function SettingsPage() {
  const { t } = await getI18n();
  return (
    <div className="page pt-6 pb-20">
      <h1 className="mb-10 text-[min(12vw,3.75rem)] leading-none font-bold md:text-8xl">{t.settings}</h1>
      <Settings />
    </div>
  );
}

async function Settings() {
  const user = await getCurrentUser();
  const { locale, t } = await getI18n();
  const learning = await getLearningLanguage(user);
  const isPreferred = (row: { language: string }) =>
    row.language === user.preferredLanguage;
  // Preferred language first, then by level from high to low, then by name.
  const known = (await getKnownLanguages(user.id))
    .map((row) => ({ ...row, name: languageName(row.language, locale) }))
    .sort(
      (a, b) =>
        Number(isPreferred(b)) - Number(isPreferred(a)) ||
        USER_LEVELS.indexOf(b.level) - USER_LEVELS.indexOf(a.level) ||
        a.name.localeCompare(b.name, locale),
    );
  const options = languageOptions(locale);
  const addable = options.filter(
    ({ code }) => !known.some((row) => row.language === code),
  );

  return (
    <div className="space-y-16">
      <Section title={t.learning}>
        <AutoSubmitForm action={setLearningLanguageAction}>
          <select
            key={user.learningLanguage}
            name="language"
            aria-label={t.learning}
            defaultValue={user.learningLanguage ?? ""}
            className="field h-16 text-3xl sm:text-4xl font-bold tracking-tight"
          >
            {!learning && (
              <option value="" disabled>
                {t.choose}
              </option>
            )}
            {options.map(({ code, name }) => (
              <option key={code} value={code} className="text-base">
                {name}
              </option>
            ))}
          </select>
        </AutoSubmitForm>
        {learning && (
          <AutoSubmitForm
            action={saveSkillLevelsAction}
            className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4"
          >
            {SKILLS.map((skill) => {
              const name = `${skill}Level` as const;
              const level = learning[name];
              return (
                <label
                  key={skill}
                  className="block text-sm font-bold"
                >
                  {t[skill]}
                  <select
                    key={`${learning.language}-${level}`}
                    name={name}
                    defaultValue={level}
                    className="field font-normal"
                  >
                    {CEFR_LEVELS.map((value) => (
                      <option key={value}>{value}</option>
                    ))}
                  </select>
                </label>
              );
            })}
          </AutoSubmitForm>
        )}
      </Section>

      <Section title={t.known}>
        <div className="grid grid-cols-[1fr_auto_2rem] gap-x-3 sm:gap-x-6">
          <div
            aria-hidden
            className="col-span-full grid grid-cols-subgrid border-b border-rule pb-2 text-sm text-muted"
          >
            <span className="ps-4">{t.preferred}</span>
            <span>{t.level}</span>
          </div>
          <ul className="contents">
            {known.map(({ language, level, name }) => {
              const preferred = isPreferred({ language });
              return (
                <li
                  key={language}
                  className="col-span-full grid min-h-13 grid-cols-subgrid items-center border-b border-rule"
                >
                  {isInterfaceLanguage(language) ? (
                    <AutoSubmitForm action={setPreferredLanguageAction}>
                      <label className={`flex min-h-13 cursor-pointer items-center border-s-4 ps-3 has-focus-visible:underline sm:text-xl ${
                          preferred
                            ? "border-ink font-bold"
                            : "border-transparent"
                        }`}>
                        <input
                          key={String(preferred)}
                          type="radio"
                          name="language"
                          value={language}
                          defaultChecked={preferred}
                          aria-label={`${t.preferred}: ${name}`}
                          className="sr-only"
                        />
                        {name}
                      </label>
                    </AutoSubmitForm>
                  ) : (
                    <span className="ps-4 sm:text-xl">{name}</span>
                  )}
                  <AutoSubmitForm action={saveKnownLanguageAction}>
                    <input type="hidden" name="language" value={language} />
                    <select
                      key={level}
                      name="level"
                      aria-label={`${name}: ${t.level}`}
                      defaultValue={level}
                      className="field border-transparent"
                    >
                      <LevelOptions native={t.native} />
                    </select>
                  </AutoSubmitForm>
                  {!preferred && (
                    <form action={removeKnownLanguageAction}>
                      <input type="hidden" name="language" value={language} />
                      <button
                        aria-label={`${t.remove}: ${name}`}
                        title={t.remove}
                        className="h-11 w-full text-end text-2xl text-muted hover:text-ink"
                      >
                        ×
                      </button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        {addable.length > 0 && (
          <details key={addable.length} className="mt-4">
            <summary className="text-button flex w-fit cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden">
              {t.addLanguage}
            </summary>
            <form
              action={saveKnownLanguageAction}
              className="mt-4 grid grid-cols-[1fr_8rem] items-end gap-6 sm:grid-cols-[1fr_8rem_auto]"
            >
              <label className="block text-sm font-bold">
                {t.language}
                <select
                  name="language"
                  required
                  defaultValue=""
                  className="field font-normal"
                >
                  <option value="" disabled hidden>
                    {t.choose}
                  </option>
                  {addable.map(({ code, name }) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-bold">
                {t.level}
                <select
                  name="level"
                  required
                  defaultValue=""
                  className="field font-normal"
                >
                  <option value="" disabled hidden>
                    {t.choose}
                  </option>
                  <LevelOptions native={t.native} />
                </select>
              </label>
              <button className="button max-sm:col-span-2">{t.add}</button>
            </form>
          </details>
        )}
      </Section>

      <Section title={t.profile}>
        <ProfileForm name={user.name} email={user.email} t={t} />
      </Section>
    </div>
  );
}

function LevelOptions({ native }: { native: string }) {
  return USER_LEVELS.map((level) => (
    <option key={level} value={level}>
      {level === "native" ? native : level}
    </option>
  ));
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t-2 border-ink pt-4 lg:grid-cols-12">
      <h2 className="text-xl font-bold lg:col-span-4">{title}</h2>
      <div className="max-w-2xl lg:col-span-8">{children}</div>
    </section>
  );
}
