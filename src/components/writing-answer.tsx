"use client";

import { useAnswer } from "@/components/answers";
import { SubmitArrow } from "@/components/submit-arrow";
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
    <div className="relative max-w-[62ch]">
      <textarea
        lang={language}
        aria-label={t.yourAnswer}
        placeholder={t.yourAnswer}
        rows={6}
        value={text}
        onChange={(event) => updateAnswer({ text: event.target.value })}
        readOnly={submitted}
        className="block field-sizing-content min-h-40 w-full resize-none rounded-none border border-ink bg-transparent p-3 pb-18 placeholder:text-muted read-only:border-rule focus-visible:-outline-offset-2"
      />
      <SubmitArrow
        submitted={submitted}
        disabled={!text.trim()}
        // TODO: Send the answer once there is feedback on it.
        onSubmit={() => updateAnswer({ submitted: true })}
        className="absolute end-3 bottom-3"
        t={t}
      />
    </div>
  );
}
