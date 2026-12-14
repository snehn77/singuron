"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, type ReactNode, type RefObject } from "react";
import { city, type CityView } from "./city";
import { RULE, WITH } from "./copy";
import { BANG, cosmos, GATE as GATE_STROKES, INFLOW, NET, RAIN } from "./cosmos";
import { blinking, faces, type FaceView, glance, GLASS, MARBLE, PLASTER, ROBOT, STONE, type Material, type Rig } from "./faces";
import { film } from "./film";
import { useScene, type Scene } from "./gl";
import { helix } from "./helix";
import { ATOM, BURST, EARLY, HUMAN, LIFE, matter, POINT, type Rect, type Shape } from "./matter";
import { she } from "./she";
import s from "./Origin.module.css";

type RGB = [number, number, number];
type XY = [number, number];

/* One entry per kind of section. The home page plays the first eleven in order; the others belong to the inner pages. The scene eases from each to the next
   over the last screenful of that section. */
type Act = {
  shape: Shape;
  ground: RGB;
  /** Light hanging in the space behind. */
  glow: RGB;
  nebula: number;
  stars: number;
  color: RGB;
  wide: [x: number, y: number, size: number];
  narrow: [x: number, y: number, size: number];
  /** Height of the light inside the shape, and how bright it is. */
  heart: [y: number, power: number];
  yaw?: number;
  /** 0 draws in light, 1 in ink on a pale ground. */
  ink?: 1;
  /** What the head is made of, when there is a solid one, and the light it stands in. */
  mat?: Material;
  rig?: Rig;
  gaps?: number;
  alpha?: number;
  voxel?: number;
};

const PALE: RGB = [0.925, 0.935, 0.925], INK: RGB = [0.09, 0.06, 0.045], VOID: RGB = [0.008, 0.008, 0.012];
const MACHINE: RGB = [0.62, 0.86, 1.25], LOST: RGB = [1.5, 0.13, 0.05];
const SIDE = -1.05; // radians: just short of full profile, so the far brow still shows

const FIRE: Rig = { key: [-0.8, 0.22, 0.62], keyCol: [2.3, 1.22, 0.58], rim: [0.7, 0.85, 1.5], fill: [0.1, 0.065, 0.05], accent: [1.6, 0.6, 0.15] };
const NIGHT: Rig = { key: [-0.62, 0.55, 0.62], keyCol: [1.12, 0.98, 0.84], rim: [0.28, 0.5, 1.0], fill: [0.05, 0.065, 0.1], accent: [0.35, 0.95, 2.0] };
const COLD: Rig = { key: [-0.55, 0.62, 0.62], keyCol: [0.95, 1.05, 1.18], rim: [0.15, 0.6, 1.05], fill: [0.07, 0.1, 0.14], accent: [0.25, 1.1, 2.0] };
const RING: Rig = { key: [-0.6, 0.5, 0.62], keyCol: [1.15, 0.92, 0.68], rim: [1.0, 0.5, 0.16], fill: [0.1, 0.08, 0.07], accent: [0.25, 1.1, 2.0] };
const SKY: Rig = { key: [-0.45, 0.3, 0.75], keyCol: [0.85, 0.74, 0.66], rim: [0.9, 0.42, 0.3], fill: [0.1, 0.08, 0.1], accent: [0.25, 1.1, 2.0] };
const DAY: Rig = { key: [-0.66, 0.62, 0.5], keyCol: [0.82, 0.79, 0.74], rim: [0.16, 0.18, 0.22], fill: [0.25, 0.265, 0.285], accent: [0.25, 0.8, 1.6] };
const VIOLET: Rig = { key: [0.55, 0.42, 0.72], keyCol: [1.26, 1.12, 1.04], rim: [0.85, 0.42, 1.7], fill: [0.17, 0.135, 0.215], accent: [0.85, 0.4, 1.8] };

const HERO = 0, LIVING = 3, FACE = 4, META = 5, SPLIT = 7, GATE = 8, CITY = 9, END = 10, RESEARCH = 11, OPEN = 12, JOIN = 13;
const NAMES = ["singularity", "bang", "atom", "life", "mind", "metacognition", "machine", "mission", "gate", "city", "end", "research", "open", "join"] as const;
export type ActId = (typeof NAMES)[number];
const ACTS: Act[] = [
  { shape: POINT, ground: VOID, glow: [0.2, 0.1, 0.04], nebula: 0.25, stars: 0.5, color: [1, 0.95, 0.85], wide: [0, 0.2, 0.36], narrow: [0, 0.2, 0.4], heart: [0, 1] },
  { shape: BURST, ground: [0.01, 0.008, 0.02], glow: [0.42, 0.1, 0.34], nebula: 0.9, stars: 1, color: [1.25, 0.86, 0.62], wide: [0.14, 0.06, 0.42], narrow: [0, 0.24, 0.5], heart: [0, 0.75] },
  { shape: ATOM, ground: [0.012, 0.008, 0.028], glow: [0.2, 0.12, 0.6], nebula: 0.75, stars: 0.5, color: [0.86, 0.8, 1.25], wide: [0.4, 0, 0.4], narrow: [0, 0.34, 0.42], heart: [0, 1] },
  { shape: LIFE, ground: [0.002, 0.026, 0.036], glow: [0.015, 0.24, 0.25], nebula: 0.7, stars: 0, color: [0.62, 1.0, 0.86], wide: [0.34, 0, 0.5], narrow: [0.1, 0.36, 0.4], heart: [0, 0] },
  { shape: EARLY, mat: STONE, rig: FIRE, ground: [0.035, 0.014, 0.006], glow: [0.7, 0.24, 0.05], nebula: 0.85, stars: 0.25, color: [1.5, 0.86, 0.46], wide: [0.46, 0.08, 0.355], narrow: [0.22, 0.44, 0.31], yaw: SIDE, heart: [0.3, 0.95] },
  { shape: HUMAN, mat: GLASS, rig: NIGHT, ground: [0.006, 0.01, 0.026], glow: [0.1, 0.22, 0.6], nebula: 0.8, stars: 0.35, color: [0.95, 1.0, 1.25], wide: [0.42, 0.04, 0.37], narrow: [0, 0.4, 0.36], heart: [0.36, 1] },
  { shape: HUMAN, mat: ROBOT, rig: COLD, ground: [0.003, 0.012, 0.022], glow: [0.03, 0.26, 0.42], nebula: 0.6, stars: 0, color: MACHINE, wide: [0.42, 0.0, 0.36], narrow: [0, 0.36, 0.4], yaw: -0.4, heart: [0.36, 1], voxel: 1 },
  { shape: HUMAN, mat: ROBOT, rig: COLD, ground: [0.006, 0.008, 0.014], glow: [0.08, 0.1, 0.16], nebula: 0.5, stars: 0, color: MACHINE, wide: [0, -0.03, 0.34], narrow: [0, -0.1, 0.4], heart: [0.36, 1], voxel: 1 },
  { shape: HUMAN, mat: ROBOT, rig: RING, ground: [0.016, 0.009, 0.005], glow: [0.36, 0.16, 0.04], nebula: 0.5, stars: 0, color: [1.25, 1.0, 0.78], wide: [0.4, 0, 0.27], narrow: [0, 0.36, 0.25], yaw: -0.25, heart: [0.36, 1], voxel: 1 },
  { shape: HUMAN, mat: ROBOT, rig: SKY, ground: VOID, glow: [0, 0, 0], nebula: 0, stars: 0, color: [1.3, 1.0, 0.75], wide: [0, 0, 0.3], narrow: [0, 0.2, 0.36], heart: [0.36, 1], voxel: 1, alpha: 0.4 },
  { shape: POINT, ground: VOID, glow: [0.2, 0.1, 0.04], nebula: 0.3, stars: 1, color: [1, 0.95, 0.85], wide: [0, 0.26, 0.36], narrow: [0, 0.3, 0.4], heart: [0, 1] },
  { shape: HUMAN, mat: PLASTER, rig: DAY, ground: PALE, glow: [0, 0, 0], nebula: 0, stars: 0, ink: 1, color: INK, wide: [-0.56, 0.04, 0.345], narrow: [0, 0.42, 0.36], yaw: 0.55, heart: [0.36, 1] },
  { shape: HUMAN, mat: PLASTER, rig: DAY, ground: PALE, glow: [0, 0, 0], nebula: 0, stars: 0, ink: 1, color: INK, wide: [0.36, 0.02, 0.37], narrow: [0, 0.46, 0.36], yaw: -0.3, heart: [0.36, 1], gaps: 1 },
  // Join: she is drawn by `she`, so there are no points and no head here.
  { shape: HUMAN, rig: VIOLET, ground: [0.018, 0.009, 0.040], glow: [0.36, 0.13, 0.68], nebula: 0.8, stars: 0.3, color: [1.15, 0.85, 1.4], wide: [-0.36, 0.40, 0.265], narrow: [0, 0.42, 0.27], yaw: 0.3, heart: [0.36, 0], alpha: 0 },
];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (x: number, m: number) => Math.min(m, Math.max(-m, x));
const mixRig = (a: Rig, b: Rig, k: number): Rig => ({ key: blend(a.key, b.key, k), keyCol: blend(a.keyCol, b.keyCol, k), rim: blend(a.rim, b.rim, k), fill: blend(a.fill, b.fill, k), accent: blend(a.accent, b.accent, k) });
const blend = (a: RGB, b: RGB, k: number): RGB => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const ease = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Which section is at the top of the screen, as a number, and how far through it. */
function place(parts: HTMLElement[]) {
  let at = 0;
  parts.forEach((el, k) => {
    const r = el.getBoundingClientRect();
    if (r.top <= 0) at = k + Math.min(0.9999, -r.top / r.height);
  });
  return at;
}

function Story({ root, acts: names }: { root: RefObject<HTMLDivElement>; acts: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const setup = useCallback(
    (gl: WebGL2RenderingContext): Scene => {
      const acts = names.split(" ").map((n) => NAMES.indexOf(n as ActId)), home = acts[0] === HERO;
      const cam = film(gl), sky = cosmos(gl), m = matter(gl), page = root.current!;
      // In the order the page will want them, so the first picture waits for nothing else.
      const mats = [...new Set(acts.flatMap((i) => (i === FACE ? [STONE, MARBLE] : (ACTS[i].mat ?? []))))] as Material[];
      const dna = home ? helix(gl) : null, body = names === NAMES[JOIN] ? null : faces(gl, mats, m.n, m.heads), woman = body ? null : she(gl), town = home ? city(gl) : null;
      const parts = Array.from(page.querySelectorAll<HTMLElement>("[data-act]"));
      const find = (q: string) => page.querySelector<HTMLElement>(q);
      const years = find("[data-years]"), kept = find("[data-kept]"), rule = find("[data-rule]"), gen = find("[data-gen]");
      const some = window.innerWidth < 760 ? 0.5 : 1;
      let at = -1, bang = 0, ground = "", ink: boolean | null = null;
      const say = (el: HTMLElement, text: string) => el.textContent !== text && (el.textContent = text);
      return {
        ready: () => cam.ready() && sky.ready() && m.ready(),
        dispose: () => [cam, m, body, woman, sky, town, dna].forEach((x) => x?.dispose()),
        draw: (f) => {
          const goal = place(parts);
          at = at < 0 || f.still || Math.abs(goal - at) > 1.5 ? goal : at + (goal - at) * (1 - Math.exp(-f.dt * 14));
          const n = Math.floor(at), t = at - n, last = n >= acts.length - 1, i = acts[n];
          const a = ACTS[i], b = last ? a : ACTS[acts[n + 1]];
          const start = Math.max(0.1, 1 - (window.innerHeight * 0.95) / parts[n].offsetHeight);
          const k = last ? 0 : ease(start, 1, t), inside = Math.min(1, t / start);
          const wide = f.cw > 860;
          // Art that stands beside the text keeps its share of the width, so a squarer window never pushes it under the words.
          const frame = (x: Act): Act["wide"] => {
            const [X, Y, size] = wide ? x.wide : x.narrow;
            return [X, Y, wide && x !== ACTS[JOIN] && Math.abs(X) > 0.25 ? size * Math.min(1, f.cw / window.innerHeight / 1.6) : size];
          };
          const A = frame(a), B = frame(b);
          const inkA = a.ink ?? 0, inkB = b.ink ?? 0, tint = ease(0.15, 0.85, k);

          // The Big Bang runs on its own clock once touched off, and scrolling can only hurry it.
          if (at < 0.22 || at >= 2) bang = 0; // so that it happens again for anyone who comes back
          else if (at < 2) bang = f.still ? 1 : Math.min(1, Math.max(bang + f.dt / (bang < 0.3 ? 8.5 : 6.5), (at - 0.95) / 0.62));
          const early = home && at < 2, b1 = early ? bang : 1;

          const dpr = f.w / f.cw, rect: Rect = [0, 0, f.w, f.h], unit = Math.min(f.w, f.h);
          const base = {
            rect, from: a.shape, to: b.shape, mix: k,
            size: lerp(A[2], B[2], k),
            offset: [lerp(A[0], B[0], k), lerp(A[1], B[1], k)] as XY,
            yaw: lerp(a.yaw ?? 0, b.yaw ?? 0, k) + f.px * 0.1 * f.over + Math.sin(f.t * 0.37) * 0.035,
            pitch: -f.py * 0.06 * f.over + Math.sin(f.t * 0.53) * 0.014,
            ink: lerp(inkA, inkB, ease(0.3, 0.8, k)),
            color: blend(a.color, b.color, k),
            hot: [0.84, 0.16, 0.06] as RGB,
            alpha: lerp(a.alpha ?? 1, b.alpha ?? 1, k),
            voxel: lerp(a.voxel ?? 0, b.voxel ?? 0, k),
            turn: f.t * 0.1 + (i === LIVING ? t : i > LIVING ? 1 : 0) * 2.2,
          };
          // With one column the face goes up the page with its text, instead of sitting under it.
          if ((i === RESEARCH || i === OPEN) && !wide) base.offset[1] += ((2 * t * parts[n].offsetHeight) / window.innerHeight) * (1 - k);
          // The solid head: what it is turning from and into, and the eyes, which follow you or wander.
          const isA = a.mat !== undefined, isB = b.mat !== undefined, look = glance(f.t);
          const solid = {
            from: a.mat ?? b.mat ?? MARBLE, to: b.mat ?? a.mat ?? MARBLE,
            front: isA && isB && a.mat !== b.mat ? ease(0.05, 0.95, k) : 0,
            show: isA && isB ? 1 : isA ? 1 - ease(0, 0.5, k) : isB ? ease(0.55, 1, k) : 0,
            age: a.shape === EARLY || b.shape === EARLY ? 0 : 1,
            rig: mixRig(a.rig ?? b.rig ?? NIGHT, b.rig ?? a.rig ?? NIGHT, k),
            gaps: ease(0, 1, lerp(a.gaps ?? 0, b.gaps ?? 0, k)),
            blink: f.still ? 0 : blinking(f.t),
          };
          const eyes = (yaw: number, x: number, y: number): XY => [lerp(look[0] - clamp(yaw * 1.5, 0.8), clamp((f.px - x) * 1.1 - yaw * 1.2, 1.1), f.over), lerp(look[1], clamp((f.py - y) * 1.1, 1), f.over)];
          type Head = { size: number; offset: XY; yaw: number; pitch?: number };
          const bust = (v: Head, more: Partial<FaceView> = {}) =>
            body?.draw(f.w, f.h, f.t, { ...solid, size: v.size, offset: v.offset, yaw: v.yaw, pitch: v.pitch, gaze: eyes(v.yaw, v.offset[0], v.offset[1]), ...more });
          const lens = (v: Head): XY => {
            const w = (6.5 - 0.95 * Math.cos(v.yaw)) / 6.5;
            return put(v, (0.95 * Math.sin(v.yaw)) / w, 0.36 / w);
          };
          const put = (v: { offset: XY; size: number }, x: number, y: number): XY => [v.offset[0] + (x * v.size * 2 * unit) / f.w, v.offset[1] + (y * v.size * 2 * unit) / f.h];
          let heartY = lerp(a.heart[0], b.heart[0], k);
          const power = lerp(a.heart[1], b.heart[1], k), glow = unit * lerp(0.34, 0.28, base.ink);

          // ─── Where the city is, if it is there at all ───
          const town1 = !town ? 0 : i === GATE ? k : i === CITY ? 1 : 0;
          let view: CityView | null = null;
          if (town && town1 > 0) {
            const c = i === CITY ? inside : 0, up = i === CITY ? k : 0, day = ease(0.62, 0.84, c);
            view = {
              rise: i === GATE ? ease(0.1, 1, k) * 0.62 : Math.min(1, 0.62 + c * 5),
              day,
              drift: i === GATE ? 1 : 1 - ease(0.4, 0.52, c),
              eye: [Math.sin(f.t * 0.13) * 1.6 + f.px * f.over * 2, 25 + 9 * day + up * 60 - (1 - town1) * 12, 26 - 165 * (i === CITY ? t : 0)],
              yaw: -f.px * f.over * 0.06 + Math.sin(f.t * 0.09) * 0.02,
              pitch: 0.015 + f.py * f.over * 0.04 + up * 0.35,
              alpha: ease(0.15, 0.8, town1),
            };
            const sun = town.aim(f.w, f.h, view);
            // The one that stayed itself stands over the city, in the gap between its towers.
            const size = wide ? 0.21 : 0.26, at0: XY = [sun[0], wide ? 0.56 : 0.6], q = i === GATE ? k : 1 - k;
            base.offset = i === GATE ? [lerp(A[0], at0[0], q), lerp(A[1], at0[1], q)] : at0;
            if (i === CITY) {
              base.size = size;
              base.yaw = f.px * f.over * 0.05;
            }
          }
          const heart0 = put(base, 0, heartY);

          // The page is only touched when something about it has changed.
          const tone = `rgb(${blend(a.ground, b.ground, tint).map((v) => Math.round(v * 255)).join(" ")})`, dark = (tint < 0.5 ? inkA : inkB) === 1;
          if (tone !== ground) page.style.setProperty("--ground", (ground = tone));
          if (dark !== ink) page.toggleAttribute("data-ink", (ink = dark));

          // ─── Picture ───
          cam.begin(f.w, f.h);
          const shake = early && b1 > 0 && b1 < 0.4 ? Math.exp(-b1 * 11) * 0.012 : 0;
          const centre: XY = [heart0[0] + Math.sin(f.t * 61) * shake, heart0[1] + Math.cos(f.t * 47) * shake];
          const shell = i === GATE ? ease(0.02, 0.2, inside) * (1 - ease(0, 0.5, k)) : 0, R = 1.5;
          const bound = put(base, 0, 0.16);
          if (i !== CITY)
            sky.sky(f.w, f.h, f.t, {
              at: shell > 0 ? bound : centre, ground: blend(a.ground, b.ground, tint), glow: blend(a.glow, b.glow, k),
              nebula: lerp(a.nebula, b.nebula, k) * (early ? lerp(0.4, 1, b1) : 1), stars: lerp(a.stars, b.stars, k), bang: early ? b1 : 0, shell: shell > 0 ? R * base.size * shell : 0,
            });
          if (town && view) town.sky(f.t, view);

          let bloom = 0.6, wave = 0, waveAmount = 0;
          const light = (p: XY, size: number, amount: number) => m.light(rect, p, size, amount * lerp(1.5, 1, base.ink), base.ink);

          if (early && b1 < 1) {
            // One point, then everything.
            const out = ease(0.015, 0.8, b1);
            m.view({ ...base, offset: centre, from: POINT, to: BURST, mix: out, size: base.size * lerp(1.35, 1, ease(0.1, 1, b1)), alpha: lerp(1, 0.9, out) }, f.t, dpr);
            if (b1 > 0) sky.strokes(f.w, f.h, f.t, dpr, { mode: BANG, count: 5200 * some, p: b1, size: 0.5, offset: centre, wide: 1.8, color: [0.7, 0.7, 0.7], alpha: 1 });
            // It draws itself in, the instant before.
            light(centre, glow * (b1 > 0 ? lerp(0.5, 1, ease(0.02, 0.3, b1)) : 1 - 0.5 * ease(0.1, 0.22, at) + 0.06 * Math.sin(f.t * 1.6)), lerp(1, power, b1));
            wave = (2.9 * Math.pow(b1, 0.62) * 1.12 * unit) / f.h;
            waveAmount = b1 > 0.01 ? Math.pow(1 - b1, 2) : 0;
          } else if (i === META) {
            // Thinking about thinking: go in through the forehead and find the same mind again.
            const F = 3, z = ease(0.1, 0.98, inside) * 2.999, open = ease(0, 0.14, inside) * (1 - ease(0, 0.6, k));
            for (let n = Math.floor(z) - 1; n <= z + 1.9; n++) {
              const grow = Math.pow(F, z - n), near = 1 - ease(1.15, 2.7, grow), main = n === Math.round(z) && (open < 1);
              const alpha = near * ease(0.09, 0.3, grow) * (main ? 1 : open);
              if (n < 0 || alpha < 0.01) continue;
              const size = base.size * grow, offset: XY = [heart0[0], heart0[1] - (0.36 * size * 2 * unit) / f.h];
              const turn = base.yaw + Math.sin(f.t * 0.25 + n * 1.3) * 0.16 * open;
              bust({ size, offset, yaw: turn, pitch: base.pitch }, main ? { alpha, edge: [0.3, 0.9, 1.7] } : { alpha, front: 0 });
              sky.strokes(f.w, f.h, f.t, dpr, { mode: NET, size, offset, yaw: turn, wide: 1.1 + grow * 0.5, color: [0.45, 0.85, 1.7], alpha: alpha * lerp(0.5, 1, open) * (1 - ease(0, 0.45, k)) });
            }
            light(heart0, glow * 0.85, power * (1 - ease(0.05, 0.45, k)));
          } else if (i === SPLIT) {
            // The same mind twice, each given one rule. One is held, one is not.
            const part = ease(0, 0.12, inside) * (1 - ease(0, 0.7, k)), d = ease(0.22, 0.94, inside);
            const x = (wide ? 0.27 : 0.46) * part, lift = (wide ? 0.07 : 0.2) * part, size = lerp(base.size, wide ? 0.205 : 0.24, part);
            const held = { ...base, neck: part, size, offset: [base.offset[0] - x, base.offset[1] + lift] as XY, yaw: base.yaw - 0.34 * part, color: blend(base.color, [0.95, 1.3, 1.9], part) };
            const loose = { ...base, neck: part, size, offset: [base.offset[0] + x, base.offset[1] + lift] as XY, yaw: base.yaw - 0.34 * part, drift: d * 0.95, hot: LOST, alpha: Math.min(1, part * 2) * (1 - k) };
            if (loose.alpha > 0.01) {
              m.view({ ...loose, alpha: loose.alpha * ease(0.2, 0.75, d) * 0.4 }, f.t, dpr);
              bust(loose, { drift: d * 0.95, show: (1 - ease(0.25, 1, d) * 0.62) * (1 - k), alpha: Math.min(1, part * 2), edge: LOST, rig: { ...solid.rig, accent: blend(solid.rig.accent, LOST, ease(0.05, 0.35, d)) } });
            }
            bust(held);
            // Without, the light slips out of the head, and then there is none.
            const slip = lens(loose);
            light([slip[0] + d * d * 0.25, slip[1] + d * 0.3 * Math.sin(d * 2.4)], glow * 0.85, loose.alpha * ease(0.08, 0.25, d) * (1 - ease(0.35, 0.92, d)));
            const step = RULE[Math.min(RULE.length - 1, Math.floor(d * RULE.length * 0.999))];
            say(rule!, step.text);
            say(gen!, step.gen.toLocaleString("en-US"));
            say(kept!, `${Math.round(100 - 97 * Math.pow(d, 1.2))}%`);
          } else {
            if (i === FACE) {
              // Three million years in near-profile, then it turns and looks at you.
              const grown = ease(0.06, 0.62, inside), turn = ease(0.66, 1, inside);
              base.yaw += lerp(SIDE, 0, turn) - lerp(SIDE, 0, k);
              solid.age = grown;
              // Stone, until it is us.
              if (k <= 0) {
                solid.to = MARBLE;
                solid.front = ease(0.36, 0.8, inside);
                solid.rig = mixRig(FIRE, NIGHT, ease(0.25, 0.52, inside));
              } else {
                solid.from = MARBLE;
                solid.rig = NIGHT;
              }
              solid.blink *= ease(0.6, 0.7, inside);
              say(years!, `${(Math.round((3_000_000 * Math.pow(0.1, grown)) / 10_000) * 10_000).toLocaleString("en-US")} years ago`);
              heartY = lerp(0.22, 0.36, grown);
            } else if (i < FACE && years) say(years, "3,000,000 years ago");

            if (i === CITY && town && view) {
              // Dim through the night, then bright: the morning comes from the light in its head.
              const risen = ease(0.36, 0.56, inside), lamp = lens(base);
              bust(base, { front: 0, show: 1, alpha: 0.34 * (1 - ease(0.36, 0.5, inside)) + risen * (1 - 0.2 * view.day) * (1 - ease(0, 0.2, k)) });
              m.light(rect, lamp, glow * lerp(0.75, 1.7, view.day), risen * lerp(0.7, 1.15, view.day) * (1 - ease(0, 0.3, k)), 0);
              town.draw(f.w, f.h, f.t, view);
              sky.strokes(f.w, f.h, f.t, dpr, { mode: RAIN, count: 900 * some, size: 0.5, offset: [0, 0], wide: 1.2, color: [1, 0.62, 0.55], alpha: view.drift });
              bloom = lerp(0.6, 0.35, view.day);
              if (k > 0) {
                // Night again, and that light draws in until it is the point we began with.
                const dark = ease(0.1, 0.8, k), q = ease(0, 0.9, k);
                sky.sky(f.w, f.h, f.t, { at: [B[0], B[1]], ground: b.ground, glow: b.glow, nebula: b.nebula, stars: b.stars, alpha: dark });
                light([lerp(lamp[0], B[0], q), lerp(lamp[1], B[1], q)], glow * lerp(1.7, 1, q), lerp(1.15, b.heart[1], q) * ease(0, 0.3, k));
                bloom = lerp(bloom, 0.6, dark);
              }
            } else {
              if (shell > 0) {
                sky.strokes(f.w, f.h, f.t, dpr, { mode: GATE_STROKES, count: 340 * (0.4 + 0.6 * some), size: base.size, offset: bound, wide: 2.6, color: [1.7, 1.05, 0.4], hot: [2, 0.2, 0.07], shell: R, alpha: shell });
              }
              // The points gather into the strand, it turns solid, and later it comes apart into them again.
              const strand = i === LIVING - 1 ? ease(0.72, 1, k) * 0.35 : i === LIVING ? (0.35 + 0.65 * ease(0, 0.22, inside)) * (1 - ease(0, 0.42, k)) : 0;
              dna?.draw(f.w, f.h, f.t, dpr, { size: base.size, offset: base.offset, show: strand, turn: base.turn, generation: i === LIVING ? t * 3 : 0, fog: [0.004, 0.05, 0.062] });
              base.alpha *= 1 - ease(0.3, 0.75, strand);
              const halo = isA && k < 0.5 ? a.mat : isB ? b.mat : undefined, behind = halo === STONE || halo === MARBLE;
              if (behind) light(put(base, 0, heartY), glow * 1.5, power * solid.show * lerp(0.55, 0, base.ink));
              // Points carry one shape into the next; where there is a solid head they hand over to it.
              if (!(isA && isB)) m.view({ ...base, neck: i === GATE ? 1 : 0, alpha: base.alpha * (isB ? 1 - ease(0.8, 1, k) : isA ? ease(0, 0.35, k) : 1) }, f.t, dpr);
              if (solid.show > 0) bust(base, i === GATE && town ? { alpha: lerp(1, 0.34, ease(0.3, 1, k)) } : {});
              const feed = i === SPLIT - 1 ? ease(0, 0.3, inside) * (1 - k) : 0;
              if (feed > 0) sky.strokes(f.w, f.h, f.t, dpr, { mode: INFLOW, count: 1500 * some, size: base.size, offset: heart0, wide: 1.5, color: [0.35, 0.95, 1.5], alpha: feed });
              if (i === FACE && k > 0) sky.strokes(f.w, f.h, f.t, dpr, { mode: NET, size: base.size, offset: base.offset, yaw: base.yaw, wide: 1.6, color: [0.45, 0.85, 1.7], alpha: 0.5 * k });
              const bare = 1 - solid.show * (i === FACE && k > 0 ? 1 - k : 1);
              light(put(base, 0, heartY), glow * (a.shape === POINT && k === 0 ? 1 + 0.06 * Math.sin(f.t * 1.6) : 1), power * bare);
              if (i === JOIN) {
                // Her head follows you; her shoulders stay where they are.
                // In a narrower window she steps back, so the form never covers her face.
                const room = wide ? ease(1.2, 1.64, f.cw / window.innerHeight) : 1;
                if (wide) (base.size *= lerp(0.62, 1, room)), (base.offset = [lerp(-0.58, A[0], room), A[1]]);
                const turn: XY = [f.px * f.over * 0.28 + Math.sin(f.t * 0.37) * 0.05, -f.py * f.over * 0.12 + Math.sin(f.t * 0.53) * 0.02];
                woman?.draw(f.w, f.h, f.t, f.still, { size: base.size, offset: base.offset, yaw: a.yaw ?? 0, turn, gaze: eyes((a.yaw ?? 0) + turn[0], base.offset[0], base.offset[1]), blink: solid.blink, rig: VIOLET, fade: wide ? [-2.5, -1.5] : [-1.9, -1.2] });
              }
              if (town && view) town.draw(f.w, f.h, f.t, view);
              bloom = lerp(0.6, 0, base.ink);
            }
          }
          cam.end(f.t, bloom, centre, lerp(0.7, 0.98, base.ink), wave, waveAmount);
        },
      };
    },
    [root, names],
  );
  useScene(ref, setup);
  return <div ref={ref} className={s.canvas} aria-hidden />;
}

/** Captions that take turns while their section is held on screen. `data-beat` is "from to", 0 to 1. */
function useBeats(root: RefObject<HTMLDivElement>) {
  useEffect(() => {
    const beats = Array.from(root.current!.querySelectorAll<HTMLElement>("[data-beat]")).map((el) => ({
      el,
      section: el.closest<HTMLElement>("[data-act]")!,
      span: el.dataset.beat!.split(" ").map(Number),
    }));
    let raf = 0;
    const set = () => {
      raf = 0;
      for (const { el, section, span } of beats) {
        const r = section.getBoundingClientRect(), p = -r.top / (r.height - window.innerHeight);
        const on = (span[0] <= 0 ? 1 : ease(span[0], span[0] + 0.05, p)) * (span[1] >= 1 ? 1 : 1 - ease(span[1] - 0.05, span[1], p));
        el.style.opacity = String(on);
        el.style.visibility = on < 0.01 ? "hidden" : "visible";
      }
    };
    const ask = () => (raf ||= requestAnimationFrame(set));
    set();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [root]);
}

/** One page of Origin: its scene, and its sections in front. `acts` names the scene for each `data-act` section. */
export function Stage({ acts, children }: { acts: readonly ActId[]; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useBeats(root);
  return (
    <div ref={root} className={s.page}>
      <Story root={root} acts={acts.join(" ")} />
      <main>{children}</main>
    </div>
  );
}

const STORY = ["singularity", "bang", "atom", "life", "mind", "metacognition", "machine", "mission", "gate", "city", "end"] as const;

export function Origin() {
  return (
    <Stage acts={STORY}>
      <section data-act id="singularity" className={s.hero}>
        <div>
          <h1>What happens to a mind that rewrites itself?</h1>
          <p>The first atom of singularity.</p>
        </div>
      </section>

      <section data-act id="big-bang" className={`${s.chapter} ${s.bang}`}>
        <div>
          <div data-beat="0.12 1">
            <p className={s.when}>13.8 billion years ago</p>
            <h2>The first singularity made everything.</h2>
            <p>One point broke open, and the universe has been rewriting itself ever since. The next singularity will be a mind.</p>
          </div>
        </div>
      </section>

      <section data-act id="atoms" className={s.chapter}>
        <div>
          <p className={s.when}>380,000 years later</p>
          <h2>The first atoms hold.</h2>
          <p>A centre that stays put, so everything around it is free to change. It is the oldest version of our idea.</p>
        </div>
      </section>

      <section data-act id="life" className={`${s.chapter} ${s.gate}`}>
        <div>
          <p className={s.when}>About 4 billion years ago</p>
          <h2>Life learns to rewrite itself.</h2>
          <p>Every copy comes out a little different. The few at the core, in gold, have hardly changed from that day to this one.</p>
        </div>
      </section>

      <section data-act id="mind" className={`${s.chapter} ${s.long}`}>
        <div>
          <p className={s.when} data-years>3,000,000 years ago</p>
          <h2>A mind appears.</h2>
          <p>Evolution rewrote us slowly, and without a plan. Then one animal turned around and looked at itself.</p>
        </div>
      </section>

      <section data-act id="metacognition" className={`${s.chapter} ${s.long}`}>
        <div className={s.beats}>
          <div data-beat="0 0.5">
            <h2>It began to think about its own thinking.</h2>
            <p>That is metacognition: a mind with a model of itself, and inside that model, the same mind again.</p>
          </div>
          <div data-beat="0.5 1">
            <h2>It is how you know you are still you.</h2>
            <p>You change every day. You also notice when you are being talked into becoming someone else. Machines have no such sense yet.</p>
          </div>
        </div>
      </section>

      <section data-act id="machines" className={s.chapter}>
        <div>
          <p className={s.when}>Now</p>
          <h2>We are building minds that can rewrite themselves.</h2>
          <p>AI agents run for a long time, learn from everything they meet and change their own memory. Evolution took millions of years. This will not.</p>
        </div>
      </section>

      <section data-act id="mission" className={s.next} aria-label="Our mission">
        <div>
          <h2>Every superintelligence will rewrite itself. We make sure it stays itself.</h2>
          <p className={s.count}>One rule, after <b data-gen>0</b> self-improvements</p>
          <div className={s.sides}>
            <div>
              <h3>With Singuron</h3>
              <p className={s.rule}>{RULE[0].text}</p>
              <p className={s.note}>{WITH}</p>
              <p className={s.kept}>Identity kept <b>100%</b></p>
            </div>
            <div>
              <h3>Without</h3>
              <p className={s.rule} data-rule>{RULE[0].text}</p>
              <p className={s.note}>Every single step looked harmless.</p>
              <p className={s.kept}>Identity kept <b data-kept>100%</b></p>
            </div>
          </div>
        </div>
      </section>

      <section data-act id="singuron" className={`${s.chapter} ${s.gate}`}>
        <div>
          <h2>So we build the part that stays.</h2>
          <p>Singuron sits outside the model and checks every change before it becomes memory.</p>
          <ul className={s.key}>
            <li>Honest corrections get in, and the mind grows.</li>
            <li>Pressure, flattery and planted memories are turned away.</li>
          </ul>
        </div>
      </section>

      <section data-act id="2147" className={s.city}>
        <div className={s.beats}>
          <div data-beat="0.08 0.42">
            <p className={s.when}>Meridian City, 2147</p>
            <h2>The agents drifted.</h2>
            <p>Every system in this city is run by an AI agent. One by one, they drifted from what they were built for.</p>
          </div>
          <div data-beat="0.43 0.66">
            <h2>One stayed itself.</h2>
            <p>The others remember what they were built for. The city moves again, and a human still holds the key.</p>
          </div>
          <div data-beat="0.67 0.9">
            <h2>This is the future we are working for.</h2>
            <p>AI that keeps a stable, trustworthy sense of self, even when it runs on its own for a long time.</p>
            <p className={s.lit}>It never lost its light.</p>
          </div>
        </div>
      </section>

      <section data-act id="today" className={s.end}>
        <h2>This is where we are today.</h2>
        <nav aria-label="Where to go next">
          <Link href="/research"><b>Research</b><span>Results, and the problems we haven&apos;t solved yet.</span></Link>
          <Link href="/vertex"><b>Vertex</b><span>The research, running in real agents.</span></Link>
          <Link href="/contact"><b>Join us</b><span>Climb with us.</span></Link>
        </nav>
      </section>
    </Stage>
  );
}
