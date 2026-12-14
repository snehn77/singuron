import { program } from "./gl";
import { work } from "./workshop";

/* Everything around the points in Origin: the sky behind each chapter, the Big
   Bang itself, and every stroke of light (debris, thoughts, incoming memories, rain). */

type RGB = [number, number, number];

export const NOISE = `
float h31(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.);
  return mix(mix(mix(h31(i), h31(i + e.yxx), f.x), mix(h31(i + e.xyx), h31(i + e.yyx), f.x), f.y),
             mix(mix(h31(i + e.xxy), h31(i + e.yxy), f.x), mix(h31(i + e.xyy), h31(i + e.yyy), f.x), f.y), f.z);
}
float fbm(vec3 p) { float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`;

const SKY_VERT = `void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

/** Cloud and fire have no fine edges, so they are worked out small and enlarged. Alpha says how far they hide the stars. */
const SOFT = `${NOISE}
uniform vec2 uRes, uAt; uniform vec3 uGround, uGlow; uniform float uT, uNeb, uStars, uBang, uShell, uA; out vec4 o;
uniform float uStep;
void main() {
  float m = min(uRes.x, uRes.y);
  vec2 q = (gl_FragCoord.xy * uStep - .5 * uRes) / m, c = uAt * .5 * uRes / m, d = q - c;
  float r = length(d) + 1e-4;
  vec3 col = uGround; float dim = 1.;
  if (uNeb > 0.) {
    vec3 p = vec3(q * 1.7, uT * .025);
    float w = fbm(p), f = fbm(p * 1.3 + w * 2.4 + 3.);
    col *= 1. - uNeb * .5 * smoothstep(.2, 1.1, length(q));
    col += uNeb * uGlow * (pow(f, 3.2) * 1.9 + .20 * exp(-r * 2.6));
  }
  if (uBang > 0. && uBang < 1.) {
    float b = uBang, R = 2.9 * pow(b, .62), heat = pow(1. - b, 1.5);
    vec2 n = d / r;
    // Matter streaming outward: the radial axis is logarithmic, so structure stretches as it expands.
    vec3 p = vec3(n * 1.9, log(r + .015) * 1.15 - b * 4.6);
    float w = fbm(p * 1.4 + uT * .05);
    float f = fbm(p * 2.6 + vec3(w * 2.6, w * 1.7, 0.));
    float vein = 1. - abs(2. * fbm(p * 3.7 + w * 3.4) - 1.);
    float body = smoothstep(R * 1.02, R * .30, r + (w - .5) * R * .95);
    float t = body * heat * (.22 + 2.1 * f * f + 1.5 * pow(vein, 7.)) * (.8 + .5 / (r * 5. + .5));
    t *= .62; t = t / (1. + t * .35);
    vec3 fire = vec3(1.35, .22, .03) * t + vec3(1.2, .62, .16) * t * t + vec3(.32, .42, .50) * t * t * t;
    // As it cools the last of the glow turns violet.
    fire += body * pow(f, 2.4) * vec3(.62, .12, .78) * 2.2 * smoothstep(.12, .55, b) * (1. - smoothstep(.6, 1., b));
    float rays = pow(noise(vec3(n * 7., 1.)), 5.) * 9. * exp(-r * 1.6) * smoothstep(.2, .02, b);
    float flash = exp(-pow((b - .012) / .016, 2.));
    dim = mix(1., .25, body * heat); col = col * dim + fire + rays * vec3(.9, .6, .35) + flash * vec3(2.4, 2.0, 1.5) * exp(-r * 1.6);
  }
  o = vec4(col, dim);
}`;

const SKY = `${NOISE}
uniform vec2 uRes, uAt; uniform vec3 uGround, uGlow; uniform float uT, uNeb, uStars, uBang, uShell, uA; out vec4 o;
uniform sampler2D uSoft; uniform vec2 uPart, uEdge;

float stars(vec2 q, float k) {
  vec2 g = q * k, i = floor(g), f = fract(g) - .5; float h = h31(vec3(i, k));
  vec2 j = vec2(fract(h * 91.7), fract(h * 37.3)) * .7 - .35;
  return step(.93, h) * smoothstep(.09, .0, length(f - j)) * (.6 + .4 * sin(uT * (1. + h * 3.) + h * 90.)) * fract(h * 713.);
}

void main() {
  float m = min(uRes.x, uRes.y);
  vec2 q = (gl_FragCoord.xy - .5 * uRes) / m, c = uAt * .5 * uRes / m, d = q - c;
  float r = length(d) + 1e-4;
  vec4 soft = texture(uSoft, min(gl_FragCoord.xy / uRes * uPart, uEdge)); vec3 col = soft.rgb;
  if (uStars > 0.) col += soft.a * uStars * (stars(q + uT * .0012, 26.) * 1.3 + stars(q + uT * .0007, 60.) * .7) * vec3(1., .95, .88);

  if (uShell > 0.) {
    // The layer itself: thin, faint, and lit up where something is being turned away.
    vec2 n = d / r; float R = uShell * (1. + .006 * sin(atan(n.y, n.x) * 9. + uT));
    float hit = pow(noise(vec3(n * 3.2, uT * .9)), 4.) * 5.;
    col += exp(-abs(r - R) * 150.) * vec3(1., .72, .32) * (.55 + hit) + exp(-abs(r - R) * 16.) * vec3(.9, .5, .16) * (.10 + .12 * hit);
    col += step(r, R) * vec3(.10, .055, .018) * smoothstep(0., R, r);
  }

  if (uBang > 0. && uBang < 1.) col += exp(-pow((r - 2.9 * pow(uBang, .62) * 1.12) / (.012 + .05 * uBang), 2.)) * vec3(2.4, 1.6, 1.1) * pow(1. - uBang, 1.5) * .8;
  o = vec4(col, 1.) * uA;
}`;

export const BANG = 0, INFLOW = 1, GATE = 2, RAIN = 3, NET = 4;
export type StrokeMode = 0 | 1 | 2 | 3 | 4;

const STROKE_VERT = `
layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in float aS;
uniform highp int uMode; uniform float uT, uP, uWide, uShell; uniform vec2 uRes, uScale, uOff; uniform mat3 uR; uniform vec3 uCol, uHot;
out vec4 vCol; out vec2 vUv; out float vS;
float h(float n) { return fract(sin(n * 127.1 + float(gl_InstanceID) * 311.7) * 43758.5453); }
vec3 ball() { float z = h(1.) * 2. - 1., a = h(2.) * 6.28318, q = sqrt(1. - z * z); return vec3(q * cos(a), q * sin(a), z); }

vec3 memory(vec3 u, float s, float bad) {
  // Each arrives from far out. At the layer it is either let in, or turned away.
  vec3 side = normalize(cross(u, vec3(.3, .9, .2)));
  float far = 4.6, R = uShell, k = .62;
  if (bad < .5) return u * mix(far, 0., s) + side * .5 * sin(s * 3.14159) * (h(5.) - .5);
  if (s < k) return u * mix(far, R, s / k);
  float o = (s - k) / (1. - k);
  return normalize(u + side * o * 1.5 * (h(6.) < .5 ? -1. : 1.)) * (R + o * o * 1.6 + .02);
}

void main() {
  vec3 a, b; vec4 c = vec4(uCol, 1.); float wide = uWide, C = 6.5;
  if (uMode == ${BANG}) {
    vec3 u = ball(); float v = .25 + 2.6 * h(3.) * h(3.), e = pow(uP, .62), l = .10 + .22 * h(4.);
    a = u * v * e * 4.2; b = u * v * max(0., e - l * .35) * 4.2;
    c = vec4(mix(vec3(1.7, 1.2, .7), vec3(1.2, .32, .09), clamp(uP * 2.2 + h(7.) * .4 - .2, 0., 1.)), pow(1. - uP, 1.6) * smoothstep(0., .03, uP));
    wide *= .6 + 1.4 * h(8.);
  } else if (uMode == ${INFLOW}) {
    vec3 u = ball(); float s = fract(h(3.) + uT * (.05 + .07 * h(4.))), r = mix(5., .35, s);
    u.xy = mat2(cos(s * 2.), sin(s * 2.), -sin(s * 2.), cos(s * 2.)) * u.xy;
    a = u * r; b = u * (r + .10 + .3 * (1. - s));
    c.a = smoothstep(0., .25, s) * smoothstep(1., .86, s) * (.3 + .7 * h(5.));
  } else if (uMode == ${GATE}) {
    vec3 u = ball(); u.z *= .35; u = normalize(u);
    float bad = step(.5, h(9.)), s = fract(h(3.) + uT * (.045 + .035 * h(4.)));
    a = memory(u, s, bad); b = memory(u, max(0., s - .035), bad);
    c = vec4(bad > .5 ? uHot : uCol, smoothstep(0., .12, s) * smoothstep(1., .82, s));
    if (bad > .5) c.rgb *= 1. + 2.5 * exp(-pow((s - .62) / .03, 2.));
  } else if (uMode == ${RAIN}) {
    float z = -1. - 9. * h(3.), y = 1. - 2. * fract(h(2.) + uT * (1.1 + .5 * h(4.)));
    a = vec3((h(1.) * 2. - 1.) * 3.4, y * 3.6, z); b = a + vec3(.02, .16, 0.);
    c.a = .16 * h(5.);
  } else {
    a = uR * aA; b = uR * aB; c.a = 1.;
  }
  vS = aS;
  float wa = (C - a.z) / C, wb = (C - b.z) / C;
  if (min(wa, wb) < .06) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vec2 pa = a.xy * uScale / wa + uOff, pb = b.xy * uScale / wb + uOff;
  vec2 dir = (pa - pb) * uRes; float len = length(dir); dir = len > .01 ? dir / len : vec2(1., 0.);
  vec2 k = vec2(gl_VertexID & 1, (gl_VertexID >> 1) & 1), n = vec2(-dir.y, dir.x);
  float w = mix(wb, wa, k.x), px = max(1.2, wide / w);
  vec2 p = mix(pb, pa, k.x) + (n * (k.y - .5) + dir * (k.x - .5) * .6) * px * 2. / uRes;
  gl_Position = vec4(p, 0., 1.);
  vUv = k; vCol = vec4(c.rgb, c.a * min(1., wide / w / 1.2));
}`;

const STROKE_FRAG = `
in vec4 vCol; in vec2 vUv; in float vS; uniform highp int uMode; uniform float uT, uAlpha; out vec4 o;
void main() {
  float a = vCol.a * smoothstep(1., .2, abs(vUv.y * 2. - 1.));
  if (uMode == ${NET}) {
    // A thought: a pulse that runs the length of the link, then rests.
    float p = fract(uT * (.16 + .2 * fract(vS * 7.)) + vS * 13.) * 3.;
    a *= .24 + 2.4 * exp(-pow((vUv.x - p) / .16, 2.));
  } else a *= uMode == ${RAIN} ? 1. : vUv.x * vUv.x;
  o = vec4(vCol.rgb * a * uAlpha, 0.);
}`;

export type StrokeView = {
  mode: StrokeMode;
  count?: number;
  /** Progress of the burst. */
  p?: number;
  size: number;
  offset: [number, number];
  yaw?: number;
  pitch?: number;
  wide: number;
  color: RGB;
  hot?: RGB;
  alpha: number;
  shell?: number;
};

export type SkyView = { at: [number, number]; ground: RGB; glow: RGB; nebula: number; stars: number; bang?: number; shell?: number; alpha?: number };

export function cosmos(gl: WebGL2RenderingContext) {
  const soft = program(gl, SKY_VERT, SOFT), sky = program(gl, SKY_VERT, SKY), st = program(gl, STROKE_VERT, STROKE_FRAG);
  const none = gl.createVertexArray(), net = gl.createVertexArray(), buf = gl.createBuffer();
  const tex = gl.createTexture(), fb = gl.createFramebuffer();
  const hdr = gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float");
  let links = 0, dead = false, W = 0, H = 0;
  work("brain").then((data) => {
    if (dead || gl.isContextLost()) return;
    gl.bindVertexArray(net);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [3, 3, 1].forEach((n, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, [0, 12, 24][i]);
      gl.vertexAttribDivisor(i, 1);
    });
    gl.bindVertexArray(null);
    links = data.length / 7;
  }).catch((e) => console.error(e));

  return {
    ready: () => soft.ready() && sky.ready() && st.ready(),
    sky: (w: number, h: number, t: number, v: SkyView) => {
      const target = gl.getParameter(gl.FRAMEBUFFER_BINDING), bang = v.bang ?? 0, aw = Math.ceil(w / 2), ah = Math.ceil(h / 2);
      gl.bindVertexArray(none);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      if (W !== aw || H !== ah) {
        [W, H] = [aw, ah];
        gl.texImage2D(gl.TEXTURE_2D, 0, hdr ? gl.RGBA16F : gl.RGBA8, W, H, 0, gl.RGBA, hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
        for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR);
        for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      }
      // Cloud alone can be smaller still than fire.
      const step = bang > 0 && bang < 1 ? 2 : 4, pw = Math.ceil(w / step), ph = Math.ceil(h / step);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, pw, ph);
      for (const x of [soft, sky]) {
        if (x === sky) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, target);
          gl.viewport(0, 0, w, h);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.bindTexture(gl.TEXTURE_2D, tex);
        }
        gl.useProgram(x.p);
        gl.uniform2f(x.u("uRes"), w, h);
        gl.uniform2f(x.u("uAt"), ...v.at);
        gl.uniform3f(x.u("uGround"), ...v.ground);
        gl.uniform3f(x.u("uGlow"), ...v.glow);
        gl.uniform1f(x.u("uT"), t);
        gl.uniform1f(x.u("uNeb"), v.nebula);
        gl.uniform1f(x.u("uStars"), v.stars);
        gl.uniform1f(x.u("uBang"), bang);
        gl.uniform1f(x.u("uShell"), v.shell ?? 0);
        gl.uniform1f(x.u("uA"), v.alpha ?? 1);
        gl.uniform1f(x.u("uStep"), step);
        gl.uniform1i(x.u("uSoft"), 0);
        gl.uniform2f(x.u("uPart"), w / step / W, h / step / H);
        gl.uniform2f(x.u("uEdge"), (pw - 0.5) / W, (ph - 0.5) / H);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.bindTexture(gl.TEXTURE_2D, null);
    },
    strokes: (w: number, h: number, t: number, dpr: number, v: StrokeView) => {
      if (v.alpha <= 0.004 || !st.ready() || (v.mode === NET && !links)) return;
      const m = Math.min(w, h), c = Math.cos(v.yaw ?? 0), s = Math.sin(v.yaw ?? 0), cp = Math.cos(v.pitch ?? 0), sp = Math.sin(v.pitch ?? 0);
      gl.viewport(0, 0, w, h);
      gl.useProgram(st.p);
      gl.bindVertexArray(v.mode === NET ? net : none);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.uniform1i(st.u("uMode"), v.mode);
      gl.uniform1f(st.u("uT"), t);
      gl.uniform1f(st.u("uP"), v.p ?? 0);
      gl.uniform1f(st.u("uWide"), v.wide * dpr);
      gl.uniform1f(st.u("uShell"), v.shell ?? 1);
      gl.uniform1f(st.u("uAlpha"), v.alpha);
      gl.uniform2f(st.u("uRes"), w, h);
      gl.uniform2f(st.u("uScale"), (v.size * 2 * m) / w, (v.size * 2 * m) / h);
      gl.uniform2f(st.u("uOff"), ...v.offset);
      gl.uniformMatrix3fv(st.u("uR"), false, [c, sp * s, -cp * s, 0, cp, sp, s, -sp * c, cp * c]);
      gl.uniform3f(st.u("uCol"), ...v.color);
      gl.uniform3f(st.u("uHot"), ...(v.hot ?? v.color));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, v.mode === NET ? links : (v.count ?? 1000));
    },
    dispose: () => {
      dead = true;
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fb);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(net);
      gl.deleteVertexArray(none);
    },
  };
}
