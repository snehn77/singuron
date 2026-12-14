/* What Meridian City is built of, and the lettering on it. */

/** Kinds of block: a tower, bare structure, a tall sign, a screen, a tube of light, a tower that narrows. */
export const TOWER = 0, FRAME = 1, TALL_SIGN = 2, SCREEN = 3, TUBE = 4, SPIRE = 5;

const TALL = ["HOTEL", "NOODLE", "VERTEX", "未来都市", "MEMORY", "電脳街", "ARCADE", "記憶銀行"];
const WIDE = ["SINGURON", "OPEN 24 H", "MERIDIAN", "STAY YOURSELF", "VERTEX", "SKY LANE 7", "ラーメン", "IDENTITY KEPT"];

/** Eight tall signs along the top half of one texture, eight wide ones below. */
export function signs(gl: WebGL2RenderingContext) {
  const cv = document.createElement("canvas"), N = 1024;
  cv.width = cv.height = N;
  const c = cv.getContext("2d")!, face = '"Arial Narrow", "Yu Gothic", "Hiragino Sans", "Noto Sans CJK JP", Arial, sans-serif';
  c.fillStyle = "#000";
  c.fillRect(0, 0, N, N);
  c.fillStyle = c.strokeStyle = "#fff";
  c.textAlign = "center";
  c.textBaseline = "middle";
  const fit = (text: string, size: number, w: number) => {
    c.font = `700 ${size}px ${face}`;
    const k = Math.min(1, w / c.measureText(text).width);
    c.font = `700 ${size * k}px ${face}`;
  };
  TALL.forEach((word, i) => {
    const x = i * 128 + 64, letters = Array.from(word), step = Math.min(112, 440 / letters.length);
    c.lineWidth = 5;
    c.strokeRect(x - 50, 14, 100, 484);
    letters.forEach((l, k) => {
      fit(l, step * 1.02, 84);
      c.fillText(l, x, 256 + (k - (letters.length - 1) / 2) * step);
    });
  });
  WIDE.forEach((word, i) => {
    fit(word, 92, 460);
    c.fillText(word, (i % 2) * 512 + 256, 512 + Math.floor(i / 2) * 128 + 68);
  });
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, cv);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
  return tex;
}

/** Eight numbers a block: x, foot, z, height of the whole tower; width, height, depth, seed and kind. */
export function buildings(small: boolean) {
  let s = 5;
  const rnd = () => ((s = (s * 48271) % 2147483647), s / 2147483647);
  const out: number[] = [], rows = small ? 24 : 30, columns = small ? 4 : 6;
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, seed: number, kind: number, top: number) =>
    out.push(x, y, z, top, w, h, d, Math.floor(seed * 999) + kind / 10 + 0.05);
  const floors = (v: number) => Math.max(1, Math.round(v / 3.2)) * 3.2;
  for (let i = 0; i < rows; i++) {
    if (i % 5 === 3) continue; // a side street
    const z = 12 - i * 19;
    for (let k = 0; k < columns; k++)
      for (const side of [-1, 1]) {
        const seed = rnd(), x = side * (20.5 + k * 19), w = 12 + rnd() * 3, d = 12 + rnd() * 3.5;
        const tall = (19 + 88 * Math.pow(rnd(), 1.6)) * (k === 0 ? 0.85 : 1 + k * 0.12) * (i > 22 ? 0.75 : 1);
        const a = floors(tall * (0.45 + rnd() * 0.3)), b = Math.max(a + 3.2, floors(tall * (0.78 + rnd() * 0.1))), top = tall + 24, crown = Math.max(3.2, tall - b);
        box(x, 0, z, w, a, d, seed, TOWER, top);
        box(x, a, z, w * 0.78, b - a, d * 0.78, seed, TOWER, top);
        if (seed > 0.25) box(x, b, z, w * 0.56, crown, d * 0.56, seed, seed > 0.7 ? SPIRE : TOWER, top);
        if (seed > 0.5) box(x, b + crown - 0.2, z, 0.34, 9 + seed * 13, 0.34, seed, FRAME, top);
        if (k < 3) {
          // Ledges at each step back, and the machinery that lives on them.
          box(x, a - 0.35, z, w + 0.9, 0.7, d + 0.9, rnd(), FRAME, top);
          box(x, b - 0.3, z, w * 0.78 + 0.7, 0.6, d * 0.78 + 0.7, rnd(), FRAME, top);
          for (let q = 0; q < (small ? 1 : 3); q++) box(x + (rnd() - 0.5) * w * 0.5, b, z + (q - 1) * d * 0.3, 1 + rnd() * 2, 0.9 + rnd() * 2.2, 1 + rnd() * 2, rnd(), FRAME, top);
          if (rnd() > 0.5) box(x, a * 0.5, z, w + 0.35, 0.14, d + 0.35, rnd(), TUBE, top);
        }
        if (k > 0 || i > 21) continue;
        // Over the avenue: tall signs, screens, pipes, and shop fronts at the bottom.
        const face = x - (side * w) / 2;
        for (let q = 0; q < (small ? 1 : 2); q++)
          if (rnd() > 0.28) {
            const sw = 2.2 + rnd() * 2.2, sh = sw * 4, sy = 5 + rnd() * Math.max(4, a - sh - 6), sz = z + d * (q ? -0.3 : 0.36);
            box(face - side * (sw / 2 + 0.7), sy, sz, sw, sh, 0.34, rnd(), TALL_SIGN, top);
            for (const e of [0.2, 0.8]) box(face - side * 0.5, sy + sh * e, sz, 1.6, 0.16, 0.16, rnd(), FRAME, top);
          }
        if (rnd() > 0.45) {
          const sh = 5 + rnd() * 6;
          box(face - side * 0.35, Math.min(a - sh - 1, 12 + rnd() * 26), z, 0.5, sh, d * (0.6 + rnd() * 0.25), rnd(), SCREEN, top);
        }
        if (rnd() > 0.5) box(x, a + 1.5, z + d * 0.39 + 0.4, w * 0.66, 5 + rnd() * 5, 0.5, rnd(), SCREEN, top);
        for (let q = 0; q < 2; q++) if (rnd() > 0.4) box(face - side * 0.22, 0, z + (rnd() - 0.5) * d * 0.8, 0.3, a * (0.5 + rnd() * 0.45), 0.3, rnd(), FRAME, top);
        box(face - side * 1.1, 4.1, z, 2.4, 0.3, d * 0.92, rnd(), FRAME, top);
        box(face - side * 2.32, 4.0, z, 0.12, 0.5, d * 0.92, rnd(), TUBE, top);
        if (rnd() > 0.4) box(face - side * 0.3, 4.7, z, 0.4, 2, d * 0.6, rnd(), SCREEN, top);
      }
    if (i % 7 === 4) {
      // A covered way across, low enough to leave the sky alone.
      box(0, 11.3, z, 30, 2.1, 4, rnd(), TOWER, 80);
      box(0, 13.4, z, 30, 0.3, 4.6, rnd(), FRAME, 80);
      box(0, 11.1, z, 30, 0.2, 4.4, rnd(), TUBE, 80);
    }
  }
  return new Float32Array(out);
}

/** A block with its upright edges cut off: place, normal, and which way each point is pulled back to make the cut. */
export function chamfered() {
  const out: number[] = [], rim: number[][] = [];
  for (const [x, z, first] of [[1, 1, 1], [-1, 1, 0], [-1, -1, 1], [1, -1, 0]]) for (const alongZ of [first, 1 - first]) rim.push([x / 2, z / 2, alongZ ? 0 : x, alongZ ? z : 0]);
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % 8], n = i % 2 === 0 ? [Math.sign(a[0]) * Math.SQRT1_2, Math.sign(a[1]) * Math.SQRT1_2] : a[1] === b[1] ? [0, Math.sign(a[1])] : [Math.sign(a[0]), 0];
    for (const [p, y] of [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]] as const) out.push(p[0], y, p[1], n[0], 0, n[1], p[2], p[3]);
    for (const y of [0, 1]) for (const p of [rim[0], a, b]) out.push(p[0], y, p[1], 0, y * 2 - 1, 0, p[2], p[3]);
  });
  return new Float32Array(out);
}
