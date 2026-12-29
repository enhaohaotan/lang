"use client";

import Link from "next/link";
import { useActionState } from "react";
import { generateAction } from "@/app/actions";
import type { Messages } from "@/lib/messages";
import type { Skill } from "@/types";

export function GenerateForm({
  skill,
  ready,
  t,
}: {
  skill: Skill;
  ready: boolean;
  t: Messages;
}) {
  const [state, action, pending] = useActionState(generateAction, {});

  return (
    <form action={action}>
      <input type="hidden" name="skill" value={skill} />
      <button disabled={pending || !ready} className="button">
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
        {state.error}
      </p>
    </form>
  );
}
