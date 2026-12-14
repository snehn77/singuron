import { loadHeads, normals, scatter } from "./heads";

/* Where every point goes. Nothing here touches the page or the graphics card, so
   it runs on a thread of its own and never holds up scrolling (see workshop.ts). */

/** Seeded, so the universe comes out the same each visit. */
function random(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Matter as it really clumped: knots with threads between them, and galaxies where they cross. */
function burst(n: number, rnd: () => number) {
  const knots = Array.from({ length: 150 }, () => {
    const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = 0.35 + 3.4 * Math.pow(rnd(), 0.6), q = Math.sqrt(1 - z * z);
    return [q * Math.cos(a) * r, q * Math.sin(a) * r, z * r];
  });
  const links: [number, number][] = [];
  knots.forEach((k, i) =>
    knots
      .map((o, j) => [Math.hypot(k[0] - o[0], k[1] - o[1], k[2] - o[2]), j])
      .sort((a, b) => a[0] - b[0])
      .slice(1, 5)
      .forEach(([, j]) => links.push([i, j])),
  );
  const out = new Float32Array(n * 3), gauss = () => (rnd() + rnd() + rnd() - 1.5) * 0.8;
  const discs = [[0.95, 0.12, 1.5, 1.15, 1.05], [-1.5, 0.75, -0.6, 0.6, 0.5], [0.2, -1.15, 0.2, 0.5, 1.2], [2.3, 0.95, -1.2, 0.55, 0.2], [-0.5, 1.25, -2, 0.4, 0.9], [2.1, -1.0, 0, 0.4, 1.35], [-2.4, -0.8, -1, 0.6, 1.0], [0.7, 0.95, 1.2, 0.2, 0.6]];
  for (let i = 0; i < n; i++) {
    if (rnd() < 0.56) {
      // Two spiral arms wound around a bright middle.
      const [x, y, z, size, tip] = discs[Math.floor(Math.pow(rnd(), 1.8) * discs.length)];
      const r = rnd() < 0.2 ? Math.pow(rnd(), 2) * 0.22 : 0.06 + 0.94 * Math.pow(rnd(), 0.8), arm = rnd() < 0.5 ? 0 : Math.PI;
      const a = arm + Math.log(r + 0.12) * 3.1 + gauss() * (1.5 - 0.5 * r) + (rnd() < 0.3 ? rnd() * 6.3 : 0), u = Math.cos(a) * r * size, v = Math.sin(a) * r * size, t = gauss() * 0.05 * size * (1.2 - r);
      const c = Math.cos(tip), s = Math.sin(tip), k = x;
      out.set([x + u * Math.cos(k) - (v * c - t * s) * Math.sin(k) * 0.4, y + v * s * 0.75 + t * c + u * 0.22, z + v * c + u * Math.sin(k) * 0.3], i * 3);
      continue;
    }
    const kind = rnd(), [a, b] = links[Math.floor(rnd() * links.length)], t = rnd();
    const inKnot = kind >= 0.16 && kind < 0.4;
    const wide = kind < 0.16 ? 0.9 : inKnot ? 0.07 : 0.035 + 0.07 * Math.abs(t - 0.5);
    for (let k = 0; k < 3; k++)
      out[i * 3 + k] = knots[a][k] + (inKnot ? 0 : (knots[b][k] - knots[a][k]) * t) + gauss() * wide + (k === 1 ? Math.sin(t * Math.PI) * 0.08 : 0);
  }
  return out;
}

/** Draws random numbers so that x turns up in proportion to f(x). */
function sampler(f: (x: number) => number, lo: number, hi: number, rnd: () => number) {
  const N = 2000, c = [0];
  for (let i = 1; i <= N; i++) c.push(c[i - 1] + f(lo + ((i - 0.5) / N) * (hi - lo)));
  return () => {
    const t = rnd() * c[N];
    let a = 0, b = N;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (c[m] < t) a = m;
      else b = m;
    }
    return lo + ((a + rnd()) / N) * (hi - lo);
  };
}

/** Hydrogen with its electron in the 4d state, drawn as often as it would be found there. */
function atom(n: number, rnd: () => number) {
  const radius = sampler((r) => Math.pow(r * r * r * (1 - r / 12) * Math.exp(-r / 4), 2), 0, 46, rnd);
  const cos = sampler((c) => Math.pow(3 * c * c - 1, 2), -1, 1, rnd);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = radius() / 27, c = cos(), s = Math.sqrt(1 - c * c), a = rnd() * Math.PI * 2;
    out.set([r * s * Math.cos(a), r * c, r * s * Math.sin(a)], i * 3);
  }
  return out;
}

/** Places for n points in each arrangement that needs no head: the burst, the atom, a direction each, and random numbers each. */
export function arrange(n: number) {
  const rnd = random(7), dir = new Float32Array(n * 3), seed = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, q = Math.sqrt(1 - z * z);
    dir.set([q * Math.cos(a), q * Math.sin(a), z], i * 3);
    seed.set([rnd(), rnd(), rnd()], i * 3);
  }
  return { burst: burst(n, rnd), atom: atom(n, rnd), dir, seed };
}

/** Both heads, the same points laid out over each, and how far down each point lies (0 at the crown). */
export async function people(n: number) {
  const heads = await loadHeads(), on = scatter(heads, n), height = new Float32Array(n);
  for (let i = 0; i < n; i++) height[i] = Math.min(1, Math.max(0, (0.98 - on.human[i * 3 + 1]) / 2.6));
  return { heads, on, height };
}

/** Nodes where the brain would be, joined to their nearest neighbours. */
export function brain() {
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647), s / 2147483647);
  const at: number[][] = [];
  while (at.length < 520) {
    const x = rnd() * 2 - 1, y = rnd() * 2 - 1, z = rnd() * 2 - 1, r = Math.hypot(x, y, z);
    if (r > 1 || r < 0.35 || Math.abs(x) < 0.06) continue;
    at.push([x * 0.54, 0.4 + y * 0.42, -0.05 + z * 0.7]);
  }
  const out: number[] = [];
  at.forEach((p, i) =>
    at
      .map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), j])
      .sort((a, b) => a[0] - b[0])
      .slice(1, 5)
      .forEach(([, j]) => j > i && out.push(...p, ...at[j], rnd())),
  );
  return new Float32Array(out);
}

const SHE_SCALE = 4.2;
async function herself() {
  const res = await fetch("/origin/she.bin");
  if (!res.ok || !res.body) throw new Error(`she: ${res.status}`);
  const raw = new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const [count, quads, guides, steps] = new Uint32Array(raw.buffer, 0, 4);
  let at = 16;
  // Differences, low bytes first and high bytes after, as in heads.bin.
  const points = (n: number) => {
    const out = new Float32Array(n * 3);
    for (let k = 0; k < 3; k++, at += n * 2) for (let i = 0, v = 0; i < n; i++) out[i * 3 + k] = ((v = ((v + (raw[at + i] | (raw[at + n + i] << 8))) << 16) >> 16) / 32767) * SHE_SCALE;
    return out;
  };
  const at0 = points(count), blink = points(count), more = new Uint8Array(count * 4);
  for (let k = 0; k < 4; k++, at += count) for (let i = 0; i < count; i++) more[i * 4 + k] = raw[at + i];
  const n = quads * 4, corner = new Uint32Array(n), index = new Uint32Array(quads * 6);
  for (let i = 0, v = 0; i < n; i++) corner[i] = v = (v + (raw[at + i] | (raw[at + n + i] << 8) | (raw[at + 2 * n + i] << 16))) & 0xffffff;
  at += n * 3;
  for (let i = 0; i < quads; i++) {
    const [a, b, c, d] = corner.subarray(i * 4, i * 4 + 4);
    index.set([a, b, c, a, c, d], i * 6);
  }
  const line = points(guides * steps), strand = new Float32Array(guides * steps * 4);
  for (let i = 0; i < guides * steps; i++) strand.set([line[i * 3], line[i * 3 + 1], line[i * 3 + 2], raw[at + i] / 255], i * 4);
  return { at: at0, blink, more, index, normal: normals(at0, index), strand, guides, steps };
}

/** Every hair lies among three neighbouring guides. Seven numbers each: the guides, two weights, and two of its own. */
function hairs(strand: Float32Array, guides: number, steps: number, n: number) {
  let s = 9;
  const rnd = () => ((s = (s * 48271) % 2147483647), s / 2147483647), out = new Float32Array(n * 7), mid = Math.floor(steps / 2);
  const gap = (a: number, b: number, i: number) => Math.hypot(...[0, 1, 2].map((k) => strand[(a * steps + i) * 4 + k] - strand[(b * steps + i) * 4 + k]));
  // Neighbours must start together and stay together, or hair would stretch across the parting.
  const near = Array.from({ length: guides }, (_, a) =>
    Array.from({ length: guides }, (_, b) => [gap(a, b, 0) + 0.35 * gap(a, b, mid) + 0.25 * gap(a, b, steps - 1), b])
      .sort((x, y) => x[0] - y[0]).slice(1, 6).filter((x) => x[0] < 0.42).map((x) => x[1]),
  );
  for (let i = 0; i < n; i++) {
    const a = i % guides, b = near[a][Math.floor(rnd() * near[a].length)] ?? a, c = near[a][Math.floor(rnd() * near[a].length)] ?? a;
    let x = rnd(), y = rnd();
    if (x + y > 1) [x, y] = [1 - x, 1 - y];
    out.set([a, b, c, 1 - x - y, x, rnd(), rnd()], i * 7);
  }
  return out;
}

/** Her, and her hair. */
export async function woman(strands: number) {
  const d = await herself();
  return { ...d, hair: hairs(d.strand, d.guides, d.steps, strands) };
}
