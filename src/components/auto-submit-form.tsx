"use client";

import type { ComponentProps } from "react";

const isText = (target: EventTarget): target is HTMLInputElement =>
  target instanceof HTMLInputElement && target.type === "text";

/** A form that saves when a field changes, or when an edited text field is left. */
export function AutoSubmitForm(props: ComponentProps<"form">) {
  return (
    <form
      {...props}
      onChange={(event) => {
        if (!isText(event.target)) event.currentTarget.requestSubmit();
      }}
      onBlur={({ target, currentTarget }) => {
        if (isText(target) && target.value !== target.defaultValue) {
          currentTarget.requestSubmit();
        }
      }}
    />
  );
}
