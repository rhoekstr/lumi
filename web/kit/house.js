// Houses any place can build: walls, a door that opens, windows that go dark for a while, a smoking chimney,
// and a roof whose snow can slide off. A place gives the measurements, the colors and the kind of wall.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, clamp, ease, gl, groundY, mix, rnd, scaleAt } from '../engine/stage.js';
import { Thing } from '../engine/things.js';
import { dent, puff } from '../engine/snowfield.js';
import { draw, quad } from '../engine/draw.js';
import { fire } from '../engine/surprises.js';
import { did } from '../engine/did.js';
import { embers } from './glow.js';
import { longShape, roof, roofShade, roofShape } from './roof.js';
import { bank, dice } from './snow.js';

/* ---------- Walls ---------- */
// Round logs. The gable is toward us, or at the end of a long house
function logs(house, s, R) {
  const { w, side: sd, hh, gable: g, z: fz, col: C } = house,
    P = (u, v) => house.pt(u, v),
    eb = hh + sd * 0.1;
  if (house.long) endWall(house, s);
  else s.fill(poly(P(w, -10), P(w + sd, sd * 0.2 - 10), P(w + sd, eb), P(w, hh)), C.side, fz - 30, 0.72, 0);
  for (let v = 8; v < hh; v += 12)
    s.ink(poly(P(w, v), P(w + sd, sd * 0.2 + (v * (eb - sd * 0.2)) / hh)), 2, 'rgba(8,8,16,.45)');
  s.fill(poly(P(0, -10), P(w, -10), P(w, hh), P(w / 2, hh + g), P(0, hh)), C.front, fz, 0, 0);
  for (let v = 0; v < hh + g - 12; v += 12) {
    const e = v > hh ? (((v - hh) / g) * w) / 2 : 0,
      y1 = P(0, v);
    s.fill(box(P(e, 0)[0], y1[1] - 12, w - 2 * e, 11, 4), R() < 0.5 ? C.front : C.log, fz, 0, 0.22);
    s.ink(poly(P(e, v), P(w - e, v)), 1.2, 'rgba(8,6,12,.42)');
  }
  for (let i = 0; i < 130; i++) {
    const v = R(0, hh + g * 0.7),
      e = v > hh ? (((v - hh) / g) * w) / 2 : 0,
      u = R(e, w - e - 20),
      l = R(14, 50);
    s.ink(
      poly(P(u, v), P(Math.min(w - e, u + l), v + R(-1, 1))),
      R(2, 6),
      ['rgba(255,190,130,.13)', 'rgba(20,10,40,.20)', 'rgba(70,90,150,.10)', 'rgba(230,120,70,.12)'][i % 4]
    );
  }
  for (let i = 0; i < 60; i++) {
    const t = R(),
      v = R(4, hh - 4),
      y0 = mix(0, sd * 0.2, t) + v;
    s.ink(
      poly(P(w + sd * t, y0), P(Math.min(w + sd, w + sd * t + R(10, 34)), y0 + 5)),
      R(2, 5),
      i % 2 ? 'rgba(10,8,34,.22)' : 'rgba(210,140,90,.12)'
    );
  }
  if (C.trim) {
    s.fill(box(...P(-3, hh), 9, hh + 10), C.trim, fz + 3, -0.1);
    s.fill(box(...P(w - 6, hh), 9, hh + 10), C.trim, fz + 3, 0.1);
  } else
    for (let v = 6; v < hh; v += 12)
      for (const u of [0, w]) {
        s.fill(oval(...P(u, v), 6.4), C.end, fz + 4, 0, 0.1);
        s.ink(oval(...P(u, v), 3.4), 0.8, 'rgba(20,10,5,.5)');
      }
}
// The end of the house, up to the peak of its gable
export function endWall(house, s) {
  const { w, side, hh, gable, z, col } = house,
    ends = [
      [w, -10],
      [w + side, side * 0.2 - 10],
      [w + side, hh + side * 0.1],
      [w + side * 0.5, hh + gable],
      [w, hh]
    ];
  s.fill(poly(...ends.map(at => house.pt(...at))), col.side, z - 30, 0.72, 0);
}
// The end of a house and its front with the gable, in plain color
export function gableWall(house, s) {
  const { w, side, hh, gable, z, col } = house,
    P = (u, v) => house.pt(u, v);
  if (house.long) endWall(house, s);
  else s.fill(poly(P(w, -10), P(w + side, side * 0.2 - 10), P(w + side, hh + side * 0.1), P(w, hh)), col.side, z - 30, 0.72); // prettier-ignore
  s.fill(poly(P(0, -10), P(0, hh), P(w / 2, hh + gable), P(w, hh), P(w, -10)), col.front, z, 0, 0.05);
}
// The end of a house and its long front, in plain color. Brick, boards or stone are drawn over them
export function longWall(house, s) {
  const { w, hh, z, col } = house;
  endWall(house, s);
  s.fill(poly(...[[0, -10], [w, -10], [w, hh + 8], [0, hh + 8]].map(at => house.pt(...at))), col.front, z, 0, 0.05); // prettier-ignore
}
// A level line along the end of a house, from the height `v` of its front
export function endLine(house, v) {
  const { w, side, hh } = house;
  return poly(house.pt(w, v), house.pt(w + side, side * 0.2 + (v * (hh - side * 0.1)) / hh));
}
// Shutters beside the windows, with slats
export function shutters(s, at, z, windows, color, slat) {
  for (const [u, v, w, h] of windows)
    for (const x of [u - 18, u + w + 5]) {
      const [a, b] = at(x, v + h + 2);
      s.fill(box(a, b, 13, h + 4), color, z + 6, 0, 0.1);
      for (let y = b + 5; y < b + h; y += 5) s.ink(path(`M${a + 2} ${y}h9`), 1, slat);
    }
}
// Upright boards, with the gable toward us. `gap` is the color between them
export function boarded(house, s, R) {
  const { w, side, hh, gable, z, col } = house,
    gap = col.gap || 'rgba(16,20,26,.42)',
    P = (u, v) => house.pt(u, v),
    roofAt = u => hh + gable - (Math.abs(u - w / 2) * gable * 2) / w;
  gableWall(house, s);
  for (let u = 6; u < w; u += R(10, 15)) {
    s.ink(poly(P(u, -10), P(u, roofAt(u))), 1.2, gap);
    if (R() < 0.7) s.wash(poly(P(u, R(0, 40)), P(u, roofAt(u)), P(u + 9, roofAt(u + 9)), P(u + 9, R(0, 40))), R() < 0.5 ? 'rgba(236,230,206,.10)' : 'rgba(40,30,24,.16)'); // prettier-ignore
  }
  for (let t = 0.05; t < 1; t += R(0.06, 0.1)) s.ink(poly(P(w + side * t, side * 0.2 * t - 8), P(w + side * t, hh + side * 0.1 * t)), 1, gap); // prettier-ignore
  for (const u of [0, w - 9]) s.fill(box(...P(u, hh + 4), 9, hh + 12), col.trim, z + 4, 0, 0.1);
}

// Smooth plaster over a stone foot, with the long side toward us
export function plaster(house, s, R) {
  const { w, side, hh, z, col } = house,
    P = (u, v) => house.pt(u, v);
  longWall(house, s);
  // where the trowel went, and where years of weather have
  for (let i = 0; i < 90; i++) {
    const [x, y] = P(R(14, w - 14), R(16, hh));
    s.wash(
      oval(x, y, R(8, 34), R(3, 9), R(-0.4, 0.4)),
      ['rgba(255,236,170,.10)', 'rgba(70,40,30,.10)', 'rgba(60,70,120,.08)'][i % 3]
    );
  }
  for (let i = 0; i < 30; i++) {
    const t = R(0.05, 0.95),
      [x, y] = P(w + side * t, side * 0.2 * t + R(14, hh - 8));
    s.wash(oval(x, y, R(5, 16), R(3, 8), -0.2), i % 2 ? 'rgba(40,24,40,.14)' : 'rgba(255,220,150,.08)');
  }
  s.fill(poly(P(-4, -10), P(w, -10), P(w, 17), P(-4, 17)), col.foot, z + 4, 0, 0.15);
  s.fill(
    poly(P(w, -10), P(w + side, side * 0.2 - 10), P(w + side, side * 0.2 + 15), P(w, 17)),
    col.foot,
    z - 28,
    0.72,
    0.1
  );
  for (let u = R(10, 26); u < w; u += R(20, 40)) s.ink(poly(P(u, 0), P(u + R(-3, 3), 16)), 1.4, 'rgba(8,8,16,.5)');
  for (const u of [0, w - 8]) s.fill(box(...P(u, hh + 6), 8, hh + 12), col.post, z + 5, 0, 0.1); // corner posts
}

// Old brick, with the long side toward us
export function brick(house, s, R) {
  const { w, hh } = house,
    P = (u, v) => house.pt(u, v);
  longWall(house, s);
  for (let v = 0, row = 0; v < hh; v += 6, row++) {
    s.ink(poly(P(0, v), P(w, v)), 0.8, 'rgba(255,226,196,.13)');
    s.ink(endLine(house, v), 0.8, 'rgba(255,226,196,.08)');
    // no two bricks came out of the kiln the same
    for (let u = (row % 2) * 7; u < w - 14; u += 14)
      if (R() < 0.4)
        s.wash(
          box(...P(u + 0.6, v + 5.6), 12.8, 5),
          ['rgba(255,170,110,.14)', 'rgba(50,16,20,.2)', 'rgba(90,60,90,.14)'][(R() * 3) | 0]
        );
  }
}

/* ---------- What the glass shows ---------- */
function curtains(s, x, y, w, h, arch) {
  const cu = (c, d) => {
    for (const q of [s.a, s.e]) {
      q.fillStyle = c;
      q.fill(d);
    }
  };
  cu('#a04a2a', path(`M${x} ${y}h${w * 0.3}q-1 ${h * 0.5} -${w * 0.3} ${h * 0.75}z`));
  cu('#a04a2a', path(`M${x + w} ${y}h-${w * 0.3}q1 ${h * 0.5} ${w * 0.3} ${h * 0.75}z`));
  if (arch && w > 30) {
    cu('#5c2f18', path(`M${x + w * 0.3} ${y + h}v-9h${w * 0.4}v9z`));
    for (let i = -3; i < 4; i++)
      cu('#fff6d8', oval(x + w * (0.5 + i * 0.07), y + h - 18 + Math.abs(i) * 2.4, 1.3, 2.8));
  }
}
// Thin wooden bars in squares, over glowing glass
function lattice(s, x, y, w, h, color, z) {
  const across = Math.max(2, Math.round(w / 15)),
    down = Math.max(2, Math.round(h / 15));
  for (let i = 1; i < across; i++) s.fill(box(x + (w * i) / across - 1, y, 2, h), color, z);
  for (let i = 1; i < down; i++) s.fill(box(x, y + (h * i) / down - 1, w, 2), color, z);
}

// Smoke that rises from (x, y) on the stage. `seed` makes one chimney's smoke unlike the next one's.
// `fire` lights it from below, as when a log has just gone in
export const smoke = (x, y, k, seed, fire = 0) =>
  quad('smoke', x - 70 * k, y - 270 * k, 140 * k, 274 * k, q => gl.uniform4f(q.uC, seed, fire, 0, 0));

const FED = 6; // seconds a new log burns high
// A tap on this stack of wood takes a log to that house's fire
export function feeds(wood, house) {
  wood.touch = () => {
    wood.shake(wood.x, wood.y - 40 * wood.k);
    house.stoke();
  };
}

/* ---------- The house ---------- */
// x is where its left wall meets the ground. The side runs off to the right, or to the left when it is flipped.
//   w, side, hh, gable   how wide, how deep, how high the walls are, and the roof above them
//   long                 the long side faces us, and the roof slopes down over the door
//   peak                 how far along the front the ridge is, if not in the middle
//   door                 how far along the front it is
//   win, sideWin         windows on the front [along, up, wide, high], and on the side with along as a share of it.
//                        A 0 at the end of a front one keeps its light off the snow
//   walls                what draws them. Logs, if left out
//   lattice, arch        square bars in the windows instead of curtains, or a Finnish Christmas arch of candles
//                        between them
//   adorn(sheet, at, z)  draws what hangs on or leans against the front
//   glass                the light in the windows, from the top down
//   flue                 how far the chimney stands above the ridge. `chimney() {}` leaves it out
//   snow, sag            how thick it lies on the roof, and how far it hangs over the eave
//   banked               how high it has drifted against the walls
export class House extends Thing {
  constructor(o) {
    const c = {
        w: 210,
        side: 170,
        hh: 122,
        gable: 92,
        snow: 20,
        sag: 0.5,
        banked: 1,
        walls: logs,
        sideWin: [],
        flue: 30,
        glass: ['#d9822f', '#ffc163', '#ffdf98'],
        ...o
      },
      ox = 42 + Math.max(0, c.snow - 20) * 0.7, // room for the eaves, and more under thick snow
      cw = c.w + c.side + 2 * ox + 6,
      ch = c.hh + c.gable + 90;
    super({
      ...c,
      sheet: new Sheet(cw, ch, { ss: 1.6, snow: 1 }),
      k: scaleAt(c.z),
      px: ox / cw,
      py: (ch - 14) / ch,
      sink: 9,
      fog: 0.45,
      block: 1
    });
    Object.assign(this, {
      cw,
      ch,
      ox,
      oy: ch - 14,
      open: 0,
      lit: 1,
      dark: 0,
      fed: 0, // seconds the last log goes on burning
      slide: 0,
      doorDrawn: -1,
      doorS: new Sheet(60, 116, { ss: 1.4, live: 1 })
    });
    this.spots = this.spotsToTouch();
    this.body();
    this.roof();
    // only now, since some roofs place their own chimney
    if (this.ch0) {
      const [x, y] = this.pt(...this.ch0);
      this.spots.push({ box: [x - 17, y - 70, 34, 104], act: () => this.stoke(), air: 1 }); // the chimney and the smoke just above it
    }
  }
  // where its left and right ends stand
  get ends() {
    const a = this.wx(-10),
      b = this.wx(this.w + this.side + 10);
    return a < b ? [a, b] : [b, a];
  }
  wx(u) {
    return this.x + (this.flip ? -1 : 1) * u * this.k;
  }
  pt(u, v) {
    return [this.ox + u, this.oy - v];
  }
  body() {
    const { w, side: sd, hh, gable: g, z: fz, col: C } = this,
      s = this.sheet,
      P = (u, v) => this.pt(u, v);
    this.walls(this, s, dice((5 + this.x) | 0));
    for (const q of this.sideWin) this.sideWindow(s, q);
    for (const q of this.win) this.window(s, q, fz);
    this.shape = this.roofLine(P);
    this.doorway(s);
    this.adorn && this.adorn(s, P, fz);
    this.chimney(s);
    roofShade(s, this.shape);
  }
  // where the slopes and the edges of its roof are (see roof.js)
  roofLine(at) {
    const { w, side, hh, gable, peak } = this;
    return (this.long ? longShape : roofShape)(at, { width: w, side, wall: hh, gable, peak });
  }
  doorway(s) {
    s.fill(box(...this.pt(this.door - 5, 101), 56, 111, 2), this.col.trim || '#5a4636', this.z + 3);
    this.leaf(s, ...this.pt(this.door, 96), 46, 104, 0);
  }
  chimney(s) {
    const { w, side, hh, gable } = this,
      P = (u, v) => this.pt(u, v),
      at = w * 0.72 + side * 0.3,
      [low, high] = [hh + gable * 0.62, hh + gable + this.flue];
    s.fill(poly(P(at, low), P(at + 26, low), P(at + 26, high), P(at, high)), '#6b5a55', this.z - 40, 0.2);
    this.ch0 = [at + 13, high + 4];
  }
  window(s, [u, v, ww, wh], z) {
    const [x, y] = this.pt(u, v + wh),
      T = this.col.frame || this.col.trim || '#8a6a4c';
    s.fill(box(x - 5, y - 5, ww + 10, wh + 10, 2), T, z + 3);
    const g = s.e.createLinearGradient(0, y, 0, y + wh);
    this.glass.forEach((color, i) => g.addColorStop([0, 0.55, 1][i], color));
    s.fill(box(x, y, ww, wh, 1), '#5a3a1c', z + 2, 0, 0, g);
    s.fill(
      path(`M${x - 8} ${y + wh + 5}q${ww / 2 + 8} -13 ${ww + 16} 0q2 5 -5 5h-${ww + 6}q-7 0 -5 -5z`),
      SNOW,
      z + 10,
      0,
      0.8
    );
    if (this.lattice) return lattice(s, x, y, ww, wh, T, z + 4);
    curtains(s, x, y, ww, wh, this.arch);
    s.fill(box(x + ww / 2 - 1.5, y, 3, wh), T, z + 4);
    s.fill(box(x, y + wh * 0.42, ww, 3), T, z + 4);
  }
  onSide(t, up) {
    // a point on the side wall: how far along it, and how high
    const { side, hh } = this,
      low = side * 0.2 * t,
      high = hh + side * 0.1 * t;
    return this.pt(this.w + side * t, low + ((high - low) * up) / hh);
  }
  spotsToTouch() {
    const [x, y] = this.pt(this.door - 5, 101),
      around = (...points) => {
        const xs = points.map(p => p[0]),
          ys = points.map(p => p[1]),
          left = Math.min(...xs) - 5,
          top = Math.min(...ys) - 5;
        return [left, top, Math.max(...xs) + 5 - left, Math.max(...ys) + 5 - top];
      },
      dark = () => this.darken();
    return [
      { box: [x, y, 56, 111], act: () => this.knock(), door: 1 },
      ...this.win.map(([u, v, w, h]) => ({ box: around(this.pt(u, v), this.pt(u + w, v + h)), act: dark })),
      ...this.sideWin.map(([a, v, len, h]) => ({
        box: around(this.onSide(a, v), this.onSide(a + len, v), this.onSide(a, v + h), this.onSide(a + len, v + h)),
        act: dark
      }))
    ];
  }
  // Snow on the roof slides off. A knock on the wall is a knock at the door
  trickAt(x, y) {
    const hit = super.trickAt(x, y);
    if (hit && !hit.mild) return hit;
    if (!this.snowAt(x, y)) return { trick: () => this.knock(), spot: this.spots.find(s => s.door), mild: 1 };
    return y < this.y - this.hh * this.k ? { trick: () => this.shed(), mild: 1 } : null;
  }
  darken() {
    this.dark = this.dark > 0 ? 0 : 20;
  }
  // Someone puts a log on: sparks go up the chimney, and the windows burn brighter for a while
  stoke() {
    this.dark = 0;
    this.fed = FED;
    did('fire');
    this.spark = 0;
  }
  // how high the fire is after that, from 0 to 1
  get blaze() {
    return clamp(this.fed / 2.5, 0, 1);
  }
  knock() {
    // someone comes out, or looks out if a neighbor is already on the way
    if (!fire('walk', this) && !this.open) this.peek = 1.6;
  }
  sideWindow(s, [a, v, len, wh]) {
    const Q = (t, up) => this.onSide(t, up),
      b = a + len;
    s.fill(
      poly(Q(a - 0.03, v - 5), Q(b + 0.03, v - 5), Q(b + 0.03, v + wh + 5), Q(a - 0.03, v + wh + 5)),
      this.col.trim || '#8a6a4c',
      this.z - 20,
      0.72
    );
    s.fill(poly(Q(a, v), Q(b, v), Q(b, v + wh), Q(a, v + wh)), '#5a3a1c', this.z - 20, 0.72, 0, '#f3a54a');
    s.fill(
      poly(
        Q((a + b) / 2 - 0.008, v),
        Q((a + b) / 2 + 0.008, v),
        Q((a + b) / 2 + 0.008, v + wh),
        Q((a + b) / 2 - 0.008, v + wh)
      ),
      this.col.trim || '#8a6a4c',
      this.z - 18,
      0.72
    );
  }
  leaf(s, x, y, w, h, open) {
    // the door, swinging toward us
    const q = Math.cos(open * 1.35),
      ww = Math.max(5, w * q),
      dy = Math.sin(open * 1.35) * 9;
    const p = poly([x, y], [x + ww, y - dy * 0.3], [x + ww, y + h + dy], [x, y + h]);
    s.fill(p, this.col.door, this.z + 5, open * 0.6, 0);
    for (let i = 1; i < 4; i++)
      s.ink(poly([x + (ww * i) / 4, y], [x + (ww * i) / 4, y + h + (dy * i) / 4]), 1.2, 'rgba(0,0,0,.4)');
    s.fill(oval(x + ww * 0.84, y + h * 0.55, 2.2), '#d9b36a', this.z + 8);
  }
  roof() {
    const { sheet, z, snow } = this,
      roll = dice(99 + (this.x | 0));
    roof(sheet, this.shape, { z, snow, sag: this.sag, trim: this.col.trim, boards: this.col.roof }, roll);
    if (this.ch0) {
      const [x, y] = this.pt(this.ch0[0], this.ch0[1] - 4);
      const cap = 7 + snow * 0.3;
      sheet.fill(
        path(`M${x - 16} ${y + 1}q-3 -${cap * 0.8} 6 -${cap}q10 -5 20 0q9 ${cap * 0.2} 6 ${cap}q-16 5 -32 0z`),
        SNOW,
        z - 38,
        0,
        0.7
      );
    }
    this.drift(roll);
  }
  // snow against the walls, with the door left clear
  drift(roll) {
    const { sheet, z, w, side } = this,
      foot = 13 + 4 / this.k, // farther cabins stand deeper
      drift = (a, b, high, z, side) =>
        bank(sheet, [this.pt(a, foot), this.pt(b, foot)], high * this.banked, z, roll, side);
    if (this.door > 50) drift(-16, this.door - 12, 20, z + 12);
    if (this.door + 60 < w) drift(this.door + 62, w + 8, 24, z + 12);
    drift(w - 4, w + side + 16, 24, z - 10, 0.3);
  }
  tick(dt) {
    this.peek = Math.max(0, (this.peek || 0) - dt);
    this.open = Math.max(this.ajar || 0, ease(Math.min(1, 1.6 - this.peek, this.peek) * 1.4) * 0.6); // ajar: a neighbor is at the door
    if (this.dark > 0) {
      this.dark -= dt;
      this.lit = Math.max(0, this.lit - dt * 5);
      this.fed = 0;
    } else {
      const full = 1 + 0.5 * this.blaze;
      this.lit = this.lit < full ? Math.min(full, this.lit + dt * 1.2) : Math.max(full, this.lit - dt * 0.4);
    }
    if (this.fed > 0) this.burn(dt);
    this.em = 2.3 * this.lit;
    if (this.slide > 0) {
      this.slide -= dt;
      const [b, br, c, er] = this.shape.slope,
        k = 1 - this.slide / 1.1;
      // a larger roof needs more to clear it, and more snow lands below. A pointed roof has no width at the top, so it is
      // cleared by the width of its foot, but it holds less snow
      const down = Math.hypot(c[0] - b[0], c[1] - b[1]) / 7000,
        top = Math.hypot(br[0] - b[0], br[1] - b[1]) * down,
        foot = Math.hypot(er[0] - c[0], er[1] - c[1]) * down;
      for (let i = 0; i < Math.max(4, top, foot); i++) {
        const q = Math.random(),
          v = clamp(1 - k + rnd(-0.25, 0.1), 0, 1),
          X = mix(mix(b[0], br[0], q), mix(c[0], er[0], q), v) - this.ox,
          Y = this.oy - mix(mix(b[1], br[1], q), mix(c[1], er[1], q), v),
          x = this.wx(X),
          ex = this.wx(mix(c[0], er[0], q) - this.ox),
          ey = (this.oy - mix(c[1], er[1], q)) * this.k;
        this.carve(x, this.y - Y * this.k, 36 * this.k);
        puff(ex, ey, this.z + 24, 3, 46, 11);
        if (i < Math.max(4, top) && Math.random() < 0.5) dent(ex, this.z + 34, 34 * this.k, -2.6);
      }
      // the last of it goes with the rest, so no crumbs are left on that slope. A tall one needs more rows to be cleared
      if (this.slide <= 0) {
        const count = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 30),
          rows = Array.from({ length: count - 1 }, (_, i) => (i + 1) / count);
        this.crumbs = [
          ...(this.long ? [0, 0.6, 1.2].map(up => [...this.shape.edges[1].slice(1), up]) : []), // the slope behind
          ...(this.shape.aside || []).flatMap(row => [0.2, 1.1].map(up => [...row, up])),
          [c, er, 0.4],
          [c, er, -0.8], // the icicles
          [b, br, 0.3],
          [b, br, 1.2],
          [br, er, 0.3],
          [b, c, 0.3],
          ...rows.map(v => [b.map((n, i) => mix(n, c[i], v)), br.map((n, i) => mix(n, er[i], v)), 0.2])
        ];
      }
    }
    const row = this.crumbs?.pop(); // one row at a time, since a large roof takes a while
    if (row) {
      const [p, q, up] = row;
      for (let t = 0; t <= 1; t += Math.min(0.07, 12 / this.w))
        this.carve(
          this.wx(mix(p[0], q[0], t) - this.ox),
          this.y - (this.oy - mix(p[1], q[1], t) + this.snow * up) * this.k,
          this.snow * 1.9 * this.k
        );
    }
  }
  burn(dt) {
    this.fed -= dt;
    if (!this.ch0 || this.fed < FED - 2.4 || (this.spark -= dt) > 0) return;
    this.spark = 0.25;
    embers(this.wx(this.ch0[0]), this.ch0[1] * this.k + groundY(this.z) - this.y, this.z + 4, this.k);
  }
  shed() {
    if (this.slide > 0) return false;
    this.slide = 1.1;
    return true;
  }
  onhit() {
    Math.random() < 0.35 && this.mask.full && this.shed();
  }
  extra() {
    if (this.open > 0) {
      const s = this.doorS;
      if (this.doorDrawn !== this.open) {
        this.doorDrawn = this.open;
        s.clear();
        const g = s.e.createLinearGradient(0, 10, 0, 110);
        g.addColorStop(0, '#e08a35');
        g.addColorStop(1, '#ffd58a');
        s.fill(box(6, 10, 46, 104), '#7a4a20', this.z + 4, 0, 0, g);
        this.leaf(s, 6, 10, 46, 104, this.open);
      }
      draw(s, this.wx(this.door + 23), this.y, {
        k: this.k,
        px: 29 / 60,
        py: 106 / 116,
        flip: this.flip,
        sz: this.z,
        clip: 1,
        em: 2.2 * Math.min(1, this.open * 2) * this.lit
      });
    }
    if (!this.ch0) return; // not every house has a chimney
    const [u, v] = this.ch0;
    smoke(this.wx(u), this.y - v * this.k, this.k, this.x, this.blaze * 0.9);
  }
  lights(add, t, fl) {
    for (const q of this.win) {
      if (q[4] === 0) continue;
      const f = fl(q[0] + this.x, 0.05) * this.lit;
      if (f > 0.05)
        add(
          this.wx(q[0] + q[2] / 2),
          (q[1] + q[3] * 0.45) * this.k,
          this.z + 6,
          165 * this.k,
          [2.9 * f, 1.4 * f, 0.5 * f],
          q[2] * 0.5 * this.k,
          q === this.win[0] && this.z > -400 ? 1 : 0
        );
    }
    const door = this.open * this.lit;
    if (door > 0.02)
      add(
        this.wx(this.door + 23),
        44 * this.k,
        this.z + 8,
        230 * this.k,
        [3 * door, 1.5 * door, 0.55 * door],
        24 * this.k
      );
  }
}
// The snow on one of the roofs lets go
export function slideOff(houses) {
  const full = houses.filter(h => h.mask.full);
  return full.length && full[(Math.random() * full.length) | 0].shed() ? { step: t => t < 1.2 } : null;
}
