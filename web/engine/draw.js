import { NB, NL, progs } from './shaders.js';
import { calm, gl } from './stage.js';
import { world } from './world.js';

/* ---------- Light ---------- */
export const Lp = new Float32Array(NL * 4),
  Lc = new Float32Array(NL * 4),
  Bb = new Float32Array(NB * 4);
export const flick = (s, a = 0.08) =>
  calm
    ? 1
    : 1 +
      a *
        (Math.sin(world.time * 9.1 + s * 5) * 0.4 +
          Math.sin(world.time * 5.3 + s * 11) * 0.35 +
          Math.sin(world.time * 14.7 + s * 3) * 0.25);
export let mood = {
  amb: [0.02, 0.03, 0.06],
  moon: [0.03, 0.04, 0.07],
  aur: [0, 0, 0],
  fog: [0.02, 0.04, 0.07],
  s0: [0.004, 0.009, 0.025],
  s1: [0.02, 0.05, 0.08],
  aurora: 1
};
// x, height above the ground, depth, reach, colour; half-width makes it a window; cast makes everything standing throw a shadow
export const light = (x, y, z, r, c, hw = 0, cast = 0) =>
  world.lights.push({ p: [x, y, z, r], c: [...c, hw], cast, w: (c[0] + c[1]) * r });
export function use(name) {
  const g = progs[name];
  gl.useProgram(g.p);
  if (g.frame === world.frame) return g.u;
  g.frame = world.frame;
  const u = g.u;
  u.uT && gl.uniform1f(u.uT, calm && name !== 'flake' ? 0 : world.time);
  u.uV && gl.uniform4f(u.uV, world.view.x, world.view.y, world.view.w, world.view.h);
  u.uN && gl.uniform1i(u.uN, world.lights.length);
  u.uNS && gl.uniform1i(u.uNS, world.nCast);
  u.uLp && gl.uniform4fv(u.uLp, Lp);
  u.uLc && gl.uniform4fv(u.uLc, Lc);
  u.uAmb && gl.uniform3fv(u.uAmb, mood.amb);
  u.uAur && gl.uniform3fv(u.uAur, mood.aur);
  u.uMoon && gl.uniform3fv(u.uMoon, mood.moon);
  u.uNB && gl.uniform1i(u.uNB, world.casters.length);
  u.uB && gl.uniform4fv(u.uB, Bb);
  u.uHt && gl.uniform1i(u.uHt, 3);
  u.uSh && gl.uniform1i(u.uSh, 4);
  u.uM && gl.uniform1i(u.uM, 5);
  u.uNz && gl.uniform1i(u.uNz, 6);
  u.uA && gl.uniform1i(u.uA, 0);
  u.uG && gl.uniform1i(u.uG, 1);
  u.uE && gl.uniform1i(u.uE, 2);
  u.uFc && gl.uniform3fv(u.uFc, mood.fog);
  return u;
}
export const tri = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4),
  tex = t =>
    t.forEach((x, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, x);
    });
export function maskTex(m) {
  gl.activeTexture(gl.TEXTURE5);
  if (!m.t) {
    m.t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, m.t);
    for (const [a, b] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
    ])
      gl.texParameteri(gl.TEXTURE_2D, a, b);
    m.dirty = true;
  } else gl.bindTexture(gl.TEXTURE_2D, m.t);
  if (m.dirty) {
    m.dirty = false;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, m.w, m.h, 0, gl.RED, gl.UNSIGNED_BYTE, m.d);
  }
}
export function draw(s, x, y, o = {}) {
  gl.activeTexture(gl.TEXTURE0);
  s.up();
  const u = use('sheet'),
    k = o.k ?? 1;
  tex(s.t);
  if (o.mask) {
    maskTex(o.mask);
    gl.uniform2f(u.uMs, o.mask.w, o.mask.h);
  }
  gl.uniform1f(u.uMk, o.mask ? 1 : 0);
  const px = o.flip ? 1 - (o.px ?? 0.5) : (o.px ?? 0.5);
  gl.uniform4f(u.uR, x, y, s.w * k, s.h * k * (o.under ? -1 : 1));
  gl.uniform4f(u.uQ, px, o.py ?? 1, o.rot || 0, 0);
  gl.uniform1f(u.uZ, o.z ?? -9999);
  gl.uniform1f(u.uZc, o.sz ?? o.z ?? 0);
  gl.uniform1f(u.uClip, o.clip || 0);
  gl.uniform1f(u.uEm, o.em ?? 2.4);
  gl.uniform1f(u.uFog, o.fog ?? 1);
  gl.uniform1f(u.uAl, o.al ?? 1);
  gl.uniform1f(u.uFx, o.flip ? -1 : 1);
  gl.uniform1f(u.uSway, calm ? 0 : o.sway || 0);
  gl.uniform1f(u.uHeat, o.heat || 0);
  gl.uniform1f(u.uTone, o.tone ?? 1);
  const [a, b, w, h] = o.hot || [0, 0, s.w, s.h];
  gl.uniform4f(u.uHot, a / s.w, b / s.h, (a + w) / s.w, (b + h) / s.h);
  tri();
}
export function quad(name, x, y, w, h, set) {
  const u = use(name);
  gl.uniform4f(u.uR, x, y, w, h);
  gl.uniform4f(u.uQ, 0, 0, 0, 0);
  set && set(u);
  tri();
}
