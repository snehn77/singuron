"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { OriginFrame } from "@/components/origin/OriginFrame";
import s from "@/components/origin/Origin.module.css";

/** No artwork here: the artwork may be what failed. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <OriginFrame lost>
      <main className={s.page}>
        <section className={s.closing}>
          <h1>Something went wrong.</h1>
          <p>An unexpected error occurred. We&apos;ve been notified.</p>
          <button type="button" onClick={reset} className={s.button}>Try again</button>
        </section>
      </main>
    </OriginFrame>
  );
}
