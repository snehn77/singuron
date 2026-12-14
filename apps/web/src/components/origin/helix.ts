import { program } from "./gl";
import { NOISE } from "./cosmos";

/* Life, in Origin. One strand up close and its descendants behind it. The rungs
   keep being rewritten, differently in every copy; the gold ones never are.
   It shares the camera of the points, so they can gather into it and leave it. */

type RGB = [number, number, number];

/** Half length of the strand, and how many rungs lie either side of the middle. */
const LONG = 6, RUNGS = 38, GOLD = 2;

export const HELIX = `
const float HR = .50, HK = 3.1, HL = ${LONG.toFixed(1)}, HB = 2.45; // radius, twist, half length, angle between the two strands
vec3 strand(float s, float a) { return vec3(cos(s * HK + a) * HR, s, sin(s * HK + a) * HR); }
vec3 lean(vec3 p) {
  // Leaning over, with the upper end coming past the viewer.
  vec3 d = normalize(vec3(.40, .80, .46)), x = normalize(cross(d, vec3(0., 0., 1.))), z = cross(x, d);
  return x * p.x + d * p.y + z * p.z;
}`;

const VERT = `${HELIX}
layout(location=0) in vec3 aP; // along, around, and which piece
uniform float uT, uTurn, uKind, uSeed, uGen; uniform vec2 uScale, uOff; uniform vec3 uAt;
out vec3 vN, vP; out vec4 vCol; out float vS, vFlash; flat out float vGold;
float h(float a, float b) { return fract(sin(a * 127.1 + b * 311.7 + uSeed * 74.7) * 43758.5453); }
vec3 base(float k) { return k < 1. ? vec3(.02, .50, .40) : k < 2. ? vec3(.58, .86, .74) : k < 3. ? vec3(.03, .30, .52) : vec3(.86, .34, .30); }

void main() {
  vec3 p, n; vCol = vec4(.80, .86, .80, 0.); vGold = 0.; vFlash = 0.;
  float c = cos(aP.y), s = sin(aP.y);
  if (uKind < .5) {
    float y = aP.x * HL, a = aP.z * HB + uTurn, q = y * HK + a;
    vec3 o = vec3(cos(q), 0., sin(q)), t = normalize(vec3(-sin(q) * HR * HK, 1., cos(q) * HR * HK)), b = cross(t, o);
    // A ribbon, swelling slightly where each rung joins it.
    float swell = 1. + .16 * cos(y * 6.28318 * ${RUNGS.toFixed(1)} / HL), u = .042 * swell, v = .086 * swell;
    p = strand(y, a) + o * c * u + b * s * v; n = normalize(o * c / u + b * s / v); vS = y;
  } else {
    float i = float(gl_InstanceID) - ${RUNGS.toFixed(1)}, y = i * HL / ${RUNGS.toFixed(1)}, side = aP.z;
    vGold = step(abs(i), ${GOLD}.5);
    float clock = uT * .075 + uGen + h(i, 1.) * 5., e = floor(clock), f = fract(clock);
    float old = floor(h(i, e - 1.) * 4.), now = floor(h(i, e) * 4.), open = (1. - vGold) * smoothstep(0., .06, f) * smoothstep(.24, .12, f);
    // Its partner is always the one that fits.
    if (side > .5) { old = old < 2. ? 1. - old : 5. - old; now = now < 2. ? 1. - now : 5. - now; }
    vCol.rgb = mix(mix(base(old), base(now), smoothstep(.07, .13, f)), vec3(1.0, .56, .12), vGold);
    vFlash = open;
    vec3 A = strand(y, uTurn), B = strand(y, HB + uTurn), m = mix(A, B, .5), from = side < .5 ? A : B, d = normalize(m - from);
    float len = length(m - from) * (1. - .50 * open) - .012, l = aP.x, end = sqrt(max(0., 1. - pow(max(0., (l - .93) / .07), 2.)));
    vec3 up = vec3(0., 1., 0.), w = cross(d, up); float r = open * 2.6;
    vec3 U = up * cos(r) + w * sin(r), W = w * cos(r) - up * sin(r);
    float a = .026 * max(end, .02), b = .066 * max(end, .02) * mix(.72, 1., smoothstep(.05, .35, l));
    p = from + d * len * l + U * c * a + W * s * b; n = normalize(U * c / a + W * s / b + d * smoothstep(.93, 1., l) * 30.); vS = y;
  }
  p = lean(p) + uAt; vN = lean(n); vP = p;
  float W = (6.5 - p.z) / 6.5;
  gl_Position = vec4(p.xy * uScale + uOff * W, -p.z * .06 * W, W);
}`;

const FRAG = `${NOISE}
in vec3 vN, vP; in vec4 vCol; in float vS, vFlash; flat in float vGold; uniform float uShow, uT, uKind; uniform vec3 uFog, uAt; out vec4 o;
void main() {
  // It grows outward from the gold, and crumbles back to it.
  float grain = noise(vP * 9.) * .7 + noise(vP * 30.) * .3, reach = uShow * 1.35 - abs(vS) / ${LONG.toFixed(1)} - grain * .3;
  if (reach < 0.) discard;
  vec3 n = normalize(vN), v = normalize(vec3(0., 0., 6.5) - vP), key = normalize(vec3(-.62, .62, .50)), back = normalize(vec3(.75, -.1, -.55));
  n += (noise(vP * 46.) - .5) * .10; n = normalize(n);
  float d = clamp(dot(n, key) * .72 + .20, 0., 1.), f = pow(1. - clamp(dot(n, v), 0., 1.), 3.2);
  float sp = pow(clamp(dot(n, normalize(key + v)), 0., 1.), 70.);
  vec3 c = vCol.rgb;
  vec3 col = c * (d * d * vec3(1.15, 1.10, 1.0) + vec3(.012, .035, .042));
  col += c * vec3(.10, .62, .60) * pow(clamp(dot(n, back), 0., 1.), 1.6) * .95;
  col += f * vec3(.16, .62, .60) * .55 + sp * vec3(1.1, 1.05, .95) * .75;
  // The gold is a light of its own, and warms whatever is near it.
  col += vec3(1.0, .46, .09) * .34 * exp(-vS * vS * 3.2) * (1. - vGold) * (.35 + c);
  col = mix(col, vec3(1.25, .56, .09) * (.42 + .80 * d + .05 * sin(uT * 1.6)) + sp * .6, vGold);
  col += vFlash * vec3(1.2, 1.15, 1.0) * .6;
  col += smoothstep(.06, 0., reach) * vec3(1.6, .85, .25) * step(uShow, .999);
  // Deep water between here and there; and whatever comes too close falls into shadow.
  float far = clamp(1. - exp((vP.z + .25) * .40), 0., 1.) * step(vP.z, -.25);
  col = mix(col, uFog * (1. + 3. * vGold * vec3(1.6, .8, .3)), far * .97);
  col *= mix(1., .16, smoothstep(.9, 3.0, vP.z));
  o = vec4(col, 1.);
}`;

const DUST_VERT = `
uniform float uT, uPx, uA; uniform vec2 uScale, uOff; out float vA; out float vSoft;
float h(float n) { return fract(sin(n * 127.1 + float(gl_VertexID) * 311.7) * 43758.5453); }
void main() {
  vec3 p = vec3(h(1.) * 9. - 4.5, fract(h(2.) + uT * (.004 + .006 * h(5.))) * 6. - 3., h(3.) * 8.5 - 5.);
  p.x += .2 * sin(uT * .2 + h(4.) * 6.3);
  float w = (6.5 - p.z) / 6.5, blur = clamp(abs(p.z - .1) * .34, 0., 1.);
  gl_Position = vec4(p.xy * uScale + uOff * w, 0., w);
  gl_PointSize = uPx * mix(3., 34., blur * blur) / w; vSoft = blur;
  vA = uA * mix(.75, .045, sqrt(blur)) * (.4 + .6 * h(6.));
}`;
const DUST_FRAG = `
in float vA, vSoft; out vec4 o;
void main() { float d = length(gl_PointCoord - .5) * 2.; o = vec4(vec3(.50, .95, .85) * vA * smoothstep(1., mix(.1, .8, vSoft), d), 0.); }`;

export type HelixView = {
  size: number;
  offset: [number, number];
  /** 0 nothing yet, 1 the whole strand. */
  show: number;
  turn: number;
  /** Scrolling hurries the rewriting along by this many generations. */
  generation: number;
  fog: RGB;
};

/** Where each descendant hangs, and how far round it is turned. */
const COPIES = [[0, 0, 0, 0], [-1.9, 0.6, -4.8, 1.3], [2.3, -0.9, -4.6, 2.6], [-5.0, -0.2, -7.2, 4.1], [0.4, 1.2, -8.6, 5.2], [6.2, 0.4, -9.5, 0.6]];

export function helix(gl: WebGL2RenderingContext) {
  const body = program(gl, VERT, FRAG), dust = program(gl, DUST_VERT, DUST_FRAG), none = gl.createVertexArray();
  /** Two tubes, as a grid of (along, around, which). */
  const tubes = (from: number, steps: number, sides: number) => {
    const at: number[] = [], ix: number[] = [], row = sides + 1;
    for (const which of [0, 1]) {
      const start = at.length / 3;
      for (let i = 0; i <= steps; i++) for (let j = 0; j <= sides; j++) at.push(from + ((1 - from) * i) / steps, (j / sides) * Math.PI * 2, which);
      for (let i = 0; i < steps; i++)
        for (let j = 0; j < sides; j++) {
          const a = start + i * row + j;
          ix.push(a, a + row, a + 1, a + 1, a + row, a + row + 1);
        }
    }
    const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW);
    return { vao, vb, ib, n: ix.length };
  };
  const near = [tubes(-1, 560, 16), tubes(0, 14, 12)], far = [tubes(-1, 300, 7), tubes(0, 7, 6)];

  return {
    draw: (w: number, h: number, t: number, dpr: number, v: HelixView) => {
      if (v.show <= 0 || !body.ready() || !dust.ready()) return;
      const m = Math.min(w, h), { p, u } = body, scale = [(v.size * 2 * m) / w, (v.size * 2 * m) / h] as const;
      gl.viewport(0, 0, w, h);
      gl.useProgram(p);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(u("uScale"), ...scale);
      gl.uniform2f(u("uOff"), ...v.offset);
      gl.uniform1f(u("uT"), t);
      gl.uniform1f(u("uGen"), v.generation);
      gl.uniform3f(u("uFog"), ...v.fog);
      COPIES.forEach(([x, y, z, turn], i) => {
        gl.uniform3f(u("uAt"), x, y, z);
        gl.uniform1f(u("uSeed"), i);
        gl.uniform1f(u("uTurn"), v.turn + turn);
        gl.uniform1f(u("uShow"), Math.min(1, Math.max(0, v.show * 1.5 - (i ? 0.12 + i * 0.07 : 0))));
        for (const part of i ? far : near) {
          const rung = part === near[1] || part === far[1];
          gl.uniform1f(u("uKind"), rung ? 1 : 0);
          gl.bindVertexArray(part.vao);
          if (rung) gl.drawElementsInstanced(gl.TRIANGLES, part.n, gl.UNSIGNED_INT, 0, RUNGS * 2 + 1);
          else gl.drawElements(gl.TRIANGLES, part.n, gl.UNSIGNED_INT, 0);
        }
      });
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(dust.p);
      gl.bindVertexArray(none);
      gl.uniform2f(dust.u("uScale"), ...scale);
      gl.uniform2f(dust.u("uOff"), ...v.offset);
      gl.uniform1f(dust.u("uT"), t);
      gl.uniform1f(dust.u("uPx"), dpr);
      gl.uniform1f(dust.u("uA"), v.show);
      gl.drawArrays(gl.POINTS, 0, 260);
    },
    dispose: () => {
      for (const part of [...near, ...far]) {
        gl.deleteVertexArray(part.vao);
        gl.deleteBuffer(part.vb);
        gl.deleteBuffer(part.ib);
      }
      gl.deleteVertexArray(none);
    },
  };
}
