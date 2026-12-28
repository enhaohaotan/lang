"use client";

import type { ComponentProps } from "react";

/** A form that saves as soon as one of its fields changes. */
export function AutoSubmitForm(props: ComponentProps<"form">) {
  return (
    <form
      {...props}
      onChange={(event) => event.currentTarget.requestSubmit()}
    />
  );
}
