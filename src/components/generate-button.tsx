"use client";

import Link from "next/link";
import { useGeneration } from "@/components/generation";
import type { Messages } from "@/lib/messages";
import type { Skill } from "@/types";

export function GenerateButton({
  skill,
  ready,
  t,
}: {
  skill: Skill;
  ready: boolean;
  t: Messages;
}) {
  const { pending, error, generate } = useGeneration(skill);

  return (
    <div>
      <button
        type="button"
        onClick={generate}
        disabled={pending || !ready}
        className="button"
      >
        {pending ? t.generating : t.generate}
      </button>
      {!ready && (
        <p className="mt-3 text-sm">
          <Link href="/settings" className="underline underline-offset-4">
            {t.setUpFirst}
          </Link>
        </p>
      )}
      <p role="alert" className="mt-3 text-sm text-alert empty:hidden">
        {error}
      </p>
    </div>
  );
}
