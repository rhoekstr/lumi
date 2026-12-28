// Leven Street in Naseby, Central Otago, on a night in early July in the 1930s. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, calm, clamp, ease, mix, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { puff } from '../engine/snowfield.js';
import { api } from '../engine/engine.js';
import { did } from '../engine/did.js';
import { fire } from '../engine/surprises.js';
import { world } from '../engine/world.js';
import { cat } from '../kit/cat.js';
import { Flame } from '../kit/flame.js';
import { blot } from '../kit/glow.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { ridge } from '../kit/hills.js';
import { House, endLine, gableWall, plaster, slideOff } from '../kit/house.js';
import { hungLantern, lantern } from '../kit/lantern.js';
import { owl } from '../kit/owl.js';
import { crossing, handsUp, live, pausing, person, visit } from '../kit/people.js';
import { boardLegs, mapBoard, mapFeet, mapLamp, noticeBoard, standBoard, standMap } from '../kit/props.js';
import { Rink, Stone, stone } from '../kit/rink.js';
import { brow, standBrow } from '../kit/shore.js';
import { Shop, clockFace } from '../kit/shopfront.js';
import { drawStar, milkyWay, shootingStar } from '../kit/sky.js';
import { block, cap, fieldstone } from '../kit/solid.js';
import { dice } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { birch, farPine } from '../kit/trees.js';
import notices from './naseby-notices.js';

let far, sky, feet, hotel, wing, watch, works, room, lamp, light, bench, mail, board, sign, signLamp, wall, larches;
let things = [],
  lamps = [],
  houses = [],
  stones = [],
  cheer = 0, // seconds the street stays bright after a stone comes to rest in the rings
  glad = false; // true from then until the curlers have waved about it
const parts = {},
  rink = new Rink({ x: 1110, near: 345, far: -310, wide: 80, tee: -214, ring: 46, shine: [[-0.55, 30, '255,176,86', 0.3, () => lamp.lit], [0.25, 90, '110,140,210', 0.1, () => 1], [0.86, 22, '255,170,80', 0.26, () => light.lit]] });

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [890, 1150],
    [930, 260],
    [960, -60],
    [900, -270]
  ],
  [
    [960, -60],
    [820, -220],
    [690, -370]
  ],
  [
    [930, 260],
    [1330, 170],
    [1400, -240]
  ]
];
// The lane is swept as far as the first stones have gone, and then the snow begins
const swept = (u, z) => 9 * ease(clamp((70 - z) / 80 + 0.3 * Math.sin(u * 5), 0, 1)) + 5 * ease(clamp((Math.abs(u) - 0.86) * 5, 0, 1)); // prettier-ignore
const ground = (x, z) => rink.under(x, z, open(PATHS, x, z) * 0.75 + drifts(houses, x, z) * 0.6 + mounds(feet, x, z) * 0.7, swept);

/* ---------- Far away ---------- */
// Long, smooth, bare hills with a white range behind them, and trees only in clumps
function horizon() {
  const R = dice(83),
    s = (far = new Sheet(2080, 350, { ss: 1.1 }));
  ridge(s, 150, [[260, 128], [520, 104], [820, 118], [1080, 92], [1390, 112], [1660, 88], [1900, 116], [2090, 104]], '#aab6d6', -0.2, R); // prettier-ignore
  ridge(s, 214, [[240, 196], [560, 218], [900, 190], [1240, 206], [1600, 176], [1880, 200], [2090, 186]], '#9fabcc', 0.1, R);
  const near = ridge(s, 286, [[300, 268], [700, 284], [1000, 262], [1360, 276], [1700, 252], [2090, 270]], '#8693b8', 0, R);
  for (const [from, to, n] of [[120, 330, 14], [760, 860, 7], [1180, 1290, 9], [1560, 1850, 20]])
    for (let i = 0; i < n; i++) {
      const x = R(from, to);
      s.fill(farPine(x, near(x) + 8, R(20, 44), R), '#26345c', -990, 0, 0.1);
    }
  parts.brow = brow(R);
  // it comes in from the right and passes overhead
  sky = milkyWay(1400, 1040, [[60, -60], [330, 150], [640, 380], [940, 610], [1200, 860], [1330, 1060]], 230, R);
}

/* ---------- The street ---------- */
// The words over the window, as an outline of their letters
// prettier-ignore
const SIGN = 'M9.7 8.2l.6 0q1.3 0 2.2-.9 .9-.9 .9-2.3 .1-2.1-2.1-2.9-.8-.3-2.1-.3h-.6v9.2h-3.4v-9.7h2.6q2.1 0 2.5 .1 .5 .1 .9 .1 .5 .1 1.1 .5 .5 .3 .9 .7 .8 .9 .7 2.1 0 1.6-.9 2.6-.8 1.1-2.4 1.3-.4 .1-.7 .1-.6 0-.6-.4 0-.1 .1-.2 .1 0 .3 0zM16.1 3.7h2.9v2.1q.5-1.1 1.1-1.7 .5-.5 1-.5 .4 0 .5 .1 .2 .2 .2 .4 0 .2 0 .3-.1 .1-.2 .2-.2 .2-.3 .2-.3 0-.4-.1-.2-.1-.4-.1-.2 0-.4 .3-.3 .3-.5 .7-.6 1.2-.6 2.5v2.9h-2.9zM23.2 1.4q0-.5 .5-.8 .4-.3 1-.3 .5 0 .8 .1 .2 .1 .4 .3 .4 .3 .4 .7 0 .5-.4 .8-.5 .3-1.2 .3-.7 0-1.1-.3-.4-.3-.4-.8zM23.3 3.7h2.9v7.3h-2.9zM34.1 4.4q-.1-.1-.3-.1-.2 0-.5 .1-.2 .1-.4 .3-.5 .3-.9 .9v5.4h-2.9v-7.3h2.9v1.2q1.2-1.3 2.7-1.3 2.4 0 2.4 2.3v5.1h-3zM42.7 11.1q-2.7 0-2.7-2.4l0-4.5-.8 0q-.3 0-.3-.2 0-.3 .4-.3l.6 0h.1v-1.1l3-1.3v2.4h.9l.6 0q.4 0 .4 .3 0 .1-.1 .2-.1 0-.2 0l-.9 0h-.7v6.4q.8 0 1.3-.4 .2-.2 .4-.5 .1-.3 .1-.4 .1-.1 .2-.1 .2 0 .2 .1 .1 .1 .1 .2 0 .1 0 .3-.1 .1-.2 .3-.4 .4-.8 .6-.7 .4-1.6 .4zM47 1.4q0-.5 .5-.8 .4-.3 .9-.3 .6 0 .8 .1 .3 .1 .5 .3 .4 .3 .4 .7 0 .5-.4 .8-.5 .3-1.2 .3-.7 0-1.1-.3-.4-.3-.4-.8zM47.1 3.7h2.9v7.3h-2.9zM57.9 4.4q-.2-.1-.3-.1-.2 0-.5 .1-.2 .1-.4 .3-.5 .3-.9 .9v5.4h-2.9v-7.3h2.9v1.2q1.2-1.3 2.6-1.3 2.5 0 2.5 2.3v5.1h-3zM65.2 8.8q-.6 .2-.6 .4 0 .2 .3 .3 .7 .1 1.9 .2 1.2 0 1.9 .1 .6 .2 .9 .4 .7 .5 .7 1.2 0 .9-.9 1.4-1 .6-2.8 .6-1.8 0-3-.5-.4-.2-.4-.5 0-.1 .1-.2 .1-.1 .1-.1 .2 0 .3 .1 .4 .2 .7 .4 .3 .1 .9 .2 .6 .1 1.2 .1 .6 0 1 0 .4-.1 .6-.1 .5-.2 .5-.3 0-.2-.1-.3-.1-.1-.3-.1-.1-.1-.4-.1-.5-.1-1.5-.2-1 0-1.5-.2-.6-.1-.9-.3-.7-.4-.7-1.1 0-1.1 1.3-1.7-.6-.4-1-.9-.3-.6-.3-1.3 0-.6 .2-1.1 .3-.5 .7-.9 1-.7 2.5-.7 .6 0 1.3 .2 1-1 1.8-1 .4 0 .5 .2 .2 .1 .2 .3 0 .1-.1 .2-.1 .1-.2 .1-.2 0-.4-.1-.1 0-.3 0-.4 0-1 .5 1.1 .5 1.5 1.6 .1 .3 .1 .8 0 .5-.3 1-.3 .5-.8 .8-1 .8-2.3 .8-.7 0-1.4-.2zM66.6 8.5q1.1 0 1.9-.6 1-.6 1-1.6 0-1-1-1.6-.8-.6-1.9-.6zM75 3.7h3.1l1.8 3.7 2-4 2.2 4 1-2.2q.3-.8 .4-1.1 .1-.3 .2-.4 .1-.1 .2-.1 .1 0 .2 .1 .1 .1 .1 .1 0 .1 0 .2-.1 0-.1 .2 0 .1-.2 .4l-2.9 6.7-2.3-4.4-2.2 4.4zM87.3 7.3q0-.8 .3-1.5 .3-.7 .8-1.2 1.2-1 2.9-1 1.7 0 2.8 1.1 1 1 1 2.6 0 1.6-1.1 2.7-1.1 1.1-2.8 1.1-1.6 0-2.7-1-1.2-1.1-1.2-2.8zM91 10.6q.1 0 .1 0h.1q1.4 0 2.4-.8 1-1 1-2.5 0-1.4-1-2.3-.9-.9-2.4-.9h-.1q0 0-.1 0zM97.5 3.7h2.9v2.1q.5-1.1 1-1.7 .6-.5 1.1-.5 .3 0 .5 .1 .2 .2 .2 .4 0 .2-.1 .3 0 .1-.1 .2-.2 .2-.4 .2-.2 0-.4-.1-.2-.1-.3-.1-.2 0-.4 .3-.3 .3-.5 .7-.6 1.2-.6 2.5v2.9h-2.9zM104.7 1.3h2.9v5.2l2.9-2q.4-.3 .6-.6 .3-.3 .5-.3 .3 0 .3 .2 0 .2-.3 .4l-1.7 1.4 2.5 5.4h-3.1l-1.7-3.9v3.9h-2.9zM113.7 10.1q0-.1 .1-.2 .1-.1 .2-.1 .1 0 .2 .1 0 0 .1 .1 .7 .7 2 .7 .9 0 1.1-.4 .1-.1 .1-.2 0-.1 0-.2-.1-.1-.2-.2-.1-.1-.3-.3l-.7-.5q-1.4-1.2-2-1.9-.5-.7-.5-1.4 0-.8 .8-1.4 .8-.6 2.1-.6 1 0 1.5 .2 .5 .2 .7 .4 .3 .1 .3 .3 0 .3-.3 .3-.1 0-.2-.1-.1-.1-.3-.3-.3-.1-.8-.3-.4-.1-.8-.1-.4 0-.5 .2-.2 .1-.2 .2 0 .1 0 .2 .1 .1 .2 .3 .3 .3 1 .8 .6 .5 1.1 .9 .5 .4 .7 .7 .5 .7 .5 1.3 0 .6-.2 1.1-.3 .4-.7 .7-.9 .7-2.4 .7-1.2 0-2.1-.4-.5-.3-.5-.6z';
// The watchmaker's, with a clock over its door that strikes when it is touched
class Watchmaker extends Shop {
  striking = 0; // seconds left of its strike
  onClock(x, y) {
    return this.inBox([this.pt(50, 0)[0] - 24, this.pt(0, 172)[1], 48, 50], x, y);
  }
  solidAt(x, y) {
    return this.onClock(x, y) || super.solidAt(x, y);
  }
  trickAt(x, y) {
    return this.onClock(x, y) ? { trick: () => (this.striking ||= 3.2) } : super.trickAt(x, y);
  }
  tick(dt) {
    super.tick(dt);
    this.striking = Math.max(0, this.striking - dt);
  }
  extra() {
    super.extra();
    const s = parts.clock,
      left = this.striking;
    s.clear();
    clockFace(s, 28, 30, 19, left ? 1 - ease(left / 3.2) : 0, left ? '#ffd58a' : '#9a6a2c');
    draw(s, this.wx(50), this.y - 148 * this.k, { k: this.k, px: 0.5, py: 30 / 60, sz: this.z + 3, em: 1.6 + (left ? 0.8 * Math.abs(Math.sin(left * 4)) : 0), fog: 0.3, clip: 0 }); // prettier-ignore
  }
}
const PALE = { front: '#b9b2a4', side: '#8f8a86', trim: '#4a5548', door: '#4c5a4a', foot: '#8d8578', post: '#a39b8c', frame: '#5a5148' };
function buildHouses() {
  // pale thick walls, and a small balcony over the door
  hotel = new House({ x: 206, z: -520, w: 300, side: 120, hh: 186, gable: 54, long: 1, door: 128, snow: 20, col: PALE, walls: plaster, win: [[30, 26, 34, 52], [84, 26, 34, 52], [198, 26, 34, 52, 0], [250, 26, 34, 52], [30, 112, 34, 48, 0], [84, 112, 34, 48], [198, 112, 34, 48], [250, 112, 34, 48, 0]], sideWin: [[0.4, 112, 0.24, 44]], adorn: balcony }); // prettier-ignore
  // the wing is a house of its own, so it can go dark after the hotel
  wing = new House({ x: 395, z: -532, w: 200, side: 60, hh: 84, gable: 40, long: 1, door: 142, snow: 17, col: PALE, walls: plaster, win: [[12, 26, 30, 34], [54, 26, 30, 34], [96, 26, 30, 34]], adorn: arches, chimney() {} }); // prettier-ignore
  watch = new Watchmaker({ x: 0, z: -400, w: 100, side: 84, hh: 118, top: [[0, 10], [100, 10]], door: 50, snow: 15, col: { front: '#3f5a49', side: '#34463f', trim: '#c9bd9c', door: '#5d2f28' }, win: [[9, 34, 32, 50]], face: iron, adorn: scrolls }); // prettier-ignore
  works = new Shop({ x: 0, z: -290, w: 156, side: 88, hh: 118, top: [[0, 12], [26, 12], [26, 24], [52, 24], [78, 52], [104, 24], [130, 24], [130, 12], [156, 12]], door: 56, snow: 15, col: { front: '#bcb49e', side: '#857d72', trim: '#3c3a44', door: '#4a3b33' }, win: [[10, 32, 38, 58], [110, 32, 38, 58]], face: boards, adorn: print }); // prettier-ignore
  room = new House({ x: 0, z: -290, w: 138, side: 150, hh: 104, gable: 74, flip: 1, door: 46, snow: 18, col: { front: '#7e2f2b', side: '#5e2527', trim: '#d8cfbc', door: '#d8cfbc' }, walls: tin, lattice: 1, win: [[98, 30, 26, 52]], sideWin: [[0.24, 34, 0.12, 46], [0.6, 34, 0.12, 46]], adorn: porch, chimney() {} }); // prettier-ignore
  houses = [hotel, wing, watch, works, room];
  // the front window of the printing works is papered with notices, so it opens them
  works.spots.find(s => s.box[0] < works.pt(30, 0)[0] && !s.door).act = () => api.onnotices && api.onnotices();
}
function balcony(s, at, z) {
  const [x, y] = at(116, 108);
  s.fill(box(x, y, 70, 6), '#5a5148', z + 12, 0, 0.4);
  for (let i = 0; i < 8; i++) s.line(path(`M${x + 3 + i * 9} ${y}v-24`), 1.8, '#5a5148', z + 12);
  s.line(path(`M${x} ${y - 24}h70`), 3, SNOW, z + 14, 0, 0.8);
  s.fill(box(x + 22, y - 48, 26, 48), '#4c5a4a', z + 4);
}
// The three windows of the long wing are round at the top
function arches(s, at, z) {
  for (const [u, v, w, h] of this.win) {
    const [x, y] = at(u, v + h);
    s.fill(path(`M${x - 5} ${y}Q${x + w / 2} ${y - 34} ${x + w + 5} ${y}Z`), '#5a5148', z + 3);
    s.fill(path(`M${x} ${y}Q${x + w / 2} ${y - 25} ${x + w} ${y}Z`), '#5a3a1c', z + 4, 0, 0, '#e09a45');
  }
}
// Sheets of corrugated iron, which run up and down
function iron(s, at, z, R) {
  for (let u = 3; u < 100; u += 6) {
    s.ink(poly(at(u, -10), at(u, 140)), 2.2, 'rgba(8,16,18,.34)');
    s.ink(poly(at(u + 2.6, -10), at(u + 2.6, 140)), 1.2, 'rgba(190,220,200,.16)');
  }
  for (const v of [46, 92]) s.ink(poly(at(0, v), at(100, v + R(-1, 1))), 1.4, 'rgba(8,16,18,.4)');
}
// A blind of slats in the watchmaker's window, and two scrolls that hold up the clock
function scrolls(s, at, z) {
  const [x, y] = at(9, 84);
  for (let v = 4; v < 48; v += 6) s.fill(box(x + 1, y + v, 30, 3.4), '#8a6a3c', z + 6, 0, 0.2, '#7a4a1c');
  for (const d of [-1, 1]) {
    const [a, b] = at(50 + d * 26, 128);
    s.line(path(`M${a + d * 14} ${b}Q${a + d * 12} ${b - 16} ${a - d * 2} ${b - 14}Q${a - d * 12} ${b - 20} ${a - d * 7} ${b - 28}`), 7, '#c9bd9c', z + 4, 0, 0.2);
    s.fill(oval(a + d * 13, b - 4, 5), '#c9bd9c', z + 5, 0, 0.2);
  }
}
function boards(s, at, z, R) {
  for (let v = -4; v < 178; v += 8) s.ink(poly(at(0, v), at(156, v)), 1.3, `rgba(30,26,34,${R(0.2, 0.4)})`);
}
// The printing works: dark trim, a pierced panel in the point, a spike with a ball, and sheets of paper in the window
function print(s, at, z) {
  const trim = this.col.trim,
    line = (...points) => s.line(path('M' + points.map(p => at(...p)).join('L')), 5, trim, z + 4, 0, 0.2);
  line([1, -8], [1, 126]);
  line([155, -8], [155, 126]);
  line([0, 118], [156, 118]);
  line([1, 129], [27, 129], [27, 141], [52, 141], [78, 169], [104, 141], [129, 141], [129, 129], [155, 129]);
  const [x, y] = at(78, 150);
  s.fill(oval(x, y, 8), trim, z + 3);
  for (let i = 0; i < 4; i++) s.fill(oval(x + Math.cos(i * 1.571) * 4, y + Math.sin(i * 1.571) * 4, 2.2), '#d9cfb6', z + 4);
  s.line(path(`M${x} ${y - 20}v-24`), 3, trim, z + 4);
  for (const [u, v] of [[78, 186], [14, 136], [142, 136]]) s.fill(oval(...at(u, v), 4.6), trim, z + 5, 0, 0.3); // prettier-ignore
  // small painted letters, as a sign writer would space them
  const [a, b] = at(12, 114);
  s.fill(box(a, b, 132, 17, 1), '#2e3a44', z + 4, 0, 0.1);
  s.through([1, 0, 0, 1, a + 4, b + 3], () => s.wash(path(SIGN), '#e8dcb8'));
  for (const [i, u] of [10, 110].entries()) {
    const [X, Y] = at(u, 90);
    for (const [c, d, w, h] of i ? [[3, 30, 13, 17], [20, 34, 14, 19]] : [[2, 3, 15, 20], [20, 5, 15, 17], [4, 27, 13, 19], [20, 26, 15, 24]]) {
      s.fill(box(X + c, Y + d, w, h), '#e9dcc0', z + 7, 0, 0.1, '#a8702f');
      for (let n = 4; n < h - 3; n += 3.4) s.ink(path(`M${X + c + 2} ${Y + d + n}h${w - 5}`), 1, 'rgba(50,30,20,.7)');
    }
  }
}
// Upright corrugated iron, for the reading room
function tin(house, s) {
  gableWall(house, s);
  const { w, side, hh, gable } = house,
    P = (u, v) => house.pt(u, v);
  for (let u = 4; u < w; u += 6) {
    const high = hh + gable - (Math.abs(u - w / 2) * gable * 2) / w;
    s.ink(poly(P(u, -10), P(u, high)), 2, 'rgba(20,6,12,.4)');
    s.ink(poly(P(u + 2.6, -10), P(u + 2.6, high)), 1, 'rgba(255,190,170,.13)');
  }
  for (let t = 0.02; t < 1; t += 0.035) s.ink(poly(P(w + side * t, side * 0.2 * t - 8), P(w + side * t, hh + side * 0.1 * t)), 1.3, 'rgba(16,4,12,.4)'); // prettier-ignore
  s.ink(endLine(house, 50), 1.2, 'rgba(16,4,12,.4)');
}
// Its windows are pointed, and a small porch repeats the gable
function porch(s, at, z) {
  const [x, y] = at(98, 82),
    trim = this.col.trim;
  s.fill(path(`M${x - 5} ${y + 1}Q${x - 4} ${y - 18} ${x + 13} ${y - 30}Q${x + 30} ${y - 18} ${x + 31} ${y + 1}Z`), trim, z + 3);
  s.fill(path(`M${x} ${y + 1}Q${x + 1} ${y - 14} ${x + 13} ${y - 23}Q${x + 25} ${y - 14} ${x + 26} ${y + 1}Z`), '#5a3a1c', z + 4, 0, 0, '#e09a45');
  s.line(path(`M${x + 13} ${y - 22}V${y + 2}M${x} ${y}h26`), 2, trim, z + 5);
  const peak = poly(at(36, 104), at(69, 142), at(102, 104));
  s.fill(peak, '#8b3630', z + 10, 0, 0.1);
  s.line(peak, 4, trim, z + 11, 0, 0.2);
  s.line(poly(at(32, 104), at(69, 146), at(106, 104)), 8, SNOW, z + 13, 0, 0.8);
}

/* ---------- What stands around ---------- */
function buildParts() {
  const R = dice(17);
  parts.clock = new Sheet(56, 60, { ss: 2.4, live: 1 });
  {
    // a square lantern, wider at the top, in an iron hoop on a plain square post. The bar is for the ladder
    const s = (parts.lamp = new Sheet(100, 270, { ss: 2, snow: 1 }));
    block(s, 45, 84, 10, 184, 8, '#8d7d66');
    s.line(path('M30 96H72'), 3, '#2c2b33', 4, 0, 0.3);
    s.line(path('M50 88Q24 78 26 48Q28 22 50 20Q72 22 74 48Q76 78 50 88'), 3, '#2c2b33', 2, 0, 0.3);
    const g = s.e.createRadialGradient(50, 60, 2, 50, 58, 26);
    g.addColorStop(0, '#fff0c0');
    g.addColorStop(0.4, '#ffbf62');
    g.addColorStop(1, '#8a4a18');
    s.fill(path('M34 36H66L60 78H40Z'), '#6a4a22', 3, 0, 0, g);
    s.line(path('M34 36L40 78H60L66 36M50 36V78M34 36H66'), 2, '#2c2b33', 5);
    s.fill(path('M31 37L41 24H59L69 37Z'), '#34333c', 5, 0, 0.4);
    s.fill(path('M42 25L46 16H54L58 25Z'), '#34333c', 5, 0, 0.4);
    s.fill(box(47, 7, 6, 10), '#34333c', 5);
    s.fill(path('M31 35Q38 22 50 21Q62 22 69 35Q50 30 31 35Z'), SNOW, 8, 0, 0.85);
  }
  {
    // a bench with two corn brooms and a coffee pot
    const s = (parts.bench = new Sheet(210, 170, { ss: 2, snow: 1 }));
    for (const x of [22, 134]) block(s, x, 124, 9, 42, 22, '#6b563f');
    block(s, 12, 114, 142, 10, 28, '#8a7050');
    cap(s, 12, 114, 142, 28, 7, 4, R);
    for (const [x, lean] of [[30, -7], [46, 5]]) {
      s.line(path(`M${x} 108L${x + lean} 22`), 4, '#a98d63', 10, 0, 0.2);
      s.fill(path(`M${x - 5} 104Q${x - 16} 134 ${x - 18} 158Q${x} 166 ${x + 17} 157Q${x + 14} 130 ${x + 5} 104Z`), '#c0a05c', 12, 0, 0.2);
      for (let i = -3; i < 4; i++) s.ink(path(`M${x + i} 110Q${x + i * 3} 134 ${x + i * 4.6} 158`), 1.2, 'rgba(70,46,14,.5)');
      s.line(path(`M${x - 8} 114H${x + 8}M${x - 11} 122H${x + 11}`), 2.4, '#7c2f2a', 13);
    }
    s.fill(path('M84 108L88 84H108L112 108Z'), '#7d8794', 9, 0, 0.3);
    s.fill(path('M88 84Q98 74 108 84Z'), '#939dab', 9, 0, 0.6);
    s.line(path('M111 90L122 82'), 4, '#7d8794', 9, 0, 0.3);
    s.line(path('M86 88Q74 92 84 104'), 3, '#2c2b33', 10);
  }
  {
    // a hurricane lantern on the snow, beside the ice
    const s = (parts.light = new Sheet(70, 90, { ss: 2.4 }));
    lantern(s, 35, 58, 1, 4);
  }
  {
    // a red iron letter box on a post, with no royal letters
    const s = (parts.mail = new Sheet(84, 160, { ss: 2.4, snow: 1 }));
    block(s, 34, 76, 10, 82, 8, '#7c6a52');
    block(s, 14, 34, 48, 50, 16, '#9c2f2c', 3);
    s.fill(box(23, 46, 30, 5, 1), '#1d1214', 9);
    s.ink(path('M18 58H58M18 38H58V80H18Z'), 1.3, 'rgba(40,8,10,.6)');
    s.fill(oval(38, 68, 2.6), '#d8a748', 9, 0, 0.3);
    cap(s, 14, 34, 48, 16, 11, 12, R);
  }
  {
    // what is left of a mud wall
    const s = (parts.wall = new Sheet(330, 100, { ss: 1.6, snow: 1 })),
      line = 'M8 96V40L40 34L74 38L98 56L128 60L150 46L196 42L232 58L270 62L300 78L318 96Z';
    s.fill(path(line), '#8a7a68', 0, 0, 0.1);
    s.within(path(line), () => {
      fieldstone(s, (u, v) => [8 + u, 96 - v], 310, 18, 1, R);
      for (let i = 0; i < 60; i++) s.wash(oval(R(10, 316), R(36, 90), R(6, 24), R(2, 6), R(-0.2, 0.2)), i % 2 ? 'rgba(50,34,28,.2)' : 'rgba(226,206,170,.14)'); // prettier-ignore
    });
    s.fill(path('M2 44Q8 26 42 24Q66 24 82 32Q100 46 128 50Q142 40 160 34Q190 28 206 34Q230 48 270 50Q300 62 312 78Q300 78 270 66Q240 66 224 58Q196 46 150 52Q136 66 98 62Q76 42 40 42Q18 44 2 44Z'), SNOW, 6, 0, 0.8); // prettier-ignore
  }
  parts.stone = stone('#a3a9ba', '#6d7386');
  parts.larch = [birch(260, 400, 23, { bark: '#5e4c44', twig: '#6d5648', thick: 9 }), birch(230, 340, 57, { bark: '#5e4c44', twig: '#6d5648', thick: 8 })]; // prettier-ignore
  parts.hung = hungLantern();
  parts.legs = boardLegs('#5f7f69', dice(5));
  parts.board = noticeBoard({ wood: '#5f7f69', back: '#5d4a38' });
  parts.sign = mapBoard({ post: '#5d4a38', wood: '#7e2f2b', snow: 13 });
  Object.assign(parts, snowman());
}
// Turned down, the lamp keeps a small blue bead of flame
function bead() {
  if (this.lit > 0.5) return;
  const s = parts.bead;
  draw(s, this.x, this.y - 206 * this.k, { k: this.k, px: 0.5, py: 0.5, sz: this.z + 4, em: 2.2 * (1 - this.lit), fog: 0 });
}

function build() {
  things = [];
  horizon();
  buildHouses();
  buildParts();
  parts.steam = new Sheet(60, 60, { ss: 1 });
  for (const layer of [parts.steam.a, parts.steam.e]) blot(layer, 30, 30, 28, '226,226,240', 0.8, 0.34, 0); // it glows a little, to show against snow
  parts.bead = new Sheet(24, 24, { ss: 2 });
  for (const layer of [parts.bead.a, parts.bead.e]) blot(layer, 12, 12, 10, '96,150,255', 1, 0.3, 0);
  const O = standIn(things);
  standBrow(O, parts.brow);
  rink.layOn(O);
  larches = [O(parts.larch[0], 1610, -350, { bend: 0.02, sink: 10, solid: 1 }), O(parts.larch[1], 1840, -260, { bend: 0.02, sink: 10, solid: 1 })]; // prettier-ignore
  wall = O(parts.wall, 1690, -180, { sink: 14, solid: 1 });
  mail = O(parts.mail, 0, 0, { sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  board = standBoard(O, parts);
  sign = standMap(O, parts.sign, 1660);
  lamp = new Flame({ sheet: parts.lamp, x: 0, z: 0, high: 206, range: 440, color: [1.25, 0.64, 0.24], solid: 1, sink: 8, py: 268 / 270 });
  lamp.extra = bead;
  light = new Flame({ sheet: parts.light, x: 0, z: 300, high: 30, range: 330, color: [1.3, 0.68, 0.25], solid: 1, sink: 6 });
  bench = O(parts.bench, 0, 0, { sink: 9, solid: 1, fog: 0.1 });
  bench.extra = steaming;
  bench.spots = [{ box: [72, 72, 50, 40], act: pour }];
  stones = [-1, 1].map(side => new Stone({ sheet: parts.stone, rink, home: { x: rink.x + side * 44, z: 322 }, reached }));
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.3, 0.72, 0.28] }))];
  things.push(...houses, lamp, light, ...stones);
  feet = [[mail, 0], [lamp, 0], [light, 0, 0.4], [bench, -72, 0.6], [bench, 40, 0.6], [wall, -100, 0.6], [wall, 0, 0.6], [wall, 100, 0.6], ...larches.map(t => [t, 0]), ...mapFeet(sign), ...[-67, 67].map(d => [board.legs, d])]; // prettier-ignore
}
// Hot coffee, for whoever is cold. A few soft wisps rise from the spout
const pour = () => (bench.steaming = 6);
function steaming() {
  if (!(this.steaming > 0)) return;
  for (let i = 0; i < 12; i++) {
    const up = calm ? (i + 0.5) / 12 : (world.time * 0.3 + i / 12) % 1;
    draw(parts.steam, this.x + (17 + Math.sin(up * 6) * 6) * this.k, this.y - (80 + up * 90) * this.k, { k: this.k * (0.25 + up * 0.9), sz: this.z + 2, fog: 0, em: 1.2, al: Math.min(1, up * 9) * (1 - up) * 0.75 * Math.min(1, this.steaming) }); // prettier-ignore
  }
}
// A stone has come to rest in the rings. The street lights up, people look out, and the curlers come by with a wave
function reached(stone) {
  cheer = 5;
  glad = true;
  puff(stone.x, 10, stone.z + 6, 14, 60);
  for (const house of [works, room]) if (!house.open) house.peek = 1.6;
  if (!fire('curlers')) fire('star');
}

/* ---------- Visitors ---------- */
// Tweed, wool and long socks, as in the photos of the 1930s
const TWEED = { coat: '#6d5a48', coatD: '#54453a', mitten: '#3c3230', scarf: '#8a3a34', trouser: '#4a4442', hat: '#3f3a3c' },
  LOOKS = [
    TWEED,
    { ...TWEED, coat: '#4c566a', coatD: '#3a4252', scarf: '#c2b28c', hat: '#5a4a3c' },
    { ...TWEED, coat: '#5b6b52', coatD: '#46533f', scarf: '#d0a448', hat: '#7a3a36', long: 1 }
  ],
  empty = () => {};
// A round knitted bonnet with a pompom, which its owner lifts when `up`
function bonnet(s, color, up) {
  s.through([1, 0, 0, 1, 68 + up * 4, 29 - up * 13], () => {
    s.fill(path('M-19 2Q-20 -11 0 -12Q20 -11 19 2Q0 7 -19 2Z'), color, 7, 0, 0.5);
    s.line(path('M-14 3Q0 8 14 3'), 4, '#d9cfb6', 8, 0, 0.2);
    s.fill(oval(0, -13, 5), '#b8342a', 8, 0, 0.5);
  });
}
// Two curlers on their way home, with corn brooms on their shoulders
function curlers() {
  const s = live('curlers', 240, 170),
    hands = handsUp();
  const paint = t => {
    const step = hands.up > 0.3 ? 0 : t;
    [[0, LOOKS[0], '#3d5a86'], [82, LOOKS[2], '#3f6b4c']].forEach(([x, look, color], i) =>
      s.through([1, 0, 0, 1, x, 24], () => {
        s.line(path('M88 86L38 34'), 3.6, '#a98d63', 0, 0, 0.2);
        s.fill(path('M42 39Q30 22 14 16Q8 26 12 36Q26 42 37 44Z'), '#c0a05c', 0, 0, 0.3);
        person(s, step && step + i * 0.35, { ...look, hair: '#4a372c', oneArm: hands.up > 0.2 }, empty);
        if (i) lantern(s, 50, 116, 0.5, 6); // in the hand they do not need
        bonnet(s, color, hands.up);
        if (hands.up > 0.2) {
          s.line(path(`M72 64Q95 ${66 - hands.up * 14} ${92 - hands.up * 4} ${60 - hands.up * 34}`), 8, look.coatD, 9, 0, 0.3);
          s.fill(oval(92 - hands.up * 4, 58 - hands.up * 34, 5), look.mitten, 10);
        }
      })
    );
  };
  const trip = pausing(crossing({ sheet: s, paint, z: -150, k: 0.8, speed: 48, hitW: 84, hitH: 130, lamp: [132, 42], tracks: [], steps: [[-50, 4], [32, 4]], tone: 0.5 }), hands), // prettier-ignore
    [me] = trip.things();
  return {
    ...trip,
    step(t, dt) {
      const { x, w } = world.view;
      // once they are well in sight, or nobody would see it
      if (glad && me.x > x + 110 && me.x < x + w - 110) {
        glad = false;
        hands.raise();
      }
      const on = trip.step(t, dt);
      if (!on) glad = false; // they left before anyone could see a wave, and the next pair knows nothing about it
      return on;
    }
  };
}
// The lamplighter, with a ladder and a can. At the lamp the ladder goes up against its bar, and the light grows
function lamplighter() {
  const s = live('ladder', 260, 250);
  let there = 0;
  const ladder = (a, b, c, d) => {
      const [x, y] = [c - a, d - b],
        long = Math.hypot(x, y),
        [u, v] = [(-y / long) * 6, (x / long) * 6];
      for (const q of [-1, 1]) s.line(path(`M${a + u * q} ${b + v * q}L${c + u * q} ${d + v * q}`), 3.6, '#a98d63', 8 + q, 0, 0.2);
      for (let i = 1; i < 10; i++) s.line(path(`M${a + (x * i) / 10 - u} ${b + (y * i) / 10 - v}L${a + (x * i) / 10 + u} ${b + (y * i) / 10 + v}`), 2.6, '#a98d63', 8); // prettier-ignore
    },
    paint = t => {
      const up = ease(clamp(Math.min(there, 5.4 - there) * 1.6, 0, 1));
      if (up) ladder(mix(60, 118, up), mix(170, 246, up), mix(236, 146, up), mix(150, 72, up));
      s.through([1, 0, 0, 1, 34, 106], () => person(s, there ? 0 : t, LOOKS[1], (x, y) => {
        s.fill(path(`M${x - 9} ${y - 22}h16l4 22h-24z`), '#8a939c', 7, 0, 0.2);
        s.ink(path(`M${x - 6} ${y - 22}q6 -12 12 0`), 2, '#5a626c');
      }));
      if (!up) ladder(60, 170, 236, 150);
    };
  return crossing({ sheet: s, paint, z: lamp.z - 14, k: lamp.k * 0.86, speed: 46, hitW: 70, hitH: 140, tracks: [], steps: [[-30, 4]], tone: 0.5, stop: { at: dir => lamp.x - dir * 16 * lamp.k, busy: n => { // prettier-ignore
    if (n > 2) Object.assign(lamp, { out: 0, boost: 2 });
    there = n < 5.4 ? n : 0;
    return n < 5.4;
  } } });
}
// A child in a wooden box, pushed over the ice
function boxed() {
  const s = live('boxed', 250, 160),
    hands = handsUp(),
    paint = t => {
      const step = hands.up > 0.3 ? 0 : t * 1.25;
      s.through([1, 0, 0, 1, 22, 14], () => person(s, step, LOOKS[1], empty));
      s.fill(oval(176, 92, 11, 12), '#d9a17c', 3, 0.2, 0, '#3a2012');
      s.wash(oval(182, 90, 1.6), '#20150f');
      s.fill(path('M162 88Q164 70 180 72Q192 76 189 86Q176 82 162 88Z'), '#3f6b4c', 5, 0, 0.4);
      s.fill(oval(175, 70, 5), '#d9cfb6', 5, 0, 0.4);
      s.fill(path('M156 134Q156 104 176 102Q198 104 198 134Z'), '#8a3a34', 2, 0, 0.2);
      for (const d of [0, 1]) s.line(path(`M${186 + d * 6} 112L${206 + d * 4} ${108 - hands.up * 40 - d * 8}`), 7, '#74302c', 4, 0, 0.2);
      s.line(path('M150 130L124 92M114 92H130'), 4, '#8f7350', 8, 0, 0.2);
      block(s, 142, 122, 66, 28, 16, '#8f7350', 6);
      s.ink(path('M142 136H208'), 1.4, 'rgba(40,26,12,.5)');
      s.line(path('M136 153H214'), 4, '#5a4632', 9, 0, 0.3);
      lantern(s, 212, 128, 0.42, 12);
    };
  return pausing(crossing({ sheet: s, paint, z: 40, k: 0.95, speed: 62, hitW: 92, hitH: 130, lamp: [212, 36], reach: 220, tracks: [6, -6], every: 10, steps: [[-54, 4]], tone: 0.55 }), hands); // prettier-ignore
}
// A small round car goes by behind the houses, slowly, with two weak yellow lamps
function car() {
  const s = live('car', 300, 130),
    paint = t => {
      // its body rocks a little over the wheels
      s.through([1, 0, 0, 1, 0, Math.sin(t * 9) * 0.8], () => {
        s.fill(path('M176 98V58L250 62Q258 64 258 98Z'), '#3a4150', 0, 0, 0.3);
        s.fill(path('M44 98Q40 60 54 26H172L186 58V98Z'), '#434b5c', 1, 0, 0.2);
        s.fill(path('M60 58L68 34H100V58ZM108 34H134V58H108ZM142 34H166L176 58H142Z'), '#4c3a24', 2, 0, 0, '#6a4420');
        s.ink(path('M104 30V96M138 30V96M46 66H256'), 1.6, 'rgba(12,14,24,.6)');
        s.fill(path('M44 28Q50 13 70 14H160Q174 14 180 27Q110 20 44 28Z'), SNOW, 4, 0, 0.8);
        s.line(path('M88 100H206'), 5, '#23262f', 2, 0, 0.3);
        for (const x of [70, 226]) s.fill(path(`M${x - 34} 98Q${x - 30} 66 ${x} 66T${x + 34} 98Z`), '#2c3240', 3, 0, 0.4);
        s.fill(oval(262, 74, 8, 9), '#e8cf8a', 6, 0.4, 0, '#ffd27a');
      });
      for (const x of [70, 226]) {
        s.fill(oval(x, 104, 20), '#17181f', 4, 0, 0.1);
        s.fill(oval(x, 104, 9), '#7d8794', 5, 0, 0.2);
        for (let i = 0; i < 4; i++) s.ink(path(`M${x} 104l${Math.cos(t * 5 + i * 1.571) * 18} ${Math.sin(t * 5 + i * 1.571) * 18}`), 1.6, 'rgba(150,160,176,.5)'); // prettier-ignore
      }
    };
  return crossing({ sheet: s, paint, z: -590, k: 0.5, speed: 46, hitW: 120, hitH: 100, lamp: [286, 60], glow: [1.5, 1, 0.36], reach: 210, tracks: [7, -7], tone: 0.7 }); // prettier-ignore
}
// The hotel goes to bed, and then somebody thinks of one more thing
const bedtime = () => {
  if (hotel.dark > 0) return null;
  hotel.dark = 8;
  return { step: t => ((wing.dark = t > 1.6 && t < 1.9 ? 8 : wing.dark), t < 2) };
};
const LITTLE = { body: '#9a8468', face: '#a8947a', ring: '#e2d8c4', eye: '#e8c23c', pupil: '#17110d', wing: ['#7c6850', '#8c775e'], tone: 0.7 };

/* ---------- The sticker ---------- */
// The words on it, as an outline of their letters
// prettier-ignore
const NAME = 'M292.9 820.7l.2 5.1q0 1.3-.7 2-.7 .8-1.7 .8-1 0-1.7-.7-.7-.7-.7-1.4 0-.8 .2-1.5 .1-.7 .2-1.6 .3-1.4 .3-7.3v-63.2l55.2 43.8v-30.3q0-3.5-.2-4.9-.3-2.4-.3-3.4 0-2.5 2.2-2.5 .8 0 1.6 .6 .8 .6 .8 1.8v1.8l-.2 7.3v63.7l-55.2-43.3zM385 819q-9.3 0-12.7-.2l-1.5 3.5q-.6 1.5-1.2 3.1-1.2 3.2-3.2 3.2-1 0-1.6-.7-.6-.6-.6-1.2 0-1.1 .9-2.5 1.6-2.1 3-5.6-4.3-.4-4.3-2.5 0-2.2 2.5-2.2 1.5 0 3.5 .5l25.4-61.5 34.7 75.1h-26.5l-4.2-9zM373.9 814.8q4.9 .5 8.8 .5h14.8l-12.7-27.4zM447.1 824.3q-1.8-1-3.1-2.1-1.3-1.1-1.3-2.4 0-2.4 2.1-2.4 1.4 0 3.1 1.5 1.6 1.5 3.7 2.7 2.1 1.1 4.5 1.9 5.1 1.7 9.3 1.7 4.3 0 6.6-.6 2.3-.5 3.9-1.5 3.4-2.1 3.4-5.3 0-3-2.9-6-2.5-2.6-6.9-6.2l-8.7-6.8q-13.1-10.1-15.4-18.4-.8-2.9-.8-6.5 0-3.5 1.6-7 1.6-3.4 4.7-6 6.8-5.7 18.4-5.7 5.9 0 10.7 1.8 4.7 1.7 6.4 3.1 1.7 1.4 1.7 2.5 0 2.3-1.9 2.3-1.1 0-2.4-1.1-1.2-1.1-2.8-1.9-1.5-.9-3.5-1.5-4.3-1.5-8.4-1.5-7.6 0-7.6 5 0 2.1 1.4 3.9 2.4 3.1 9.5 8.8 7.1 5.8 11.4 10.1 4.3 4.3 6.5 7.8 3.6 5.4 3.6 11.3 0 5.8-2.1 9.9-2 4.1-5.7 7.1-7.9 6.2-19.4 6.2-11.6 0-19.6-4.7zM558.1 823.6q2.6 0 2.6 2.1 0 .9-1.2 1.6-1.1 .7-3.8 .7h-43v-71.9q20 0 40 0l4.2-.1q3.8 0 3.8 2.2 0 .9-.7 1.6-.6 .8-1.4 .8-1.3 0-2.8-.3-2.2-.5-6-.5h-11.2v15.5h9.2q0 0 6.3-.3 1.1 0 1.9 .6 .8 .5 .8 1.5 0 2.1-2.9 2.1l-2.2-.1q-1.7-.1-2.8-.1h-10.3v45.3h11.2q3.8 0 5.3-.3 1.9-.4 3-.4zM580.3 756.1q13.7 0 21.8 0 8.1 0 9.8 .1 7.5 .4 10.6 1.7 3.1 1.4 4.9 3.2 4 3.8 4 9.3 0 5.4-3.9 9.6-1.1 1.2-2.6 2.1 8.2 1.6 13.5 7 5.8 5.9 5.8 14.4 0 8.6-5.4 14.9-7.4 8.6-23 9.4-4 .2-7.9 .2h-27.6zM613.6 781.1l2.6 .3h.8q4 0 6.9-2.9 3.2-3.2 3.2-7.7 0-5.6-4.8-8.6-2.5-1.5-4.9-1.8-2.4-.3-3.8-.4-2.8-.2-7.4-.2v64.4h5.6q8.6 0 14.1-2.1 6.5-2.2 10.3-7.2 3.6-4.7 3.6-9.9 0-5.2-1.5-8.7-1.6-3.6-4.5-6.1-5.8-5.1-16.4-5.1l-3.5 .3q-1.6 0-2.3-.7-.8-.6-.8-1.5 0-2.1 2.8-2.1zM675.9 826.3q0-1.3 1.3-3 2.7-3.1 5-7.2l2.6-4.7-30.1-55.3h29.6l14.5 30.7 13-23.1q1.4-2.7 2.4-5.4 1.1-2.7 2.7-2.7 2.1 0 2.1 2.1 0 1.2-.9 2.8l-34.7 61.9q-.6 1-.9 1.7l-.9 1.8q-1.3 2.7-3.5 2.7-2.2 0-2.2-2.3z';
// prettier-ignore
const WHERE = 'M326.3 868v-.1q0 0 0-.2 0-.1 0-.2 0-.4-.1-.9-.1-.5-.4-1.2l-1.6-3.6q-.7 0-2 0-1.2 0-2.6 0-1.1 0-2 0-1 0-1.8 0l-1.5 3.5q-.2 .5-.4 1-.2 .6-.2 1.2 0 .2 0 .3 0 .1 0 .1v.1h-2.6v-.1q.2-.2 .5-.8 .4-.7 .8-1.6l7.6-16.8h1l7.2 16.1q.2 .6 .5 1.1 .3 .5 .5 1 .3 .4 .4 .7 .2 .3 .3 .3v.1zM317.7 860.6q.8 0 1.6 0 .8 0 1.6 0 .7 0 1.5 0 .7 0 1.3 0l-3.8-8.4-3.6 8.4zM342.1 848.8q2.2 0 4.1 .7 1.9 .7 3.2 2 1.4 1.3 2.1 3.1 .8 1.9 .8 4.1 0 1.2-.3 2.4-.3 1.2-.8 2.3-.6 1.1-1.4 2-.8 .9-1.9 1.6-1 .7-2.3 1-1.3 .4-2.7 .4-2.2 0-4.1-.7-1.8-.7-3.2-2-1.4-1.3-2.1-3.1-.8-1.8-.8-4 0-1.3 .3-2.5 .3-1.2 .8-2.3 .6-1.1 1.4-2 .8-.9 1.9-1.6 1-.7 2.3-1 1.3-.4 2.7-.4zM342.9 867.2q1.4 0 2.7-.5 1.2-.5 2.1-1.5 .8-1 1.3-2.5 .5-1.4 .5-3.3 0-2-.5-3.7-.4-1.8-1.4-3-.9-1.3-2.3-2-1.3-.7-3.2-.7-1.4 0-2.6 .5-1.3 .5-2.1 1.5-.9 1-1.4 2.4-.5 1.5-.5 3.3 0 2 .5 3.8 .4 1.7 1.4 3 .9 1.3 2.3 2 1.4 .7 3.2 .7zM362.2 850.3q-1.5 0-2.8 .1-1.2 .1-2.1 .3-1.1 .2-1.9 .4l.4-2.1q.1 0 .4 0 .4 0 .8 0 .3 .1 .8 .1 .4 0 .8 0 .4 0 .7 0 .3 0 .4 0h7.5q.1 0 .4 0 .3 0 .7 0 .4 0 .8 0 .5 0 .9-.1 .3 0 .7 0 .3 0 .4 0l.4 2.1q-.8-.2-1.9-.4-.9-.2-2.1-.3-1.3-.1-2.9-.1v12.5q0 1.2 .1 2 0 .8 .1 1.4 0 .7 .1 1.1 .1 .4 .1 .6v.1h-3.1v-.1q.1-.2 .1-.6 .1-.4 .1-1.1 .1-.6 .1-1.4 0-.8 0-2zM375.4 849.1q1.6 0 3.3 0 1.6 0 3-.1 1.3 0 2.3 0 .9-.1 1.3-.1l-.7 1.7q-.4-.1-1-.2-.5-.1-1.2-.1-.7-.1-1.6-.1-.4 0-.8 0-.4 0-.9 .1-.4 0-.9 0v7.2q1.3 0 2.4-.1 1.1 0 1.9-.1 .9-.1 1.6-.2l-.4 1.9q-.9-.1-1.9-.2-.8-.1-1.8-.2-.9 0-1.8 0v8.2q1.5 0 2.8-.1 1.3-.1 2.3-.3 1.2-.2 2.1-.4l-.4 2.1q-.1 0-.5 0-.3 0-.7 0-.4-.1-.8-.1-.4 0-.8 0-.4 0-.7 0-.3 0-.4 0h-5.7v-.1q.1-.2 .2-.6 0-.4 .1-1.1 0-.6 .1-1.4 0-.8 0-2v-8.5q0-1.2 0-2-.1-.8-.1-1.4-.1-.7-.1-1.1-.1-.4-.2-.7v0zM403.7 868v-.1q0 0 .1-.2 0-.1 0-.2 0-.4-.1-.9-.2-.5-.5-1.2l-1.6-3.6q-.7 0-1.9 0-1.3 0-2.7 0-1 0-2 0-1 0-1.7 0l-1.6 3.5q-.2 .5-.4 1-.2 .6-.2 1.2 0 .2 0 .3 .1 .1 .1 .1v.1h-2.7v-.1q.2-.2 .6-.8 .3-.7 .8-1.6l7.5-16.8h1.1l7.1 16.1q.3 .6 .5 1.1 .3 .5 .6 1 .2 .4 .4 .7 .2 .3 .2 .3v.1zM395.2 860.6q.7 0 1.5 0 .8 0 1.6 0 .8 0 1.5 0 .7 0 1.3 0l-3.7-8.4-3.7 8.4zM413.7 862.8q0 1.2 .1 2 0 .8 0 1.4 .1 .7 .2 1.1 0 .4 .1 .6v.1h-3.2v-.1q.1-.2 .2-.6 .1-.4 .1-1.1 .1-.6 .1-1.4 0-.8 0-2v-8.5q0-1.2 0-2 0-.8-.1-1.4 0-.6-.1-1.1-.1-.4-.2-.7v0l.6 0q.3 .1 .6 .1 .3 0 .6 0 .5 0 1.4-.1 .9-.2 2.2-.2 1.3 0 2.4 .4 1 .3 1.8 1 .8 .6 1.3 1.6 .4 1 .4 2.2 0 .9-.2 1.7-.3 .8-.7 1.5-.5 .7-1.1 1.2-.6 .5-1.4 .8l4.7 6.5q.3 .5 .6 .9 .3 .3 .6 .6 .2 .2 .5 .4 .2 .2 .5 .2v.1h-3.8q0-.3-.3-.7-.2-.4-.5-.8l-4.6-6.6q-.3 .1-.6 .1-.3 0-.7 0-.3 0-.7 0-.4-.1-.8-.1zM413.7 858.9q.4 0 .8 .1 .3 0 .7 0 1 0 1.8-.3 .8-.3 1.4-.9 .5-.6 .9-1.5 .3-.9 .3-2.1 0-1-.3-1.8-.2-.8-.6-1.4-.5-.5-1.1-.9-.7-.3-1.6-.3-.9 0-1.5 .1-.5 .1-.8 .2zM437.5 848.8q2.2 0 4.1 .7 1.9 .7 3.2 2 1.4 1.3 2.1 3.1 .8 1.9 .8 4.1 0 1.2-.3 2.4-.3 1.2-.8 2.3-.6 1.1-1.4 2-.8 .9-1.9 1.6-1 .7-2.3 1-1.3 .4-2.7 .4-2.2 0-4.1-.7-1.9-.7-3.2-2-1.4-1.3-2.1-3.1-.8-1.8-.8-4 0-1.3 .3-2.5 .3-1.2 .8-2.3 .6-1.1 1.4-2 .8-.9 1.9-1.6 1-.7 2.3-1 1.3-.4 2.7-.4zM438.3 867.2q1.4 0 2.7-.5 1.2-.5 2-1.5 .9-1 1.4-2.5 .5-1.4 .5-3.3 0-2-.5-3.7-.4-1.8-1.4-3-.9-1.3-2.3-2-1.3-.7-3.2-.7-1.4 0-2.7 .5-1.2 .5-2 1.5-.9 1-1.4 2.4-.5 1.5-.5 3.3 0 2 .5 3.8 .4 1.7 1.4 3 .9 1.3 2.3 2 1.3 .7 3.2 .7zM465.7 868v-.1q.1 0 .1-.2 0-.1 0-.2 0-.4-.1-.9-.1-.5-.4-1.2l-1.6-3.6q-.8 0-2 0-1.2 0-2.7 0-1 0-2 0-.9 0-1.7 0l-1.5 3.5q-.2 .5-.4 1-.3 .6-.3 1.2 0 .2 .1 .3 0 .1 0 .1v.1h-2.7v-.1q.3-.2 .6-.8 .4-.7 .8-1.6l7.5-16.8h1.1l7.2 16.1q.2 .6 .5 1.1 .2 .5 .5 1 .2 .4 .4 .7 .2 .3 .3 .3v.1zM457.2 860.6q.8 0 1.6 0 .8 0 1.5 0 .8 0 1.5 0 .7 0 1.3 0l-3.7-8.4-3.6 8.4zM483.8 849.1l13.6 14.4v-9.2q0-1.2 0-2-.1-.8-.1-1.4-.1-.7-.1-1.1-.1-.4-.2-.7v0h2.4v0q-.1 .3-.2 .7-.1 .4-.1 1.1-.1 .6-.1 1.4 0 .8 0 2v14h-.5l-13.6-14.5v9q0 1.2 .1 2 0 .8 .1 1.4 0 .7 .1 1.1 0 .4 .1 .6v.1h-2.3v-.1q0-.2 .1-.6 .1-.4 .1-1.1 .1-.6 .1-1.4 .1-.8 .1-2v-8.5q0-1.2-.1-2 0-.8-.1-1.4 0-.7-.1-1.1-.1-.4-.1-.7v0zM505 849.1q1.7 0 3.3 0 1.6 0 3-.1 1.3 0 2.3 0 1-.1 1.3-.1l-.6 1.7q-.5-.1-1.1-.2-.5-.1-1.2-.1-.7-.1-1.6-.1-.3 0-.8 0-.4 0-.8 .1-.5 0-1 0v7.2q1.4 0 2.5-.1 1 0 1.8-.1 .9-.1 1.6-.2l-.4 1.9q-.9-.1-1.9-.2-.8-.1-1.8-.2-.9 0-1.8 0v8.2q1.6 0 2.9-.1 1.3-.1 2.2-.3 1.2-.2 2.1-.4l-.4 2.1q-.1 0-.4 0-.4 0-.7 0-.4-.1-.9-.1-.4 0-.8 0-.4 0-.7 0-.3 0-.4 0h-5.7v-.1q.1-.2 .2-.6 0-.4 .1-1.1 .1-.6 .1-1.4 0-.8 0-2v-8.5q0-1.2 0-2 0-.8-.1-1.4-.1-.7-.1-1.1-.1-.4-.2-.7v0zM532.6 851.6l5.3 12.8 5.1-12.6q.3-.8 .4-1.3 .2-.5 .2-.9 0-.1 0-.3 0-.1-.1-.2v0h2.6v0q-.2 .3-.5 1-.3 .6-.7 1.5l-7.1 16.8h-1l-5.1-12.4-4.7 12.4h-1l-6.4-16.1q-.3-.6-.5-1.1-.3-.5-.5-1-.2-.4-.4-.7-.2-.3-.2-.4v0h3.6v0q0 .2 0 .3 0 .1 0 .2 0 .4 .1 .9 .1 .5 .4 1.2l4.9 12.5 4.8-12.6zM561.8 866.8h5.6q1.5 0 2.9-.1 1.3-.1 2.2-.3 1.2-.2 2.1-.4l-.6 2.1q-.2 0-.5 0-.3 0-.7 0-.4-.1-.8-.1-.5 0-.8 0-.4 0-.7 0-.3 0-.4 0h-11.9v-.3l12.8-17.4h-5q-1.5 0-2.8 .1-1.3 .1-2.3 .3-1.2 .2-2.1 .4l.9-2.1q.2 0 .5 0 .3 0 .7 0 .4 .1 .8 .1 .5 0 .8 0 .4 0 .7 0 .3 0 .4 0h11v.4zM579.1 849.1q1.6 0 3.2 0 1.7 0 3-.1 1.4 0 2.4 0 .9-.1 1.3-.1l-.7 1.7q-.4-.1-1-.2-.5-.1-1.2-.1-.7-.1-1.7-.1-.3 0-.7 0-.5 0-.9 .1-.5 0-.9 0v7.2q1.3 0 2.4-.1 1.1 0 1.9-.1 .9-.1 1.5-.2l-.4 1.9q-.9-.1-1.8-.2-.8-.1-1.8-.2-1 0-1.8 0v8.2q1.5 0 2.8-.1 1.3-.1 2.3-.3 1.1-.2 2.1-.4l-.4 2.1q-.2 0-.5 0-.3 0-.7 0-.4-.1-.8-.1-.4 0-.8 0-.4 0-.7 0-.3 0-.4 0h-5.7v-.1q0-.2 .1-.6 .1-.4 .1-1.1 .1-.6 .1-1.4 .1-.8 .1-2v-8.5q0-1.2-.1-2 0-.8-.1-1.4 0-.7-.1-1.1-.1-.4-.1-.7v0zM607.4 868v-.1q0 0 0-.2 0-.1 0-.2 0-.4-.1-.9-.1-.5-.4-1.2l-1.6-3.6q-.7 0-2 0-1.2 0-2.6 0-1.1 0-2 0-1 0-1.8 0l-1.5 3.5q-.2 .5-.4 1-.2 .6-.2 1.2 0 .2 0 .3 0 .1 0 .1v.1h-2.6v-.1q.2-.2 .6-.8 .3-.7 .7-1.6l7.6-16.8h1l7.2 16.1q.2 .6 .5 1.1 .3 .5 .5 1 .3 .4 .4 .7 .2 .3 .3 .3v.1zM598.8 860.6q.8 0 1.6 0 .8 0 1.6 0 .8 0 1.5 0 .7 0 1.3 0l-3.7-8.4-3.7 8.4zM617.4 866.8q1.6 0 2.9-.1 1.3-.1 2.2-.3 1.2-.2 2.1-.4l-.4 2.1q-.1 0-.4 0-.4 0-.7 0-.4-.1-.9-.1-.4 0-.8 0-.4 0-.7 0-.3 0-.4 0h-5.7v-.1q.1-.2 .2-.6 0-.4 .1-1.1 0-.6 .1-1.4 0-.8 0-2v-8.5q0-1.2 0-2-.1-.8-.1-1.4-.1-.7-.1-1.1-.1-.4-.2-.7v0h3.2v0q-.1 .3-.2 .7 0 .4-.1 1.1 0 .6-.1 1.4 0 .8 0 2zM642.1 868v-.1q0 0 .1-.2 0-.1 0-.2 0-.4-.1-.9-.2-.5-.5-1.2l-1.6-3.6q-.7 0-1.9 0-1.3 0-2.7 0-1 0-2 0-1 0-1.7 0l-1.6 3.5q-.2 .5-.4 1-.2 .6-.2 1.2 0 .2 0 .3 .1 .1 .1 .1v.1h-2.7v-.1q.2-.2 .6-.8 .3-.7 .8-1.6l7.5-16.8h1.1l7.1 16.1q.3 .6 .5 1.1 .3 .5 .6 1 .2 .4 .4 .7 .2 .3 .2 .3v.1zM633.6 860.6q.7 0 1.5 0 .8 0 1.6 0 .8 0 1.5 0 .7 0 1.3 0l-3.7-8.4-3.7 8.4zM650.1 849.1l13.6 14.4v-9.2q0-1.2-.1-2 0-.8 0-1.4-.1-.7-.2-1.1 0-.4-.1-.7v0h2.3v0q0 .3-.1 .7-.1 .4-.1 1.1-.1 .6-.1 1.4 0 .8 0 2v14h-.5l-13.6-14.5v9q0 1.2 0 2 .1 .8 .1 1.4 .1 .7 .1 1.1 .1 .4 .2 .6v.1h-2.4v-.1q.1-.2 .2-.6 .1-.4 .1-1.1 .1-.6 .1-1.4 0-.8 0-2v-8.5q0-1.2 0-2 0-.8-.1-1.4 0-.7-.1-1.1-.1-.4-.2-.7v0zM674.2 850.2q0 1.5-.1 2.9 0 .6 0 1.2 0 .6 0 1.2 0 .6 0 1.2 0 .5 0 .9 0 .9 0 2.2 0 1.2 0 2.5 0 1.4 .1 2.6 0 1.2 .1 2 .2 0 .5 .1 .3 0 .6 0 .4 0 .7 0 .3 .1 .5 .1 1 0 1.9-.2 1-.1 1.9-.4 .9-.4 1.7-1 .8-.6 1.4-1.5 .6-1 1-2.3 .3-1.4 .3-3.2 0-2-.5-3.6-.5-1.5-1.4-2.6-1-1.1-2.4-1.7-1.3-.5-3.2-.5-.3 0-.8 0-.4 0-.8 0-.5 0-.9 .1-.4 0-.6 0zM671.3 849q.3 .1 .6 .1 .2 0 .4 0 .3 0 .4 0 .3 0 .8 0 .6-.1 1.4-.1 .7 0 1.5 0 .9-.1 1.6-.1 1.9 0 3.6 .5 1.7 .5 3 1.6 1.3 1 2.1 2.8 .8 1.8 .8 4.3 0 1.8-.4 3.3-.4 1.5-1.2 2.6-.7 1.1-1.7 1.9-1 .8-2.2 1.3-1.2 .5-2.6 .8-1.4 .2-2.9 .2-.5 0-1.3 0-.7-.1-1.5-.1-.7 0-1.4-.1-.6 0-1 0v-.1q.1-.2 .1-.6 .1-.4 .2-1.1 0-.6 .1-1.4 0-.8 0-2v-8.5q0-1.2 0-2-.1-.9-.1-1.5-.1-.6-.2-1 0-.4-.1-.7z';
const sticker = () => {
  const N = '#141c3c',
    S = '#eef2fb',
    B = '#d8a748',
    R = dice(19),
    star = i => {
      // thickest along the Milky Way
      const t = R(),
        off = i % 3 ? R(-46, 46) : R(-300, 300);
      return `<circle cx="${(300 + t * 560 + off * 0.6).toFixed()}" cy="${(110 + t * 330 - off).toFixed()}" r="${R(1.4, 4.2).toFixed(1)}"/>`;
    },
    stars = Array.from({ length: 150 }, (_, i) => star(i)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<clipPath id="stk"><circle cx="500" cy="500" r="430"/></clipPath><linearGradient id="sts" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#5566b0" stop-opacity="0"/><stop offset=".5" stop-color="#8fa0e0" stop-opacity=".5"/><stop offset="1" stop-color="#5566b0" stop-opacity=".1"/></linearGradient>
<circle cx="500" cy="500" r="462" fill="#fff"/><circle cx="500" cy="500" r="430" fill="${N}"/>
<g clip-path="url(#stk)"><path d="M240 40L420 60Q640 240 920 420V560Q560 330 240 40Z" fill="url(#sts)"/><g fill="${S}">${stars}</g>
<path d="M50 500Q190 430 330 446T600 420T950 470V640H50Z" fill="#b9c6ea"/><path d="M50 540Q240 490 430 512T760 486T950 520V700H50Z" fill="#7485ba"/>
<path d="M50 590H950V960H50Z" fill="${S}"/><path d="M400 590H600L820 960H180Z" fill="#2a3c66"/><path d="M440 590L330 960M560 590L670 960" stroke="#5570a8" stroke-width="5"/><ellipse cx="500" cy="622" rx="92" ry="15" fill="none" stroke="#a9bce6" stroke-width="5"/>
<path d="M50 736H950V960H50Z" fill="${N}"/><path d="M50 736H950" stroke="${B}" stroke-width="7"/></g>
<g transform="translate(0 -26)"><ellipse cx="500" cy="728" rx="214" ry="22" fill="#0c1330" opacity=".55"/><path d="M296 632Q296 556 366 548H634Q704 556 704 632Q704 716 626 726H374Q296 716 296 632Z" fill="#8b91a4"/><ellipse cx="500" cy="560" rx="150" ry="24" fill="#b4bacb"/><path d="M296 618Q500 664 704 618V654Q500 700 296 654Z" fill="#5d6274"/>
<path d="M500 562V496Q500 458 538 456" fill="none" stroke="${B}" stroke-width="22" stroke-linecap="round"/><path d="M534 456H640" stroke="#6b3a2c" stroke-width="32" stroke-linecap="round"/></g>
<circle cx="500" cy="500" r="430" fill="none" stroke="${B}" stroke-width="7"/><path d="${NAME}" fill="${B}"/><path d="${WHERE}" fill="${S}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'naseby',
  name: 'Naseby, New Zealand',
  picture:
    'A short street of old shops in deep snow under the Milky Way, with a small clock over one of them, a red tin reading room across from it, and a lane of dark ice between them for curling.',
  about: {
    text: 'This is Naseby, in Central Otago, on a night in early July in the 1930s. The dam where people curled has been brought down the hill to the street, and the red and green are today’s. We have not found the old colors. To see more of the town:',
    links: [['Heritage New Zealand on Naseby', 'https://www.heritage.org.nz/list-details/7365/Naseby%20Historic%20Area']]
  },
  sticker,
  stickerSays:
    'A sticker from Naseby: a gray curling stone with a brass handle on dark ice, with snowy hills and the Milky Way behind it. It says Naseby, Aotearoa New Zealand.',
  notices,
  board: { frame: '#3f5a49', wood: '#5d4a38', pin: '#b8342a' },
  focus: 1120,
  parts,
  build,
  ground,
  sweep(x, z) {
    const ice = rink.sweep(x, z);
    if (ice) did('sweep');
    return ice;
  },
  get things() {
    return things;
  },
  get lamps() {
    return lamps;
  },
  layout(v) {
    const n = v.w < 1000,
      at = (t, x, z, k = 1) => Object.assign(t, { x: v.x + v.w * x, z, k: k * scaleAt(z) });
    works.x = n ? 800 : 772;
    watch.x = n ? 698 : 640;
    hotel.x = n ? 736 : 240;
    wing.x = hotel.x + 412 * hotel.k;
    room.x = n ? 1440 : 1500;
    at(lamp, 0, -172, 0.9); // clear of the way between the shops and the curlers' room
    lamp.x = 1004;
    at(mail, n ? 0.27 : 0.3, n ? 30 : 10, n ? 0.8 : 0.9);
    mail.x = Math.min(mail.x, n ? 722 : 735); // clear of the door behind it, and of the notice board
    at(board.legs, n ? 0.175 : 0.12, n ? 190 : 20, n ? 0.76 : 0.95);
    board.hang();
    at(sign, n ? 0.85 : 0.9, n ? 190 : 90, n ? 0.76 : 1);
    signLamp.z = sign.z + 16;
    at(bench, n ? 0.655 : 0.66, n ? -110 : 60, n ? 0.72 : 0.9);
    at(light, 0, 350, 0.9);
    light.x = rink.x + 134;
    bench.x = Math.max(bench.x, rink.x + (n ? 140 : 226)); // clear of the ice
    wall.x = n ? 300 : 1690; // there is no room for it on a narrow screen
    larches[0].x = n ? 1500 : 1610;
    larches[1].x = n ? 300 : 1840;
  },
  backdrop() {
    const v = world.view,
      tall = v.y < -200;
    draw(sky, tall ? 480 : v.x + v.w - 1290, tall ? -640 : -300, { px: 0, py: 0, sz: -4000, z: -4000, fog: 0, em: 1.4, al: 0.9 });
    drawStar();
    draw(far, 960, 160, { py: 0, sz: -4000, z: -4000, fog: 0.12, em: 1 });
  },
  lights(add, t, fl) {
    for (const house of [watch, works, room]) house.lights(add, t, fl);
    // far off, one light does for all the windows of the hotel
    for (const house of [hotel, wing]) add(house.wx(house.w / 2), 60 * house.k, house.z + 20, 210, [1.5, 0.76, 0.28].map(c => c * house.lit)); // prettier-ignore
    const more = 1 + 0.5 * clamp(Math.max(cheer, lamp.boost || 0), 0, 1);
    lamp.lights((x, y, z, r, c, ...rest) => add(x, y, z, r, c.map(q => q * more), ...rest), fl);
    light.lights(add, fl);
  },
  mood(m, t, dt) {
    for (const thing of [...houses, lamp, light, ...stones]) thing.tick(dt);
    rink.tick();
    cheer = Math.max(0, cheer - dt);
    bench.steaming = Math.max(0, (bench.steaming || 0) - dt);
    lamp.boost = Math.max(0, (lamp.boost || 0) - dt);
    m.aurora = 0;
    m.amb = [0.03, 0.04, 0.078];
    m.moon = [0.075, 0.1, 0.155];
    m.fog = [0.02, 0.03, 0.06];
    m.s0 = [0.002, 0.005, 0.02];
    m.s1 = [0.018, 0.032, 0.076];
  },
  sky: (x, y) => (y < 440 ? 'star' : ''),
  events: {
    // nobody goes from the wing to the hotel, since it is one building
    walk: { odds: 5, start: from => visit([...(from === wing ? [] : [hotel]), watch, works, room], LOOKS, from) },
    curlers: { odds: 2.6, start: curlers },
    lamplighter: { odds: 2.6, start: lamplighter },
    boxed: { odds: 2.6, start: boxed },
    car: { odds: 2, start: car },
    cat: { odds: 2, start: () => cat(-60, [0.2, 0.4]) },
    owl: { odds: 1.6, start: () => owl(works, [works.wx(39), 148 * works.k], LITTLE) },
    bedtime: { odds: 1.6, start: bedtime },
    star: { odds: 1.6, start: at => shootingStar({ low: 150, ...at }) },
    shed: { odds: 1.6, start: () => slideOff(houses) }
  }
};
