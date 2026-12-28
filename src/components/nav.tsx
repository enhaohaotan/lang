"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Messages } from "@/lib/messages";
import { SKILLS } from "@/types";

const MENU_PAGES = ["history", "settings"] as const;

export function Nav({ t }: { t: Messages }) {
  const pathname = usePathname();
  return (
    <>
      <nav
        aria-label={t.mainNav}
        className="flex flex-wrap gap-x-[2.5vw] text-[min(4.1vw,1rem)] in-[:lang(fi)]:text-sm sm:gap-x-5 sm:in-[:lang(fi)]:text-base md:gap-x-8"
      >
        {SKILLS.map((skill) => {
          const active = pathname === `/${skill}`;
          return (
            <Link
              key={skill}
              href={`/${skill}`}
              aria-current={active ? "page" : undefined}
              className={`border-b-2 pb-1 hover:border-ink ${
                active ? "border-ink font-bold" : "border-transparent"
              }`}
            >
              {t[skill]}
            </Link>
          );
        })}
      </nav>
      <button
        popoverTarget="menu"
        aria-label={t.menu}
        className="-me-3 grid size-11 shrink-0 place-items-center"
      >
        <svg
          aria-hidden
          viewBox="0 0 20 14"
          className="w-5 stroke-current stroke-2"
        >
          <path d="M0 1h20M0 7h20M0 13h20" />
        </svg>
      </button>
      <div
        id="menu"
        popover="auto"
        className="fixed inset-auto top-[calc(3.5rem+env(safe-area-inset-top))] end-5 m-0 min-w-44 border border-ink bg-paper text-ink md:absolute md:top-16 md:end-[max(2.5rem,calc((100%-88rem)/2+2.5rem))]"
      >
        {MENU_PAGES.map((page) => {
          const active = pathname === `/${page}`;
          return (
            <Link
              key={page}
              href={`/${page}`}
              aria-current={active ? "page" : undefined}
              onClick={(event) =>
                event.currentTarget
                  .closest<HTMLElement>("[popover]")
                  ?.hidePopover()
              }
              className={`flex h-12 items-center px-4 hover:bg-hover focus-visible:-outline-offset-2 ${
                active ? "font-bold" : ""
              }`}
            >
              {t[page]}
            </Link>
          );
        })}
      </div>
    </>
  );
}
