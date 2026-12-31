import type { Messages } from "@/lib/messages";

/** An arrow to submit an answer, which turns into a check mark. */
export function SubmitArrow({
  submitted,
  disabled = false,
  onSubmit,
  className = "",
  t,
}: {
  submitted: boolean;
  disabled?: boolean;
  onSubmit: () => void;
  className?: string;
  t: Pick<Messages, "submit" | "submitted">;
}) {
  const label = submitted ? t.submitted : t.submit;
  return (
    <button
      type="button"
      onClick={onSubmit}
      disabled={submitted || disabled}
      aria-label={label}
      title={label}
      className={`grid size-12 shrink-0 place-items-center bg-ink text-paper transition-colors enabled:hover:bg-muted disabled:bg-rule disabled:text-muted ${className}`}
    >
      <svg aria-hidden viewBox="0 0 16 16" className="size-5 fill-current">
        <path
          d={
            submitted
              ? "M1 8.5l1.8-1.8 3.4 3.4 7-7L15 4.9 6.2 13.7z"
              : "M8 1l6.5 6.5v2.8L9 4.8V15H7V4.8l-5.5 5.5V7.5z"
          }
        />
      </svg>
    </button>
  );
}
