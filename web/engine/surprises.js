import { world } from './world.js';
import { calm, rnd } from './stage.js';

/* ---------- Surprises ---------- */
export let acts = [];
let last = '';
export const fire = (n, arg) => {
  const e = world.scene.events[n];
  if (!e || acts.some(a => a.n === n)) return false;
  const a = e.start(arg);
  if (a) {
    a.n = n;
    a.t = 0;
    acts.push(a);
    last = n;
  }
  return !!a;
};
export function surprises(dt) {
  for (const a of acts) {
    a.t += dt;
    if (a.step(a.t, dt) === false) a.end = 1;
  }
  acts = acts.filter(a => !a.end);
  if (calm) return;
  world.nextAct -= dt;
  if (world.nextAct > 0) return;
  world.nextAct = rnd(9, 24);
  const pool = Object.entries(world.scene.events).filter(([n]) => n !== last);
  let s = rnd(pool.reduce((q, [, e]) => q + e.odds, 0));
  for (const [n, e] of pool)
    if ((s -= e.odds) <= 0) {
      fire(n);
      break;
    }
}
