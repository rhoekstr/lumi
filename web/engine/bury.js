// Snow covers what people made. While somebody plays it all stays, and once nobody has touched the scene for a while
// it sinks into the new snow, until the place is as it was.
import { world } from './world.js';
import { Rad, freeSlot, mk, toLantern, tower } from './balls.js';
import { scaleAt } from './stage.js';

export const STAYS = 120, // seconds without a touch before the snow starts to win
  AWAY = 600; // and after which nothing is left
const LOOSE = 280, // how many seconds it takes to cover a snowball
  BUILT = 440, // and a snowman or a snow lantern
  LANTERN = 78; // how high a snow lantern stands, up close
export const covering = () => world.quiet > STAYS;
export const touched = () => (world.quiet = 0);

// How high a stack of balls stands, with the hat
const high = t =>
  t.reduce((sum, b, i) => sum + (i ? (Rad(t[i - 1]) + Rad(b)) * 0.8 : Rad(b) * 0.78), 0) +
  Rad(t.at(-1)) * (t[1] ? 2 : 1);
let refill = 0;
// Lets this many seconds go by. Says whether something was covered for good
export function bury(dt) {
  if (world.held || world.tray) touched();
  else world.quiet += dt;
  const t = Math.min(dt, world.quiet - STAYS);
  if (t <= 0) return false;
  let gone = false;
  const sink = (thing, full, seconds) => {
    thing.low = (thing.low || 0) + (full / seconds) * t;
    return thing.low >= full && (gone = true);
  };
  for (const b of world.balls) {
    if (b.on || b.lan) continue; // it goes down with what it is on
    const stack = tower(b);
    if (sink(b, high(stack), stack[1] ? BUILT : LOOSE)) for (const o of stack) o.dead = 1;
  }
  for (const c of world.candles) {
    if (c.home || !sink(c, LANTERN * scaleAt(c.z), BUILT)) continue;
    c.dead = 1;
    for (const b of world.balls) if (b.lan === c) b.dead = 1;
  }
  world.candles = world.candles.filter(c => !c.dead);
  world.balls = world.balls.filter(b => !b.dead);
  mend(t);
  return gone;
}
// The snow lantern that belongs to the place gets back the balls somebody took out of it, one at a time
function mend(t) {
  if ((refill += t) < 12) return;
  refill = 0;
  const c = world.candles.find(c => c.home);
  if (c && freeSlot(c) >= 0) toLantern(mk(c.x + 50, c.z + 30, 6));
}
