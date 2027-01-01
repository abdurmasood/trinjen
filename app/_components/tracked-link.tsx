"use client";

import posthog from "posthog-js";
import type { ComponentProps } from "react";

type TrackedLinkProps = Omit<ComponentProps<"a">, "onClick"> & {
  event: string;
  properties?: Record<string, string>;
};

/** An outbound link that records its click, for use from server components. */
export function TrackedLink({ event, properties, ...props }: TrackedLinkProps) {
  return <a {...props} onClick={() => posthog.capture(event, properties)} />;
}
