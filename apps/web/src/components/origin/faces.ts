import { NOISE } from "./cosmos";
import { program, quality } from "./gl";
import { EYE } from "./heads";
import type { people } from "./shapes";
import { work } from "./workshop";

/* Origin's heads, made solid: carved stone, then marble with living eyes, then
   glass, then a machine. One camera with the points and the strokes of light. */

type RGB = [number, number, number];
type XYZ = [number, number, number];

export const STONE = 0, MARBLE = 1, GLASS = 2, ROBOT = 3, PLASTER = 4;
export type Material = 0 | 1 | 2 | 3 | 4;

const EAR = { x: 0.6, y: -0.18, z: 0.0, r: 0.27 };

const PLACE = `
uniform mat3 uR; uniform float uM, uBlink, uDrift, uT; uniform vec3 uKey;
vec3 drift(vec3 p) {
  // Nothing snaps. It just stops being the shape it was.
  if (uDrift <= 0.) return p;
  float d = uDrift * uDrift, a = d * 1.1 * sin(p.y * 2.3 + uT * .25);
  p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz;
  p += d * .20 * vec3(sin(p.y * 7. + uT * .6) + .6 * sin(p.z * 5. - uT * .4), sin(p.x * 6. + uT * .5) * .8 - .6 * max(0., p.z), sin(p.y * 5. - uT * .5));
  p.y -= d * .12 * (1. - p.y) * (.5 + .5 * sin(p.x * 9. + 1.));
  return p;
}`;

const VERT = `${PLACE}
layout(location=0) in vec3 aHuman; layout(location=1) in vec3 aEarly; layout(location=2) in vec3 aBlink;
layout(location=3) in vec3 nHuman; layout(location=4) in vec3 nEarly; layout(location=5) in vec2 aOpen;
uniform int uPart; uniform bool uShadow; uniform vec2 uScale, uOff;
out vec3 vO, vP, vN, vL; out float vAO; invariant gl_Position;
void main() {
  vec3 p, n; vAO = 1.; vO = aHuman; vL = vec3(0.);
  if (uPart == 0) {
    p = mix(aEarly, aHuman, uM) + aBlink * uBlink; n = normalize(mix(nEarly, nHuman, uM)); vAO = mix(aOpen.y, aOpen.x, uM);
  } else {
    float side = gl_InstanceID == 0 ? 1. : -1.;
    if (uPart == 1) { n = aHuman; p = vec3(side * ${EYE.x}, ${EYE.y.toFixed(1)}, ${EYE.z}) + aHuman * ${EYE.r}; vL = aHuman; }
    else { p = vec3(side * (${EAR.x} + aHuman.x), ${EAR.y} + aHuman.y, ${EAR.z.toFixed(1)} + aHuman.z); n = vec3(side * aEarly.x, aEarly.yz); vL = aHuman; }
    vO = p;
  }
  p = uR * drift(p); vP = p; vN = n;
  if (uShadow) {
    vec3 u = normalize(cross(vec3(0., 1., 0.), uKey)), v = cross(uKey, u);
    gl_Position = vec4(dot(p, u) / 1.9, dot(p, v) / 1.9, -dot(p, uKey) / 2.6, 1.); return;
  }
  float w = (6.5 - p.z) / 6.5;
  gl_Position = vec4(p.xy * uScale + uOff * w, -p.z * .12 * w, w);
}`;

/** What every program for the heads begins with: whether there is anything here at all, and if so which of the two materials. */
const COVER = `${NOISE}
precision highp sampler2DShadow;
in vec3 vO, vP, vN, vL; in float vAO; out vec4 o;
uniform mat3 uR; uniform highp int uPart; uniform highp float uT, uDrift, uM, uBlink; uniform float uFront, uShow, uGaps;
// ── Places we have not proven: there, the face is simply missing ──
float gap(vec3 q) {
  float g = 9.;
  g = min(g, length((q - vec3(.34, .52, .75)) / vec3(.27, .20, .6)));
  g = min(g, length((q - vec3(-.42, -.28, .8)) / vec3(.17, .16, .5)));
  g = min(g, length((q - vec3(.36, -.62, .7)) / vec3(.21, .16, .5)));
  g = min(g, length((q - vec3(-.30, .42, .9)) / vec3(.15, .10, .5)));
  g = min(g, length((q - vec3(-.10, -.87, .9)) / vec3(.15, .08, .5)));
  return g + .16 * (noise(q * 11.) - .5) + .10 * (noise(q * 27.) - .5);
}

// Anything missing is discarded. The rest reports how near it is to an edge, and whether the front has passed it.
bool next(vec3 q, bool back, out float edge, out float cut, out float turn, out bool inner) {
  edge = 0.; cut = 0.; turn = 0.; inner = back && uPart == 0; bool on = uFront >= 1.;
  if (uShow < 1. || (uFront > 0. && uFront < 1.)) {
    // Coming together, or coming apart.
    float grain = noise(q * 4.) * .55 + noise(q * 15.) * .3 + noise(q * 46.) * .15;
    if (uShow < 1.) {
      float s = uShow * 1.12 - mix(grain, .5, uPart == 0 ? 0. : .6); if (s < 0.) discard;
      edge = smoothstep(.045, 0., s);
    }
    if (uFront > 0. && uFront < 1.) {
      // One material gives way to the next along a moving front.
      float f = uFront * 1.5 - (grain * .5 + (1. - clamp((q.y + 1.1) * .48, 0., 1.)) * .5) - .12;
      on = f > 0.; turn = smoothstep(.022, 0., abs(f));
    }
  }
  if (uGaps > 0. && uPart == 0) {
    // Where the ray goes in through a gap it may still meet the broken edge, which has thickness.
    float g = gap(q) - uGaps; vec3 in0 = -(transpose(uR) * normalize(vec3(0., 0., 6.5) - vP));
    if (g < 0.) { if (inner || vAO < .5 || gap(q + in0 * .085) - uGaps < 0.) discard; cut = 1.; }
    if (vAO < .05 && cut < .5) inner = true;
  }
  return on;
}
bool ear(vec3 q) { return uPart == 0 && abs(q.x) > .56 && length(vec2(q.y - ${EAR.y}, q.z)) < .262; }
`;

/** The outline alone, for the shadow and for finding what is nearest. */
const MASK = `${COVER}
uniform int uA, uB; uniform bool uGlassPass;
void main() {
  float e, c, t; bool i; int m = next(vO, !gl_FrontFacing, e, c, t, i) ? uB : uA;
  if (uPart == 2 && m != ${ROBOT}) discard;
  if (m == ${ROBOT} && ear(vO)) discard;
  if ((m == ${GLASS}) != uGlassPass) discard;
  o = vec4(1.);
}`;

/** One material to a program: small enough to be ready long before it is needed. */
const paint = (M: Material) => `${COVER}
#define M ${M}
const int m = M;
uniform float uAlpha, uPaper; uniform vec2 uGaze, uFade, uRes; uniform highp vec3 uKey; uniform bool uSecond;
uniform vec3 uKeyCol, uRim, uFill, uAccent, uEdge; uniform sampler2DShadow uShade;

float ridge(vec3 p) { return 1. - abs(2. * noise(p) - 1.); }
float h1(vec3 p) { return h31(p); }
// Distance to the nearest fracture, as rock really splits: in straight-sided pieces.
float fracture(vec3 p) {
  p += .22 * (noise(p * 2.3) - .5) + .05 * noise(p * 11.); vec3 c = floor(p), f = fract(p); float a = 9., b = 9.;
  for (int i = 0; i < 27; i++) {
    vec3 g = vec3(i % 3, (i / 3) % 3, i / 9) - 1., k = c + g; vec3 r = g + vec3(h31(k), h31(k + 17.3), h31(k + 41.7)) - f;
    float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return sqrt(b) - sqrt(a);
}

// ── The room: a tall window on one side, a strip of light behind, and the air between ──
vec3 room(vec3 r, float rough) {
  float a = mix(.03, .75, rough); vec3 k = uKey, u = normalize(cross(vec3(0., 1., 0.), k)), v = cross(k, u);
  float z = dot(r, k); vec2 q = vec2(dot(r, u), dot(r, v)) / max(z, .02);
  float box = smoothstep(.42 + a, .42 - a, abs(q.x)) * smoothstep(.75 + a, .75 - a, abs(q.y)) * smoothstep(0., .2, z);
  box *= mix(.82 + .18 * smoothstep(.03, .05, abs(q.x)), 1., min(1., rough * 4.));
  vec3 b = normalize(vec3(-sign(k.x) * .92, .10, -.38)); float zz = dot(r, b); vec2 s = vec2(dot(r, normalize(cross(vec3(0., 1., 0.), b))), r.y) / max(zz, .02);
  float strip = smoothstep(.22 + a, .22 - a, abs(s.x)) * smoothstep(1.5 + a, 1.5 - a, abs(s.y)) * smoothstep(0., .25, zz);
  return box * uKeyCol * mix(1.5, .55, rough) + strip * uRim * mix(1.6, .5, rough) + uFill * (.45 + .75 * smoothstep(-.6, .9, r.y));
}

float shade(vec3 n) {
  vec3 u = normalize(cross(vec3(0., 1., 0.), uKey)), v = cross(uKey, u), p = vP + n * .018;
  vec3 c = vec3(dot(p, u) / 1.9, dot(p, v) / 1.9, -dot(p, uKey) / 2.6) * .5 + .5; c.z -= .0035;
  float s = 0., a = h31(vec3(gl_FragCoord.xy, 1.)) * 6.283;
  for (int i = 0; i < 14; i++) { float r = sqrt((float(i) + .5) / 14.) * .0075, t = float(i) * 2.4 + a; s += texture(uShade, vec3(c.xy + r * vec2(cos(t), sin(t)), c.z)); }
  return s / 14.;
}

// ── The machine's panels: distance to the nearest seam, and which plate this is ──
float plate(vec3 q) { return q.z - (.34 + .26 * smoothstep(.15, .95, q.y) - .10 * smoothstep(-.35, -1., q.y)); }
float seam(vec3 q) {
  float ax = abs(q.x), e = plate(q), f = abs(e);
  if (q.y < -1.0) return min(abs(q.y + 1.0), .5);
  f = min(f, abs(q.y + 1.0));
  if (e > 0.) {
    f = min(f, abs(q.y - (.255 + .075 * cos(ax * 4.2))) + step(.52, ax));
    f = min(f, abs(ax - (.475 + .09 * q.y)) + step(.26, q.y) + step(q.y, -.52));
    f = min(f, abs(q.y - (-.80 + .40 * smoothstep(.16, .58, ax))) + step(ax, .15));
    f = min(f, abs(ax - .15) * 1. + step(-.795, q.y));
    f = min(f, abs(ax - .20 - .25 * (q.y - .34)) + step(q.y, .34));
  } else { f = min(f, abs(q.y - .30)); f = min(f, abs(q.z + .12) + step(.30, q.y)); }
  return f;
}
float relief(vec3 q, int m) {
  if (m == ${STONE}) return fbm(q * 7.) * .030 + noise(q * 34.) * .0055 + noise(q * 85.) * .0022;
  if (m == ${PLASTER}) return fbm(q * 9.) * .0075 + noise(q * 70.) * .0009;
  if (m == ${MARBLE}) return noise(q * 58.) * .0011 + noise(q * 17.) * .0022;
  if (m == ${ROBOT}) {
    float f = seam(q), r = -smoothstep(.013, .003, f) * .010;
    if (plate(q) < 0. && q.y < .30 || q.y < -1.0) r += q.y < -1.0 ? .012 * smoothstep(-.4, .6, sin(q.y * 74.)) : .0025 * smoothstep(.0, .5, sin(q.y * 150.) * sin(q.z * 150.));
    return r;
  }
  return 0.;
}

void main() {
  vec3 q = vO; float edge, cut, turn; bool inner, robot = m == ${ROBOT};
  if (next(q, !gl_FrontFacing, edge, cut, turn, inner) != uSecond) discard;
  if (uPart == 2 && !robot) discard;
  if (robot && ear(q)) discard;

  vec3 N0 = normalize(vN); if (inner) N0 = -N0;
  if (uPart == 0 && m != ${GLASS}) {
    vec2 e = vec2(.0035, 0.); float h = relief(q, m);
    vec3 g = (vec3(relief(q + e.xyy, m), relief(q + e.yxy, m), relief(q + e.yyx, m)) - h) / e.x;
    N0 = normalize(N0 - (g - dot(g, N0) * N0));
  }
  vec3 n = normalize(uR * N0), v = normalize(vec3(0., 0., 6.5) - vP), r = reflect(-v, n);
  float nv = max(dot(n, v), 0.), ao = vAO, fres = pow(1. - nv, 5.);
  float fade = smoothstep(uFade.x, uFade.y, q.y);

#if M == ${GLASS}
  {
    vec3 c = room(r, .5) * vec3(.5, .75, 1.2) * (.07 + .9 * fres) * 1.1 + uKeyCol * vec3(.6, .8, 1.1) * pow(max(dot(r, uKey), 0.), 90.) * .55 + uRim * pow(1. - nv, 2.6) * .85 + uAccent * .020;
    if (uPart == 1) c = uAccent * (.06 + .5 * smoothstep(.06, .0, abs(length(vL.xy - uGaze * .2) - .42)) * step(0., vL.z));
    c += uEdge * (edge + turn) * 1.5;
    o = vec4(c, .10 + .5 * fres) * fade * uAlpha;
  }
#else

  vec3 alb, emit = vec3(0.), sub = vec3(0.); float rough = .5, f0 = .04, coat = 0.;
  if (inner) {
    // Behind the face there is light.
    float deep = exp(-length(q - vec3(0., .1, .2)) * 1.3); vec3 c = mix(vec3(.20, .065, .012), vec3(1.25, .66, .20), smoothstep(.12, .62, deep + .12 * (fbm(q * 5.) - .5)));
    if (uGaps > 0.) {
      // Behind what we have not proven is everything else.
      vec2 k = gl_FragCoord.xy / uRes * 14.; float cloud = fbm(vec3(k * .55, uT * .02)), far = fbm(vec3(k * 1.3 + 9., uT * .03));
      c = vec3(.008, .008, .022) + vec3(.30, .10, .42) * smoothstep(.42, .75, cloud) * .55 + vec3(.95, .42, .10) * smoothstep(.50, .82, far) * .65 + vec3(.06, .16, .40) * smoothstep(.40, .7, 1. - cloud) * .35;
      for (int i = 0; i < 3; i++) { vec2 g = k * (2.6 + 2.2 * float(i)), j = floor(g); vec3 hh = vec3(j, float(i) * 7.); vec2 at = vec2(h31(hh), h31(hh + 3.7)) * .7 + .15;
        c += vec3(1., .93, .80) * step(.62, h31(hh + 9.1)) * smoothstep(.10, .0, length(fract(g) - at)) * (.7 + .6 * sin(uT * 1.3 + h31(hh) * 40.)) * 1.3; }
      o = vec4(c * fade, fade) * uAlpha; return;
    }
    if (uDrift > 0.) c = uEdge * .16 * (.4 + deep);
    o = vec4(c * fade, fade) * uAlpha; return;
  }
  if (uPart == 1) {
    // Eyes.
    vec3 g = normalize(vec3(uGaze * vec2(.30, .20), 1.)), l = normalize(vL); float c = dot(l, g), d = acos(clamp(c, -1., 1.));
    vec3 tx = normalize(vec3(g.z, 0., -g.x)), ty = cross(g, tx); vec2 ip = vec2(dot(l, tx), dot(l, ty)); float an = atan(ip.y, ip.x);
#if M == ${STONE} || M == ${PLASTER}
    { alb = m == ${PLASTER} ? vec3(.80, .785, .755) : vec3(.17, .13, .10) * (.7 + .6 * noise(q * 30.)); alb *= mix(.25, 1., smoothstep(.10, .22, d)) * mix(.55, 1., smoothstep(.02, .06, abs(d - .48))); rough = .85; }
#elif M == ${ROBOT}
    {
      alb = vec3(.012); rough = .06; f0 = .06;
      emit = uAccent * (1.5 * smoothstep(.055, .015, abs(d - .40)) + .9 * smoothstep(.13, .03, d) + .22 * smoothstep(.40, .1, d) * (.5 + .5 * sin(an * 24. + uT)));
    }
#else
    {
      float iris = smoothstep(.50, .46, d), pupil = smoothstep(.20, .165, d), fib = noise(vec3(an * 9., d * 5., 1.)) * .6 + noise(vec3(an * 26., d * 9., 4.)) * .4;
      vec3 ic = mix(vec3(.14, .075, .035), vec3(.34, .20, .095), fib) * (.6 + .7 * smoothstep(.42, .22, d)) * (1. - .8 * smoothstep(.40, .49, d));
      alb = mix(vec3(.80, .74, .69) - vec3(.10, .16, .16) * smoothstep(.65, 1.2, d), mix(ic * 1.25, vec3(.006), pupil), iris); rough = .05; f0 = .03;
      n = normalize(mix(n, uR * l, .9)); r = reflect(-v, n);
    }
#endif
    // The lids shade them.
    ao = mix(.42, 1., smoothstep(.36, .0, l.y + .12)) * mix(.6, 1., smoothstep(.80, .35, abs(l.x)));
  }
#if M == ${ROBOT}
  else if (uPart == 2) {
    float rr = length(vL.yz), lip = smoothstep(.02, .0, abs(rr - .155)); alb = mix(vec3(.70, .71, .72), vec3(.03), step(rr, .165)); rough = .22; f0 = .05; coat = 1.;
    emit = uAccent * 1.5 * lip; alb *= .5 + .5 * smoothstep(0., .02, abs(rr - .21));
    if (rr < .13) { alb = vec3(.20, .21, .23) * (.6 + .4 * sin(atan(vL.y, vL.z) * 60.)); f0 = .5; rough = .3; }
  }
#endif
#if M == ${STONE}
  else {
    float t = fbm(q * 5.), where = smoothstep(.40, .62, noise(q * 1.9 + 3.)), crack = where > 0. ? fracture(q * 2.1) : 1.;
    alb = mix(vec3(.085, .064, .050), vec3(.30, .225, .165), smoothstep(.2, .75, t)) * (.75 + .5 * noise(q * 38.)); rough = .72; alb *= 1. - .8 * smoothstep(.035, .006, crack) * where;
    // Something is already warm in there.
emit = vec3(1.7, .48, .07) * (smoothstep(.020, .004, crack) + .10 * smoothstep(.14, .0, crack)) * where * (.75 + .3 * sin(uT * 1.1 + q.y * 5.)) * (.45 + uFront * 1.8);
  }
#elif M == ${PLASTER}
  else {
    alb = vec3(.82, .805, .775) * (.94 + .09 * fbm(q * 4.)); rough = .62; sub = vec3(.30, .26, .20) * .3;
  }
#elif M == ${MARBLE}
  else {
    float w = fbm(q * 2.2), vein = pow(ridge(q * 1.5 + w * 2.6), 22.);
    alb = mix(vec3(.70, .60, .52), vec3(.40, .33, .29), vein * .10) * (.95 + .07 * noise(q * 9.)); rough = .34; f0 = .045;
    sub = vec3(.55, .20, .10) * .34;
  }
#else
  else {
    float e = plate(q), sm = seam(q); bool face = e > 0. && q.y > -1.0; coat = 1.; f0 = .05;
    float socket = length((vec2(abs(q.x), q.y) - vec2(.275, .0)) / vec2(.185, .105)); 
    if (face) {
      alb = vec3(.74, .755, .77); rough = .26;
      if (socket < 1. && q.z > .6) { alb = vec3(.018); rough = .35; }
      float lens = length(q.xy - vec2(0., .36));
      if (lens < .078) { alb = vec3(.03); rough = .25; float beat = 1. + .12 * sin(uT * 1.6); emit = vec3(1.9, 1.0, .28) * smoothstep(.052, .040, lens) * beat * (1. - uDrift * .9); }
    } else if (q.y > .30) {
      // A dark glass crown, with thought going on beneath it.
      alb = vec3(.008); rough = .05; f0 = .07; vec3 in0 = -(transpose(uR) * v);
      for (int i = 1; i < 6; i++) {
        vec3 p = (q + in0 * .045 * float(i)) * 17., c = floor(p), d = fract(p) - .5; float h = h1(c + float(i) * 17.);
        float on = step(.70, h) * pow(.5 + .5 * sin(uT * (.6 + h * 2.2) + h * 80. + c.y * .6), 3.);
        emit += mix(uAccent, vec3(1.5, .8, .25), step(.96, h)) * on * smoothstep(.22, .05, length(d)) * 1.25 / float(i);
      }
    } else { alb = vec3(.055, .060, .068); rough = .38; f0 = .35; coat = 0.; }
    alb *= 1. - .9 * smoothstep(.009, .004, sm);
    float run = exp(-pow((fract(q.y * .35 - uT * .16) - .5) / .07, 2.));
    emit += uAccent * smoothstep(.008, .002, abs(e)) * step(-1.0, q.y) * (.35 + 2.2 * run);
  }
#endif

  // ── Light ──
  float nl = dot(n, uKey), sh = shade(normalize(uR * normalize(vN)));
  vec3 wrap = sub * 1.1, dif = clamp((nl + wrap) / (1. + wrap), 0., 1.) * mix(vec3(sh), vec3(1.), sub * .55);
  vec3 b = normalize(vec3(-sign(uKey.x) * .92, .10, -.38));
  float back = clamp(dot(n, b) * .8 + .2, 0., 1.); back *= back;
  vec3 amb = uFill * (.55 + .65 * n.y * .5 + .35) * ao * ao;
  vec3 col = alb * (dif * uKeyCol * mix(.55, 1., ao) + back * uRim * .75 * ao + amb + uFill * sub * ao);
  float fr = f0 + (1. - f0) * fres * (1. - rough * .7), occ = clamp(pow(ao, 1.4) * 1.15, 0., 1.) * mix(.35, 1., max(sh, smoothstep(.0, .4, dot(r, b))));
  col += room(r, rough) * fr * occ * (f0 > .2 ? vec3(.85, .9, 1.) : vec3(1.));
  if (coat > 0.) col += room(r, .03) * (.04 + .96 * fres) * occ * .8;
  if (uPart == 1 && m != ${STONE} && m != ${PLASTER}) { float s = pow(max(dot(r, normalize(uKey + vec3(0., .12, .1))), 0.), 420.); col += uKeyCol * s * 5. * step(uBlink, .6); }
  col += emit;
  // Broken edges: in their own shade, lit from within.
  if (cut > 0.) col = alb * (uFill * 1.1 + uKeyCol * .45) + vec3(.20, .10, .03);
  col += uEdge * (edge * 2.2 + turn * 1.3);
  o = vec4(col * fade, fade) * uAlpha;
#endif
}`;

export type Rig = { key: XYZ; keyCol: RGB; rim: RGB; fill: RGB; accent: RGB };
export type FaceView = {
  size: number;
  offset: [number, number];
  yaw: number;
  pitch?: number;
  /** 0 early, 1 modern. */
  age?: number;
  from: Material;
  to?: Material;
  /** How far the second material has taken over. */
  front?: number;
  /** 0 not there, 1 whole. */
  show?: number;
  edge?: RGB;
  alpha?: number;
  drift?: number;
  gaps?: number;
  gaze?: [number, number];
  blink?: number;
  rig: Rig;
  /** Heights between which the shoulders fade out. */
  fade?: [number, number];
};

/** `mats` are the materials this page uses, in the order they will be wanted; `n` is how many points to lay over the heads. */
export function faces(gl: WebGL2RenderingContext, mats: Material[], n: number, onReady?: (h: Awaited<ReturnType<typeof people>>) => void) {
  const mask = program(gl, VERT, MASK), paints = new Map(mats.map((m) => [m, program(gl, VERT, paint(m))]));
  const gone: (() => void)[] = [];
  const mesh = (attrs: [number, number, ArrayBufferView, number, boolean][], index: Uint32Array) => {
    const vao = gl.createVertexArray(), ib = gl.createBuffer();
    gl.bindVertexArray(vao);
    for (const [i, n, data, type, norm] of attrs) {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, type, norm, 0, 0);
      gone.push(() => gl.deleteBuffer(b));
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    gone.push(() => gl.deleteBuffer(ib), () => gl.deleteVertexArray(vao));
    return { vao, n: index.length };
  };
  const grid = (rows: number, cols: number) => {
    const ix: number[] = [], w = cols + 1;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) ix.push(i * w + j, i * w + j + w, i * w + j + 1, i * w + j + 1, i * w + j + w, i * w + j + w + 1);
    return new Uint32Array(ix);
  };
  const ball: number[] = [];
  for (let i = 0; i <= 40; i++)
    for (let j = 0; j <= 56; j++) {
      const a = (i / 40) * Math.PI, b = (j / 56) * Math.PI * 2;
      ball.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b));
    }
  const eye = mesh([[0, 3, new Float32Array(ball), gl.FLOAT, false]], grid(40, 56));
  // Where the ears were: a turned disc, each step given twice so its edges stay crisp.
  const line = [[0.11, 0], [0.11, 0.125], [0.085, 0.13], [0.085, 0.172], [0.118, 0.18], [0.124, 0.196], [0.118, 0.212], [0.10, 0.216], [0.096, 0.246], [0.06, 0.272], [-0.06, 0.28]];
  const at: number[] = [], nor: number[] = [];
  for (let i = 0; i < line.length - 1; i++)
    for (const [x, r] of [line[i], line[i + 1]])
      for (let j = 0; j <= 72; j++) {
        const a = (j / 72) * Math.PI * 2, dx = line[i + 1][0] - line[i][0], dr = line[i + 1][1] - line[i][1], l = Math.hypot(dx, dr);
        at.push(x, r * Math.cos(a), r * Math.sin(a));
        nor.push(dr / l, (-dx / l) * Math.cos(a), (-dx / l) * Math.sin(a));
      }
  const disc = mesh([[0, 3, new Float32Array(at), gl.FLOAT, false], [1, 3, new Float32Array(nor), gl.FLOAT, false]], grid((line.length - 1) * 2 - 1, 72));

  const tex = gl.createTexture(), fb = gl.createFramebuffer();
  gone.push(() => gl.deleteTexture(tex), () => gl.deleteFramebuffer(fb));
  let shade = 0;
  const resize = (size: number) => {
    if (size === shade) return;
    shade = size;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR);
    for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
    gl.drawBuffers([gl.NONE]);
  };

  let skin: { vao: WebGLVertexArrayObject | null; n: number } | null = null, dead = false;
  work("people", n).then((all) => {
    if (dead || gl.isContextLost()) return;
    const h = all.heads;
    skin = mesh([[0, 3, h.human, gl.FLOAT, false], [1, 3, h.early, gl.FLOAT, false], [2, 3, h.blink, gl.FLOAT, false], [3, 3, h.nHuman, gl.FLOAT, false], [4, 3, h.nEarly, gl.FLOAT, false], [5, 2, h.open, gl.UNSIGNED_BYTE, true]], h.index);
    onReady?.(all);
  }).catch((e) => console.error(e));

  return {
    draw: (w: number, h: number, t: number, v: FaceView) => {
      const show = v.show ?? 1, alpha = v.alpha ?? 1;
      if (!skin || show <= 0 || alpha <= 0.004 || !mask.ready()) return;
      const body = skin, m = Math.min(w, h), c = Math.cos(v.yaw), s = Math.sin(v.yaw), cp = Math.cos(v.pitch ?? 0), sp = Math.sin(v.pitch ?? 0);
      const target = gl.getParameter(gl.FRAMEBUFFER_BINDING), kl = Math.hypot(...v.rig.key);
      // Until a material has been compiled, the other one stands in for it.
      const has = (x: Material) => !!paints.get(x)?.ready();
      let from = v.from, to = v.to ?? v.from, front = Math.min(1, Math.max(0, v.front ?? 0));
      if (front > 0 && !has(to)) [to, front] = [from, 0];
      if (front < 1 && !has(from)) [from, front] = [to, 1];
      const on = front <= 0 ? [from] : front >= 1 ? [to] : [from, to];
      if (!on.every(has)) return;
      const dress = ({ p, u }: typeof mask) => {
        gl.useProgram(p);
        gl.uniformMatrix3fv(u("uR"), false, [c, sp * s, -cp * s, 0, cp, sp, s, -sp * c, cp * c]);
        gl.uniform2f(u("uScale"), (v.size * 2 * m) / w, (v.size * 2 * m) / h);
        gl.uniform2f(u("uOff"), ...v.offset);
        gl.uniform1f(u("uM"), v.age ?? 1);
        gl.uniform1f(u("uBlink"), v.blink ?? 0);
        gl.uniform1f(u("uDrift"), v.drift ?? 0);
        gl.uniform1f(u("uT"), t);
        gl.uniform1i(u("uA"), from);
        gl.uniform1i(u("uB"), to);
        gl.uniform1f(u("uFront"), front);
        gl.uniform1f(u("uShow"), show);
        gl.uniform1f(u("uAlpha"), alpha);
        gl.uniform1f(u("uGaps"), v.gaps ?? 0);
        gl.uniform2f(u("uRes"), m, m);
        gl.uniform2f(u("uGaze"), ...(v.gaze ?? [0, 0]));
        gl.uniform2f(u("uFade"), ...(v.fade ?? [-1.7, -1.05]));
        gl.uniform3f(u("uKey"), v.rig.key[0] / kl, v.rig.key[1] / kl, v.rig.key[2] / kl);
        gl.uniform3f(u("uKeyCol"), ...v.rig.keyCol);
        gl.uniform3f(u("uRim"), ...v.rig.rim);
        gl.uniform3f(u("uFill"), ...v.rig.fill);
        gl.uniform3f(u("uAccent"), ...v.rig.accent);
        gl.uniform3f(u("uEdge"), ...(v.edge ?? [1.6, 0.75, 0.2]));
        gl.uniform1i(u("uShade"), 2);
        gl.uniform1i(u("uShadow"), 0);
      };
      const parts = ({ u }: typeof mask, robot: boolean) => {
        for (const [i, part, count] of [[0, body, 1], [1, eye, 2], [2, disc, 2]] as const) {
          if (i === 2 && !robot) continue;
          gl.uniform1i(u("uPart"), i);
          gl.bindVertexArray(part.vao);
          gl.drawElementsInstanced(gl.TRIANGLES, part.n, gl.UNSIGNED_INT, 0, count);
        }
      };
      const robot = on.includes(ROBOT);
      gl.disable(gl.CULL_FACE);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.activeTexture(gl.TEXTURE2);
      dress(mask);
      if (on.some((x) => x !== GLASS)) {
        // What the key light can see.
        resize(Math.round(1536 * quality().shade));
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
        gl.viewport(0, 0, shade, shade);
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.uniform1i(mask.u("uShadow"), 1);
        gl.uniform1i(mask.u("uGlassPass"), 0);
        parts(mask, robot);
        gl.uniform1i(mask.u("uShadow"), 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      }
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.viewport(0, 0, w, h);
      gl.enable(gl.DEPTH_TEST);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (const glass of [false, true]) {
        const wear = on.filter((x) => (x === GLASS) === glass);
        if (!wear.length) continue;
        gl.clear(gl.DEPTH_BUFFER_BIT);
        // First only how near everything is, then the nearest alone is lit.
        gl.useProgram(mask.p);
        gl.uniform1i(mask.u("uGlassPass"), glass ? 1 : 0);
        gl.colorMask(false, false, false, false);
        gl.disable(gl.BLEND);
        parts(mask, robot);
        gl.colorMask(true, true, true, true);
        gl.enable(gl.BLEND);
        for (const x of wear) {
          const look = paints.get(x)!;
          dress(look);
          gl.uniform1i(look.u("uSecond"), front >= 1 || (front > 0 && x === to) ? 1 : 0);
          parts(look, x === ROBOT);
        }
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.depthFunc(gl.LESS);
      gl.disable(gl.DEPTH_TEST);
    },
    dispose: () => {
      dead = true;
      gone.forEach((f) => f());
    },
  };
}

/** Eyes close briefly every few seconds, sometimes twice. */
export function blinking(t: number) {
  const cell = Math.floor(t / 3.7), h = (n: number) => Math.abs((Math.sin(n * 127.1) * 43758.5453) % 1), at = t - cell * 3.7;
  const one = (s: number) => Math.max(0, 1 - Math.abs((at - s) / 0.11));
  const a = 0.6 + h(cell) * 2.2, k = Math.max(one(a), h(cell + 9) > 0.75 ? one(a + 0.32) : 0);
  return k * k * (3 - 2 * k);
}

/** Small restless movements of the eyes. */
export function glance(t: number): [number, number] {
  const cell = Math.floor(t / 1.7), h = (n: number) => Math.abs((Math.sin(n * 91.7) * 43758.5453) % 1) * 2 - 1, k = Math.min(1, (t / 1.7 - cell) * 12);
  const a = (n: number, m: number) => (h(n * 2 + m) > 0.2 ? 0 : h(n * 3 + m)) * 0.35;
  return [a(cell - 1, 0) + (a(cell, 0) - a(cell - 1, 0)) * k, (a(cell - 1, 5) + (a(cell, 5) - a(cell - 1, 5)) * k) * 0.5];
}
