// The edge of Lonquimay, in the mountains of Araucanía, on a night in early July in the 1950s. Everything special to this place
// lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, calm, clamp, ease, groundY, mix, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { fire } from '../engine/surprises.js';
import { world } from '../engine/world.js';
import { Araucaria, araucaria, farAraucaria } from '../kit/araucaria.js';
import { Flame } from '../kit/flame.js';
import { fox } from '../kit/fox.js';
import { blot } from '../kit/glow.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { peaks, ridge } from '../kit/hills.js';
import { HippedHouse, levelBoards } from '../kit/hipped.js';
import { drawn, horse, sitter } from '../kit/horse.js';
import { House, slideOff } from '../kit/house.js';
import { hungLantern, lantern } from '../kit/lantern.js';
import { owl } from '../kit/owl.js';
import { crossing, handsUp, live, pausing, person, visit } from '../kit/people.js';
import { boardLegs, mapBoard, mapFeet, mapLamp, noticeBoard, standBoard, standMap } from '../kit/props.js';
import { brow, standBrow } from '../kit/shore.js';
import { drawStar, milkyWay, shootingStar } from '../kit/sky.js';
import { block, cap } from '../kit/solid.js';
import { dice } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { poplars } from '../kit/trees.js';
import notices from './lonquimay-notices.js';

let far, sky, cross, feet, paths, blue, barn, orange, wing, pewen, young, light, bench, wood, mail, board, sign, signLamp, fences, row;
let things = [],
  lamps = [],
  houses = [];
const parts = {};

/* ---------- The lie of the snow ---------- */
const ground = (x, z) => open(paths, x, z) * 0.85 + drifts(houses, x, z) * 0.7 + mounds(feet, x, z) * 0.8;

/* ---------- Far away ---------- */
// White mountains, then dark wooded hills with a line of old monkey puzzle trees along the top
function horizon() {
  const R = dice(61),
    s = (far = new Sheet(2080, 380, { ss: 1.1 }));
  peaks(s, [[-20, 190], [150, 120], [330, 168], [520, 84], [700, 150], [860, 96], [1060, 160], [1250, 70], [1430, 140], [1600, 92], [1800, 158], [2100, 120]], R); // prettier-ignore
  const back = ridge(s, 236, [[260, 214], [560, 240], [840, 198], [1120, 232], [1420, 190], [1700, 226], [2090, 204]], '#8391ba', 0, R);
  for (const [from, to, n] of [[190, 420, 12], [700, 1000, 17], [1290, 1580, 18], [1840, 2060, 10]])
    for (let i = 0; i < n; i++) {
      const x = R(from, to);
      s.fill(farAraucaria(x, back(x) + 6, R(26, 46), R), '#2b3760', -990, 0, 0.1);
    }
  const near = ridge(s, 306, [[240, 288], [560, 304], [900, 280], [1300, 300], [1700, 272], [2090, 294]], '#6c7aa6', 0, R);
  // bare woods in the hollows, soft as smoke
  for (let i = 0; i < 520; i++) {
    const x = R(2080),
      y = near(x) + R(2, 40) * R(0.2, 1);
    s.wash(oval(x, y, R(7, 20), R(4, 10)), `rgba(${R() < 0.5 ? '34,44,84' : '176,188,224'},${R(0.08, 0.26)})`);
  }
  parts.brow = brow(R);
  // the Milky Way comes down on the right. The two small clouds beside it are galaxies of their own
  sky = milkyWay(1100, 900, [[330, -60], [430, 160], [590, 400], [790, 640], [960, 900]], 210, R);
  cross = new Sheet(760, 560, { ss: 1 });
  const cloud = (x, y, w, h, n) => {
    for (const layer of [cross.a, cross.e]) {
      layer.save();
      layer.translate(x, y);
      layer.scale(1, h / w);
      blot(layer, 0, 0, w, '176,190,238', 0.34, 0.16, 0);
      layer.restore();
    }
    for (let i = 0; i < n; i++) cross.fill(oval(x + (R(-1, 1) + R(-1, 1)) * w * 0.4, y + (R(-1, 1) + R(-1, 1)) * h * 0.4, R(0.4, 1.1)), '#fff', -990, 0, 0, '#dfe8ff'); // prettier-ignore
  };
  cloud(250, 420, 88, 56, 90);
  cloud(96, 380, 48, 36, 34);
  const star = (x, y, r, c = '#eef2ff') => {
    for (const layer of [cross.a, cross.e]) blot(layer, x, y, r * 5, '200,214,255', 0.4, 0.1, 0);
    cross.fill(oval(x, y, r), '#fff', -990, 0, 0, c);
  };
  star(452, 486, 3); // Canopus
  // the Southern Cross stands upright, high up
  for (const [x, y, r, c] of [[330, 170, 2.6], [338, 60, 2.3, '#ffd9b8'], [286, 118, 2.4], [372, 108, 2], [352, 140, 1.2]]) star(x, y, r, c); // prettier-ignore
}

/* ---------- The houses ---------- */
const STRINGS = 5,
  KITCHEN = [20, 28, 112, 64], // along, up, wide, high
  HATCH = [198, 116, 48, 46], // the door in the roof, the same way
  HANG = KITCHEN[3] * 0.72, // how long a string is
  hook = i => ((KITCHEN[2] * 0.62) / STRINGS) * (i + 0.5); // how far along the window string `i` hangs
// A painted house with a four-sided iron roof, and a door high up in the roof. In the kitchen window hang strings of peeled
// piñones, which are the seeds of the monkey puzzle tree
class BlueHouse extends HippedHouse {
  frying = 0; // seconds the pan goes on steaming
  attic = 0; // seconds someone goes on looking out of the roof
  swings = Array.from({ length: STRINGS }, () => ({ a: 0, v: 0 }));
  wave = handsUp();
  get window0() {
    const [u, v, w, h] = KITCHEN,
      [x, y] = this.pt(u, v + h);
    return [x, y, w, h];
  }
  spotsToTouch() {
    const [x, y, w, h] = this.window0,
      [u, v] = HATCH,
      [a, b] = this.pt(u - 2, v + 52);
    return [
      { box: [x, y, w * 0.66, h], act: () => this.swing() },
      { box: [x + w * 0.66, y, w * 0.34, h], act: () => this.fry() },
      { box: [a, b, 52, 54], act: () => this.look() },
      ...super.spotsToTouch()
    ];
  }
  swing() {
    const push = Math.random() < 0.5 ? -1 : 1;
    this.swings.forEach((s, i) => (s.v = clamp(s.v + push * (2.6 + 0.5 * Math.sin(i * 2.3)), -3.4, 3.4))); // however often it is tapped
  }
  // a turn of the pan. The stove burns up, and someone comes to see who is outside
  fry() {
    this.frying = 6;
    this.knock();
  }
  look() {
    this.attic ||= 3.4;
    this.wave.raise();
  }
  window(s, q, z) {
    if (q !== this.win[0]) return super.window(s, q, z);
    const [x, y, w, h] = this.window0,
      wood = this.col.frame,
      both = (d, a, e = a) => s.fill(d, a, z + 3, 0, 0, e);
    s.fill(box(x - 6, y - 6, w + 12, h + 12, 2), wood, z + 3, 0, 0.1);
    const g = s.e.createLinearGradient(x, 0, x + w, 0);
    for (const [at, c] of [[0, '#d98a38'], [0.55, '#ffc670'], [0.85, '#ff9a42'], [1, '#c8662a']]) g.addColorStop(at, c);
    s.fill(box(x, y, w, h), '#5a3a1c', z + 2, 0, 0, g);
    // a shelf, the stove with its pipe, and the pan
    both(box(x + w * 0.7, y, 5, h * 0.6), '#4a2a18');
    both(box(x + w * 0.66, y + h * 0.68, w * 0.34, h * 0.32), '#2c1a16');
    both(box(x + w * 0.74, y + h * 0.8, w * 0.17, h * 0.1, 1), '#ff8a3a', '#ff7a2a');
    both(path(`M${x + w * 0.76} ${y + h * 0.58}h${w * 0.19}l-3 ${h * 0.1}h-${w * 0.19 - 6}z`), '#1c1212');
    s.line(path(`M${x + w * 0.76} ${y + h * 0.6}l-9 -4`), 2.4, '#1c1212', z + 3, 0, 0, '#1c1212');
    s.line(path(`M${x} ${y + 5}H${x + w * 0.66}`), 2, '#4a2a18', z + 3, 0, 0, '#4a2a18');
    s.fill(box(x + w * 0.655, y, 3, h), wood, z + 5);
    s.fill(box(x + w * 0.32, y + h * 0.86, 2.4, h * 0.14), wood, z + 5);
    s.fill(path(`M${x - 9} ${y + h + 6}q${w / 2 + 9} -13 ${w + 18} 0q2 5 -5 5h-${w + 8}q-7 0 -5 -5z`), SNOW, z + 10, 0, 0.8);
  }
  // doors of faded blue and red strips
  leaf(s, x, y, w, h, wide) {
    super.leaf(s, x, y, w, h, wide);
    if (!wide) for (let i = 0; i < 6; i++) s.wash(box(x + 3 + i * 7, y + 6, 4, h - 14), i % 2 ? 'rgba(150,70,64,.6)' : 'rgba(120,150,190,.5)');
  }
  chimney() {
    this.ch0 = [272, this.hh + this.gable + 40];
  }
  roof() {
    super.roof();
    const { sheet: s, z, col } = this,
      P = (u, v) => this.pt(u, v),
      R = dice(9);
    // a thin stovepipe
    const [px, py] = P(...this.ch0);
    s.line(path(`M${px} ${py}V${py + 34}`), 7, '#4c4a55', z - 6, 0, 0.2);
    s.fill(path(`M${px - 9} ${py + 2}Q${px} ${py - 9} ${px + 9} ${py + 2}Z`), SNOW, z - 4, 0, 0.8);
    // the door in the roof, under a small gable
    const [u, v, w, h] = HATCH,
      g = 22;
    s.fill(poly(P(u + w, v + 4), P(u + w + 24, v + 26), P(u + w + 24, v + h + 6), P(u + w, v + h)), col.side, z + 2, 0.7, 0, col.glow);
    s.fill(poly(P(u, v), P(u, v + h), P(u + w / 2, v + h + g), P(u + w, v + h), P(u + w, v)), col.front, z + 4, 0, 0.05, col.glow);
    for (let y = v + 8; y < v + h; y += 8) s.ink(poly(P(u, y), P(u + w, y)), 1.1, col.gap);
    s.fill(box(...P(u + 11, v + 43), 26, 42, 1), col.frame, z + 6, 0, 0.1);
    s.fill(box(...P(u + 14, v + 40), 20, 36, 1), '#5a3a1c', z + 6, 0, 0, '#d98f3e');
    s.fill(box(...P(u + 23, v + 40), 2, 36), col.frame, z + 7);
    s.fill(box(...P(u + 14, v + 24), 20, 2), col.frame, z + 7);
    const [top, end] = [P(u + w / 2, v + h + g), P(u + w + 7, v + h - 4)],
      back = ([x, y]) => [x + 30, y - 12];
    s.fill(poly([top[0], top[1] - 6], back(top), back(end), [end[0], end[1] - 4]), SNOW, z + 5, 0.5, 0.65);
    s.line(poly(P(u - 7, v + h - 4), [top[0], top[1] - 4], end), 11, SNOW, z + 9, 0, 0.75);
    s.line(poly(P(u - 6, v + h - 9), [top[0], top[1] + 3], [end[0] - 1, end[1] + 5]), 3, col.trim, z + 9, 0, 0);
    s.line(poly(P(u - 6, v + 2), P(u + w + 8, v + 2)), 9, SNOW, z + 9, 0, 0.8);
    for (let i = 0; i < 5; i++) s.tint(oval(...P(u + R(0, w), v + h + R(0, 12)), R(6, 14), R(2, 4)), 'rgba(120,146,200,.14)');
  }
  tick(dt) {
    super.tick(dt);
    this.wave.tick(dt);
    this.frying = Math.max(0, this.frying - dt);
    this.attic = Math.max(0, this.attic - dt);
    for (const s of this.swings) {
      s.v += (-s.a * 30 - s.v * 0.7 + (calm ? 0 : 0.12 * Math.sin(world.time * 0.9))) * dt;
      s.a += s.v * dt;
    }
  }
  // the strings, as they hang now. `at(string, down)` is a point on one, with `down` from 0 to 1
  beads(each) {
    this.swings.forEach(({ a }, i) => {
      for (let j = 1; j < 10; j++) each(i, j / 9, a * (0.4 + 0.6 * (j / 9)), j);
    });
  }
  paintStrings(s) {
    s.clear();
    // however far they swing, they stay in their own part of the window
    s.within(box(8, 0, KITCHEN[2] * 0.65, 80), () => {
      this.swings.forEach(({ a }, i) => s.line(path(`M${8 + hook(i)} 5l${Math.sin(a) * HANG} ${HANG * Math.cos(a)}`), 1.2, '#5a3416', 0, 0, 0, '#3c1c0a')); // prettier-ignore
      this.beads((i, t, a, j) => {
        const x = 8 + hook(i) + Math.sin(a) * HANG * t,
          y = 5 + HANG * t,
          lean = (j % 2 ? 0.7 : -0.7) - a;
        s.fill(oval(x, y, 2.7, 5.2, lean), '#7a4a26', 1, 0, 0.2, '#50260c');
        s.fill(oval(x - 0.8, y - 1, 1, 2.8, lean), '#e8c088', 2, 0, 0.2, '#c88038');
      });
    });
  }
  // the light of the window on the snow, with the shadows of the strings and the bars across it
  paintCast(c) {
    const X = (across, t) => 120 + (across - 0.5) * 232 * mix(0.62, 1, t); // it spreads as it goes
    c.clear();
    const fade = (layer, rgb, strong) => {
      const g = layer.createLinearGradient(0, 0, 0, 74);
      for (const [at, share] of [[0, 0], [0.16, 0.9], [0.4, 1], [1, 0]]) g.addColorStop(at, `rgba(${rgb},${strong * share})`);
      return g;
    };
    // the light adds to the snow, and the shadows both stop it and darken the snow
    c.e.fillStyle = fade(c.e, '255,170,84', 0.55);
    const lit = path('M54 0H186L236 74H4Z');
    c.e.fill(lit);
    c.e.save();
    c.e.globalCompositeOperation = 'destination-out';
    c.e.fillStyle = 'rgba(0,0,0,.95)';
    c.a.save();
    c.a.clip(lit);
    c.a.fillStyle = fade(c.a, '74,52,70', 0.5);
    for (const layer of [c.e, c.a]) {
      layer.fill(poly([X(0.65, 0), 0], [X(0.67, 0), 0], [X(0.67, 1), 74], [X(0.65, 1), 74]));
      this.beads((i, t, a) => {
        const across = hook(i) / KITCHEN[2] + Math.sin(a) * 0.4 * t,
          y = 6 + t * 54;
        layer.fill(oval(X(across, y / 74), y, 3.4, 3.9));
      });
    }
    c.a.restore();
    // soft at both sides
    c.e.strokeStyle = 'rgba(0,0,0,.3)';
    for (const d of [-1, 1])
      for (let n = 0; n < 5; n++) {
        c.e.lineWidth = 3 + n * 5;
        c.e.stroke(path(`M${120 + d * 66} 0L${120 + d * 116} 74`));
      }
    c.e.restore();
  }
  extra() {
    super.extra();
    const [u, v, w, h] = KITCHEN,
      { k } = this,
      { strings: s, cast: c } = parts,
      still = this.swings.map(s => s.a.toFixed(3)).join();
    if (still !== this.was) {
      this.was = still;
      this.paintStrings(s);
      this.paintCast(c);
    }
    const x = this.wx(u + w / 2);
    if (this.lit > 0.02) draw(c, x + 4, groundY(this.z + 24) - 4, { k: k * 0.92, py: 0, sz: this.z + 30, em: this.lit, al: this.lit, fog: 0 });
    draw(s, x, this.y - (v + h) * k, { k, py: 0, sz: this.z + 3, em: 1.7 * this.lit, fog: 0.1 });
    if (this.frying) steam(this.wx(u + w * 0.85), this.y - (v + h * 0.5) * k, k * 0.62, this.z + 5, Math.min(1, this.frying));
    if (this.attic) this.someone();
  }
  // someone looks out of the roof and waves
  someone() {
    const s = live('attic', 60, 70),
      [u, v, , h] = HATCH,
      out = ease(Math.min(1, this.attic, (3.4 - this.attic) * 2));
    s.clear();
    s.fill(box(14, 14, 26, 44), '#7a4a20', 0, 0, 0, '#ffc470');
    s.within(box(14, -20, 60, 78), () => s.through([0.62, 0, 0, 0.62, 27, 44 + (1 - out) * 40], () => sitter(s, 0, 0, LOOKS[1], 0, [20, -14 - this.wave.up * 26]))); // prettier-ignore
    draw(s, this.wx(u + 13), this.y - (v + h - 2) * this.k, { k: this.k, px: 0.25, py: 14 / 70, sz: this.z + 6, em: 2 * this.lit, fog: 0.2 });
  }
  lights(add, t, fl) {
    super.lights(add, t, fl);
    // the stove throws a red light while it burns up
    const f = Math.min(1, this.frying) * this.lit * fl(3, 0.12);
    if (f > 0.03) add(this.wx(108), 48 * this.k, this.z + 10, 260 * this.k, [2.4 * f, 0.9 * f, 0.22 * f], 14);
  }
}
// A barn of bare boards. Hay is kept behind the door up under its roof, and an owl lives there
class Barn extends House {
  hay = 0; // seconds the door up there stays open
  spotsToTouch() {
    return [...super.spotsToTouch(), { box: [...this.pt(50, 176), 50, 48], act: () => (this.hay = 4) && fire('owl') }];
  }
  chimney() {}
  // the door, and the ladder up to it
  adorn(s, at, z) {
    const [x, y] = at(53, 172);
    s.fill(box(x - 3, y - 3, 50, 46, 1), this.col.trim, z + 3, 0, 0.1);
    s.fill(box(x, y, 44, 42), '#75695f', z + 4, 0, 0.05);
    for (let i = 1; i < 5; i++) s.ink(path(`M${x + i * 9} ${y}v42`), 1.2, 'rgba(20,14,20,.5)');
    s.line(path(`M${x + 3} ${y + 38}L${x + 41} ${y + 4}`), 3.4, '#5f5752', z + 5);
    const [a, b] = at(108, 128);
    for (const d of [0, 10]) s.line(path(`M${a + d} ${b}l32 122`), 3.4, '#5b524c', z + 8, 0, 0.2);
    for (let i = 1; i < 11; i++) s.line(path(`M${a + i * 2.9} ${b + i * 11}h10`), 3, '#766c63', z + 8, 0, 0.4);
    s.fill(box(...at(48, 128), 72, 5), '#5b524c', z + 8, 0, 0.4);
    s.line(path(`M${at(50, 134)}H${at(118, 0)[0]}`), 7, SNOW, z + 10, 0, 0.8);
  }
  tick(dt) {
    super.tick(dt);
    this.hay = Math.max(0, this.hay - dt);
  }
  extra() {
    super.extra();
    if (this.hay) draw(parts.hay, this.wx(75), this.y - 130 * this.k, { k: this.k, sz: this.z + 4, em: 1.6 * Math.min(1, this.hay), al: Math.min(1, this.hay), fog: 0.3 }); // prettier-ignore
  }
}
// Soft wisps that rise from (x, y) on the stage
function steam(x, y, k, z, strong) {
  for (let i = 0; i < 10; i++) {
    const up = calm ? (i + 0.5) / 10 : (world.time * 0.32 + i / 10) % 1;
    draw(parts.steam, x + Math.sin(up * 6) * 7 * k, y - up * 90 * k, { k: k * (0.3 + up), sz: z, fog: 0, em: 1.2, al: Math.min(1, up * 9) * (1 - up) * 0.7 * strong }); // prettier-ignore
  }
}

const TURQUOISE = { front: '#36a7ac', side: '#2a7f8c', trim: '#7a5148', door: '#6d5f78', frame: '#6b3f38', roof: '#7c3438', glow: '#0e3a40', gap: 'rgba(16,40,52,.42)', bare: '176,166,150' };
const ORANGE = { front: '#c8743a', side: '#9a5230', trim: '#e2d3b4', door: '#e2d3b4', roof: '#6b4a42', gap: 'rgba(60,20,10,.36)', bare: '236,170,110' };
const BARE = { front: '#a89e93', side: '#827b7b', trim: '#5f5752', door: '#5b524c', roof: '#6b4a42', gap: 'rgba(20,16,24,.5)', bare: '196,186,172' };
function buildHouses() {
  blue = new BlueHouse({ x: 420, z: -200, w: 330, side: 120, hh: 108, gable: 92, door: 152, snow: 24, sag: 0.6, col: TURQUOISE, walls: levelBoards, win: [KITCHEN, [218, 32, 30, 56], [274, 32, 30, 56]], sideWin: [[0.32, 40, 0.24, 42]] }); // prettier-ignore
  barn = new Barn({ x: 1310, z: -380, w: 150, side: 160, hh: 126, gable: 66, door: 54, snow: 22, banked: 1.2, col: BARE, walls: levelBoards, win: [] }); // prettier-ignore
  orange = new House({ x: 900, z: -600, w: 170, side: 150, hh: 92, gable: 88, door: 62, snow: 20, col: ORANGE, walls: levelBoards, win: [[14, 30, 28, 44], [126, 30, 28, 44], [70, 104, 28, 32]], sideWin: [[0.2, 34, 0.16, 40], [0.58, 34, 0.16, 40]] }); // prettier-ignore
  houses = [blue, barn, orange];
}

/* ---------- What stands around ---------- */
const DOOR = [58, 58, 36, 62]; // of the goats, on the sheet of their shed
function buildParts() {
  const R = dice(23);
  parts.strings = new Sheet(128, 80, { ss: 2.4, live: 1 });
  parts.cast = new Sheet(240, 76, { ss: 1.2, live: 1 });
  parts.steam = new Sheet(60, 60, { ss: 1 });
  for (const layer of [parts.steam.a, parts.steam.e]) blot(layer, 30, 30, 28, '232,226,232', 0.8, 0.34, 0); // it glows a little, to show against snow
  {
    // the open hayloft, with a lantern somewhere inside
    const s = (parts.hay = new Sheet(48, 46, { ss: 2 }));
    s.fill(box(2, 2, 44, 42), '#4a3018', 0, 0, 0, '#3e220e');
    s.within(box(2, 2, 44, 42), () => {
      for (let i = 0; i < 60; i++) s.line(path(`M${R(2, 40)} ${R(18, 42)}l${R(-9, 9)} ${R(-9, 3)}`), 1.3, '#d8b878', 1, 0, 0.3, i % 2 ? '#a88a4c' : '#76592c');
    });
  }
  {
    // the low shed at the side of the barn, where the goats are
    const s = (parts.wing = new Sheet(130, 150, { ss: 1.8, snow: 1 })),
      wall = 'M10 142V68L118 40V142Z';
    s.fill(path(wall), '#857d75', 0, 0, 0.05);
    s.within(path(wall), () => {
      for (let y = 44; y < 142; y += 9) s.ink(path(`M8 ${y}H120`), 1.2, 'rgba(20,16,24,.5)');
      for (let i = 0; i < 26; i++) s.wash(box(R(10, 90), 44 + 9 * Math.floor(R(11)), R(14, 40), 7), `rgba(196,186,172,${R(0.1, 0.34)})`);
    });
    const [x, y, w, h] = DOOR;
    s.fill(box(x - 4, y - 4, w + 8, h + 28), '#5f5752', 2, 0, 0.1);
    s.fill(box(x, y, w, h), '#2c1c16', 2, 0, 0, '#7a4620');
    s.fill(box(x, y + h - 26, w, 48), '#746a61', 4, 0, 0.1); // the lower half of the door is shut
    for (const d of [9, 18, 27]) s.ink(path(`M${x + d} ${y + h - 26}v46`), 1.1, 'rgba(20,14,20,.5)');
    s.line(path('M2 70L124 38'), 5, '#5f5752', 6, 0, 0);
    for (const [wide, up] of [[20, 7], [16, 12], [9, 17]]) s.line(path(`M3 ${70 - up}Q60 ${52 - up} 124 ${39 - up}`), wide, SNOW, 6 + up, -0.1, 0.3 + up / 34);
  }
  {
    // a hurricane lantern on the snow, for whoever feeds the goats
    const s = (parts.light = new Sheet(70, 90, { ss: 2.4 }));
    lantern(s, 35, 58, 1, 4);
  }
  {
    // a garden bench made of bent branches
    const s = (parts.bench = new Sheet(190, 120, { ss: 2, snow: 1 })),
      twig = (d, w = 4, z = 4) => s.line(path(d), w, '#6f5a48', z, 0, 0.2);
    for (const d of ['M30 60Q24 90 28 116', 'M158 60Q166 90 160 116', 'M58 64Q56 92 60 112', 'M130 64Q134 92 128 112']) twig(d, 6);
    twig('M24 68Q22 20 60 14Q94 8 128 14Q168 20 164 68', 6, 2);
    for (const d of ['M42 66Q40 30 74 20Q98 34 94 66', 'M94 66Q90 34 116 20Q150 32 146 66', 'M66 66Q70 40 94 34Q118 40 122 66']) twig(d, 3.4, 1);
    twig('M18 70Q94 64 172 70', 8, 6);
    twig('M30 98Q94 88 158 98', 3.4);
    s.fill(path('M18 68Q16 54 40 54Q94 46 150 54Q174 54 172 68Q94 62 18 68Z'), SNOW, 8, 0, 0.8);
    s.line(path('M36 24Q60 6 94 7Q130 6 154 24'), 7, SNOW, 6, 0, 0.8);
  }
  {
    // split wood under the snow
    const s = (parts.wood = new Sheet(170, 100, { ss: 2, snow: 1 }));
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 9 - (j % 2); i++) {
        const [x, y] = [16 + i * 16 + (j % 2) * 8, 88 - j * 15];
        s.fill(j + (i % 3) ? path(`M${x - 8} ${y + 6}Q${x - 6} ${y - 9} ${x + 7} ${y - 6}L${x + 8} ${y + 6}Z`) : oval(x, y, 8, 7), ['#b08a62', '#9c7854', '#c09a6e'][(R() * 3) | 0], 2, 0, 0.1); // prettier-ignore
        s.ink(path(`M${x - 4} ${y + 3}q4 -7 9 -5`), 1, 'rgba(60,34,20,.5)');
      }
    cap(s, 6, 30, 146, 14, 15, 8, R);
  }
  {
    // a plain wooden box for letters, on a fence post
    const s = (parts.mail = new Sheet(84, 160, { ss: 2.4, snow: 1 }));
    block(s, 34, 60, 13, 98, 9, '#7a6a5c');
    block(s, 14, 34, 48, 42, 16, '#94785a', 3);
    for (const y of [46, 60]) s.ink(path(`M14 ${y}H62`), 1.2, 'rgba(50,30,20,.5)');
    s.fill(box(24, 48, 28, 5, 1), '#1d1214', 9);
    cap(s, 14, 34, 48, 16, 12, 12, R);
  }
  // pickets cut to points like spearheads, with the red paint nearly gone
  parts.fence = [210, 190].map((wide, n) => {
    const s = new Sheet(wide, 100, { ss: 2, snow: 1 }),
      T = dice(41 + n);
    for (const y of [48, 78]) s.line(path(`M4 ${y}H${wide - 4}`), 6, '#5e4038', 0, 0, 0.3);
    for (let x = 12; x < wide - 8; x += 15) {
      const y = 22 + T(-3, 5),
        lean = T(-1.6, 1.6);
      s.fill(path(`M${x - 5} 98V${y + 10}l-2 -4L${x + lean} ${y - 8}l7 14l-2 4V98Z`), ['#8a4a3c', '#7a4a40', '#8b6a5a'][(T() * 3) | 0], 3, 0, 0.1);
      s.ink(path(`M${x} ${y + 12}V94`), 1, 'rgba(230,200,180,.22)');
      s.fill(path(`M${x - 8} ${y + 4}Q${x + lean} ${y - 22} ${x + 9} ${y + 4}Q${x} ${y - 4} ${x - 8} ${y + 4}Z`), SNOW, 6, 0, 0.8);
    }
    s.line(path(`M4 45H${wide - 4}`), 4.4, SNOW, 2, 0, 0.8);
    return s;
  });
  parts.pewen = araucaria(430, 560, 7);
  parts.young = araucaria(310, 400, 31);
  parts.row = poplars(250, 330, 6, 13);
  parts.hung = hungLantern();
  parts.legs = boardLegs('#8a7d70', dice(5));
  parts.board = noticeBoard({ wood: '#8a7d70', back: '#5f5752' });
  parts.sign = mapBoard({ post: '#5f5752', wood: '#4f8f8c', snow: 18 });
  Object.assign(parts, snowman());
}
// A goat looks out over the lower half of its door
function goat() {
  if (!(this.calls > 0)) return;
  const s = live('goat', 90, 70),
    [x, y] = DOOR,
    out = ease(Math.min(1, this.calls * 1.4, (4 - this.calls) * 1.6)),
    chew = calm ? 0 : Math.sin(world.time * 9) * 1.2;
  s.clear();
  s.within(box(20, -10, 80, 58), () =>
    s.through([0.84, 0, 0, 0.84, 5 + (out - 1) * 34, 11], () => {
      s.fill(path('M18 60Q22 34 40 26L56 36Q46 48 46 62Z'), '#b9aa98', 1, 0, 0.2);
      s.line(path('M42 14Q30 4 22 8'), 4, '#6d6058', 0, 0, 0.3);
      s.fill(path(`M36 18Q46 8 56 16L74 ${30 + chew}Q76 ${38 + chew} 66 ${38 + chew}L46 36Q36 32 36 18Z`), '#cdbfae', 3, 0.2, 0.2, '#2a1c14');
      s.line(path('M48 13Q38 0 28 1'), 4.4, '#857668', 4, 0, 0.3);
      s.fill(path('M38 20Q26 20 22 28Q34 32 42 26Z'), '#a8988a', 5, 0, 0.3);
      s.line(path(`M66 ${38 + chew}q2 8 -2 13`), 4, '#e2d8c8', 3, 0, 0.2);
      s.wash(oval(55, 21, 2.2, 1.7), '#17110d');
    })
  );
  const [u, v] = [x - this.px * this.sheet.w, y - this.py * this.sheet.h];
  draw(s, this.x + u * this.k, this.y + (v + 34) * this.k, { k: this.k, px: 20 / 90, py: 46 / 70, sz: this.z + 4, em: 2, fog: 0.2 });
}

function build() {
  things = [];
  paths = [];
  horizon();
  buildHouses();
  buildParts();
  const O = standIn(things);
  standBrow(O, parts.brow);
  row = O(parts.row, 1130, -640, { bend: 0.01, sink: 8, solid: 1, fog: 0.5 });
  young = new Araucaria({ sheet: parts.young, x: 0, z: -470, k: scaleAt(-470) * 0.8, fog: 0.4 });
  pewen = new Araucaria({ sheet: parts.pewen, x: 0, z: -250, k: scaleAt(-250) });
  wing = O(parts.wing, 0, -376, { sink: 8, solid: 1, py: 142 / 150, touch: () => (wing.calls ||= 4) });
  wing.extra = goat;
  fences = parts.fence.map(sheet => O(sheet, 0, -134, { sink: 12, solid: 1 }));
  mail = O(parts.mail, 0, 0, { sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  board = standBoard(O, parts);
  sign = standMap(O, parts.sign, 1660);
  light = new Flame({ sheet: parts.light, x: 0, z: -330, k: 0.5, high: 30, range: 640, color: [1.5, 0.8, 0.3], solid: 1, sink: 6 });
  bench = O(parts.bench, 0, 0, { sink: 12, solid: 1, fog: 0.1 });
  wood = O(parts.wood, 0, -160, { k: 0.72, sink: 10, solid: 1, fog: 0.1 });
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.3, 0.72, 0.28] }))];
  things.push(...houses, light, pewen, young);
  feet = [[mail, 0], [light, 0, 0.4], [bench, -60, 0.6], [bench, 60, 0.6], [wood, -40, 0.6], [wood, 40, 0.6], [pewen, 0, 1.2], [young, 0], ...fences.flatMap(f => [-70, 0, 70].map(d => [f, d, 0.6])), ...mapFeet(sign), ...[-67, 67].map(d => [board.legs, d])]; // prettier-ignore
}

/* ---------- Visitors ---------- */
// Thick coats and wool caps
const WOOL = { coat: '#4c566a', coatD: '#3a4252', mitten: '#3c3230', scarf: '#8a3a34', trouser: '#3e3a40', hat: '#3f3a3c' },
  LOOKS = [
    WOOL,
    { ...WOOL, coat: '#6d5a48', coatD: '#54453a', scarf: '#5f9a96', hat: '#7a3a36' },
    { ...WOOL, coat: '#5b6b52', coatD: '#46533f', scarf: '#d0a448', hat: '#5a4a3c', long: 1 }
  ];
// Someone on horseback, in a plain poncho and a wide hat, with a lantern. When snow closes the road, people here ride
function rider() {
  const s = live('rider', 260, 210),
    look = { ...WOOL, coat: '#3f3a44', coatD: '#332f3a', plain: 1 },
    paint = (t, up) => {
      const bob = Math.sin(t * 9.2) * 1.4;
      horse(s, 34, 200, t, { hands: '102 96', ridden: '#6b4238' });
      s.through([1, 0, 0, 1, 0, bob], () => {
        s.line(path('M88 104Q104 122 98 146'), 12, look.trouser, 12, 0, 0.2);
        s.fill(path('M90 142h15l10 11q-2 5 -9 5h-15z'), '#2b2220', 13, 0, 0.2);
        sitter(s, 88, 70, look, 0, [16, 24]);
        s.fill(path('M74 62Q90 54 104 62Q120 88 114 112Q92 122 64 110Q60 86 74 62Z'), '#4a3f4c', 18, 0, 0.15);
        s.ink(path('M88 64Q88 90 84 114M100 64Q106 88 104 112'), 1.6, 'rgba(10,8,18,.35)');
        s.fill(path('M66 44Q90 34 118 44Q92 52 66 44Z'), '#2f2a30', 20, 0, 0.5);
        s.fill(path('M78 42Q78 24 92 25Q106 25 105 42Q92 46 78 42Z'), '#3a343b', 21, 0, 0.3);
        // the arm with the lantern, which goes up in greeting
        const [x, y] = [128, 92 - up * 40];
        s.line(path(`M104 72Q116 ${84 - up * 14} ${x} ${y}`), 9, look.coatD, 22, 0.2, 0.2);
        s.fill(oval(x, y, 5), look.mitten, 23);
        lantern(s, x + 2, y + 26, 0.5, 22);
      });
    };
  return drawn({ sheet: s, paint, breath: [96, 118], z: 0, k: 0.95, speed: 58, hitW: 100, hitH: 180, lamp: [130, 92], reach: 320, tracks: [6, -6], every: 18, steps: [[40, 5], [-34, 5]], tone: 0.8 }); // prettier-ignore
}
// A neighbor on round snowshoes, with firewood on their back
function snowshoes() {
  const s = live('shoes', 170, 170),
    hands = handsUp(),
    paint = t => {
      const step = hands.up > 0.3 ? 0 : t * 0.8,
        a = Math.sin(step * 7);
      s.through([1, 0, 0, 1, 16, 14], () => {
        for (const d of [-1, 1]) {
          const x = 70 + a * d * 19;
          s.line(oval(x, 142, 19, 5), 2.6, '#8f6b48', d < 0 ? 0 : 12, 0, 0.4);
          s.ink(path(`M${x - 14} 142h28M${x - 6} 138v8M${x + 6} 138v8`), 1.2, 'rgba(120,84,54,.9)');
        }
        for (let i = 0; i < 7; i++) s.line(path(`M${22 + (i % 2) * 4} ${58 + i * 5}l34 -${5 + (i % 3)}`), 5, ['#b08a62', '#9c7854', '#c09a6e'][i % 3], 0, 0, 0.3);
        person(s, step, { ...LOOKS[2], long: 0, oneArm: hands.up > 0.2 });
        s.line(path('M54 58Q62 76 52 92'), 3, '#5a3420', 9);
        if (hands.up > 0.2) {
          s.line(path(`M72 64Q95 ${66 - hands.up * 14} ${94 - hands.up * 2} ${60 - hands.up * 34}`), 8, LOOKS[2].coatD, 9, 0, 0.3);
          lantern(s, 95, 84 - hands.up * 34, 0.5, 10);
        }
      });
    };
  return pausing(crossing({ sheet: s, paint, z: -40, k: 0.86, speed: 40, hitW: 46, hitH: 140, lamp: [115, 40], tracks: [], every: 24, steps: [[0, 11]], tone: 0.6 }), hands); // prettier-ignore
}
const GRAY = { coat: '#8d8a88', legs: ['#6e5a4a', '#9a7c62'], tip: '#4a4648', tone: 1 },
  HORNED = { body: '#8c7f74', face: '#a49687', ring: '#ddd3c4', eye: '#e8c23c', pupil: '#17110d', wing: ['#6e645c', '#7f746a'], tone: 0.7 };

/* ---------- The sticker ---------- */
// The words on it, as an outline of their letters
// prettier-ignore
const NAME = 'M227.3 767.5h10.7v44.1h25.6v10.4h-36.3zM279.4 794.8q0-5.6 2.1-10.6 2.2-5 6-8.9 3.8-3.9 8.8-6.1 5.1-2.3 10.8-2.3 5.7 0 10.8 2.3 5 2.2 8.9 6.1 3.9 3.9 6 8.9 2.2 5 2.2 10.6 0 5.8-2.2 10.8-2.1 5.1-6 8.9-3.9 3.8-8.9 5.9-5.1 2.2-10.8 2.2-5.7 0-10.8-2.2-5-2.1-8.8-5.9-3.8-3.8-6-8.9-2.1-5-2.1-10.8zM290.5 794.8q0 3.7 1.3 6.8 1.3 3.2 3.6 5.6 2.3 2.4 5.4 3.7 3.1 1.3 6.7 1.3 3.5 0 6.5-1.3 3-1.3 5.2-3.7 2.2-2.4 3.5-5.6 1.2-3.1 1.2-6.8 0-3.7-1.3-6.8-1.3-3.2-3.5-5.6-2.3-2.4-5.3-3.8-3-1.3-6.6-1.3-3.5 0-6.6 1.3-3 1.4-5.3 3.8-2.3 2.4-3.6 5.6-1.2 3.1-1.2 6.8zM402.5 824.2l-41.3-37.3 3.2 1.8 .2 33.3h-10.8v-56.6h.4l40.4 37.1-2.4-1-.2-34h10.8v56.7zM463.4 811.5h16.8v10.5h-30.9zM421.6 794.8q0-5.6 2.1-10.6 2.1-5 6-8.9 3.8-3.9 8.8-6.1 5-2.3 10.8-2.3 5.7 0 10.7 2.3 5.1 2.2 8.9 6.1 3.9 3.9 6.1 8.9 2.2 5 2.2 10.6 0 5.8-2.2 10.8-2.2 5.1-6.1 8.9-3.8 3.8-8.9 5.9-5 2.2-10.7 2.2-5.8 0-10.8-2.2-5-2.1-8.8-5.9-3.9-3.8-6-8.9-2.1-5-2.1-10.8zM432.7 794.8q0 3.6 1.2 6.7 1.3 3.2 3.7 5.6 2.3 2.4 5.4 3.7 3 1.4 6.7 1.4 3.4 0 6.4-1.4 3-1.3 5.3-3.7 2.2-2.3 3.4-5.5 1.3-3.1 1.3-6.8 0-3.5-1.3-6.7-1.3-3.1-3.5-5.5-2.3-2.3-5.3-3.7-3.1-1.3-6.6-1.3-3.6 0-6.6 1.3-3 1.4-5.3 3.7-2.3 2.4-3.6 5.5-1.2 3.2-1.2 6.7zM508.6 801.9q0 2.6 1.5 4.9 1.6 2.4 4.1 3.9 2.6 1.5 5.6 1.5 3.4 0 6-1.5 2.5-1.5 4.1-3.9 1.5-2.3 1.5-4.9v-34.4h10.6v34.6q0 6-3 10.6-3 4.6-8 7.3-5 2.6-11.2 2.6-6 0-11-2.6-5-2.7-8-7.3-2.9-4.6-2.9-10.6v-34.6h10.7zM562.9 767.5h10.7v54.5h-10.7zM595.7 822v-56.7h.1l30.2 42.9-4.5-1 30.1-41.9h.2v56.7h-10.7v-32.5l.6 5.6-18.4 26.2h-.1l-19-26.2 1.9-5.1v32zM667.7 822l24.6-56.6h.6l24.5 56.6h-12.4l-15.7-39.8 7.8-5.3-18.8 45.1zM684.5 802.3h16.4l3.7 9h-23.4zM747.5 805.1l-20.1-37.6h13.3l14 28.3-3.1 .2 13.8-28.5h13.2l-20.4 37.6v16.9h-10.7z';
// prettier-ignore
const WHERE = 'M445 870.2q-.5 .3-1.5 .8-1 .6-2.4 .9-1.4 .4-3.1 .4-2.7-.1-4.9-1-2.2-1-3.7-2.6-1.5-1.6-2.3-3.7-.8-2.1-.8-4.5 0-2.6 .8-4.8 .9-2.2 2.4-3.8 1.5-1.7 3.6-2.6 2.1-.9 4.6-.9 2.3 0 4 .6 1.7 .6 2.9 1.4l-1.4 3.5q-.9-.7-2.3-1.3-1.3-.6-3-.6-1.6 0-3 .7-1.4 .6-2.4 1.7-1.1 1.2-1.7 2.7-.6 1.5-.6 3.2 0 1.8 .5 3.4 .6 1.5 1.6 2.6 1.1 1.1 2.5 1.7 1.5 .7 3.3 .7 1.8 0 3.1-.6 1.4-.5 2.2-1.3zM481.9 848.7v23.3h-3.7v-9.9h-11.5v9.9h-3.7v-23.3h3.7v9.8h11.5v-9.8zM501.3 848.7h3.8v23.3h-3.8zM524.5 848.7h3.7v19.7h11.5v3.6h-15.2zM557.6 848.7h15.5v3.6h-11.7v6.2h10.4v3.6h-10.4v6.3h12.1v3.6h-15.9z';
const sticker = () => {
  const N = '#14203f',
    S = '#eef2fb',
    G = '#1f4236',
    A = '#ffc766',
    R = dice(27),
    stars = Array.from({ length: 90 }, () => `<circle cx="${R(80, 920) | 0}" cy="${R(80, 430) | 0}" r="${R(1.4, 4).toFixed(1)}"/>`).join(''),
    // each tier of the tree is a row of round bunches, with snow on top of every one
    tier = (y, far, n) =>
      Array.from({ length: n }, (_, i) => {
        const t = n > 1 ? (i / (n - 1)) * 2 - 1 : 0,
          x = 630 + t * far,
          low = y + (1 - t * t) * 20,
          r = 46 - Math.abs(t) * 6;
        return `<path d="M630 ${y + 8}Q${630 + t * far * 0.5} ${low + 26} ${x} ${low}" fill="none" stroke="#5a4c48" stroke-width="9"/><path d="M${x - r} ${low}q${r * 0.2} ${r * 0.7} ${r} ${r * 0.6}t${r} -${r * 0.6}q-${r * 0.3} -${r * 0.7} -${r} -${r * 0.7}t-${r} ${r * 0.7}z" fill="${G}"/><path d="M${x - r} ${low - 2}q${r * 0.24} -${r * 0.86} ${r} -${r * 0.86}t${r} ${r * 0.86}q-${r * 0.5} -${r * 0.3} -${r} -${r * 0.16}t-${r} ${r * 0.16}z" fill="${S}"/>`;
      }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<clipPath id="stk"><circle cx="500" cy="500" r="430"/></clipPath>
<circle cx="500" cy="500" r="462" fill="#fff"/><circle cx="500" cy="500" r="430" fill="${N}"/>
<g clip-path="url(#stk)"><g fill="${S}">${stars}</g>
<path d="M50 520L150 400L230 470L340 320L450 460L520 400L640 500L760 380L860 470L950 420V640H50Z" fill="#b9c6ea"/><path d="M340 320L450 460L520 540H390L370 420ZM760 380L860 470L880 560H780ZM150 400L230 470L250 540H170Z" fill="#7f92c8"/>
<path d="M50 560Q220 520 400 552T760 540T950 556V700H50Z" fill="#4c5e96"/><path d="M50 640Q260 604 500 626T950 616V960H50Z" fill="${S}"/>
<path d="M608 740Q618 520 620 210H640Q642 520 654 740Z" fill="#6b5a54"/>${tier(424, 160, 6)}${tier(358, 196, 7)}${tier(292, 178, 6)}${tier(232, 128, 5)}${tier(182, 62, 3)}
<path d="M196 720V590H470V720Z" fill="#46aaa9"/><path d="M196 612H470M196 636H470M196 660H470M196 684H470" stroke="#2a7f8c" stroke-width="4"/><path d="M168 598L262 498H404L498 598Z" fill="#7c3438"/><path d="M160 588Q168 574 252 484Q262 474 280 474H388Q404 474 414 484Q498 574 506 588Q506 600 492 598Q340 580 174 598Q160 600 160 588Z" fill="${S}"/><path d="M372 478V432" stroke="#3c3a48" stroke-width="13"/>
<path d="M222 618H338V694H222Z" fill="${A}"/><path d="M246 620v46M268 620v52M290 620v52M312 620v46" stroke="#a8642c" stroke-width="7" stroke-dasharray="11 4"/><path d="M222 618H338V694H222Z" fill="none" stroke="#6b3f38" stroke-width="9"/><path d="M384 720V620H432V720Z" fill="#6d5f78"/>
<path d="M50 712Q300 686 560 716T950 706V960H50Z" fill="${S}"/><path d="M50 748H950V960H50Z" fill="${N}"/><path d="M50 748H950" stroke="#c9504a" stroke-width="7"/></g>
<circle cx="500" cy="500" r="430" fill="none" stroke="#46aaa9" stroke-width="7"/><path d="${NAME}" fill="${A}"/><path d="${WHERE}" fill="${S}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'lonquimay',
  name: 'Lonquimay, Chile',
  picture:
    'A turquoise house with a red roof under deep snow, with strings of seeds in its bright kitchen window. A tall monkey puzzle tree stands by the fence, with a gray barn, an orange house and white mountains behind it.',
  about: {
    text: 'This is Lonquimay, in the mountains of Araucanía, on a night in early July in the 1950s. Two houses and a barn from the farms around the town have been brought together, and their colors are from photos of today. To see more of them:',
    links: [['La Araucanía, patrimonio arquitectónico rural (a book in Spanish, 46 MB)', 'https://www.uautonoma.cl/content/uploads/2020/04/Serra-2016-LA%20ARAUCANIA-PATRIMONIO-ARQUITECTONICO-RURAL.pdf']] // prettier-ignore
  },
  sticker,
  stickerSays:
    'A sticker from Lonquimay: a tall monkey puzzle tree with snow on every branch beside a small turquoise house with one gold window, and white mountains behind them. It says Lonquimay, Chile.',
  notices,
  board: { frame: '#5f5752', wood: '#8a7d70', pin: '#b8342a' },
  focus: 1120,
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
    blue.x = n ? 706 : 420;
    barn.x = n ? 1300 : 1310;
    wing.x = barn.x - 37;
    orange.x = n ? 1112 : 900;
    row.x = n ? 1020 : 1470;
    pewen.x = n ? 1440 : 1150;
    young.x = n ? 300 : 1650;
    const door = blue.wx(blue.door + 23),
      gate = n ? 1180 : 1010;
    paths = [
      [[960, 1150], [gate - 40, 220], [gate, -120], [gate + 20, -330], [barn.wx(77), -365]],
      [[gate - 20, 60], [door + 120, -90], [door, -185]],
      [[gate + 10, -330], [orange.wx(85), -585]]
    ]; // prettier-ignore
    fences[0].x = n ? 300 : gate - 128; // on a narrow screen the house stands there
    fences[1].x = gate + 128;
    light.x = barn.wx(30);
    wood.x = blue.wx(blue.w + 44);
    at(mail, 0, -70, 0.9);
    mail.x = gate + (n ? 44 : 46);
    at(bench, 0, n ? 60 : 40, 0.85);
    bench.x = n ? 1400 : 1300;
    at(board.legs, n ? 0.16 : 0.065, n ? 430 : 40, n ? 0.68 : 0.92); // clear of the light from the kitchen window
    board.hang();
    at(sign, n ? 0.85 : 0.9, n ? 220 : 90, n ? 0.76 : 1);
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    const v = world.view,
      tall = v.y < -200;
    draw(sky, tall ? 760 : v.x + v.w - 960, tall ? -560 : -250, { px: 0, py: 0, sz: -4000, z: -4000, fog: 0, em: 1.4, al: 0.9 });
    draw(cross, tall ? 690 : v.x + v.w * 0.24, tall ? -430 : -330, { px: 0, py: 0, sz: -4000, z: -4000, fog: 0, em: 1.5 });
    drawStar();
    draw(far, 960, 140, { py: 0, sz: -4000, z: -4000, fog: 0.12, em: 1 });
  },
  lights(add, t, fl) {
    for (const house of [blue, barn]) house.lights(add, t, fl);
    // far off, one light does for all the windows of a house
    add(orange.wx(85), 50 * orange.k, orange.z + 20, 200, [1.6, 0.8, 0.29].map(c => c * orange.lit));
    light.lights(add, fl);
  },
  mood(m, t, dt) {
    for (const thing of [...houses, light, pewen, young]) thing.tick(dt);
    wing.calls = Math.max(0, (wing.calls || 0) - dt);
    m.aurora = 0;
    m.amb = [0.028, 0.042, 0.078];
    m.moon = [0.07, 0.102, 0.152];
    m.fog = [0.02, 0.032, 0.06];
    m.s0 = [0.002, 0.006, 0.02];
    m.s1 = [0.016, 0.034, 0.074];
  },
  sky: (x, y) => (y < 440 ? 'star' : ''),
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { around: [{ z: barn.z, ends: [wing.x - 65 * wing.k, barn.ends[1]] }] }) }, // the goat's wing is part of the barn
    rider: { odds: 2.6, start: rider },
    snowshoes: { odds: 2.6, start: snowshoes },
    fox: { odds: 2, start: () => fox(-90, [0.3, 0.6], GRAY) },
    owl: { odds: 1.6, start: () => owl(barn, [barn.wx(75), 206 * barn.k], HORNED) },
    star: { odds: 1.6, start: at => shootingStar({ low: 150, ...at }) },
    shed: { odds: 1.6, start: () => slideOff(houses) }
  }
};
