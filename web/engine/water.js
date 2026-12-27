// Still water that doubles whatever has been drawn behind it, so a lamp that goes out is gone from the water too.
// A place asks for it with `water: { y, to, z }`: the far waterline, the near edge, and where it stands among the things.
import { clamp, gl, groundY } from './stage.js';
import { quad, tex } from './draw.js';
import { puff } from './snowfield.js';
import { world } from './world.js';

const RINGS = 6,
  rings = new Float32Array(RINGS * 4); // x, y, how long ago, how strong
let next = 0;
// Something has broken the surface
export function ring(x, y, much = 1) {
  rings.set([x, y, 0, much], next * 4);
  next = (next + 1) % RINGS;
}
// A snowball falls in
export function splash(x, z) {
  const { y, to } = world.scene.water;
  const hidden = world.things.some(t => t.z > z && t.solidAt && t.solidAt(x, groundY(z)));
  if (!hidden) puff(x, 4, z, 14, 90, 6); // spray is drawn over everything
  ring(x, clamp(groundY(z), y + 6, to - 6));
}
export const clearWater = () => rings.fill(0);
export function stepWater(dt) {
  for (let i = 0; i < RINGS; i++) rings[i * 4 + 2] += dt;
}
// `scene` is the picture so far, and `copy` is a smaller one to read it from: a picture cannot be read while it is drawn on
export function drawWater(scene, copy) {
  const { y, to } = world.scene.water,
    v = world.view;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, scene.f);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, copy.f);
  gl.blitFramebuffer(0, 0, scene.w, scene.h, 0, 0, copy.w, copy.h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER, scene.f);
  quad('water', v.x, y, v.w, to - y, u => {
    tex([copy.t]);
    gl.uniform2f(u.uD, y, to);
    gl.uniform4fv(u.uRg, rings);
  });
}
