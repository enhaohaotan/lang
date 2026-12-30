import type { Metadata, Viewport } from "next";
import { AnswersProvider } from "@/components/answers";
import { GenerationProvider } from "@/components/generation";
import { Nav } from "@/components/nav";
import { getCurrentUser } from "@/db/queries";
import { flagGradient } from "@/lib/flags";
import { textDirection } from "@/lib/format";
import { getI18n } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Lang", template: "%s · Lang" },
  description: "Listening, speaking, reading and writing material generated for your language and level.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3eddf" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { locale, t } = await getI18n();
  const { learningLanguage } = await getCurrentUser();
  return (
    <html lang={locale} dir={textDirection(locale)}>
      <body className="flex min-h-dvh flex-col">
        {/* On phones the solid bar stays put and fills the status bar area. */}
        <header className="pt-[env(safe-area-inset-top)] max-md:sticky max-md:top-0 max-md:z-10 max-md:bg-paper">
          {learningLanguage && (
            <div
              aria-hidden
              className="h-1"
              style={{ background: flagGradient(learningLanguage) }}
            />
          )}
          <div className="page flex items-center justify-between gap-x-2 py-3 max-md:py-1.5">
            <Nav t={t} />
          </div>
        </header>
        <main className="flex flex-1 flex-col">
          <GenerationProvider t={t}>
            <AnswersProvider>{children}</AnswersProvider>
          </GenerationProvider>
        </main>
      </body>
    </html>
  );
}
