"use client";

/**
 * Runs while the browser parses the page, before the first paint. React never
 * runs scripts it renders on the client, and warns about them unless their type
 * is inert.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
