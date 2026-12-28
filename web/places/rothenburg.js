// The Spitalhof in Rothenburg ob der Tauber, the yard of the old hospital. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, calm, clamp, ease, mix, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { did } from '../engine/did.js';
import { cat } from '../kit/cat.js';
import { Flame } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { House, plaster, slideOff } from '../kit/house.js';
import { lantern } from '../kit/lantern.js';
import { crossing, handsUp, live, pausing, person, visit } from '../kit/people.js';
import { boardLegs, mapBoard, mapFeet, mapLamp, noticeBoard, standBoard, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice, lip } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { block, cap } from '../kit/solid.js';
import { birch, sift } from '../kit/trees.js';
import notices from './rothenburg-notices.js';

let far, feet, kitchen, stone, brewery, wall, board, mail, bench, sign, signLamp, post, old;
let houses = [],
  things = [],
  lamps = [],
  flames = [];
const parts = {};
const TILE = '#7c4a3a',
  IRON = '#22312c';

/* ---------- The lie of the snow ---------- */
// The lane past the doors, and a way across the lawn
const PATHS = [
  [
    [-100, -250],
    [420, -290],
    [900, -130],
    [1300, -260],
    [2020, -330]
  ],
  [
    [880, -130],
    [850, 0],
    [760, 170],
    [700, 480],
    [610, 1150]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.75 + drifts(houses, x, z) * 0.5 + mounds(feet, x, z) * 0.8;

/* ---------- Far away ---------- */
// The town wall with its roofed walk, two of its towers, and roofs behind it
function town() {
  const R = dice(37);
  far = new Sheet(2080, 330, { ss: 1.1 });
  // long roofs and narrow gables, side by side, the farther ones paler with haze
  const roofs = (foot, tall, wall, tile, lit) => {
    for (let x = -30; x < 2090; ) {
      const w = R(70, 150),
        h = tall * R(0.75, 1.15),
        eave = foot - h * 0.45,
        end = R() < 0.45, // its gable faces us
        slant = R(10, 20);
      if (end) {
        far.fill(poly([x, foot + 50], [x, eave], [x + w / 2, foot - h], [x + w, eave], [x + w, foot + 50]), wall, -1000, 0, 0.1); // prettier-ignore
        far.line(path(`M${x - 3} ${eave + 2}L${x + w / 2} ${foot - h}L${x + w + 3} ${eave + 2}`), 4, tile, -998, 0, 0.6);
      } else {
        far.fill(box(x, eave - 2, w, foot + 50 - eave), wall, -1000, 0, 0.1);
        far.fill(poly([x - 3, eave], [x + slant, foot - h], [x + w - slant, foot - h], [x + w + 3, eave]), tile, -999, 0, 0.6);
      }
      if (R() < 0.6) far.fill(box(x + w * R(0.3, 0.6), foot - h - 9, 7, 16), wall, -1001, 0, 0.1);
      for (let u = x + 12; u < x + w - 12; u += 17) if (R() < lit) far.fill(box(u, eave + 9, 5, 7), '#ffb861', -990, 0, 0, '#ffb861'); // prettier-ignore
      x += w * R(0.8, 1.15);
    }
  };
  roofs(206, 84, '#3a4168', '#7f8cb4', 0.05);
  roofs(226, 78, '#333a5e', '#93a1c8', 0.16);
  // the wall: stone below, a dark open walk, and a long low roof over it
  far.fill(box(-10, 236, 2100, 100), '#3a3a50', -960, 0, 0);
  far.fill(box(-10, 214, 2100, 24), '#191b30', -960, 0, 0);
  for (let x = 0; x < 2080; x += 34) far.fill(box(x, 212, 5, 28), '#4d3f45', -958, 0, 0.1);
  far.fill(poly([-10, 216], [-10, 196], [2090, 196], [2090, 216]), '#a9b6d6', -955, 0, 0.7);
  for (let y = 246, k = 0; y < 330; y += 12, k++)
    for (let x = (k % 2) * 14; x < 2080; x += R(24, 40)) far.ink(path(`M${x} ${y}h${R(12, 24)}`), 1, 'rgba(20,20,40,.35)');
  const tower = (x, w, h, tip) => {
    const top = 200 - h;
    far.fill(box(x - w / 2, top, w, h + 130), '#575670', -950, 0, 0.05);
    far.wash(box(x + w * 0.16, top, w * 0.34, h + 130), 'rgba(16,16,40,.4)');
    far.fill(poly([x - w * 0.6, top + 2], [x, top - tip], [x + w * 0.6, top + 2]), '#7d4a44', -948, 0, 0.4);
    far.fill(poly([x - w * 0.6, top + 2], [x, top - tip], [x + w * 0.1, top + 2]), '#b4c0de', -947, -0.3, 0.7);
    far.fill(box(x - 4, top + 18, 8, 12), '#ffb861', -940, 0, 0, '#ffb861');
  };
  tower(322, 58, 70, 76);
  tower(1770, 66, 92, 88);
}

/* ---------- Walls ---------- */
const mottle = (s, at, n, w, h, R) => {
  for (let i = 0; i < n; i++)
    s.wash(
      oval(...at(R(w), R(6, h)), R(8, 30), R(3, 9), R(-0.4, 0.4)),
      ['rgba(255,236,180,.10)', 'rgba(80,40,30,.10)', 'rgba(60,70,120,.08)'][i % 3]
    );
};
// Gray stones up a corner, long and short by turns
const corner = (s, at, high, z, R) => {
  for (let v = 0, i = 0; v < high; v += 15, i++)
    s.fill(box(...at(i % 2 ? 13 : 19, Math.min(high, v + 15)), i % 2 ? 13 : 19, 14, 1), ['#8f877c', '#9b9287', '#837b73'][(R() * 3) | 0], z, 0, 0.08); // prettier-ignore
};
// Two plastered walls, with gray stones up the corner between them
function plastered(house, s, R, marks) {
  const { w, side, hh, z, col } = house,
    P = (u, v) => house.pt(u, v);
  s.fill(poly(P(w, -10), P(w + side, side * 0.2 - 10), P(w + side, hh + side * 0.1), P(w, hh)), col.side, z - 30, 0.72); // prettier-ignore
  s.fill(poly(P(0, -10), P(w, -10), P(w, hh), P(0, hh)), col.front, z, 0, 0.05);
  mottle(s, P, marks, w, hh - 6, R);
  corner(s, (u, v) => P(w - u, v), hh, z + 2, R);
}
// Plain plaster below, and timbered floors in the gable that lean out over it
function timbered(house, s, R) {
  const { w, hh, gable, z, col } = house,
    P = (u, v) => house.pt(u, v),
    half = v => (w / 2 + 7) * (1 - (v - hh) / (gable + 6)),
    beam = (a, b, wide = 6) => s.line(path(`M${P(...a)}L${P(...b)}`), wide, col.beam, z + 4, 0, 0.1);
  plastered(house, s, R, 60);
  corner(s, (u, v) => P(0, v), hh, z + 2, R);
  s.fill(poly(P(-7, hh - 2), P(w / 2, hh + gable + 4), P(w + 7, hh - 2)), col.gable, z + 3, 0, 0.05);
  const floors = [hh, hh + gable * 0.36, hh + gable * 0.68];
  floors.forEach((v, i) => {
    const h = half(v),
      up = floors[i + 1] ?? hh + gable;
    beam([w / 2 - h, v], [w / 2 + h, v], 8);
    s.ink(poly(P(w / 2 - h, v - 5), P(w / 2 + h, v - 5)), 2, 'rgba(20,8,16,.5)');
    const n = [6, 4, 2][i];
    for (let k = 0; k <= n; k++) {
      const u = w / 2 + half(up) * ((k / n) * 2 - 1);
      beam([u, v], [u, up], 5);
      if (k % 2 === 0 && k < n && i < 2) beam([u + 3, v + 4], [u + half(up) / n + 4, v + (up - v) * 0.6], 4.4);
      if (k % 2 && i < 2) beam([u - 3, v + 4], [u - half(up) / n - 4, v + (up - v) * 0.6], 4.4);
    }
    // the last triangle at each end
    if (i < 2) for (const d of [-1, 1]) beam([w / 2 + d * (h - 10), v], [w / 2 + d * (half(up) + 4), v + (up - v) * 0.7], 4.4); // prettier-ignore
  });
}
// A round stone arch around a door
function arch(s, at, u, z) {
  const tall = 92,
    w = 26,
    [x, y] = at(u + 23, tall);
  s.fill(path(`M${x - w - 10} ${y + tall + 8}V${y + 14}A${w + 10} ${w + 10} 0 0 1 ${x + w + 10} ${y + 14}V${y + tall + 8}H${x + w}V${y + 16}A${w} ${w} 0 0 0 ${x - w} ${y + 16}V${y + tall + 8}Z`), '#948b80', z + 8, 0, 0.1); // prettier-ignore
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i * Math.PI) / 8;
    s.ink(path(`M${x + Math.cos(a) * w} ${y + 15 + Math.sin(a) * w}L${x + Math.cos(a) * (w + 10)} ${y + 15 + Math.sin(a) * (w + 10)}`), 1.2, 'rgba(30,24,30,.55)'); // prettier-ignore
  }
}

/* ---------- The hospital kitchen ---------- */
// Nearly a cube, under a tall roof like a tent, with a round stair tower at its corner
class Kitchen extends House {
  body() {
    const { w, side, hh, z, col, sheet: s } = this,
      P = (u, v) => this.pt(u, v),
      R = dice(83);
    plain(this, s, R);
    this.flue1(s, P);
    for (const q of this.sideWin) this.sideWindow(s, q);
    for (const q of this.win) {
      const [u, v, a, b] = q;
      s.fill(box(...P(u - 9, v + b + 9), a + 18, b + 16, 1), '#8f877c', z + 1, 0, 0.1); // a stone surround
      this.window(s, q, z);
      if (v < 90) for (let x = u + 7; x < u + a; x += 9) s.line(path(`M${P(x, v)}V${P(x, v + b)[1]}`), 1.8, '#2a2522', z + 6); // prettier-ignore
    }
    this.doorway(s);
    arch(s, P, this.door, z);
    // the roof: [left eave, front corner, right eave] and the point they all run up to
    const low = hh - 8;
    this.eaves = [P(24, low), P(w + 13, low - 3), P(w + side + 16, low + side * 0.12)];
    this.tip = P(w * 0.56 + side * 0.5, hh + this.gable);
    this.shape = { slope: [this.tip, this.tip, this.eaves[0], this.eaves[2]] };
  }
  flue1(s, P) {
    // a tall chimney behind the roof
    const [u, top] = [96, this.hh + this.gable * 0.74];
    s.fill(box(...P(u, top), 24, 150), '#b9ab93', this.z - 60, 0, 0.1);
    s.fill(box(...P(u - 3, top), 30, 8), '#9a8d7a', this.z - 58, 0, 0.4);
    s.fill(path(`M${P(u - 4, top)}q3 -13 15 -13t15 13z`), SNOW, this.z - 57, 0, 0.8);
    this.ch0 = [u + 12, top + 10];
  }
  roof() {
    const { sheet: s, z, eaves, tip } = this,
      R = dice(19),
      [a, b, c] = eaves,
      // the edges run up steeply and flare out at the foot
      run = (p, t) => {
        const [cx, cy] = [mix(p[0], tip[0], 0.66), mix(p[1], tip[1], 0.34)],
          at = i => (1 - t) ** 2 * p[i] + 2 * t * (1 - t) * [cx, cy][i] + t * t * tip[i];
        return [at(0), at(1)];
      },
      up = (p, from = 0, to = 1) => [...Array(17).keys()].map(i => run(p, mix(from, to, i / 16))),
      face = (p, q, from, to) => poly(...up(p, from, to), ...up(q, from, to).reverse());
    // the shadow under it
    s.shade(path(`M${a[0]} ${a[1] + 12}L${b[0]} ${b[1] + 12}L${c[0]} ${c[1] + 12}`), 26, 'rgba(9,10,30,.34)');
    s.fill(face(a, b), TILE, z + 6, -0.1, 0.5);
    s.fill(face(b, c), '#643c32', z - 20, 0.7, 0.4);
    for (const [p, q] of [[a, b], [b, c]]) // prettier-ignore
      for (let t = 0.02; t < 0.97; t += 0.026) {
        const [m, n] = [run(p, t), run(q, t)];
        s.ink(path(`M${m}L${n}`), 1.2, 'rgba(30,10,12,.42)');
        for (let i = 0; i < 9; i++) {
          const f = R();
          s.wash(oval(mix(m[0], n[0], f), mix(m[1], n[1], f) - 2, 4, 1.8), R() < 0.5 ? 'rgba(214,130,96,.22)' : 'rgba(40,14,20,.32)'); // prettier-ignore
        }
      }
    s.line(path('M' + up(b, 0, 0.98).join('L')), 4, '#a9573f', z + 8, 0.3, 0.3);
    s.line(path(`M${a}L${b}`), 6, '#5b3527', z + 12, 0, 0.1);
    s.line(path(`M${b}L${c}`), 6, '#4a2b22', z - 8, 0.6, 0.1);
    // snow: thick on the flat part at the foot, and thinner in rows of tiles toward the top
    const deep = 0.46;
    s.fill(face(a, b, 0, deep), SNOW, z + 7, -0.1, 0.66);
    s.fill(face(b, c, 0, deep + 0.06), SNOW, z - 18, 0.6, 0.6);
    for (const [p, q, side, from] of [[a, b, -0.1, deep], [b, c, 0.6, deep + 0.06]]) // prettier-ignore
      for (let t = from - 0.02; t < 0.94; t += 0.022) {
        const [m, n] = [run(p, t), run(q, t)],
          thin = clamp((t - from) / (0.94 - from), 0, 1);
        for (let f = 0; f < 1; f += 0.09)
          if (R() > 0.1 + thin * 0.6) s.line(path(`M${mix(m[0], n[0], f)} ${mix(m[1], n[1], f)}L${mix(m[0], n[0], Math.min(1, f + 0.11))} ${mix(m[1], n[1], Math.min(1, f + 0.11))}`), 5.8 - thin * 3.2, SNOW, z + 7, side, 0.66); // prettier-ignore
      }
    lip(s, [{ line: [b, c], z: z - 8, side: 0.5, sag: 0.4 }, { line: [a, b], z: z + 13, side: 0, sag: 0.4 }], this.snow, R); // prettier-ignore
    // a small dormer in the front of it
    const [x, y] = [mix(a[0], b[0], 0.66), run(a, 0.3)[1] + 6];
    s.fill(poly([x - 13, y + 18], [x - 13, y], [x, y - 13], [x + 13, y], [x + 13, y + 18]), '#7a4230', z + 14, 0, 0.1);
    s.fill(box(x - 7, y + 1, 14, 13), '#5a3a1c', z + 15, 0, 0, '#e29a48');
    s.ink(path(`M${x} ${y + 1}v13`), 1.6, '#e6dcc6');
    s.line(path(`M${x - 18} ${y + 3}L${x} ${y - 14}L${x + 18} ${y + 3}`), 8, SNOW, z + 17, 0, 0.7);
    // a ball and a weathervane
    s.line(path(`M${tip[0]} ${tip[1] + 6}v-34`), 2.6, '#2a2c33', z);
    s.fill(oval(tip[0], tip[1] - 8, 5), '#3a3d45', z + 1, 0, 0.4);
    s.fill(path(`M${tip[0]} ${tip[1] - 26}h14l-4 4l4 4h-14z`), '#c99a3c', z + 1, 0, 0.2);
    this.tower(s, R);
    this.drift(R);
  }
  // The hands run round to the time where you are, and the lantern on top burns for a while
  strike() {
    const now = new Date(),
      time = (now.getHours() + now.getMinutes() / 60) % 12;
    this.wound = { from: this.hours, to: time + (time <= this.hours ? 12 : 0), t: 0 };
    this.lamp.left = 9;
    did('clock');
  }
  tick(dt) {
    super.tick(dt);
    const { wound, lamp } = this;
    lamp.left -= dt;
    lamp.lit = clamp(lamp.lit + (lamp.left > 0 ? 1.4 : -0.7) * dt, 0, 1);
    if (!wound) return;
    wound.t = calm ? 1 : Math.min(1, wound.t + dt / 3.4);
    this.hours = mix(wound.from, wound.to, ease(wound.t));
    if (wound.t < 1) return;
    this.hours %= 12;
    this.wound = null;
  }
  extra() {
    super.extra();
    const { k, z, clock, lamp, sheet } = this,
      [px, py] = [this.px * sheet.w, this.py * sheet.h],
      at = p => [this.x + (p.x - px) * k, this.y + (p.y - py) * k];
    for (const [hand, turn] of [[parts.hour, this.hours / 12], [parts.minute, this.hours % 1]]) draw(hand, ...at(clock), { k, py: 0.8, rot: turn * Math.PI * 2, sz: z + 40, fog: 0.4 }); // prettier-ignore
    if (lamp.lit > 0) draw(parts.towerLight, ...at(lamp), { k, py: 0.5, sz: z + 40, em: 2.4 * lamp.lit, al: lamp.lit });
  }
  lights(add, t, fl) {
    super.lights(add, t, fl);
    const { lamp, k } = this,
      f = lamp.lit * fl(7, 0.06);
    if (f > 0.02) add(this.x + (lamp.x - this.px * this.sheet.w) * k, lamp.high * k, this.z + 60, 560 * k, [1.15 * f, 0.6 * f, 0.22 * f]);
  }
  tower(s, R) {
    const z = this.z + 30,
      [X, foot] = this.pt(34, -10),
      r = 41,
      at = v => foot - 10 - v,
      // a band around it, a little lower in the middle, because we look up at it
      round = (v, out, high, color, facing = 0.1) => {
        const [y, a] = [at(v), r + out];
        s.fill(path(`M${X - a} ${y}Q${X} ${y + 9} ${X + a} ${y}V${y + high}Q${X} ${y + high + 9} ${X - a} ${y + high}Z`), color, z + 3, 0, facing); // prettier-ignore
      };
    for (let i = 0; i < 12; i++) {
      const u = -1 + i / 6;
      s.fill(box(X + u * r, at(352), r / 6 + 0.8, 362), '#dd9d44', z, (u + 1 / 12) * 0.95, 0.03);
    }
    for (let i = 0; i < 60; i++) s.wash(oval(X + R(-r + 10, r - 10), at(R(348)), R(5, 14), R(3, 9)), ['rgba(255,226,150,.12)', 'rgba(110,50,20,.12)', 'rgba(60,60,110,.07)'][i % 3]); // prettier-ignore
    const dark = s.a.createLinearGradient(X - r, 0, X + r, 0);
    for (const [t, d] of [[0, 0.34], [0.28, 0], [0.62, 0], [1, 0.5]]) dark.addColorStop(t, `rgba(30,12,30,${d})`); // prettier-ignore
    s.wash(box(X - r, at(352), r * 2, 362), dark);
    for (const v of [100, 200, 284]) round(v, 2, 5, '#9c8f7e', 0.4);
    // small windows that climb with the stair, and the door at its foot
    const pane = (x, v, w, h) => {
      s.fill(box(x - 4, at(v + h) - 4, w + 8, h + 8, 1), '#7d5a44', z + 5, 0, 0.1);
      s.fill(box(x, at(v + h), w, h), '#5a3a1c', z + 5, 0, 0, '#f3a54a');
      s.ink(path(`M${x + w / 2} ${at(v + h)}v${h}M${x} ${at(v + h * 0.55)}h${w}`), 1.6, '#54352a');
    };
    pane(X - 24, 128, 14, 30);
    pane(X + 4, 226, 14, 28);
    pane(X - 26, 304, 17, 22);
    s.fill(oval(X + 14, at(316), 14), '#7d5a44', z + 6, 0.2, 0.1);
    s.fill(oval(X + 14, at(316), 11.5), '#efe6d2', z + 7, 0.2, 0.1, '#5a4320');
    this.clock = { x: X + 14, y: at(316) };
    this.lamp = { x: X, y: at(406), high: 416, lit: 0, left: 0 };
    this.spots.push(
      { box: [X - 2, at(332), 32, 32], act: () => this.strike() },
      { box: [X - 26, at(476), 52, 92], act: () => this.strike() }
    );
    this.hours = 4; // it stopped at four, until somebody taps it
    s.fill(path(`M${X - 19} ${foot}V${at(56)}A15 15 0 0 1 ${X + 11} ${at(56)}V${foot}Z`), '#948b80', z + 5, 0, 0.1);
    s.fill(path(`M${X - 15} ${foot}V${at(54)}A11 11 0 0 1 ${X + 7} ${at(54)}V${foot}Z`), '#3b2a22', z + 6, 0, 0.05);
    // a skirt of tiles, an open lantern of wood, and an onion cap of green copper
    round(356, 9, 10, '#5b3527');
    s.fill(path(`M${X - r - 9} ${at(355)}Q${X - 24} ${at(366)} ${X - 20} ${at(384)}H${X + 20}Q${X + 24} ${at(366)} ${X + r + 9} ${at(355)}Q${X} ${at(344)} ${X - r - 9} ${at(355)}Z`), TILE, z + 5, 0, 0.5); // prettier-ignore
    s.fill(path(`M${X - r - 11} ${at(353)}Q${X - 30} ${at(362)} ${X - 24} ${at(378)}Q${X - 8} ${at(370)} ${X + 6} ${at(374)}T${X + 25} ${at(374)}Q${X + 30} ${at(362)} ${X + r + 11} ${at(353)}Q${X + 20} ${at(346)} ${X} ${at(345)}T${X - r - 11} ${at(353)}Z`), SNOW, z + 9, 0, 0.7); // prettier-ignore
    s.fill(box(X - 19, at(424), 38, 44), '#1b1a2c', z, 0, 0);
    for (const x of [-20, -7, 7, 20]) s.fill(box(X + x - 3, at(426), 6, 46), '#8a4a34', z + 4, x / 26, 0.1);
    s.fill(box(X - 22, at(392), 44, 8), '#7a3f2d', z + 5, 0, 0.2);
    for (const x of [-13.5, 0, 13.5]) s.fill(path(`M${X + x - 7} ${at(425)}v8Q${X + x} ${at(427)} ${X + x + 7} ${at(417)}v-8Z`), '#8a4a34', z + 5, 0, 0.1); // prettier-ignore
    s.fill(box(X - 26, at(431), 52, 7, 2), '#5b3527', z + 6, 0, 0.3);
    s.fill(path(`M${X - 25} ${at(431)}C${X - 27} ${at(462)} ${X - 9} ${at(464)} ${X - 4} ${at(472)}H${X + 4}C${X + 9} ${at(464)} ${X + 27} ${at(462)} ${X + 25} ${at(431)}Z`), '#5f9a80', z + 6, 0, 0.4); // prettier-ignore
    for (const x of [-14, 0, 14]) s.ink(path(`M${X + x} ${at(432)}Q${X + x * 1.2} ${at(456)} ${X + x * 0.2} ${at(470)}`), 1.2, 'rgba(16,50,44,.6)'); // prettier-ignore
    s.fill(path(`M${X - 25} ${at(446)}C${X - 22} ${at(464)} ${X - 7} ${at(466)} ${X} ${at(476)}C${X + 7} ${at(466)} ${X + 22} ${at(464)} ${X + 24} ${at(448)}Q${X + 14} ${at(456)} ${X + 4} ${at(450)}T${X - 25} ${at(446)}Z`), SNOW, z + 9, 0, 0.8); // prettier-ignore
    s.line(path(`M${X} ${at(472)}V${at(498)}`), 3, '#2a2c33', z + 7);
    s.fill(oval(X, at(484), 4.6), '#c99a3c', z + 8, 0, 0.4);
  }
  // Anywhere on the roof, bare tiles too, its snow comes down
  trickAt(x, y) {
    const hit = super.trickAt(x, y);
    return hit?.mild && y < this.y - this.hh * this.k ? { trick: () => this.shed(), mild: 1 } : hit;
  }
}
function plain(house, s, R) {
  const { w, z } = house,
    P = (u, v) => house.pt(u, v),
    E = (t, v) => house.onSide(t, v);
  plastered(house, s, R, 70);
  s.fill(box(...P(0, 106), w, 5), '#9c8f7e', z + 3, 0, 0.4);
  s.fill(poly(E(0, 101), E(1, 101), E(1, 106), E(0, 106)), '#7d7266', z - 26, 0.6, 0.3);
}

/* ---------- The other houses ---------- */
// A tall timbered gable that stands up out of the brewery's roof, with a crane
function hoist(house) {
  const s = house.sheet,
    { z, col, hh } = house,
    [x] = house.pt(196, 0),
    y = v => house.pt(0, hh + v)[1],
    w = 37;
  s.fill(poly([x - w, y(-6)], [x - w, y(84)], [x, y(140)], [x + w, y(84)], [x + w, y(-6)]), '#d9b67c', z + 22, 0, 0.05);
  const beam = (a, b, wide = 4.6) => s.line(path(`M${x + a[0]} ${y(a[1])}L${x + b[0]} ${y(b[1])}`), wide, '#6d4a34', z + 24, 0, 0.1); // prettier-ignore
  for (const v of [-4, 40, 84]) beam([-w, v], [w, v], 6);
  for (const u of [-w + 2, -13, 13, w - 2]) beam([u, -4], [u, 84]);
  beam([0, 84], [0, 132]);
  for (const d of [-1, 1]) (beam([d * w, 0], [d * 15, 36], 4), beam([d * w, 80], [d * 15, 46], 4), beam([d * 26, 86], [d * 4, 116], 4)); // prettier-ignore
  s.fill(box(x - 10, y(74), 20, 26, 1), '#54352a', z + 25, 0, 0.1); // the loading door
  s.fill(box(x - 9, y(30), 18, 24), '#5a3a1c', z + 25, 0, 0, '#f3a54a');
  s.ink(path(`M${x} ${y(30)}v24M${x - 9} ${y(18)}h18`), 1.8, '#e6dcc6');
  s.line(path(`M${x} ${y(108)}h-26`), 5, '#5a3a2a', z + 30, 0, 0.3);
  s.ink(path(`M${x - 24} ${y(108)}v22`), 1.4, '#c9b48a');
  s.line(path(`M${x - w - 9} ${y(76)}L${x} ${y(144)}L${x + w + 9} ${y(76)}`), 7, '#7a3f2d', z + 26, 0, 0.2);
  s.line(path(`M${x - w - 10} ${y(82)}L${x} ${y(150)}L${x + w + 10} ${y(82)}`), 11, SNOW, z + 28, 0, 0.7);
}
// Low dormers, wider than they are high
function dormers(house, list) {
  const s = house.sheet,
    [a, , c] = house.shape.slope;
  for (const u of list) {
    const x = c[0] + u + 40,
      y = mix(c[1], a[1], 0.4) - house.snow;
    s.fill(box(x - 21, y, 42, 20), '#7a4a38', house.z + 20, 0, 0.1);
    for (const d of [-9, 9]) s.fill(box(x + d - 6, y + 4, 12, 12), '#5a3a1c', house.z + 21, 0, 0, u % 4 ? '#e29a48' : '#54402c'); // prettier-ignore
    s.fill(path(`M${x - 27} ${y + 3}Q${x - 18} ${y - 13} ${x} ${y - 14}T${x + 27} ${y + 3}Z`), SNOW, house.z + 23, 0, 0.7);
  }
}
function buildHouses() {
  const col = { trim: '#6d3b2c', frame: '#e4dccb', beam: '#8c4434', gable: '#dcb982', roof: TILE },
    glass = ['#c9772c', '#ffb65a', '#ffd792']; // candles, so a little lower than a bulb
  stone = new House({
    x: 380,
    z: -480,
    walls: timbered,
    glass,
    lattice: true,
    col: { ...col, front: '#cfae7e', side: '#a88a62', door: '#5b4031' },
    w: 236,
    side: 214,
    hh: 178,
    gable: 206,
    door: 120,
    win: [
      [30, 34, 34, 44],
      [30, 112, 30, 42, 0],
      [104, 112, 30, 42, 0],
      [176, 112, 30, 42, 0],
      ...[56, 84, 128, 156].map(u => [u, 198, 22, 36, 0]),
      [92, 268, 18, 26, 0],
      [126, 268, 18, 26, 0]
    ],
    sideWin: [
      [0.24, 74, 0.14, 40],
      [0.62, 74, 0.14, 40]
    ],
    snow: 16,
    sag: 0.4,
    banked: 0.6,
    adorn(s, at, z) {
      arch(s, at, 120, z);
      // a long ladder, hung up for the winter
      const [x, y] = at(84, 96);
      for (const d of [0, 13]) s.line(path(`M${x + d} ${y}v88`), 3, '#6b4a34', z + 9, 0, 0.1);
      for (let i = 4; i < 86; i += 11) s.line(path(`M${x} ${y + i}h13`), 2.4, '#7d5940', z + 9, 0, 0.3);
    }
  });
  kitchen = new Kitchen({
    x: 730,
    z: -240,
    glass,
    lattice: true,
    col: { ...col, front: '#dd9d44', side: '#b87a34', door: '#4f3527', trim: '#7d5a44' },
    w: 236,
    side: 116,
    hh: 204,
    gable: 240,
    door: 142,
    win: [
      [94, 34, 26, 46],
      [96, 128, 32, 44, 0],
      [162, 128, 38, 44, 0]
    ],
    sideWin: [
      [0.2, 132, 0.26, 42],
      [0.62, 132, 0.2, 42],
      [0.3, 36, 0.3, 42]
    ],
    snow: 15,
    sag: 0.4,
    banked: 0.6
  });
  brewery = new House({
    x: 1144,
    z: -500,
    long: true,
    walls: plaster,
    glass,
    lattice: true,
    col: { ...col, front: '#dcb36a', side: '#a8854e', foot: '#8f877c', post: '#a0968a', door: '#6d3527' },
    w: 620,
    side: 170,
    hh: 172,
    gable: 146,
    door: 172,
    win: [
      [40, 112, 30, 34, 0],
      [82, 112, 30, 34, 0],
      [40, 32, 40, 42],
      [270, 112, 30, 34, 0],
      [312, 112, 30, 34, 0],
      [290, 32, 44, 42],
      [430, 112, 30, 34, 0],
      [472, 112, 30, 34, 0],
      [430, 32, 44, 42, 0],
      [556, 32, 40, 42, 0]
    ],
    snow: 17,
    sag: 0.4,
    banked: 0.6,
    adorn: (s, at, z) => arch(s, at, 172, z)
  });
  hoist(brewery);
  dormers(brewery, [330, 480]);
  const barn = new House({
    x: 40,
    z: -590,
    long: true,
    walls: plaster,
    glass,
    lattice: true,
    col: { ...col, front: '#a2937f', side: '#7c7064', foot: '#847a70', post: '#8f8579', door: '#6f7577' },
    w: 420,
    side: 130,
    hh: 112,
    gable: 120,
    door: 200,
    win: [
      [70, 40, 30, 30],
      [310, 40, 30, 30, 0]
    ],
    snow: 17,
    sag: 0.4,
    chimney() {}
  });
  houses = [stone, kitchen, brewery, barn];
}

/* ---------- Things in the yard ---------- */
// A square lantern of dark green iron, wider at the top
function iron(s, x, y) {
  const g = s.e.createRadialGradient(x, y - 22, 2, x, y - 24, 32);
  g.addColorStop(0, '#ffe9b4');
  g.addColorStop(0.4, '#dc9d50');
  g.addColorStop(1, '#7d5226');
  s.fill(poly([x - 17, y - 48], [x + 17, y - 48], [x + 10, y - 5], [x - 10, y - 5]), '#dcc79c', 2, 0, 0.1, g);
  s.fill(path(`M${x} ${y - 34}q6 9 0 17q-6 -8 0 -17z`), '#fff', 3, 0, 0, '#fff6da');
  for (const [a, b] of [[-17, -10], [17, 10]]) s.line(path(`M${x + a} ${y - 48}L${x + b} ${y - 5}`), 2.8, IRON, 5, 0, 0.1); // prettier-ignore
  s.line(path(`M${x - 18} ${y - 48}H${x + 18}M${x - 11} ${y - 4}H${x + 11}`), 4, IRON, 6, 0, 0.3);
  s.fill(path(`M${x - 22} ${y - 49}L${x - 7} ${y - 65}Q${x} ${y - 76} ${x + 7} ${y - 65}L${x + 22} ${y - 49}Z`), IRON, 7, 0, 0.5); // prettier-ignore
  s.fill(path(`M${x - 18} ${y - 54}L${x - 7} ${y - 66}Q${x} ${y - 79} ${x + 7} ${y - 66}L${x + 18} ${y - 54}Q${x} ${y - 62} ${x - 18} ${y - 54}Z`), SNOW, 8, 0, 0.8); // prettier-ignore
  s.fill(oval(x, y - 74.5, 3), IRON, 9, 0, 0.3);
}
function buildParts() {
  const R = dice(29);
  // the hands of the tower clock, each turning about its foot
  for (const [name, long, wide] of [['hour', 6, 2.4], ['minute', 9.5, 1.7]]) {
    const s = (parts[name] = new Sheet(6, long * 1.25, { ss: 5 }));
    s.line(path(`M3 ${long}V1.2`), wide, '#2a2026', 0, 0.2, 0.1);
  }
  {
    // the light in the open lantern on top of the tower, seen between its posts
    const s = (parts.towerLight = new Sheet(48, 46, { ss: 2 }));
    for (const x of [-13.5, 0, 13.5]) s.fill(box(24 + x - 3.4, 4, 6.8, 36, 2), '#e8a04a', 0, 0, 0, '#ffb95c');
  }
  {
    const s = (parts.lamp = new Sheet(64, 90, { ss: 2.4, snow: 1 }));
    iron(s, 32, 86);
  }
  {
    const s = (parts.hung = new Sheet(64, 104, { ss: 2.4 }));
    iron(s, 32, 100);
    s.ink(path('M32 22V12'), 2.4, IRON);
    s.ink(oval(32, 8, 5), 2.4, IRON);
  }
  {
    // on an arm from a wall
    const s = (parts.bracket = new Sheet(96, 124, { ss: 2.4, snow: 1 }));
    iron(s, 56, 86);
    s.fill(box(8, 84, 8, 32, 2), IRON, 1, 0, 0.1);
    s.line(path('M12 108H56V84'), 4, IRON, 4, 0, 0.2);
    s.ink(path('M14 92Q34 92 38 106M20 116Q36 118 44 109'), 2.6, IRON);
  }
  {
    // a gray post for the lantern
    const s = (parts.post = new Sheet(70, 260, { ss: 1.8, snow: 1 }));
    s.fill(path('M29 4H41L44 200H26Z'), '#5d6468', 0, 0, 0.05);
    for (const [y, w] of [[4, 20], [62, 18], [196, 28]]) s.fill(box(35 - w / 2, y, w, 7, 2), '#6d7478', 3, 0, 0.5); // prettier-ignore
    s.fill(path('M24 202H46L50 258H20Z'), '#51585c', 2, 0, 0.05);
    s.ink(path('M32 12V194'), 1.4, 'rgba(230,240,246,.22)');
    s.line(path('M25 3H45'), 5, SNOW, 6, 0, 0.8);
  }
  {
    // A low wall of rough stone, with a taller pier at its end
    const s = (parts.wall = new Sheet(420, 200, { ss: 1.7, snow: 1, side: 14 })),
      stones = (x0, y0, w, h) => {
        for (let y = y0 + 2; y < y0 + h - 4; y += 15)
          for (let x = x0 - R(0, 20); x < x0 + w; ) {
            const long = R(20, 44),
              a = Math.max(x0 + 1, x),
              b = Math.min(x0 + w - 1, x + long - 1.8);
            if (b > a + 3) s.fill(box(a, y, b - a, 13.2, 3), ['#8d867d', '#9a9186', '#7f7973', '#a39a8c'][(R() * 4) | 0], 1, R(-0.15, 0.15), 0.12); // prettier-ignore
            x += long;
          }
      };
    block(s, 8, 98, 280, 98, 24, '#8a837b', -4);
    stones(8, 98, 280, 98);
    block(s, 282, 34, 84, 162, 30, '#928a80', 0);
    stones(282, 34, 84, 162);
    cap(s, 8, 98, 272, 24, 14, -1, dice(71));
    cap(s, 280, 34, 88, 30, 15, 3, dice(72));
  }
  {
    // An old blue wall box with a curved lid and a gold edge. No horn and no words
    const s = (parts.mail = new Sheet(66, 104, { ss: 2.6, snow: 1 }));
    s.fill(path('M6 98V26Q33 6 60 26V98Z'), '#27508c', 3, 0, 0.05);
    s.ink(path('M9 95V28Q33 11 57 28V95Z'), 2, '#d9ae4a');
    s.fill(path('M3 28Q33 0 63 28V36Q33 16 3 36Z'), '#30609f', 8, 0, 0.6);
    s.line(path('M4 36Q33 16 62 36'), 2.4, '#d9ae4a', 9, 0, 0.3);
    s.fill(box(14, 40, 38, 8, 2), '#16305a', 6, 0, 0.4);
    s.wash(box(17, 42.5, 32, 3.5, 1), '#0a1020');
    s.fill(poly([23, 43], [45, 41], [47, 57], [25, 59]), '#f1e6cb', 9, 0, 0.1);
    s.wash(box(38, 45, 5, 6), '#a8321f');
    s.fill(box(15, 64, 36, 28, 2), '#234a82', 5, 0, 0.1);
    s.ink(box(15, 64, 36, 28, 2), 1.6, '#d9ae4a');
    s.ink(path('M22 78q5.500 -7 11 0t11 0'), 1.8, '#d9ae4a'); // an ornament, like a small wave
    s.fill(path('M2 25Q33 -7 64 25Q64 30 56 26Q33 9 10 26Q2 30 2 25Z'), SNOW, 10, 0, 0.7);
  }
  {
    // A long bench of planks, deep in snow
    const s = (parts.bench = new Sheet(250, 92, { ss: 1.9, snow: 1, side: 8 }));
    for (const x of [30, 122, 206]) (s.line(path(`M${x} 90V56M${x + 14} 90V56`), 5, '#3a2c26', -2, 0, 0.1), s.line(path(`M${x} 58L${x - 5} 12`), 5, '#3a2c26', -4, 0, 0.1)); // prettier-ignore
    for (const y of [14, 27]) s.fill(box(12, y, 224, 9, 1), '#6d4635', -3, 0, 0.15);
    s.fill(box(10, 50, 232, 9, 1), '#7a5140', 3, 0, 0.4);
    lip(s, [{ line: [[11, 15], [237, 15]], z: 0, side: 0, sag: 0.3 }], 10, R); // prettier-ignore
    lip(s, [{ line: [[9, 51], [243, 51]], z: 8, side: 0, sag: 0.4 }], 17, R); // prettier-ignore
  }
  parts.sign = mapBoard({ post: '#4a332a', wood: '#7a4632', snow: 15 });
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#5b3a2c', back: '#8a674a', snow: 10 }, [
    [27, 37, 30, 28, 0.04, '#f6f0e2', 4], [62, 36, 36, 22, -0.03, '#f0dfb4', 2], [103, 38, 32, 32, 0.05, '#e7ddc8', 5],
    [28, 70, 38, 24, -0.05, '#ecd591', 3], [72, 63, 24, 38, 0.03, '#f6f0e2', 5], [104, 75, 30, 26, -0.04, '#e2d8c6', 3]
  ]);
  parts.legs = boardLegs('#4a332a', R);
  Object.assign(parts, snowman());
}

/* ---------- Putting it together ---------- */
function build() {
  things = [];
  town();
  buildHouses();
  buildParts();
  const O = standIn(things),
    BARK = { bark: '#4d423d', twig: '#40373a' },
    tree = (w, h, seed, thick, x, z, k, o) => O(birch(w, h, seed, { ...BARK, thick }), x, z, { k: k * scaleAt(z), sink: 14, sway: 0.0012, bend: 0.025, ...o }); // prettier-ignore
  old = tree(860, 860, 5, 34, 150, -130, 1.02);
  const trees = [old, tree(300, 330, 9, 8, 1122, -400, 0.95), tree(420, 460, 21, 13, 1790, -330, 1, { flip: 1 })];
  wall = O(parts.wall, 0, -40, { sink: 14, solid: 1, fog: 0 });
  mail = O(parts.mail, 0, -39, { sink: 0, solid: 1, fog: 0, shadow: false, touch: () => api.onmail && api.onmail() });
  board = standBoard(O, parts);
  bench = O(parts.bench, 0, 100, { sink: 36, solid: 1 });
  sign = standMap(O, parts.sign, 1660);
  post = O(parts.post, 0, -90, { sink: 14, solid: 1, fog: 0 });
  const WARM = [1.35, 0.76, 0.3],
    hang = (house, u, up) => new Flame({ sheet: parts.bracket, x: house.wx(u), z: house.z + 9, k: house.k, up: up * house.k, high: 66, px: 0.12, range: 380, color: WARM.map(c => c * 0.72), solid: 1, shadow: false }); // prettier-ignore
  flames = [
    new Flame({ sheet: parts.lamp, x: 0, z: -89, high: 30, range: 440, color: WARM, cast: 1, solid: 1, shadow: false }),
    hang(stone, 12, 84),
    hang(kitchen, 204, 72),
    hang(brewery, 232, 66)
  ];
  post.touch = flames[0].touch;
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.2, 0.7, 0.29] }))];
  things.push(...flames, ...houses);
  feet = [
    [post, 0],
    ...mapFeet(sign),
    ...[-150, -50, 50, 130].map(d => [wall, d]),
    ...[-67, 67].map(d => [board.legs, d]),
    ...[-90, 0, 90].map(d => [bench, d]),
    ...trees.map(t => [t, 0])
  ];
}

/* ---------- Visitors ---------- */
// Wool coats, shawls and felt hats. Nothing out of a pageant
const LOOKS = [
  { long: 1, coat: '#4a3a34', coatD: '#392c28', mitten: '#8c3f34', scarf: '#b08a4a', hat: '#2f3138', trouser: '#26242a' },
  { long: 1, coat: '#36506a', coatD: '#293e53', mitten: '#d8cfba', scarf: '#8c3f34', hat: '#d8cfba', trouser: '#23262e' },
  { coat: '#5c6b4a', coatD: '#475339', mitten: '#3a2c26', scarf: '#d8cfba', hat: '#5b3a2c', trouser: '#2f2a2c' },
  { long: 1, coat: '#7a3b34', coatD: '#5e2d28', mitten: '#2b2a30', scarf: '#c9b48a', hat: '#4a3a34', trouser: '#2a282e' }
];
// A covered basket from the kitchen
function basket(x, y, s) {
  s.line(path(`M${x - 12} ${y + 4}Q${x} ${y - 20} ${x + 12} ${y + 4}`), 2.6, '#7a5636', 6);
  s.fill(path(`M${x - 14} ${y + 3}H${x + 14}L${x + 10} ${y + 21}H${x - 10}Z`), '#a87a48', 7, 0, 0.1);
  s.ink(path(`M${x - 12} ${y + 9}h24M${x - 11} ${y + 15}h22`), 1.4, 'rgba(50,28,16,.6)');
  s.fill(path(`M${x - 15} ${y + 4}Q${x - 6} ${y - 7} ${x + 2} ${y - 4}T${x + 15} ${y + 4}Z`), '#e8dfcc', 8, 0, 0.6);
}
// The night watchman in a long cloak, with a halberd, a horn and a lantern. A tap, and he blows the horn
function watchman() {
  const s = live('watchman', 230, 230),
    hands = handsUp(),
    CLOAK = '#262733',
    look = { long: 1, oneArm: 1, coat: '#30313f', coatD: '#20212b', mitten: '#3a2c26', scarf: '#4a4b58', hat: '#1b1c24', trouser: '#1d1d25' }; // prettier-ignore
  const paint = t => {
    const up = hands.up,
      step = up > 0.4 ? 0 : t,
      bob = Math.abs(Math.cos(step * 7)) * 2.4;
    s.through([1, 0, 0, 1, 40, 84], () => {
      const y = -bob;
      // the halberd, over the far shoulder
      s.line(path(`M44 ${118 + y}L22 ${-52 + y}`), 4.4, '#7d5a3c', -3, 0, 0.2);
      s.fill(path(`M22 ${-50 + y}L15 ${-80 + y}L24 ${-56 + y}Z`), '#aeb8c4', -2, 0, 0.4);
      s.fill(path(`M23 ${-44 + y}Q38 ${-60 + y} 44 ${-42 + y}Q38 ${-28 + y} 25 ${-32 + y}Z`), '#98a3b0', -2, 0.3, 0.4);
      s.fill(path(`M20 ${-42 + y}L6 ${-36 + y}L21 ${-34 + y}Z`), '#98a3b0', -2, -0.3, 0.3);
      person(s, step, look);
      // the lantern goes down in the snow while the horn is blown, because that takes the hand
      lantern(s, mix(99, 108, up), mix(104 + y, 119, up), 0.62, 6);
      // the cloak hangs open at the front
      s.fill(path(`M56 ${54 + y}Q40 ${84 + y} ${34 - Math.sin(step * 7) * 3} ${126 + y}Q52 ${133 + y} 68 ${127 + y}Q60 ${90 + y} 68 ${58 + y}Z`), CLOAK, 7, -0.3, 0.1); // prettier-ignore
      s.ink(path(`M52 ${70 + y}Q44 ${98 + y} 44 ${127 + y}M60 ${70 + y}Q52 ${98 + y} 54 ${128 + y}`), 1.6, 'rgba(0,0,0,.35)');
      s.fill(path(`M50 ${60 + y}Q66 ${46 + y} 84 ${58 + y}Q78 ${74 + y} 62 ${74 + y}Q52 ${72 + y} 50 ${60 + y}Z`), CLOAK, 8, 0, 0.3); // prettier-ignore
      // a wide felt hat
      s.fill(oval(68, 32 + y, 25, 6, -0.08), '#15161d', 10, 0, 0.5);
      s.fill(path(`M54 ${31 + y}Q54 ${12 + y} 68 ${12 + y}Q82 ${13 + y} 82 ${30 + y}Q68 ${35 + y} 54 ${31 + y}Z`), '#1b1c24', 11, 0, 0.3); // prettier-ignore
      s.line(path(`M46 ${31 + y}Q56 ${26 + y} 62 ${27 + y}`), 3, SNOW, 12, 0, 0.8);
      // the horn: at the hip, or at his lips
      const [hx, hy, a] = [mix(60, 80, up), mix(94, 44, up) + y, mix(0.9, -0.35, up)];
      s.through([Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), hx, hy], () => {
        s.fill(path('M0 -2Q18 2 30 -12L40 -8Q26 12 0 3Z'), '#d8c79c', 13, 0, 0.3);
        s.line(path('M30 -13L40 -7'), 3.4, '#b98a3a', 14, 0, 0.3);
        s.line(path('M9 -1l1 5'), 2.6, '#b98a3a', 14, 0, 0.3);
      });
      const [ax, ay] = [mix(97, 92, up), mix(78, 45, up) + y];
      s.line(path(`M72 ${64 + y}Q${mix(84, 90, up)} ${mix(76, 66, up) + y} ${ax} ${ay}`), 9, look.coatD, 15, 0.3);
      s.fill(oval(ax, ay, 5), look.mitten, 16);
      if (up > 0.7) {
        for (let i = 0; i < 3; i++) {
          const r = 12 + ((t * 22 + i * 11) % 33);
          s.ink(path(`M${122 + r * 0.7} ${26 + y - r * 0.7}A${r} ${r} 0 0 1 ${122 + r * 0.7} ${26 + y + r * 0.5}`), 3, `rgba(255,246,220,${1.1 * (1 - r / 46)})`); // prettier-ignore
        }
      }
    });
  };
  return pausing(crossing({ sheet: s, paint, z: 40, k: 1, speed: 44, hitW: 44, hitH: 150, tracks: [], steps: [[-8, 4]], lamp: [139, 44], glow: [1.05, 0.56, 0.2], reach: 270, tone: 0.3 }), hands); // prettier-ignore
}
// A child with a sledge on a rope, on the way home
function sledge() {
  const s = live('sledge', 230, 146),
    look = LOOKS[3],
    paint = t => {
      s.line(path('M22 138H92Q102 137 102 126'), 4, '#6d4a34', 2, 0, 0.4);
      for (const x of [34, 58, 82]) s.line(path(`M${x} 137V124`), 3.4, '#6d4a34', 1, 0, 0.1);
      s.fill(box(22, 119, 74, 6, 2), '#a8734a', 4, 0, 0.6);
      s.ink(path(`M100 128Q130 128 ${160 + Math.sin(t * 5.6) * 9} 110`), 1.6, '#cbbd9c');
      // a sack of something for the kitchen
      s.fill(path('M34 119Q28 96 44 92Q58 86 72 94Q88 98 82 119Z'), '#b9a27a', 5, 0, 0.4);
      s.ink(path('M50 93Q58 100 66 93'), 2, '#6b5338');
      s.through([0.76, 0, 0, 0.76, 118, 36], () => person(s, t * 1.1, look, () => {}));
    };
  return crossing({ sheet: s, paint, z: 60, k: 0.95, speed: 50, hitW: 100, hitH: 110, tracks: [6, -6], steps: [[52, 2.6]], tone: 0.4 }); // prettier-ignore
}

/* ---------- The sticker, a luggage label in the shape of the old kitchen ---------- */
// The outlines of its lettering
const NAME =
  'M174.7 780.1V811.6Q186.9 811.6 191 808.1Q195.2 804.5 195.2 796.2Q195.2 787.9 190.9 784Q186.6 780.1 174.7 780.1ZM222.6 847.2H217.2Q202 847.2 196 840.6Q191.3 835.5 189.6 827.1Q188.8 823.6 188 820.6Q186 814 180 814H174.7V843.6H180.8V846H150.3V843.6H156.4V780.1H150.3V777.7H182.4Q213.5 777.7 213.5 795.9Q213.5 803.1 208.2 807.6Q203 812.1 194.8 812.1V812.9Q207 812.9 211.8 829Q214.2 837.6 216.7 841.2Q219.2 844.8 222.6 844.8ZM251.8 838.6Q254.5 844.8 261.1 844.8Q267.7 844.8 270.5 838.6Q273.3 832.3 273.3 818Q273.3 803.7 270.5 797.4Q267.7 791.1 261.1 791.1Q254.5 791.1 251.8 797.4Q249.2 803.7 249.2 818.1Q249.2 832.5 251.8 838.6ZM230.5 818.2Q230.5 810.7 233.2 804.9Q236 799 240.6 795.6Q245.1 792.2 250.4 790.4Q255.6 788.7 261.1 788.7Q266.6 788.7 271.9 790.4Q277.2 792.2 281.8 795.6Q286.4 799 289.2 804.9Q292 810.7 292 818.1Q292 825.4 289.2 831.1Q286.4 836.9 281.7 840.3Q272.5 847.2 260.9 847.2Q249.3 847.2 239.9 839.7Q230.5 832.1 230.5 818.2ZM326 792.3V822.1Q326 832.6 326.8 834.8Q327.7 837.1 328.7 838.7Q330.5 841.9 335.1 841.9Q339.6 841.9 341.5 840.6V843.1Q335.6 847.2 328.7 847.2Q318.4 847.2 313 842.3Q307.7 837.5 307.7 824.9V792.3H298.6V789.9H307.7Q313.5 788.9 318 784.2Q322.6 779.5 324.3 771.2H326V789.9H340.1V792.3ZM414.6 843.6H420.7V846H390.2V843.6H396.3V809.4Q396.3 800.7 393.8 797.1Q391.2 793.4 386.1 793.4Q379.1 793.4 375 800.7V843.6H381.1V846H350.6V843.6H356.7V766.7H350.6V764.3H375V796.2Q377.3 792.9 382.2 790.7Q387 788.5 392.9 788.5Q414.6 788.5 414.6 812.1ZM486.2 821.6H449.3Q450.6 843.1 466 843.1Q470.2 843.1 475.5 841.1Q480.8 839.2 483.2 835.6L485 836.9Q482.3 841.4 475.8 844.3Q469.3 847.2 462.9 847.2Q456.5 847.2 451.4 845.9Q446.3 844.7 441.4 841.6Q436.5 838.6 433.8 832.5Q431 826.4 431 817.7Q431 802.9 439.2 795.8Q447.4 788.7 459 788.7Q470.7 788.7 478.4 796.5Q486.2 804.3 486.2 821.6ZM449.2 819.2H469.1Q469.1 807.9 466.7 799.5Q464.3 791.1 459.1 791.1Q453.8 791.1 451.5 799.2Q449.2 807.3 449.2 817.8ZM562.1 843.6H568.2V846H537.7V843.6H543.8V809.4Q543.8 800.7 541.3 797.1Q538.7 793.4 533.6 793.4Q526.6 793.4 522.5 800.7V843.6H528.6V846H498.1V843.6H504.2V792.3H498.1V789.9H522.5V796.2Q524.8 793.1 529.7 790.8Q534.7 788.5 540.4 788.5Q562.1 788.5 562.1 812.1ZM600.5 827Q600.5 836.2 602.6 840.3Q604.7 844.4 609.2 844.4Q613.8 844.4 617.4 837.5Q620.9 830.6 620.9 818.1Q620.9 805.6 617.2 798.9Q613.4 792.2 608.4 792.2Q603.4 792.2 600.5 797.9ZM584.5 846H582.2V766.7H576.1V764.3H600.5V794.3Q602.5 791 606.9 789.1Q611.4 787.2 616.3 787.2Q625.5 787.2 632.4 795.3Q639.3 803.4 639.3 817.9Q639.3 826.5 636.5 832.6Q633.7 838.7 629.2 841.7Q624.7 844.7 620.4 845.9Q616.1 847.1 612 847.1Q608 847.1 604.5 845.6Q601.1 844 599.1 842.3Q597.1 840.5 594.7 839Q592.2 837.5 590 837.5Q587.8 837.5 586.2 839.9Q584.5 842.3 584.5 846ZM692.9 846V839.5Q690.6 842.8 685.7 845.1Q680.7 847.3 675 847.3Q653.3 847.3 653.3 823.8V792.3H647.2V789.9H671.6V826.5Q671.6 835.1 674.2 838.8Q676.7 842.5 681.8 842.5Q688.7 842.5 692.9 835.1V792.3H686.8V789.9H711.2V843.6H717.3V846ZM759.4 846H728.9V843.6H735V792.3H728.9V789.9H753.3V804.4Q754.4 798.4 757.2 794.6Q760.1 790.9 763.6 789.6Q767.1 788.4 770.3 788.4Q773.5 788.4 776.5 789.6Q779.5 790.7 781 794.2Q782.4 797.7 781.1 801.2Q779.8 804.6 776.4 806.1Q773 807.6 770.2 806.5Q767.4 805.4 766.2 803.5Q765 801.6 764.5 799.9Q763.3 795.4 761.2 795.4Q758.9 795.4 756.1 803.4Q753.3 811.4 753.3 820.3V843.6H759.4ZM805.7 834.7Q805.7 838.1 810.1 838.6H831.1Q841.9 838.6 846.2 843.2Q850.5 847.8 849.2 854.7Q847.9 861.5 840.8 867.2Q833.7 873 821.3 873Q798.5 873 792 866.3Q789.6 863.6 790 860Q790.3 856.4 792.6 854.1Q795 851.9 797.9 851Q794 847.7 794 842.8Q794 837.9 797 834.1Q800 830.3 803.9 827.9Q789.8 822.8 789.8 809.5Q789.8 799.6 798.9 794.2Q808 788.8 819.5 788.8Q825 788.8 830.5 790.5Q827.6 786.7 827.6 781.5Q827.6 776.2 831.2 772.7Q834.8 769.3 840.3 769.3Q845.7 769.3 848.5 772.1Q851.2 775 851.2 778.5Q851.2 782.1 849.1 784.5Q846.9 787 843.4 787Q840 787 837.9 784.6Q835.8 782.3 835.8 779.9Q835.8 777.6 836.7 775.8Q837.7 774 837.7 773.8Q837.3 771.8 835.2 772.7Q833.1 773.5 831.6 776.2Q830.1 778.8 830.1 782.2Q830.1 788.9 836.1 792.9Q846.6 798.8 846.6 809.2Q846.6 819.5 837.9 824.8Q829.2 830.1 817.4 830.1Q811.7 830.1 807.3 828.9Q805.7 831.6 805.7 834.7ZM828.3 809.2Q828.3 798.8 825.8 795Q823.4 791.2 818.6 791.2Q813.7 791.2 811.5 795.1Q809.3 798.9 809.3 809.2Q809.3 819.4 811.7 823.6Q814 827.7 818.7 827.7Q823.4 827.7 825.8 823.7Q828.3 819.6 828.3 809.2ZM830.3 854.4H809.8Q804 854.4 800 852.3Q798.2 861.1 804.4 865.8Q810.6 870.5 821.3 870.5Q832 870.5 839.1 865.2Q842.4 862.7 842.8 860.3Q843.1 857.8 840 856.1Q836.8 854.4 830.3 854.4Z';
const REST =
  'M263.8 891.3Q263.8 888.3 265 885.6Q266.1 882.8 268.2 880.7Q270.3 878.6 273 877.4Q275.7 876.2 278.8 876.2Q281.9 876.2 284.6 877.4Q287.3 878.6 289.4 880.7Q291.5 882.8 292.7 885.6Q293.9 888.3 293.9 891.3Q293.9 894.4 292.7 897.2Q291.5 899.9 289.4 901.9Q287.3 904 284.6 905.2Q281.9 906.3 278.8 906.3Q275.7 906.3 273 905.2Q270.3 904 268.2 901.9Q266.1 899.9 265 897.2Q263.8 894.4 263.8 891.3ZM269.8 891.3Q269.8 893.3 270.5 895Q271.2 896.7 272.5 898Q273.7 899.3 275.4 900Q277.1 900.7 279 900.7Q280.9 900.7 282.5 900Q284.1 899.3 285.3 898Q286.5 896.7 287.2 895Q287.9 893.3 287.9 891.3Q287.9 889.3 287.2 887.6Q286.5 885.9 285.3 884.6Q284.1 883.3 282.4 882.6Q280.8 881.8 278.9 881.8Q276.9 881.8 275.3 882.6Q273.7 883.3 272.4 884.6Q271.2 885.9 270.5 887.6Q269.8 889.3 269.8 891.3ZM320.3 876.6Q324.9 876.6 327.7 878.4Q330.4 880.3 330.4 884Q330.4 886.7 329 888.5Q327.7 890.3 325.4 891.2Q323.1 892.1 320.1 892.1L319.2 889Q322.9 889 325.7 890Q328.5 891 330.1 892.9Q331.8 894.7 331.8 897.3Q331.8 899.7 330.9 901.4Q330.1 903 328.6 904.1Q327.1 905.1 325.3 905.5Q323.5 906 321.5 906H311.7V876.6ZM321 888.6Q322.7 888.6 323.6 887.6Q324.4 886.5 324.4 885.2Q324.4 883.7 323.4 882.9Q322.3 882.2 320.6 882.2H317.5V888.6ZM321.2 900.6Q322.5 900.6 323.5 900.3Q324.6 899.9 325.2 899.2Q325.8 898.4 325.8 897.3Q325.8 896 325.1 895.4Q324.3 894.7 323.2 894.5Q322.1 894.2 320.8 894.2H317.5V900.6ZM374.6 906V876.6H383.4Q387.8 876.6 390.9 877.9Q394.1 879.2 396 881.4Q397.9 883.6 398.7 886.3Q399.6 889 399.6 891.8Q399.6 895.1 398.4 897.7Q397.3 900.3 395.2 902.2Q393.2 904 390.5 905Q387.8 906 384.8 906ZM380.4 900.4H383.8Q386 900.4 387.8 899.8Q389.6 899.2 390.9 898.1Q392.2 897 392.9 895.3Q393.6 893.6 393.6 891.4Q393.6 888.5 392.7 886.7Q391.7 884.9 390.4 883.9Q389 882.9 387.5 882.5Q386.1 882.1 385.1 882.1H380.4ZM417.4 876.6H437.5V882.2H423.2V888.4H435.9V894H423.2V900.4H438.1V906H417.4ZM465 876.6Q467.7 876.6 469.9 877.3Q472.1 878 473.5 879.3Q475 880.6 475.7 882.4Q476.5 884.2 476.5 886.5Q476.5 888.3 476 890.1Q475.4 891.9 474.2 893.4Q473 894.8 471 895.7Q469 896.6 466 896.6H461.9V906H456.1V876.6ZM466 891Q467.3 891 468.2 890.6Q469.1 890.2 469.6 889.5Q470.1 888.8 470.3 888.1Q470.5 887.3 470.5 886.7Q470.5 886.2 470.4 885.5Q470.2 884.7 469.8 884Q469.3 883.2 468.4 882.7Q467.5 882.2 466 882.2H461.9V891ZM471.4 894.6 478.7 906H471.9L464.5 894.8ZM518.5 876.6H538.3V882.2H531.2V906H525.4V882.2H518.5ZM552.6 906 565.9 875.4H566.2L579.5 906H572.8L564.3 884.5L568.5 881.6L558.3 906ZM561.7 895.4H570.5L572.6 900.2H559.9ZM601 895.1Q601 896.5 601.8 897.8Q602.7 899.1 604 899.9Q605.4 900.7 607.1 900.7Q608.9 900.7 610.3 899.9Q611.7 899.1 612.5 897.8Q613.3 896.5 613.3 895.1V876.6H619V895.2Q619 898.5 617.4 901Q615.8 903.5 613.1 904.9Q610.4 906.3 607.1 906.3Q603.8 906.3 601.1 904.9Q598.4 903.5 596.8 901Q595.2 898.5 595.2 895.2V876.6H601ZM646.7 876.6Q651.3 876.6 654 878.4Q656.7 880.3 656.7 884Q656.7 886.7 655.4 888.5Q654 890.3 651.7 891.2Q649.4 892.1 646.5 892.1L645.5 889Q649.2 889 652 890Q654.8 891 656.5 892.9Q658.1 894.7 658.1 897.3Q658.1 899.7 657.2 901.4Q656.4 903 654.9 904.1Q653.5 905.1 651.6 905.5Q649.8 906 647.8 906H638V876.6ZM647.3 888.6Q649.1 888.6 649.9 887.6Q650.7 886.5 650.7 885.2Q650.7 883.7 649.7 882.9Q648.7 882.2 646.9 882.2H643.8V888.6ZM647.5 900.6Q648.8 900.6 649.9 900.3Q650.9 899.9 651.5 899.2Q652.1 898.4 652.1 897.3Q652.1 896 651.4 895.4Q650.7 894.7 649.5 894.5Q648.4 894.2 647.1 894.2H643.8V900.6ZM675.9 876.6H696V882.2H681.7V888.4H694.3V894H681.7V900.4H696.5V906H675.9ZM723.5 876.6Q726.2 876.6 728.4 877.3Q730.5 878 732 879.3Q733.5 880.6 734.2 882.4Q735 884.2 735 886.5Q735 888.3 734.4 890.1Q733.9 891.9 732.7 893.4Q731.5 894.8 729.5 895.7Q727.5 896.6 724.5 896.6H720.3V906H714.5V876.6ZM724.5 891Q725.8 891 726.7 890.6Q727.5 890.2 728 889.5Q728.5 888.8 728.8 888.1Q729 887.3 729 886.7Q729 886.2 728.8 885.5Q728.7 884.7 728.3 884Q727.8 883.2 726.9 882.7Q726 882.2 724.5 882.2H720.3V891ZM729.9 894.6 737.2 906H730.4L723 894.8Z';
const sticker = () => {
  const C = '#f6ead0',
    N = '#17244a',
    O = '#dd8f33',
    T = '#8f3d2c',
    S = '#fbfcfd',
    G = '#4f8f78',
    W = '#ffd98a',
    tent = 'M262 500Q500 420 576 96Q652 420 902 500Z',
    tower = 'M138 330H310V760H138Z',
    skirt = 'M118 336Q172 316 178 286H270Q276 316 330 336Z',
    cap = 'M166 196C162 136 206 134 216 104H232C242 134 286 136 282 196Z',
    ribbon = 'M50 740H950L920 840L950 940H50L80 840Z',
    pane = (x, y, w, h) => `<path d="M${x} ${y}h${w}v${h}h-${w}Z" fill="${W}" stroke="${C}" stroke-width="7"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.4}h${w}" stroke="#7a4326" stroke-width="4"/>`, // prettier-ignore
    rows = [150, 190, 230, 270, 312].map((y, i) => {
      const w = 12 + i * 15 + i * i * 2;
      return `<path d="M${576 - w} ${y}q${w} 12 ${w * 2} 0" fill="none" stroke="${S}" stroke-width="13" stroke-linecap="round" stroke-dasharray="${26 + i * 9} ${22 - i * 2}"/>`;
    });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<path d="${tent}M288 480H872V760H288Z${tower}${skirt}${cap}M178 190H270V300H178ZM218 60H230V120H218ZM570 50H582V110H570Z${ribbon}" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/>
<path d="M288 480H872V760H288Z" fill="${O}"/><path d="M700 480H872V760H700Z" fill="#b56d28"/>
${pane(350, 536, 62, 76)}${pane(452, 536, 62, 76)}${pane(566, 536, 62, 76)}${pane(752, 540, 66, 72)}${pane(350, 664, 56, 84)}${pane(752, 664, 66, 72)}
<path d="M536 760V690a52 52 0 0 1 104 0V760Z" fill="#a39686"/><path d="M550 760V692a38 38 0 0 1 76 0V760Z" fill="#4a2c20"/>
<path d="M576 96V52" stroke="${N}" stroke-width="8"/><path d="M576 54h34l-10 10l10 10h-34Z" fill="#d9a441"/>
<path d="${tent}" fill="${T}"/><path d="M576 96Q652 420 902 500H700Q640 400 576 96Z" fill="#6d2c22"/>${rows.join('')}
<path d="M256 506Q440 440 510 326Q540 352 566 330Q592 356 622 330Q690 440 908 506Q900 524 872 516Q820 530 770 512Q710 534 650 514Q590 534 530 514Q470 532 410 514Q350 530 300 514Q270 524 256 506Z" fill="${S}"/>
<path d="M516 452l34 -30l34 30v34h-68Z" fill="${T}"/><path d="M536 456h28v26h-28Z" fill="${W}"/><path d="M506 458l44 -40l44 40" fill="none" stroke="${S}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
<path d="${tower}" fill="${O}"/><path d="M262 330H310V760H262Z" fill="#b56d28"/><path d="M134 456h180M134 604h180" stroke="#a39686" stroke-width="12"/>
${pane(166, 372, 40, 52)}${pane(212, 492, 40, 64)}${pane(166, 640, 40, 66)}<circle cx="258" cy="396" r="30" fill="${C}" stroke="${N}" stroke-width="6"/><path d="M258 396V376M258 396l13 8" stroke="${N}" stroke-width="6" stroke-linecap="round"/>
<path d="M178 190H270V300H178Z" fill="${N}"/><path d="M182 190V300M209 190V300M239 190V300M266 190V300" stroke="${T}" stroke-width="12"/>
<path d="${skirt}" fill="${T}"/><path d="M112 342Q160 316 174 296Q200 314 224 302Q252 316 274 296Q290 318 336 342Q326 356 300 346Q262 360 224 348Q184 360 146 346Q122 356 112 342Z" fill="${S}"/>
<path d="${cap}" fill="${G}"/><path d="M168 166C176 138 208 134 218 108H230C240 134 272 138 280 166Q256 184 236 166Q206 188 168 166Z" fill="${S}"/><path d="M224 106V62" stroke="${N}" stroke-width="8"/><circle cx="224" cy="80" r="11" fill="#d9a441"/>
<path d="${ribbon}" fill="${N}"/><path d="M78 756H922L902 840L922 924H78L98 840Z" fill="none" stroke="#d9a441" stroke-width="5"/>
<path d="${NAME}" fill="${C}"/><path d="${REST}" fill="#d9a441"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'rothenburg',
  name: 'Rothenburg ob der Tauber, Germany',
  picture:
    'A snowy yard at night with an orange house under a tall pointed roof, a round stair tower, and old timbered houses with warm windows.',
  about: {
    text: 'This is the Spitalhof, the yard of the old hospital at the south end of Rothenburg. The orange house was its kitchen. To see more of it, start here:',
    links: [
      ['Photos of the Spitalhof', 'https://commons.wikimedia.org/wiki/Category:Spitalhof_(Rothenburg_ob_der_Tauber)']
    ]
  },
  sticker,
  stickerSays:
    'A sticker in the shape of a snowy orange house with a tall pointed roof and a round tower. It says Rothenburg ob der Tauber.',
  notices,
  board: { frame: '#4a2c20', wood: '#7d5a3e', pin: '#2f5a94' },
  focus: 896,
  parts,
  build,
  ground,
  get things() {
    return things;
  },
  get lamps() {
    return lamps;
  },
  layout(v) {
    const n = v.w < 1000,
      at = (t, x, z, k = 1) => Object.assign(t, { x: v.x + v.w * x, z, k: k * scaleAt(z) });
    at(old, n ? -0.06 : 0.075, n ? -200 : -130);
    at(wall, n ? 0.13 : 0.2, n ? 10 : -30, n ? 0.86 : 1);
    Object.assign(mail, { x: wall.x + 118 * wall.k, z: wall.z + 1, k: wall.k, up: 42 * wall.k });
    at(board.legs, n ? 0.56 : 0.655, n ? 120 : 10, n ? 0.84 : 0.95);
    board.hang();
    at(bench, n ? 0.27 : 0.15, n ? 280 : 150);
    at(post, n ? 0.36 : 0.355, n ? 50 : 20);
    Object.assign(flames[0], { x: post.x, z: post.z + 1, k: post.k, up: 254 * post.k - 14 });
    at(sign, n ? 0.86 : 0.88, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    drawStar();
    draw(far, 960, 258, { py: 0, sz: -990, fog: 0.4, em: 1.2 });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
    for (const f of flames) f.lights(add, fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    for (const f of flames) f.tick(dt);
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.026, 0.031, 0.062];
    m.moon = [0.05, 0.06, 0.1];
    m.fog = [0.028, 0.034, 0.062];
    m.s0 = [0.005, 0.008, 0.026];
    m.s1 = [0.04, 0.045, 0.09];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { carry: basket, glow: 0 }) },
    watchman: { odds: 4, start: watchman },
    sledge: { odds: 2.4, start: sledge },
    cat: { odds: 2.4, start: () => cat(-170, [0.42, 0.66]) },
    shed: { odds: 2, start: () => slideOff(houses) },
    tree: { odds: 1.6, start: () => sift(things) },
    star: { odds: 1.2, start: shootingStar }
  }
};
