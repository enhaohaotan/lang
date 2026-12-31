"use client";

import { useAnswer } from "@/components/answers";
import type { Messages } from "@/lib/messages";
import type { LanguageCode } from "@/types";

export function WritingAnswer({
  materialId,
  language,
  t,
}: {
  materialId: number;
  language: LanguageCode;
  t: Pick<Messages, "yourAnswer" | "submit" | "submitted">;
}) {
  const { answer, updateAnswer } = useAnswer(materialId);
  const { text = "", submitted = false } = answer;

  return (
    <div>
      <textarea
        lang={language}
        aria-label={t.yourAnswer}
        placeholder={t.yourAnswer}
        rows={6}
        value={text}
        onChange={(event) => updateAnswer({ text: event.target.value })}
        readOnly={submitted}
        className="block field-sizing-content min-h-40 w-full max-w-[62ch] resize-none rounded-none border border-ink bg-transparent p-3 placeholder:text-muted read-only:border-rule focus-visible:-outline-offset-2"
      />
      <button
        type="button"
        // TODO: Send the answer once there is feedback on it.
        onClick={() => updateAnswer({ submitted: true })}
        disabled={submitted || !text.trim()}
        className="button button-outlined mt-4"
      >
        {submitted ? t.submitted : t.submit}
      </button>
    </div>
  );
}
