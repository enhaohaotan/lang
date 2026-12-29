import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  removeAiSettingsAction,
  removeKnownLanguageAction,
  saveKnownLanguageAction,
  saveSkillLevelsAction,
  setLearningLanguageAction,
  setPreferredLanguageAction,
  updateProfileAction,
} from "@/app/actions";
import { AiSettingsForm } from "@/components/ai-settings-form";
import { AutoSubmitForm } from "@/components/auto-submit-form";
import {
  getAiSettings,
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

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.settings };
}

export default async function SettingsPage() {
  const { t } = await getI18n();
  return (
    <div className="page pt-3 pb-12 md:pt-6 md:pb-20">
      <h1 className="mb-4 text-[1.75rem] leading-[1.1] font-bold tracking-tight md:mb-10 md:text-8xl md:leading-none md:tracking-normal">{t.settings}</h1>
      <Settings />
    </div>
  );
}

async function Settings() {
  const user = await getCurrentUser();
  const { locale, t } = await getI18n();
  const learning = await getLearningLanguage(user);
  const ai = await getAiSettings(user.id);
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
    <div className="space-y-10 md:space-y-16">
      <Section title={t.learning}>
        <AutoSubmitForm action={setLearningLanguageAction}>
          <select
            key={user.learningLanguage}
            name="language"
            aria-label={t.learning}
            defaultValue={user.learningLanguage ?? ""}
            className="field h-12 text-2xl font-bold md:h-16 md:text-4xl tracking-tight"
          >
            {!learning && (
              <option value="" disabled hidden>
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
            className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 md:mt-8"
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
                  className="col-span-full grid min-h-11 grid-cols-subgrid md:min-h-13 items-center border-b border-rule"
                >
                  {isInterfaceLanguage(language) ? (
                    <AutoSubmitForm action={setPreferredLanguageAction}>
                      <label className={`flex min-h-11 cursor-pointer md:min-h-13 items-center border-s-4 ps-3 has-focus-visible:underline sm:text-xl ${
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
          <details key={addable.length} className="mt-2 md:mt-4">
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
              <button className="button max-sm:col-span-2 max-sm:justify-self-start">{t.add}</button>
            </form>
          </details>
        )}
      </Section>

      <Section title="OpenAI">
        <AiSettingsForm model={ai?.model} keyLast4={ai?.keyLast4} t={t} />
        {ai && (
          <form action={removeAiSettingsAction} className="mt-2">
            <button className="text-button">{t.removeKey}</button>
          </form>
        )}
      </Section>

      <Section title={t.profile}>
        <p className="mb-4 break-words text-muted md:mb-6">{user.email}</p>
        <AutoSubmitForm action={updateProfileAction}>
          <label className="block text-sm font-bold">
            {t.name}
            <input
              key={user.name}
              type="text"
              name="name"
              required
              pattern=".*\S.*"
              maxLength={60}
              defaultValue={user.name}
              className="field font-normal"
            />
          </label>
        </AutoSubmitForm>
        {/* Served by Cloudflare Access, so it does not exist in `next dev`. */}
        <a
          href="/cdn-cgi/access/logout"
          className="button mt-4 inline-flex items-center hover:bg-muted md:mt-6"
        >
          {t.logOut}
        </a>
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
    <section className="grid gap-3 border-t-2 border-ink pt-3 md:gap-6 md:pt-4 lg:grid-cols-12">
      <h2 className="text-lg font-bold md:text-xl lg:col-span-4">{title}</h2>
      <div className="max-w-2xl lg:col-span-8">{children}</div>
    </section>
  );
}
