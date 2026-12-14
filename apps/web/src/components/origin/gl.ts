"use client";

import { useEffect, type RefObject } from "react";

/* Minimal WebGL2 runner shared by every scene. One canvas and one graphics
   context live as long as the visit, so moving between pages never compiles or
   uploads anything twice. Handles sizing, pausing when off screen, reduced
   motion, pointer tracking, and easing the load on slower graphics cards. */

export type Frame = {
  /** Seconds since start (frozen when the visitor prefers reduced motion). */
  t: number;
  dt: number;
  /** Drawing buffer size in pixels. */
  w: number;
  h: number;
  /** CSS size. */
  cw: number;
  ch: number;
  /** Smoothed pointer, -1..1 across the canvas, y up. */
  px: number;
  py: number;
  /** 0..1, whether the pointer is over the page area of the canvas. */
  over: number;
  still: boolean;
};

/** `ready` holds the first picture back until what it needs has been compiled. */
export type Scene = { draw: (f: Frame) => void; ready?: () => boolean; dispose?: () => void };

/** How much this graphics card is asked to do, best first. `points` and `detail` are shares of the full number. */
const LEVELS = [
  { dpr: 1.5, samples: 4, points: 1, shade: 1 },
  { dpr: 1.2, samples: 4, points: 0.6, shade: 0.75 },
  { dpr: 1, samples: 2, points: 0.4, shade: 0.5 },
  { dpr: 0.8, samples: 2, points: 0.3, shade: 0.5 },
  { dpr: 0.62, samples: 0, points: 0.22, shade: 0.5 },
];
let level = -1;
export const quality = () => LEVELS[Math.max(0, level)];

type Program = { p: WebGLProgram; u: (name: string) => WebGLUniformLocation | null; ready: () => boolean };
const programs = new WeakMap<WebGL2RenderingContext, Map<string, Program>>();

/** Compiles in the background: nothing here waits, and `ready` says when it may be used. Each program is made once and kept. */
export function program(gl: WebGL2RenderingContext, vert: string, frag: string): Program {
  if (!programs.has(gl)) programs.set(gl, new Map());
  const made = programs.get(gl)!, key = `${vert}\n//\n${frag}`;
  if (made.has(key)) return made.get(key)!;
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${src}`);
    gl.compileShader(s);
    return s;
  };
  const p = gl.createProgram()!, parts = [make(gl.VERTEX_SHADER, vert), make(gl.FRAGMENT_SHADER, frag)];
  parts.forEach((s) => gl.attachShader(p, s));
  gl.linkProgram(p);
  const side = gl.getExtension("KHR_parallel_shader_compile");
  let state: "wait" | "ok" | "bad" = "wait";
  const ready = () => {
    if (state !== "wait") return state === "ok";
    if (gl.isContextLost() || (side && !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR))) return false;
    state = gl.getProgramParameter(p, gl.LINK_STATUS) ? "ok" : "bad";
    if (state === "bad") console.error(gl.getProgramInfoLog(p) || parts.map((s) => gl.getShaderInfoLog(s)).join("\n"));
    parts.forEach((s) => gl.deleteShader(s));
    return state === "ok";
  };
  const cache = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(p, name));
    return cache.get(name)!;
  };
  const out = { p, u, ready };
  made.set(key, out);
  return out;
}

let shared: { cv: HTMLCanvasElement; gl: WebGL2RenderingContext } | null = null;
function surface() {
  if (shared && !shared.gl.isContextLost()) return shared;
  const cv = document.createElement("canvas");
  const gl = cv.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  if (level < 0) {
    // A first guess; the frame rate corrects it.
    const info = gl.getExtension("WEBGL_debug_renderer_info"), name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    level = /swiftshader|basic render|llvmpipe/i.test(name) ? 4 : /intel(?!.*arc)|mali|adreno|powervr|radeon\(tm\) graphics/i.test(name) ? 1 : 0;
  }
  return (shared = { cv, gl });
}

/** Puts the scene's canvas inside `ref`, and marks it `data-lit` once there is something to see. */
export function useScene(ref: RefObject<HTMLElement>, setup: (gl: WebGL2RenderingContext) => Scene) {
  useEffect(() => {
    const box = ref.current, on = box && surface();
    if (!box || !on) return; // no WebGL2: the page still reads fine without the artwork
    const { cv, gl } = on;
    box.append(cv);
    let scene: Scene | null = null;
    const build = () => {
      try {
        scene = setup(gl);
      } catch (e) {
        scene = null;
        console.error(e);
      }
    };
    build();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, visible = false, last = 0, t = 0, lit = false;
    let spent = 0, counted = -30;
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, over: 0, tOver: 0 };

    const render = (now: number) => {
      if (visible) raf = requestAnimationFrame(render);
      // `isConnected`: the page may already be gone when the last frame comes round.
      if (!scene || !box.isConnected || gl.isContextLost() || (!lit && scene.ready && !scene.ready())) return;
      const gap = last ? (now - last) / 1000 : 0.016;
      last = now;
      // Real time, so a slow frame never turns into slow motion; only a long absence is skipped.
      const dt = gap > 0.5 ? 0.016 : gap, still = reduce.matches;
      t = still ? 12 : t + dt;
      // Averaged over a short run of frames: below about 48 a second, ask for less.
      if (!still && gap < 0.5 && ++counted > 0) {
        spent += Math.min(gap, 0.06); // one hitch says nothing about the card
        if (counted >= 16) {
          const mean = spent / counted;
          if (mean > 0.0208 && level < LEVELS.length - 1) {
            level = Math.min(LEVELS.length - 1, level + (mean > 0.045 ? 2 : 1));
            counted = -10;
          } else counted = 0;
          spent = 0;
        }
      }
      const cw = box.clientWidth, ch = box.clientHeight, dpr = Math.min(quality().dpr, Math.max(1, window.devicePixelRatio || 1));
      const w = Math.max(1, Math.round(cw * dpr)), h = Math.max(1, Math.round(ch * dpr));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      const k = still ? 1 : 1 - Math.exp(-dt * 8);
      ptr.x += (ptr.tx - ptr.x) * k;
      ptr.y += (ptr.ty - ptr.y) * k;
      ptr.over += (ptr.tOver - ptr.over) * k;
      gl.viewport(0, 0, w, h);
      scene.draw({ t, dt, w, h, cw, ch, px: ptr.x, py: ptr.y, over: ptr.over, still });
      if (!lit) {
        lit = true;
        box.dataset.lit = "";
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      last = 0;
      spent = 0;
      counted = -30;
      if (visible) raf = requestAnimationFrame(render);
    });
    io.observe(box);
    const move = (e: PointerEvent) => {
      ptr.tx = (e.clientX / box.clientWidth) * 2 - 1;
      ptr.ty = 1 - (e.clientY / box.clientHeight) * 2;
      ptr.tOver = Math.abs(ptr.tx) <= 1 && Math.abs(ptr.ty) <= 1 ? 1 : 0;
    };
    const leave = () => (ptr.tOver = 0);
    // Phones take the graphics card away from pages in the background. Start again when it comes back.
    const lost = (e: Event) => e.preventDefault();
    const back = () => {
      programs.delete(gl);
      build();
    };
    cv.addEventListener("webglcontextlost", lost);
    cv.addEventListener("webglcontextrestored", back);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      cv.removeEventListener("webglcontextlost", lost);
      cv.removeEventListener("webglcontextrestored", back);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      scene?.dispose?.();
      delete box.dataset.lit;
      cv.remove();
    };
  }, [ref, setup]);
}
