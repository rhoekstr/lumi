// One finger, two gestures. A tap makes a thing do its trick. Pressing and dragging moves snow.
import { world } from './world.js';
import { acts, fire } from './surprises.js';
import { Rad, above, drop, freeSlot, lanternRoom, letGo, mk, ptr, sy, toLantern, zMax } from './balls.js';
import { Z0, clamp, cv, groundY, mix, rnd, scaleAt, zAt } from './stage.js';
import { dent, puff, surf } from './snowfield.js';
import { api } from './engine.js';
import { later } from './later.js';
import { save } from './keep.js';
import { ring } from './water.js';
import { touched } from './bury.js';

const MOVED = 9, // a finger that slides this many points means to drag
  HOLD = 0.25, // and so does one that rests this many seconds
  FINGERTIP = 22, // a small thing answers a finger this many points from its middle, so 44 across
  PULL = 800; // a pull upward this many points a second lifts the ball off the ground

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
    if (!snow && !thing.solidAt(x, y)) {
      const air = thing.spots?.find(s => s.air && thing.inBox(s.box, x, y)); // smoke is not solid, and still answers
      if (air) return { thing, trick: air.act, spot: air };
      continue;
    }
    const hit = thing.tray ? { trick: tapTray } : thing.trickAt(x, y);
    if (snow || hit || thing.block || thing.solid) return { thing, snow, ...hit };
  }
  if (ball) return { ball, trick: () => tapBall(ball) };
  const z = zAt(y);
  if (z > -600) return { ground: clamp(z, Z0, zMax()) };
  const { water } = world.scene;
  // a ring only where the water shows, and nothing on a rock, a boat or the bank. What stands beyond -900 is far away
  if (water && y > water.y)
    return world.things.some(t => t.z > -900 && t.solidAt && t.solidAt(x, y)) ? {} : { trick: () => ring(x, y) };
  const sky = world.scene.sky && world.scene.sky(x, y);
  return sky ? { sky, trick: () => fire(sky, { x, y }) } : {};
}
// A fingertip covers more than a point, so a small thing answers from a little outside its shape.
// `beside` keeps what is right under the finger, for when it turns out to be a drag.
function near(x, y, least) {
  const k = under(x, y);
  if (!least || k.lamp || k.ball || (k.thing && k.trick && !k.mild)) return k;
  for (const lamp of world.lamps) if (lamp.hit(x, y, least)) return { lamp, trick: () => lamp.poke(), beside: k };
  for (const thing of order()) {
    if (k.thing && k.thing.z > thing.z) break;
    const hit = thing.trickNear(x, y, least);
    if (hit) return { thing, ...hit, ...(thing.tray && { trick: tapTray }), beside: k };
  }
  if (k.thing) return k;
  const far = b => Math.hypot(b.x - x, sy(b) - y),
    [ball] = world.balls.filter(b => !b.lan && far(b) < least).sort((a, b) => far(a) - far(b));
  return ball ? { ball, trick: () => tapBall(ball) } : k;
}

/* ---------- Tricks ---------- */
const room = () => {
  const loose = world.balls.filter(b => !b.lan);
  if (loose.length > 90) {
    const o = loose.find(b => !b.on && !above(b));
    if (o) o.dead = 1;
  }
};
// A place can have ground, such as ice, where a touch sweeps the snow aside and does not pick it up. `scene.sweep(x, z)`
// sweeps a patch there, and says whether the point is on that ground
function sweep(x, z) {
  if (!world.scene.sweep?.(x, z)) return false;
  puff(x, surf(x, z) + 3, z, 2, 70);
  return true;
}
// Snow out of the ground, or off a thing
function dig(x, z, deep) {
  room();
  dent(x, z, 22 * scaleAt(z), deep, 0.5);
  puff(x, surf(x, z) + 4, z, 8, 70);
  return mk(x, z, 14);
}
function scoop(t, x, y, more) {
  room();
  const n = t.carve(x, y, 32 * Math.max(0.6, t.k)),
    z = t.z + 12;
  puff(x, groundY(z) - y, z, 13, 65);
  return mk(x, z, clamp(Math.sqrt(n) * 0.21, 6, 15), { y: groundY(z) - y, ...more(z) });
}
function tapBall(b) {
  if (b.lan)
    b.lan.glow = 2.2; // a snow lantern flares
  else if (b.on && !above(b)) {
    b.hat = (b.hat + 1) % world.scene.parts.hats.length;
    b.wob = 1;
  } else if (!b.on && !above(b)) b.vy = 260;
}
function tapGround(x, z) {
  if (sweep(x, z)) return;
  const far = c => Math.hypot(x - c.x, (z - c.z) * 0.6),
    [close] = [...world.candles].sort((a, b) => far(a) - far(b));
  if (close && far(close) < 130 && freeSlot(close) < 0) {
    close.glow = 2.2; // it needs no more snow
    return;
  }
  const b = dig(x, z, 9);
  if (toLantern(b, 230)) {
    const q = mk(b.x + 8, b.z + 10, 12);
    toLantern(q, 260) || (q.dead = 1);
  } else Object.assign(b, { vy: 240, vx: rnd(-30, 30), vz: rnd(10, 40) });
}
function newCandle(x, z, y) {
  // the oldest makes room, but never the one that belongs to the place
  if (world.candles.length >= 5)
    world.candles.splice(
      world.candles.findIndex(c => !c.home),
      1
    )[0].lost = 1;
  const c = { x, z, y, glow: 0.4 };
  world.candles.push(c);
  return c;
}
function tapTray() {
  // somewhere in the open: not behind anything, and with room for a lantern beside the box and the other candles
  let best = [0, 0, -1];
  const apart = (a, x, z) => Math.hypot(a.x - x, (a.z - z) * 0.6),
    shut = (x, z) =>
      world.things.some(t => {
        const y = groundY(z) - surf(x, z) - 8;
        return (t.tray && apart(t, x, z) < 110) || (t.z > z && (t.solidAt(x, y) || t.snowAt(x, y)));
      });
  for (let i = 0; i < 60 && best[2] <= 150; i++) {
    const x = world.view.x + world.view.w * rnd(0.2, 0.8),
      z = rnd(70, Math.min(330, zMax())),
      room = Math.min(...world.candles.map(c => apart(c, x, z)));
    if (room > best[2] && !shut(x, z)) best = [x, z, room];
  }
  const [x, z] = best;
  newCandle(x, z, surf(x, z) + 50);
}

/* ---------- One finger, by where it is in the scene ---------- */
let press = null; // { x, y, k: what was under it, took: whether it holds something }
// The finger means to drag: pick up whatever is there. With nothing to pick up, one that moved is no tap either,
// but one that only rested still is.
function take(moved) {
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
    b.low = 0;
    world.held = b;
  } else if (k.snow) {
    world.held = scoop(k.thing, x, y, z => ({ src: k.thing, lift: z }));
    api.onscoop && api.onscoop();
  } else if (k.ground !== undefined && sweep(x, k.ground)) press.sweeps = true;
  else if (k.ground !== undefined) {
    world.held = dig(x, k.ground, 13);
    api.onscoop && api.onscoop();
  } else press.took = press.sweeps = moved; // a bare wall, a window, the sky, or a thing that stands on ground you can sweep
  if (press.took) world.warm = null;
}
function down(x, y, reach) {
  touched();
  Object.assign(ptr, { x, y, vx: 0, vy: 0, t: performance.now() });
  const mine = (press = { x, y, k: near(x, y, reach) });
  world.warm = press.k;
  if (press.k.ground !== undefined && !press.k.trick) puff(x, surf(x, press.k.ground) + 2, press.k.ground, 3, 40);
  later(HOLD, () => press === mine && take(false));
}
function move(x, y, slack, pull, speed) {
  const now = performance.now(),
    dt = Math.max(8, now - (ptr.t || 0)) / 1000;
  if (speed)
    [ptr.vx, ptr.vy] = speed; // the keyboard's hand says how fast it goes, as frames are too uneven to measure it by
  else {
    ptr.vx = mix(ptr.vx, (x - ptr.x) / dt, 0.5);
    ptr.vy = mix(ptr.vy, (y - ptr.y) / dt, 0.5);
  }
  Object.assign(ptr, { t: now, x, y });
  if (!press) return;
  // from where the finger was to where it is, so that a fast one leaves no gaps
  if (press.sweeps) {
    const n = Math.ceil(Math.hypot(x - press.x, (y - press.y) * 2) / 16);
    for (let i = 1; i <= n; i++) sweep(mix(press.x, x, i / n), zAt(mix(press.y, y, i / n)));
    Object.assign(press, { x, y });
  }
  if (!press.took && Math.hypot(x - press.x, y - press.y) > slack) take(true);
  const b = world.held;
  if (world.tray) {
    let z = clamp(zAt(y + 20), -560, zMax()),
      X;
    // a lantern may grow around it, so it keeps clear of the edges of the view
    const within = () => {
      const edge = lanternRoom(z);
      X = clamp(x, world.view.x + edge, world.view.x + world.view.w - edge);
    };
    within();
    for (const t of world.blocks)
      if (z < t.z + 14 && (t.solidAt(x, y) || t.solidAt(X, y))) {
        z = t.z + lanternRoom(t.z); // it stops at a wall
        within();
      }
    Object.assign(world.tray, { x: X, z, y: surf(X, z) + 16 });
  } else if (b && b.src && b.src.snowAt(x, y)) {
    const n = b.src.carve(x, y, 26 * Math.max(0.6, b.src.k));
    if (n > 30) {
      b.r = Math.max(b.r, Math.min(34, Math.sqrt(b.r ** 2 + n * 0.1)));
      puff(x, groundY(b.z) - y, b.z, 4, 50);
    }
  } else if (b && b.r && b.lift === undefined && -ptr.vy > pull) {
    b.lift = b.z;
    puff(b.x, b.y - Rad(b) * 0.6, b.z, 8, 60);
  }
}
function up(calledOff) {
  if (!press) return;
  const { k, took, x, y } = press;
  press = world.warm = null;
  if (calledOff || performance.now() - ptr.t > 90) ptr.vx = ptr.vy = 0;
  if (took) {
    if (world.held && world.held.r) letGo(world.held);
    world.held = world.tray = null;
  } else if (!calledOff) {
    if (k.trick) k.trick();
    else if (k.snow)
      scoop(k.thing, x, y, () => ({ r: 12, vy: 170, vz: 90, vx: rnd(-30, 30) })); // a clump jumps loose and rolls off
    else if (k.ground !== undefined) tapGround(x, k.ground);
  }
  save();
}

/* ---------- The mouse, the pen and the finger ---------- */
let finger = null, // the one that is playing. Any other is ignored until it lifts
  mouse = null; // where it was last seen on the page
const at = ({ clientX, clientY }) => {
    const r = cv.getBoundingClientRect(),
      v = world.view;
    return [v.x + ((clientX - r.left) / r.width) * v.w, v.y + ((clientY - r.top) / r.height) * v.h];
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
  if (e.pointerType === 'mouse') mouse = { clientX: e.clientX, clientY: e.clientY };
  if (finger !== null) {
    if (e.pointerId === finger) move(...at(e), points(MOVED), points(PULL), e.speed);
    return;
  }
  look();
}
// What the mouse rests on. Figures walk past under it, so the engine asks again now and then.
// The sky answers too, but a hand over every hill and mountain would promise too much.
export function look() {
  if (finger !== null || !mouse) return;
  const k = (world.warm = under(...at(mouse)));
  cv.style.cursor = k.trick && !k.sky ? 'pointer' : k.snow || k.ground !== undefined ? 'grab' : 'default';
}
const lift = (e, calledOff) => {
  if (e.pointerId !== finger) return;
  finger = null;
  cv.style.cursor = 'default';
  up(calledOff);
};
export const onUp = e => lift(e, false);
export const onCancel = e => lift(e, true); // the phone took the touch away: put the ball down, neither a tap nor a throw
export const onLeave = () => {
  mouse = null;
  if (finger === null) world.warm = null;
};
// Let go of whatever is held, before saving or clearing the snow
export const putDown = () => {
  finger = null;
  up(true);
  save();
};
