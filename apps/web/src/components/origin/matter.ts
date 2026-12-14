import { program } from "./gl";
import { scatter, type Heads } from "./heads";
import { HELIX } from "./helix";

/* Origin. One set of points is everything in the story: it is the singularity,
   then the burst, the first atom, the strand of life, and then a face. Nothing is
   added or taken away between chapters, only rearranged. */

export const POINT = 0, BURST = 1, ATOM = 2, LIFE = 3, EARLY = 4, HUMAN = 5;
export type Shape = 0 | 1 | 2 | 3 | 4 | 5;

const VERT = `${HELIX}
layout(location=0) in vec3 aBurst; layout(location=1) in vec3 aAtom; layout(location=2) in vec3 aDir;
layout(location=3) in vec3 aEarly; layout(location=4) in vec3 aHuman; layout(location=5) in vec3 nEarly; layout(location=6) in vec3 nHuman;
layout(location=7) in vec4 aSeed; // three random numbers, then height, 0 at the crown
uniform int uA, uB; uniform float uM, uT, uDrift, uTurn, uNeck, uInk, uPx, uAlpha, uVox;
uniform mat3 uR; uniform vec2 uScale, uOff; uniform vec3 uCol, uHot;
out vec4 vCol;
const float C = 6.5;

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

vec3 life() {
  // The strand, where helix.ts will draw it solid.
  float s = (aSeed.y * 2. - 1.) * HL; vec3 p = strand(s, uTurn + (aSeed.z < .5 ? 0. : HB));
  if (aSeed.x > .62) {
    s = floor(s * 38. / HL + .5) * HL / 38.;
    p = mix(strand(s, uTurn), strand(s, uTurn + HB), fract(aSeed.x * 971.));
  }
  return lean(p + aDir * .06);
}

vec3 place(int s, out vec3 n, out float solid) {
  n = aDir; solid = 0.;
  if (s == ${POINT}) return aDir * .016 * aSeed.x;
  if (s == ${BURST}) { vec3 p = aBurst; p.xz = rot(sin(uT * .05) * .12) * p.xz; return p; }
  if (s == ${ATOM}) { vec3 p = aAtom; p.xy = rot(.35) * p.xy; p.xz = rot(uT * .12) * p.xz; return p; }
  if (s == ${LIFE}) return life();
  solid = 1.;
  bool early = s == ${EARLY};
  n = early ? nEarly : nHuman; vec3 p = early ? aEarly : aHuman;
  if (uVox > 0.) {
    // The machine: the same head, in cells. Each point keeps to one face of its cell.
    float g = 15.; vec3 k = abs(n), m = k.x > k.y && k.x > k.z ? vec3(sign(n.x), 0., 0.) : k.y > k.z ? vec3(0., sign(n.y), 0.) : vec3(0., 0., sign(n.z));
    vec3 c = (floor(p * g) + .5) / g, r = (aSeed.xyz - .5) * .86 / g;
    vec3 q = c + mix(r, m * .43 / g, abs(m));
    float own = smoothstep(0., 1., clamp(uVox * 1.6 - (p.y + 1.) * .28 - aSeed.y * .04, 0., 1.));
    p = mix(p, q, own); n = normalize(mix(n, m, own * .8));
  }
  n = uR * n;
  return uR * p;
}

void main() {
  vec3 na, nb; float sa, sb;
  vec3 a = place(uA, na, sa), b = place(uB, nb, sb);
  // Between faces everything moves together; otherwise each point finds its own way.
  float own = sa * sb > .5 ? uM : smoothstep(0., 1., clamp(uM * 1.7 - aSeed.z * .7, 0., 1.));
  vec3 p = mix(a, b, own);
  if (sa * sb < .5) {
    p += own * (1. - own) * .64 * sin(aSeed.yzx * 50. + uT * .4);
    if (uA == ${POINT}) p = b * (1. - pow(1. - own, 2.2));
  }
  vec3 n = normalize(mix(na, nb, own) + 1e-5);
  float solid = mix(sa, sb, own);

  float lost = 0.;
  if (uDrift > 0.) {
    // Each slice slides on from where the last change left it: the face is rewritten ring by ring.
    float y = aSeed.w, d = uDrift, band = floor(y * 46.);
    float h = fract(sin(band * 91.7) * 4375.5), h2 = fract(sin(band * 17.3) * 1375.5);
    float wave = sin(y * 9. + uT * .5) * .6 + sin(y * 23. - uT * .35) * .4;
    p.x += d * d * (wave * .30 + (h - .5) * .95 * smoothstep(.15, 1., d));
    p.z += d * d * (h2 - .5) * .7;
    p.xz *= 1. + d * d * .55 * sin(y * 15. + uT * .4);
    p += d * d * d * .34 * sin(aSeed.yzx * 60. + uT * .6);
    lost = smoothstep(.02, .7, d);
  }

  float w = (C - p.z) / C;

  float facing = dot(n, normalize(vec3(0., 0., C) - p));
  float lit = clamp(dot(n, normalize(vec3(-.74, .50, .45))) * .74 + .30, 0., 1.);
  lit = clamp(lit + .30 * clamp(dot(n, normalize(vec3(.95, .05, -.1))), 0., 1.), 0., 1.);
  // On dark ground points are light; on pale ground they are ink, as in an engraving.
  float tone = mix(pow(lit, 1.9), smoothstep(.02, .92, pow(1. - lit, 1.05)), uInk);
  float size = mix(1.35 + aSeed.y * .5, mix(.6, 3.5, tone), solid);
  float al = mix(.42, mix(.26, 1., tone), solid);
  al *= mix(1., smoothstep(-.02, .10, facing), solid * (1. - lost));
  // The neck dissolves back into loose matter.
  al *= mix(1., step(aSeed.z, smoothstep(mix(.97, .83, uNeck), mix(.78, .73, uNeck), aSeed.w) * 1.15), solid);

  vec3 col = mix(uCol * mix(1., .50, solid * (1. - uInk)), uHot, lost * .9);
  if (uA == ${POINT} || uB == ${POINT}) col = mix(col, mix(vec3(1.), uCol, smoothstep(0., .5, length(p))), 1. - uInk);
  al *= smoothstep(.18, .5, w);
  p.z += .014 * solid;
  w = (C - p.z) / C;
  gl_Position = vec4(p.xy * uScale + uOff * w, -p.z * .12 * w, w);
  float px = size * uPx / max(w, .3);
  gl_PointSize = max(1., px);
  vCol = vec4(col, al * min(1., px) * uAlpha);
}`;

const FRAG = `
in vec4 vCol; uniform float uInk; out vec4 o;
void main() {
  float a = clamp(vCol.a * smoothstep(.5, .28, length(gl_PointCoord - .5)), 0., 1.);
  o = vec4(vCol.rgb * a, a * mix(.25, 1., uInk));
}`;

const CORE_VERT = `
uniform vec2 uAt; uniform float uSize;
void main() { gl_Position = vec4(uAt, 0., 1.); gl_PointSize = uSize; }`;

const CORE_FRAG = `
uniform float uPow, uInk; out vec4 o;
void main() {
  float d = length(gl_PointCoord - .5) * 2.;
  float disc = smoothstep(.085, .06, d), halo = pow(max(0., 1. - d), 3.2);
  vec3 c = mix(vec3(1., .62, .12), vec3(1., .97, .88), smoothstep(.10, .02, d) * mix(1., .75, uInk));
  float a = clamp(disc + halo * mix(.62, .8, uInk), 0., 1.) * uPow;
  o = vec4(c * a, a * mix(.35, 1., uInk));
}`;

export type Rect = [x: number, y: number, w: number, h: number];
export type MatterView = {
  rect: Rect;
  from: Shape;
  to: Shape;
  /** 0 is wholly `from`, 1 wholly `to`. */
  mix: number;
  size: number;
  offset: [number, number];
  yaw: number;
  pitch?: number;
  /** 0 additive light, 1 ink on a pale ground. */
  ink: number;
  color: [number, number, number];
  hot: [number, number, number];
  alpha?: number;
  drift?: number;
  /** How far round the strand has turned. */
  turn?: number;
  /** 1 turns the head into cells. */
  voxel?: number;
  /** 1 ends the neck close under the chin. */
  neck?: number;
};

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

/** The arrangements take a moment to work out, so they are kept between pages. */
let kept: Float32Array[] | null = null;
function arrange(n: number) {
  if (kept?.[0].length === n * 3) return kept;
  const rnd = random(7), dir = new Float32Array(n * 3), seed = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, q = Math.sqrt(1 - z * z);
    dir.set([q * Math.cos(a), q * Math.sin(a), z], i * 3);
    seed.set([rnd(), rnd(), rnd(), 0], i * 4);
  }
  // The heads come later, by `heads`.
  return (kept = [burst(n, rnd), atom(n, rnd), dir, dir, dir, dir, dir, seed]);
}

export function matter(gl: WebGL2RenderingContext) {
  const small = window.innerWidth < 760;
  const n = small ? 117600 : 248000;
  const { p, u } = program(gl, VERT, FRAG), core = program(gl, CORE_VERT, CORE_FRAG);
  const vao = gl.createVertexArray(), none = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffers = arrange(n).map((d, i) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, i === 7 ? 4 : 3, gl.FLOAT, false, 0, 0);
    return b;
  });
  let ready = false;

  return {
    /** Lays the points out over both heads, once those have arrived. */
    heads: (h: Heads) => {
      const data = arrange(n);
      if (data[3] === data[2]) {
        const on = scatter(h, n);
        [data[3], data[4], data[5], data[6]] = [on.early, on.human, on.nEarly, on.nHuman];
        for (let i = 0; i < n; i++) data[7][i * 4 + 3] = Math.min(1, Math.max(0, (0.98 - on.human[i * 3 + 1]) / 2.6));
      }
      for (let i = 3; i < 8; i++) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
        gl.bufferData(gl.ARRAY_BUFFER, data[i], gl.STATIC_DRAW);
      }
      ready = true;
    },
    view: (v: MatterView, t: number, dpr: number) => {
      if ((v.alpha ?? 1) <= 0.004 || (!ready && v.from >= EARLY)) return;
      const [x, y, w, h] = v.rect, m = Math.min(w, h);
      gl.viewport(x, y, w, h);
      gl.useProgram(p);
      gl.bindVertexArray(vao);
      const c = Math.cos(v.yaw), s = Math.sin(v.yaw), cp = Math.cos(v.pitch ?? 0), sp = Math.sin(v.pitch ?? 0);
      gl.uniformMatrix3fv(u("uR"), false, [c, sp * s, -cp * s, 0, cp, sp, s, -sp * c, cp * c]);
      gl.uniform2f(u("uScale"), (v.size * 2 * m) / w, (v.size * 2 * m) / h);
      gl.uniform2f(u("uOff"), v.offset[0], v.offset[1]);
      gl.uniform1i(u("uA"), v.from);
      gl.uniform1i(u("uB"), !ready && v.to >= EARLY ? v.from : v.to);
      gl.uniform1f(u("uM"), v.mix);
      gl.uniform1f(u("uT"), t);
      gl.uniform1f(u("uDrift"), v.drift ?? 0);
      gl.uniform1f(u("uTurn"), v.turn ?? 0);
      gl.uniform1f(u("uVox"), v.voxel ?? 0);
      gl.uniform1f(u("uNeck"), v.neck ?? 0);
      gl.uniform1f(u("uInk"), v.ink);
      gl.uniform1f(u("uAlpha"), v.alpha ?? 1);
      gl.uniform1f(u("uPx"), dpr * Math.min(1.5, Math.max(0.62, (v.size * m) / dpr / 330)));
      gl.uniform3f(u("uCol"), ...v.color);
      gl.uniform3f(u("uHot"), ...v.hot);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.POINTS, 0, n);
    },
    /** The light at the centre, at a clip-space position in the rectangle. */
    light: (rect: Rect, at: [number, number], size: number, power: number, ink: number) => {
      if (power <= 0.003) return;
      gl.viewport(...rect);
      gl.useProgram(core.p);
      gl.bindVertexArray(none);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(core.u("uAt"), at[0], at[1]);
      gl.uniform1f(core.u("uSize"), size);
      gl.uniform1f(core.u("uPow"), power);
      gl.uniform1f(core.u("uInk"), ink);
      gl.drawArrays(gl.POINTS, 0, 1);
    },
    dispose: () => {
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteVertexArray(vao);
      gl.deleteVertexArray(none);
      gl.deleteProgram(p);
      gl.deleteProgram(core.p);
    },
  };
}
