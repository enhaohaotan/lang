"use client";

import { useActionState } from "react";
import { updateProfileAction } from "@/app/actions";
import type { Messages } from "@/lib/messages";

export function ProfileForm({
  name,
  email,
  t,
}: {
  name: string;
  email: string;
  t: Messages;
}) {
  const [state, action, pending] = useActionState(updateProfileAction, {});

  return (
    <form action={action} className="space-y-4 md:space-y-6">
      <p className="text-muted">{email}</p>
      <label className="block text-sm font-bold">
        {t.name}
        <input
          name="name"
          required
          maxLength={60}
          defaultValue={name}
          className="field font-normal"
        />
      </label>
      <button disabled={pending} className="button">
        {pending ? t.saving : t.save}
      </button>
      <p role="status" className="text-sm empty:hidden">
        {state.error ?? (state.saved && !pending ? t.saved : null)}
      </p>
    </form>
  );
}
