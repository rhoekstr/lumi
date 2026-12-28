// The low bank of a lake in the Kashmir Valley about a hundred years ago, on a winter night with a full moon. Everything
// special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, any, calm, clamp, ease, mix, scaleAt } from '../engine/stage.js';
import { Lamp, standIn } from '../engine/things.js';
import { dent, puff } from '../engine/snowfield.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { did } from '../engine/did.js';
import { world } from '../engine/world.js';
import { afloat, sail } from '../kit/afloat.js';
import { putOut, relight } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { haze, peaks } from '../kit/hills.js';
import { House, longWall, slideOff } from '../kit/house.js';
import { hungLantern, lantern } from '../kit/lantern.js';
import { Actor, crossing, handsUp, live, pausing, person, visit } from '../kit/people.js';
import { boardLegs, mapBoard, mapFeet, mapLamp, noticeBoard, standBoard, standMap } from '../kit/props.js';
import { meltAway } from '../kit/shore.js';
import { comeAndGo, drawStar, shootingStar } from '../kit/sky.js';
import { dice, heap, lip } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { birch, sift } from '../kit/trees.js';
import notices from './srinagar-notices.js';

let far, moon, feet, boat, plank, old, doonga, post, postLamp, doorLamp, mail, board, sign, signLamp;
let houses = [],
  row = [], // the houseboats along the far shore, with the light of their windows on a sheet each
  things = [],
  lamps = [],
  bright = 0; // from 0 to 1, when the moon is at its strongest
const parts = {};
const WALNUT = '#6d4630',
  CARVED = '#9a6a45',
  TIMBER = '#463226',
  PAPER = ['#d99a52', '#f8cf90', '#ffe6bd'], // lamplight through paper, from the top down
  MOON = [1370, 144];
const water = { y: 424, to: 573, z: -612 };

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [860, -600],
    [900, -420],
    [1010, -60],
    [1060, 300],
    [1030, 1150]
  ],
  [
    [930, -330],
    [1200, -270],
    [1420, -260]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.8 + drifts(houses, x, z) * 0.6 + mounds(feet, x, z) * 0.8;

/* ---------- Across the lake ---------- */
function mountains() {
  const R = dice(61);
  far = new Sheet(2080, 440, { ss: 1.1 });
  peaks(far, [[-20, 236], [90, 196], [200, 214], [330, 150], [430, 182], [540, 128], [640, 164], [760, 104], [850, 138], [960, 70], [1050, 122], [1170, 162], [1270, 204], [1360, 208], [1460, 172], [1560, 194], [1660, 172], [1800, 236], [1960, 250], [2100, 260]], R); // prettier-ignore
  haze(far, 210, 0.5);
  // the foot of the mountains, too low and too steep to stay white
  let d = 'M0 440V338';
  for (let x = 0; x <= 2080; x += 40) d += `L${x} ${(338 + 16 * Math.sin(x / 170) + 9 * Math.sin(x / 61)).toFixed(0)}`;
  far.fill(path(d + 'V440Z'), '#56608f', -990, 0, 0.3);
  for (let i = 0; i < 190; i++) far.wash(oval(R(2080), R(346, 398), R(8, 42), R(1.5, 5), R(-0.5, 0.5)), i % 3 ? 'rgba(186,200,240,.2)' : 'rgba(26,30,70,.28)'); // prettier-ignore
  // the hill that comes down to the lake on the right
  const hill = path('M1440 440Q1590 372 1700 268Q1790 184 1900 164Q2000 150 2080 138V440Z');
  far.fill(hill, '#465080', -980, -0.3, 0.3);
  far.within(hill, () => {
    for (let i = 0; i < 150; i++) {
      const x = R(1460, 2080);
      far.wash(oval(x, R(150, 430), R(12, 46), R(2, 7), -0.62), i % 3 ? 'rgba(190,204,244,.3)' : 'rgba(26,30,66,.3)');
    }
  });
  // the far shore, with thin poplars standing in rows
  far.fill(path('M0 440V404Q500 396 1000 402T2080 398V440Z'), '#8996c4', -970, 0, 0.6);
  for (let x = 0; x < 2080; x += R(9, 46)) {
    const high = R(22, 54);
    far.ink(path(`M${x} 408q${R(-2, 2)} ${-high * 0.5} 0 ${-high}`), R(1.6, 3), 'rgba(36,40,78,.75)');
    far.ink(path(`M${x - 2.4} 400V${408 - high * 0.75}M${x + 2.4} 402V${408 - high * 0.7}`), 1, 'rgba(120,134,190,.45)');
  }
  // the long line of boats, each with its row of windows
  parts.row = row = [];
  for (let x = 20, i = 0; x < 2060; i++) {
    const w = R(58, 128),
      y = 424;
    far.fill(box(x, y - 17, w, 18, 1), '#3f3348', -960, 0, 0.1);
    far.fill(box(x - 3, y - 21, w + 6, 5, 2), '#c6d1ee', -959, 0, 0.8);
    far.fill(box(x - 4, y - 3, w + 8, 4, 1), '#2b2539', -959);
    const glow = new Sheet(w, 18, { ss: 1.6 });
    for (let u = 6; u < w - 8; u += 9) if (R() < 0.45) glow.fill(box(u, 6, 4, 6, 1), '#ffc26a', 0, 0, 0, ['#ffb552', '#e8924a', '#ffcf8a'][(R() * 3) | 0]);
    row.push({ sheet: glow, x: x - 80, y: y - 17, w });
    x += w + (R() < 0.4 ? R(60, 190) : R(8, 30));
  }
  moon = new Sheet(420, 420, { ss: 1.4 });
  for (const [layer, rgb, strong] of [[moon.a, '196,208,244', 0.3], [moon.e, '150,168,226', 0.42]]) {
    const g = layer.createRadialGradient(210, 210, 26, 210, 210, 206);
    g.addColorStop(0, `rgba(${rgb},${strong})`);
    g.addColorStop(0.3, `rgba(${rgb},${strong * 0.3})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    layer.fillStyle = g;
    layer.fill(oval(210, 210, 206));
  }
  moon.fill(oval(210, 210, 33), '#f2efe2', 0, 0, 0, '#fff7e2');
  for (const [x, y, w, h] of [[-9, -11, 11, 8], [7, -6, 8, 7], [-13, 4, 8, 10], [10, 11, 7, 5]]) for (const c of [moon.a, moon.e]) { c.fillStyle = 'rgba(150,152,176,.3)'; c.fill(oval(210 + x, 210 + y, w, h, 0.3)); } // prettier-ignore
}
const across = (x, y) => row.find(q => x > q.x - 8 && x < q.x + q.w + 8 && y > q.y - 24 && y < q.y + 26);

/* ---------- The houseboat ---------- */
// Long and low, with an open porch at the end and a gangplank to the bank. Snow on its roof weighs it down, so when the roof
// is cleared it rises a little, and its lamps rise with it
class Houseboat extends House {
  constructor(o) {
    super({ w: 780, side: 0, hh: 112, gable: 34, snow: 14, sag: 0.35, door: 676, walls: () => 0, ...o });
    this.k = 0.65;
    this.load = 1; // how much of the snow is still on its roof, and how far it has risen for the rest
    this.light = 0;
    this.next = 0;
    afloat(this, 531);
    this.low = this.up;
    this.afloat = 0; // it draws its own reflection, which has to end where the ice begins
    this.mirror = new Sheet(this.cw, this.ch, { ss: 1.6 });
    for (const layer of ['a', 'g', 'e']) this.mirror[layer].drawImage(this.sheet[layer].canvas, 0, 0, this.cw, this.ch);
    const fade = this.mirror.a.createLinearGradient(0, this.oy - 74, 0, this.oy - 26);
    fade.addColorStop(0, '#000');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    // the water's own color is mixed in here, so that the lights of a boat passing behind do not shine through
    for (const [layer, deep] of [[this.mirror.a, 'rgba(38,46,104,.34)'], [this.mirror.e, 'rgba(0,0,0,.34)']]) {
      layer.globalCompositeOperation = 'destination-out';
      layer.fillStyle = fade;
      layer.fillRect(0, 0, this.cw, this.oy);
      layer.globalCompositeOperation = 'source-atop';
      layer.fillStyle = deep;
      layer.fillRect(0, 0, this.cw, this.ch);
      layer.globalCompositeOperation = 'source-over';
    } // prettier-ignore
  }
  draw() {
    draw(this.mirror, this.x, this.y, { px: this.px, py: this.py, k: this.k, sz: this.z, em: this.em, fog: 0, clip: 0, under: 1, sway: 0.004 }); // prettier-ignore
    super.draw();
  }
  body() {
    const { w, hh, z } = this,
      s = this.sheet,
      P = (u, v) => this.pt(u, v),
      R = dice(31),
      porch = 640;
    // the hull slopes in to the water
    s.fill(poly(P(-18, 6), P(w + 18, 6), P(w + 2, -14), P(-2, -14)), '#3a2a24', z, 0, 0);
    // walls of upright panels, with a band of carving below the windows and another above them
    s.fill(poly(P(0, 4), P(porch, 4), P(porch, hh), P(0, hh)), WALNUT, z, 0, 0.05);
    for (let u = 0; u < porch; u += 16) s.fill(box(...P(u, 46), 14, 40, 1), R() < 0.5 ? '#744c34' : '#66412d', z + 1, R(-0.1, 0.1), 0.1); // prettier-ignore
    for (let u = 8; u < porch; u += 16) {
      const [x, y] = P(u - 1, 27);
      s.ink(path(`M${x} ${y - 13}l5 13l-5 13l-5 -13z`), 1.3, 'rgba(222,170,120,.4)');
    }
    for (const v of [47, 102]) s.fill(box(...P(0, v), porch, 5, 1), CARVED, z + 3, 0, 0.3);
    // the porch: a back wall in shadow, the door, a floor, and thin posts with scalloped arches between them
    s.fill(poly(P(porch, 4), P(w - 6, 4), P(w - 6, hh), P(porch, hh)), '#4a3126', z - 10, 0, 0);
    for (let u = porch + 12; u < w - 8; u += 13) s.ink(poly(P(u, 6), P(u, hh)), 1.4, 'rgba(16,8,14,.45)');
    for (const q of this.win) this.window(s, q, z);
    this.doorway(s);
    const posts = [porch + 2, porch + 30, porch + 92, w - 8];
    posts.forEach((u, i) => {
      s.fill(box(...P(u - 3, hh), 7, hh - 2, 2), CARVED, z + 12, 0, 0.15);
      for (const v of [30, 84]) s.fill(box(...P(u - 5, v), 11, 5, 1), '#b07c50', z + 13, 0, 0.3);
      const to = posts[i + 1];
      if (!to) return;
      // the arch, cut in round bites, and the railing, except where people go through
      const n = Math.round((to - u) / 11),
        step = (to - u) / n;
      let d = `M${P(u, hh)}L${P(u, 88)}`;
      for (let j = 0; j < n; j++) {
        const lift = v => 88 + 16 * Math.sin((v / n) * Math.PI);
        d += `Q${P(u + (j + 0.5) * step, lift(j + 0.5) + 9)} ${P(u + (j + 1) * step, lift(j + 1))}`;
      }
      s.fill(path(d + `L${P(to, hh)}Z`), CARVED, z + 11, 0, 0.1);
      if (i === 1) return;
      for (const v of [36, 8]) s.fill(box(...P(u, v), to - u, 4, 1), '#b07c50', z + 12, 0, 0.3);
      for (let v = u + 7; v < to - 2; v += 8) s.line(poly(P(v, 34), P(v, 8)), 2.6, CARVED, z + 11);
    });
    s.fill(box(...P(-16, 5), w + 32, 7, 2), '#7d5238', z + 14, 0, 0.35); // the edge of the deck, over the foot of the door
    // the fringe of cut wood under the roof
    for (let u = -8; u < w + 8; u += 11) s.fill(path(`M${P(u, hh + 2)}h11v5q-5.5 11 -11 0z`), '#a87449', z + 15, 0, 0.1);
    s.fill(poly(P(-14, hh + 2), P(w + 14, hh + 2), P(w + 14, hh + 9), P(-14, hh + 9)), '#5b3c2c', z + 16, 0, 0.3);
    this.shape = { slope: [P(20, hh + 38), P(w - 20, hh + 38), P(-16, hh + 6), P(w + 16, hh + 6)] };
  }
  window(s, [u, v, ww, wh], z) {
    const [x, y] = this.pt(u, v + wh),
      n = Math.round(ww / 26),
      step = ww / n;
    s.fill(box(x - 4, y - 5, ww + 8, wh + 8, 2), CARVED, z + 3, 0, 0.1);
    for (let i = 0; i < n; i++) {
      const a = x + i * step + 2,
        b = step - 4,
        g = s.e.createLinearGradient(0, y, 0, y + wh);
      this.glass.forEach((color, j) => g.addColorStop(j / 2, color));
      s.fill(path(`M${a} ${y + wh}V${y + 9}Q${a + b / 2} ${y - 5} ${a + b} ${y + 9}V${y + wh}Z`), '#5a3a1c', z + 4, 0, 0, g);
      for (const c of [s.a, s.e]) {
        c.fillStyle = '#a4482c'; // a curtain drawn to one side
        c.fill(path(`M${a} ${y + 7}Q${a + b * 0.5} ${y + 12} ${a + b * 0.22} ${y + wh}H${a}Z`));
      }
      s.fill(box(a, y + wh * 0.4, b, 2), CARVED, z + 5);
    }
  }
  // lower than on land, since the floor of the porch is at the water
  leaf(s, x, y, w, h, open) {
    super.leaf(s, x, y + 6, w, h - 6, open);
  }
  roof() {
    const s = this.sheet,
      { z, w, snow, shape } = this,
      [a, b, c, d] = shape.slope,
      roll = dice(77);
    s.fill(poly(a, b, d, c), '#5b3c2c', z - 4, 0, 0.6);
    lip(s, [{ line: [[c[0] - 2, c[1]], [d[0] + 2, d[1]]], z: z + 16, side: 0, sag: this.sag }], snow, roll); // prettier-ignore
    s.fill(poly([a[0], a[1] - 4], [b[0], b[1] - 4], [d[0], d[1] - snow * 0.7], [c[0], c[1] - snow * 0.7]), SNOW, z - 3, 0, 0.8); // prettier-ignore
    for (let i = 0; i < 26; i++) {
      const [x, y] = this.pt(roll(20, w - 20), this.hh + roll(18, 34));
      s.tint(oval(x, y, roll(20, 60), roll(2, 4)), 'rgba(120,140,200,.12)');
    }
  }
  tick(dt) {
    super.tick(dt);
    if ((this.next -= dt) < 0) {
      this.next = 0.5;
      const { mask, sheet } = this,
        cover = sheet.over.cover().a;
      let all = 0,
        left = 0;
      if (!mask.full) for (let i = 0; i < cover.length; i++) if (cover[i] > 90) ((all += 255), (left += mask.d[i])); // prettier-ignore
      this.load = all ? left / all : 1;
    }
    this.light += (1 - this.load - this.light) * Math.min(1, dt * 0.9);
    this.up = this.low + 9 * this.light + (calm ? 0 : 0.8 * Math.sin(world.time * 0.7));
  }
}

/* ---------- The old houses ---------- */
const FILL = ['#b9806a', '#c79274', '#dcc0a0', '#ab6c58', '#cfa988'];
// A wooden frame with braces, filled in with small brick and mud. `at(a, v)` is a point on the wall
function patchwork(s, at, [a0, v0, a1, v1], [across, up], z, side, R) {
  const cell = (i, j) => at(a0 + ((a1 - a0) * i) / across, v0 + ((v1 - v0) * j) / up);
  for (let i = 0; i < across; i++)
    for (let j = 0; j < up; j++) {
      s.fill(poly(cell(i, j), cell(i + 1, j), cell(i + 1, j + 1), cell(i, j + 1)), FILL[(R() * 5) | 0], z, side, 0.05);
      for (let q = 0.25; q < 1; q += 0.25) s.ink(poly(cell(i, j + q), cell(i + 1, j + q)), 0.9, 'rgba(255,226,196,.13)');
    }
  for (let i = 0; i < across; i++)
    for (let j = 0; j < up; j++) {
      const lean = (i + j) % 2;
      s.line(poly(cell(i + lean, j), cell(i + 1 - lean, j + 1)), 3, TIMBER, z + 2, side, 0.1);
    }
  for (let i = 0; i <= across; i++) s.line(poly(cell(i, 0), cell(i, up)), 4, TIMBER, z + 3, side, 0.1);
  for (let j = 0; j <= up; j++) s.line(poly(cell(0, j), cell(across, j)), 4.5, TIMBER, z + 3, side, 0.25);
}
// Brick piers tied by flat timbers below, and the light frame above. An upper room leans out over the door
function walls(house, s, R) {
  const { w, side, hh, z, floor, bay } = house,
    P = (u, v) => house.pt(u, v);
  longWall(house, s);
  for (let v = 14; v < floor; v += 5) for (let u = R(8); u < w - 10; u += 12) if (R() < 0.45) s.wash(box(...P(u, v + 4), 10, 4), R() < 0.5 ? 'rgba(255,176,120,.16)' : 'rgba(50,18,26,.2)'); // prettier-ignore
  s.fill(poly(P(-4, -10), P(w + 1, -10), P(w + 1, 14), P(-4, 14)), '#77757f', z + 3, 0, 0.2);
  for (let u = 6; u < w; u += R(16, 30)) s.ink(poly(P(u, -4), P(u + R(-3, 3), 14)), 1.4, 'rgba(14,14,28,.5)');
  for (const v of [48, floor - 3]) s.fill(box(...P(-2, v + 5), w + 4, 5, 1), TIMBER, z + 3, 0, 0.3);
  patchwork(s, P, [2, floor + 4, w - 2, hh], [Math.round(w / 34), 2], z + 1, 0, R);
  const S = (t, v) => house.onSide(t, v);
  for (let v = 10; v < floor; v += 6) s.ink(poly(S(0, v), S(1, v)), 0.9, 'rgba(255,226,196,.1)');
  patchwork(s, S, [0.02, floor, 0.98, hh], [3, 2], z - 28, 0.72, R);
  s.line(poly(P(w + side * 0.5, hh + house.gable * 0.8), P(w + side * 0.5, hh + side * 0.05)), 4, TIMBER, z - 26, 0.72);
  if (!bay) return;
  const [a, b] = bay;
  for (const u of [a + 6, (a + b) / 2, b - 6]) s.line(poly(P(u, floor + 2), P(u + 2, floor - 22)), 5, '#6a4c36', z + 8, 0, 0.1);
  s.shade(poly(P(a - 4, floor - 4), P(b + 4, floor - 4)), 14, 'rgba(10,8,26,.35)');
  s.fill(poly(P(a, floor), P(b, floor), P(b, hh - 4), P(a, hh - 4)), '#7a5439', z + 12, 0, 0.1);
  s.fill(box(...P(a - 4, floor + 6), b - a + 8, 7, 1), CARVED, z + 14, 0, 0.35);
  for (let u = a + 6; u < b - 4; u += 12) {
    const [x, y] = P(u, floor + 15);
    s.ink(path(`M${x} ${y - 6}l5 6l-5 6l-5 -6z`), 1.4, 'rgba(232,186,134,.6)');
  }
}
// What is hung out to dry for the winter: ropes of red chilies, and rings of gourd on long threads
function winterString(long, gourd) {
  const s = new Sheet(24, long + 12, { ss: 2 }),
    R = dice(long),
    dark = new Sheet(24, long + 12, { ss: 1 });
  s.line(path(`M12 0v${long}`), 1.4, '#6b533c');
  if (gourd)
    for (let v = 8; v < long; v += 6.5) {
      s.line(oval(12 + R(-1.5, 1.5), v, 7, 2.6), 4, R() < 0.5 ? '#edcfae' : '#d9a878', 9, R(-0.2, 0.2), 0.3, 'rgba(226,150,96,.3)');
    }
  else
    for (let v = 4; v < long; v += 3.4) {
      const to = v % 2 > 1 ? 1 : -1;
      s.line(path(`M12 ${v}q${to * 5} 1 ${to * R(4, 7)} 8`), 3.8, R() < 0.5 ? '#b81a0c' : '#d8341c', 9, to * 0.3, 0.2, 'rgba(200,36,14,.35)');
    }
  dark.fill(box(7, 2, 10, long, 5), '#1a0e18');
  return { s, dark, a: 0, v: 0 };
}
// [along the wall, up it, how long, rings of gourd or not]
const HUNG = [[72, 160, 56], [84, 163, 70], [95, 160, 60, 1], [216, 162, 74], [227, 160, 62, 1], [237, 162, 40]]; // prettier-ignore
// The big house, with them on its front. A tap swings them all, and their shadows on the wall
class Larder extends House {
  constructor(o) {
    super(o);
    this.strings = HUNG.map(([u, v, long, gourd]) => ({ u, up: v, ...winterString(long, gourd) }));
    const act = () => this.swing();
    for (const [from, to] of [[64, 103], [208, 245]]) this.spots.unshift({ box: [...this.pt(from, 164), to - from, 80], act }); // prettier-ignore
  }
  swing() {
    this.strings.forEach((s, i) => (s.v = 3.2 + 0.5 * Math.sin(i * 2.3)));
    did('stores');
  }
  tick(dt) {
    super.tick(dt);
    for (const s of this.strings) {
      s.v += (-s.a * 26 - s.v * 0.8) * dt;
      s.a += s.v * dt;
    }
  }
  extra() {
    super.extra();
    for (const { s, dark, a, u, up } of this.strings) {
      const at = [this.wx(u), this.y - up * this.k],
        o = { k: this.k, py: 0, sz: this.z + 10, fog: 0.1 };
      draw(dark, at[0] + 5 * this.k, at[1] + 3 * this.k, { ...o, rot: a * 1.25, al: 0.38, z: this.z + 1 });
      draw(s, ...at, { ...o, rot: a });
    }
  }
}
function buildHouses() {
  const wood = { side: '#a06a56', front: '#ab705a', trim: TIMBER, frame: '#6b4d38', roof: '#4d4a38', door: '#a87a54' };
  boat = new Houseboat({
    x: 372,
    z: -611.5,
    glass: ['#c97a30', '#ffbe64', '#ffdc98'],
    win: [[22, 54, 78, 42], [146, 54, 78, 42, 0], [270, 54, 78, 42, 0], [394, 54, 78, 42], [518, 54, 78, 42, 0]],
    col: { door: '#7d5236', trim: CARVED }
  }); // prettier-ignore
  old = new Larder({
    x: 1236, z: -350, long: 1, w: 244, side: 130, hh: 190, gable: 60, floor: 90, bay: [104, 206], walls, lattice: 1,
    glass: PAPER, snow: 18, door: 130, chimney() {},
    win: [[24, 26, 34, 44], [80, 26, 30, 44, 0], [208, 26, 26, 44, 0], [24, 112, 36, 46, 0], [114, 114, 38, 48], [160, 114, 38, 48, 0]],
    col: wood
  }); // prettier-ignore
  houses = [
    old,
    new House({
      x: 262, z: -330, flip: 1, long: 1, w: 190, side: 110, hh: 146, gable: 52, floor: 78, walls, lattice: 1,
      glass: PAPER, snow: 17, door: 108, chimney() {},
      win: [[26, 24, 34, 42], [28, 94, 36, 34, 0], [112, 94, 36, 34, 0]],
      col: wood
    }),
    boat
  ]; // prettier-ignore
  // the roofs are earth, and what grew on them last summer still stands
  for (const h of [old, houses[1]]) {
    const R = dice(h.w),
      [a, b, c, d] = h.shape.slope;
    for (let i = 0; i < 46; i++) {
      const p = R(0.04, 0.96),
        q = R(0.1, 0.9),
        [x, y] = [0, 1].map(n => mix(mix(a[n], b[n], p), mix(c[n], d[n], p), q));
      h.sheet.ink(path(`M${x} ${y - 6}q${R(-2, 2)} -8 ${R(-6, 6)} ${-R(10, 22)}`), 1.3, 'rgba(150,124,84,.9)');
    }
  }
}

/* ---------- Things on the bank ---------- */
function buildParts() {
  const R = dice(43);
  parts.hung = hungLantern();
  {
    // where the lake ends: a thin shelf of ice, and the snow of the bank over its near edge
    const s = (parts.shelf = new Sheet(1960, 90, { ss: 1.4 }));
    let d = 'M0 80V35';
    for (let x = 0; x < 1960; x += R(26, 74)) d += `L${x} ${(35 + 7 * Math.sin(x / 140) + R(-5, 5)).toFixed(0)}`;
    s.fill(path(d + 'L1960 35V80Z'), '#7f92c4', 0, 0, 0.85);
    for (let i = 0; i < 70; i++) {
      const x = R(1960);
      s.ink(path(`M${x} ${R(44, 60)}l${R(-30, 30)} ${R(4, 14)}`), 1.2, i % 2 ? 'rgba(222,232,255,.45)' : 'rgba(34,44,92,.35)');
    }
    let bank = 'M0 80V60';
    for (let x = 0; x < 1960; ) bank += `Q${x + 30} ${R(52, 58)} ${(x += R(40, 90))} ${R(57, 64)}`;
    s.fill(path(bank + 'V80Z'), '#f4f7ff', 20, 0, 0.9);
    meltAway(s, 62, 78);
  }
  {
    // the plank from the porch down to the bank
    const s = (parts.plank = new Sheet(96, 100, { ss: 2, snow: 1 }));
    s.fill(poly([30, 2], [62, 2], [90, 100], [5, 100]), '#7d5a40', 2, 0, 0.7);
    for (let y = 9; y < 100; y += 9) s.line(path(`M${30 - y * 0.24} ${y}H${62 + y * 0.27}`), 2.6, '#a47a56', 4, 0, 0.5);
    for (const [x, to] of [[30, 5], [62, 90]]) s.line(path(`M${x} 2L${to} 100`), 3.4, SNOW, 5, 0, 0.8);
  }
  {
    // an older boat of planks and matting, where a family lives
    const s = (parts.doonga = new Sheet(300, 111, { ss: 1.8, snow: 1 }));
    s.fill(path('M2 88Q30 106 66 111H240Q276 106 298 86Q270 97 236 97H64Q30 97 2 88Z'), '#4a3629', 3, 0, 0.1);
    s.fill(box(54, 62, 192, 36, 1), '#7c6248', 0, 0, 0.05);
    for (let x = 58; x < 244; x += 7) s.ink(path(`M${x} 62V97`), 1.2, 'rgba(36,22,18,.4)');
    for (const x of [78, 150, 206]) s.fill(box(x, 72, 17, 14, 1), '#5a3a1c', 2, 0, 0, '#ffbe6a');
    for (const x of [86, 158, 214]) s.fill(box(x, 72, 1.6, 14), '#5b4634', 3);
    s.fill(poly([50, 66], [60, 44], [240, 44], [250, 66]), '#6e5a42', 5, 0, 0.5);
    lip(s, [{ line: [[49, 66], [251, 66]], z: 6, side: 0, sag: 0.35 }], 13, R);
    s.fill(poly([50, 57], [62, 37], [238, 37], [250, 57]), SNOW, 6, 0, 0.76);
  }
  {
    // a mooring post with an arm for a lantern
    const s = (parts.post = new Sheet(120, 280, { ss: 1.8, snow: 1 }));
    s.fill(path('M20 276L22 16Q30 8 38 16L41 276Z'), '#5d4a3d', 0, 0, 0.1);
    for (let i = 0; i < 9; i++) s.ink(path(`M${R(23, 37)} ${R(20, 200)}v${R(20, 60)}`), 1.4, 'rgba(18,12,16,.4)');
    for (const y of [168, 176, 184]) s.line(path(`M20 ${y}Q30 ${y + 6} 41 ${y}`), 5, '#a08a66', 4, 0, 0.3); // a rope around it
    s.line(path('M36 42H96'), 6, '#6b5646', 3, 0, 0.4);
    s.line(path('M37 74Q56 70 68 44'), 4.5, '#5d4a3d', 2, 0, 0.2);
    s.line(path('M90 44v10'), 2, '#2b2826', 3);
    s.line(path('M44 37H96'), 5, SNOW, 4, 0, 0.8);
    s.fill(path('M18 18Q18 4 30 4T42 18Q30 23 18 18Z'), SNOW, 5, 0, 0.7);
  }
  {
    // a red iron box for letters, round, chained to a short post
    const s = (parts.mail = new Sheet(110, 176, { ss: 2.4, snow: 1 }));
    s.fill(path('M66 172L67 52Q74 46 81 52L83 172Z'), '#5d4a3d', -2, 0, 0.1);
    s.fill(path('M18 156V58Q18 36 43 36T68 58V156Q43 166 18 156Z'), '#a8322c', 2, 0, 0.1);
    s.fill(path('M24 152V60Q26 46 36 42Q30 60 31 155Z'), '#c4483a', 3, -0.6, 0.1);
    s.fill(path('M56 154V48Q68 50 68 62V154Q62 158 56 154Z'), '#7c2226', 3, 0.7, 0.1);
    for (const y of [60, 146]) s.line(path(`M18 ${y}Q43 ${y + 8} 68 ${y}`), 4, '#8f2a28', 5, 0, 0.4);
    s.fill(box(28, 74, 30, 6, 2), '#1c1014', 5);
    s.line(path('M25 71Q43 76 61 71'), 3, '#c4483a', 6, 0, 0.5);
    s.fill(box(31, 92, 24, 18, 1), '#e9e2d2', 5, 0, 0.1);
    s.ink(path('M34 97h18M34 101h18M34 105h11'), 1.2, 'rgba(70,60,70,.6)');
    for (let x = 60; x < 84; x += 5) s.ink(oval(x, 122 + (x % 2) * 2, 3, 2), 1.4, '#777b86');
    s.fill(path('M14 46Q16 24 43 23T72 46Q43 54 14 46Z'), SNOW, 6, 0, 0.7);
    heap(s, 74, 50, 20, 7);
  }
  {
    // a small boat turned over for the winter
    const s = (parts.upturned = new Sheet(280, 96, { ss: 1.8, snow: 1 }));
    s.fill(path('M8 88Q20 54 70 40H206Q254 52 272 86Q140 98 8 88Z'), '#6b5140', 2, 0, 0.2);
    for (const v of [0, 13, 26]) s.ink(path(`M${16 + v * 0.7} ${82 - v}Q140 ${92 - v} ${264 - v * 0.7} ${80 - v}`), 1.8, 'rgba(24,14,14,.5)'); // prettier-ignore
    s.fill(path('M30 62Q44 32 78 26Q140 14 204 26Q240 34 252 62Q214 50 190 58Q160 48 132 58Q104 48 82 58Q58 50 30 62Z'), SNOW, 8, 0, 0.72); // prettier-ignore
  }
  {
    // dry reeds at the edge of the lake
    const s = (parts.reeds = new Sheet(150, 120, { ss: 1.8, snow: 1 }));
    for (let i = 0; i < 34; i++) {
      const x = 75 + R(-1, 1) * 46,
        lean = R(-16, 16),
        high = R(50, 104);
      s.line(path(`M${x} 118Q${x + lean * 0.2} ${118 - high * 0.6} ${x + lean} ${118 - high}`), 1.9, i % 3 ? '#a08a5e' : '#7d6a4a', i % 5, 0, 0.1); // prettier-ignore
      if (i % 4 === 0) s.line(path(`M${x + lean} ${118 - high}q${lean * 0.3} 8 ${lean * 0.6} 13`), 4.6, i % 8 ? '#8a7350' : SNOW, 5, 0, 0.5); // prettier-ignore
    }
    heap(s, 75, 116, 110, 9);
  }
  {
    // a poplar, bare, with every branch held up close
    const s = (parts.poplar = new Sheet(100, 470, { ss: 1.4, snow: 1 }));
    s.line(path('M50 468Q48 240 51 40'), 8, '#8d8790', 0, 0.1, 0.1);
    for (let i = 0; i < 74; i++) {
      const v = R(0.12, 1) ** 0.8,
        y = 440 - v * 400,
        out = R(-1, 1) * 30 * (1.15 - v * 0.8),
        long = R(40, 84) * (1.2 - v * 0.6);
      s.line(path(`M50 ${y}Q${50 + out * 0.8} ${y - long * 0.3} ${50 + out} ${y - long}`), R(1, 2.6), i % 3 ? '#6b5f62' : '#8d8790', 1, 0, 0.1); // prettier-ignore
      if (i % 5 === 0) s.line(path(`M${50 + out * 0.5} ${y - long * 0.3}L${50 + out * 0.9} ${y - long * 0.7}`), 2, SNOW, 2, 0, 0.7); // prettier-ignore
    }
  }
  parts.chinar = birch(560, 520, 23, { bark: '#a59a92', twig: '#5c4a44', thick: 25, tall: 470 });
  parts.board = noticeBoard({ wood: '#6d4f3a', back: '#a88a64', snow: 12 });
  parts.legs = boardLegs('#4f3b30', R);
  parts.sign = mapBoard({ post: '#4f3b30', wood: '#7c5a40', snow: 18 });
  Object.assign(parts, snowman());
}

/* ---------- Visitors ---------- */
// A pheran is a loose wool gown for men and women alike. Theirs are plain
const LOOKS = [
  { long: 1, skin: '#b98058', coat: '#6d5847', coatD: '#54432f', mitten: '#b98058', scarf: '#8a7a68', hat: '#3f3a40', trouser: '#2b2726' }, // prettier-ignore
  { long: 1, skin: '#c08a62', coat: '#74777f', coatD: '#585b64', mitten: '#c08a62', scarf: '#8c3f34', hat: '#7a5a3e', trouser: '#25262c' }, // prettier-ignore
  { long: 1, skin: '#b07a54', coat: '#7a4038', coatD: '#5d2f2a', mitten: '#b07a54', scarf: '#c9b48c', hat: '#54483e', trouser: '#2a2424' } // prettier-ignore
];
// A friend with an apple. Touch them and they hold it out, but there is snow in it
function friend() {
  const s = live('friend', 170, 150),
    look = any(LOOKS),
    hold = handsUp();
  let cut = 0; // whether it is open, to show the snow in it
  const trip = crossing({
      sheet: s, z: -120, k: 0.86, speed: 40, hitW: 34, hitH: 126, tracks: [], steps: [[2, 4.4]], tone: 0.5,
      paint(t) {
        const { up } = hold,
          [x, y] = [98 + 20 * up, 84 - 16 * up];
        s.through([1, 0, 0, 1, 0, 8], () => {
          person(s, up > 0.3 ? 0 : t, { ...look, oneArm: 1 });
          s.line(path(`M72 64Q${84 + 4 * up} ${80 - 8 * up} ${x - 5} ${y + 2}`), 10, look.coatD, 5, 0.3);
          s.fill(oval(x - 2, y + 4, 6, 4.5), look.skin, 6, 0.2, 0.2);
          s.fill(oval(x + 1, y - 4, 7.5, 7), '#b8342a', 7, -0.2, 0.3);
          if (up > 0.5) {
            s.fill(oval(x + 1, y - 7, 6.5, 4.5), '#f4f7ff', 8, 0, 0.8); // cut open, and packed with snow
            s.fill(oval(x + 13, y - 1, 3.6, 6.4, 0.35), '#b8342a', 8, 0.3, 0.3); // the top of it, tipped back
            s.fill(oval(x + 11.4, y - 1.6, 2, 5, 0.35), '#f6ead0', 9, 0, 0.5);
          } else s.line(path(`M${x + 1} ${y - 10}q1 -5 4 -6`), 1.8, '#4a3626', 8);
        });
      }
    }), // prettier-ignore
    paused = pausing(trip, hold),
    [me] = trip.things();
  return {
    ...paused,
    step(t, dt) {
      if (hold.up > 0.6 && !cut) puff(me.x + (me.flip ? -30 : 30), 66, me.z + 4, 22, 70, 8);
      cut = hold.up > 0.6;
      return paused.step(t, dt);
    }
  };
}
// Someone comes up through the hatch in the roof and shovels it clear, and it all lands by the door
function shovel() {
  const [u, v] = [70, old.hh + 20],
    me = new Actor({ sheet: live('hatch', 150, 120), x: 0, z: old.z + 3, k: old.k, py: 92 / 120, sink: 0, hitW: 34, hitH: 70, tone: 1 }), // prettier-ignore
    look = any(LOOKS);
  let thrown = 0,
    out = 0;
  me.touch = me.onhit = () => (me.hop = 1);
  me.paint = t => {
    const s = me.sheet,
      swing = Math.sin(t * 4.2),
      y = 92 - 50 * out;
    s.clear();
    s.fill(poly([2, 88], [10, 74], [44, 74], [40, 90]), '#8a6d54', 0, 0, 0.6); // the lid, laid back on the snow
    s.fill(poly([40, 92], [46, 78], [96, 78], [94, 92]), '#2a1c1c', 0, 0, 0, '#d98a3e');
    s.within(box(0, 0, 150, 91), () => {
      const [ax, ay, lift] = [118 + swing * 8, y + 28 - swing * 20, swing > 0 ? 1 : 0];
      s.fill(path(`M48 ${y + 64}Q48 ${y + 16} 68 ${y + 11}Q90 ${y + 16} 90 ${y + 64}Z`), look.coat, 2, 0, 0.3);
      s.fill(oval(69, y, 11, 12), look.skin, 3, 0, 0.2);
      s.fill(path(`M57 ${y - 2}Q56 ${y - 17} 69 ${y - 17}T81 ${y - 2}Q69 ${y - 7} 57 ${y - 2}Z`), look.hat, 4, 0, 0.5);
      s.line(path(`M54 ${y + 40 + swing * 6}L${ax} ${ay}`), 3.6, '#c79a68', 5, 0, 0.4);
      s.fill(poly([ax - 2, ay - 9], [ax + 20, ay - 12], [ax + 21, ay + 7], [ax, ay + 8]), '#b08a5e', 6, 0, 0.4);
      if (lift) s.fill(path(`M${ax - 3} ${ay - 7}Q${ax + 8} ${ay - 24} ${ax + 22} ${ay - 10}Z`), SNOW, 7, 0, 0.8);
      for (const [u, v] of [[58, 38], [94, 33]]) s.line(path(`M${u < 70 ? 54 : 84} ${y + 21}Q${u + 2} ${y + 32} ${u} ${y + v - swing * (u - 60) * 0.12}`), 8, look.coatD, 6, 0, 0.3); // prettier-ignore
    });
    s.line(path('M38 92H96'), 5, '#8a6d54', 8, 0, 0.5);
  };
  return {
    step(t, dt) {
      out = ease(clamp(Math.min(t, 8 - t), 0, 1));
      me.hop = Math.max(0, me.hop - dt * 2);
      Object.assign(me, { x: old.wx(u + 34), up: v * old.k + 6 * Math.sin(me.hop * Math.PI) });
      if (t > 1.2 + thrown * 1.5 && thrown < 4) {
        thrown++;
        old.carve(old.wx(u + 82 + thrown * 9), me.y - 4, 34 * old.k);
        puff(old.wx(u + 90), (v - 20) * old.k, old.z + 24, 12, 60, 11);
        dent(old.wx(u + 96), old.z + 40, 30, -2.6);
        if (thrown === 4) old.shed();
      }
      return t < 8;
    },
    things: () => [me]
  };
}
// Whoever sits at the back and paddles, on one side of the boat
function paddler(s, x, y, look, t) {
  const pull = Math.sin(t * 1.9),
    lean = pull * 3;
  s.fill(path(`M${x - 13} ${y}Q${x - 15 + lean} ${y - 24} ${x + lean} ${y - 28}Q${x + 13 + lean} ${y - 24} ${x + 13} ${y}Z`), look.coat, 3, 0, 0.2); // prettier-ignore
  s.fill(oval(x + 2 + lean, y - 35, 7, 8), look.skin, 4, 0.2, 0.1);
  s.fill(path(`M${x - 6 + lean} ${y - 36}Q${x - 6 + lean} ${y - 46} ${x + 2 + lean} ${y - 46}T${x + 10 + lean} ${y - 37}Q${x + 2 + lean} ${y - 40} ${x - 6 + lean} ${y - 36}Z`), look.hat, 5, 0, 0.4); // prettier-ignore
  const [a, b] = [x + 14 + lean * 2, y - 16];
  s.line(path(`M${a - 4} ${b - 12}L${a + 12 - pull * 14} ${y + 14}`), 2.4, '#b08a5c', 7, 0, 0.3);
  s.fill(oval(a + 13 - pull * 15, y + 12, 4, 8, 0.2 - pull * 0.4), '#a07c50', 7, 0, 0.3);
  s.line(path(`M${x + 2 + lean} ${y - 22}Q${x + 10 + lean} ${y - 14} ${a} ${b}`), 6, look.coatD, 6, 0, 0.2);
}
// The side of a long low boat, and the rim along it
function hull(s, color, rim) {
  s.fill(path('M6 78Q26 92 70 95H172Q214 92 246 58Q222 79 176 82H66Q28 84 6 78Z'), color, 5, 0, 0.1);
  s.line(path('M8 78Q28 84 66 83H176Q222 80 245 59'), 3, rim, 6, 0, 0.5);
}
// A boat for passengers, with a cloth roof and a lantern in front. Touch it and whoever is under the roof waves
function shikara() {
  const s = live('shikara', 256, 95),
    [guest, back] = [any(LOOKS), any(LOOKS)],
    hands = handsUp();
  const paint = t => {
    const { up } = hands;
    paddler(s, 40, 82, back, t);
    for (const x of [92, 176]) s.line(path(`M${x} 82V40`), 2.6, '#7d5a3c', 0, 0, 0.1);
    s.fill(path('M104 70H170V84H104Z'), '#9c4a34', 1, 0, 0.3);
    s.fill(path('M118 82Q116 58 132 55Q148 58 147 82Z'), guest.coat, 2, 0, 0.2);
    s.fill(oval(133, 48, 7, 8), guest.skin, 3, 0.2, 0.1);
    s.fill(path('M125 47Q125 37 133 37T141 46Q133 43 125 47Z'), guest.hat, 4, 0, 0.4);
    if (up > 0.05) s.line(path(`M140 62Q150 ${62 - 6 * up} ${152 + 3 * Math.sin(t * 9) * up} ${66 - 18 * up}`), 5.5, guest.coatD, 5, 0, 0.2); // prettier-ignore
    hull(s, '#6d4c34', '#a87c52');
    s.ink(path('M70 89H176'), 1.6, 'rgba(236,190,130,.4)');
    for (const x of [88, 180]) s.line(path(`M${x} 84V38`), 3, '#8d6844', 6, 0, 0.1);
    s.fill(path('M78 40Q134 22 190 40L188 47H80Z'), '#a23c34', 7, 0, 0.5);
    for (let x = 84; x < 188; x += 8) s.fill(path(`M${x - 4} 46h8l-4 7z`), '#d9a441', 7, 0, 0.1);
    s.line(path('M82 37Q134 20 186 37'), 3, SNOW, 8, 0, 0.8);
    lantern(s, 192, 62, 0.4, 9);
  };
  return sail({
    sheet: s, paint, y: 514, k: 0.68, speed: 27, wake: [1.4, 60, 0.6],
    hitW: 118, hitH: 74, touch: hands.raise, tick: dt => hands.tick(dt)
  }); // prettier-ignore
}
// The flat little boat of somebody who grows things on the lake, on the way to the market before it is light
function grower() {
  const s = live('grower', 256, 95),
    look = any(LOOKS),
    R = dice(17),
    heaped = Array.from({ length: 34 }, () => [R(-1, 1), R(), R()]);
  let jolt = 0;
  const paint = t => {
    paddler(s, 46, 80, look, t);
    for (const [a, b, c] of heaped) {
      const x = 134 + a * 46,
        y = 80 - b * 24 * (1 - a * a) - jolt * 8 * c;
      if (c < 0.4) s.line(path(`M${x} ${y}q${a * 8} -8 ${a * 14} -12`), 5, c < 0.2 ? '#4d7a42' : '#3f6638', 2, 0, 0.3);
      else {
        s.fill(oval(x, y, 7, 6.4), '#e6dfe2', 3, 0, 0.3);
        s.fill(path(`M${x - 7} ${y - 1}Q${x} ${y - 13} ${x + 7} ${y - 1}Q${x} ${y - 4} ${x - 7} ${y - 1}Z`), '#8f4a78', 4, 0, 0.4);
      }
    }
    hull(s, '#5b4433', '#8d6c4c');
    lantern(s, 206, 70, 0.36, 9);
  };
  return sail({
    sheet: s, paint, y: 506, k: 0.62, speed: 31, wake: [1.4, 56, 0.5],
    hitW: 116, hitH: 66, touch: () => (jolt = 1), tick: dt => (jolt = Math.max(0, jolt - dt * 1.2))
  }); // prettier-ignore
}
// Two mallards. Touch them and they tip up, with only their tails above the water
function ducks() {
  const s = live('ducks', 150, 53),
    birds = [
      [104, { body: '#8d93a4', breast: '#5d3a2e', head: '#2f7058', ring: '#e8ecf4', bill: '#d2a83e', tail: '#e2e6ee' }],
      [44, { body: '#84694f', breast: '#94785a', head: '#8d7355', ring: '#8d7355', bill: '#b5803e', tail: '#a08a6c' }]
    ];
  let tipped = 0; // seconds
  const paint = t => {
    birds.forEach(([x, c], i) => {
      const y = 52 + Math.sin(t * 2.6 + i * 2) * 0.8;
      if (tipped > 0.2 * i && tipped < 2.4 - 0.3 * i) {
        const w = Math.sin(t * 11) * 2;
        s.fill(path(`M${x - 13} ${y}Q${x - 12} ${y - 18} ${x + w} ${y - 27}Q${x + 12} ${y - 16} ${x + 13} ${y}Z`), c.body, 1, 0, 0.3);
        s.fill(path(`M${x - 6 + w} ${y - 17}L${x + w} ${y - 30}L${x + 6 + w} ${y - 17}Z`), c.tail, 2, 0, 0.3);
        return;
      }
      s.fill(path(`M${x - 25} ${y - 11}Q${x - 14} ${y - 17} ${x + 4} ${y - 14}Q${x + 20} ${y - 12} ${x + 18} ${y}H${x - 16}Q${x - 22} ${y - 4} ${x - 25} ${y - 11}Z`), c.body, 1, 0, 0.35); // prettier-ignore
      s.fill(path(`M${x + 4} ${y - 14}Q${x + 22} ${y - 14} ${x + 18} ${y}H${x + 6}Z`), c.breast, 2, 0.3, 0.2);
      s.line(path(`M${x + 12} ${y - 11}Q${x + 14} ${y - 18} ${x + 13} ${y - 22}`), 8, c.head, 2, 0, 0.2);
      s.line(path(`M${x + 9} ${y - 14}h8`), 2.4, c.ring, 3);
      s.fill(oval(x + 15, y - 25, 7.4, 6.4), c.head, 3, 0.1, 0.4);
      s.fill(path(`M${x + 21} ${y - 26}l10 3l-10 3z`), c.bill, 3, 0, 0.3);
      s.wash(oval(x + 17, y - 26, 1.3), '#0d0b0c');
    });
  };
  return sail({
    sheet: s, paint, y: 553, k: 0.62, speed: 22, wake: [1.1, 30, 0.35], z: water.z + 0.8,
    hitW: 70, hitH: 40, touch: () => (tipped = 2.4), tick: dt => (tipped = Math.max(0, tipped - dt))
  }); // prettier-ignore
}

/* ---------- Putting it together ---------- */
function build() {
  things = [];
  mountains();
  buildHouses();
  buildParts();
  const O = standIn(things),
    trees = [
      [parts.chinar, 338, -470, 1],
      [parts.chinar, 1880, -290, 0.95],
      [parts.poplar, 1196, -560, 1],
      [parts.poplar, 1580, -520, 1.05],
      [parts.poplar, 1652, -560, 0.92]
    ].map(([sheet, x, z, k]) => O(sheet, x, z, { k: k * scaleAt(z), sink: 14, sway: 0.0014, bend: 0.03 }));
  O(parts.shelf, 960, -611, { k: 1, sink: 34, fog: 0.1, shadow: false, clip: 0 });
  for (const [x, z, k] of [[1010, -600, 1.1], [1076, -596, 0.9], [1552, -580, 1]]) O(parts.reeds, x, z, { k: k * scaleAt(z), sink: 8, sway: 0.004, bend: 0.05 }); // prettier-ignore
  doonga = afloat(O(parts.doonga, 1086, -611.9, { k: 0.56, solid: 1, touch: () => putOut(doonga) }), 498);
  plank = O(parts.plank, boat.wx(boat.door + 23), -604, { k: 0.66, sink: 12, solid: 1, shadow: false });
  O(parts.upturned, 606, -450, { k: 0.8 * scaleAt(-450), sink: 10, solid: 1 });
  post = O(parts.post, 0, -40, { px: 30 / 120, sink: 12, solid: 1, fog: 0 });
  mail = O(parts.mail, 0, -39, { px: 52 / 110, sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  board = standBoard(O, parts);
  sign = standMap(O, parts.sign, 1660);
  const hang = { sheet: parts.hung, py: 6 / 104, len: 50, grab: 34, range: 300 },
    porch = u => new Lamp({ ...hang, len: 20, grab: 20, k: 0.36, z: boat.z + 5, cast: 0, range: 190, color: [1.3, 0.7, 0.27], at: () => [boat.wx(u), boat.up + 98 * boat.k] }); // prettier-ignore
  postLamp = new Lamp({ ...hang, cast: 1, color: [1.5, 0.82, 0.31], at: () => [post.x + 60 * post.k, 226 * post.k] });
  doorLamp = new Lamp({ ...hang, len: 24, grab: 22, k: 0.42, z: old.z + 16, cast: 0, range: 230, color: [1.2, 0.68, 0.28], at: () => [old.wx(190), 92 * old.k] }); // prettier-ignore
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.15, 0.64, 0.25] })), postLamp, doorLamp, porch(656), porch(752)]; // prettier-ignore
  things.push(...houses);
  feet = [[post, 0], [mail, 0], ...mapFeet(sign), ...[-67, 67].map(d => [board.legs, d]), ...trees.map(t => [t, 0])];
}

/* ---------- The sticker, a kangri with the lake under its handle ---------- */
// The outlines of its lettering, in Marcellus
const NAME =
  'M247.1 610h-1.2q-.4-1.2-1.4-2.8-.9-1.6-2.5-3-1.5-1.4-3.8-2.3-2.2-.9-5.2-.9-2.7 0-4.7 .8-2.1 .8-3.5 2.3-1.4 1.5-2.1 3.5-.7 2-.7 4.5 0 3.9 2.2 7.5 2.2 3.6 5.5 7.1 3.4 3.5 7.3 7 3.8 3.5 7.2 7.2 3.3 3.8 5.5 7.9 2.2 4.2 2.2 8.9 0 3.6-1.2 7.2-1.2 3.6-3.8 6.4-2.6 2.8-6.6 4.6-4.1 1.8-9.6 1.8-3.2 0-6-.6-2.8-.6-5.2-1.4-2.3-.8-4.2-1.8-1.9-1-3.1-1.8l1.2-12.1h1.4q.6 2.5 2 4.9 1.3 2.3 3.3 4.1 2 1.8 4.6 2.8 2.6 1.1 5.6 1.1 2.8 0 5-.9 2.3-.8 3.8-2.3 1.6-1.5 2.5-3.6 .8-2.1 .8-4.5 0-3.5-1.2-6.4-1.3-2.9-3.3-5.6-2.1-2.6-4.7-5-2.6-2.5-5.3-5-2.8-2.5-5.4-5.1-2.6-2.6-4.6-5.6-2.1-3-3.3-6.4-1.3-3.4-1.3-7.5 0-4.4 1.7-7.8 1.7-3.5 4.4-6 2.8-2.4 6.3-3.7 3.5-1.3 7.2-1.3 2.7 0 5 .4 2.3 .4 4.2 1 1.8 .6 3.2 1.2 1.3 .6 2.2 1zM284.9 654.6q0 4.7 .2 8.1 .1 3.5 .3 6 .2 2.5 .5 4.2 .3 1.7 .6 2.9v.2h-13.1v-.2q.3-1.2 .6-2.9 .3-1.7 .5-4.2 .2-2.5 .3-5.9 .2-3.5 .2-8.2v-35.6q0-4.6-.2-8.1-.1-3.5-.3-6-.2-2.5-.5-4.2-.3-1.8-.6-2.9v-.2l2.3 .2q1 .1 2.3 .1 1.3 .1 2.7 .1 2.1 0 5.7-.6 3.7-.5 9.3-.5 5.3 0 9.7 1.4 4.5 1.5 7.7 4.2 3.3 2.7 5.2 6.7 1.8 4 1.8 9 0 3.9-1 7.3-1 3.4-2.9 6.1-1.8 2.7-4.4 4.8-2.5 2.1-5.7 3.6l19.2 26.9q1.4 2 2.6 3.5 1.3 1.5 2.4 2.6 1.1 1 2.2 1.7 1 .7 2.1 1.1v.2h-15.8q-.2-1-1.1-2.8-.9-1.7-2.1-3.4l-19.4-27.3q-1.2 .1-2.5 .2-1.2 .1-2.5 .1-1.6 0-3.1-.1-1.6-.1-3.2-.4zM284.9 638q1.5 .4 3 .5 1.6 .1 3 .1 4.1 0 7.5-1.2 3.4-1.2 5.8-3.7 2.3-2.5 3.6-6.3 1.4-3.7 1.4-8.8 0-4.1-1-7.4-.9-3.3-2.7-5.7-1.9-2.3-4.7-3.6-2.7-1.3-6.5-1.3-3.7 0-6 .4-2.2 .4-3.4 .8zM348.1 675.8q.3-1.2 .6-2.9 .2-1.7 .4-4.2 .3-2.5 .4-6 .1-3.4 .1-8.1v-35.6q0-4.6-.1-8.1-.1-3.5-.4-6-.2-2.6-.4-4.3-.3-1.7-.6-2.8v-.2h13v.2q-.3 1.1-.6 2.8-.3 1.7-.5 4.3-.2 2.5-.3 6-.2 3.5-.2 8.1v35.6q0 4.7 .2 8.1 .1 3.5 .3 6 .2 2.5 .5 4.2 .3 1.7 .6 2.9v.2h-13zM388.3 597.6M444.6 657.5v-38.5q0-4.6-.1-8.1-.1-3.5-.3-6-.2-2.6-.5-4.3-.3-1.7-.6-2.8v-.2h9.7v.2q-.3 1.1-.6 2.8-.3 1.7-.5 4.3-.2 2.5-.3 6-.1 3.5-.1 8.1v58.1h-1.9l-56.4-59.9v37.4q0 4.7 .1 8.1 .1 3.5 .4 6 .2 2.5 .5 4.2 .2 1.7 .6 2.9v.2h-9.8v-.2q.3-1.2 .6-2.9 .4-1.7 .6-4.2 .2-2.5 .3-6 .1-3.4 .1-8.1v-35.6q0-4.6-.1-8.1-.1-3.5-.3-6-.2-2.6-.6-4.3-.3-1.7-.6-2.8v-.2zM530.2 676v-.2q.2-.3 .2-.8 .1-.6 .1-1 0-1.7-.5-3.8-.5-2-1.8-5.1l-6.6-14.9q-3.1-.1-8.1-.1-5.1 0-11 0-4.4 0-8.4 0-4 0-7.2 .1l-6.3 14.5q-.8 2-1.8 4.4-.9 2.4-.9 4.9 0 .7 .1 1.2 .1 .4 .2 .6v.2h-11.1v-.2q1-1.1 2.4-3.7 1.5-2.7 3.3-6.7l31.3-69.5h4.4l29.7 66.9q1 2.3 2.1 4.5 1.2 2.2 2.1 4 1 1.7 1.8 2.9 .8 1.3 1 1.6v.2zM494.8 645.4q3.2 0 6.5 0 3.4 0 6.6-.1 3.2 0 6.1 0 3 0 5.4-.1l-15.4-34.7-15.1 34.9zM629 666.8q0 .6-.2 1.3-.1 .6-.6 1.1-2.4 1.8-5.3 3.4-2.9 1.5-6.2 2.7-3.4 1.1-7.2 1.8-3.9 .6-8.3 .6-10 0-18.2-2.9-8.2-3-14-8.3-5.9-5.4-9.1-12.9-3.3-7.5-3.3-16.7 0-5.2 1.4-10.2 1.3-5.1 3.9-9.6 2.5-4.5 6.3-8.3 3.8-3.8 8.6-6.6 4.9-2.8 10.7-4.4 5.8-1.5 12.6-1.5 2.6 0 5.4 .2 2.7 .3 5.4 .7 2.7 .5 5.1 1.1 2.5 .7 4.8 1.5l3.7 10.1-.4 .3q-2.2-2-5-3.6-2.8-1.6-5.9-2.8-3.2-1.2-6.7-1.9-3.4-.7-7-.7-6.9 0-12.6 2.1-5.8 2.2-9.9 6.3-4.1 4.1-6.4 10.1-2.3 5.9-2.3 13.5 0 8.4 2.2 15.6 2.1 7.1 6.5 12.4 4.3 5.2 10.8 8.2 6.4 3 15.1 3 3.8 0 6.8-.6 3-.6 5.1-1.5 2.1-.9 3.2-2 1-1.1 1-1.9v-2.2q0-3.8-.1-6.6-.1-2.8-.3-4.8-.2-2.1-.5-3.5-.3-1.5-.7-2.8v-.2h13.2v.2q-.4 1.2-.7 2.7-.3 1.6-.5 3.7-.2 2.2-.3 5-.1 2.9-.1 6.7zM705.3 676v-.2q.1-.3 .2-.8 .1-.6 .1-1 0-1.7-.5-3.8-.5-2-1.8-5.1l-6.6-14.9q-3.1-.1-8.2-.1-5 0-10.9 0-4.4 0-8.4 0-4 0-7.2 .1l-6.3 14.5q-.8 2-1.8 4.4-.9 2.4-.9 4.9 0 .7 .1 1.2 .1 .4 .2 .6v.2h-11.1v-.2q1-1.1 2.4-3.7 1.5-2.7 3.3-6.7l31.3-69.5h4.4l29.7 66.9q1 2.3 2.1 4.5 1.1 2.2 2.1 4 1 1.7 1.8 2.9 .7 1.3 1 1.6v.2zM669.9 645.4q3.2 0 6.5 0 3.3 0 6.5-.1 3.2 0 6.2 0 2.9 0 5.4-.1l-15.4-34.7-15.1 34.9zM746.6 654.6q0 4.7 .1 8.1 .2 3.5 .4 6 .1 2.5 .4 4.2 .3 1.7 .7 2.9v.2h-13.2v-.2q.4-1.2 .7-2.9 .3-1.7 .5-4.2 .2-2.5 .3-5.9 .1-3.5 .1-8.2v-35.6q0-4.6-.1-8.1-.1-3.5-.3-6-.2-2.5-.5-4.2-.3-1.8-.7-2.9v-.2l2.3 .2q1.1 .1 2.4 .1 1.3 .1 2.6 .1 2.2 0 5.8-.6 3.6-.5 9.3-.5 5.2 0 9.7 1.4 4.4 1.5 7.7 4.2 3.3 2.7 5.1 6.7 1.9 4 1.9 9 0 3.9-1.1 7.3-1 3.4-2.8 6.1-1.8 2.7-4.4 4.8-2.6 2.1-5.7 3.6l19.1 26.9q1.5 2 2.7 3.5 1.2 1.5 2.3 2.6 1.2 1 2.2 1.7 1 .7 2.1 1.1v.2h-15.8q-.1-1-1-2.8-.9-1.7-2.1-3.4l-19.4-27.3q-1.3 .1-2.5 .2-1.3 .1-2.6 .1-1.5 0-3.1-.1-1.5-.1-3.1-.4zM746.6 638q1.5 .4 3 .5 1.5 .1 2.9 .1 4.1 0 7.5-1.2 3.4-1.2 5.8-3.7 2.4-2.5 3.7-6.3 1.3-3.7 1.3-8.8 0-4.1-.9-7.4-.9-3.3-2.8-5.7-1.8-2.3-4.6-3.6-2.8-1.3-6.5-1.3-3.8 0-6 .4-2.3 .4-3.4 .8z'; // prettier-ignore
const REST =
  'M350.2 747.9q.2-.5 .3-1.2 .1-.7 .2-1.8 .1-1.1 .2-2.6 0-1.5 0-3.5v-15.2q0-2 0-3.5-.1-1.5-.2-2.6-.1-1.1-.2-1.8-.1-.7-.3-1.2v-.1h5.6v.1q-.1 .5-.2 1.2-.2 .7-.2 1.8-.1 1.1-.2 2.6 0 1.5 0 3.5v5.2l13.7-11.2q2.3-1.8 2.3-3.2h6.5v.1q-1.3 .3-2.8 1.2-1.4 1-3 2.3l-12.1 10.1 14.6 16q.9 .9 1.5 1.6 .7 .6 1.2 1 .5 .4 .9 .7 .4 .2 .8 .5v.1h-6.8q-.1-.2-.3-.5-.3-.4-.6-.7-.3-.4-.6-.7-.3-.4-.6-.7l-14.7-16.2v9.6q0 2 0 3.5 .1 1.5 .2 2.6 0 1.1 .2 1.8 .1 .7 .2 1.2v.1h-5.6zM420.5 748v-.1q0-.1 .1-.3 0-.3 0-.5 0-.7-.2-1.6-.2-.9-.8-2.2l-2.8-6.3q-1.3-.1-3.5-.1-2.2 0-4.7 0-1.9 0-3.6 0-1.7 0-3.1 .1l-2.7 6.1q-.4 .9-.8 1.9-.3 1.1-.3 2.1 0 .3 0 .5 0 .2 .1 .3v.1h-4.8v-.1q.4-.4 1.1-1.6 .6-1.1 1.3-2.8l13.5-29.8h1.9l12.7 28.6q.4 1 .9 2 .5 .9 .9 1.7 .4 .7 .8 1.2 .3 .6 .4 .7v.1zM405.3 734.9q1.4 0 2.8 0 1.4 0 2.8 0 1.4 0 2.6-.1 1.3 0 2.3 0l-6.6-14.9-6.4 15zM459.8 719.7h-.5q-.2-.5-.6-1.2-.4-.7-1.1-1.3-.7-.6-1.6-1-1-.4-2.2-.4-1.2 0-2.1 .4-.9 .3-1.5 1-.6 .6-.9 1.5-.3 .8-.3 1.9 0 1.7 1 3.2 .9 1.6 2.3 3.1 1.5 1.5 3.1 3 1.7 1.5 3.1 3.1 1.5 1.6 2.4 3.4 1 1.7 1 3.8 0 1.5-.6 3-.5 1.6-1.6 2.8-1.1 1.2-2.8 2-1.8 .7-4.2 .7-1.3 0-2.5-.2-1.2-.3-2.2-.6-1-.4-1.9-.8-.8-.4-1.3-.8l.6-5.2h.5q.3 1.1 .9 2.1 .6 1 1.4 1.8 .9 .8 2 1.2 1.1 .5 2.4 .5 1.2 0 2.2-.4 .9-.4 1.6-1 .7-.7 1-1.5 .4-.9 .4-2 0-1.5-.6-2.7-.5-1.3-1.4-2.4-.9-1.1-2-2.2-1.1-1-2.2-2.1-1.2-1.1-2.3-2.2-1.1-1.1-2-2.4-.9-1.3-1.4-2.7-.6-1.5-.6-3.3 0-1.8 .7-3.3 .7-1.5 1.9-2.5 1.2-1.1 2.7-1.7 1.5-.5 3.1-.5 1.2 0 2.2 .2 .9 .2 1.7 .4 .8 .3 1.4 .5 .6 .3 1 .5zM506.9 731.9q-1 0-2.4 0-1.4 0-3 0-1.7-.1-3.5-.1-1.8 0-3.5 0-1.7 0-3.2 0-1.6 0-2.7 .1v6.9q0 2 0 3.5 .1 1.5 .2 2.6 .1 1.1 .2 1.8 .1 .7 .3 1.2v.1h-5.7v-.1q.2-.5 .3-1.2 .1-.7 .2-1.8 .1-1.1 .2-2.6 0-1.5 0-3.5v-15.2q0-2 0-3.5-.1-1.5-.2-2.6-.1-1.1-.2-1.8-.1-.7-.3-1.2v-.1h5.7v.1q-.2 .5-.3 1.2-.1 .7-.2 1.8-.1 1.1-.2 2.6 0 1.5 0 3.5v6q1.2 0 2.7 0 1.6 0 3.3 0 1.7 0 3.4 0 1.8 0 3.4-.1 1.6 0 3 0 1.4-.1 2.5-.1v-5.8q0-2-.1-3.5 0-1.5-.1-2.6-.1-1.1-.2-1.8-.2-.7-.3-1.2v-.1h5.6v.1q-.1 .5-.2 1.2-.2 .7-.3 1.8-.1 1.1-.1 2.6-.1 1.5-.1 3.5v15.2q0 2 .1 3.5 0 1.5 .1 2.6 .1 1.1 .3 1.8 .1 .7 .2 1.2v.1h-5.6v-.1q.1-.5 .3-1.2 .1-.7 .2-1.8 .1-1.1 .1-2.6 .1-1.5 .1-3.5zM532.9 747.9q.2-.4 .5-1.1 .4-.7 .6-1.9 .2-1.6 .5-3.7 .4-2 .7-4.3 .3-2.2 .7-4.6 .3-2.3 .6-4.6 .3-2.3 .6-4.4 .3-2.1 .6-3.9 .2-1.8 .4-3.1 .1-1.3 .2-1.9h3l14.7 27.6 14.6-27.6h2.2l3.9 27.8q.2 1.3 .3 2.3 .2 .9 .4 1.6 .2 .7 .4 1.1 .2 .4 .3 .7v.1h-5.9v-.1q.1-.3 .2-.8 .1-.6 .1-1.4 0-.3 0-.7 0-.3-.1-.7l-2.9-22.4-13.9 26-1.6-.2-13.9-26q-.8 5.5-1.4 10.2-.3 2-.5 4-.3 2-.5 3.8-.2 1.7-.3 3-.1 1.4-.1 2 0 .8 0 1.4 .1 .6 .1 1 .1 .5 .2 .9h-4.7zM599.6 747.9q.1-.5 .3-1.2 .1-.7 .2-1.8 .1-1.1 .1-2.6 .1-1.5 .1-3.5v-15.2q0-2-.1-3.5 0-1.5-.1-2.6-.1-1.1-.2-1.8-.2-.7-.3-1.2v-.1h5.6v.1q-.1 .5-.3 1.2-.1 .7-.2 1.8-.1 1.1-.1 2.6-.1 1.5-.1 3.5v15.2q0 2 .1 3.5 0 1.5 .1 2.6 .1 1.1 .2 1.8 .2 .7 .3 1.2v.1h-5.6zM633.1 738.8q0 2 0 3.5 .1 1.5 .2 2.6 0 1.1 .2 1.8 .1 .7 .2 1.2v.1h-5.6v-.1q.2-.5 .3-1.2 .1-.7 .2-1.8 .1-1.1 .1-2.6 .1-1.4 .1-3.5v-15.2q0-2-.1-3.5 0-1.5-.1-2.6-.1-1-.2-1.8-.1-.7-.3-1.2v-.1l1 .1q.5 0 1 0 .6 .1 1.1 .1 1 0 2.5-.3 1.6-.2 4-.2 2.2 0 4.1 .6 2 .6 3.4 1.8 1.4 1.2 2.2 2.9 .7 1.7 .7 3.8 0 1.7-.4 3.2-.4 1.4-1.2 2.6-.8 1.1-1.9 2-1.1 .9-2.5 1.6l8.3 11.5q.6 .9 1.1 1.5 .5 .6 1 1.1 .5 .5 .9 .7 .5 .3 .9 .5v.1h-6.7q-.1-.4-.5-1.2-.4-.7-.9-1.4l-8.3-11.7q-.5 0-1.1 0-.5 .1-1.1 .1-.6 0-1.3-.1-.7 0-1.3-.1zM633.1 731.7q.6 .2 1.3 .2 .6 .1 1.2 .1 1.8 0 3.2-.5 1.5-.6 2.5-1.6 1-1.1 1.6-2.7 .5-1.6 .5-3.8 0-1.7-.3-3.2-.4-1.4-1.2-2.4-.8-1-2-1.5-1.2-.6-2.8-.6-1.6 0-2.6 .2-.9 .1-1.4 .3z'; // prettier-ignore
const sticker = () => {
  const N = '#1b2352',
    S = '#fbfcfd',
    C = '#fbeed2',
    G = '#ffcf70',
    B = '#8a5a36',
    W = '#c98a52',
    arch = 'M214 470C196 236 330 70 500 70S804 236 786 470Z',
    inside = 'M262 470C250 270 362 122 500 122S750 270 738 470Z',
    basket = 'M176 440H824Q872 620 800 760Q736 880 664 930H336Q264 880 200 760Q128 620 176 440Z',
    R = dice(23),
    stars = Array.from({ length: 16 }, () => `<circle cx="${R(300, 700).toFixed()}" cy="${R(150, 290).toFixed()}" r="3"/>`).join(''), // prettier-ignore
    // the weave: short strokes, over and under by turns
    weave = [500, 536, 806, 842, 878].flatMap((y, j) => Array.from({ length: 19 }, (_, i) => `M${150 + i * 38 + (j % 2) * 19} ${y}q15 -13 30 0`)).join(''), // prettier-ignore
    flower = (x, i) =>
      `<g transform="translate(${x} 441)" fill="${i % 2 ? '#f2a9a0' : S}">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-13" rx="8" ry="11" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="${G}"/></g>`; // prettier-ignore
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<clipPath id="a"><path d="${inside}"/></clipPath><clipPath id="b"><path d="${basket}"/></clipPath><g fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round"><path d="${arch}"/><path d="${basket}"/></g>
<path d="${arch}" fill="${B}"/><path d="M238 470C224 252 346 96 500 96S776 252 762 470" fill="none" stroke="${W}" stroke-width="12" stroke-dasharray="26 16"/>
<g clip-path="url(#a)"><path d="M200 100H800V480H200Z" fill="${N}"/><g fill="${C}">${stars}</g><circle cx="596" cy="206" r="34" fill="${C}"/>
<path d="M200 350L300 262L352 306L440 204L520 296L566 258L640 322L700 276L800 356V400H200Z" fill="${S}"/><path d="M440 204L520 296L566 258L640 322L700 276L800 356V400H470L494 330L452 296Z" fill="#a9b8e4"/>
<path d="M200 366H800V480H200Z" fill="#2c3b86"/>
<path d="M330 386Q372 416 470 416T662 364Q600 396 480 396T330 386Z" fill="${W}"/><path d="M414 396V336M536 396V336" stroke="${W}" stroke-width="7"/><path d="M392 340Q474 300 558 340L548 354H402Z" fill="#c8402f"/><path d="M402 354h146" stroke="${G}" stroke-width="6" stroke-dasharray="8 8"/><path d="M600 388v-30" stroke="${W}" stroke-width="5"/><circle cx="600" cy="352" r="24" fill="${G}" opacity=".35"/><circle cx="600" cy="352" r="11" fill="${G}"/></g>
<path d="${basket}" fill="${B}"/><g clip-path="url(#b)"><path d="${weave}" fill="none" stroke="${W}" stroke-width="12" stroke-linecap="round"/><path d="M120 572H880V776H120Z" fill="${N}"/><path d="M120 584H880M120 764H880" stroke="${G}" stroke-width="5"/></g>
<rect x="164" y="416" width="672" height="50" rx="25" fill="#b5673e"/>${[236, 368, 500, 632, 764].map(flower).join('')}<path d="M288 441h28M420 441h28M552 441h28M684 441h28" stroke="#6f9a58" stroke-width="9" stroke-linecap="round"/>
<path d="${NAME}" fill="${C}"/><path d="${REST}" fill="${G}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'srinagar',
  name: 'Srinagar, Kashmir',
  picture:
    'A snowy lake shore at night: a long carved houseboat with lit windows, two old brick and timber houses, and a full moon over white mountains. The boats are doubled in the dark water.', // prettier-ignore
  about: {
    text: 'This is the edge of Dal Lake in Srinagar, in the Kashmir Valley, about a hundred years ago. The long carved houseboat is made of cedar, and stays where it is moored. The small plain one behind it is a doonga, the older kind, where whole families lived. Houses like these two stood along the river and the canals, so we brought them here. Look closer:', // prettier-ignore
    links: [['Photos of Dal Lake', 'https://commons.wikimedia.org/wiki/Category:Dal_Lake']]
  },
  sticker,
  stickerSays: 'A sticker from Srinagar: a kangri, a basket for carrying embers, with a covered boat, a full moon and white mountains under its handle. It says Srinagar, Kashmir.',
  notices,
  board: { frame: '#4f3b30', wood: '#a88a64', pin: '#b8342a' },
  focus: 1120,
  water,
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
    at(post, n ? 0.12 : 0.43, n ? 10 : -70, n ? 0.8 : 0.9);
    Object.assign(postLamp, { z: post.z + 14, k: 0.8 * post.k });
    at(mail, n ? 0.34 : 0.55, n ? 130 : 0, n ? 0.8 : 0.9);
    at(board.legs, n ? 0.57 : 0.13, n ? 90 : 0, n ? 0.84 : 0.95);
    board.hang();
    at(sign, n ? 0.87 : 0.9, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    drawStar();
    draw(moon, ...MOON, { py: 0.5, sz: -4000, fog: 0, em: 1.25 + bright * 0.7 });
    draw(far, 960, 0, { py: 0, sz: -4000, fog: 0.05, em: 1 }); // too far for the lamps on this shore to reach
    for (const q of row) draw(q.sheet, q.x + q.w / 2, q.y, { py: 0, sz: -4000, fog: 0, em: q.em });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    plank.up = boat.up - boat.low; // one end rests on the deck
    relight(dt, [...row.map(q => [q, 2.2]), [doonga, 2.3]]);
    const shine = 1 + bright;
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.03, 0.038, 0.076].map(c => c * (1 + bright * 0.4));
    m.moon = [0.09, 0.108, 0.17].map(c => c * shine);
    m.fog = [0.028, 0.036, 0.07];
    m.s0 = [0.004, 0.008, 0.028];
    m.s1 = [0.04, 0.054, 0.112];
  },
  sky: (x, y) => (Math.hypot(x - MOON[0], y - MOON[1]) < 76 ? 'moon' : across(x, y) ? 'windows' : 'star'),
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from) },
    friend: { odds: 4, start: friend },
    shikara: { odds: 4, start: shikara },
    grower: { odds: 2.2, start: grower },
    ducks: { odds: 2.6, start: ducks },
    shovel: { odds: 2, start: () => (old.mask.full ? shovel() : null) },
    moon: { odds: 1.8, start: () => comeAndGo(16, n => (bright = n)) },
    windows: { odds: 1, start: at => (putOut(at ? across(at.x, at.y) : any(row)), { step: () => false }) },
    star: { odds: 1, start: at => shootingStar({ low: 130, ...at }) },
    shed: { odds: 1.6, start: () => slideOff(houses) },
    tree: { odds: 1.4, start: () => sift(things) }
  }
};
