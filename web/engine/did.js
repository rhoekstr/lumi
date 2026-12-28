// What you have done here on this visit. If the notice board has a slip about it (its `when` is the same name), that slip
// goes on top, and the light nearest the board flares up to say so. Nothing is saved.
import { clamp } from './stage.js';
import { world } from './world.js';
import { api } from './engine.js';

const done = []; // newest first
const LONG = 7; // seconds the light stays bright
let since = -LONG;

export function did(name) {
  if (done[0] === name || !world.scene.notices?.some(n => n.when === name)) return;
  const known = done.indexOf(name);
  if (known >= 0) done.splice(known, 1);
  done.unshift(name);
  if (known >= 0) return;
  since = world.time;
  if (done.length === 1) api.onslip?.(); // the page says so once
}
// Newest first, and then the rest in their own order
export const byWhatYouDid = notices => {
  const place = n => (done.includes(n.when) ? done.indexOf(n.when) : done.length);
  return [...notices].sort((a, b) => place(a) - place(b));
};
// Called with the lights of each frame
export function flare(lights) {
  const t = world.time - since;
  if (t >= LONG) return;
  const board = world.things.find(o => o.sheet === world.scene.parts?.board);
  if (!board || !lights.length) return;
  const far = l => Math.hypot(l.p[0] - board.x, (l.p[2] - board.z) * 0.6),
    near = lights.reduce((a, b) => (far(b) < far(a) ? b : a)),
    k = 1 + 1.2 * clamp(Math.min(t * 3, (LONG - t) / 3), 0, 1);
  for (const i of [0, 1, 2]) near.c[i] *= k;
}
