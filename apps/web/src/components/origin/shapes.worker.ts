import { arrange, brain, people, woman } from "./shapes";

const jobs = { arrange, brain, people, woman } as Record<string, (n: number) => unknown>;

/** Every array in an answer, so it can be handed over instead of copied. */
const buffers = (x: unknown, found = new Set<ArrayBuffer>()) => {
  if (ArrayBuffer.isView(x)) found.add(x.buffer as ArrayBuffer);
  else if (x && typeof x === "object") Object.values(x).forEach((v) => buffers(v, found));
  return found;
};

self.onmessage = async (e: MessageEvent<{ id: number; job: string; n: number }>) => {
  const { id, job, n } = e.data;
  try {
    const done = await jobs[job](n);
    (self as unknown as Worker).postMessage({ id, done }, [...buffers(done)]);
  } catch (error) {
    (self as unknown as Worker).postMessage({ id, error: String(error) });
  }
};
