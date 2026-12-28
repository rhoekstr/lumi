// Whoever passes through: neighbors on foot, and shy animals. A place says how they look.
import { Sheet, oval, path } from '../engine/sheet.js';
import { any, clamp, ease, groundY, mix, rnd, scaleAt } from '../engine/stage.js';
import { Thing } from '../engine/things.js';
import { dent, footprint, puff, surf } from '../engine/snowfield.js';
import { world } from '../engine/world.js';
import { lantern } from './lantern.js';

const tmp = {};
// A sheet for something drawn afresh every frame
export const live = (n, w, h) => (tmp[n] ||= new Sheet(w, h, { ss: 1.6, live: 1 }));
// A figure that moves through the scene
export class Actor extends Thing {
  constructor(o) {
    super({ flat: 1, clip: 1, sink: 2, fog: 0.5, hop: 0, tone: 0.14, ...o }); // dark enough to stand out against a lit window
  }
  solidAt(x, y) {
    const w = this.hitW * this.k,
      h = this.hitH * this.k;
    return Math.abs(x - this.x) < w && y > this.y - h && y < this.y;
  }
  draw() {
    this.paint(world.time);
    super.draw();
  }
}
// Someone walking to the right, with their feet at (70, 140). With `look.oneArm` they have no arm on this side, and the
// place draws it. With `look.hood` the hood of the coat is up, in place of a hat.
// With `look.hair`, a color, their head is bare.
// `look.skin` is for a darker face than the usual one
export function person(s, t, look, carry = (x, y) => lantern(s, x, y, 0.5, 6)) {
  const st = Math.sin(t * 7),
    bob = Math.abs(Math.cos(t * 7)) * 2.4,
    y = -bob,
    down = look.long ? 18 : 0, // how much longer the coat is
    [skin, warm] = look.skin ? [look.skin, '#1c0f08'] : ['#d9a17c', '#3a2012'], // a face catches its own lantern
    leg = (a, c) => {
      const kx = 66 + a * 9,
        fx = 66 + a * 19,
        fy = 136 - Math.max(0, a * (c ? 1 : -1)) * 5;
      s.line(path(`M66 ${96 + y}Q${kx + 3} ${114 + y} ${fx} ${fy}`), 10, look.trouser, 0, 0.1);
      s.fill(path(`M${fx - 6} ${fy - 6}h11q8 3 9 9h-21z`), '#4a3426', 2, 0, 0.2);
    };
  leg(-st, 0);
  s.line(path(`M64 ${64 + y}Q${58 + st * 8} ${78 + y} ${58 + st * 14} ${90 + y}`), 9, look.coatD, 0, -0.2);
  s.fill(oval(58 + st * 14, 91 + y, 5), look.mitten, 0);
  leg(st, 1);
  s.fill(
    path(
      `M52 ${60 + y}Q66 ${48 + y} 79 ${60 + y}L${83 + down / 9} ${101 + y + down}Q66 ${107 + y + down} ${48 - down / 9} ${101 + y + down}Z`
    ),
    look.coat,
    2,
    0.15,
    0.1
  );
  s.ink(path(`M71 ${58 + y}Q74 ${80 + y} 75 ${102 + y}M54 ${84 + y}l12 2`), 1.6, 'rgba(0,0,0,.35)');
  if (look.long)
    for (let v = 68; v < 116; v += 10) s.ink(path(`M50 ${v + y}Q66 ${v + 5 + y} 82 ${v + y}`), 1.3, 'rgba(0,0,0,.3)'); // quilted
  s.fill(oval(57, 53 + y, 10, 8), look.coatD, 1, -0.3, 0.2); // the hood, down
  s.fill(oval(68, 40 + y, 12, 13), skin, 2, 0.2, 0, warm);
  s.fill(path(`M79 ${39 + y}q5 3 0 6z`), skin, 2, 0.5, 0, warm);
  s.wash(oval(75, 38 + y, 1.6), '#20150f');
  s.fill(
    path(`M54 ${54 + y}Q68 ${62 + y} 82 ${53 + y}L82 ${60 + y}Q68 ${68 + y} 54 ${61 + y}Z`),
    look.scarf,
    4,
    0,
    0.1
  );
  s.fill(
    path(
      `M58 ${58 + y}Q${40 - st * 3} ${62 + y} ${32} ${70 + y + st * 3}L${34} ${77 + y + st * 3}Q48 ${70 + y} 60 ${66 + y}Z`
    ),
    look.scarf,
    1,
    -0.3
  );
  if (look.hood) {
    // up, and pointed at the back
    s.fill(path(`M50 ${64 + y}Q46 ${40 + y} 52 ${27 + y}Q51 ${20 + y} 47 ${15 + y}Q70 ${12 + y} 82 ${33 + y}Q71 ${29 + y} 68 ${40 + y}Q67 ${52 + y} 76 ${62 + y}Q62 ${70 + y} 50 ${64 + y}Z`), look.coat, 5, 0, 0.25); // prettier-ignore
    s.ink(path(`M82 ${33 + y}Q71 ${29 + y} 68 ${40 + y}Q67 ${52 + y} 76 ${62 + y}`), 2.2, 'rgba(0,0,0,.3)');
  } else if (look.hair) s.fill(path(`M56 ${42 + y}Q53 ${26 + y} 68 ${26 + y}Q79 ${26 + y} 80 ${33 + y}Q70 ${31 + y} 64 ${34 + y}Q63 ${40 + y} 56 ${42 + y}Z`), look.hair, 4, 0, 0.3); // prettier-ignore
  else {
    s.fill(path(`M54 ${36 + y}C54 ${18 + y} 80 ${16 + y} 82 ${35 + y}Q68 ${30 + y} 54 ${36 + y}Z`), look.hat, 4, 0, 0.4);
    s.ink(path(`M54 ${35 + y}Q68 ${29 + y} 82 ${34 + y}`), 5, 'rgba(0,0,0,.22)');
  }
  if (look.oneArm) return;
  s.line(path(`M72 ${64 + y}Q84 ${76 + y} 96 ${78 + y}`), 9, look.coatD, 5, 0.3);
  s.fill(oval(97, 78 + y, 5), look.mitten, 6);
  carry(99, 104 + y + st * 1.4, s);
}

// Someone steps out of one house, crosses the snow and goes in at another.
//   from   the house to start at, or its number. Any house if left out
//   glow, high   the color of the light they carry, or 0 for none, and how high it is
//   around       what else stands in the way, such as a rock nobody lives in
export function visit(houses, looks, from, { carry, glow = [1.2, 0.6, 0.21], high = 36, around = [] } = {}) {
  const A = houses[from] || from || any(houses),
    B = any(houses.filter(h => h !== A));
  if (A.open || B.open) return;
  const look = any(looks);
  // The way there goes around whatever house stands in it, or anything in `around`, not through it.
  // It gives up after a few turns, so it cannot go round forever
  const way = (p, q, tries = 3) => {
    const inTheWay = [...around, ...houses].find(h => {
      const t = (h.z - p.z) / (q.z - p.z),
        x = mix(p.x, q.x, t);
      return t > 0 && t < 1 && x > h.ends[0] - 30 && x < h.ends[1] + 30;
    });
    if (!inTheWay || !tries) return [p, q];
    const [left, right] = inTheWay.ends,
      x =
        Math.abs(p.x - left) + Math.abs(q.x - left) < Math.abs(p.x - right) + Math.abs(q.x - right)
          ? left - 45
          : right + 45,
      toward = Math.sign(q.z - p.z) * 40;
    return [...way(p, { x, z: inTheWay.z - toward }, tries - 1), ...way({ x, z: inTheWay.z + toward }, q, tries - 1)];
  };
  const p = c => ({ x: c.wx(c.door + 23), z: c.z + 6 }),
    s0 = p(A),
    s3 = p(B),
    out = 110,
    P = [s0, ...way({ x: s0.x, z: s0.z + out }, { x: s3.x, z: s3.z + out }), s3],
    T = P.slice(1).map((q, i) => Math.hypot(q.x - P[i].x, (q.z - P[i].z) * 0.7)),
    end = T.length - 1,
    sp = 62,
    tot = T.reduce((a, b) => a + b) / sp;
  let last = 0,
    al = 0,
    foot = 1,
    w = -0.8,
    stop = 0,
    dir = 1;
  const me = new Actor({
    sheet: live('person', 150, 146),
    x: s0.x,
    z: s0.z,
    px: 66 / 150,
    py: 140 / 146,
    hitW: 26,
    hitH: 128
  });
  me.paint = t => {
    me.sheet.clear();
    person(me.sheet, stop > 0 ? 0 : t, look, carry);
  };
  me.touch = () => {
    stop = 1.4;
    me.hop = 1;
  };
  me.onhit = () => {
    stop = 2;
    me.hop = 1;
  };
  return {
    step(t, dt) {
      if (stop > 0) stop -= dt;
      else w += dt;
      me.hop = Math.max(0, me.hop - dt * 1.6);
      const d = clamp(w * sp, 0, tot * sp),
        t0 = w + 0.8;
      A.ajar = t0 < 0.8 ? ease(t0 / 0.8) : ease(1 - (w - 1.5) / 0.8);
      B.ajar = w > tot - 2.1 ? (w < tot + 0.3 ? ease((w - tot + 2.1) / 0.8) : ease(1 - (w - tot - 0.3) / 0.8)) : 0;
      let q = d,
        i = 0;
      while (i < end && q > T[i]) q -= T[i++];
      const u = clamp(q / T[i], 0, 1),
        ox = me.x,
        m = P[i],
        n = P[i + 1];
      let nx = mix(m.x, n.x, u),
        nz = mix(m.z, n.z, u);
      if (end === 2 && i === 1) nz += Math.sin(u * Math.PI) * 50;
      const e = w < 0.1 ? 1 : Math.min(1, dt * 7);
      me.x = mix(me.x, nx, e);
      me.z = mix(me.z, nz, e);
      if (Math.abs(me.x - ox) > 0.05) dir = me.x > ox ? 1 : -1;
      al = clamp(w * 4, 0, 1) * clamp((tot + 0.35 - w) * 4, 0, 1);
      me.flip = dir < 0 ? 1 : 0;
      me.k = scaleAt(me.z) * 0.82;
      me.em = 3 * al;
      me.up = Math.max(0, surf(me.x, me.z)) + Math.sin(me.hop * Math.PI) * 16;
      if (w > 0 && w < tot && d - last > 15) {
        last = d;
        foot = -foot;
        const across = i > 0 && i < end;
        footprint(me.x + (across ? 0 : foot * 4), me.z + (across ? foot * 7 : 0), 4);
      }
      if (w > tot + 1.2) {
        A.ajar = B.ajar = 0;
        return false;
      }
    },
    lights(add) {
      if (glow && al > 0.1)
        add(
          me.x + dir * 26 * me.k,
          high * me.k + me.up,
          me.z + 4,
          150 * me.k,
          glow.map(c => c * al)
        );
    },
    things: () => (al > 0.05 ? [me] : [])
  };
}

// Hands that go up after a tap, and come down again. `up` goes from 0 to 1
export function handsUp() {
  let left = 0; // seconds
  return {
    up: 0,
    raise: () => (left = 2.4),
    tick(dt) {
      left = Math.max(0, left - dt);
      this.up += ((left > 0 ? 1 : 0) - this.up) * Math.min(1, dt * 6);
    }
  };
}

// `trip` is a crossing whose people stand still while they answer a touch, instead of hurrying on. `hands` is theirs, from
// `handsUp`
export function pausing(trip, hands) {
  const [me] = trip.things();
  me.touch = me.onhit = hands.raise;
  return {
    ...trip,
    step(t, dt) {
      hands.tick(dt);
      return hands.up > 0.3 || trip.step(t, dt);
    }
  };
}

// Moves someone along `way`, to where they are at `now`. Each point is [seconds, x, z, size, height on the stage]. Between two
// points without a height they are on the snow. Says whether they are far off, where the height is given
export function follow(me, way, now) {
  const next = way.findIndex(p => p[0] > now),
    i = next < 0 ? way.length - 1 : Math.max(1, next),
    [from, to] = [way[i - 1], way[i]],
    between = n => mix(from[n], to[n], clamp((now - from[0]) / (to[0] - from[0]), 0, 1)),
    far = from[4] && to[4];
  Object.assign(me, { x: between(1), z: between(2), k: between(3), flip: to[1] < from[1] ? 1 : 0 });
  me.clip = me.shadow = !far;
  me.up = far ? groundY(me.z) - between(4) : surf(me.x, me.z) * 0.6 + 2;
  return far;
}

// Someone crosses from one side to the other, and hurries on if they are touched.
//   paint(time)   draws them on the sheet, facing right with the ground at its foot
//   lamp          where their light is, if they have one: how far along the sheet, and how high
//   glow, reach   the color of that light, and how far it goes
//   tracks        how far to each side the runners or wheels leave a line, and `every` how close together its marks are
//   from          { x, dir } to set out from somewhere in the view, and which way. From either edge if left out
//   steps         whoever walks leaves footprints. Each is [how far ahead of the middle, size]
//   tone          how light it is, if not as dark as the other figures. 1 is as painted
//   stop          { at, busy }: they stop once at `at(dir)`, across the stage, until `busy(seconds there)` is false
export function crossing({
  from,
  sheet,
  paint,
  z,
  k,
  speed,
  hitW,
  hitH,
  lamp,
  glow = [1.5, 0.75, 0.26],
  reach = 250,
  tracks = [12, -16],
  every = 14,
  steps = [],
  tone,
  stop
}) {
  const dir = from ? from.dir : Math.random() < 0.5 ? 1 : -1,
    v = world.view,
    away = sheet.w / 2 + 25,
    me = new Actor({
      sheet,
      x: from ? from.x : dir > 0 ? v.x - away : v.x + v.w + away,
      z,
      k,
      em: 3,
      hitW,
      hitH,
      ...(tone && { tone }),
      flip: dir < 0 ? 1 : 0
    });
  let last = 0,
    foot = 1,
    hurry = 0,
    there = 0; // how long they have stood at their stop, in seconds
  me.paint = t => {
    sheet.clear();
    paint(t);
  };
  me.touch = me.onhit = () => {
    hurry = 1;
  };
  // from 0 to 1 as they come into view, so that their light fades in and out at the edges
  const near = () => {
    const now = world.view;
    return clamp(Math.min(me.x - now.x + away, now.x + now.w + away - me.x) / 180, 0, 1);
  };
  return {
    step(t, dt) {
      // once there, they stay until done, even if the spot moves on
      if (stop && (there || (me.x - stop.at(dir)) * dir >= 0)) {
        if (stop.busy((there += dt))) return true;
        stop = 0;
      }
      hurry = Math.max(0, hurry - dt * 0.35);
      me.x += dir * speed * (1 + 1.16 * hurry) * dt;
      me.up = surf(me.x, z) * 0.6 + 3;
      if (Math.abs(me.x - last) > every) {
        last = me.x;
        const X = me.x - dir * sheet.w * 0.28;
        for (const side of tracks) dent(X, z + side, 8, 4, 0.4, 14);
        foot = -foot;
        for (const [ahead, size] of steps) footprint(me.x + dir * ahead, z + foot * 1.8 * size, size);
        puff(me.x + dir * sheet.w * 0.19, 6, z, (1 + hurry * 4) | 0, 50, 5);
      }
      const now = world.view; // the screen may have been turned since
      return dir > 0 ? me.x < now.x + now.w + away + 20 : me.x > now.x - away - 20;
    },
    lights(add) {
      if (lamp) add(me.x + dir * (lamp[0] - sheet.w / 2) * k, lamp[1] * k, z + 4, reach, glow.map(c => c * near())); // prettier-ignore
    },
    near,
    things: () => [me]
  };
}

// A shy animal crosses, stops once to look around, and runs if it is touched.
//   paint(sheet, still, stride)   draws it facing right
//   tone   how light it is, if not as dark as the other figures. 1 is as painted
//   stops  between which parts of the view it stops, from 0 to 1
export function passer({ sheet, paint, z, k, hitW, hitH, speed = 74, tone, stops = [0.3, 0.7] }) {
  const dir = Math.random() < 0.5 ? 1 : -1,
    v = world.view;
  let stop = rnd(...stops) * v.w + v.x,
    wait = 0,
    waited = 0,
    ph = 0,
    run = 0;
  const me = new Actor({
    sheet,
    x: dir > 0 ? v.x - 50 : v.x + v.w + 50,
    z,
    k,
    hitW,
    hitH,
    ...(tone && { tone }),
    flip: dir < 0 ? 1 : 0
  });
  const bolt = () => {
    run = 1;
    wait = 0;
    waited = 1;
  };
  me.touch = bolt;
  me.onhit = bolt;
  me.paint = () => {
    sheet.clear();
    paint(sheet, wait > 0, ph);
  };
  return {
    step(t, dt) {
      const go = wait <= 0;
      if (!waited && (me.x - stop) * dir > 0) {
        waited = 1;
        wait = 2.6;
      }
      if (wait > 0) wait -= dt;
      me.up = Math.max(0, surf(me.x, z));
      if (go) {
        me.x += dir * (speed + run * 130) * dt;
        ph += dt * (13 + run * 10);
        if (Math.random() < dt * 7) footprint(me.x, z, 3);
      }
      const now = world.view; // the screen may have been turned since
      if (dir > 0 ? me.x > now.x + now.w + 60 : me.x < now.x - 60) return false;
    },
    things: () => [me]
  };
}
