import { Z0, Z1, clamp, ease, groundY, mix, rnd, scaleAt, zAt } from './stage.js';
import { CX, CZ, NX, NZ, dent, h, h0, puff, surf } from './snowfield.js';
import { world } from './world.js';
import { acts } from './surprises.js';
import { splash } from './water.js';
import { STAYS } from './bury.js';

/* ---------- Balls, snowmen, snow lanterns ---------- */
let bid = 1;
export const ptr = { x: 960, y: 500, vx: 0, vy: 0 };
export const LR = 16.5,
  SLOTS = []; // where the snowballs of a snow lantern go
// It is hollow: rings with gaps between the balls, a way in at the front two balls high, and open at the top
// so the heat gets out and the candle has air. Each ring: how many places, how wide, how high,
// how many are filled, and how far it is turned. The top ring rests on both sides of the way in, clear of the flame.
[
  [8, 46, 12, 7, 0],
  [7, 36, 35, 6, 0],
  [4, 22, 57, 4, 0.5]
].forEach(([n, r, y, filled, turn]) => {
  for (let i = 1; i <= filled; i++) {
    const a = Math.PI / 2 + ((i + turn) / n) * Math.PI * 2; // straight in front is left out
    SLOTS.push([Math.cos(a) * r, y, Math.sin(a) * r * 1.35]);
  }
});
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1],
  mul = (a, b) => {
    const o = [];
    for (let c = 0; c < 3; c++)
      for (let r = 0; r < 3; r++) o.push(a[r] * b[c * 3] + a[r + 3] * b[c * 3 + 1] + a[r + 6] * b[c * 3 + 2]);
    return o;
  };
function roll(b, dx, dz) {
  const R = Rad(b),
    a = dx / R,
    c = (dz * 0.8) / R,
    s1 = Math.sin(a),
    k1 = Math.cos(a),
    s2 = Math.sin(c),
    k2 = Math.cos(c);
  b.m = mul(b.m, [k1, s1, 0, -s1, k1, 0, 0, 0, 1]);
  b.m = mul(b.m, [1, 0, 0, 0, k2, -s2, 0, s2, k2]);
}
export const Rad = b => b.r * scaleAt(b.z),
  mk = (x, z, r, o = {}) => {
    const b = {
      id: bid++,
      x,
      z,
      y: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      r,
      m: I3,
      seed: rnd(20),
      on: null,
      lan: null,
      dress: 0,
      hat: (Math.random() * 3) | 0,
      ...o
    };
    if (o.y === undefined) b.y = surf(x, z) + Rad(b) * 0.8;
    world.balls.push(b);
    return b;
  };
export const foot = b => {
  while (b.on) b = b.on;
  return b;
};
export const sy = b => groundY(b.z) - b.y,
  above = b => world.balls.find(o => o.on === b),
  tower = b => {
    const s = [];
    for (let c = foot(b); c; c = above(c)) s.push(c);
    return s;
  };
// Where a ball of a lantern sits, from its candle. The ring at the bottom follows the ground, and each higher ring less.
export function seat(c, [x, y, z]) {
  const k = scaleAt(c.z);
  return [x * k, y * k + (surf(c.x + x * k, c.z + z * k) - (c.low || 0) - c.y) * Math.max(0, 1 - y / 70), z * k];
}
export const freeSlot = c => {
  for (let i = 0; i < SLOTS.length; i++) if (!world.balls.some(b => b.lan === c && b.slot === i)) return i;
  return -1;
};
export function drop(b) {
  const k = above(b);
  if (k) {
    k.on = null;
    k.dress = 0;
    k.vx = rnd(-40, 40);
    k.vz = rnd(10, 50);
    drop(k);
  }
}
export const lanternRoom = z => 68 * scaleAt(z); // from a candle to the edge of the lantern around it
// After a turn, or on a smaller screen than last time, whatever would be out of sight comes back in,
// to the clear spot nearest its edge. What is in view already keeps its place.
export function gather() {
  const v = world.view,
    front = zMax(),
    // [how far it reaches, how much of that has to be in view]. Balls may rest half over the edge.
    size = o => (o.r ? [Rad(o), 0.5] : [lanternRoom(o.z), 1]),
    all = [...world.candles, ...world.balls.filter(b => !b.on && !b.lan && b !== world.held)],
    inView = o => {
      const [r, part] = size(o);
      return o.x > v.x + r * part - 1 && o.x < v.x + v.w - r * part + 1 && o.z <= front; // saved places are whole numbers
    },
    placed = all.filter(inView).map(o => ({ x: o.x, z: o.z, r: size(o)[0] })),
    spot = o => {
      const [r] = size(o),
        z0 = Math.min(o.z, front),
        x0 = clamp(o.x, v.x + r, v.x + v.w - r),
        inward = x0 < v.x + v.w / 2 ? 1 : -1,
        wall = (x, z) => world.blocks.some(t => x > t.ends[0] - r && x < t.ends[1] + r && z > t.z - 100 && z < t.z + r),
        clear = (x, z) => !wall(x, z) && placed.every(p => Math.hypot(p.x - x, (p.z - z) / 1.35) >= p.r + r); // lanterns are deeper than wide
      for (const off of [0, -50, 50, -100, 100, -150, 150, -200, 200, -250, 250, 300])
        for (let d = 0; d < v.w - 2 * r; d += 12)
          if (z0 + off <= front && z0 + off >= -300 && clear(x0 + d * inward, z0 + off))
            return [x0 + d * inward, z0 + off];
      return [x0, z0]; // no room left anywhere
    };
  for (const o of all) {
    if (inView(o)) continue;
    const [x, z] = spot(o),
      by = [x - o.x, z - o.z, surf(x, z) - surf(o.x, o.z)];
    placed.push({ x, z, r: size(o)[0] });
    if (o.r) for (const b of tower(o)) Object.assign(b, { x: b.x + by[0], y: b.y + by[2], z: b.z + by[1] });
    else Object.assign(o, { x, z, y: surf(x, z) });
  }
}
export function toLantern(b, reach = 170) {
  if (b.r > 34) return false;
  let best = null,
    bd = reach;
  for (const c of world.candles) {
    const d = Math.hypot(b.x - c.x, (b.z - c.z) * 0.6);
    if (d < bd && freeSlot(c) >= 0) ((bd = d), (best = c));
  }
  if (!best) return false;
  b.lan = best;
  b.slot = freeSlot(best);
  b.fly = 0;
  b.f = [b.x, b.y, b.z, b.r];
  b.on = null;
  return true;
}
function stackOn(b, o) {
  const t = tower(o);
  if (t.length >= 4) {
    for (const q of t) {
      q.on = null;
      q.dress = 0;
      q.vx = rnd(-240, 240);
      q.vz = rnd(-80, 160);
      q.vy = rnd(0, 160);
    }
    puff(o.x, o.y, o.z, 40, 160);
    return false;
  }
  b.on = o;
  b.vx = b.vy = b.vz = 0;
  b.thrown = 0;
  puff(o.x, o.y + Rad(o) * 0.8, o.z + 6, 9, 50);
  return true;
}
const topFor = (x, y, b) => {
  let best = null,
    bd = 1e9;
  for (const o of world.balls) {
    if (o === b || o.lan || above(o) || o === world.held || foot(o) === b) continue;
    const R = Rad(o),
      dx = Math.abs(x - o.x),
      Y = sy(o);
    if (dx < R * 1.05 && y < Y + R * 0.55 && y > Y - R * 1.2 - b.r * 2.4 && b.r < o.r * 1.3) {
      const d = dx + Math.abs(y - (Y - R));
      if (d < bd) ((bd = d), (best = o));
    }
  }
  return best;
};
function aim(b) {
  // where in the scene is the hand?
  const x = clamp(ptr.x, world.view.x + 10, world.view.x + world.view.w - 10),
    o = topFor(x, ptr.y, b);
  if (o) return { x: o.x, z: o.z + 2, y: o.y + (Rad(o) + b.r * scaleAt(o.z)) * 0.84 + 10, o };
  if (b.lift !== undefined) {
    // in the air: it follows the hand at one distance from us, until the hand brings it down to the snow
    const y = groundY(b.lift) - ptr.y;
    if (y > surf(x, b.lift) + b.r * scaleAt(b.lift) * 0.8) return { x, z: b.lift, y };
    b.lift = undefined;
  }
  let z = zAt(ptr.y + b.r * 0.8);
  z = clamp(zAt(ptr.y + b.r * 0.8 * scaleAt(clamp(z, Z0, Z1))), -600, zMax());
  for (const t of world.blocks) if (z < t.z + 14 && t.solidAt(ptr.x, ptr.y)) z = t.z + 26 + b.r; // it stops at a wall
  return { x, z, ground: 1 };
}
export const zMax = () => Math.min(Z1 - 20, zAt(world.view.y + world.view.h) - 30);
function burst(b, t) {
  // a thrown ball meets something
  b.dead = 1;
  puff(b.x, b.y, b.z + 8, 30, 130, 7);
  const Y = sy(b);
  if (t) {
    t.carve && t.mask && t.carve(b.x, Y, Rad(b) * 2.6, 1);
    // no mark on a visitor, who will move on, in an opening, or on a thin pole, where it would hang in the air
    const r = Rad(b) * 0.9,
      broad = [[r, 0], [-r, 0], [0, r], [0, -r]].filter(([x, y]) => t.solidAt && t.solidAt(b.x + x, Y + y)).length > 2; // prettier-ignore
    if (broad && !t.hitW && !(t.hollow && t.hollow(b.x, Y)))
      world.splats.push({ x: b.x, y: Y, z: t.z + 1.5, r: Rad(b) * 1.5, t: 0, a: rnd(6) });
    if (world.splats.length > 14) world.splats.shift();
    t.bend && t.shake(b.x, Y, 0.8);
    t.onhit && t.onhit(b);
  }
}
// The hand opens: the ball is thrown, stacked, packed onto a lantern or set down
export function letGo(b) {
  const o = b.over,
    speed = Math.hypot(ptr.vx, ptr.vy);
  b.src = b.over = null;
  b.lift = undefined;
  if (speed > 700) {
    const up = clamp(-ptr.vy, -900, 2200);
    Object.assign(b, {
      thrown: 1,
      vx: clamp(ptr.vx * 0.55, -1100, 1100),
      vz: -up * 0.62,
      vy: Math.max(90, up * 0.3 + 170)
    });
  } else {
    b.vx = b.vz = b.vy = 0;
    if (!toLantern(b, 110) && o) stackOn(b, o);
  }
}
let healRow = 0, // the row of snow that fills in next
  healed = false;
export function step(dt) {
  const fill = world.quiet > STAYS ? 0.022 : 0.002; // tracks last minutes while somebody plays, then about one
  for (let q = 0; q < 6; q++) {
    healRow = (healRow + 1) % NZ;
    for (let i = 0, k = healRow * NX; i < NX; i++, k++) {
      const d = h0[k] - h[k];
      if (d) {
        h[k] = Math.abs(d) < 0.05 ? h0[k] : h[k] + d * fill;
        healed = true;
      }
    }
    if (healRow || !healed) continue;
    healed = false; // the picture of it is sent over once for all the rows, since so little changes
    world.hDirty = true;
  }
  for (const l of world.lamps) l.step(dt);
  for (const t of world.things) t.bend && t.spring(dt);
  for (const c of world.candles) {
    if (c !== world.tray) {
      const s = surf(c.x, c.z) - (c.low || 0);
      c.vy = (c.vy || 0) - 1500 * dt;
      c.y = Math.max(s, (c.y ?? s) + c.vy * dt);
      if (c.y === s) c.vy = 0;
    }
    const n = world.balls.filter(b => b.lan === c && b.fly >= 1).length;
    c.glow = mix(c.glow ?? 0, 0.6 + (0.5 * n) / SLOTS.length + (n === SLOTS.length ? 0.4 : 0), Math.min(1, dt * 2));
    if (c.low) c.glow *= clamp(1.6 - c.low / (32 * scaleAt(c.z)), 0, 1); // the snow puts the flame out
    if (n === SLOTS.length && !c.done) {
      c.done = 1;
      c.glow = 2.4;
    }
    if (n < SLOTS.length) c.done = 0;
  }
  for (const b of world.balls) {
    const s = scaleAt(b.z),
      R = b.r * s;
    if (b.lan) {
      if (b.lan.lost) {
        b.lan = null;
        b.vy = 0;
        continue;
      }
      const c = b.lan,
        q = SLOTS[b.slot],
        [dx, dy, dz] = seat(c, q);
      b.fly = Math.min(1, b.fly + dt * 3);
      const t = ease(b.fly),
        tx = c.x + dx,
        tz = c.z + dz,
        ty = c.y + dy;
      if (b.fly < 1) {
        b.x = mix(b.f[0], tx, t);
        b.z = mix(b.f[2], tz, t);
        b.y = mix(b.f[1], ty, t) + Math.sin(t * Math.PI) * 70;
        b.r = mix(b.f[3], LR, t);
        if (b.fly > 0.97) puff(tx, ty, tz, 2, 30, 4);
      } else {
        b.x = tx;
        b.y = ty;
        b.z = tz;
        b.r = LR;
      }
      continue;
    }
    if (b === world.held) {
      const A = aim(b),
        k = 1 - Math.exp(-dt * (20 - b.r * 0.1)),
        ox = b.x,
        oz = b.z,
        oy = b.y;
      b.over = A.o;
      b.x += (A.x - b.x) * k;
      b.z += (A.z - b.z) * k;
      const G = surf(b.x, b.z) + b.r * scaleAt(b.z) * 0.78,
        ty = A.ground ? G : Math.max(A.y, G);
      b.y += (ty - b.y) * k;
      if (b.y < G) b.y = G;
      const dx = b.x - ox,
        dz = b.z - oz,
        m = Math.hypot(dx, dz * 0.7);
      b.vx = mix(b.vx, dx / dt, 0.3);
      b.vz = mix(b.vz, dz / dt, 0.3);
      b.vy = mix(b.vy, (b.y - oy) / dt, 0.3);
      if (m > 0.15 && b.y < G + 5) {
        roll(b, dx, dz);
        const swept = world.scene.sweep?.(b.x, b.z), // there a ball clears the snow, digs no deeper and does not grow
          w = (Math.min(m, 50) / s) * clamp((1500 - m / dt / s) / 900, 0, 1); // only slow rolling gathers snow
        if (b.r < 82 && !swept)
          b.r +=
            w *
            (b.r < 36 ? 0.046 : 0.027) *
            (h[clamp(((b.z - Z0) / CZ) | 0, 0, NZ - 1) * NX + clamp((b.x / CX) | 0, 0, NX - 1)] >
            h0[clamp(((b.z - Z0) / CZ) | 0, 0, NZ - 1) * NX + clamp((b.x / CX) | 0, 0, NX - 1)] - 22
              ? 1
              : 0.15);
        if (!swept) dent(b.x, b.z, R * 0.8, Math.min(5, m * 0.12 + 0.3), 0.35, 9 + R * 0.22);
        if (Math.random() < m * 0.03) puff(b.x - dx, b.y - R * 0.7, b.z, 1, 60);
      }
      continue;
    }
    if (b.on) {
      const o = b.on;
      b.x = mix(b.x, o.x + Math.sin(b.seed * 9) * Rad(o) * 0.06, Math.min(1, dt * 14));
      b.z = mix(b.z, o.z + 1.5, Math.min(1, dt * 14));
      b.y = mix(b.y, o.y + (Rad(o) + R) * 0.8, Math.min(1, dt * 14));
      b.vx = b.vy = b.vz = 0;
      continue;
    }
    const pz = b.z;
    b.vy -= 1500 * dt;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    b.y += b.vy * dt;
    const G = surf(b.x, b.z),
      rest = G + R * 0.78 - (b.low || 0);
    if (b.thrown) {
      for (const l of world.lamps)
        if (Math.abs(b.z - l.z) < 60 && l.hit(b.x, sy(b))) {
          l.poke(clamp(b.vx / 90, -7, 7) || 4);
          burst(b);
          break;
        }
      if (b.dead) continue;
      // nearest first, so that a lantern on a wall is hit before the wall. What has `missed` can be tapped, but never hit
      const list = world.things.concat(...acts.map(a => (a.things ? a.things() : []))).filter(t => !t.missed).sort((a, b) => b.z - a.z); // prettier-ignore
      for (const t of list)
        if (t.z <= pz && t.z > b.z - 4 && t.solidAt && t.z > -900 && (t.solidAt(b.x, sy(b)) || t.snowAt(b.x, sy(b)))) {
          b.z = t.z + 4;
          if (b.r < 36) burst(b, t);
          else {
            b.vz *= -0.25;
            b.vx *= 0.4;
            puff(b.x, b.y, b.z, 20, 90);
            t.onhit && t.onhit(b);
          }
          break;
        }
      if (b.dead) continue;
      // out over the water it flies on until it falls in, short of whatever stands on the other side
      if (world.scene.water && b.z < -610) {
        b.z = Math.max(b.z, -900);
        if (b.y <= 0) {
          splash(b.x, b.z);
          b.dead = 1;
        }
        continue;
      }
    }
    if (b.y < rest) {
      const v = Math.hypot(b.vx, b.vy, b.vz);
      if (b.thrown && v > 620 && b.r < 30) {
        burst(b);
        dent(b.x, b.z, R * 2.2, -R * 0.3);
        continue;
      }
      if (b.vy < -160) {
        puff(b.x, G + 4, b.z + 4, Math.min(22, b.r / 3), 80);
        dent(b.x, b.z, R * 0.85, Math.min(12, -b.vy * 0.012), 0.4);
      }
      b.y = rest;
      b.vy *= -0.1;
      b.thrown = 0;
      b.vx += ((surf(b.x - 12, b.z) - surf(b.x + 12, b.z)) / 24) * 620 * dt;
      b.vz += ((surf(b.x, b.z - 16) - surf(b.x, b.z + 16)) / 32) * 620 * dt;
      const f = Math.exp(-dt * 2.4);
      b.vx *= f;
      b.vz *= f;
      if (Math.hypot(b.vx, b.vz) < 12) b.vx = b.vz = 0;
      else {
        roll(b, b.vx * dt, b.vz * dt);
        if (Math.hypot(b.vx, b.vz) > 40) dent(b.x, b.z, R * 0.7, 0.8, 0.35, 10);
      }
    } else if (b.vx || b.vz) roll(b, b.vx * dt, b.vz * dt);
    if (b.x < world.view.x + R * 0.5) {
      b.x = world.view.x + R * 0.5;
      b.vx = Math.abs(b.vx) * 0.3;
    }
    if (b.x > world.view.x + world.view.w - R * 0.5) {
      b.x = world.view.x + world.view.w - R * 0.5;
      b.vx = -Math.abs(b.vx) * 0.3;
    }
    if (b.z > zMax()) {
      b.z = zMax();
      b.vz = -Math.abs(b.vz) * 0.3;
    }
    if (b.z < -610) {
      b.z = -610;
      b.vz = Math.abs(b.vz) * 0.2;
    }
    if (b.thrown) continue; // it has already met any wall, above
    for (const t of world.blocks)
      if (b.z < t.z + R * 0.9 && b.z > t.z - 130 && b.y < 150 * t.k && b.x > t.ends[0] && b.x < t.ends[1]) {
        b.z = t.z + R * 0.9;
        b.vz = Math.abs(b.vz) * 0.25;
      }
  }
  for (const b of world.balls) if (b.dead) drop(b);
  world.balls = world.balls.filter(b => !b.dead);
  for (let i = 0; i < world.balls.length; i++)
    for (let j = i + 1; j < world.balls.length; j++) {
      const a = world.balls[i],
        b = world.balls[j];
      if (a.on === b || b.on === a || (a.lan && b.lan)) continue;
      const dx = b.x - a.x,
        dy = b.y - a.y,
        dz = (b.z - a.z) * 0.85,
        d = Math.hypot(dx, dy, dz) || 1,
        m = (Rad(a) + Rad(b)) * 0.9;
      if (d >= m) continue;
      const s = a.r < b.r ? a : b,
        o = s === a ? b : a;
      if (s.thrown && s.r < 30 && s !== world.held) {
        burst(s);
        if (above(o) || o.on) {
          const t = tower(o);
          t[t.length - 1].wob = 1;
        }
        continue;
      }
      if (
        s !== world.held &&
        o !== world.held &&
        !s.on &&
        !s.lan &&
        !o.lan &&
        s.y > o.y + Rad(o) * 0.5 &&
        !above(o) &&
        s.vy <= 0 &&
        s.r < o.r * 1.3
      ) {
        if (stackOn(s, o)) continue;
      }
      const wa = a === world.held || a.on || a.lan || above(a) ? 0 : b.r,
        wb = b === world.held || b.on || b.lan || above(b) ? 0 : a.r,
        w = wa + wb;
      if (!w) continue;
      const p = (m - d) / d;
      if (wa) {
        a.x -= (dx * p * wa) / w;
        a.z -= (dz * p * wa) / w;
        a.vx -= dx * p * 3;
        a.vz -= dz * p * 3;
      }
      if (wb) {
        b.x += (dx * p * wb) / w;
        b.z += (dz * p * wb) / w;
        b.vx += dx * p * 3;
        b.vz += dz * p * 3;
      }
    }
  for (const p of world.bits) {
    p.t += dt;
    if (!p.up) p.vy -= 420 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (!p.up && p.y < Math.min(surf(p.x, p.z), p.from) - 2) p.t = 9;
  }
  world.bits = world.bits.filter(p => p.t < p.l);
  for (const s of world.splats) s.t += dt;
  world.splats = world.splats.filter(s => s.t < 45);
}
