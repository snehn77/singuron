import { LONG, traffic, vehicle } from "./cars";
import { BOX_FRAG, BOX_VERT, CAR_FRAG, CAR_VERT, GROUND_FRAG, GROUND_VERT, LAMP_FRAG, LAMP_VERT, TRAIL_FRAG, TRAIL_VERT, VOID_FRAG, VOID_VERT } from "./cityShaders";
import { program, quality } from "./gl";
import { buildings, chamfered, signs } from "./towers";

/* Meridian City, 2147. One avenue seen from the air lanes. `drift` is how far its
   agents have gone: lights fail and traffic loses its lanes. `day` is the sunrise
   that comes with the one that stayed itself. */

type M4 = number[];
const mul = (a: M4, b: M4) => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((s, k) => s + a[k * 4 + (i % 4)] * b[(i >> 2) * 4 + k], 0));

/** Those nearest the viewer go first, so what they hide is never worked out. */
const nearestFirst = (d: Float32Array) => {
  const each = Array.from({ length: d.length / 8 }, (_, i) => d.subarray(i * 8, i * 8 + 8)), far = (a: Float32Array) => Math.abs(a[0]) * 0.6 - a[2];
  each.sort((a, b) => far(a) - far(b));
  const out = new Float32Array(d.length);
  each.forEach((a, i) => out.set(a, i * 8));
  return out;
};

export type CityView = { rise: number; day: number; drift: number; eye: [number, number, number]; yaw: number; pitch: number; alpha: number };

export function city(gl: WebGL2RenderingContext) {
  const small = window.innerWidth < 760;
  const P = { sky: program(gl, VOID_VERT, VOID_FRAG), box: program(gl, BOX_VERT, BOX_FRAG), ground: program(gl, GROUND_VERT, GROUND_FRAG), car: program(gl, CAR_VERT, CAR_FRAG), lamp: program(gl, LAMP_VERT, LAMP_FRAG), trail: program(gl, TRAIL_VERT, TRAIL_FRAG) };
  const gone: (() => void)[] = [];
  const buffer = (d: Float32Array, use: number = gl.STATIC_DRAW) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, d, use);
    gone.push(() => gl.deleteBuffer(b));
    return b;
  };
  const array = (parts: [WebGLBuffer | null, number, [number, number][], number][]) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    for (const [b, stride, attrs, each] of parts) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      let off = 0;
      for (const [i, n] of attrs) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4);
        gl.vertexAttribDivisor(i, each);
        off += n;
      }
    }
    gone.push(() => gl.deleteVertexArray(v));
    return v;
  };
  const block = chamfered(), towers = nearestFirst(buildings(small)), cars = traffic(small), fleet = new Float32Array(cars.length * 8);
  const ready = () => Object.values(P).every((x) => x.ready());
  const blockB = buffer(block), towerB = buffer(towers), carB = buffer(fleet, gl.DYNAMIC_DRAW);
  const boxes = array([[blockB, 8, [[0, 3], [1, 3], [4, 2]], 0], [towerB, 8, [[2, 4], [3, 4]], 1]]);
  const lamps = array([[carB, 8, [[2, 4], [3, 4]], 1]]);
  // Each kind three times: finely made for those close by, then plainer, then plainest.
  const groups = Array.from({ length: 9 }, (_, i) => {
    const mesh = i < 3 ? vehicle(i, small ? 14 : 22, small ? 1.5 : 2.5) : i < 6 ? vehicle(i - 3, 9, 1) : vehicle(i - 6, 6, 0.6, true);
    return { vao: array([[buffer(mesh), 7, [[0, 4], [1, 3]], 0], [carB, 8, [[2, 4], [3, 4]], 1]]), verts: mesh.length / 7, from: 0, n: 0 };
  });
  const none = array([]), letters = signs(gl);
  // The street's reflection, at half size.
  const echo = { fb: gl.createFramebuffer(), tex: gl.createTexture(), depth: gl.createRenderbuffer(), w: 0, h: 0 }, hdr = gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float");
  gone.push(() => gl.deleteTexture(letters), () => gl.deleteFramebuffer(echo.fb), () => gl.deleteTexture(echo.tex), () => gl.deleteRenderbuffer(echo.depth));

  const sun = [0, 0.075, -1].map((v) => v / Math.hypot(0.075, 1)) as [number, number, number];
  let M: M4 = [], look: M4 = [], tan: [number, number] = [1, 1], before = -1, flying = 0;

  /** Moves the traffic on, and sorts it into near and far. */
  const drive = (t: number, v: CityView) => {
    const dt = before < 0 ? 0 : Math.min(0.1, Math.max(0, t - before)), sorted: number[][][] = groups.map(() => []), fine = (small ? 30 : 48) * Math.sqrt(quality().points), reach = Math.hypot(tan[0], 0.3);
    before = t;
    const wrap = (q: number) => ((q % LONG) + LONG) % LONG;
    for (const c of cars) {
      c[2] += c[3] * dt * (1 + (c[5] - 0.65) * v.drift);
      const z = c[4] ? wrap(c[2]) - LONG / 2 : v.eye[2] + 24 - wrap(v.eye[2] + 24 - c[2]);
      const away = c[4] ? Math.hypot(z - v.eye[0], c[6] - v.eye[2]) : Math.abs(z - v.eye[2]);
      // Behind the viewer, or well off to one side: not worth drawing.
      const x = c[4] ? z : c[0], ahead = v.eye[2] - (c[4] ? c[6] : z);
      if (ahead < -8 || Math.abs(x - v.eye[0]) > ahead * reach + 16) continue;
      sorted[c[7] + (away < fine ? 0 : away < fine * 2.6 ? 3 : 6)].push([c[0], c[1], z, Math.sign(c[3]), c[4], c[5], c[6], c[7]]);
    }
    let at = 0;
    flying = sorted.reduce((s, l) => s + l.length, 0);
    sorted.forEach((list, i) => {
      groups[i].from = at;
      groups[i].n = list.length;
      for (const c of list) fleet.set(c, at++ * 8);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, carB);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, fleet, 0, flying * 8);
  };
  const resize = (w: number, h: number) => {
    if (echo.w === w && echo.h === h) return;
    echo.w = w;
    echo.h = h;
    gl.bindTexture(gl.TEXTURE_2D, echo.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR);
    for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, echo.depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, echo.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, echo.tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, echo.depth);
  };

  return {
    /** Sets the camera. Returns where the sun is on screen, in clip space. */
    aim: (w: number, h: number, v: CityView): [number, number] => {
      const ty = w > h ? 0.62 : 0.78, tx = (ty * w) / h, n = 0.6, f = 900;
      const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
      // Columns are the camera's right, up and back in the world.
      look = [cy, 0, -sy, sy * sp, cp, cy * sp, sy * cp, -sp, cy * cp];
      tan = [tx, ty];
      const [ex, ey, ez] = v.eye, r = look;
      const view = [r[0], r[3], r[6], 0, r[1], r[4], r[7], 0, r[2], r[5], r[8], 0, -(r[0] * ex + r[1] * ey + r[2] * ez), -(r[3] * ex + r[4] * ey + r[5] * ez), -(r[6] * ex + r[7] * ey + r[8] * ez), 1];
      M = mul([1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, 0, 0, -(f + n) / (f - n), -1, 0, 0, (-2 * f * n) / (f - n), 0], view);
      const d = [0, 3, 6].map((i) => r[i] * sun[0] + r[i + 1] * sun[1] + r[i + 2] * sun[2]);
      return [d[0] / -d[2] / tx, d[1] / -d[2] / ty];
    },
    sky: (t: number, v: CityView) => {
      if (v.alpha <= 0 || !P.sky.ready()) return;
      gl.useProgram(P.sky.p);
      gl.bindVertexArray(none);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix3fv(P.sky.u("uLook"), false, look);
      gl.uniform2f(P.sky.u("uTan"), ...tan);
      gl.uniform1f(P.sky.u("uA"), v.alpha);
      gl.uniform3f(P.sky.u("uSun"), ...sun);
      gl.uniform1f(P.sky.u("uDay"), v.day);
      gl.uniform1f(P.sky.u("uDrift"), v.drift);
      gl.uniform1f(P.sky.u("uT"), t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    draw: (w: number, h: number, t: number, v: CityView) => {
      if (!ready()) return;
      drive(t, v);
      const target = gl.getParameter(gl.FRAMEBUFFER_BINDING);
      const use = (p: (typeof P)["box"], vao: WebGLVertexArrayObject | null, under = false) => {
        gl.useProgram(p.p);
        gl.bindVertexArray(vao);
        // For the reflection, the same city with its heights turned over.
        gl.uniformMatrix4fv(p.u("uM"), false, under ? M.map((m, i) => (i > 3 && i < 8 ? -m : m)) : M);
        gl.uniform3f(p.u("uEye"), v.eye[0], under ? -v.eye[1] : v.eye[1], v.eye[2]);
        gl.uniform1i(p.u("uMirror"), under ? 1 : 0);
        gl.uniform3f(p.u("uSun"), ...sun);
        gl.uniform1f(p.u("uDay"), v.day);
        gl.uniform1f(p.u("uDrift"), v.drift);
        gl.uniform1f(p.u("uT"), t);
        gl.uniform1f(p.u("uRise"), v.rise);
      };
      const solids = (under: boolean) => {
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        use(P.box, boxes, under);
        gl.bindTexture(gl.TEXTURE_2D, letters);
        gl.uniform1i(P.box.u("uSigns"), 0);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, block.length / 8, towers.length / 8);
        groups.forEach((g, i) => {
          if (!g.n) return;
          const shape = under ? groups[(i % 3) + (i < 3 ? 3 : 6)] : g;
          use(P.car, shape.vao, under);
          gl.bindBuffer(gl.ARRAY_BUFFER, carB);
          for (const k of [0, 1]) gl.vertexAttribPointer(2 + k, 4, gl.FLOAT, false, 32, g.from * 32 + k * 16);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, shape.verts, g.n);
        });
      };
      const lights = (under: boolean, px: number) => {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.depthMask(false);
        if (!under) {
          use(P.trail, lamps);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, flying);
        }
        use(P.lamp, lamps, under);
        gl.uniform1f(P.lamp.u("uPx"), px);
        gl.drawArraysInstanced(gl.POINTS, 0, 2, flying);
        gl.depthMask(true);
      };
      gl.activeTexture(gl.TEXTURE0);
      gl.depthMask(true);
      const less = quality().samples < 4 ? 3 : 2;
      resize(Math.max(1, Math.round(w / less)), Math.max(1, Math.round(h / less)));
      const mirrored = Math.min(1, Math.max(0, (v.rise - 0.6) / 0.4));
      if (mirrored > 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, echo.fb);
        gl.viewport(0, 0, echo.w, echo.h);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        solids(true);
        lights(true, echo.h);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, w, h);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      solids(false);
      use(P.ground, none);
      gl.bindTexture(gl.TEXTURE_2D, echo.tex);
      gl.uniform1i(P.ground.u("uEcho"), 0);
      gl.uniform1f(P.ground.u("uMirrored"), mirrored);
      gl.uniform2f(P.ground.u("uRes"), w, h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      lights(false, h);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.disable(gl.DEPTH_TEST);
    },
    dispose: () => {
      gone.forEach((f) => f());
    },
  };
}
