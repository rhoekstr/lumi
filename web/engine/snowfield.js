import { W, Z0, Z1, clamp, gl, mix, rnd, scaleAt } from './stage.js';
import { world } from './world.js';

/* ---------- The snowfield: one surface from the cabins to your feet ---------- */
export const NX = 384,
  NZ = 240,
  CX = W / NX,
  CZ = (Z1 - Z0) / NZ,
  h = new Float32Array(NX * NZ),
  h0 = new Float32Array(NX * NZ);
export let hTex;
export const surf = (x, z) => {
  const u = clamp(x / CX - 0.5, 0, NX - 1.01),
    v = clamp((z - Z0) / CZ - 0.5, 0, NZ - 1.01),
    i = u | 0,
    j = v | 0,
    a = u - i,
    b = v - j,
    k = j * NX + i;
  return mix(mix(h[k], h[k + 1], a), mix(h[k + NX], h[k + NX + 1], a), b);
};
// push the snow down by amt, or up if amt is negative; ring throws a little of it to the sides
export function dent(x, z, r, amt, ring = 0, max = 34) {
  const R = r * (1 + ring),
    a = Math.max(0, ((x - R) / CX) | 0),
    b = Math.min(NX - 1, ((x + R) / CX) | 0),
    c = Math.max(0, ((z - R * 1.5 - Z0) / CZ) | 0),
    d = Math.min(NZ - 1, ((z + R * 1.5 - Z0) / CZ) | 0);
  for (let j = c; j <= d; j++)
    for (let i = a; i <= b; i++) {
      const q = Math.hypot((i + 0.5) * CX - x, ((j + 0.5) * CZ + Z0 - z) / 1.5) / r,
        k = j * NX + i;
      if (q < 1) h[k] = clamp(h[k] - amt * (1 - q * q) ** 1.5, h0[k] - max, h0[k] + 46);
      else if (ring && q < 1 + ring)
        h[k] = Math.min(h0[k] + 14, h[k] + amt * 0.22 * Math.sin(((q - 1) / ring) * Math.PI));
    }
  world.hDirty = true;
}

export function puff(x, y, z, n, sp = 90, sz = 6, wind = 0) {
  for (let i = 0; i < n && world.bits.length < 420; i++) {
    const a = rnd(Math.PI * 2),
      v = rnd(0.2, 1) * sp;
    world.bits.push({
      x,
      y,
      z,
      vx: Math.cos(a) * v + wind,
      vy: rnd(0.2, 1) * sp,
      vz: Math.sin(a) * v * 0.8,
      from: y, // a thing's foot can be drawn lower than the snow there, so flakes may start under it
      s: rnd(0.5, 1.3) * sz * scaleAt(z),
      l: rnd(0.5, 1.1),
      t: 0
    });
  }
}
export const footprint = (x, z, r = 5) => dent(x, z, Math.max(r * scaleAt(z) * 1.5, 7), 8 * scaleAt(z), 0.5, 16);
export function openSnowfield() {
  hTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE3);
  gl.bindTexture(gl.TEXTURE_2D, hTex);
  for (const [a, b] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
  ])
    gl.texParameteri(gl.TEXTURE_2D, a, b);
}
// The window changed shape and things moved with it. The ground shifts under them, and tracks and scoops stay.
export function settle() {
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      const k = j * NX + i,
        now = world.scene.ground((i + 0.5) * CX, (j + 0.5) * CZ + Z0);
      h[k] += now - h0[k];
      h0[k] = now;
    }
  world.hDirty = true;
}
// a clean blanket: the ground as the place describes it, and full snow on everything that holds it
export function smooth() {
  world.hDirty = true;
  h.set(h0);
  for (const t of world.things)
    if (t.mask) {
      t.mask.d.fill(255);
      t.mask.dirty = t.mask.full = true;
      Object.assign(t, { slide: 0, crumbs: null }); // a roof that was still sliding keeps its new snow
    }
}
