"use client";

import { useActionState } from "react";
import { generateAction } from "@/app/actions";
import type { Messages } from "@/lib/messages";
import type { Skill } from "@/types";

export function GenerateForm({ skill, t }: { skill: Skill; t: Messages }) {
  const [state, action, pending] = useActionState(generateAction, {});

  return (
    <form action={action}>
      <input type="hidden" name="skill" value={skill} />
      <button disabled={pending} className="button">
        {pending ? t.generating : t.generate}
      </button>
      <p role="alert" className="mt-3 text-sm text-alert empty:hidden">
        {state.error}
      </p>
    </form>
  );
}
