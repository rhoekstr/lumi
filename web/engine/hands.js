import { world } from './world.js';
import { acts, fire } from './surprises.js';
import { Rad, above, drop, mk, ptr, stackOn, sy, toLantern, zMax } from './balls.js';
import { Z0, clamp, cv, groundY, mix, rnd, scaleAt, zAt } from './stage.js';
import { dent, puff, surf } from './snowfield.js';
import { api } from './engine.js';
import { Lamp } from './things.js';
import { save } from './keep.js';

/* ---------- Hands ---------- */
const order = () =>
  world.things
    .concat(...acts.map(a => (a.things ? a.things() : [])))
    .filter(t => t.solidAt)
    .sort((a, b) => b.z - a.z);
function near(x, y) {
  // what is under the finger, nearest first
  for (const l of world.lamps) if (l.hit(x, y)) return { lamp: l };
  let bb = null;
  for (const b of world.balls) if (Math.hypot(b.x - x, sy(b) - y) < Rad(b) * 1.03 + 4 && (!bb || b.z > bb.z)) bb = b;
  for (const t of order()) {
    if (bb && bb.z >= t.z) break;
    if (!t.tray && t.snowAt(x, y)) return { snow: t }; // a box of candles gives candles, whatever lies on it
    if (t.solidAt(x, y)) {
      const k = t.touch && t.touch(x, y);
      if (k || t.block || t.solid || t.bend) return { thing: t, act: k || (t.bend ? () => t.shake(x, y) : null) };
    }
  }
  if (bb) return { ball: bb };
  const z = zAt(y);
  if (z > -600) {
    const q = clamp(z, Z0, zMax());
    return { ground: q };
  }
  return { act: world.scene.sky && world.scene.sky(x, y) };
}
const at = e => {
  const r = cv.getBoundingClientRect();
  return [
    world.view.x + ((e.clientX - r.left) / r.width) * world.view.w,
    world.view.y + ((e.clientY - r.top) / r.height) * world.view.h
  ];
};
let downAt = null;
const room = () => {
  if (world.balls.length > 90) {
    const o = world.balls.find(b => !b.lan && !b.on && !above(b));
    if (o) o.dead = 1;
  }
};
export function onDown(e) {
  if (e.button) return;
  const [x, y] = at(e);
  Object.assign(ptr, { x, y, down: true });
  const k = near(x, y);
  downAt = { x, y, t: performance.now(), k };
  try {
    cv.setPointerCapture(e.pointerId);
  } catch {}
  if (k.lamp) world.held = k.lamp;
  else if (k.snow) {
    const t = k.snow,
      n = t.carve(x, y, 34 * Math.max(0.6, t.k));
    room();
    const z = t.z + 12,
      r = clamp(Math.sqrt(n) * 0.22, 6, 15);
    puff(x, groundY(z) - y, z, 14, 70);
    world.held = mk(x, z, r, { y: groundY(z) - y });
    world.held.src = t;
    if (t.bend) t.bv = (t.bv || 0) + t.bend * 1.5;
    api.onscoop && api.onscoop();
  } else if (k.ball) {
    const b = k.ball;
    b.lan = null;
    drop(b);
    b.on = null;
    b.dress = 0;
    world.held = b;
  } else if (k.thing && k.thing.tray) {
    if (world.candles.length >= 5) world.candles.shift().lost = 1;
    const z = k.thing.z + 30;
    world.tray = { x, z, y: groundY(z) - y, glow: 0.4 };
    world.candles.push(world.tray);
  } else if (k.ground !== undefined) {
    room();
    const z = k.ground,
      r = 14;
    dent(x, z, 24 * scaleAt(z), 13, 0.5);
    puff(x, surf(x, z) + 4, z, 8, 70);
    world.held = mk(x, z, r);
    api.onscoop && api.onscoop();
  }
}
export function onMove(e) {
  const [x, y] = at(e);
  const now = performance.now(),
    dt = Math.max(8, now - (ptr.t || 0)) / 1000;
  ptr.vx = mix(ptr.vx, (x - ptr.x) / dt, 0.5);
  ptr.vy = mix(ptr.vy, (y - ptr.y) / dt, 0.5);
  ptr.t = now;
  ptr.x = x;
  ptr.y = y;
  if (world.tray) {
    const z = clamp(zAt(y + 20), -560, zMax());
    world.tray.x = clamp(x, world.view.x + 40, world.view.x + world.view.w - 40);
    world.tray.z = z;
    world.tray.y = surf(world.tray.x, z) + 16;
  } else if (world.held && world.held.src && world.held.src.snowAt(x, y)) {
    const n = world.held.src.carve(x, y, 26 * Math.max(0.6, world.held.src.k));
    if (n > 30) {
      world.held.r = Math.min(34, Math.sqrt(world.held.r ** 2 + n * 0.1));
      puff(x, groundY(world.held.z) - y, world.held.z, 4, 50);
    }
  }
  if (!ptr.down) {
    const k = near(x, y);
    cv.style.cursor =
      k.ball || k.snow || k.ground !== undefined || (k.thing && k.thing.tray)
        ? 'grab'
        : k.lamp || k.act
          ? 'pointer'
          : 'default';
  } else cv.style.cursor = 'grabbing';
}
export function onUp() {
  if (!ptr.down) return;
  ptr.down = false;
  cv.style.cursor = 'default';
  const tap = downAt && performance.now() - downAt.t < 280 && Math.hypot(ptr.x - downAt.x, ptr.y - downAt.y) < 10,
    k = downAt ? downAt.k : {};
  if (performance.now() - (ptr.t || 0) > 90) ptr.vx = ptr.vy = 0;
  if (world.tray) {
    if (tap) {
      world.tray.x = world.view.x + world.view.w * rnd(0.4, 0.66);
      world.tray.z = rnd(120, 330);
      world.tray.y = surf(world.tray.x, world.tray.z) + 50;
    }
    world.tray = null;
  }
  if (world.held && world.held instanceof Lamp) {
    const l = world.held;
    world.held = null;
    if (tap) l.poke();
  } else if (world.held) {
    const b = world.held;
    world.held = null;
    b.src = null;
    const o = b.over;
    b.over = null;
    const sp = Math.hypot(ptr.vx, ptr.vy);
    if (tap) {
      if (k.ground !== undefined) {
        if (toLantern(b, 230)) {
          const q = mk(b.x + 8, b.z + 10, 12);
          toLantern(q, 260) || (q.dead = 1);
        } else {
          b.vy = 240;
          b.vx = rnd(-30, 30);
          b.vz = rnd(10, 40);
        }
      } else if (k.snow && k.snow.bend) {
        b.dead = 1;
        k.snow.shake(ptr.x, ptr.y);
      } else if (k.snow) {
        b.vy = 30;
        b.vz = 70;
        b.vx = rnd(-20, 20);
      } else if (k.ball) {
        if (o && b.r < o.r * 1.3) {
          stackOn(b, o);
          b.hat = (b.hat + 1) % world.scene.parts.hats.length;
        }
      }
    } else if (sp > 700) {
      b.thrown = 1;
      b.vx = clamp(ptr.vx * 0.55, -1100, 1100);
      const up = clamp(-ptr.vy, -900, 2200);
      b.vz = -up * 0.62;
      b.vy = Math.max(90, up * 0.3 + 170);
    } else {
      b.vx = b.vz = b.vy = 0;
      if (!toLantern(b, 110) && o) stackOn(b, o);
    }
  }
  if (tap && k.act) typeof k.act === 'function' ? k.act() : fire(k.act);
  save();
  downAt = null;
}

export function onCancel() {
  downAt = null;
  ptr.vx = ptr.vy = 0;
  onUp();
} // the phone took the touch away: put the ball down, neither a tap nor a throw
