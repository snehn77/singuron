import { NOISE } from "./cosmos";
import type { Rig } from "./faces";
import { program } from "./gl";
import { normals } from "./heads";

/* The one who waits on the Join page: part human, part made. Her face and body come
   from the MakeHuman base mesh (CC0); her jacket was draped over her as cloth, and
   her hair grown over both, before any of it was stored. She carries the story's
   light at her throat. */

const EYE = { x: 0.27, y: 0, z: 0.9487, r: 0.1324 }, LENS = [0, -1.33, 0.52] as const;
const SKIN = 0, CLOTH = 1, COLLAR = 2, PLATE = 3, LASH = 4, BROW = 5, TRIM = 6, CABLE = 7, EAR = 8, GEM = 9, EYES = 10;
const SCALE = 4.2, SHADE = 2048;

const POSE = `
uniform mat3 uR; uniform vec2 uTurn; uniform highp float uT; uniform highp vec3 uKey;
// Her head turns on its neck. What she wears stays with her shoulders, and everything breathes.
vec3 pose(vec3 p, bool worn, inout vec3 n) {
  float k = worn ? 0. : smoothstep(-1.45, -.70, p.y), a = uTurn.x * k, b = uTurn.y * k, c = cos(a), s = sin(a), e = cos(b), f = sin(b);
  mat3 r = mat3(c, 0., -s, 0., 1., 0., s, 0., c) * mat3(1., 0., 0., 0., e, f, 0., -f, e); vec3 o = vec3(0., -.75, .05);
  p = r * (p - o) + o; n = r * n;
  p += vec3(0., .008, .014) * sin(uT * 1.25) * smoothstep(-1.1, -2., p.y);
  n = uR * n; return uR * p;
}
vec4 lens(vec3 p, vec2 scale, vec2 off) { float w = (6.5 - p.z) / 6.5; return vec4(p.xy * scale + off * w, -p.z * .12 * w, w); }
vec3 sun(vec3 p) { vec3 u = normalize(cross(vec3(0., 1., 0.), uKey)), v = cross(uKey, u); p -= uR * vec3(0., -1.05, 0.); return vec3(dot(p, u) / 2.6, dot(p, v) / 2.6, -dot(p, uKey) / 3.4); }`;

const VERT = `${POSE}
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aBlink; layout(location=3) in vec4 aMore; // open, u, v, material
uniform bool uShadow, uEyes; uniform vec2 uScale, uOff; uniform float uBlink;
out vec3 vO, vP, vN, vL; out vec3 vMore; flat out int vM;
void main() {
  vec3 p = aP + aBlink * uBlink, n = aN; vM = int(aMore.w * 255. + .5); vMore = aMore.xyz; vL = aP;
  if (uEyes) { p = vec3(gl_InstanceID == 0 ? ${EYE.x} : -${EYE.x}, ${EYE.y.toFixed(1)}, ${EYE.z}) + aP * ${EYE.r}; n = aP; vM = ${EYES}; vMore = vec3(1., 0., 0.); }
  vO = p; p = pose(p, vM == ${CLOTH} || vM == ${COLLAR} || vM == ${PLATE} || vM == ${TRIM} || vM == ${GEM}, n); vP = p; vN = n;
  gl_Position = uShadow ? vec4(sun(p), 1.) : lens(p, uScale, uOff);
}`;

const LIGHT = `
precision highp sampler2DShadow;
uniform vec3 uKeyCol, uRim, uFill, uAccent; uniform sampler2DShadow uShade; uniform vec3 uLens;
const vec3 GOLD = vec3(1.9, 1.0, .28);
float lit(vec3 p, vec3 n, int taps, float wide) {
  vec3 c = sun(p + n * .022) * .5 + .5; c.z -= .0022;
  float s = 0., a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;
  for (int i = 0; i < taps; i++) { float r = sqrt((float(i) + .5) / float(taps)) * wide, t = float(i) * 2.4 + a; s += texture(uShade, vec3(c.xy + r * vec2(cos(t), sin(t)), c.z)); }
  return s / float(taps);
}
vec3 behind() { return normalize(vec3(-sign(uKey.x) * .90, .22, -.42)); }`;

const FRAG = `${NOISE}${POSE}${LIGHT}
in vec3 vO, vP, vN, vL, vMore; flat in int vM; out vec4 o;
uniform bool uShadow; uniform float uAlpha; uniform vec2 uGaze, uFade; uniform highp float uBlink;

// The room she stands in: a tall soft window, a strip of fire behind, dark between.
vec3 room(vec3 r, float rough) {
  float a = mix(.03, .75, rough); vec3 k = uKey, u = normalize(cross(vec3(0., 1., 0.), k)), v = cross(k, u); float z = dot(r, k); vec2 q = vec2(dot(r, u), dot(r, v)) / max(z, .02);
  float box = smoothstep(.42 + a, .42 - a, abs(q.x)) * smoothstep(.80 + a, .80 - a, abs(q.y)) * smoothstep(0., .2, z);
  vec3 b = behind(); float zz = dot(r, b); vec2 s = vec2(dot(r, normalize(cross(vec3(0., 1., 0.), b))), r.y) / max(zz, .02);
  float strip = smoothstep(.24 + a, .24 - a, abs(s.x)) * smoothstep(1.5 + a, 1.5 - a, abs(s.y)) * smoothstep(0., .25, zz);
  return box * uKeyCol * mix(1.5, .55, rough) + strip * uRim * mix(1.6, .5, rough) + uFill * (.45 + .75 * smoothstep(-.6, .9, r.y));
}
float line(float d, float w) { return smoothstep(w + .004, w, abs(d)); }
float seg(vec2 p, vec2 a, vec2 b) { p -= a; b -= a; return length(p - b * clamp(dot(p, b) / dot(b, b), 0., 1.)); }
// The fine lines in her skin, where she can be opened; light runs along them.
float wire(vec3 q) {
  vec2 p = vec2(abs(q.x), q.y); float f = 9.;
  if (q.y > -1.2) return f;
  if (q.z < -.25) return f;
  f = min(f, seg(p, vec2(.66, -1.40), vec2(.82, -1.56))); f = min(f, seg(p, vec2(.82, -1.56), vec2(1.02, -1.56))); f = min(f, seg(p, vec2(1.02, -1.56), vec2(1.14, -1.70))); f = min(f, seg(p, vec2(1.14, -1.70), vec2(1.14, -1.98)));
  f = min(f, seg(p, vec2(1.02, -1.56), vec2(1.13, -1.48))); f = min(f, seg(p, vec2(1.13, -1.48), vec2(1.36, -1.52))); f = min(f, seg(p, vec2(1.36, -1.52), vec2(1.50, -1.70))); f = min(f, seg(p, vec2(1.50, -1.70), vec2(1.50, -2.02)));
  f = min(f, seg(p, vec2(1.14, -1.84), vec2(1.00, -1.96))); f = min(f, seg(p, vec2(1.00, -1.96), vec2(1.00, -2.20)));
  f = min(f, seg(p, vec2(1.50, -1.86), vec2(1.62, -1.98))); f = min(f, seg(p, vec2(1.62, -1.98), vec2(1.62, -2.3)));
  return f;
}
// Small sockets along those lines.
float socket(vec3 q) {
  vec2 p = vec2(abs(q.x), q.y); if (q.z < -.25 || q.y > -1.3) return 9.; float f = 9.;
  f = min(f, max(abs(p.x - 1.02) - .030, abs(p.y + 1.56) - .017)); f = min(f, max(abs(p.x - 1.14) - .017, abs(p.y + 1.84) - .034)); f = min(f, max(abs(p.x - 1.50) - .017, abs(p.y + 1.86) - .034));
  return f;
}
// Below this the neck is made, not grown; her shoulders are skin again.
float made(vec3 q) { return q.y < -1.12 || abs(q.x) > .62 && q.y < -.9 ? 1. : q.y - mix(-.50, -1.00, smoothstep(-.02, .62, q.z)); }
// Where that seam runs, at a given height.
float join(float y) { return .545 - .13 * smoothstep(.12, -.62, y) + .035 * sin(y * 7.); }
// Outside it she is plated.
bool plated(vec3 q) { return abs(q.x) > join(q.y) && q.y < .34 && q.y > -1. && q.z > -.34; }
float panel(vec3 q) { float f = abs(q.z - .17 - .10 * q.y); f = min(f, abs(q.y + .40 - .35 * q.z) + step(.17 + .10 * q.y, q.z)); return min(f, abs(q.y - .05 + .22 * q.z) + step(q.z, .17 + .10 * q.y)); }
// The seam down each side of her face, where the two halves of her meet. It is filled with gold.
float seam(vec3 q) {
  float ax = abs(q.x), f = 9.;
  f = min(f, abs(ax - join(q.y)) + step(.34, q.y) + step(q.y, -.84) + step(q.z, -.1));
  return f;
}
float plates(vec3 q) {
  float ax = abs(q.x), f = 9.;
  f = min(f, abs(q.y + 1.44 + .16 * smoothstep(.10, .42, ax)));
  f = min(f, abs(ax - (.17 + .10 * smoothstep(-1.5, -2.3, q.y))) + step(-1.46, q.y));
  f = min(f, abs(ax - .50 - .10 * sin((q.y + 1.5) * 1.9)) + step(-1.58, q.y));
  for (int i = 0; i < 4; i++) f = min(f, abs(q.y + 2.10 + .30 * float(i) - .28 * (ax - .2)) + step(ax, .18 + .02 * float(i)));
  f = min(f, abs(q.y + 1.78 - .55 * (ax - .3)) + step(ax, .25) + step(.52, ax));
  return f;
}
float stitch(vec3 q) {
  float ax = abs(q.x), f = 9.;
  f = min(f, abs(ax - 1.42 - .10 * cos((q.y + 2.3) * 1.8)));
  f = min(f, abs(q.y + 2.16 + .12 * ax) + step(1.40, ax) + step(q.z, .0));
  return f;
}
float relief(vec3 q, int m) {
  if (m == ${SKIN}) return made(q) < 0. ? .0085 * smoothstep(-.6, .3, sin(q.y * 62. + 7. * smoothstep(.0, .34, abs(q.x)))) - .010 * smoothstep(.012, .003, abs(abs(q.x) - .155)) : (noise(q * 95.) * .0007 + noise(q * 46.) * .0008) * (1. - smoothstep(.4, .55, vMore.y)) * (plated(q) ? 0. : 1.) - .006 * smoothstep(.012, .002, plated(q) ? min(seam(q), panel(q)) : seam(q)) - .004 * smoothstep(.009, .002, wire(q)) + .006 * smoothstep(.006, .0, socket(q));
  if (m == ${CLOTH} || m == ${COLLAR}) return fbm(q * 3.2) * .030 + noise(q * vec3(9., 3., 9.)) * .006 - .010 * smoothstep(.018, .003, stitch(q));
  if (m == ${PLATE}) return -.010 * smoothstep(.014, .003, plates(q));
  return 0.;
}

void main() {
  if (uShadow) { o = vec4(1.); return; }
  vec3 q = vO, N = normalize(vN), v = normalize(vec3(0., 0., 6.5) - vP); int m = vM; bool inside = !gl_FrontFacing;
  if (m == ${SKIN} && abs(q.x) > .56 && length(vec2(q.y + .165, q.z + .045)) < .212) discard; // where an ear was
  if (inside || m == ${LASH} || m == ${BROW}) N = dot(N, v) < 0. ? -N : N;
  if (m < ${LASH}) {
    vec3 x = dFdx(vO), y = dFdy(vO); // relief, tilted into the pose by way of the surface itself
    float h = relief(q, m), hx = relief(q + x, m) - h, hy = relief(q + y, m) - h; vec3 a = dFdx(vP), b = dFdy(vP), r1 = cross(b, N), r2 = cross(N, a); float d = dot(a, r1);
    vec3 g = (hx * r1 + hy * r2) / (abs(d) < 1e-9 ? 1e-9 : d); g *= min(1., 1.2 / max(length(g), 1e-4)); N = normalize(N - g);
  }
  vec3 n = N, r = reflect(-v, n), alb = vec3(.5), emit = vec3(0.), sub = vec3(0.); float nv = max(dot(n, v), 0.), fres = pow(1. - nv, 5.), ao = vMore.x, rough = .5, f0 = .04, coat = 0., metal = 0.;
  float beat = 1. + .10 * sin(uT * 1.6);

  if (m == ${SKIN}) {
    float e = made(q);
    if (e > 0.) {
      float ax = abs(q.x), lips = smoothstep(.455, .535, vMore.y) * step(q.y, -.35), roots = vMore.y * step(-.3, q.y), lid = vMore.z, eye = length(vec3(ax, q.yz) - vec3(${EYE.x}, ${EYE.y.toFixed(1)}, ${EYE.z})) / ${EYE.r};
      alb = vec3(.66, .475, .395) * (.96 + .08 * noise(q * 13.));
      alb = mix(alb, vec3(.66, .34, .29), .42 * exp(-dot((vec2(ax, q.y) - vec2(.37, -.20)) / vec2(.17, .13), (vec2(ax, q.y) - vec2(.37, -.20)) / vec2(.17, .13))) + .25 * exp(-dot(vec2(ax, q.y + .27) / .10, vec2(ax, q.y + .27) / .10)));
      alb = mix(alb, vec3(.30, .17, .13), .38 * smoothstep(.10, .75, lid) * step(-.02, q.y) + .18 * smoothstep(.2, .8, lid));
      alb = mix(alb, vec3(.56, .205, .235) * (.92 + .16 * noise(q * vec3(150., 10., 10.))) * mix(.80, 1., smoothstep(.50, .64, vMore.y)), .88 * lips);
      alb *= mix(.10, 1., smoothstep(1.045, 1.13, eye)); // a line along the lashes
      alb = mix(alb, vec3(.20, .145, .115) * (.75 + .5 * noise(q * vec3(60., 60., 14.))), .72 * roots); // the scalp, dark at the roots
      rough = mix(.42, .24, lips); sub = vec3(.50, .17, .085) * mix(1., .6, lips) * (1. - roots);
      if (plated(q)) { alb = vec3(.72, .715, .70) * (1. - .88 * smoothstep(.008, .003, panel(q))); sub = vec3(0.); rough = .24; f0 = .05; coat = 1.; }
      float s = seam(q), run = exp(-pow((fract(q.y * .32 - uT * .13) - .5) / .06, 2.)), g = smoothstep(.0062, .0030, s);
      if (g > .01) { alb = mix(alb, vec3(1., .62, .22), g); metal = g; f0 = mix(f0, .8, g); rough = mix(rough, .3, g); emit = GOLD * g * (.16 + 1.5 * run); }
      float edge = smoothstep(.020, .008, e); alb *= 1. - .9 * edge;
      if (q.y < -1.1) {
        float w = wire(q), k = socket(q), b = smoothstep(.003, .0, k), on = exp(-pow((fract(q.y * .45 + ax * .25 - uT * .11) - .5) / .05, 2.));
        alb *= 1. - .62 * smoothstep(.011, .003, w); emit = GOLD * smoothstep(.0050, .0022, w) * (.05 + 1.5 * on);
        if (b > .01) { alb = mix(alb, vec3(.10, .10, .12), b); f0 = mix(f0, .5, b); rough = mix(rough, .25, b); sub *= 1. - b; emit = mix(emit, GOLD * .9 * smoothstep(-.008, -.014, k), b); }
      }
    } else {
      bool mid = abs(q.x) < .155 && q.z > 0.; alb = mid ? vec3(.50, .50, .49) : vec3(.075, .078, .086); rough = mid ? .26 : .34; f0 = mid ? .06 : .35; coat = mid ? 1. : 0.; alb *= .25 + .75 * smoothstep(-.9, -.1, sin(q.y * 62. + 7. * smoothstep(.0, .34, abs(q.x)))); float g = smoothstep(.006, .002, abs(e + .022)); emit = GOLD * g * .5; alb *= 1. - .8 * smoothstep(.02, .0, -e);
    }
  } else if (m == ${CLOTH} || m == ${COLLAR}) {
    float weave = .93 + .14 * noise(q * 130.); rough = .85; f0 = .03;
    if (inside) { alb = vec3(.86, .40, .055) * weave * (.82 + .18 * smoothstep(-.2, .2, sin((q.x + q.y) * 46.) * sin((q.x - q.y) * 46.))); sub = vec3(.35, .12, .02); }
    else {
      alb = vec3(.78, .775, .80) * (.94 + .08 * fbm(q * 2.6)); sub = vec3(.10); rough = .34; coat = .75; f0 = .05; float st = stitch(q);
      alb *= 1. - .5 * smoothstep(.010, .002, st); alb *= 1. - .30 * smoothstep(.005, .002, abs(st - .035)) * step(.5, fract((q.y + q.x) * 16.));
    }
  } else if (m == ${PLATE}) {
    float f = plates(q), ax = abs(q.x); bool core = ax < .17 + .10 * smoothstep(-1.5, -2.3, q.y) && q.y < -1.44;
    alb = core ? vec3(.030, .028, .075) : vec3(.050, .046, .135); rough = .30; f0 = .06; coat = 1.;
    alb = mix(alb, vec3(.012, .012, .022), smoothstep(-1.33, -1.25, q.y)) * (.92 + .16 * noise(q * 60.));
    alb *= 1. - .85 * smoothstep(.010, .003, f);
    float trace = smoothstep(.0045, .0015, abs(ax - (.17 + .10 * smoothstep(-1.5, -2.3, q.y)) - .022)) * step(q.y, -1.50); emit = GOLD * trace * (.14 + 1.2 * exp(-pow((fract(-q.y * .5 - uT * .16) - .5) / .07, 2.)));
  } else if (m == ${LASH}) { alb = vec3(.010, .008, .008); rough = .5; }
  else if (m == ${BROW}) { alb = vec3(.23, .16, .115); rough = .6; }
  else if (m == ${TRIM}) { alb = vec3(.016, .015, .024); rough = .22; f0 = .06; coat = 1.; }
  else if (m == ${CABLE}) { float l = vMore.y * 8.; alb = vec3(.10, .102, .11); rough = .30; f0 = .35; float ring = smoothstep(.30, .45, abs(fract(l * 22.) - .5)); alb *= 1. - .6 * ring; n = normalize(n + uR * vec3(0., (fract(l * 22.) - .5) * .5, 0.)); r = reflect(-v, n); if (abs(fract(l * 1.6) - .5) < .035) { alb = vec3(1., .62, .22); metal = 1.; f0 = .8; } }
  else if (m == ${EAR}) {
    float rr = vMore.y / .80; alb = mix(vec3(.72, .71, .69), vec3(.03), step(rr, .165)); rough = .22; f0 = .05; coat = 1.; emit = GOLD * 1.1 * smoothstep(.02, .0, abs(rr - .155)); alb *= .5 + .5 * smoothstep(0., .02, abs(rr - .21));
    if (rr < .13) { alb = vec3(.22); f0 = .5; rough = .3; }
  } else if (m == ${GEM}) {
    float rr = vMore.y; alb = vec3(.10, .095, .09); f0 = .5; rough = .28; emit = GOLD * (1.35 * smoothstep(.062, .030, rr) + .5 * smoothstep(.006, .0, abs(rr - .098))) * beat; alb *= .6 + .4 * step(.1, fract(vMore.z * 24.));
  } else {
    // Her eyes.
    vec3 g = normalize(vec3(uGaze * vec2(.30, .20), 1.)), l = normalize(vL); float c = dot(l, g), d = acos(clamp(c, -1., 1.)); vec3 tx = normalize(vec3(g.z, 0., -g.x)), ty = cross(g, tx); float an = atan(dot(l, ty), dot(l, tx));
    float iris = smoothstep(.52, .475, d), pupil = smoothstep(.195, .16, d), fib = noise(vec3(an * 9., d * 5., 1.)) * .6 + noise(vec3(an * 26., d * 9., 4.)) * .4;
    vec3 ic = mix(vec3(.115, .040, .25), vec3(.56, .30, .92), fib) * (.6 + .7 * smoothstep(.42, .22, d)) * (1. - .85 * smoothstep(.40, .50, d)); ic = mix(ic, vec3(.80, .42, .78), .55 * smoothstep(.30, .19, d));
    alb = mix(vec3(.80, .74, .70) - vec3(.10, .17, .17) * smoothstep(.65, 1.2, d), mix(ic, vec3(.005), pupil), iris); rough = .05; f0 = .03;
    emit = uAccent * (.10 * iris * (1. - pupil) * fib + .34 * smoothstep(.016, .004, abs(d - .345)) * step(.35, fract(an * .955)));
    n = normalize(mix(n, normalize(uR * l), .0)); ao = mix(.40, 1., smoothstep(.40, .0, l.y + .14)) * mix(.6, 1., smoothstep(.80, .35, abs(l.x)));
  }

  float nl = dot(n, uKey), sh = m == ${EYES} ? mix(1., lit(vP, normalize(vN), 8, .004), .8) : lit(vP, normalize(inside ? -vN : vN), 14, .0065);
  vec3 wrap = sub * .9, dif = clamp((nl + wrap) / (1. + wrap), 0., 1.) * mix(vec3(sh), vec3(1.), sub * .35), b = behind();
  float back = clamp(dot(n, b) * .8 + .2, 0., 1.); back *= back;
  vec3 col = alb * (1. - metal) * (dif * uKeyCol * mix(.55, 1., ao) + back * uRim * .85 * ao + uFill * (.90 + .35 * n.y) * ao * ao + uFill * sub * ao);
  // Her own light, on whatever is near it.
  vec3 to = uLens - vP; float d2 = dot(to, to); if (m != ${GEM}) col += alb * GOLD * clamp((dot(n, to) / sqrt(d2) + .25) / 1.25, 0., 1.) * .085 / (d2 + .05) * beat * mix(.4, 1., ao);
  float fr = f0 + (1. - f0) * fres * (1. - rough * .75), occ = clamp(pow(ao, 1.4) * 1.15, 0., 1.) * mix(.35, 1., max(sh, smoothstep(0., .4, dot(r, b))));
  col += room(r, rough) * fr * occ * mix(vec3(1.), vec3(1., .66, .28), metal);
  if (m == ${SKIN} && metal < .5 && made(q) > 0.) { float s = pow(max(dot(r, uKey), 0.), 26.); col += uKeyCol * s * .075 * sh * ao; }
  if (coat > 0.) col += room(r, .03) * (.04 + .96 * fres) * occ * .8 * coat;
  if (m == ${EYES}) { float s = pow(max(dot(reflect(-v, normalize(vN)), normalize(uKey + vec3(-.1, .16, .12))), 0.), 380.); col += uKeyCol * s * 5. * step(uBlink, .6); }
  col += emit;
  float fade = smoothstep(uFade.x, uFade.y, q.y) * uAlpha; o = vec4(col * fade, fade);
}`;

const HAIR_VERT = `${POSE}
layout(location=0) in vec3 aWho; layout(location=1) in vec4 aHow; // three guides; their weights, then two numbers of its own
uniform highp sampler2D uGuides; uniform bool uShadow; uniform vec2 uScale, uOff; uniform float uPx, uWide; uniform int uLast;
out vec3 vP, vT; out vec4 vH; // along, open, own number, across
vec4 at(int i) { float z = 1. - aHow.x - aHow.y; ivec3 g = ivec3(aWho + .5); return texelFetch(uGuides, ivec2(i, g.x), 0) * aHow.x + texelFetch(uGuides, ivec2(i, g.y), 0) * aHow.y + texelFetch(uGuides, ivec2(i, g.z), 0) * z; }
vec3 stray(vec3 p, float s) {
  float a = aHow.z * 6.283, b = aHow.w * 6.283, loose = step(.94, fract(aHow.z * 37.));
  p += vec3(sin(a), cos(b), sin(a + b)) * (.006 + (.017 + .050 * loose) * s) * smoothstep(0., .12, s);
  p.xz += (vec2(sin(s * 8. + a * .35 + aWho.x), cos(s * 7. + aWho.x * 1.7))) * .016 * s;
  // A slow draught from one side.
  float w = s * s * smoothstep(0., .4, s); p.x += w * (.050 * sin(uT * .7 + p.y * 1.4 + a * .15) + .018 * sin(uT * 1.9 + p.y * 3. + a)); p.z += w * .03 * sin(uT * .55 + p.y * 1.1 + 1.);
  return p;
}
void main() {
  int i = min(gl_VertexID / 2, uLast), j = min(i + 1, uLast), k = max(i - 1, 0); float s = float(i) / float(uLast), end = 1. - .30 * fract(aHow.z * 53.), side = float(gl_VertexID % 2) * 2. - 1.; vec4 g = at(i);
  vec3 no = vec3(0.), p = pose(stray(g.xyz, s), false, no), a = pose(stray(at(k).xyz, float(k) / float(uLast)), false, no), b = pose(stray(at(j).xyz, float(j) / float(uLast)), false, no);
  vec3 t = normalize(b - a), v = uShadow ? uKey : normalize(vec3(0., 0., 6.5) - p), w = normalize(cross(t, v));
  float wide = max(uWide * (1. - .85 * s * s), uPx * .5) * smoothstep(end, end - .12, s);
  vP = p; vT = t; vH = vec4(s, g.w, aHow.w, side); p += w * side * wide;
  gl_Position = uShadow ? vec4(sun(p), 1.) : lens(p, uScale, uOff);
}`;

const HAIR_FRAG = `${POSE}${LIGHT}
in vec3 vP, vT; in vec4 vH; out vec4 o; uniform bool uShadow; uniform float uAlpha; uniform vec2 uFade;
float gloss(vec3 t, vec3 h, float e) { float d = dot(t, h); return pow(sqrt(max(0., 1. - d * d)), e) * smoothstep(-1., 0., d); }
void main() {
  if (uShadow) { o = vec4(1.); return; }
  vec3 v = normalize(vec3(0., 0., 6.5) - vP), t = normalize(vT), w = normalize(cross(t, v)), n = normalize(cross(w, t) + w * vH.w * .7), b = behind();
  float s = vH.x, own = vH.z, open = vH.y, sh = lit(vP, v * 2., 6, .007);
  vec3 tint = mix(vec3(.42, .32, .24), vec3(.80, .73, .66), smoothstep(.0, .22, s)) * (.78 + .34 * own), u = normalize(vP - uR * vec3(0., .1, 0.));
  tint = mix(tint, vec3(.85, .50, .20), .55 * smoothstep(.62, 1., s)); // it warms toward the ends
  float tl = dot(t, uKey), dif = sqrt(max(0., 1. - tl * tl)) * (.35 + .65 * clamp(dot(u, uKey) * .7 + .45, 0., 1.));
  float tb = dot(t, b), rim = sqrt(max(0., 1. - tb * tb)) * pow(clamp(1. - abs(dot(n, v)) * .4 + dot(u, b) * .6, 0., 1.6), 2.);
  vec3 hk = normalize(uKey + v), hb = normalize(b + v); float sp = (own - .5) * .16;
  vec3 col = tint * (uKeyCol * dif * sh * .62 + uFill * (1.1 + .5 * n.y)) * mix(.28, 1., open);
  col += uKeyCol * (gloss(normalize(t + n * (.10 + sp)), hk, 150.) * .42 + tint * gloss(normalize(t - n * (.14 - sp)), hk, 34.) * .34) * sh * open;
  col += uRim * tint * rim * .85 * open * open + uRim * gloss(normalize(t + n * sp), hb, 60.) * .30 * open;
  vec3 to = uLens - vP; float d2 = dot(to, to); col += tint * GOLD * .05 / (d2 + .08) * open;
  float fade = smoothstep(uFade.x, uFade.y, (transpose(uR) * vP).y) * uAlpha; o = vec4(col * fade, fade);
}`;

async function read() {
  const res = await fetch("/origin/she.bin");
  if (!res.ok || !res.body) throw new Error(`she: ${res.status}`);
  const raw = new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const [count, quads, guides, steps] = new Uint32Array(raw.buffer, 0, 4);
  let at = 16;
  // Differences, low bytes first and high bytes after, as in heads.bin.
  const points = (n: number) => {
    const out = new Float32Array(n * 3);
    for (let k = 0; k < 3; k++, at += n * 2) for (let i = 0, v = 0; i < n; i++) out[i * 3 + k] = ((v = ((v + (raw[at + i] | (raw[at + n + i] << 8))) << 16) >> 16) / 32767) * SCALE;
    return out;
  };
  const at0 = points(count), blink = points(count), more = new Uint8Array(count * 4);
  for (let k = 0; k < 4; k++, at += count) for (let i = 0; i < count; i++) more[i * 4 + k] = raw[at + i];
  const n = quads * 4, corner = new Uint32Array(n), index = new Uint32Array(quads * 6);
  for (let i = 0, v = 0; i < n; i++) corner[i] = v = (v + (raw[at + i] | (raw[at + n + i] << 8) | (raw[at + 2 * n + i] << 16))) & 0xffffff;
  at += n * 3;
  for (let i = 0; i < quads; i++) {
    const [a, b, c, d] = corner.subarray(i * 4, i * 4 + 4);
    index.set([a, b, c, a, c, d], i * 6);
  }
  const line = points(guides * steps), strand = new Float32Array(guides * steps * 4);
  for (let i = 0; i < guides * steps; i++) strand.set([line[i * 3], line[i * 3 + 1], line[i * 3 + 2], raw[at + i] / 255], i * 4);
  return { at: at0, blink, more, index, normal: normals(at0, index), strand, guides, steps };
}

/** Every hair lies among three neighbouring guides. Seven numbers each: the guides, two weights, and two of its own. */
function hairs(strand: Float32Array, guides: number, steps: number, n: number) {
  let s = 9;
  const rnd = () => ((s = (s * 48271) % 2147483647), s / 2147483647), out = new Float32Array(n * 7), mid = Math.floor(steps / 2);
  const gap = (a: number, b: number, i: number) => Math.hypot(...[0, 1, 2].map((k) => strand[(a * steps + i) * 4 + k] - strand[(b * steps + i) * 4 + k]));
  // Neighbours must start together and stay together, or hair would stretch across the parting.
  const near = Array.from({ length: guides }, (_, a) =>
    Array.from({ length: guides }, (_, b) => [gap(a, b, 0) + 0.35 * gap(a, b, mid) + 0.25 * gap(a, b, steps - 1), b])
      .sort((x, y) => x[0] - y[0]).slice(1, 6).filter((x) => x[0] < 0.42).map((x) => x[1]),
  );
  for (let i = 0; i < n; i++) {
    const a = i % guides, b = near[a][Math.floor(rnd() * near[a].length)] ?? a, c = near[a][Math.floor(rnd() * near[a].length)] ?? a;
    let x = rnd(), y = rnd();
    if (x + y > 1) [x, y] = [1 - x, 1 - y];
    out.set([a, b, c, 1 - x - y, x, rnd(), rnd()], i * 7);
  }
  return out;
}

export type SheView = { size: number; offset: [number, number]; yaw: number; turn: [yaw: number, pitch: number]; gaze: [number, number]; blink: number; rig: Rig; fade: [number, number] };

export function she(gl: WebGL2RenderingContext) {
  const small = window.innerWidth < 760, body = program(gl, VERT, FRAG), hair = program(gl, HAIR_VERT, HAIR_FRAG);
  const gone: (() => void)[] = [() => gl.deleteProgram(body.p), () => gl.deleteProgram(hair.p)];
  const buffer = (kind: number, data: ArrayBufferView) => {
    const b = gl.createBuffer();
    gl.bindBuffer(kind, b);
    gl.bufferData(kind, data, gl.STATIC_DRAW);
    gone.push(() => gl.deleteBuffer(b));
  };
  const array = (fill: () => void) => {
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    fill();
    gl.bindVertexArray(null);
    gone.push(() => gl.deleteVertexArray(v));
    return v;
  };
  const field = (i: number, n: number, type: number = gl.FLOAT, norm = false, stride = 0, off = 0, each = 0) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, type, norm, stride, off);
    gl.vertexAttribDivisor(i, each);
  };
  const ball: number[] = [], around: number[] = [];
  for (let i = 0; i <= 40; i++)
    for (let j = 0; j <= 56; j++) {
      const a = (i / 40) * Math.PI, b = (j / 56) * Math.PI * 2, k = i * 57 + j;
      ball.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b));
      if (i < 40 && j < 56) around.push(k, k + 1, k + 57, k + 1, k + 58, k + 57);
    }
  const eyes = array(() => {
    buffer(gl.ARRAY_BUFFER, new Float32Array(ball));
    field(0, 3);
    buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(around));
  });
  const shade = gl.createTexture(), fb = gl.createFramebuffer(), guides = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shade);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADE, SHADE);
  for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.LINEAR);
  for (const q of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, q, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shade, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gone.push(() => gl.deleteTexture(shade), () => gl.deleteTexture(guides), () => gl.deleteFramebuffer(fb));

  const strands = small ? 8000 : 17000;
  let made: { skin: WebGLVertexArrayObject | null; n: number; hair: WebGLVertexArrayObject | null; steps: number } | null = null, dead = false, since = 0;
  read().then((d) => {
    if (dead || gl.isContextLost()) return;
    const skin = array(() => {
      [d.at, d.normal, d.blink].forEach((a, i) => (buffer(gl.ARRAY_BUFFER, a), field(i, 3)));
      buffer(gl.ARRAY_BUFFER, d.more);
      field(3, 4, gl.UNSIGNED_BYTE, true);
      buffer(gl.ELEMENT_ARRAY_BUFFER, d.index);
    });
    const tress = array(() => {
      buffer(gl.ARRAY_BUFFER, hairs(d.strand, d.guides, d.steps, strands));
      field(0, 3, gl.FLOAT, false, 28, 0, 1);
      field(1, 4, gl.FLOAT, false, 28, 12, 1);
    });
    gl.bindTexture(gl.TEXTURE_2D, guides);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, d.steps, d.guides, 0, gl.RGBA, gl.FLOAT, d.strand);
    for (const q of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, q, gl.NEAREST);
    gl.bindTexture(gl.TEXTURE_2D, null);
    made = { skin, n: d.index.length, hair: tress, steps: d.steps };
  }).catch((e) => console.error(e));

  return {
    draw: (w: number, h: number, t: number, still: boolean, v: SheView) => {
      if (!made) return;
      since ||= t;
      const it = made, m = Math.min(w, h), c = Math.cos(v.yaw), s = Math.sin(v.yaw), kl = Math.hypot(...v.rig.key), alpha = still ? 1 : Math.min(1, (t - since) / 1.2);
      const target = gl.getParameter(gl.FRAMEBUFFER_BINDING), R = [c, 0, -s, 0, 1, 0, s, 0, c];
      for (const x of [body, hair]) {
        gl.useProgram(x.p);
        gl.uniformMatrix3fv(x.u("uR"), false, R);
        gl.uniform2f(x.u("uTurn"), ...v.turn);
        gl.uniform1f(x.u("uT"), still ? 0 : t);
        gl.uniform2f(x.u("uScale"), (v.size * 2 * m) / w, (v.size * 2 * m) / h);
        gl.uniform2f(x.u("uOff"), ...v.offset);
        gl.uniform2f(x.u("uFade"), ...v.fade);
        gl.uniform1f(x.u("uAlpha"), alpha);
        gl.uniform3f(x.u("uKey"), v.rig.key[0] / kl, v.rig.key[1] / kl, v.rig.key[2] / kl);
        gl.uniform3f(x.u("uKeyCol"), ...v.rig.keyCol);
        gl.uniform3f(x.u("uRim"), ...v.rig.rim);
        gl.uniform3f(x.u("uFill"), ...v.rig.fill);
        gl.uniform3f(x.u("uLens"), c * LENS[0] + s * LENS[2], LENS[1], c * LENS[2] - s * LENS[0]);
        gl.uniform1i(x.u("uShade"), 2);
      }
      gl.uniform1i(hair.u("uGuides"), 3);
      gl.uniform1i(hair.u("uLast"), it.steps - 1);
      gl.useProgram(body.p);
      gl.uniform3f(body.u("uAccent"), ...v.rig.accent);
      gl.uniform2f(body.u("uGaze"), ...v.gaze);
      gl.uniform1f(body.u("uBlink"), v.blink);
      const solid = (shadow: boolean) => {
        gl.useProgram(body.p);
        gl.uniform1i(body.u("uShadow"), shadow ? 1 : 0);
        gl.uniform1i(body.u("uEyes"), 0);
        gl.bindVertexArray(it.skin);
        gl.drawElements(gl.TRIANGLES, it.n, gl.UNSIGNED_INT, 0);
        if (shadow) return;
        gl.uniform1i(body.u("uEyes"), 1);
        gl.bindVertexArray(eyes);
        gl.drawElementsInstanced(gl.TRIANGLES, around.length, gl.UNSIGNED_SHORT, 0, 2);
      };
      const tress = (shadow: boolean) => {
        gl.useProgram(hair.p);
        gl.uniform1i(hair.u("uShadow"), shadow ? 1 : 0);
        gl.uniform1f(hair.u("uPx"), shadow ? 0.004 : 1 / (v.size * m));
        gl.uniform1f(hair.u("uWide"), (shadow ? 0.006 : 0.0026) * (small ? 1.5 : 1));
        gl.bindVertexArray(it.hair);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, it.steps * 2, shadow ? strands >> 2 : strands);
      };
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, guides);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, SHADE, SHADE);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      solid(true);
      tress(true);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.bindTexture(gl.TEXTURE_2D, shade);
      gl.viewport(0, 0, w, h);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.depthFunc(gl.LEQUAL);
      // First only how near everything is, then the nearest alone is lit.
      gl.colorMask(false, false, false, false);
      solid(false);
      tress(false);
      gl.colorMask(true, true, true, true);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      solid(false);
      tress(false);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, null);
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
