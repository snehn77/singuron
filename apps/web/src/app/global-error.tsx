"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

/** The last resort, when the root layout itself fails. It can rely on nothing, so it brings its own styles. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", gap: 24, background: "#050506", color: "#f7f2e8", font: "20px/1.45 system-ui, sans-serif" }}>
        <h1 style={{ margin: 0, fontWeight: 300, fontSize: 48 }}>Something went wrong.</h1>
        <button type="button" onClick={reset} style={{ minHeight: 56, padding: "0 32px", border: 0, borderRadius: 28, background: "#ffb33d", color: "#16100c", font: "inherit", cursor: "pointer" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
