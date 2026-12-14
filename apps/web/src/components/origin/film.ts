import { program, quality } from "./gl";

/* Origin's camera: everything is drawn in high dynamic range, bright parts bleed
   light into their surroundings, and the result is graded for the screen. */

const QUAD = `out vec2 uv; void main() { uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;

const DOWN = `in vec2 uv; uniform sampler2D uTex; uniform vec2 uPx; uniform float uThr; out vec4 o;
vec3 s(vec2 d) { vec3 c = min(texture(uTex, uv + d * uPx).rgb, 24.); return uThr > 0. ? c * smoothstep(uThr, uThr + .7, max(c.r, max(c.g, c.b))) : c; }
void main() { o = vec4((s(vec2(0.)) * 4. + s(vec2(-1.)) + s(vec2(1.)) + s(vec2(1., -1.)) + s(vec2(-1., 1.))) / 8., 1.); }`;

const UP = `in vec2 uv; uniform sampler2D uTex; uniform vec2 uPx; out vec4 o;
vec3 s(float x, float y) { return texture(uTex, uv + vec2(x, y) * uPx).rgb; }
void main() { o = vec4((s(-2., 0.) + s(2., 0.) + s(0., 2.) + s(0., -2.) + 2. * (s(-1., 1.) + s(1., 1.) + s(1., -1.) + s(-1., -1.))) / 12., 1.); }`;

const GRADE = `in vec2 uv; uniform sampler2D uTex, uBloom; uniform float uKnee, uAmt, uT, uWave, uWaveAmt, uAspect; uniform vec2 uAt; out vec4 o;
void main() {
  // The shock front bends the light it passes through.
  vec2 d = (uv - uAt) * vec2(uAspect, 1.); float r = length(d) + 1e-4;
  float bend = exp(-pow((r - uWave) / .07, 2.)) * uWaveAmt;
  vec2 k = d / r / vec2(uAspect, 1.) * bend;
  vec3 c = vec3(texture(uTex, uv - k * .060).r, texture(uTex, uv - k * .050).g, texture(uTex, uv - k * .040).b);
  c += texture(uBloom, uv - k * .05).rgb * uAmt;
  // Leave ordinary tones alone and roll off only what is brighter than the screen can show.
  float top = 1. - uKnee;
  c = min(c, uKnee) + top * (1. - exp(-max(c - uKnee, 0.) / top * .6));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uT) * 43758.5453) - .5) / 160.;
  o = vec4(c, 1.);
}`;

const LEVELS = 6;

export function film(gl: WebGL2RenderingContext) {
  const hdr = gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float");
  const format = hdr ? gl.RGBA16F : gl.RGBA8, type = hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
  const most = Math.min(4, (gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES) as Int32Array)?.[0] ?? 0);
  const down = program(gl, QUAD, DOWN), up = program(gl, QUAD, UP), grade = program(gl, QUAD, GRADE);
  const none = gl.createVertexArray();
  const shot = gl.createFramebuffer(), color = gl.createRenderbuffer(), depth = gl.createRenderbuffer();
  const target = () => ({ fb: gl.createFramebuffer(), tex: gl.createTexture(), w: 0, h: 0 });
  const full = target(), mips = Array.from({ length: LEVELS }, target);
  let W = 0, H = 0, samples = -1;

  const size = (t: typeof full, w: number, h: number) => {
    t.w = Math.max(1, w);
    t.h = Math.max(1, h);
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, t.w, t.h, 0, gl.RGBA, type, null);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
  };

  return {
    ready: () => down.ready() && up.ready() && grade.ready(),
    begin: (w: number, h: number) => {
      const want = Math.min(most, quality().samples);
      if (w !== W || h !== H || want !== samples) {
        samples = want;
        W = w;
        H = h;
        gl.bindRenderbuffer(gl.RENDERBUFFER, color);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, w, h);
        gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
        gl.bindFramebuffer(gl.FRAMEBUFFER, shot);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
        size(full, w, h);
        mips.forEach((m, i) => size(m, w >> (i + 1), h >> (i + 1)));
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, shot);
      gl.viewport(0, 0, w, h);
      gl.depthMask(true);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    },
    /** `wave` is the radius of the shock front in screen heights; `at` its centre in clip space. */
    end: (t: number, bloom: number, at: [number, number], knee: number, wave = 0, waveAmount = 0) => {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, shot);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, full.fb);
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindVertexArray(none);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.activeTexture(gl.TEXTURE0);
      const pass = (from: typeof full, to: typeof full) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb);
        gl.viewport(0, 0, to.w, to.h);
        gl.bindTexture(gl.TEXTURE_2D, from.tex);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      gl.useProgram(down.p);
      mips.forEach((m, i) => {
        const from = i ? mips[i - 1] : full;
        gl.uniform2f(down.u("uPx"), 1 / from.w, 1 / from.h);
        gl.uniform1f(down.u("uThr"), i ? 0 : 0.78);
        pass(from, m);
      });
      gl.useProgram(up.p);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = LEVELS - 1; i > 0; i--) {
        gl.uniform2f(up.u("uPx"), 0.5 / mips[i].w, 0.5 / mips[i].h);
        pass(mips[i], mips[i - 1]);
      }
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      gl.useProgram(grade.p);
      gl.bindTexture(gl.TEXTURE_2D, full.tex);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, mips[0].tex);
      gl.uniform1i(grade.u("uTex"), 0);
      gl.uniform1i(grade.u("uBloom"), 1);
      gl.uniform1f(grade.u("uKnee"), knee);
      gl.uniform1f(grade.u("uAmt"), bloom);
      gl.uniform1f(grade.u("uT"), t % 10);
      gl.uniform1f(grade.u("uWave"), wave);
      gl.uniform1f(grade.u("uWaveAmt"), waveAmount);
      gl.uniform1f(grade.u("uAspect"), W / H);
      gl.uniform2f(grade.u("uAt"), at[0] * 0.5 + 0.5, at[1] * 0.5 + 0.5);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE0);
    },
    dispose: () => {
      for (const t of [full, ...mips]) {
        gl.deleteFramebuffer(t.fb);
        gl.deleteTexture(t.tex);
      }
      gl.deleteFramebuffer(shot);
      gl.deleteRenderbuffer(color);
      gl.deleteRenderbuffer(depth);
      gl.deleteVertexArray(none);
    },
  };
}
