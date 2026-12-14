import { TRUCK, TAXI } from "./cars";
import { NOISE } from "./cosmos";

/* How Meridian City looks: sky, towers, wet street, vehicles, and light in the air. */

const SKY = `
uniform vec3 uSun; uniform highp float uDay, uDrift, uT;
vec3 heaven(vec3 d) {
  float h = max(d.y, 0.), s = max(dot(d, uSun), 0.);
  // Teal on one side of the avenue, magenta on the other; red when the city is lost.
  vec3 low = mix(mix(vec3(.040, .135, .20), vec3(.24, .050, .20), smoothstep(-.55, .55, d.x)), vec3(.40, .045, .045), uDrift * .72);
  vec3 night = mix(low, vec3(.010, .012, .038), pow(smoothstep(0., .62, h), .55));
  vec3 dawn = mix(vec3(1.15, .66, .36), vec3(.80, .60, .58), smoothstep(0., .16, h));
  dawn = mix(dawn, vec3(.24, .44, .58), smoothstep(.10, .75, h));
  dawn += vec3(1., .55, .20) * pow(s, 5.) * .20;
  return mix(night, dawn, uDay);
}
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 neon(float s) { return s < .34 ? vec3(.08, .80, 1.) : s < .62 ? vec3(1., .10, .50) : s < .80 ? vec3(1., .50, .10) : s < .92 ? vec3(.50, .28, 1.) : vec3(.15, 1., .55); }`;

export const VOID_VERT = `out vec2 vP; void main() { vP = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1.; gl_Position = vec4(vP, 0., 1.); }`;
export const VOID_FRAG = `${NOISE}${SKY}
in vec2 vP; uniform mat3 uLook; uniform vec2 uTan; uniform float uA; out vec4 o;
void main() {
  vec3 d = normalize(uLook * vec3(vP * uTan, -1.)), c = heaven(d);
  float k = d.y + .10;
  if (k > 0.) {
    // Long banks of cloud, lit from below by the city, then by the sun.
    vec2 q = vec2(d.x, 1.) / (k * 1.4 + .12);
    float f = fbm(vec3(q.x * .55 + uT * .006, q.y * 1.5, uT * .012)), m = smoothstep(.46, .78, f) * smoothstep(.0, .16, k);
    vec3 under = mix(mix(vec3(.04, .12, .19), vec3(.22, .04, .18), smoothstep(-.5, .5, d.x)), vec3(.36, .04, .03), uDrift * .7);
    c = mix(c, mix(under * (.4 + f), vec3(1.25, .70, .46) * (.55 + f * .7), uDay), m * .75);
  }
  // Searchlights, a long way off.
  for (int i = 0; i < 5; i++) {
    float s = float(i), x = (s - 2.) * .42 + .1 * sin(s * 7.), lean = sin(uT * (.10 + .03 * s) + s * 2.1) * .38;
    float off = d.x / max(-d.z, .1) - x - lean * max(d.y, 0.) * 1.6;
    c += mix(neon(fract(s * .37)), vec3(1., .85, .7), .55) * exp(-abs(off) / (.006 + .028 * max(d.y, 0.))) * exp(-max(d.y, 0.) * 2.6) * .16 * (1. - uDay) * step(0., d.y);
  }
  // Two more rows of city beyond the last one built.
  for (int i = 1; i >= 0; i--) {
    float s = float(i), x = atan(d.x, -d.z) * (26. + 16. * s), id = floor(x), tall = (.035 + .13 * pow(h2(vec2(id, s + 3.)), 2.2)) * (1. + .5 * s);
    tall += .03 * step(.8, h2(vec2(id, 9.))) * step(abs(fract(x) - .5), .04);
    if (d.y < tall && d.z < 0.) {
      vec3 b = heaven(vec3(d.x, .02, d.z)) * mix(.72, .92, uDay) * (s > .5 ? 1. : .74);
      vec2 g = vec2(fract(x) * 9., d.y * 420.); float on = step(.72, h2(floor(g) + id * 13.));
      c = b + mix(vec3(1., .62, .30), vec3(.4, .8, 1.), step(.7, h2(floor(g) + 5.))) * on * .12 * (1. - uDay * .9) * (1. - .5 * s);
    }
  }
  o = vec4(c, 1.) * uA;
}`;

const FOG = `
vec3 haze(vec3 c, vec3 world, vec3 eye) {
  vec3 d = world - eye; float l = length(d); d /= l; d.y = max(d.y, .015);
  float low = exp(-max(world.y, 0.) * .040), thick = mix(.0056, .0040, uDay) * (1. + .9 * low);
  // The mist holds the colour of the signs underneath it.
  vec3 air = heaven(d) + (1. - uDay) * low * mix(mix(vec3(.02, .13, .19), vec3(.22, .03, .15), .5 + .5 * sin(world.z * .045)), vec3(.30, .02, .015), uDrift * .7);
  return mix(c, air, 1. - exp(-l * thick));
}`;

export const BOX_VERT = `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aAt; layout(location=3) in vec4 aSize; layout(location=4) in vec2 aCut;
uniform mat4 uM; uniform float uRise; out vec3 vW, vN, vL; flat out float vKind, vSeed; flat out vec3 vS;
void main() {
  // Seed is the whole part of aSize.w, kind the fraction.
  float seed = floor(aSize.w) / 1000., kind = floor(fract(aSize.w) * 10.), up = clamp(uRise * 1.7 - seed * .7, 0., 1.); up = 1. - pow(1. - up, 3.);
  vec3 l = aP * aSize.xyz; float cut = kind > 1.5 && kind < 4.5 ? 0. : min(.9, .16 * min(aSize.x, aSize.z));
  l.xz -= aCut * cut; if (kind > 4.5) l.xz *= 1. - .42 * aP.y * aP.y;
  vec3 w = aAt.xyz + l; w.y -= (1. - up) * (aAt.w + 30.);
  vW = w; vN = aN; vL = l; vS = aSize.xyz; vKind = kind; vSeed = seed;
  gl_Position = uM * vec4(w, 1.);
}`;

export const BOX_FRAG = `${NOISE}${SKY}${FOG}
in vec3 vW, vN, vL; flat in float vKind, vSeed; flat in vec3 vS; uniform vec3 uEye; uniform bool uMirror; uniform sampler2D uSigns; out vec4 o;

// A real room behind the glass: follow the line of sight to whichever wall it meets.
vec3 room(vec2 f, vec2 size, vec3 d, vec2 id, float s, float lit) {
  vec3 p = vec3(f * size, 0.), box = vec3(size, 3.6), t = (mix(vec3(0.), box, step(0., d)) - p) / (d + vec3(1e-5)); t.z = box.z / max(d.z, .02);
  float k = min(t.x, min(t.y, t.z)), a = h2(id + s * 70.), b = h2(id * 1.7 + s * 31.); vec3 h = p + d * k, u = h / box;
  vec3 lamp = b < .62 ? vec3(1., .64, .32) : b < .84 ? vec3(.50, .80, 1.) : b < .95 ? vec3(1., .32, .62) : vec3(.4, 1., .75), c;
  if (k == t.y) c = d.y > 0. ? lamp * (.35 + 2.6 * smoothstep(.16, .10, abs(u.x - .5)) * step(.2, u.z) * step(u.z, .8)) : vec3(.16, .13, .11) * lamp;
  else if (k == t.x) c = lamp * (.22 + .40 * u.y) * (.8 + .2 * step(.5, fract(u.z * 3.)));
  else {
    c = lamp * (.26 + .42 * u.y);
    // Shelves, a picture that glows, or somebody standing there.
    c *= mix(1., .35 + .65 * step(.35, fract(u.x * 5. + floor(u.y * 4.) * .37)), step(.6, a) * step(u.y, .7));
    vec2 q = u.xy - vec2(.3 + .4 * a, .52); c = mix(c, neon(fract(a * 9.)) * 1.5, step(abs(q.x), .16) * step(abs(q.y), .13) * step(b, .22));
    vec2 m = vec2((u.x - .25 - .5 * b) * size.x, u.y * size.y); float body = max(step(length((m - vec2(0., 1.0)) / vec2(.26, .62)), 1.), step(length(m - vec2(0., 1.72)), .17));
    c *= 1. - .88 * body * step(.80, a);
  }
  return c * exp(-u.z * .5) * lit;
}

// Advertising that never stops.
vec3 advert(vec2 u, vec2 size, float s) {
  vec2 cell = size * 5.5, g = (floor(u * cell) + .5) / cell, f = fract(u * cell); vec3 a = neon(fract(s * 7.)), b = neon(fract(s * 7. + .4)), c; float kind = fract(s * 23.);
  float dots = mix(smoothstep(.5, .30, length(f - .5)) * 1.6, 1., smoothstep(.25, .6, fwidth(u.x * cell.x)));
  if (kind < .5) {
    float row = floor(fract(s * 53.) * 8.), wide = size.x / size.y / 4., across = fract(u.x * wide + uT * .05);
    vec2 at = vec2((mod(row, 2.) + across) * .5, .5 + (floor(row / 2.) + clamp((.5 - u.y) * 1.5 + .5, .02, .98)) * .125);
    float w = textureLod(uSigns, at, 1.).r; c = mix(b * .10, mix(a, vec3(1.), .35) * 1.3, w) + a * .3 * step(.94, abs(u.y * 2. - 1.));
  } else if (kind < .75) {
    float r = length((g - .5) * vec2(size.x / size.y, 1.)); bool orb = r < .34;
    c = (orb ? a * 1.2 : b * .25) * (.45 + .55 * step(.42, fract(g.y * 9. - uT * .15 + (orb ? 0. : .5))));
  } else {
    float bar = h2(vec2(floor(g.x * 14.), floor(uT * 2.5) + s * 10.)); c = mix(a, b, g.y) * step(g.y, .12 + .8 * bar) * 1.1 + a * .06;
  }
  return c * dots * (.85 + .15 * sin(u.y * 40. - uT * 6.));
}

void main() {
  if (uMirror && vW.y < 0.) discard;
  float s = vSeed, kind = vKind, dark = 1. - uDay; vec3 n = normalize(vN), v = normalize(uEye - vW), c, glow = vec3(0.);
  float sun = max(dot(n, normalize(uSun + vec3(0., .25, 0.))), 0.);
  // With the agents adrift some blocks turn to alarm red, and others black out and come back.
  float bad = uDrift * step(.42, fract(s * 61.)), power = 1. - uDrift * .85 * step(.42, h2(vec2(s * 91., floor(uT * (.5 + s * 2.) + s * 40.))));
  vec3 alarm = vec3(1., .07, .035);
  // What the street throws up the walls.
  float tone = noise(vec3(vW.z * .055, vW.y * .03, sign(vW.x) * 4.));
  vec3 wash = mix(mix(vec3(.04, .50, .72), vec3(.85, .07, .42), smoothstep(.35, .62, tone)), vec3(.75, .05, .03), uDrift * .7) * (.30 + 1.1 * exp(-max(vW.y, 0.) * .045)) * dark;
  bool x = abs(n.x) > .75, side = abs(n.y) < .5, corner = side && !x && abs(n.z) < .75;

  if (kind > 3.5 && kind < 4.5) c = mix(neon(fract(s * 17.)), alarm, bad) * 2.1 * power * mix(1., .25, uDay);
  else if (kind > 2.5 && kind < 3.5) {
    vec2 e = x ? vec2(vL.z / vS.z, vS.z) : vec2(vL.x / vS.x, vS.x), u = vec2((x ? -sign(n.x) : sign(n.z)) * e.x + .5, vL.y / vS.y), m = min(u, 1. - u) * vec2(e.y, vS.y);
    c = vec3(.02) + wash * .12;
    if (side && e.y > 1. && min(m.x, m.y) > .22) c = mix(advert(u, vec2(e.y, vS.y), s), vec3(1., .06, .04) * (.5 + .5 * step(.5, fract(u.y * 6. + u.x * 2. - uT))), bad * .85) * power * mix(1.25, .5, uDay);
  } else if (kind > 1.5 && kind < 2.5) {
    vec3 a = mix(neon(fract(s * 17.)), alarm, bad * .9); c = a * .5 * power * dark + .02;
    if (abs(n.z) > .5) {
      vec2 u = vec2(sign(n.z) * vL.x / vS.x + .5, 1. - vL.y / vS.y), at = vec2((floor(fract(s * 37.) * 8.) + clamp(u.x, .02, .98)) / 8., clamp(u.y, .005, .995) * .5);
      float w = texture(uSigns, at).r, near = textureLod(uSigns, at, 3.5).r, buzz = .86 + .14 * step(.06, fract(sin(floor(uT * 11.) + s * 99.) * 43.));
      c = vec3(.012) + (mix(a, vec3(1.), .42) * smoothstep(.3, .7, w) * 2. + a * near * .75) * power * buzz * mix(1., .4, uDay);
    }
  } else {
    float st = fract(s * 31.); bool bare = kind > .5 && kind < 1.5;
    vec3 stuff = bare ? vec3(.10, .10, .115) : mix(vec3(.115, .12, .14), vec3(.16, .125, .115), fract(s * 13.));
    vec3 pale = bare ? vec3(.26, .26, .28) : mix(vec3(.34, .35, .40), vec3(.48, .39, .35), fract(s * 13.));
    float grime = .62 + .55 * fbm(vec3(vW.xz * .22, vW.y * .07)) - .18 * noise(vec3(vW.xz * 2.2, vW.y * .18));
    vec3 day = vec3(.40, .46, .56) + vec3(1.5, .95, .55) * sun, night = vec3(.11, .14, .22) + wash * 1.7, wall = mix(stuff * night, pale * day, uDay) * grime;
    c = wall;
    if (bare) {
      if (side) c *= .72 + .28 * smoothstep(.10, .16, abs(fract((x ? vL.z : vL.x) * .7) - .5));
      // A red lamp at the top of every mast.
      if (vS.x < .6 && vS.y > 5. && vL.y > vS.y - .6) glow = vec3(2.4, .10, .05) * (.25 + .75 * step(.6, fract(uT * .45 + s * 5.)));
    } else if (corner) {
      if (fract(s * 43.) > .66) glow = mix(neon(fract(s * 5.)), alarm, bad) * 1.3 * power * mix(1., .12, uDay) * step(.06, fract(vL.y / 6.4));
    } else if (side) {
      float wide = (x ? vS.z : vS.x) - 1.6, want = st < .38 ? 2.1 : st < .74 ? 3.0 : 1.5, bays = max(1., floor(wide / want)), W = wide / bays, H = 3.2;
      vec2 g = vec2(((x ? vL.z : vL.x) + wide * .5) / W, vL.y / H), id = floor(g), f = fract(g); bool within = id.x >= 0. && id.x < bays;
      float far = max(fwidth(g.x), fwidth(g.y)), near = smoothstep(.62, .20, far), soft = clamp(far, .004, .2);
      // Three ways of building: sheet glass, flats with balconies, and ribbed machine halls.
      vec4 b = st < .38 ? vec4(.035, .965, .13, .97) : st < .74 ? vec4(.16, .84, .34, .88) : vec4(.24, .76, .08, .94);
      float pane = smoothstep(b.x - soft, b.x + soft, f.x) * smoothstep(b.y + soft, b.y - soft, f.x) * smoothstep(b.z - soft, b.z + soft, f.y) * smoothstep(b.w + soft, b.w - soft, f.y) * float(within);
      float full = (b.y - b.x) * (b.w - b.z), on = step(st < .38 ? .52 : st < .74 ? .58 : .70, h2(id + s * 170.)); if (st < .38) on = max(on, step(.82, h2(vec2(id.y, s * 90.))));
      vec3 d = x ? vec3(-v.z, -v.y, abs(v.x)) : vec3(-v.x, -v.y, abs(v.z)), inside = near > .01 ? room(f, vec2(W, H), d, id, s, on) : vec3(0.);
      if (st >= .38 && st < .74) {
        // Curtains half drawn, a rail in front, a cooling unit under the sill.
        inside *= mix(1., .5, step(h2(id + 4.) * .8, abs(f.x - .5) * 2.) * step(.3, h2(id + 8.)));
        float rail = step(f.y, .30) * step(.04, f.x) * step(f.x, .96) * float(within), bars = step(.5, fract(f.x * 14.));
        c = mix(c, wall * mix(1.5, .55, bars) * (f.y > .27 ? 1.8 : 1.), rail * near * step(.4, h2(vec2(id.x, s * 7.))));
        vec2 u = f - vec2(.80, .20); if (h2(id + 21.) > .72 && within) c = mix(c, stuff * night * 2.2 * (.6 + .4 * step(.5, fract(f.y * 40.))), step(abs(u.x), .12) * step(abs(u.y), .09) * near);
        c *= 1. - .55 * smoothstep(.10, 0., 1. - f.y) * near;
      } else if (st >= .74) c *= mix(1., .45 + .9 * smoothstep(.10, .20, abs(f.x - .5) * 2. - .62), near);
      else c *= 1. - .5 * near;
      vec3 lamp = mix(vec3(1., .66, .36), vec3(.55, .8, 1.), step(.72, fract(s * 77.)));
      vec3 rooms = mix(lamp * full * on * .34, inside * pane, near) * power; rooms = mix(rooms, dot(rooms, vec3(.5)) * alarm * 1.5, bad * .8);
      // Glass gives back the sky, and at night the signs across the street.
      vec3 r = reflect(-v, n), echo = heaven(vec3(r.x, abs(r.y), r.z)); float fres = .05 + .75 * pow(1. - max(dot(n, v), 0.), 4.);
      float gl = noise(vec3(vW.z * .16 + r.z * 9., vW.y * .10 + r.y * 7., s * 40.)); echo += mix(neon(fract(floor(gl * 9.) * .37)), alarm, uDrift * .6) * pow(gl, 5.) * 2.6 * dark;
      float glass = mix(full, pane, near); c = mix(c, mix(vec3(.008, .010, .016), vec3(.05, .07, .09), uDay), glass);
      c += rooms * mix(1.25, .30, uDay) + echo * fres * glass * mix(.8, 1.1, uDay);
      // A seam of light every so many floors.
      glow += mix(neon(fract(s * 5.)), alarm, bad) * step(.93, h2(vec2(id.y, s * 300.))) * smoothstep(.07 + soft, .07, abs(f.y - .05)) * 1.5 * power * mix(1., .12, uDay);
    } else c = mix(stuff * night * .8, pale * day * .8, uDay) * grime * (.7 + .3 * step(.06, fract(vL.x * .4)) * step(.06, fract(vL.z * .4)));
    c *= mix(1., .7 + .3 * smoothstep(0., 30., vW.y), uDay);
  }
  o = vec4(haze(c + glow, vW, uEye), 1.);
}`;

export const GROUND_VERT = `uniform mat4 uM; uniform vec3 uEye; uniform float uRise; out vec3 vW;
void main() { vec2 p = vec2(gl_VertexID & 1, (gl_VertexID >> 1) & 1) * 2. - 1.; vW = vec3(p.x * 700., (uRise - 1.) * 60., uEye.z + p.y * 700.); gl_Position = uM * vec4(vW, 1.); }`;
export const GROUND_FRAG = `${NOISE}${SKY}${FOG}
in vec3 vW; uniform vec3 uEye; uniform vec2 uRes; uniform sampler2D uEcho; uniform float uMirrored; out vec4 o;
void main() {
  vec3 v = normalize(uEye - vW); float l = length(uEye - vW), road = smoothstep(11.6, 11.4, abs(vW.x));
  float wet = smoothstep(.38, .66, fbm(vec3(vW.xz * .13, 0.))), grit = noise(vec3(vW.xz * 5., 1.));
  vec3 c = mix(vec3(.012, .013, .019), vec3(.17, .165, .17), uDay) * (.7 + .6 * grit);
  if (road < .5) { vec2 t = fract(vW.xz * .5); c *= mix(.6, 1.25, step(.04, t.x) * step(.04, t.y)); }
  // Painted lines, a crossing at each side street, and the lane lights set in the road.
  float z = mod(12. - vW.z, 95.), cross = step(47., z) * step(z, 51.) * step(.5, fract(vW.x * .55));
  c += road * max(smoothstep(.12, .08, abs(abs(vW.x) - 5.8)) * step(.5, fract(vW.z * .12)), cross) * (.5 + .5 * grit) * mix(vec3(.16, .15, .14), vec3(.38), uDay);
  float guide = smoothstep(.10, .04, abs(abs(vW.x) - 11.2)) + smoothstep(.08, .03, abs(vW.x)) * step(.35, fract(vW.z * .09 - uT * .9));
  // Rain rings, close to.
  vec2 rp = vW.xz * 1.3, ri = floor(rp); float rt = fract(uT * 1.1 + h2(ri)), rr = length(fract(rp) - .5 - (vec2(h2(ri + 3.), h2(ri + 7.)) - .5) * .4);
  float ring = sin((rr - rt * .45) * 60.) * smoothstep(.06, 0., abs(rr - rt * .45)) * (1. - rt) * smoothstep(70., 20., l);
  // The whole city again, upside down, drawn out long by the wet.
  vec2 uv = gl_FragCoord.xy / uRes, bend = (vec2(noise(vec3(vW.xz * 1.7, uT * .4)), noise(vec3(vW.zx * 1.1, uT * .5))) - .5) * vec2(.010, .030) * (1.6 - wet) + ring * .006;
  vec3 e = vec3(0.); for (int i = 0; i < 7; i++) { float k = float(i) / 6. - .5; e += min(texture(uEcho, uv + bend + vec2(0., k * mix(.11, .022, wet))).rgb, vec3(5.)); } e /= 7.;
  c += e * (mix(.10, .55, pow(1. - max(v.y, 0.), 2.5)) + .30 * wet) * mix(1.5, .55, uDay) * mix(.55, 1., road) * uMirrored;
  c += guide * road * mix(vec3(.08, .85, 1.), vec3(1., .10, .05), uDrift) * (1. - uDay * .85) * 1.1;
  o = vec4(haze(c, vW, uEye), 1.);
}`;

/* One flight rule for body, lamps and trails alike, so the light never leaves the car. */
const LANE = `
layout(location=2) in vec4 aLane; layout(location=3) in vec4 aCar; // x y z heading, then: cross street?, seed, its z, kind
uniform mat4 uM; uniform vec3 uEye; uniform highp float uT, uDrift; uniform float uRise;
float sway(float k) { float s = aCar.y * 60.; return sin(uT * (.9 + aCar.y) + s + k) * .6 + sin(uT * (1.9 + aCar.y * 2.) + s * 2.3 + k * 1.7) * .4; }
vec3 flight(vec3 p, out mat3 turn) {
  float along = aLane.w, wild = uDrift * uDrift * (.35 + .65 * step(.4, fract(aCar.y * 13.)));
  float yaw = wild * sway(1.) * .9 + .03 * sway(1.), roll = wild * sway(3.) * 1.1 + .09 * sway(0.), tip = wild * sway(5.) * .5 - .03;
  float cy = cos(yaw), sy = sin(yaw), cr = cos(roll), sr = sin(roll), ct = cos(tip), st = sin(tip);
  turn = mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(1., 0., 0., 0., ct, st, 0., -st, ct) * mat3(cr, sr, 0., -sr, cr, 0., 0., 0., 1.);
  turn = mat3(-along, 0., 0., 0., 1., 0., 0., 0., -along) * turn;
  vec3 at = vec3(aLane.x + .35 * sway(4.), aLane.y + .28 * sway(0.), aLane.z) + wild * vec3(sway(2.) * 6., sway(4.) * 6., 0.);
  if (aCar.x > .5) {
    // Cross traffic keeps to the side streets.
    at = vec3(at.z, at.y, aCar.z + at.x); turn = mat3(0., 0., -1., 0., 1., 0., 1., 0., 0.) * turn;
  }
  at.y -= (1. - uRise) * 90.;
  return at + turn * p;
}
bool lorry() { return abs(aCar.w - ${TRUCK}.) < .5; }
float nose() { return lorry() ? 3.9 : 2.7; }`;

export const CAR_VERT = `
layout(location=0) in vec4 aP; layout(location=1) in vec3 aN; ${LANE}
out vec3 vW, vN, vO; flat out float vSeed, vType; flat out int vMat;
void main() { mat3 r; vW = flight(aP.xyz, r); vN = r * aN; vO = aP.xyz; vMat = int(aP.w + .5); vSeed = aCar.y; vType = aCar.w; gl_Position = uM * vec4(vW, 1.); }`;
export const CAR_FRAG = `${NOISE}${SKY}${FOG}
in vec3 vW, vN, vO; flat in float vSeed, vType; flat in int vMat; uniform vec3 uEye; uniform bool uMirror; out vec4 o;
// What polished metal sees down here: sky above, and the signs sliding by on both sides.
vec3 around(vec3 r) {
  vec3 c = heaven(normalize(vec3(r.x, abs(r.y) + .05, r.z))); float dark = 1. - uDay;
  float k = noise(vec3(r.z * 5. + vW.z * .22, r.y * 9., sign(r.x) * 3. + vW.y * .1)), side = smoothstep(.15, .55, abs(r.x)) * smoothstep(.75, .25, abs(r.y));
  c += mix(neon(fract(floor(k * 11. + vW.z * .03) * .37)), vec3(1., .08, .04), uDrift * .55) * pow(k, 3.5) * 4.2 * side * dark;
  c += mix(mix(vec3(.04, .42, .60), vec3(.60, .06, .34), .5 + .5 * sin(vW.z * .045)), vec3(.6, .04, .03), uDrift * .7) * smoothstep(.1, -.8, r.y) * .8 * dark;
  return c;
}
void main() {
  if (uMirror && vW.y < 0.) discard;
  vec3 n = normalize(vN), v = normalize(uEye - vW), c; if (dot(n, v) < 0.) n = -n; vec3 r = reflect(-v, n), q = vO;
  float s = fract(vSeed * 7.3), fr = pow(1. - max(dot(n, v), 0.), 4.), dark = 1. - uDay, lines = smoothstep(.035, .012, fwidth(q.z) + fwidth(q.y));
  bool truck = abs(vType - ${TRUCK}.) < .5, taxi = abs(vType - ${TAXI}.) < .5; int m = vMat; vec3 thrust = mix(vec3(.20, .85, 1.), vec3(1., .22, .06), uDrift);
  // A lorry's windscreen is let into its body.
  if (truck && m == 0 && q.z < -2.45 && q.y > .42 && q.y < 1.22 && (abs(q.x) < 1.02 || q.z > -3.35)) m = 1;
  if (m == 0) {
    vec3 paint = taxi ? vec3(.80, .44, .04) : truck ? mix(vec3(.20, .22, .25), vec3(.36, .10, .06), step(.6, s)) : s < .28 ? vec3(.62, .62, .64) : s < .52 ? vec3(.025, .028, .038) : s < .68 ? vec3(.50, .05, .04) : s < .84 ? vec3(.04, .20, .28) : vec3(.20, .09, .32);
    if (taxi && q.y > -.05 && q.y < .07) paint = mix(vec3(.02), paint, step(.5, fract(q.z * 3.)));
    // Where the panels meet.
    float gap;
    if (truck) gap = min(abs(fract(q.z * .72) - .5) / .72, abs(q.y - 1.55));
    else {
      gap = min(abs(q.z + .95), abs(q.z - .75)) + step(.36, q.y);
      gap = min(gap, abs(q.y - .17 - .03 * q.z) + step(q.z, -2.) + step(2.1, q.z));
      gap = min(gap, abs(abs(q.x) - .52) + step(q.y, .1) + step(-1.1, q.z));
    }
    float seam = smoothstep(.022, .008, gap) * lines; paint *= 1. - .85 * seam;
    vec3 amb = mix(vec3(.10, .12, .18), vec3(.50, .52, .56), uDay) + vec3(1.2, .75, .40) * uDay * max(dot(n, uSun), 0.);
    amb += mix(mix(vec3(.05, .40, .55), vec3(.55, .06, .32), .5 + .5 * sin(vW.z * .045)), vec3(.5, .04, .02), uDrift * .7) * dark * (.55 - .45 * n.y);
    c = paint * amb + around(r) * (.10 + .75 * fr) * (1. - .7 * seam) * mix(vec3(1.), paint * 2.5, .25);
    if (!truck) c += thrust * smoothstep(.016, .006, abs(q.y + .16)) * step(abs(q.z), 1.) * step(.9, abs(q.x)) * 1.6 * lines * mix(1., .4, uDay); // a hairline of light along the flank
    else if (abs(q.x) > 1.3 && q.z > -1.4 && q.z < 3.5 && q.y > .05 && q.y < 1.4) {
      // Its side is for rent.
      float w = step(.45, fract(q.z * .63 + q.y * .6 - uT * .25));
      c = mix(c, mix(neon(s), mix(neon(fract(s + .4)), vec3(1., .1, .05), uDrift), w) * (.35 + .65 * w) * 1.1 * (.7 + .3 * step(.4, fract(q.y * 9.))) * mix(1., .4, uDay), .9);
    }
  } else if (m == 1) {
    // Smoked glass, with somebody's instruments lit inside.
    float dash = smoothstep(.30, .05, length(q.xy - vec2(0., .48))) * smoothstep(.1, -.7, q.z);
    c = vec3(.010, .012, .018) + around(r) * (.14 + .85 * fr) + thrust * dash * .35 * dark + vec3(1., .55, .25) * .05 * dark;
    if (taxi) c *= .35 + .65 * smoothstep(.02, .04, min(abs(q.z - .45), abs(abs(q.x) - .60) + step(q.y, 1.)));
  } else if (m == 2) c = vec3(3.4, 3.2, 2.9);
  else if (m == 3) c = vec3(3.2, .16, .07);
  else if (m == 4) c = thrust * 2.5;
  else if (m == 5) c = vec3(.02) + around(r) * .10;
  else c = vec3(2.2, 1.4, .3);
  o = vec4(haze(c, vW, uEye), 1.);
}`;

export const LAMP_VERT = `${LANE}
uniform float uPx; out vec3 vC;
void main() {
  mat3 r; bool tail = gl_VertexID == 1; vec3 p = flight(vec3(0., 0., (nose() + .05) * (tail ? 1. : -1.)), r), v = uEye - p; float l = length(v);
  float facing = max(dot(r * vec3(0., 0., tail ? 1. : -1.), v / l), 0.);
  gl_Position = uM * vec4(p, 1.);
  gl_PointSize = clamp(uPx * 2.3 / gl_Position.w, 2., uPx * .11);
  vC = (tail ? vec3(1., .09, .04) : mix(vec3(1., .88, .72), vec3(1., .40, .26), uDrift * .6)) * (.12 + .88 * facing * facing) * exp(-l * .0045) * smoothstep(6., 34., l);
}`;
export const LAMP_FRAG = `in vec3 vC; uniform float uDay; out vec4 o;
void main() { float d = length(gl_PointCoord - .5) * 2.; o = vec4(vC * (exp(-d * d * 16.) * 1.9 + pow(max(0., 1. - d), 3.) * .30) * mix(1., .4, uDay), 0.); }`;

/* Light that hangs in the wet air: a beam ahead of each car, a streak behind each thruster. */
export const TRAIL_VERT = `${LANE}
out vec2 vU; out vec3 vC;
void main() {
  int b = gl_VertexID / 6, i = gl_VertexID % 6; vec2 u = vec2(i == 1 || i == 2 || i == 4 ? 1. : 0., i == 2 || i == 4 || i == 5 ? 1. : 0.);
  mat3 r; bool beam = b == 0;
  vec3 p0 = beam ? vec3(0., 0., -nose()) : vec3((b == 1 ? -1. : 1.) * (lorry() ? 1.75 : 1.24), -.12, lorry() ? 3.6 : 2.7), p1 = beam ? vec3(0., -1.4, -nose() - 15.) : p0 + vec3(0., 0., 4.5 + 4. * fract(aCar.y * 31.));
  vec3 a = flight(p0, r), c = flight(p1, r), at = mix(a, c, u.x), v = uEye - at, w = cross(c - a, v); float l = length(v), thin = length(w) / (length(c - a) * l);
  at += normalize(w + 1e-5) * (u.y - .5) * (beam ? mix(.9, 5.2, u.x) : mix(.42, .10, u.x));
  vU = u; vC = (beam ? mix(vec3(.75, .85, 1.), vec3(1., .35, .22), uDrift * .6) * .13 : mix(vec3(.16, .72, 1.), vec3(1., .20, .06), uDrift) * .95) * smoothstep(.02, .22, thin) * exp(-l * .010) * smoothstep(3., 12., l);
  gl_Position = uM * vec4(at, 1.);
}`;
export const TRAIL_FRAG = `in vec2 vU; in vec3 vC; uniform float uDay; out vec4 o;
void main() { float e = max(0., 1. - abs(vU.y * 2. - 1.)); o = vec4(vC * e * e * pow(max(0., 1. - vU.x), 1.8) * mix(1., .25, uDay), 0.); }`;
