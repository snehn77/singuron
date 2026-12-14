import type * as Shapes from "./shapes";

/* Hands the heavy arithmetic to a thread of its own, and keeps the answers for the rest of the visit. */

type Jobs = Pick<typeof Shapes, "arrange" | "brain" | "people" | "woman">;
type Answer<K extends keyof Jobs> = Awaited<ReturnType<Jobs[K]>>;

const kept = new Map<string, Promise<unknown>>(), waiting = new Map<number, { yes: (v: unknown) => void; no: (e: Error) => void }>();
let worker: Worker | null | undefined, count = 0;

function bench() {
  if (worker !== undefined) return worker;
  try {
    worker = new Worker(new URL("./shapes.worker.ts", import.meta.url));
    worker.onmessage = ({ data }: MessageEvent<{ id: number; done?: unknown; error?: string }>) => {
      const w = waiting.get(data.id);
      waiting.delete(data.id);
      if (data.error) w?.no(new Error(data.error));
      else w?.yes(data.done);
    };
    // If the thread cannot start at all, do the work here instead.
    worker.onerror = () => {
      worker = null;
      waiting.forEach((w) => w.no(new Error("no worker")));
      waiting.clear();
    };
  } catch {
    worker = null;
  }
  return worker;
}

export function work<K extends keyof Jobs>(job: K, n = 0): Promise<Answer<K>> {
  const key = `${job} ${n}`;
  if (!kept.has(key)) {
    const here = () => import("./shapes").then((s) => (s[job] as (n: number) => unknown)(n));
    const there = bench();
    const answer = there
      ? new Promise((yes, no) => {
          waiting.set(++count, { yes, no });
          there.postMessage({ id: count, job, n });
        }).catch((e) => (worker ? Promise.reject(e) : here()))
      : here();
    kept.set(key, answer.catch((e) => (kept.delete(key), Promise.reject(e))));
  }
  return kept.get(key) as Promise<Answer<K>>;
}
