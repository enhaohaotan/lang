import type { Metadata } from "next";
import { Nav } from "@/components/nav";
import { getCurrentUser } from "@/db/queries";
import { flagGradient } from "@/lib/flags";
import { textDirection } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Language", template: "%s · Language" },
  description: "Listening, speaking, reading and writing material generated for your language and level.",
};

// Every page, down to `<html lang>`, depends on the user's preferred language.
export const instant = false;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { locale, t } = await getI18n();
  const { learningLanguage } = await getCurrentUser();
  return (
    <html lang={locale} dir={textDirection(locale)}>
      <body className="flex min-h-dvh flex-col">
        {learningLanguage && (
          <div
            aria-hidden
            className="h-1 shrink-0"
            style={{ background: flagGradient(learningLanguage) }}
          />
        )}
        <header className="page flex items-center justify-between gap-x-2 py-3">
          <Nav t={t} />
        </header>
        <main className="flex flex-1 flex-col">{children}</main>
      </body>
    </html>
  );
}
