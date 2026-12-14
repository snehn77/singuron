/* The vehicles of 2147, modelled here rather than loaded: each body is a skin
   stretched over a row of rounded cross-sections. Noses point toward -z. */

type Section = [z: number, halfWidth: number, bottom: number, top: number, round: number];

export const PAINT = 0, GLASS = 1, HEAD = 2, TAIL = 3, THRUST = 4, DARK = 5, SIGN = 6;
export const COUPE = 0, TRUCK = 1, TAXI = 2;

/** `fine` is how many points go round each section, `steps` how many rows lie between two of them.
    `plain` leaves out what cannot be seen from afar. Seven numbers a vertex: place, material, normal. */
export function vehicle(kind: number, fine: number, steps: number, plain = false) {
  const out: number[] = [];
  const loft = (mat: number, key: Section[], x = 0, caps: [front: number, back: number] = [mat, mat], around = fine, along = steps) => {
    around = Math.round(around);
    const rows: number[][][] = [], last = key.length - 1, n = Math.max(last, Math.round(last * along));
    for (let i = 0; i <= n; i++) {
      // A smooth curve through the sections given.
      const f = (i / n) * last, k = Math.min(last - 1, Math.floor(f)), t = f - k, a = key[k], b = key[k + 1];
      const [z, w, lo, hi, r] = a.map((v, j) => {
        const m0 = k > 0 ? (b[j] - key[k - 1][j]) / 2 : b[j] - v, m1 = k < last - 1 ? (key[k + 2][j] - v) / 2 : b[j] - v;
        return (2 * t ** 3 - 3 * t * t + 1) * v + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * b[j] + (t ** 3 - t * t) * m1;
      });
      rows.push(
        Array.from({ length: around }, (_, j) => {
          const q = ((j + 0.5) / around) * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), e = 2 / r;
          return [x + w * Math.sign(c) * Math.abs(c) ** e, (lo + hi) / 2 + ((hi - lo) / 2) * Math.sign(s) * Math.abs(s) ** e, z];
        }),
      );
    }
    const normal = (i: number, j: number) => {
      const a = rows[Math.max(0, i - 1)][j], b = rows[Math.min(n, i + 1)][j], c = rows[i][(j + around - 1) % around], d = rows[i][(j + 1) % around];
      const u = b.map((v, q) => v - a[q]), v = d.map((w, q) => w - c[q]);
      const m = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...m) || 1;
      return m.map((q) => q / l);
    };
    const put = (p: number[], m: number, q: number[]) => out.push(p[0], p[1], p[2], m, q[0], q[1], q[2]);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < around; j++) {
        const k = (j + 1) % around;
        for (const [a, b] of [[i, j], [i + 1, j], [i + 1, k], [i, j], [i + 1, k], [i, k]]) put(rows[a][b], mat, normal(a, b));
      }
    for (const [i, m, s] of [[0, caps[0], -1], [n, caps[1], 1]]) {
      const e = key[i ? last : 0], c = [x, (e[2] + e[3]) / 2, e[0]];
      for (let j = 0; j < around; j++) for (const p of [c, rows[i][j], rows[i][(j + 1) % around]]) put(p, m, [0, 0, s]);
    }
  };
  const block = (mat: number, x: number, y: number, z: number, w: number, h: number, d: number) =>
    loft(mat, [[z - d / 2, w / 2, y - h / 2, y + h / 2, 6], [z + d / 2, w / 2, y - h / 2, y + h / 2, 6]], x, [mat, mat], plain ? 4 : 8, 1);
  /** A thruster: a mouth that takes air in, a swelling, and fire at the back. */
  const pod = (x: number, y: number, z: number, r: number, l: number) => {
    const at = (q: number, k: number): Section => [z + q * l, r * k, y - r * k, y + r * k, 2.3];
    // From far enough away only its size and its fire are left.
    if (plain) return loft(PAINT, [at(-0.5, 0.9), at(0.46, 0.8)], x, [DARK, THRUST], 5, 1);
    loft(PAINT, [at(-0.5, 0.72), at(-0.4, 0.94), at(-0.1, 1), at(0.25, 0.92), at(0.46, 0.7)], x, [DARK, DARK], Math.max(8, fine * 0.6));
    loft(THRUST, [at(0.44, 0.54), at(0.53, 0.48)], x, [THRUST, THRUST], Math.max(6, fine / 2), 1);
    block(THRUST, x, y - r * 0.98, z + l * 0.02, r * 0.7, r * 0.12, l * 0.5);
  };

  if (kind === TRUCK) {
    loft(PAINT, [[-3.9, 0.9, -0.35, 0.5, 4], [-3.7, 1.15, -0.5, 1.0, 5], [-3.1, 1.28, -0.55, 1.42, 6], [-2.2, 1.3, -0.55, 1.55, 7]]);
    loft(DARK, [[-2.3, 1.12, -0.45, 1.4, 6], [-1.9, 1.12, -0.45, 1.4, 6]], 0, [DARK, DARK], fine, 1);
    loft(PAINT, [[-1.95, 1.3, -0.5, 1.75, 9], [-1.8, 1.4, -0.55, 1.85, 10], [3.7, 1.4, -0.55, 1.85, 10], [3.9, 1.32, -0.5, 1.75, 9]]);
    for (const s of [-1, 1]) {
      pod(s * 1.62, -0.35, -2.7, 0.42, 1.7);
      pod(s * 1.75, -0.35, 2.4, 0.5, 2.3);
      pod(s * 1.75, -0.35, 0, 0.42, 1.7);
      block(HEAD, s * 0.72, -0.05, -3.78, 0.5, 0.09, 0.2);
      block(TAIL, s * 1.15, 0.7, 3.93, 0.12, 1.6, 0.08);
    }
    block(TAIL, 0, 1.66, 3.93, 2.2, 0.08, 0.08);
    return new Float32Array(out);
  }

  const taxi = kind === TAXI;
  loft(PAINT, [[-2.78, 0.5, -0.1, 0.01, 2.4], [-2.6, 0.8, -0.2, 0.09, 2.8], [-2.0, 0.98, -0.29, 0.2, 3.2], [-1.0, 1.02, -0.33, 0.34, 3.6], [0.5, 1.0, -0.34, 0.42, 3.6], [1.6, 1.06, -0.32, 0.47, 3.4], [2.35, 1.0, -0.24, 0.45, 3.2], [2.62, 0.88, -0.12, 0.38, 3]]);
  if (taxi) loft(GLASS, [[-1.5, 0.5, 0.1, 0.3, 2.8], [-0.95, 0.76, 0.1, 0.76, 3], [-0.3, 0.84, 0.1, 1.06, 3.4], [1.1, 0.84, 0.1, 1.1, 3.4], [1.8, 0.74, 0.1, 0.84, 3], [2.2, 0.5, 0.1, 0.46, 2.8]]);
  else loft(GLASS, [[-1.65, 0.3, 0.1, 0.25, 2.4], [-1.05, 0.64, 0.1, 0.57, 2.5], [-0.3, 0.75, 0.1, 0.86, 2.6], [0.5, 0.74, 0.1, 0.9, 2.6], [1.3, 0.6, 0.1, 0.74, 2.5], [2.1, 0.34, 0.1, 0.46, 2.4]]);
  // The spine over the glass.
  loft(PAINT, taxi ? [[-0.2, 0.1, 0.9, 1.09, 3], [0.4, 0.14, 0.9, 1.15, 3], [1.2, 0.14, 0.9, 1.14, 3], [2.3, 0.2, 0.3, 0.5, 3]] : [[-0.1, 0.05, 0.7, 0.89, 3], [0.4, 0.11, 0.7, 0.95, 3], [1.2, 0.15, 0.6, 0.82, 3], [2.4, 0.22, 0.3, 0.5, 3]], 0, [PAINT, PAINT], Math.max(6, fine / 2));
  for (const s of [-1, 1]) {
    pod(s * 1.24, -0.12, 1.62, 0.36, 2.1);
    pod(s * 1.18, -0.16, -1.35, 0.27, 1.35);
    if (!plain) block(DARK, s * 1.02, -0.12, 1.5, 0.3, 0.16, 1.0);
    if (!plain) block(DARK, s * 1.0, -0.16, -1.3, 0.3, 0.1, 0.6);
    block(HEAD, s * 0.52, 0.03, -2.6, 0.5, 0.05, 0.2);
    // A blade above each rear thruster.
    if (!taxi) loft(PAINT, [[1.5, 0.025, 0.1, 0.3, 4], [2.2, 0.035, 0.1, 0.72, 4], [2.75, 0.03, 0.3, 0.86, 4], [2.9, 0.02, 0.6, 0.84, 4]], s * 1.2, [PAINT, TAIL], 8, 1);
  }
  block(TAIL, 0, 0.27, 2.62, 1.6, 0.06, 0.1);
  if (taxi) block(SIGN, 0, 1.22, 0.4, 0.7, 0.2, 0.3);
  return new Float32Array(out);
}

export const LONG = 460;

/** Every vehicle: lane x, height, place along it, speed; then cross street or not, seed, that street's z, kind. */
export function traffic(small: boolean) {
  let s = 77;
  const rnd = () => ((s = (s * 16807) % 2147483647), s / 2147483647);
  const out: number[][] = [], lanes: [number, number][] = [];
  for (const y of [7.5, 16.5, 22, 28.5, 35]) for (const x of [3.6, 8.2]) lanes.push([x, y]);
  const n = small ? 200 : 360;
  for (let i = 0; i < n; i++) {
    const lane = i % lanes.length, [x, y] = lanes[lane], go = rnd() < 0.5 ? -1 : 1, pick = rnd();
    // Evenly spaced along a lane, with a little give, so traffic visibly keeps its order.
    const slot = (Math.floor(i / lanes.length) + 0.25 * rnd()) / Math.ceil(n / lanes.length), kind = lane % 2 && pick < 0.3 ? TRUCK : pick > 0.78 ? TAXI : COUPE;
    out.push([go < 0 ? x : -x, y, slot * LONG, go * 14 * (1 + lane * 0.06), 0, rnd(), 0, kind]);
  }
  for (let i = 0; i < (small ? 60 : 150); i++) {
    const go = rnd() < 0.5 ? -1 : 1;
    out.push([go * 3.5, 15 + Math.floor(rnd() * 5) * 8.5, rnd() * LONG, go * 12, 1, rnd(), 12 - (3 + 5 * Math.floor(rnd() * 6)) * 19, rnd() > 0.8 ? TAXI : COUPE]);
  }
  return out;
}
