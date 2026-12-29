"use client";

import { useActionState, useState } from "react";
import { removeAiSettingsAction, saveAiSettingsAction } from "@/app/actions";
import type { Messages } from "@/lib/messages";
import { AI_MODEL_PRICES, AI_MODELS, type AiModel } from "@/types";

export function AiSettingsForm({
  model = "gpt-6-luna",
  keyLast4,
  t,
}: {
  model?: AiModel;
  keyLast4?: string;
  t: Messages;
}) {
  const [state, action, pending] = useActionState(saveAiSettingsAction, {});
  const [selected, setSelected] = useState(model);
  const price = AI_MODEL_PRICES[selected];

  return (
    <>
      <form
        action={action}
        // React resets the form after each save, so the price follows it.
        onReset={() => setSelected(model)}
        className="space-y-4 md:space-y-6"
      >
        {keyLast4 ? (
          <div>
            <p className="text-sm font-bold">{t.apiKey}</p>
            <div className="field flex cursor-default items-center justify-between">
              <span dir="ltr" className="text-muted">sk-…{keyLast4}</span>
              {/* Belongs to the form below, so Enter never removes the key. */}
              <button
                form="remove-key"
                aria-label={t.removeKey}
                className="text-button"
              >
                {t.remove}
              </button>
            </div>
          </div>
        ) : (
          <label className="block text-sm font-bold">
            {t.apiKey}
            <input
              name="apiKey"
              type="password"
              required
              maxLength={500}
              placeholder="sk-…"
              autoComplete="off"
              spellCheck={false}
              className="field font-normal"
            />
          </label>
        )}
        <div>
          <label className="block text-sm font-bold">
            {t.model}
            <select
              key={model}
              name="model"
              defaultValue={model}
              onChange={(event) => setSelected(event.target.value as AiModel)}
              className="field font-normal"
            >
              {AI_MODELS.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <p className="mt-2 flex flex-wrap gap-x-4 text-sm text-muted">
            <span>
              {t.input} {price.input}
            </span>
            <span>
              {t.output} {price.output}
            </span>
            <span className="ms-auto">{t.perMillionTokens}</span>
          </p>
        </div>
        <button disabled={pending} className="button">
          {pending ? t.saving : t.saveKey}
        </button>
        <p role="status" className="text-sm empty:hidden">
          {state.error ?? (state.saved && keyLast4 && !pending ? t.keySaved : null)}
        </p>
      </form>
      <form id="remove-key" action={removeAiSettingsAction} />
    </>
  );
}
