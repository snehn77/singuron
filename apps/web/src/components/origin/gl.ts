"use client";

import { useEffect, type RefObject } from "react";

/* Minimal WebGL2 runner shared by every scene. Handles sizing, pausing
   when off screen, reduced motion, pointer tracking, and lowering resolution
   on slower graphics cards. */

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

export type Scene = { draw: (f: Frame) => void; dispose?: () => void };

export function program(gl: WebGL2RenderingContext, vert: string, frag: string) {
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${src}`);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? "shader error");
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, make(gl.VERTEX_SHADER, vert));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? "link error");
  const cache = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(p, name));
    return cache.get(name)!;
  };
  return { p, u };
}

export function useScene(
  ref: RefObject<HTMLCanvasElement>,
  setup: (gl: WebGL2RenderingContext) => Scene,
  /** `startDpr` above 1 supersamples, for artwork whose edges are drawn in the shader. */
  opts: { maxDpr?: number; minDpr?: number; startDpr?: number; antialias?: boolean } = {},
) {
  const { maxDpr = 2, minDpr = 0.6, startDpr = 1, antialias = true } = opts;
  useEffect(() => {
    const cv = ref.current;
    const gl = cv?.getContext("webgl2", { alpha: true, antialias, premultipliedAlpha: true, powerPreference: "high-performance" });
    if (!cv || !gl) return; // no WebGL2: the page still reads fine without the artwork
    let scene: Scene;
    try {
      scene = setup(gl);
    } catch (e) {
      console.error(e);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let visible = false;
    let last = 0;
    let t = 0;
    let dpr = Math.min(maxDpr, Math.max(startDpr, window.devicePixelRatio || 1));
    let slow = 0;
    let frames = 0;
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, over: 0, tOver: 0 };

    const render = (now: number) => {
      const gap = last ? (now - last) / 1000 : 0.016;
      last = now;
      const dt = Math.min(0.05, gap);
      const still = reduce.matches;
      t = still ? 12 : t + dt;
      // Persistently slow: drop resolution a step rather than stutter.
      frames++;
      if (frames > 20 && !still) {
        slow = gap > 0.03 && gap < 0.5 ? slow + 1 : Math.max(0, slow - 2);
        if (slow > 24 && dpr > minDpr) {
          dpr = Math.max(minDpr, dpr * 0.8);
          slow = 0;
        }
      }
      const cw = cv.clientWidth, ch = cv.clientHeight;
      const w = Math.max(1, Math.round(cw * dpr)), h = Math.max(1, Math.round(ch * dpr));
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      const k = still ? 1 : 1 - Math.exp(-dt * 5);
      ptr.x += (ptr.tx - ptr.x) * k;
      ptr.y += (ptr.ty - ptr.y) * k;
      ptr.over += (ptr.tOver - ptr.over) * k;
      gl.viewport(0, 0, w, h);
      scene.draw({ t, dt, w, h, cw, ch, px: ptr.x, py: ptr.y, over: ptr.over, still });
      if (visible) raf = requestAnimationFrame(render);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      last = 0;
      frames = 0;
      if (visible) raf = requestAnimationFrame(render);
    });
    io.observe(cv);
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      ptr.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptr.ty = 1 - ((e.clientY - r.top) / r.height) * 2;
      ptr.tOver = Math.abs(ptr.tx) <= 1 && Math.abs(ptr.ty) <= 1 ? 1 : 0;
    };
    const leave = () => (ptr.tOver = 0);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      scene.dispose?.();
    };
  }, [ref, setup, maxDpr, minDpr, startDpr, antialias]);
}

/** Column-major 3x3 rotation: yaw about Y, then pitch about X. */
export function rotation(yaw: number, pitch: number) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
  return new Float32Array([cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
}
