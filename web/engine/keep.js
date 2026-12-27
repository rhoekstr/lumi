import { world } from './world.js';
import { clearWater } from './water.js';
import { LR, SLOTS, mk } from './balls.js';
import { smooth, surf } from './snowfield.js';
import { forget } from './later.js';
import { AWAY, STAYS, bury } from './bury.js';

/* ---------- Keeping your snowman ---------- */
const key = id => 'lumi2:' + id;
// Whether snow has not covered everything yet: `q` seconds without a touch when it was saved at `t`, and all the time since
// A time far ahead means that the clock was set back since, and such a thing must not stay for good
const recent = ({ t, q }) => {
  const ago = (Date.now() - t) / 1000;
  return ago > -AWAY && q + ago < AWAY;
};
// Whether someone built anything in a place. The lantern that a fresh scene starts with does not count
export function builtIn(id) {
  try {
    const d = JSON.parse(localStorage.getItem(key(id))),
      { b, c } = d;
    return recent(d) && (c.some(candle => !candle[2]) || b.some(ball => !ball[6]));
  } catch {
    return false;
  }
}
const keeps = saved => {
  try {
    return recent(JSON.parse(saved));
  } catch {
    return false; // damaged, or nothing there
  }
};
// Deletes what is saved for places where snow has covered everything, and what cannot be read
export function tidy(ids) {
  try {
    for (const id of ids) if (!keeps(localStorage.getItem(key(id)))) localStorage.removeItem(key(id));
  } catch {}
}
export function save() {
  if (world.still) return; // pictures never touch what someone built
  try {
    // no frame runs in a hidden page, so count from when the scene was last seen
    const { seen: t, quiet: q } = world;
    if (!recent({ t, q })) return localStorage.removeItem(key(world.scene.id)); // nothing is left to keep
    localStorage.setItem(
      key(world.scene.id),
      JSON.stringify({
        t,
        q: Math.round(q),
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
            b.hat,
            Math.round(b.low || 0)
          ]),
        c: world.candles.map(c => [c.x | 0, c.z | 0, c.home ? 1 : 0, Math.round(c.low || 0)])
      })
    );
  } catch {}
}
// a saved ball this version can draw: every value a number, and a real hat
const sound = r => r.length === 10 && r.every(Number.isFinite) && world.scene.parts.hats[r[8]];
export function load() {
  try {
    const d = JSON.parse(localStorage.getItem(key(world.scene.id)));
    if (!d || !d.b.every(sound) || !d.c.every(c => c.length === 4 && c.every(Number.isFinite))) return false;
    if (!recent(d)) return false; // everything is under the snow by now
    world.candles = d.c.map(([x, z, home, low]) => ({ x, z, y: surf(x, z) - low, glow: 0, home, low }));
    const m = {};
    world.balls = [];
    for (const [id, x, z, r, seed, on, lan, slot, hat, low] of d.b) {
      if (lan && !SLOTS[slot]) continue; // lanterns used to take more balls
      m[id] = mk(x, z, r, { seed, hat, low });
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
    // the snow that fell since
    world.quiet = d.q;
    world.seen = d.t;
    catchUp();
    return true;
  } catch {
    return false;
  }
}
// The page was hidden or closed for a while, and it snowed all that time
export function catchUp() {
  const now = Date.now();
  if (!world.still) bury(Math.max(0, now - world.seen) / 1000); // a clock can be set back
  world.seen = now;
  if (world.quiet > AWAY) fresh();
  else if (world.quiet > STAYS + 60) smooth(); // no track lasts that long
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
    c = { x, z, y: surf(x, z), glow: 1.5, done: 1, home: 1 };
  world.candles.push(c);
  SLOTS.forEach((s, i) => mk(x, z, LR, { lan: c, slot: i, fly: 1 }));
}
