/* The two heads in Origin, early and modern. They are one mesh in two shapes, so
   one can become the other. Sculpted from the MakeHuman base mesh (CC0). */

export type Heads = {
  count: number;
  /** Two triangles for every quad, anticlockwise from outside. */
  index: Uint32Array;
  early: Float32Array;
  human: Float32Array;
  /** What to add to close the eyes. */
  blink: Float32Array;
  nEarly: Float32Array;
  nHuman: Float32Array;
  /** How open each point is to the sky: modern, then early. */
  open: Uint8Array;
};

/** The eyeballs, the same in both. */
export const EYE = { x: 0.27, y: 0, z: 0.9487, r: 0.1363 };
const SCALE = 2.2;
let kept: Promise<Heads> | null = null;

export const loadHeads = () => (kept ??= read().catch((e) => ((kept = null), Promise.reject(e))));

async function read(): Promise<Heads> {
  const res = await fetch("/origin/heads.bin");
  if (!res.ok || !res.body) throw new Error(`heads: ${res.status}`);
  const raw = new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const [count, quads] = new Uint32Array(raw.buffer, 0, 2);
  let at = 8;
  // Numbers are stored as differences, low bytes first and high bytes after, which packs far smaller.
  const points = () => {
    const out = new Float32Array(count * 3);
    for (let k = 0; k < 3; k++) {
      for (let i = 0, v = 0; i < count; i++) {
        v = ((v + (raw[at + i] | (raw[at + count + i] << 8))) << 16) >> 16;
        out[i * 3 + k] = (v / 32767) * SCALE;
      }
      at += count * 2;
    }
    return out;
  };
  const human = points(), early = points(), blink = points();
  const open = new Uint8Array(count * 2);
  for (let k = 0; k < 2; k++, at += count) for (let i = 0; i < count; i++) open[i * 2 + k] = raw[at + i];
  const n = quads * 4, corners = new Uint32Array(n), index = new Uint32Array(quads * 6);
  for (let i = 0, v = 0; i < n; i++) corners[i] = v = (v + (raw[at + i] | (raw[at + n + i] << 8) | (raw[at + 2 * n + i] << 16))) & 0xffffff;
  for (let i = 0; i < quads; i++) {
    const [a, b, c, d] = corners.subarray(i * 4, i * 4 + 4);
    index.set([a, b, c, a, c, d], i * 6);
  }
  return { count, index, early, human, blink, nEarly: normals(early, index), nHuman: normals(human, index), open };
}

export function normals(p: Float32Array, index: Uint32Array) {
  const n = new Float32Array(p.length);
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i] * 3, b = index[i + 1] * 3, c = index[i + 2] * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const k of [a, b, c]) {
      n[k] += x;
      n[k + 1] += y;
      n[k + 2] += z;
    }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l;
    n[i + 1] /= l;
    n[i + 2] /= l;
  }
  return n;
}

/** Scatters points evenly over both heads at once: the same spot on each. */
export function scatter(h: Heads, n: number) {
  const tris = h.index.length / 3, sum = new Float32Array(tris + 1), p = h.human;
  for (let i = 0; i < tris; i++) {
    const [a, b, c] = [0, 1, 2].map((k) => h.index[i * 3 + k] * 3);
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    sum[i + 1] = sum[i] + Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
  }
  const out = [h.early, h.human, h.nEarly, h.nHuman].map((from) => ({ from, to: new Float32Array(n * 3) }));
  for (let i = 0, t = 0; i < n; i++) {
    const want = ((i + Math.random()) / n) * sum[tris];
    while (t < tris - 1 && sum[t + 1] < want) t++;
    let u = Math.random(), v = Math.random();
    if (u + v > 1) [u, v] = [1 - u, 1 - v];
    const a = h.index[t * 3] * 3, b = h.index[t * 3 + 1] * 3, c = h.index[t * 3 + 2] * 3, j = ((i * 7919) % n) * 3;
    for (const { from, to } of out) for (let k = 0; k < 3; k++) to[j + k] = from[a + k] * (1 - u - v) + from[b + k] * u + from[c + k] * v;
  }
  return { early: out[0].to, human: out[1].to, nEarly: out[2].to, nHuman: out[3].to };
}
