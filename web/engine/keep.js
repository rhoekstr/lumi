import { world } from './world.js';
import { clearWater } from './water.js';
import { LR, SLOTS, mk } from './balls.js';
import { smooth, surf } from './snowfield.js';
import { forget } from './later.js';

/* ---------- Keeping your snowman ---------- */
const key = id => 'lumi2:' + id;
// Whether someone built anything in a place. The lantern that a fresh scene starts with does not count
export function builtIn(id) {
  try {
    const { b, c } = JSON.parse(localStorage.getItem(key(id)));
    return c.length > 1 || b.some(ball => !ball[6]);
  } catch {
    return false;
  }
}
export function save() {
  if (world.still) return; // pictures never touch what someone built
  try {
    localStorage.setItem(
      key(world.scene.id),
      JSON.stringify({
        b: world.balls
          .filter(b => b !== world.held)
          .map(b => [
            b.id,
            b.x | 0,
            b.z | 0,
            +b.r.toFixed(1),
            +b.seed.toFixed(2),
            b.on ? b.on.id : 0,
            b.lan ? world.candles.indexOf(b.lan) + 1 : 0,
            b.slot ?? 0,
            b.hat
          ]),
        c: world.candles.map(c => [c.x | 0, c.z | 0])
      })
    );
  } catch {}
}
// a saved ball this version can draw: every value a number, and a real hat
const sound = r => r.length === 9 && r.every(Number.isFinite) && world.scene.parts.hats[r[8]];
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(key(world.scene.id)));
    if (!d || !d.b.every(sound) || !d.c.every(c => c.length === 2 && c.every(Number.isFinite))) return false;
    world.candles = d.c.map(([x, z]) => ({ x, z, y: surf(x, z), glow: 0 }));
    const m = {};
    world.balls = [];
    for (const [id, x, z, r, seed, on, lan, slot, hat] of d.b) {
      if (lan && !SLOTS[slot]) continue; // lanterns used to take more balls
      m[id] = mk(x, z, r, { seed, hat });
      Object.assign(m[id], { _on: on, _l: lan, slot });
    }
    for (const b of world.balls) {
      b.on = m[b._on] || null;
      if (b._l && world.candles[b._l - 1]) {
        b.r = LR;
        b.lan = world.candles[b._l - 1];
        b.fly = 1;
      }
      if (b.on) b.dress = 1;
    }
    return true;
  } catch {
    return false;
  }
}
export function fresh() {
  forget(); // snow still on its way down
  world.balls = [];
  world.candles = [];
  world.splats = [];
  clearWater();
  smooth();
  if (!world.scene.lanternAt) return; // not every place builds snow lanterns
  const [x, z] = world.scene.lanternAt(world.view),
    c = { x, z, y: surf(x, z), glow: 1.5, done: 1 };
  world.candles.push(c);
  SLOTS.forEach((s, i) => mk(x, z, LR, { lan: c, slot: i, fly: 1 }));
}
