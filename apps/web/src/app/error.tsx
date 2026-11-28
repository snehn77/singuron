"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { InnerPage } from "@/components/site/InnerPage";
import { c, eyebrow, serif } from "@/components/site/theme";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <InnerPage active={null}>
      <section style={{ maxWidth: 1240, margin: "0 auto", padding: "120px 24px 160px", textAlign: "center" }}>
        <p style={eyebrow}>ERROR</p>
        <h1 style={{ margin: 0, fontFamily: serif, fontWeight: 400, fontSize: "clamp(40px, 6vw, 80px)", lineHeight: 1 }}>
          Something went wrong.
        </h1>
        <p style={{ margin: "24px 0 40px", fontSize: 20, color: c.soft }}>An unexpected error occurred. We&apos;ve been notified.</p>
        <button
          type="button"
          onClick={reset}
          style={{
            minHeight: 52,
            padding: "0 28px",
            background: c.gold,
            color: c.bg,
            border: 0,
            fontWeight: 600,
            borderRadius: 999,
          }}
        >
          Try again
        </button>
      </section>
    </InnerPage>
  );
}
