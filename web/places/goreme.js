// A lane in the old quarter of Göreme, a few generations ago. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, clamp, mix, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { cat } from '../kit/cat.js';
import { donkey } from '../kit/donkey.js';
import { FlatHouse } from '../kit/flat.js';
import { Flame } from '../kit/flame.js';
import { fox } from '../kit/fox.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { ridge } from '../kit/hills.js';
import { House, slideOff } from '../kit/house.js';
import { lantern } from '../kit/lantern.js';
import { owl } from '../kit/owl.js';
import { crossing, handsUp, live, person, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice, lip } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { block, cap } from '../kit/solid.js';
import { birch, sift } from '../kit/trees.js';
import notices from './goreme-notices.js';

let far, feet, home, cote, wall, mail, board, pile, jars, pillar, sign, signLamp, old;
let houses = [], // all with a door
  things = [],
  lamps = [],
  flames = [];
const parts = {};
const WOOD = '#6b4a34',
  TURQUOISE = '#2fa3b8',
  GLASS = ['#c9742c', '#f3a04a', '#ffc877'], // oil light, from the top down
  PALE = '#d3c0a0',
  DARK = '#8c7a6d'; // the rock, near its foot and near its top

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [-100, -210],
    [420, -230],
    [930, -300],
    [1400, -210],
    [2020, -190]
  ],
  [
    [930, -300],
    [960, -60],
    [900, 260],
    [980, 1150]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.7 + drifts(houses, x, z) * 0.5 + mounds(feet, x, z) * 0.8;

/* ---------- Rock ---------- */
// A cone of soft stone, seen from the front. `half` is how wide its foot is to each side, and `at` gives a point on it:
// how far around to the right, and how high from 0 to 1
function cone(s, at, seed, { rows = 18, z = 0, pale = PALE, dark = DARK } = {}) {
  const R = dice(seed),
    N = 26,
    rough = Array.from({ length: N + 1 }, () => R(-0.16, 0.16));
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < N; i++) {
      const [a, b] = [i, i + 1.12].map(n => (n / N - 0.5) * Math.PI),
        [v, w] = [j / rows, Math.min(1, (j + 1.12) / rows)];
      s.fill(poly(at(a, v), at(b, v), at(b, w), at(a, w)), shadeOf(pale, dark, v + R(-0.05, 0.05)), z, Math.sin(a) * 0.85 + rough[i], 0.12); // prettier-ignore
    }
  // rain has run down it for a very long time
  for (let i = 0; i < 70; i++) {
    const a = R(-1.4, 1.4),
      v = R(0.05, 0.9),
      w = Math.min(0.98, v + R(0.06, 0.26));
    s.ink(path(`M${at(a, v)}Q${at(a + R(-0.05, 0.05), (v + w) / 2)} ${at(a * 0.98, w)}`), R(1, 3.4), i % 3 ? 'rgba(50,34,40,.22)' : 'rgba(255,240,210,.16)'); // prettier-ignore
  }
  // and the layers it is made of
  for (let v = 0.16; v < 0.9; v += R(0.09, 0.16)) {
    let d = '';
    for (let a = -1.5; a <= 1.5; a += 0.2) d += `${d ? 'L' : 'M'}${at(a, v + R(-0.006, 0.006))}`;
    s.ink(path(d), R(1.4, 3), 'rgba(60,40,44,.2)');
  }
}
const shadeOf = (a, b, t) => {
  const n = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  return `rgb(${n(a).map((v, i) => mix(v, n(b)[i], clamp(t, 0, 1)) | 0)})`;
};
// how wide it is at some height, as a share of its foot: a broad skirt, a neck, and a blunt top
const taper = v => (0.2 + 0.8 * (1 - v) ** 1.5) * Math.sqrt(1 - Math.max(0, (v - 0.86) / 0.14) ** 2);

// A cone with rooms cut into it. Its windows are holes in the rock, and it keeps hardly any snow
class Chimney extends House {
  constructor(o) {
    super({ side: 0, gable: 0, lean: 0, snow: 6, chimney() {}, ...o });
  }
  on(a, v) {
    const half = this.w / 2,
      wide = half * taper(v) * (1 + 0.05 * Math.sin(v * 11 + this.x) + 0.03 * Math.sin(v * 27 + a * 2)),
      bent = this.lean * v + 5 * Math.sin(v * 8 + this.w);
    return this.pt(half + wide * Math.sin(a) + bent, this.hh * v - half * 0.09 * taper(v) * Math.cos(a) + 6);
  }
  body() {
    const s = this.sheet,
      { z } = this;
    cone(s, (a, v) => this.on(a, v), this.x | 0, { z: z - 6 });
    for (const q of this.win) this.window(s, q, z);
    if (this.door > 0) this.doorway(s);
    this.adorn?.(s, (u, v) => this.pt(u, v), z);
  }
  window(s, [u, v, w, h, light], z) {
    const [x, y] = this.pt(u, v + h),
      arch = d => path(`M${x - d} ${y + h + d}V${y + w / 2}A${w / 2 + d} ${w / 2 + d} 0 0 1 ${x + w + d} ${y + w / 2}V${y + h + d}Z`); // prettier-ignore
    s.fill(arch(5), '#6d5a50', z - 2, 0, -0.2);
    if (light === 0) return s.fill(arch(0), '#1d1722', z - 6, 0, 0);
    const g = s.e.createLinearGradient(0, y, 0, y + h);
    this.glass.forEach((color, i) => g.addColorStop([0, 0.55, 1][i], color));
    s.fill(arch(0), '#6b431f', z - 4, 0, 0, g);
    // the lamp on its shelf, just inside
    s.fill(box(x + w * 0.24, y + h - 9, w * 0.5, 4), '#4a3021', z - 2, 0, 0.3);
    s.fill(oval(x + w * 0.5, y + h - 13, 6, 4), '#4a3021', z - 2, 0, 0.3);
    s.fill(path(`M${x + w * 0.5} ${y + h - 29}q5 8 0 13q-5 -5 0 -13z`), '#fff', z, 0, 0, '#fff4cf');
    s.fill(box(x - 6, y + h - 1, w + 12, 7, 3), SNOW, z + 3, 0, 0.8);
  }
  doorway(s) {
    archedDoor(s, this, '#a8937b');
  }
  roof() {
    // a little on the ledges, and more on the side away from the wind
    const { sheet: s, z } = this,
      R = dice(this.w);
    for (let i = 0; i < 26; i++) {
      const a = R(-1.35, 0.9),
        v = R(0.06, 0.93),
        wide = R(0.1, 0.34),
        [l, m, r] = [a - wide, a, a + wide].map(b => this.on(clamp(b, -1.5, 1.5), v)),
        thick = R(4, 11);
      // none hangs across a door or a window
      if (this.spots.concat(this.holesAt || []).some(({ box: [x, y, w, h] }) => r[0] > x - 4 && l[0] < x + w + 4 && Math.max(l[1], r[1]) > y - 4 && m[1] - thick < y + h - 6)) continue; // prettier-ignore
      s.fill(path(`M${l}Q${m[0]} ${m[1] - thick} ${r}Q${m[0]} ${m[1] + 2} ${l}Z`), SNOW, z, Math.sin(a) * 0.4, 0.75);
    }
    const [x, y] = this.on(0, 0.985);
    s.fill(oval(x, y, this.w * 0.05, 5), SNOW, z, 0, 0.8);
    this.drift(R);
  }
  spotsToTouch() {
    return super.spotsToTouch().filter(q => !q.door || this.door > 0);
  }
  shed() {
    return false; // it has no roof to lose its snow from
  }
}
// The one the pigeons live in. They look out if they are knocked up
class Dovecote extends Chimney {
  knock() {
    this.bird = 3.2;
    this.hole = (Math.random() * this.holes.length) | 0;
  }
  tick(dt) {
    super.tick(dt);
    this.bird = Math.max(0, (this.bird || 0) - dt);
  }
  lights() {} // its lamps are too high up to light the snow
  extra() {
    if (!this.bird) return;
    const [u, v] = this.holes[this.hole],
      out = Math.min(1, this.bird * 2, (3.2 - this.bird) * 2);
    draw(parts.pigeon, this.wx(u), this.y - (v - 6) * this.k, { k: this.k * 1.2 * (0.5 + 0.5 * out), sz: this.z + 4, py: 1, em: 0.7 }); // prettier-ignore
  }
}

/* ---------- Walls ---------- */
// Blocks of pale stone in rows
function ashlar(s, at, wide, high, z, R) {
  for (let v = 0, row = 0; v < high - 4; v += 18, row++)
    for (let u = row % 2 ? -14 : 0; u < wide; ) {
      const long = R(26, 46),
        [a, b] = [Math.max(0.5, u), Math.min(wide - 0.5, u + long - 1.6)];
      if (b > a + 3) s.fill(poly(at(a, v), at(b, v), at(b, Math.min(high, v + 16.4)), at(a, Math.min(high, v + 16.4))), ['#d2c0a2', '#c6b292', '#dbccb0', '#c9b09a', '#beab8e'][(R() * 5) | 0], z, R(-0.1, 0.1), 0.06); // prettier-ignore
      u += long;
    }
}
// A round arch of cut stones over a door
function archedDoor(s, house, color) {
  const [x, y] = house.pt(house.door, 96),
    { z } = house;
  s.fill(path(`M${x - 12} ${y + 108}V${y + 6}A35 32 0 0 1 ${x + 58} ${y + 6}V${y + 108}Z`), color, z + 3, 0, 0.1);
  for (let i = 1; i < 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI,
      [c, d] = [Math.cos(a), Math.sin(a)];
    s.ink(path(`M${x + 23 + c * 24} ${y + 6 + d * 22}L${x + 23 + c * 35} ${y + 6 + d * 32}`), 1.6, 'rgba(50,30,30,.5)');
  }
  s.fill(path(`M${x} ${y + 6}A23 21 0 0 1 ${x + 46} ${y + 6}Z`), '#4a3326', z + 4, 0, 0.05);
  s.ink(path(`M${x + 11} ${y + 5}V${y - 9}M${x + 23} ${y + 5}V${y - 14}M${x + 35} ${y + 5}V${y - 9}`), 1.8, '#1d1418');
  house.leaf(s, x, y, 46, 104, 0);
}
class StoneHouse extends FlatHouse {
  constructor(o) {
    super({ masonry: ashlar, lattice: true, glass: GLASS, ...o });
  }
  doorway(s) {
    archedDoor(s, this, '#bfae95');
  }
}
const col = { front: '#a8977e', side: '#9c8a74', frame: WOOD, trim: WOOD, door: '#6d4630' };

// Brushwood for the oven, kept dry up on the roof
function brushwood(s, [x, y], z, n, R) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [x + R(-6, 70), y - R(2, 26)];
    s.line(path(`M${a - 22} ${b + R(-4, 4)}Q${a} ${b - 5} ${a + 26} ${b + R(-6, 6)}`), R(2, 4), ['#5a4030', '#6f523c', '#47332a'][i % 3], z, 0, 0.25); // prettier-ignore
  }
  lip(s, [{ line: [[x - 26, y - 22], [x + 34, y - 31], [x + 92, y - 21]], z: z + 3, side: 0, sag: 0.6 }], 11, R); // prettier-ignore
}
// A heavy stone rolled over the roof to press the earth flat
function roller(s, [x, y], z) {
  s.line(path(`M${x - 4} ${y - 9}Q${x + 30} ${y - 40} ${x + 62} ${y - 11}`), 3.4, WOOD, z, 0, 0.2);
  s.fill(box(x, y - 21, 56, 20, 9), '#a99d8f', z + 2, 0, 0.3);
  s.wash(box(x, y - 9, 56, 8, 4), 'rgba(30,20,40,.3)');
  for (const u of [2, 54]) s.fill(oval(x + u, y - 11, 4, 9), '#7f7469', z + 3, 0.3, 0.1);
  s.fill(path(`M${x + 1} ${y - 18}Q${x + 14} ${y - 29} ${x + 30} ${y - 27}T${x + 55} ${y - 18}Q${x + 28} ${y - 14} ${x + 1} ${y - 18}Z`), SNOW, z + 4, 0, 0.8); // prettier-ignore
}

/* ---------- Far away ---------- */
// The valley: bare ridges of pale rock, and cones standing in it
function valley() {
  const R = dice(61);
  far = new Sheet(2080, 340, { ss: 1.1 });
  ridge(far, 150, [[260, 112], [520, 96], [900, 100], [1180, 124], [1500, 84], [1760, 78], [2090, 118]], '#6d749c', 0.1, R); // prettier-ignore
  const hill = ridge(far, 214, [[200, 190], [480, 214], [820, 196], [1200, 212], [1520, 180], [1800, 196], [2090, 176]], '#8d97bd', -0.1, R); // prettier-ignore
  // the town climbs the slope: cones and flat-roofed houses among each other, larger toward us
  for (let i = 0; i < 74; i++) {
    const near = i / 74,
      x = R(20, 2060),
      foot = Math.min(hill(x) + 4 + near * 34, 214 + near * 14),
      lit = () => R() < 0.4 && far.fill(box(x + R(-6, 6), foot - R(10, 18) - near * 10, 4, 6, 1), '#ffb15a', -940, 0, 0, '#ffb15a'); // prettier-ignore
    if (R() < 0.42) {
      const [w, h, d] = [R(26, 44) * (0.7 + near * 0.6), R(18, 30) * (0.7 + near * 0.6), R(8, 14)];
      far.fill(box(x - w / 2, foot - h, w, h), '#8f8792', -960 + i / 4, 0, 0.05);
      far.fill(poly([x + w / 2, foot - h], [x + w / 2 + d, foot - h - 3], [x + w / 2 + d, foot - 3], [x + w / 2, foot]), '#5d5a72', -960 + i / 4, 0.7, 0); // prettier-ignore
      far.fill(poly([x - w / 2 - 2, foot - h + 2], [x - w / 2 + d, foot - h - 5], [x + w / 2 + d + 1, foot - h - 5], [x + w / 2 + 1, foot - h + 2]), '#c3cfea', -958 + i / 4, 0, 0.8); // prettier-ignore
      lit();
      continue;
    }
    const h = R(40, 84) * (0.7 + near * 1.1),
      w = h * R(0.3, 0.46),
      lean = R(-8, 8),
      at = (a, v) => [x + w * taper(v) * (1 + 0.06 * Math.sin(v * 11 + i)) * Math.sin(a) + lean * v, foot - h * v];
    cone(far, at, 900 + i * 7, { rows: 6, z: -960 + i / 4, pale: '#a59a9c', dark: '#6c6678' });
    far.wash(path(`M${at(-1.5, 0.02)}Q${at(-1.2, 0.4)} ${at(-0.6, 0.95)}Q${at(-0.7, 0.4)} ${at(-0.5, 0.02)}Z`), 'rgba(206,218,246,.42)'); // prettier-ignore
    lit();
  }
  const low = far.a.createLinearGradient(0, 250, 0, 340);
  low.addColorStop(0, 'rgba(150,164,206,0)');
  low.addColorStop(1, 'rgba(150,164,206,.8)');
  far.wash(box(0, 250, 2080, 90), low);
}

/* ---------- The houses ---------- */
function buildHouses() {
  home = new Chimney({
    x: 846,
    z: -470,
    w: 330,
    hh: 500,
    lean: 10,
    door: 120,
    glass: GLASS,
    col: { ...col, door: TURQUOISE },
    win: [
      [206, 52, 34, 46],
      [96, 178, 30, 42],
      [186, 200, 30, 42],
      [142, 318, 24, 34, 0]
    ],
    banked: 1.2
  });
  cote = new Dovecote({
    x: 1006,
    z: -600,
    w: 370,
    hh: 690,
    lean: -14,
    door: -60,
    glass: GLASS,
    col,
    // small square holes in rows, with white painted around them to draw the birds in
    holes: [0, 1, 2].flatMap(j => Array.from({ length: 5 - j }, (_, i) => [139 + j * 9 + i * 18, 474 + 23 * j])),
    win: [
      [214, 236, 32, 46],
      [128, 330, 28, 40]
    ],
    adorn(s, at, z) {
      const [x, y] = at(127, 536);
      s.fill(path(`M${x} ${y + 76}L${x + 16} ${y}H${x + 78}L${x + 94} ${y + 76}Z`), '#f6f1e6', z - 1, 0, 0.05);
      for (const [u, v] of this.holes) s.fill(box(...at(u - 5, v + 6), 10, 12, 1), '#1d1722', z, 0, 0);
      this.holesAt = [{ box: [x, y, 94, 76] }];
    }
  });
  const left = new StoneHouse({
      x: 226,
      z: -340,
      w: 340,
      side: 130,
      hh: 142,
      upper: { u: 0, w: 196, high: 112 },
      door: 232,
      col,
      win: [
        [40, 46, 40, 48],
        [128, 46, 40, 48],
        [84, 194, 32, 42, 0],
        [156, 194, 32, 42, 0]
      ],
      sideWin: [[0.4, 56, 0.24, 40]],
      onRoof: (s, at, z) => brushwood(s, at(236, 26), z + 6, 40, dice(8))
    }),
    right = new StoneHouse({
      x: 1664,
      z: -330,
      flip: 1,
      w: 320,
      side: 130,
      hh: 150,
      door: 236,
      col: { ...col, door: '#7a3b30' },
      win: [
        [40, 50, 42, 50],
        [142, 50, 42, 50]
      ],
      sideWin: [[0.4, 60, 0.24, 42]],
      onRoof: (s, at, z) => roller(s, at(56, 40), z + 6)
    }),
    back = new StoneHouse({
      x: 640,
      z: -640,
      w: 280,
      side: 90,
      hh: 176,
      door: 60,
      col,
      win: [
        [150, 56, 40, 50, 0],
        [214, 56, 40, 50]
      ]
    });
  houses = [home, left, right, back];
}

/* ---------- Things in the lane ---------- */
// A small oil lamp of tin with a glass chimney
function oilLamp(s, x, y) {
  const g = s.e.createRadialGradient(x, y - 32, 1, x, y - 34, 26);
  g.addColorStop(0, '#fff6d8');
  g.addColorStop(0.4, '#f5b45c');
  g.addColorStop(1, '#8a5220');
  s.fill(path(`M${x - 7} ${y - 20}Q${x - 14} ${y - 36} ${x - 5} ${y - 46}V${y - 58}H${x + 5}V${y - 46}Q${x + 14} ${y - 36} ${x + 7} ${y - 20}Z`), '#d9c8a4', 2, 0, 0.1, g); // prettier-ignore
  s.fill(path(`M${x} ${y - 42}q6 10 0 17q-6 -7 0 -17z`), '#fff', 3, 0, 0, '#fff8e0');
  s.fill(box(x - 9, y - 21, 18, 6, 2), '#8c6a3a', 4, 0, 0.3);
  s.fill(path(`M${x - 16} ${y}Q${x - 19} ${y - 15} ${x - 8} ${y - 16}H${x + 8}Q${x + 19} ${y - 15} ${x + 16} ${y}Z`), '#a37c44', 5, 0, 0.2); // prettier-ignore
  s.ink(oval(x + 20, y - 8, 5), 2.4, '#8c6a3a');
}
function buildParts() {
  const R = dice(47);
  {
    const s = (parts.lamp = new Sheet(60, 70, { ss: 2.6 }));
    oilLamp(s, 28, 66);
  }
  {
    const s = (parts.hung = new Sheet(64, 104, { ss: 2.4 }));
    lantern(s, 32, 62);
    s.ink(path('M32 11V4'), 2.4, '#2a2624');
  }
  {
    // on an iron arm from a wall
    const s = (parts.bracket = new Sheet(96, 124, { ss: 2.2, snow: 1 }));
    lantern(s, 56, 74, 0.9);
    s.line(path('M8 26H58'), 4, '#2a2624', 4, 0, 0.3);
    s.ink(path('M10 48Q30 46 40 28M56 26V32'), 2.8, '#2a2624');
    s.line(path('M12 23H56'), 4, SNOW, 6, 0, 0.8);
  }
  {
    // a pillar of cut stone with a shelf in it for the lamp
    const s = (parts.pillar = new Sheet(120, 190, { ss: 1.9, snow: 1, side: 10 }));
    block(s, 12, 24, 68, 164, 26, '#c4b294', 0);
    ashlar(s, (u, v) => [12 + u, 188 - v], 68, 164, 1, R);
    s.fill(path('M24 116V64A22 22 0 0 1 68 64V116Z'), '#5c4a40', 2, 0, -0.2);
    s.fill(box(19, 114, 54, 9, 1), '#d9c9ac', 6, 0, 0.6);
    cap(s, 12, 24, 68, 26, 14, 3, R);
  }
  {
    // a low wall of rough stones
    const s = (parts.wall = new Sheet(330, 112, { ss: 1.7, snow: 1, side: 12 }));
    block(s, 8, 34, 280, 76, 26, '#75675c', -4);
    for (let y = 36, row = 0; y < 106; y += 18, row++)
      for (let x = 8 - R(0, 18); x < 286; ) {
        const long = R(22, 44),
          [a, b] = [Math.max(9, x), Math.min(287, x + long - 2)];
        if (b > a + 5) s.fill(path(`M${a + 3} ${y + 1}Q${(a + b) / 2} ${y - 2} ${b - 3} ${y + 1}Q${b + 1} ${y + 8} ${b - 2} ${y + 15}Q${(a + b) / 2} ${y + 18} ${a + 2} ${y + 15}Q${a - 1} ${y + 8} ${a + 3} ${y + 1}Z`), ['#a8977f', '#95867a', '#b5a48b', '#867a72'][(R() * 4) | 0], 0, R(-0.2, 0.2), 0.2); // prettier-ignore
        x += long;
      }
    cap(s, 8, 34, 280, 26, 15, 2, R);
  }
  {
    // a yellow mailbox with eight sides and a pointed roof. No mark on it and no words
    const s = (parts.mail = new Sheet(92, 176, { ss: 2.4, snow: 1 })),
      X = [14, 32, 60, 78],
      face = [
        [-0.75, '#e0991a'],
        [0, '#ffc02a'],
        [0.75, '#d68f18']
      ];
    face.forEach(([nx, color], i) => {
      const [a, b] = [X[i], X[i + 1]],
        low = i === 1 ? 170 : 166,
        [p, q] = [i === 0 ? 162 : 170, i === 2 ? 162 : 170];
      s.fill(poly([a, 58], [b, 58], [b, q], [a, p]), color, i === 1 ? 4 : 0, nx, 0.05);
      const m = (a + b) / 2,
        d = (b - a) * 0.3;
      s.ink(path(`M${m - d} ${low - 14}V92Q${m - d} 80 ${m} 73Q${m + d} 80 ${m + d} 92V${low - 14}Z`), 1.8, 'rgba(110,70,10,.6)'); // prettier-ignore
      // the roof, in rows of scales
      s.fill(poly([a - (i === 0 ? 5 : 0), 58], [b + (i === 2 ? 5 : 0), 58], [46, 12]), color, i === 1 ? 5 : 1, nx * 0.7, 0.5); // prettier-ignore
    });
    for (let y = 26, n = 2; y < 58; y += 8, n++) {
      const w = ((y - 12) / 46) * 36;
      for (let i = 0; i < n; i++) s.ink(path(`M${46 - w + (i * 2 * w) / n} ${y - 3}q${w / n} 9 ${(2 * w) / n} 0`), 1.4, 'rgba(110,70,10,.55)'); // prettier-ignore
    }
    s.line(path('M8 58H84'), 5, '#d9a422', 7, 0, 0.3);
    s.fill(box(35, 98, 22, 5, 2), '#2a1a0c', 6, 0, 0.1);
    s.fill(box(33, 95, 26, 3, 1), '#f3c84a', 7, 0, 0.5);
    s.fill(path('M46 4Q56 18 66 34Q74 46 86 56Q74 61 64 54Q52 62 42 54Q30 62 22 55Q12 60 6 56Q22 44 28 32Q38 14 46 4Z'), SNOW, 9, 0, 0.7); // prettier-ignore
  }
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#5b3f2e', back: '#94795a', snow: 9 }, [
    [28, 38, 32, 26, -0.04, '#f2e7cf', 3], [66, 37, 28, 34, 0.03, '#e6d2a4', 5], [101, 38, 34, 24, -0.03, '#f4ecda', 3],
    [27, 71, 30, 32, 0.04, '#eadcc0', 4], [63, 77, 36, 24, -0.05, '#f0dfb4', 3], [105, 69, 28, 34, 0.04, '#f2e7cf', 5]
  ]);
  {
    const s = (parts.legs = new Sheet(190, 190, { ss: 1.7, snow: 1 }));
    for (const x of [16, 150]) block(s, x, 12, 12, 176, 10, '#4d3628');
    for (const x of [16, 150]) cap(s, x, 12, 12, 10, 8, 2, R);
  }
  {
    // split logs, stacked with their ends toward us
    const s = (parts.pile = new Sheet(230, 120, { ss: 1.8, snow: 1, side: 10 }));
    s.fill(poly([14, 114], [24, 78], [52, 46], [148, 44], [186, 78], [204, 114]), '#3a2a22', -2, 0, 0);
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 11 - row; i++) {
        const [x, y] = [20 + row * 8 + i * 17 + R(-2, 2), 106 - row * 15 + R(-2, 2)];
        s.fill(oval(x, y, 9.4, 8.6, R(3)), '#4a3427', row * 2, 0, 0.1);
        s.fill(oval(x - 0.5, y, 7.4, 6.8, R(3)), ['#d8b184', '#c69c6e', '#e2c096'][i % 3], row * 2 + 1, 0, 0.15);
        s.ink(oval(x - 0.5, y, 3.6, 3.2), 1, 'rgba(70,40,20,.5)');
      }
    lip(s, [{ line: [[10, 76], [48, 40], [146, 38], [196, 74]], z: 14, side: 0, sag: 0.5 }], 18, R); // prettier-ignore
  }
  {
    // two tall clay jars, one leaning on the other
    const s = (parts.jars = new Sheet(170, 150, { ss: 2, snow: 1 })),
      jar = (x, y, k, tilt, z) =>
        s.through([k * Math.cos(tilt), k * Math.sin(tilt), -k * Math.sin(tilt), k * Math.cos(tilt), x, y], () => {
          for (let i = 0; i < 9; i++) {
            const q = u => Math.sin((u / 9 - 0.5) * Math.PI);
            const [a, b] = [q(i), q(i + 1.15)];
            s.fill(path(`M${a * 14} 0Q${a * 56} -56 ${a * 17} -112L${b * 17} -112Q${b * 56} -56 ${b * 14} 0Z`), '#96664c', z, (a + b) * 0.45, 0.1); // prettier-ignore
          }
          s.fill(oval(0, -114, 21, 6), '#a87860', z + 3, 0, 0.6);
          s.fill(oval(0, -115, 15, 3.6), '#2a1812', z + 4, 0, 0);
          s.ink(path('M-31 -76Q0 -68 31 -76M-29 -82Q0 -74 29 -82'), 2, 'rgba(60,24,14,.6)');
          s.fill(path('M-22 -113Q-18 -126 0 -125T22 -114Q10 -108 0 -112T-22 -113Z'), SNOW, z + 5, 0, 0.8);
        });
    jar(52, 144, 1.05, -0.04, 0);
    jar(112, 146, 0.8, -0.16, 6);
  }
  {
    // standing on the edge of its hole, facing right
    const s = (parts.pigeon = new Sheet(40, 34, { ss: 3 }));
    s.fill(path('M1 25L13 17L16 23L4 29Z'), '#6d6878', 0, 0, 0.1, '#3b3640');
    s.fill(path('M10 20Q12 11 22 11Q31 12 31 20Q30 29 20 29Q12 28 10 20Z'), '#a9a4b4', 1, 0, 0.25, '#6f6970');
    s.fill(path('M11 19Q18 13 25 18Q22 25 12 25Z'), '#cfcbd6', 2, 0, 0.3, '#8f888c');
    s.ink(path('M14 24.5L23 20.5M13 21.5L22 17.5'), 1.6, '#4b4658');
    s.fill(path('M23 15Q23 4 29 4Q34.5 5 34 10Q33 14 32 19Q27 21 23 15Z'), '#4d5068', 3, 0.2, 0.2, '#2c3040');
    s.wash(path('M24 13Q28 16 33 13L32 18Q27 20 24 15Z'), 'rgba(90,190,150,.55)');
    s.fill(path('M33.5 7.5l5.5 2l-5.5 1.5z'), '#f3dfb4', 4, 0.3, 0.2, '#a08a60');
    s.wash(oval(30.5, 8, 1.7), '#ffa53a');
    s.ink(path('M19 29v4M23 29v4'), 1.4, '#d9705a');
  }
  parts.vine = vine();
  parts.sign = mapBoard({ post: '#4d3628', wood: '#7d5a40', snow: 14 });
  Object.assign(parts, snowman());
}
// An old vine, bare for the winter, trained along the front of a house
function vine() {
  const s = new Sheet(330, 200, { ss: 1.7, snow: 1 }),
    R = dice(17),
    twig = (x, y, a, l, t) => {
      const [X, Y] = [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.7];
      s.line(path(`M${x} ${y}Q${(x + X) / 2 + R(-6, 6)} ${(y + Y) / 2 + R(-8, 4)} ${X} ${Y}`), t, t > 4 ? '#5a4234' : '#6d4f3c', 0, 0, 0.2);
      s.line(path(`M${mix(x, X, 0.2)} ${mix(y, Y, 0.2) - t * 0.6}L${X} ${Y - t * 0.6}`), Math.max(1.8, t * 0.5), SNOW, 2, 0, 0.8);
      if (t > 1.8) for (let i = 0; i < 2; i++) twig(X, Y, a + R(-0.7, 0.7), l * R(0.6, 0.85), t * 0.66);
    };
  s.line(path('M302 196Q290 150 300 110Q306 70 284 46'), 11, '#4f392e', 0, 0, 0.15);
  s.ink(path('M304 190Q292 150 302 108M298 180Q288 140 296 96'), 1.8, 'rgba(20,10,10,.5)');
  for (let i = 0; i < 6; i++) twig(286 - i * 38, 44 - i * 3, Math.PI + R(-0.5, 0.35), R(34, 52), 5.4 - i * 0.4);
  s.line(path('M288 46Q180 24 60 32'), 6, '#4f392e', 1, 0, 0.2);
  s.line(path('M284 42Q180 20 62 28'), 4, SNOW, 3, 0, 0.8);
  return s;
}

/* ---------- Putting it together ---------- */
function build() {
  things = [];
  valley();
  buildHouses();
  buildParts();
  const O = standIn(things),
    BARK = { bark: '#5b4a42', twig: '#4a3c39' },
    tree = (w, h, seed, thick, x, z, k, o, tall = h) => O(birch(w, h, seed, { ...BARK, thick, tall }), x, z, { k: k * scaleAt(z), sink: 14, sway: 0.0012, bend: 0.025, ...o }); // prettier-ignore
  old = tree(420, 520, 15, 20, 60, -190, 1);
  const trees = [old, tree(260, 520, 33, 9, 1800, -420, 1), tree(240, 480, 41, 8, 1870, -470, 1, { flip: 1 }), tree(320, 460, 27, 8, 760, -690, 1, {}, 400)], // prettier-ignore
    [, left, right] = houses;
  O(parts.vine, left.wx(66), left.z + 9, { k: left.k, solid: 1, fog: 0, sink: 4 });
  wall = O(parts.wall, 0, -40, { sink: 14, solid: 1, fog: 0 });
  pillar = O(parts.pillar, 0, -30, { sink: 12, solid: 1, fog: 0 });
  mail = O(parts.mail, 0, -39, { tone: 1.2, sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  const legs = O(parts.legs, 0, -60, { sink: 16, solid: 1, fog: 0 });
  board = O(parts.board, 0, -59, { sink: 0, solid: 1, fog: 0, shadow: false, legs, touch: () => api.onnotices && api.onnotices() }); // prettier-ignore
  pile = O(parts.pile, 0, 100, { sink: 16, solid: 1 });
  jars = O(parts.jars, 0, 60, { sink: 12, solid: 1 });
  sign = standMap(O, parts.sign, 1660);
  const WARM = [1.4, 0.74, 0.27],
    hang = (house, u, up) => new Flame({ sheet: parts.bracket, x: house.wx(u), z: house.z + 11, k: house.k, up: up * house.k, high: 52, px: 0.1, flip: house.flip, range: 380, color: WARM.map(c => c * 0.7), solid: 1, shadow: false }); // prettier-ignore
  flames = [
    new Flame({ sheet: parts.lamp, x: 0, z: -29, high: 36, range: 460, color: WARM, cast: 1, solid: 1, shadow: false }),
    hang(left, 300, 56),
    hang(right, 292, 60)
  ];
  pillar.touch = flames[0].touch;
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.2, 0.68, 0.27] }))];
  things.push(...flames, cote, ...houses);
  feet = [
    [pillar, 0],
    [mail, 0],
    ...mapFeet(sign),
    ...[-120, -40, 40, 110].map(d => [wall, d]),
    ...[-67, 67].map(d => [legs, d]),
    ...[-70, 0, 70].map(d => [pile, d]),
    ...[-30, 30].map(d => [jars, d]),
    ...trees.map(t => [t, 0])
  ];
}

/* ---------- Visitors ---------- */
// Plain wool, shawls and felt hats. No costume
const LOOKS = [
  { long: 1, coat: '#4b3d35', coatD: '#3a2f29', mitten: '#8c3f34', scarf: '#c2a878', hat: '#2f3138', trouser: '#26242a' }, // prettier-ignore
  { long: 1, coat: '#5a3f4a', coatD: '#463039', mitten: '#d8cfba', scarf: '#8c6a3a', hat: '#cfc0a4', trouser: '#2a262e' }, // prettier-ignore
  { coat: '#5d5a44', coatD: '#474533', mitten: '#3a2c26', scarf: '#a4543c', hat: '#4a3a30', trouser: '#2f2a2c' },
  { coat: '#3d5560', coatD: '#2e414a', mitten: '#c9a24a', scarf: '#d8cfba', hat: '#7a4632', trouser: '#2a2a30' }
];
const sticks = (s, x, y, long, n, z, seed) => {
  const R = dice(seed);
  for (let i = 0; i < n; i++) s.line(path(`M${x - long / 2 + R(-6, 6)} ${y + R(-9, 9)}L${x + long / 2 + R(-6, 6)} ${y + R(-9, 9)}`), R(3, 5), ['#7a5a40', '#5d4331', '#8c6b4c'][i % 3], z, 0, R(0, 0.5)); // prettier-ignore
};
// An armful of firewood
function firewood(x, y, s) {
  // short split logs held against the chest, with their ends toward us
  for (const [u, v] of [[-16, -31], [-5, -31], [6, -31], [-11, -41], [0, -41], [-5, -51]]) { // prettier-ignore
    s.fill(oval(x + u, y + v, 6.4, 6), '#5a3f2e', 8, 0, 0.1);
    s.fill(oval(x + u, y + v, 4.9, 4.5), '#e6c89c', 9, 0, 0.2);
    s.ink(oval(x + u, y + v, 2.2), 0.9, 'rgba(90,50,24,.6)');
  }
}
// A donkey loaded with firewood, and the neighbor who leads it. A tap, and it stops. It moves on when it is ready
function loaded() {
  const s = live('donkey', 330, 150),
    look = LOOKS[2],
    stop = handsUp(),
    paint = t => {
      const step = stop.up > 0.4 ? 0 : t,
        st = Math.sin(step * 7),
        halter = donkey(s, 24, 144, t, stop.up);
      const y = 144 - 62 - 16;
      sticks(s, 66, y + 22, 74, 12, 12, 11);
      sticks(s, 66, y - 2, 66, 10, 11, 12);
      s.ink(path(`M46 ${y - 12}q-6 22 0 46M86 ${y - 12}q6 22 0 46`), 2.4, '#c9a878');
      s.fill(path(`M32 ${y - 8}Q50 ${y - 20} 70 ${y - 17}T102 ${y - 8}Q84 ${y - 4} 66 ${y - 8}T32 ${y - 8}Z`), SNOW, 13, 0, 0.7);
      s.ink(path(`M${halter}Q${(halter[0] + 208) / 2} ${Math.max(halter[1], 95) + 14} ${218 + 14 * st} 97`), 2.2, '#8c6b4c');
      s.through([1, 0, 0, 1, 160, 6], () => person(s, step, look));
    },
    trip = crossing({ sheet: s, paint, z: -130, k: 0.94, speed: 42, hitW: 130, hitH: 120, tracks: [], steps: [[-80, 2.4], [70, 4]], lamp: [262, 44], glow: [1.3, 0.68, 0.25], reach: 270, tone: 0.45 }), // prettier-ignore
    [me] = trip.things();
  me.touch = me.onhit = stop.raise;
  return {
    ...trip,
    step(t, dt) {
      stop.tick(dt);
      return stop.up > 0.3 || trip.step(t, dt);
    }
  };
}
// The small owl that lives in holes in the rock here. Its eyes are yellow
const LITTLE = { body: '#a08a72', face: '#8f7a66', ring: '#cfc0aa', eye: '#f0c23c', pupil: '#17110d', wing: ['#7d6a58', '#8d7a67'], tone: 1.2 }; // prettier-ignore

/* ---------- The sticker, two chimneys and a turquoise door ---------- */
// The outlines of its lettering, in Josefin Sans
const NAME =
  'M301.1 838.3q-2.1 2.2-6.5 4.5-4.4 2.3-10.2 4.2-5.7 1.9-11.8 3.1-6 1.2-11.3 1.2-14.2 0-25.6-4.2-11.4-4.2-19.5-11.7-8-7.5-12.3-17.8-4.2-10.3-4.2-22.4 0-16 4.8-27.8 4.8-11.7 13.1-19.5 8.3-7.9 19.1-11.7 10.8-3.8 22.7-3.8 11.2 0 20.5 2.5 9.3 2.4 15.8 6.1l-7.4 21.3q-2.9-1.6-7.6-3.2-4.7-1.5-9.6-2.6-4.9-1-8.7-1-9.5 0-16.8 2.4-7.2 2.4-12.2 7.1-5 4.7-7.5 11.8-2.5 7-2.5 16.3 0 8.2 2.8 14.8 2.8 6.6 8 11.1 5.1 4.6 12.1 7 7.1 2.4 15.6 2.4 4.9 0 9-.8 4.1-.7 7-2.2v-14.1h-20.1v-22.1h43.3zM324.2 814.6q0-10.6 4.9-19 5-8.3 14-13.1 9-4.9 20.7-4.9 11.9 0 20.5 4.9 8.7 4.8 13.4 13.1 4.7 8.4 4.7 19 0 10.6-4.7 19-4.7 8.5-13.4 13.4-8.6 4.9-20.8 4.9-11.4 0-20.3-4.4-8.9-4.5-14-12.8-5-8.4-5-20.1zM346.4 814.8q0 5.3 2.2 9.7 2.3 4.3 6 6.9 3.8 2.5 8.6 2.5 5.2 0 9-2.5 3.8-2.6 5.8-6.9 2.1-4.4 2.1-9.7 0-5.6-2.1-9.8-2-4.3-5.8-6.8-3.8-2.6-9-2.6-4.8 0-8.6 2.6-3.7 2.5-6 6.8-2.2 4.2-2.2 9.8zM336 761.2q0-5.1 3.6-8.3 3.5-3.2 7.8-3.2 3.9 0 7.5 3.2 3.5 3.2 3.5 8.3 0 5.1-3.5 8.2-3.6 3.2-7.5 3.2-4.3 0-7.8-3.2-3.6-3.1-3.6-8.2zM367.6 761.2q0-5.1 3.6-8.3 3.5-3.2 7.8-3.2 3.9 0 7.5 3.2 3.5 3.2 3.5 8.3 0 5.1-3.5 8.2-3.6 3.2-7.5 3.2-4.3 0-7.8-3.2-3.6-3.1-3.6-8.2zM445.6 781M447.7 799.9M447.2 797.1q3-6.2 8.2-10.5 5.3-4.4 10.4-6.8 5.1-2.3 7.8-2.3l-1.1 22.1q-7.7-1-13.3 2.5-5.5 3.5-8.5 9.2-3 5.7-3 11.7v27h-22v-69zM530.5 851.9q-12.6 0-21.4-4.7-8.8-4.8-13.4-13.2-4.6-8.3-4.6-19.2 0-10.5 5.4-18.8 5.4-8.4 14.4-13.4 9-5 20.1-5 14.8 0 24.4 8.6 9.5 8.7 12.4 24.9l-53.7 17.1-4.9-12 38.8-13.1-4.6 2q-1.2-4.1-4.5-7.2-3.2-3-9.7-3-4.9 0-8.6 2.2-3.7 2.3-5.7 6.5-1.9 4.2-1.9 9.9 0 6.5 2.3 10.8 2.4 4.4 6.5 6.6 4.1 2.2 9.2 2.2 3.6 0 7-1.3 3.4-1.2 6.7-3.3l9.8 16.4q-5.5 3.2-11.9 5.1-6.4 1.9-12.1 1.9zM610 781M611.7 793.1M611.4 792.2q4.1-7 10.3-10.9 6.1-3.8 14.8-3.8 5.7 0 10 1.6 4.4 1.5 7.4 4.6 3 3.1 4.1 8l-.8 .2q4.4-6.5 10.7-10.5 6.2-3.9 13-3.9 10.3 0 16.4 5.7 6 5.8 6.2 15v51.8h-22v-42.7q-.1-4.5-1.4-7.5-1.2-2.9-5.8-3.2-5.4 0-9.1 3.7-3.7 3.7-5.5 9.5-1.9 5.8-1.9 11.9v28.3h-22.1v-42.7q-.1-4.5-1.6-7.5-1.5-2.9-6.1-3.2-5.2 0-8.8 3.7-3.6 3.7-5.4 9.4-1.8 5.7-1.8 11.7v28.6h-22.1v-69zM766.2 851.9q-12.6 0-21.4-4.7-8.8-4.8-13.3-13.2-4.6-8.3-4.6-19.2 0-10.5 5.3-18.8 5.4-8.4 14.4-13.4 9-5 20.1-5 14.8 0 24.4 8.6 9.6 8.7 12.4 24.9l-53.7 17.1-4.9-12 38.9-13.1-4.6 2q-1.3-4.1-4.5-7.2-3.3-3-9.7-3-4.9 0-8.7 2.2-3.7 2.3-5.6 6.5-2 4.2-2 9.9 0 6.5 2.4 10.8 2.3 4.4 6.4 6.6 4.1 2.2 9.2 2.2 3.6 0 7-1.3 3.4-1.2 6.7-3.3l9.8 16.4q-5.5 3.2-11.9 5.1-6.4 1.9-12.1 1.9z';
const REST =
  'M329.8 901.7q-.7 .5-1.9 1.1-1.3 .6-3 1.1-1.8 .5-3.9 .4-3.4 0-6.1-1.2-2.7-1.2-4.6-3.2-1.9-2-2.9-4.6-1-2.7-1-5.6 0-3.3 1-6.1 1.1-2.8 3-4.8 1.9-2 4.5-3.1 2.7-1.1 5.8-1.1 2.8 0 4.9 .7 2.2 .7 3.7 1.7l-1.8 4.3q-1.2-.7-2.8-1.5-1.7-.8-3.8-.8-2 0-3.7 .8-1.8 .8-3.1 2.2-1.3 1.4-2.1 3.3-.8 1.9-.8 4.1 0 2.3 .7 4.2 .7 1.9 2 3.3 1.3 1.4 3.1 2.2 1.9 .7 4.1 .7 2.3 0 4-.7 1.7-.7 2.7-1.5zM346.9 904M359.8 873.7h.3l12.9 30.3h-5.4l-9-23 3.3-2.3-10.4 25.3zM355 893.2h10l1.6 4h-13zM400.2 874.9q3.3 0 5.7 1.1 2.3 1.1 3.6 3.2 1.2 2.1 1.2 5 0 1.8-.5 3.5-.5 1.7-1.7 3.1-1.1 1.4-3 2.2-1.9 .9-4.7 .9h-4.2v10.1h-4.7v-29.1zM400.8 889.4q1.5 0 2.6-.5 1-.5 1.6-1.3 .6-.8 .8-1.7 .3-.9 .3-1.6 0-.7-.2-1.5-.3-.9-.8-1.7-.6-.7-1.6-1.2-1-.5-2.6-.5h-4.3v10zM438.6 874.9q3.3 0 5.7 1.1 2.4 1.1 3.6 3.2 1.3 2.1 1.3 5 0 1.8-.6 3.5-.5 1.7-1.6 3.1-1.2 1.4-3.1 2.2-1.9 .9-4.6 .9h-4.2v10.1h-4.7v-29.1zM439.3 889.4q1.5 0 2.5-.5 1.1-.5 1.6-1.3 .6-.8 .9-1.7 .2-.9 .2-1.6 0-.7-.2-1.5-.2-.9-.8-1.7-.6-.7-1.6-1.2-1-.5-2.5-.5h-4.3v10zM465.8 904M478.7 873.7h.2l12.9 30.3h-5.3l-9.1-23 3.3-2.3-10.4 25.3zM473.9 893.2h9.9l1.6 4h-12.9zM510.8 904v-29.1h8.3q4.3 0 7.3 1.3 3.1 1.3 5 3.5 1.9 2.1 2.7 4.8 .9 2.7 .9 5.3 0 3.3-1.2 5.9-1.1 2.6-3.2 4.5-2 1.8-4.6 2.8-2.6 1-5.5 1zM515.5 899.5h4.1q2.3 0 4.3-.6 1.9-.7 3.3-2 1.4-1.2 2.2-3.1 .8-1.9 .8-4.3 0-2.7-.9-4.6-.9-2-2.4-3.2-1.4-1.2-3.2-1.8-1.7-.6-3.4-.6h-4.8zM553.4 889.5q0-3.1 1.1-5.7 1.2-2.7 3.2-4.8 2.1-2.1 4.8-3.3 2.7-1.1 5.8-1.1 3 0 5.7 1.1 2.7 1.2 4.8 3.3 2 2.1 3.2 4.8 1.2 2.6 1.2 5.7 0 3.1-1.2 5.8-1.2 2.7-3.2 4.7-2.1 2-4.8 3.2-2.7 1.1-5.7 1.1-3.2 0-5.8-1.1-2.7-1.2-4.8-3.2-2-2-3.2-4.7-1.1-2.7-1.1-5.8zM558.2 889.5q0 2.1 .8 4 .7 1.9 2.1 3.3 1.4 1.4 3.3 2.2 1.8 .8 4 .8 2.1 0 3.9-.8 1.8-.8 3.2-2.2 1.3-1.4 2.1-3.3 .8-1.9 .8-4 0-2.2-.8-4.1-.8-1.9-2.2-3.3-1.3-1.5-3.2-2.3-1.8-.8-3.9-.8-2.2 0-4 .8-1.8 .8-3.2 2.3-1.4 1.4-2.2 3.3-.7 1.9-.7 4.1zM625 901.7q-.7 .5-1.9 1.1-1.3 .6-3 1.1-1.8 .5-3.9 .4-3.4 0-6.1-1.2-2.7-1.2-4.6-3.2-1.9-2-2.9-4.6-1-2.7-1-5.6 0-3.3 1-6.1 1.1-2.8 3-4.8 1.9-2 4.5-3.1 2.7-1.1 5.8-1.1 2.8 0 4.9 .7 2.2 .7 3.7 1.7l-1.8 4.3q-1.2-.7-2.8-1.5-1.7-.8-3.8-.8-2 0-3.7 .8-1.8 .8-3.1 2.2-1.3 1.4-2.1 3.3-.8 1.9-.8 4.1 0 2.3 .7 4.2 .7 1.9 2 3.3 1.3 1.4 3.1 2.2 1.9 .7 4.1 .7 2.3 0 4-.7 1.7-.7 2.7-1.5zM645.2 874.9h4.7v29.1h-4.7zM668.8 904M681.7 873.7h.3l12.9 30.3h-5.4l-9-23 3.3-2.3-10.4 25.3zM676.9 893.2h10l1.6 4h-13z';
const sticker = () => {
  const C = '#f8ecd2',
    N = '#1d2a4d',
    P = '#d9b98c',
    D = '#b08d68',
    S = '#fbfcfd',
    T = '#2fa3b8',
    W = '#ffd27c',
    left = 'M196 742C250 610 286 470 312 300C322 214 340 160 372 160C404 160 420 214 430 300C452 470 494 610 560 742Z',
    right = 'M452 742C520 580 566 400 590 220C600 116 622 62 654 62C688 62 708 116 718 220C742 400 796 580 866 742Z',
    ribbon = 'M50 734H950L920 838L950 942H50L80 838Z',
    hole = (x, y, w, h) => `<path d="M${x - 9} ${y + h + 9}V${y + w / 2}a${w / 2 + 9} ${w / 2 + 9} 0 0 1 ${w + 18} 0V${y + h + 9}Z" fill="#7d6048"/><path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z" fill="${W}"/><path d="M${x + w / 2 - 11} ${y + h}h22l-4 -10h-14ZM${x + w / 2} ${y + h - 34}q9 12 0 22q-9 -10 0 -22Z" fill="#a3521f"/>`, // prettier-ignore
    door = (x, y, s) => `<path d="M${x} ${y}h${s}v${s}h-${s}Z" fill="${N}"/>`;
  let birds = '';
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3 + j; i++) birds += door(654 - (3 + j) * 13 + i * 26 + 5, 252 + j * 26, 15);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<path d="${left}${right}${ribbon}M90 560H330V760H90ZM740 610H930V760H740Z" fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round"/>
<path d="${right}" fill="${P}"/><path d="M668 64C694 78 709 126 718 220C742 400 796 580 866 742H740C704 560 684 300 668 64Z" fill="${D}"/>
<path d="M612 236H696L716 338H592Z" fill="${C}"/>${birds}${hole(628, 420, 46, 66)}
<path d="M618 100Q640 54 668 66Q690 74 700 120Q676 108 662 122Q640 106 618 100ZM586 262q14 -10 24 4q-14 8 -26 6ZM706 384q26 -10 36 6q-18 10 -34 6ZM556 398q20 -10 34 6q-20 8 -38 4Z" fill="${S}"/>
<path d="${left}" fill="${P}"/><path d="M388 164C408 184 421 222 430 300C452 470 494 610 560 742H452C420 560 402 340 388 164Z" fill="${D}"/>
<path d="M330 214Q346 156 374 160Q402 164 412 216Q390 202 374 216Q352 200 330 214ZM292 412q20 -10 34 6q-20 8 -38 4ZM420 372q16 -8 26 6q-14 8 -26 4ZM262 540q18 -10 30 4q-16 8 -34 4Z" fill="${S}"/>
${hole(350, 300, 40, 56)}${hole(306, 470, 46, 66)}${hole(414, 470, 46, 66)}
<path d="M322 742V640a56 52 0 0 1 112 0V742Z" fill="${C}"/><path d="M338 742V642a40 38 0 0 1 80 0V742Z" fill="${T}"/><path d="M364 742V612M391 742V612" stroke="${N}" stroke-width="4" opacity=".5"/><circle cx="406" cy="686" r="6" fill="${W}"/>
<path d="M90 572H250V742H90Z" fill="${C}"/><path d="M250 572L286 590V742H250Z" fill="${D}"/><path d="M90 616H250M90 660H250M90 702H250M132 572V616M196 572V616M112 616V660M170 616V660M228 616V660" stroke="#d3bd96" stroke-width="4"/>
<path d="M128 632h54v52h-54Z" fill="${W}" stroke="#7a5136" stroke-width="7"/><path d="M155 632v52M128 658h54" stroke="#7a5136" stroke-width="5"/>
<path d="M78 580Q74 552 104 552Q160 540 204 550Q262 544 296 574Q304 594 280 594Q250 584 226 592Q190 582 160 592Q120 580 96 594Q80 594 78 580Z" fill="${S}"/>
<path d="M740 742Q744 700 768 692Q774 660 790 656Q788 636 800 634L812 646H826L838 632Q850 640 846 660Q850 672 838 682Q866 700 864 742Z" fill="${N}"/><path d="M856 732Q908 736 904 690Q902 668 888 672" fill="none" stroke="${N}" stroke-width="13" stroke-linecap="round"/><circle cx="811" cy="662" r="5" fill="${W}"/><circle cx="832" cy="662" r="5" fill="${W}"/>
<path d="M64 746Q130 700 210 724Q290 706 330 732Q380 722 430 734Q520 704 600 726Q700 702 780 728Q880 706 936 746Z" fill="${S}"/>
<path d="${ribbon}" fill="${N}"/><path d="M80 752H920L900 838L920 924H80L100 838Z" fill="none" stroke="${T}" stroke-width="5"/>
<path d="${NAME}" fill="${C}"/><path d="${REST}" fill="${W}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'goreme',
  name: 'Göreme, Turkey',
  picture:
    'A snowy lane at night below two tall cones of rock with lit windows cut into them, between low stone houses with flat roofs.',
  about: {
    text: 'Göreme is a small town in Cappadocia where people have long lived in rooms cut into the rock. This is a lane in its old quarter as it might have looked a few generations ago. To see more of it, start here:', // prettier-ignore
    links: [['Photos of Göreme', 'https://commons.wikimedia.org/wiki/Category:G%C3%B6reme']]
  },
  sticker,
  stickerSays:
    'A sticker in the shape of two tall snowy cones of rock with lit windows, a turquoise door, a stone house and a cat. It says Göreme, Cappadocia.', // prettier-ignore
  notices,
  board: { frame: '#4d3628', wood: '#8a6d50', pin: TURQUOISE },
  focus: 985,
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
    at(old, n ? -0.06 : 0.015, -190);
    at(wall, n ? 0.02 : 0.2, n ? 20 : -20, n ? 0.8 : 1);
    at(pillar, n ? 0.36 : 0.315, n ? 24 : -14, n ? 0.88 : 1);
    Object.assign(flames[0], { x: pillar.x - 14 * pillar.k, z: pillar.z + 1, k: pillar.k, up: 62 * pillar.k });
    at(mail, n ? 0.15 : 0.4, n ? 110 : 10, n ? 0.8 : 0.92);
    at(board.legs, n ? 0.6 : 0.655, n ? 90 : 0, n ? 0.84 : 0.95);
    Object.assign(board, { x: board.legs.x, z: board.legs.z + 1, k: board.legs.k, up: 62 * board.legs.k });
    at(pile, n ? 0.24 : 0.13, n ? 330 : 190, n ? 0.8 : 0.95);
    at(jars, n ? 0.85 : 0.765, n ? 330 : 40, n ? 0.7 : 0.86);
    at(sign, n ? 0.86 : 0.89, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    drawStar();
    draw(far, 960, 236, { py: 0, sz: -990, fog: 0.3, em: 1.1 });
  },
  lights(add, t, fl) {
    for (const h of [...houses, cote]) h.lights(add, t, fl);
    for (const f of flames) f.lights(add, fl);
  },
  mood(m, t, dt) {
    for (const h of [...houses, cote]) h.tick(dt);
    for (const f of flames) f.tick(dt);
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.028, 0.033, 0.064];
    m.moon = [0.06, 0.07, 0.115];
    m.fog = [0.028, 0.034, 0.062];
    m.s0 = [0.005, 0.008, 0.026];
    m.s1 = [0.045, 0.045, 0.085];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { carry: firewood, glow: 0, around: [cote] }) },
    donkey: { odds: 4, start: loaded },
    owl: { odds: 2, start: () => owl(pillar, [pillar.x, 163 * pillar.k], LITTLE) },
    cat: { odds: 2.4, start: () => cat(-172, [0.4, 0.62]) },
    fox: { odds: 2, start: () => fox(-560, [0.62, 0.72], undefined, 0.6) },
    shed: { odds: 1.6, start: () => slideOff(houses.filter(h => h !== home)) },
    tree: { odds: 1.6, start: () => sift(things) },
    star: { odds: 1.4, start: shootingStar }
  }
};
