// One finger, two gestures. A tap makes a thing do its trick. Pressing and dragging moves snow.
import { world } from './world.js';
import { acts, fire } from './surprises.js';
import { Rad, above, drop, freeSlot, letGo, mk, ptr, sy, toLantern, zMax } from './balls.js';
import { Z0, clamp, cv, groundY, mix, rnd, scaleAt, zAt } from './stage.js';
import { dent, puff, surf } from './snowfield.js';
import { api } from './engine.js';
import { later } from './later.js';
import { save } from './keep.js';

const MOVED = 9, // a finger that slides this many points means to drag
  HOLD = 0.25, // and so does one that rests this many seconds
  FINGERTIP = 22, // a small thing answers a finger this many points from its middle, so 44 across
  PULL = 1500; // a pull upward this fast lifts the ball off the ground

/* ---------- What is under the finger ---------- */
const order = () =>
  world.things
    .concat(...acts.map(a => (a.things ? a.things() : [])))
    .filter(t => t.solidAt)
    .sort((a, b) => b.z - a.z);
// Nearest first. `trick` is what a tap does, and `spot` is the part of the thing that does it.
function under(x, y) {
  for (const lamp of world.lamps) if (lamp.hit(x, y)) return { lamp, trick: () => lamp.poke() };
  let ball = null;
  for (const b of world.balls)
    if (Math.hypot(b.x - x, sy(b) - y) < Rad(b) * 1.03 + 4 && (!ball || b.z > ball.z)) ball = b;
  for (const thing of order()) {
    if (ball && ball.z >= thing.z) break;
    const snow = thing.snowAt(x, y);
    if (!snow && !thing.solidAt(x, y)) continue;
    const hit = thing.trickAt(x, y);
    if (snow || hit || thing.block || thing.solid) return { thing, snow, ...hit };
  }
  if (ball) return { ball, trick: () => tapBall(ball) };
  const z = zAt(y);
  if (z > -600) return { ground: clamp(z, Z0, zMax()) };
  const sky = world.scene.sky && world.scene.sky(x, y);
  return sky ? { trick: () => fire(sky) } : {};
}
// A fingertip covers more than a point, so a small thing answers from a little outside its shape.
// `beside` keeps what is right under the finger, for when it turns out to be a drag.
function near(x, y, least) {
  const k = under(x, y);
  if (!least || k.lamp || k.ball || (k.thing && (k.trick || k.thing.tray))) return k;
  for (const lamp of world.lamps) if (lamp.hit(x, y, least)) return { lamp, trick: () => lamp.poke(), beside: k };
  for (const thing of order()) {
    if (k.thing && k.thing.z > thing.z) break;
    const hit = thing.trickNear(x, y, least);
    if (hit) return { thing, ...hit, beside: k };
  }
  return k;
}

/* ---------- Tricks ---------- */
const room = () => {
  if (world.balls.length > 90) {
    const o = world.balls.find(b => !b.lan && !b.on && !above(b));
    if (o) o.dead = 1;
  }
};
function tapBall(b) {
  if (b.lan)
    b.lan.glow = 2.2; // a snow lantern flares
  else if (b.on && !above(b)) {
    b.hat = (b.hat + 1) % world.scene.parts.hats.length;
    b.wob = 1;
  } else if (!b.on && !above(b)) b.vy = 260;
}
function tapGround(x, z) {
  const close = c => Math.hypot(x - c.x, (z - c.z) * 0.6),
    full = world.candles.find(c => freeSlot(c) < 0 && close(c) < 130);
  if (full) {
    full.glow = 2.2; // it needs no more snow
    return;
  }
  room();
  dent(x, z, 20 * scaleAt(z), 9, 0.5);
  puff(x, surf(x, z) + 4, z, 8, 70);
  const b = mk(x, z, 14);
  if (toLantern(b, 230)) {
    const q = mk(b.x + 8, b.z + 10, 12);
    toLantern(q, 260) || (q.dead = 1);
  } else Object.assign(b, { vy: 240, vx: rnd(-30, 30), vz: rnd(10, 40) });
}
// a clump comes loose and rolls off
function tapSnow(t, x, y) {
  room();
  const n = t.carve(x, y, 30 * Math.max(0.6, t.k)),
    z = t.z + 12;
  puff(x, groundY(z) - y, z, 12, 60);
  mk(x, z, clamp(Math.sqrt(n) * 0.2, 6, 14), { y: groundY(z) - y, vy: 30, vz: 70, vx: rnd(-20, 20) });
}
function newCandle(x, z, y) {
  if (world.candles.length >= 5) world.candles.shift().lost = 1;
  const c = { x, z, y, glow: 0.4 };
  world.candles.push(c);
  return c;
}
function tapTray() {
  // somewhere in the open, away from the other candles
  let x, z;
  for (let i = 0; i < 20; i++) {
    x = world.view.x + world.view.w * rnd(0.36, 0.7);
    z = rnd(120, Math.min(330, zMax()));
    if (world.candles.every(c => Math.hypot(c.x - x, c.z - z) > 150)) break;
  }
  newCandle(x, z, surf(x, z) + 50);
}

/* ---------- One finger, by where it is in the scene ---------- */
let press = null; // { x, y, k: what was under it, took: whether it holds something }
function take() {
  // the finger means to drag: pick up whatever is there
  if (!press || press.took) return;
  const { x, y } = press,
    k = press.k.beside || press.k;
  press.took = true;
  if (k.lamp) world.held = k.lamp;
  else if (k.thing && k.thing.tray) {
    const z = k.thing.z + 30;
    world.tray = newCandle(x, z, groundY(z) - y);
  } else if (k.ball) {
    const b = k.ball,
      up = b.on || b.lan;
    b.lan = null;
    drop(b);
    b.on = null;
    b.dress = 0;
    b.lift = up ? b.z : undefined;
    world.held = b;
  } else if (k.snow) {
    const t = k.thing,
      n = t.carve(x, y, 34 * Math.max(0.6, t.k)),
      z = t.z + 12;
    room();
    puff(x, groundY(z) - y, z, 14, 70);
    world.held = mk(x, z, clamp(Math.sqrt(n) * 0.22, 6, 15), { y: groundY(z) - y, src: t, lift: z });
    api.onscoop && api.onscoop();
  } else if (k.ground !== undefined) {
    room();
    const z = k.ground;
    dent(x, z, 24 * scaleAt(z), 13, 0.5);
    puff(x, surf(x, z) + 4, z, 8, 70);
    world.held = mk(x, z, 14);
    api.onscoop && api.onscoop();
  } else press.took = false; // a bare wall or the sky: nothing to pick up
}
function down(x, y, reach) {
  Object.assign(ptr, { x, y, vx: 0, vy: 0, t: performance.now(), down: true });
  const mine = (press = { x, y, k: near(x, y, reach) });
  world.warm = press.k;
  if (press.k.ground !== undefined && !press.k.trick) puff(x, surf(x, press.k.ground) + 2, press.k.ground, 3, 40);
  later(HOLD, () => press === mine && take());
}
function move(x, y, slack) {
  const now = performance.now(),
    dt = Math.max(8, now - (ptr.t || 0)) / 1000;
  ptr.vx = mix(ptr.vx, (x - ptr.x) / dt, 0.5);
  ptr.vy = mix(ptr.vy, (y - ptr.y) / dt, 0.5);
  Object.assign(ptr, { t: now, x, y });
  if (!press) return;
  if (!press.took && Math.hypot(x - press.x, y - press.y) > slack) take();
  const b = world.held;
  if (world.tray) {
    const z = clamp(zAt(y + 20), -560, zMax()),
      X = clamp(x, world.view.x + 40, world.view.x + world.view.w - 40);
    Object.assign(world.tray, { x: X, z, y: surf(X, z) + 16 });
  } else if (b && b.src && b.src.snowAt(x, y)) {
    const n = b.src.carve(x, y, 26 * Math.max(0.6, b.src.k));
    if (n > 30) {
      b.r = Math.min(34, Math.sqrt(b.r ** 2 + n * 0.1));
      puff(x, groundY(b.z) - y, b.z, 4, 50);
    }
  } else if (b && b.r && b.lift === undefined && -ptr.vy > PULL) {
    b.lift = b.z;
    puff(b.x, b.y - Rad(b) * 0.6, b.z, 8, 60);
  }
}
function up(calledOff) {
  if (!press) return;
  const { k, took, x, y } = press;
  press = world.warm = null;
  ptr.down = false;
  if (calledOff || performance.now() - ptr.t > 90) ptr.vx = ptr.vy = 0;
  if (took) {
    if (world.held && world.held.r) letGo(world.held);
    world.held = world.tray = null;
  } else if (!calledOff) {
    if (k.thing && k.thing.tray) tapTray();
    else if (k.trick) k.trick();
    else if (k.snow) tapSnow(k.thing, x, y);
    else if (k.ground !== undefined) tapGround(x, k.ground);
  }
  save();
}

/* ---------- The mouse, the pen and the finger ---------- */
let finger = null; // the one that is playing. Any other is ignored until it lifts
const at = e => {
    const r = cv.getBoundingClientRect(),
      v = world.view;
    return [v.x + ((e.clientX - r.left) / r.width) * v.w, v.y + ((e.clientY - r.top) / r.height) * v.h];
  },
  points = n => (n * world.view.w) / cv.clientWidth;
export function onDown(e) {
  if (e.button || finger !== null) return;
  finger = e.pointerId;
  try {
    cv.setPointerCapture(finger);
  } catch {}
  down(...at(e), e.pointerType === 'mouse' ? 0 : points(FINGERTIP));
  cv.style.cursor = 'grabbing';
}
export function onMove(e) {
  if (finger !== null) {
    if (e.pointerId === finger) move(...at(e), points(MOVED));
    return;
  }
  if (e.pointerType !== 'mouse') return;
  const k = (world.warm = under(...at(e)));
  cv.style.cursor = k.trick
    ? 'pointer'
    : k.ball || k.snow || k.ground !== undefined || (k.thing && k.thing.tray)
      ? 'grab'
      : 'default';
}
const lift = (e, calledOff) => {
  if (e.pointerId !== finger) return;
  finger = null;
  cv.style.cursor = 'default';
  up(calledOff);
};
export const onUp = e => lift(e, false);
export const onCancel = e => lift(e, true); // the phone took the touch away: put the ball down, neither a tap nor a throw
export const onLeave = () => finger === null && (world.warm = null);
