// The north edge of Khatgal, at the south end of Lake Khövsgöl, looking up the lake. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, any, mix, rnd, scaleAt } from '../engine/stage.js';
import { Lamp, standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { puff } from '../engine/snowfield.js';
import { world } from '../engine/world.js';
import { api } from '../engine/engine.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { ridge } from '../kit/hills.js';
import { House, slideOff } from '../kit/house.js';
import { crossing, live, passer, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, shade, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice, heap, lip } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { sift } from '../kit/trees.js';
import notices from './khovsgol-notices.js';

let far, dipper, feet, shop, sign, signLamp;
let houses = [],
  things = [],
  lamps = [];
const parts = {};

/* ---------- The lie of the snow ---------- */
// Thin and blown about. A way is trodden from ger to shop, and another down from the yard
const PATHS = [
  [
    [200, -400],
    [420, -250],
    [720, -215],
    [1110, -180],
    [1420, -330]
  ],
  [
    [760, 1150],
    [800, 600],
    [960, 200],
    [1060, -40],
    [1110, -180]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.55 + drifts(houses, x, z) * 0.7 + mounds(feet, x, z) * 0.6;

/* ---------- Far away ---------- */
function hills() {
  const R = dice(23);
  far = new Sheet(2080, 340, { ss: 1.1 });
  const top = ridge(far, 226, [[200, 196], [520, 172], [860, 190], [1080, 214], [1300, 204], [1640, 168], [2090, 180]], '#56669a', 0, R); // prettier-ignore
  // bare woods on the hills, thicker lower down
  for (let i = 0; i < 900; i++) {
    const x = R(2080),
      y = top(x) + 8 + R() ** 0.7 * 130,
      h = R(7, 15);
    far.ink(path(`M${x} ${y}v${-h}`), 1.1, i % 3 ? 'rgba(24,30,58,.55)' : 'rgba(24,30,58,.8)');
  }
  // The Big Dipper as it stands there at about a quarter to ten in the evening in late December, low over the lake
  dipper = new Sheet(200, 210, { ss: 1.5 });
  for (const [x, y, r] of [
    [146, 12, 2.7],
    [181, 40, 2.4],
    [148, 101, 2.4],
    [110, 93, 1.9],
    [72, 121, 2.6],
    [39, 141, 2.4],
    [16, 193, 2.5]
  ])
    // prettier-ignore
    dipper.fill(oval(x, y, r), '#fff', -990, 0, 0, '#f4f7ff');
  // The lake: new ice, dark and clear, with white cracks and blown snow
  const s = (parts.lake = new Sheet(2120, 190, { ss: 1.1 }));
  const shore = path('M0 14Q500 6 1060 12T2120 10V150Q1800 168 1500 154T900 164T340 150T0 160Z');
  s.fill(shore, '#3f6478', 0, 0, 0.95);
  s.within(shore, () => {
    // paler toward the far side, where the snow has blown and the sky lies on it
    for (let i = 0; i < 9; i++) s.wash(box(0, 6, 2120, 6 + i * 7), 'rgba(170,190,226,.09)');
    // ragged patches of blown snow, with clear edges, so that it cannot be taken for water
    for (let i = 0; i < 46; i++) {
      const y = 16 + R() ** 1.2 * 130,
        x = R(2120),
        wide = R(50, 150) * (0.5 + y / 90),
        high = 1.5 + y / 13,
        up = [],
        down = [];
      for (let j = 0; j <= 9; j++) {
        const X = x + (j / 9 - 0.5) * 2 * wide,
          bulge = Math.sin((j / 9) * Math.PI) ** 0.6 * high;
        up.push(`${X + R(-9, 9)} ${y - bulge * R(0.3, 1)}`);
        down.unshift(`${X + R(-9, 9)} ${y + bulge * R(0.3, 1)}`);
      }
      s.wash(path(`M${[...up, ...down].join('L')}Z`), `rgba(214,226,248,${R(0.34, 0.6)})`);
    }
  });
  // cracks that run toward us. A fork leaves the other way, so that it does not run beside its own crack
  const crack = (x, y, dx, dy, n, wide) => {
    let d = `M${x} ${y}`;
    for (let j = 0; j < n && y < 138; j++) {
      const near = 0.35 + y / 80;
      d += `L${(x += (dx * R(0.2, 1.8) + R(-14, 14)) * near)} ${(y += (dy + R(-5, 5)) * near)}`;
      if (wide > 1 && R() < 0.4) crack(x, y, -dx * R(0.4, 1.2), R(3, 9), 3, wide * 0.55);
    }
    s.ink(path(d), wide * (0.5 + y / 120), 'rgba(226,238,250,.5)');
  };
  for (let i = 0; i < 9; i++)
    crack(120 + i * 235 + R(-60, 60), R(14, 70), (i % 2 ? 1 : -1) * R(12, 30), R(7, 13), 6, 1.4);
  // the snowy shore, one long bank
  let bank = 'M0 190V158';
  for (let x = 0; x < 2120; x += 53) bank += `q26 ${R(-12, -4)} 53 ${R(-3, 3)}`;
  s.fill(path(bank + 'V190Z'), '#aebbd8', 2, 0, 0.75);
}

/* ---------- The ger ---------- */
const FELT = 0.0875; // how far a level ring bends toward us, as a share of its width
// A ger is round, so it has no side wall. Felt lets no light through: it shows only at the door and the ring in the roof
class Ger extends House {
  constructor(o) {
    super({
      w: 330,
      side: 0,
      hh: 122,
      gable: 70,
      door: 142,
      win: [],
      snow: 8,
      col: { door: '#c9642c', trim: '#a34a20', felt: '#d8d4ca' },
      ...o
    });
  }
  // a point on a level ring: its radius, its height, and how far around to the right it is
  ring(r, v, a) {
    return this.pt(this.w / 2 + r * Math.sin(a), v - r * FELT * Math.cos(a));
  }
  // a band around it, from one ring to another
  band(s, [r1, v1], [r2, v2], color, z, up, glow) {
    const N = 44;
    for (let i = 0; i < N; i++) {
      const a = ((i - 0.3) / N - 0.5) * Math.PI,
        b = ((i + 1.3) / N - 0.5) * Math.PI;
      s.fill(poly(this.ring(r1, v1, a), this.ring(r1, v1, b), this.ring(r2, v2, b), this.ring(r2, v2, a)), color, z, Math.sin((a + b) / 2) * 0.85, up, glow); // prettier-ignore
    }
  }
  rope(s, r, v, wide, color) {
    const at = [];
    for (let i = 0; i <= 24; i++) at.push(this.ring(r, v, (i / 24 - 0.5) * Math.PI));
    s.ink(path('M' + at.join('L')), wide, color);
  }
  body() {
    const { w, hh, gable, z, col } = this,
      s = this.sheet,
      R = dice(this.x | 0),
      half = w / 2,
      top = hh + gable;
    this.band(s, [half, 4], [half, hh], col.felt, z - 8, 0.04);
    for (let i = 0; i < 46; i++) {
      // soft creases in the canvas
      const a = R(-1.4, 1.4),
        v = R(20, hh);
      s.ink(path(`M${this.ring(half, v, a)}q${R(-4, 4)} ${R(8, 18)} ${R(-3, 3)} ${R(18, 36)}`), R(1.5, 4), i % 2 ? 'rgba(70,70,110,.13)' : 'rgba(255,255,255,.16)'); // prettier-ignore
    }
    for (const v of [34, 72, 108]) this.rope(s, half + 0.5, v, 2.6, 'rgba(58,44,38,.8)');
    // the roof, a little rounder than a cone, and its hem
    const PROFILE = [[half + 7, hh - 3], [half * 0.7, hh + gable * 0.42], [half * 0.38, hh + gable * 0.82], [half * 0.2, top]]; // prettier-ignore
    PROFILE.slice(1).forEach((p, i) => this.band(s, PROFILE[i], p, col.felt, z - 6 - i * 8, 0.55 + i * 0.1));
    this.band(s, [half + 7, hh - 14], [half + 7, hh - 2], '#c6c1b6', z - 2, 0);
    for (const a of [-1.15, -0.62, 0.62, 1.15])
      s.ink(path(`M${this.ring(half + 7, hh - 8, a)}L${this.ring(half * 0.7, hh + gable * 0.42, a * 0.96)}L${this.ring(half * 0.2, top, a * 0.8)}`), 1.8, 'rgba(58,44,38,.55)'); // prettier-ignore
    // the ring at the top, with the lamp inside showing through, half under its flap
    const [cx, cy] = this.pt(half, top);
    s.fill(oval(cx, cy + 1, half * 0.2, 7), '#6b3a1c', z - 28, 0, 0.6, '#f0a04a');
    for (const x of [-18, -6, 6, 18]) s.ink(path(`M${cx + x} ${cy - 6}V${cy + 8}`), 2.2, '#4a2614');
    s.fill(path(`M${cx - half * 0.21} ${cy + 1}Q${cx - half * 0.1} ${cy - 11} ${cx + 2} ${cy - 7}L${cx - 4} ${cy + 9}Z`), '#cfcabf', z - 26, 0, 0.7); // prettier-ignore
    this.shape = {
      slope: [this.pt(half * 0.8, top), this.pt(half * 1.2, top), this.pt(-7, hh - 6), this.pt(w + 7, hh - 6)]
    };
    this.doorway(s);
    this.chimney(s);
  }
  doorway(s) {
    const [x, y] = this.pt(this.door, 96),
      z = this.z;
    s.fill(box(x - 8, y - 9, 62, 121, 1), this.col.trim, z + 3, 0, 0.1);
    s.line(path(`M${x - 1} ${y + 103}V${y - 1}H${x + 47}V${y + 103}`), 2.2, '#5a2a10', z + 5, 0, 0, '#ffb65c'); // the lamp inside, around the door
    s.fill(box(x, y, 46, 104), this.col.door, z + 6, 0, 0.05);
    for (const [v, h] of [
      [7, 40],
      [54, 40]
    ]) {
      s.ink(box(x + 6, y + v, 34, h, 2), 2, 'rgba(90,30,8,.75)');
      s.ink(box(x + 10, y + v + 4, 26, h - 8, 2), 1.2, 'rgba(255,214,140,.5)');
    }
    s.fill(oval(x + 40, y + 52, 2.4), '#d9c08a', z + 9);
    s.fill(box(x - 8, y + 72, 62, 36, 1), '#7d3a18', z + 10, 0, 0.6); // the sill, to be stepped over. It reaches down into the snow
  }
  chimney(s) {
    const { w, hh, gable, z } = this,
      [x, y] = this.pt(w / 2 + 10, hh + gable - 2);
    s.fill(box(x, y - 46, 9, 48), '#3a3c42', z - 24, 0, 0.1);
    s.fill(box(x - 3, y - 52, 15, 6, 2), '#4b4e55', z - 22, 0, 0.6);
    this.ch0 = [w / 2 + 14, hh + gable + 50];
  }
  spotsToTouch() {
    const [x, y] = this.pt(this.door - 8, 105),
      [cx, cy] = this.pt(this.w / 2, this.hh + this.gable);
    return [
      { box: [x, y, 62, 121], act: () => this.knock() },
      { box: [cx - 50, cy - 16, 100, 34], act: () => this.darken() } // the lamp, never the stove
    ];
  }
  roof() {
    // a light cover that slides off the canvas
    const { sheet: s, w, hh, gable, z } = this,
      half = w / 2,
      R = dice(7 + (this.x | 0)),
      edge = [];
    for (let i = 0; i <= 26; i++) edge.push(this.ring(half + 5, hh + R(-1, 7), (i / 26 - 0.5) * Math.PI * 0.99));
    const crown = [-1.5, -0.7, 0, 0.7, 1.5].map(a => this.ring(half * 0.23, hh + gable - 3, a)).reverse(),
      side = f => [this.ring(half * 0.7, hh + gable * 0.46 + 5, f * 1.5), this.ring(half * 0.4, hh + gable * 0.86 + 4, f * 1.5)]; // prettier-ignore
    s.within(poly(...edge, ...side(1), ...crown, ...side(-1).reverse()), () => {
      this.band(s, [half + 8, hh - 8], [half * 0.7, hh + gable * 0.46 + 5], SNOW, z + 1, 0.62);
      this.band(s, [half * 0.72, hh + gable * 0.44 + 5], [half * 0.2, hh + gable + 4], SNOW, z - 8, 0.8);
    });
    lip(s, [{ line: edge.slice(1, -1), z: z + 3, side: 0, sag: 0.15 }], 7, R);
    for (const [a, b] of [
      [-0.98, -0.3],
      [0.3, 0.98]
    ])
      // prettier-ignore
      for (let i = 0; i < 9; i++) {
        const [x, y] = this.ring(half + 3, 2, mix(a, b, i / 8) * 1.5);
        s.fill(oval(x, y + 9, 26, R(12, 19)), SNOW, z + 9, a, 0.6);
      }
  }
  lights(add, t, fl) {
    super.lights(add, t, fl);
    add(this.wx(this.w / 2), 50 * this.k, this.z + 14, 250 * this.k, [1.15, 0.6, 0.23].map(c => c * this.lit * fl(this.x, 0.03)), 26 * this.k); // prettier-ignore
  }
}

/* ---------- The shop and the log house ---------- */
function planks(house, s, R) {
  const { w, side, hh, gable, z, col } = house,
    P = (u, v) => house.pt(u, v),
    roofAt = u => hh + gable - (Math.abs(u - w / 2) * gable * 2) / w;
  s.fill(poly(P(w, -10), P(w + side, side * 0.2 - 10), P(w + side, hh + side * 0.1), P(w, hh)), col.side, z - 30, 0.72);
  s.fill(poly(P(0, -10), P(0, hh), P(w / 2, hh + gable), P(w, hh), P(w, -10)), col.front, z, 0, 0.05);
  for (let u = 6; u < w; u += R(10, 15)) {
    s.ink(poly(P(u, -10), P(u, roofAt(u))), 1.2, 'rgba(16,20,26,.42)');
    if (R() < 0.7) s.wash(poly(P(u, R(0, 40)), P(u, roofAt(u)), P(u + 9, roofAt(u + 9)), P(u + 9, R(0, 40))), R() < 0.5 ? 'rgba(236,230,206,.10)' : 'rgba(40,30,24,.16)'); // prettier-ignore
  }
  for (let t = 0.05; t < 1; t += R(0.06, 0.1)) s.ink(poly(P(w + side * t, side * 0.2 * t - 8), P(w + side * t, hh + side * 0.1 * t)), 1, 'rgba(16,20,26,.4)'); // prettier-ignore
  for (const u of [0, w - 9]) s.fill(box(...P(u, hh + 4), 9, hh + 12), col.trim, z + 4, 0, 0.1);
}
function buildHouses() {
  const near = new Ger({ x: 570, z: -250 }),
    second = new Ger({ x: 90, z: -440, w: 300 });
  shop = new House({
    x: 978,
    z: -215,
    w: 196,
    side: 130,
    hh: 126,
    gable: 58,
    door: 138,
    win: [],
    snow: 13,
    sag: 0.4,
    banked: 0.6,
    walls: planks,
    col: { front: '#67806a', side: '#5c735f', trim: '#8fb0c4', door: '#6d4a33', roof: '#4a4240' }
  });
  const log = new House({
    x: 1395,
    z: -400,
    long: true,
    w: 310,
    side: 150,
    hh: 118,
    gable: 92,
    door: 132,
    win: [
      [34, 38, 48, 46],
      [226, 38, 48, 46]
    ],
    snow: 15,
    sag: 0.4,
    banked: 0.7,
    col: { front: '#6d4a34', log: '#5f402d', side: '#52382a', trim: '#7fa6c0', door: '#5a7f96', roof: '#40383a' }
  });
  houses = [near, shop, second, log];
}

/* ---------- Trees ---------- */
// A Siberian larch in winter, with no needles: a straight trunk, level branches turned up at the ends, and hanging twigs
function larch(w, h, seed) {
  const s = new Sheet(w, h, { ss: 1.4, snow: 1 }),
    R = dice(seed),
    x = w / 2,
    TWIG = '#3b302e';
  s.fill(path(`M${x - 8} ${h}L${x - 1.4} 6H${x + 1.4}L${x + 8} ${h}Z`), '#4a3a34', 0, 0, 0.1);
  for (let i = 0; i < 24; i++) s.ink(path(`M${x + R(-4, 4)} ${h - R(h * 0.7)}v${R(8, 20)}`), 1.3, 'rgba(20,12,12,.5)');
  for (let y = h * 0.07, side = 1; y < h * 0.84; y += R(3, 9)) {
    side = R() < 0.72 ? -side : side;
    const reach = Math.min(w * 0.46, (8 + Math.sin(Math.min(1, y / h / 0.7) * 1.5) * w * 0.42) * R(0.45, 1)),
      sag = reach * R(0.04, 0.22),
      lift = reach * R(0.1, 0.34),
      at = t => [x + side * reach * t, y + sag * Math.sin(t * 2.6) - lift * t ** 2.6];
    s.line(
      path('M' + [0, 0.2, 0.4, 0.6, 0.8, 1].map(at).join('L')),
      0.9 + reach / 52,
      TWIG,
      R(-20, 20),
      side * 0.4,
      0.2
    );
    for (let t = R(0.15, 0.3); t < 1; t += R(5, 11) / reach) {
      const [a, b] = at(t),
        out = side * R(4, 15) * (1.1 - t * 0.5),
        up = R() < 0.4;
      s.ink(path(`M${a} ${b}q${out * 0.5} ${up ? -2 : 3} ${out} ${up ? -R(4, 10) : R(4, 15)}`), R(0.7, 1.1), TWIG);
    }
    if (R() < 0.62) {
      const t = R(0.03, 0.35),
        long = R(0.26, 0.5); // it lies along the bend of the branch
      s.line(
        path('M' + [0, 0.25, 0.5, 0.75, 1].map(q => at(Math.min(1, t + long * q))).join('L')),
        R(2.2, 3.8),
        SNOW,
        24,
        side * 0.2,
        0.8
      );
    }
  }
  return s;
}

/* ---------- Things in the yard ---------- */
function buildParts() {
  const R = dice(41);
  parts.shade = shade('#3f5f78');
  {
    // The bench outside the shop, and a parcel that has come for you
    const s = (parts.parcel = new Sheet(170, 100, { ss: 2.2, snow: 1 }));
    for (const x of [26, 128]) s.fill(box(x, 60, 9, 38), '#4e3a2c', 0, 0, 0.05);
    s.fill(poly([14, 56], [26, 48], [152, 48], [146, 56]), '#8a6a4c', 2, 0, 0.8);
    s.fill(box(14, 56, 132, 8, 1), '#6f523a', 3, 0, 0.1);
    lip(s, [{ line: [[14, 56], [54, 56]], z: 5, side: 0, sag: 0.3 }], 7, R); // prettier-ignore
    s.fill(poly([64, 20], [74, 12], [132, 12], [124, 20]), '#c09a68', 6, 0, 0.8);
    s.fill(poly([124, 20], [132, 12], [132, 43], [124, 52]), '#7e5f3c', 5, 0.7);
    s.fill(box(64, 20, 60, 33, 1), '#a88150', 7, 0, 0.1);
    s.ink(path('M88 53V20L97 12M64 38H124L132 29'), 2, '#ece0c4');
    s.fill(poly([90, 23], [121, 26], [118, 46], [88, 43]), '#f1e6cb', 8, 0, 0.1); // the sticker's envelope, tucked under the string
    s.wash(poly([99, 30], [108, 31], [107, 39], [98, 38]), '#b5231a');
    s.ink(path('M88 40L121 34'), 1.8, '#ece0c4');
  }
  // The board on the front of the shop, with slips of paper pinned to it
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#8fb0c4', back: '#8a5a2e', snow: 5 }, [
    [27, 38, 24, 32, -0.04, '#f0dfb4', 5], [56, 37, 32, 22, 0.03, '#f6f0e2', 3], [94, 38, 20, 30, 0.05, '#e8eef0', 4],
    [119, 36, 20, 24, -0.05, '#ecd591', 3], [28, 77, 30, 26, 0.04, '#f6f0e2', 3], [62, 66, 24, 38, -0.02, '#f0dfb4', 6],
    [91, 74, 22, 30, 0.03, '#f6f0e2', 4], [117, 67, 22, 36, -0.03, '#e8eef0', 5]
  ]);
  {
    // A horse sled, waiting for thicker ice: bent runners, and a back that flares
    const s = (parts.sled = new Sheet(260, 130, { ss: 1.8, snow: 1 }));
    for (const [y, z, c] of [
      [106, -8, '#6b4c34'],
      [120, 6, '#8a6646']
    ]) {
      s.line(path(`M18 ${y}H196Q238 ${y} 240 ${y - 44}`), 7, c, z, 0, 0.4);
      for (const x of [44, 100, 156]) s.line(path(`M${x} ${y}V${y - 32}`), 6, c, z, 0, 0.1);
    }
    s.fill(poly([26, 86], [40, 72], [190, 72], [182, 86]), '#a07a54', 0, 0, 0.85);
    s.fill(box(26, 86, 156, 6, 1), '#7a5a3e', 8, 0, 0.1);
    s.line(path('M182 88L238 78'), 4, '#7a5a3e', 6, 0, 0.3);
    s.line(path('M28 88L4 26M42 74L22 16M4 26L22 16'), 5, '#8a6646', 3, -0.3, 0.2);
    for (let i = 1; i < 5; i++) s.line(path(`M${28 - i * 5} ${88 - i * 12.5}L${42 - i * 4} ${74 - i * 11.8}`), 3.4, '#a07a54', 4, -0.3, 0.3); // prettier-ignore
    lip(s, [{ line: [[34, 80], [186, 80]], z: 8, side: 0, sag: 0.3 }], 13, R); // prettier-ignore
  }
  {
    // Split larch, stacked for the stove
    const s = (parts.wood = new Sheet(190, 104, { ss: 1.7, snow: 1 }));
    s.fill(poly([6, 100], [12, 34], [174, 32], [184, 100]), '#2c1a12', -4, 0, 0.05);
    for (let row = 0; row < 6; row++)
      for (let x = 5 + (row % 2) * 7; x < 172 - row * 1.5; x += R(13, 18)) {
        // each piece is a quarter of a trunk, seen from its cut end, lying any way up
        const y = 95 - row * 11.6,
          a = R(6.28),
          r = R(9.5, 12),
          p = q => [x + 7 + Math.cos(a + q) * r * (q ? 0.9 : 0.55), y + Math.sin(a + q) * r * (q ? 0.72 : 0.5)],
          end = path(`M${p(0)}L${p(2.1)}Q${p(3.14)} ${p(4.2)}Z`);
        s.fill(end, ['#b98a5c', '#a67648', '#c9a274'][R(3) | 0], 0, R(-0.3, 0.3), 0.1);
        s.ink(end, 1.4, 'rgba(46,24,14,.85)');
      }
    lip(s, [{ line: [[8, 32], [178, 32]], z: 6, side: 0, sag: 0.4 }], 13, R); // prettier-ignore
  }
  {
    // Rough posts and three rails, along the shore
    const s = (parts.rails = new Sheet(380, 92, { ss: 1.5, snow: 1 }));
    for (const y of [26, 46, 66]) {
      const a = R(-3, 3);
      s.line(path(`M2 ${y + a}Q190 ${y + R(-3, 3)} 378 ${y - a}`), 5, '#5c4a40', 1, 0, 0.4);
      s.line(path(`M6 ${y + a - 3}Q190 ${y - 4} 374 ${y - a - 3}`), 2.6, SNOW, 2, 0, 0.8);
    }
    for (let x = 14; x < 380; x += 88) {
      s.line(path(`M${x} 92L${x + R(-3, 3)} 12`), 9, '#66534a', 4, 0, 0.1);
      heap(s, x, 13, 13, 6);
    }
  }
  {
    // Close boards around a yard, white once
    const s = (parts.boards = new Sheet(330, 128, { ss: 1.5, snow: 1 }));
    s.fill(box(4, 34, 322, 94), '#4a4640', -4);
    for (let x = 4; x < 326; x += 13) {
      const y = 22 + R(-3, 3);
      s.fill(box(x, y, 12, 128 - y), ['#a3a49e', '#94958f', '#aeaea6'][R(3) | 0], 0, 0, 0.05);
      for (let i = 0; i < 3; i++)
        s.ink(path(`M${x + R(2, 10)} ${y + R(4, 70)}v${R(14, 50)}`), R(0.8, 2), 'rgba(74,58,48,.3)');
    }
    lip(s, [{ line: [[2, 22], [328, 22]], z: 4, side: 0, sag: 0.4 }], 9, R); // prettier-ignore
  }
  for (const i of [0, 1, 2]) {
    // Dry grass, standing through the thin snow
    const s = (parts['grass' + i] = new Sheet(110, 46, { ss: 1.7 }));
    for (let j = 0; j < 26; j++) {
      const x = 55 + R(-34, 34) * R(0.4, 1);
      s.line(path(`M${x} ${46 - Math.abs(x - 55) * 0.3 - R(6)}q${R(-3, 3)} -14 ${R(-9, 14)} ${-R(18, 40)}`), 1.2, ['#a68f5e', '#8d7748', '#bfa873'][R(3) | 0], j - 13, R(-0.3, 0.3), 0.9); // prettier-ignore
    }
  }
  parts.sign = mapBoard({ post: '#5a463a', wood: '#75593f', snow: 9 });
  Object.assign(parts, snowman());
}
function build() {
  hills();
  buildHouses();
  buildParts();
  const O = standIn(things);
  // just past the farthest a snowball can go, so that none is lost behind it
  O(parts.lake, 960, -612, { k: 1, sink: 28, fog: 0.25, shadow: false });
  const tall = [larch(210, 520, 5), larch(180, 430, 17), larch(230, 600, 29)],
    tree = (s, x, z, k = 1, o) => O(s, x, z, { k: k * scaleAt(z), sink: 10, sway: 0.0015, bend: 0.03, ...o });
  const trees = [
    tree(tall[2], 40, -280),
    tree(tall[0], 455, -520, 1.05),
    tree(tall[1], 512, -470),
    tree(tall[1], 395, -555, 1.1, { flip: 1 }),
    tree(tall[0], 1800, -500, 1.15, { flip: 1 }),
    tree(tall[2], 1880, -330, 0.95, { flip: 1 }),
    tree(tall[1], 1335, -560, 1.05)
  ];
  for (let x = 130; x < 1000; x += 262) O(parts.rails, x, -535, { k: 0.826 * scaleAt(-535), sink: 10 });
  const yard = [1330, 1870].map(x => O(parts.boards, x, x < 1400 ? -430 : -400, { k: 0.95 * scaleAt(-420), sink: 12 }));
  const wood = O(parts.wood, 500, -262, { k: 0.86, sink: 12 }),
    sled = O(parts.sled, 1395, -90, { sink: 10, solid: 1 });
  const R = dice(77),
    tufts = [[80, 40], [300, -90], [520, 60], [890, -60], [980, 190], [1240, 30], [1560, -40], [1720, 210], [230, 250], [640, 310], [1330, 330], [1840, 20], [700, -330], [1290, -310]]; // prettier-ignore
  tufts.forEach(([x, z], i) =>
    O(parts['grass' + (i % 3)], x, z, {
      k: R(0.7, 1) * scaleAt(z),
      flip: i % 2,
      sink: 8,
      shadow: false,
      sway: 0.004,
      hollow: () => true // a snowball leaves no mark on blades this thin
    })
  );
  O(parts.parcel, shop.wx(66), shop.z + 40, {
    k: 0.82,
    sink: 9,
    solid: 1,
    fog: 0,
    touch: () => api.onmail && api.onmail()
  });
  O(parts.board, shop.wx(65), shop.z + 6, {
    k: 0.74 * shop.k,
    up: 56 * shop.k,
    sink: 0,
    solid: 1,
    fog: 0,
    shadow: false,
    touch: () => api.onnotices && api.onnotices()
  });
  sign = standMap(O, parts.sign, 1660);
  lamps = [
    new Lamp({
      sheet: parts.shade,
      z: shop.z + 30,
      k: 0.8,
      py: 0,
      len: 44,
      grab: 34,
      range: 520,
      color: [1.35, 0.8, 0.35],
      cast: 1,
      at: () => [shop.wx(shop.door + 23), 158 * shop.k]
    }),
    (signLamp = mapLamp(sign, { sheet: parts.shade, k: 0.8, py: 0, len: 44, color: [1.5, 0.92, 0.42] }))
  ];
  things.push(...houses);
  feet = [
    ...mapFeet(sign),
    [sled, -60, 0.6],
    [sled, 60, 0.6],
    [wood, -40],
    [wood, 40],
    ...trees.map(t => [t, 0, 0.7]),
    ...yard.flatMap(y => [-110, 0, 110].map(d => [y, d]))
  ];
}

/* ---------- Visitors ---------- */
// Padded coats and warm hats
const LOOKS = [
  {
    long: 1,
    coat: '#2c3440',
    coatD: '#222933',
    mitten: '#1c1e22',
    scarf: '#7c8894',
    hat: '#5b4632',
    trouser: '#22252b'
  },
  { coat: '#7a2f2a', coatD: '#602521', mitten: '#22242a', scarf: '#d9d2c4', hat: '#2b2d33', trouser: '#2a2e38' },
  { coat: '#39573f', coatD: '#2d4632', mitten: '#3a2c22', scarf: '#b98a4a', hat: '#6b5136', trouser: '#25272c' }
];
// An armful of split wood for the next ger. A faint glow keeps it from being lost against a dark coat
function firewood(x, y, s) {
  for (let i = 0; i < 5; i++) {
    const v = y - 22 - (i % 3) * 6;
    s.line(
      path(`M${x - 34 + (i % 2) * 4} ${v}h30`),
      5.4,
      ['#d9a872', '#c08f5c', '#ecc08c'][i % 3],
      9 + i,
      0.2,
      0.5,
      '#3d2a18'
    );
  }
}
// Winter fur hanging in points along a belly, from `a` to `b`
function fringe(s, a, b, y, color) {
  let d = `M${a} ${y - 8}`;
  for (let x = a, i = 0; x < b; x += 5, i++) d += `L${x} ${y}L${x + 1} ${y + 5 + ((i * 7) % 5)}L${x + 5} ${y}`;
  s.fill(path(d + `L${b} ${y - 8}Z`), color, 1);
}
// One rider on a small, shaggy horse, in a plain winter deel tied with a sash
function rider() {
  const s = live('rider', 250, 230),
    { deel, dark, sash } = any([
      { deel: '#2b3d63', dark: '#22304f', sash: '#c9762c' },
      { deel: '#5a4030', dark: '#473226', sash: '#5f8a4a' }
    ]),
    [coat, shag, mane] = any([
      ['#8a6844', '#735537', '#2f241e'],
      ['#6b4a34', '#573b29', '#231a17'],
      ['#a59a88', '#8b806f', '#59524a']
    ]),
    Y = 226;
  const paint = t => {
    s.clear();
    const p = t * 7.4,
      bob = Math.abs(Math.sin(p)) * 2.6,
      y = Y - 74 - bob;
    const leg = (x, phase, near) => {
      const a = Math.sin(p + phase),
        lift = Math.max(0, Math.cos(p + phase)) * 9;
      s.line(path(`M${x} ${y + 16}L${x + a * 9} ${y + 42}L${x + a * 17 - lift * 0.7} ${Y - 4 - lift}`), near ? 9 : 8, near ? shag : mane, near ? 6 : -6, 0, 0.1); // prettier-ignore
      s.line(path(`M${x + a * 17 - lift * 0.7} ${Y - 6 - lift}l4 4`), 7, '#1c1613', near ? 6 : -6);
    };
    leg(82, 0, 0);
    leg(160, Math.PI, 0);
    leg(76, Math.PI, 1);
    leg(153, 0, 1);
    const flick = Math.sin(p) * 4;
    s.fill(path(`M66 ${y - 15}Q44 ${y - 12} 42 ${y + 14}Q40 ${y + 36} ${36 + flick} ${y + 56}Q${50 + flick} ${y + 48} 54 ${y + 24}Q56 ${y + 4} 68 ${y - 4}Z`), mane, -2, -0.2, 0.2); // prettier-ignore
    s.fill(path(`M60 ${y - 14}Q88 ${y - 30} 122 ${y - 20}Q150 ${y - 28} 172 ${y - 14}Q174 ${y + 14} 154 ${y + 22}Q112 ${y + 34} 74 ${y + 22}Q54 ${y + 8} 60 ${y - 14}Z`), coat, 0, 0, 0.3); // prettier-ignore
    fringe(s, 72, 160, y + 22, coat);
    // the neck and the head, low as it walks into the wind
    s.fill(
      path(`M146 ${y - 14}Q168 ${y - 44} 190 ${y - 56}L206 ${y - 42}Q190 ${y - 18} 172 ${y + 10}Z`),
      coat,
      3,
      0.2,
      0.3
    );
    s.fill(path(`M186 ${y - 60}Q204 ${y - 64} 214 ${y - 48}L230 ${y - 30}Q228 ${y - 20} 216 ${y - 22}Q200 ${y - 28} 190 ${y - 40}Z`), coat, 4, 0.3, 0.2); // prettier-ignore
    s.fill(poly([190, y - 58], [190, y - 72], [198, y - 60]), shag, 5, 0, 0.3);
    s.wash(oval(206, y - 48, 2.2), '#130e0c');
    s.fill(
      path(`M144 ${y - 18}Q160 ${y - 52} 190 ${y - 68}L198 ${y - 56}Q176 ${y - 44} 166 ${y - 8}Z`),
      mane,
      5,
      0,
      0.3
    );
    s.ink(path(`M218 ${y - 34}L198 ${y - 48}M216 ${y - 28}Q176 ${y - 18} 136 ${y - 42}`), 1.8, '#3a2417');
    // the rider
    s.fill(path(`M92 ${y - 24}Q112 ${y - 34} 134 ${y - 22}L130 ${y - 14}H96Z`), '#7a3b28', 5, 0, 0.5);
    s.line(path(`M116 ${y - 24}Q134 ${y - 10} 130 ${y + 10}`), 17, dark, 8, 0.1, 0.2);
    s.line(path(`M130 ${y + 10}l0 14l12 3`), 9, '#1d1916', 8, 0, 0.1);
    s.fill(
      path(`M92 ${y - 18}Q90 ${y - 60} 104 ${y - 80}H124Q136 ${y - 62} 134 ${y - 20}Q112 ${y - 8} 92 ${y - 18}Z`),
      deel,
      7,
      0,
      0.1
    );
    s.line(path(`M92 ${y - 36}Q112 ${y - 30} 134 ${y - 37}`), 7, sash, 9, 0, 0.2);
    s.ink(path(`M112 ${y - 80}Q128 ${y - 66} 131 ${y - 42}`), 2, sash);
    s.line(path(`M106 ${y - 70}Q112 ${y - 50} 138 ${y - 44}`), 12, dark, 10, 0.1, 0.3);
    s.fill(oval(141, y - 43, 5.4), '#2a211c', 11, 0, 0.2);
    s.fill(oval(116, y - 91, 10, 11), '#b98362', 8, 0.3, 0.1);
    s.fill(path(`M101 ${y - 92}Q101 ${y - 112} 117 ${y - 111}Q130 ${y - 110} 129 ${y - 97}Q116 ${y - 101} 110 ${y - 96}L108 ${y - 82}Q101 ${y - 84} 101 ${y - 92}Z`), '#5b4430', 10, 0, 0.4); // prettier-ignore
    s.line(path(`M105 ${y - 98}Q117 ${y - 104} 128 ${y - 99}`), 6, '#a78a63', 11, 0, 0.4); // its fur brim
  };
  return crossing({ sheet: s, paint, z: -55, k: 0.86, tone: 0.95, speed: 82, hitW: 80, hitH: 170, tracks: [], steps: [[-34, 3], [44, 3]] }); // prettier-ignore
}
// A big, shaggy, black and tan dog of the kind that guards a camp. It comes to see what you have built
function bankhar(s, still, stride) {
  const COAT = '#2a2624',
    TAN = '#8f5c32',
    step = still ? 0 : stride / 10,
    up = still ? -9 : 0; // it lifts its head to look
  const leg = (x, phase, near) => {
    const a = still ? 0 : Math.sin(step + phase) * 10;
    s.line(path(`M${x} 66L${x + a * 0.4} 82`), near ? 13 : 11, near ? COAT : '#1b1817', near ? 3 : -3);
    s.line(path(`M${x + a * 0.4} 80L${x + a} 98h3`), near ? 8.5 : 7.5, near ? TAN : '#6b4425', near ? 3 : -3);
  };
  leg(44, 0, 0);
  leg(92, 2.6, 0);
  // the tail, curled over its back
  s.line(path('M34 50Q18 42 24 28Q32 20 40 30'), 11, COAT, 1, 0, 0.4);
  s.fill(path('M32 50Q40 36 62 40Q84 34 100 40Q112 50 104 68Q100 80 84 76Q60 82 44 76Q28 72 32 50Z'), COAT, 1, 0, 0.35);
  fringe(s, 38, 104, 74, COAT);
  s.fill(path(`M88 42Q96 ${28 + up} 108 ${28 + up}L120 ${42 + up}Q116 62 100 68Q88 60 88 42Z`), COAT, 3, 0.1, 0.4); // the ruff
  s.fill(path(`M104 ${28 + up}Q112 ${19 + up} 122 ${24 + up}Q127 ${29 + up} 137 ${32 + up}Q141 ${36 + up} 137 ${40 + up}Q126 ${44 + up} 114 ${43 + up}Q103 ${40 + up} 104 ${28 + up}Z`), COAT, 5, 0.2, 0.3); // prettier-ignore
  s.fill(path(`M122 ${35 + up}Q132 ${34 + up} 138 ${37 + up}Q136 ${43 + up} 120 ${44 + up}Z`), TAN, 6, 0.2, 0.1);
  s.fill(path(`M106 ${25 + up}Q98 ${28 + up} 101 ${39 + up}Q109 ${38 + up} 111 ${27 + up}Z`), '#1b1817', 7, -0.2, 0.2);
  s.fill(oval(121, 25.5 + up, 2.3, 1.7), TAN, 7); // the pale spot over its eye
  s.wash(oval(121.5, 29.5 + up, 1.8), '#0c0a09');
  s.wash(oval(138, 34.5 + up, 2.6), '#0c0a09');
  leg(38, 2.6, 1);
  leg(98, 0, 1);
}
const guard = () =>
  passer({ sheet: live('guard', 160, 104), paint: bankhar, z: 45, k: 0.8, tone: 0.6, hitW: 70, hitH: 86, speed: 92 });
// The wind off the lake lifts the dry snow and sends it along the ground
function gust() {
  const dir = Math.random() < 0.5 ? 1 : -1,
    v = world.view,
    from = dir > 0 ? v.x - 80 : v.x + v.w + 80;
  return {
    step(t, dt) {
      const x = from + dir * t * 620;
      for (let i = 0; i < 9; i++) puff(x - dir * rnd(0, 420), rnd(2, 26), rnd(-420, 260), 1, 150, 11, dir * 380);
      for (const o of things) if (o.bend && Math.abs(o.x - x) < 90) o.bv = (o.bv || 0) + dir * dt * 2.2;
      return t * 620 < v.w + 500;
    }
  };
}

/* ---------- The sticker, a luggage label in the shape of a ger ---------- */
const sticker = () => {
  const C = '#f6ead0',
    N = '#17234a',
    O = '#c8622a',
    G = '#d9a441',
    outer = 'M84 940V452L440 214H560L916 452V940Z',
    inner = 'M126 900V476L454 258H546L874 476V900Z',
    R = dice(5),
    dipper = [[596, 306], [622, 328], [600, 372], [572, 366], [542, 384], [516, 398], [498, 432]], // prettier-ignore
    hills = [];
  for (let x = 130; x < 880; x += R(9, 20))
    hills.push(`M${Math.round(x)} ${Math.round(516 + R(-4, 12))}v${-Math.round(R(8, 15))}`);
  const larch = (x, y, h) => {
    let d = `M${x} ${y}V${y - h}`;
    for (let i = 1; i < 9; i++) {
      const w = 6 + i * 3.4,
        at = y - h + (i * h) / 10;
      d += `M${Math.round(x - w)} ${Math.round(at - 3)}Q${x} ${Math.round(at + 9)} ${Math.round(x + w)} ${Math.round(at - 3)}`;
    }
    return d;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><path d="${inner}"/></clipPath><linearGradient id="sts" x2="0" y2="1"><stop offset="0" stop-color="#101a45"/><stop offset="1" stop-color="#3a5796"/></linearGradient></defs>
<path d="${outer}M60 646H940V800H60Z" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/>
<path d="${outer}" fill="${O}"/><path d="M104 920V463L446 235H554L896 463V920Z" fill="none" stroke="${G}" stroke-width="5"/><path d="${inner}" fill="${C}"/>
<g clip-path="url(#stk)"><path d="M120 240H880V560H120Z" fill="url(#sts)"/><path d="M${dipper.join('L')}M572 366L596 306" fill="none" stroke="#9fb4e6" stroke-width="2.5" opacity=".6"/>${dipper.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#fff6d8"/>`).join('')}
<path d="M120 508Q240 478 380 500T640 494T880 506V560H120Z" fill="#22336b"/><path d="${hills.join('')}" stroke="#16224c" stroke-width="4"/>
<path d="M120 530H880V606H120Z" fill="#2f6378"/><path d="M150 548L290 554L372 546M560 552L700 546L842 556M170 578L262 572M690 580L820 574" fill="none" stroke="#dcecf4" stroke-width="3" opacity=".75"/>
<path d="M120 596Q300 580 500 592T880 588V720H120Z" fill="#f4f7fb"/><path d="M120 634Q320 612 520 628T880 622V720H120Z" fill="#dbe5f3"/>
<path d="${larch(214, 616, 178)}${larch(268, 606, 130)}${larch(790, 612, 160)}" fill="none" stroke="#2b2230" stroke-width="5" stroke-linecap="round"/>
<path d="M464 470Q476 440 458 414T470 360" fill="none" stroke="#dfe7f4" stroke-width="9" stroke-linecap="round" opacity=".55"/><path d="M456 506V462H471V496Z" fill="#26262c"/>
<path d="M344 560Q500 588 656 560V640Q500 664 344 640Z" fill="#efe8d8"/><path d="M344 584Q500 612 656 584M344 612Q500 640 656 612" fill="none" stroke="#3a2c26" stroke-width="5"/>
<path d="M334 562Q352 512 458 488H542Q648 512 666 562Q500 594 334 562Z" fill="#fbfcfd"/><path d="M334 562Q500 594 666 562L660 548Q500 578 340 548Z" fill="#c8d5e8"/><path d="M456 489Q500 474 544 489Q500 502 456 489Z" fill="#ffc45e" stroke="#6b3a1c" stroke-width="4"/>
<path d="M462 566H538V660H462Z" fill="#ffc45e"/><path d="M468 572H532V660H468Z" fill="${O}"/><path d="M478 582H522V612H478ZM478 622H522V654H478Z" fill="none" stroke="#8a3c14" stroke-width="4"/></g>
<path d="M60 646H940L908 723L940 800H60L92 723Z" fill="${N}"/><path d="M84 660H918L890 723L918 786H84L110 723Z" fill="none" stroke="${G}" stroke-width="4"/>
<path d="M176.1 685.6H204V708.3L223.5 693.5Q227.6 690.4 229.5 688.5Q231.3 686.5 231.8 686.1Q232.2 685.7 232.6 685.5Q233.3 685 234.3 685Q235.3 685 235.9 685.6Q236.5 686.2 236.5 686.8Q236.5 687.5 236.4 688Q236.2 688.5 235.7 689.1Q234.6 690.4 231.5 692.7L219.3 702L239.8 752.2Q240.4 753.6 240.9 754.7L241.8 756.7L242.8 758.5Q243.2 759.3 243.5 760Q243.7 760.7 243.7 761.4Q243.6 762 243.3 762.6Q242.5 763.8 241.4 763.8Q239.9 763.8 239.1 762.9Q238.2 761.7 237.7 760.2L236.7 757.1Q236.2 755.6 235.4 753.5L215.5 704.9L204 713.6V763H176.1ZM321.3 755.1 321.4 760.6Q321.4 762.1 320.6 762.8Q319.8 763.6 318.7 763.6Q317.7 763.6 317 762.9Q316.4 762.2 316.4 761.1Q316.4 760 316.7 758.6Q317.1 756.9 317.1 750.1V710.2H289.5V763H261.6V685.6H289.5V706.2Q301.4 706.2 308.4 706.2Q315.4 706.2 317.1 706.2V696.7Q317.1 691.9 316.9 690.5L316.7 688.8Q316.6 688.1 316.6 687.5Q316.6 685 318.9 685Q319.7 685 320.6 685.7Q321.5 686.3 321.5 687.9L321.3 694.9V706L324.7 705.5Q325.7 705.5 326.4 706Q327 706.6 327 707.5Q327 709.7 323.6 710Q323 710.1 322.4 710.1Q321.9 710.1 321.3 710.2ZM355.2 695.7Q366.7 684.6 384 684.6Q401.3 684.6 412.2 695.5Q423.4 706.6 423.4 724.2Q423.4 741.7 412 753Q404.8 760 394.4 762.7Q389.2 764 382.3 764Q375.4 764 368.2 761.2Q361 758.4 355.6 753.1Q350.2 747.9 347 740.3Q343.8 732.8 343.8 723.9Q343.8 715 346.8 708Q349.9 700.9 355.2 695.7ZM384 688.6Q381 688.6 378.3 689.1V759.6Q380.9 760 384 760Q398.6 760 408.6 750.3Q419 740.2 419 724.2Q419 708.9 409.2 698.8Q399.3 688.6 384 688.6ZM390.3 677.3Q387.7 675.4 387.7 672.4Q387.7 667.6 393.1 666Q394.9 665.5 397.3 665.5Q399.7 665.5 401.5 666.1Q403.3 666.6 404.5 667.6Q406.9 669.6 406.9 672.6Q406.9 675.6 404.3 677.4Q401.8 679.3 398.4 679.3Q395.1 679.3 393.3 678.8Q391.6 678.2 390.3 677.3ZM362.9 677.3Q360.2 675.4 360.2 672.4Q360.2 667.6 365.6 666Q367.4 665.5 369.8 665.5Q372.3 665.5 374 666.1Q375.8 666.6 377 667.6Q379.4 669.6 379.4 672.6Q379.4 675.6 376.9 677.4Q374.3 679.3 371 679.3Q367.6 679.3 365.9 678.8Q364.1 678.2 362.9 677.3ZM500.2 685Q502.4 685 502.4 687.4Q502.4 688.6 501.7 690.1Q500.9 691.7 500.5 692.7L470.8 766L434.8 685.6H464.7L482.1 726.5L494.3 696Q496.2 691.1 496.8 688.9Q497.4 686.7 498.1 685.9Q498.9 685 500.2 685ZM519.9 759.1Q518 758 516.6 756.8Q515.2 755.6 515.2 754.2Q515.2 751.6 517.4 751.6Q518.9 751.6 520.7 753.2Q522.5 754.9 524.8 756.1Q527 757.3 529.6 758.2Q535 760 539.6 760Q544.2 760 546.7 759.4Q549.2 758.8 550.9 757.8Q554.5 755.5 554.5 752Q554.5 748.8 551.4 745.5Q548.8 742.7 544 738.8L534.6 731.5Q520.6 720.7 518 711.7Q517.2 708.6 517.2 704.8Q517.2 700.9 518.9 697.2Q520.6 693.5 524 690.7Q531.3 684.6 543.8 684.6Q550.2 684.6 555.3 686.5Q560.4 688.4 562.2 689.9Q564.1 691.4 564.1 692.6Q564.1 695.1 562 695.1Q560.8 695.1 559.4 693.9Q558.1 692.7 556.4 691.8Q554.7 690.9 552.6 690.2Q548 688.6 543.6 688.6Q535.4 688.6 535.4 694Q535.4 696.2 536.9 698.1Q539.5 701.5 547.2 707.7Q554.8 713.9 559.4 718.5Q564 723.2 566.4 726.9Q570.3 732.8 570.3 739.1Q570.3 745.4 568.1 749.8Q565.8 754.2 561.8 757.4Q553.4 764 541 764Q528.5 764 519.9 759.1ZM655.9 759 656 755.2V746.6Q648.3 759.4 633.2 762.9Q628.5 764 622.2 764Q615.9 764 609.1 761.4Q602.4 758.8 597.3 753.8Q586.1 743 586.1 725.3Q586.1 708.4 597.9 696.7Q610.2 684.6 628.8 684.6Q638.2 684.6 645.8 688.1Q650.5 690.2 652.4 692Q654.3 693.8 654.3 694.8Q654.3 695.9 653.6 696.7Q653 697.4 651.8 697.4Q650.6 697.4 649.2 696.2Q645 692.5 641.8 691.3Q638.6 690.2 636.7 689.7Q634.8 689.2 633.2 689Q630.9 688.6 627.7 688.6Q624.4 688.6 621.7 689.2V759.9Q622.3 760 622.9 760H624Q640.2 760 650.3 747.7Q653.8 743.5 656 737.7V732.5Q656 732.5 655.7 727.6Q655.7 724.7 658 724.7Q659.2 724.7 659.9 725.5Q660.5 726.2 660.5 727.4L660.2 731.9V752.3L660.5 760.8Q660.5 762.1 659.8 762.8Q659.1 763.6 658.1 763.6Q655.7 763.6 655.7 761.1Q655.7 760.4 655.9 759ZM693.2 695.7Q704.7 684.6 722 684.6Q739.3 684.6 750.3 695.5Q761.4 706.6 761.4 724.2Q761.4 741.7 750 753Q742.8 760 732.4 762.7Q727.2 764 720.3 764Q713.5 764 706.2 761.2Q699 758.4 693.6 753.1Q688.2 747.9 685 740.3Q681.8 732.8 681.8 723.9Q681.8 715 684.8 708Q687.9 700.9 693.2 695.7ZM722 688.6Q719 688.6 716.4 689.1V759.6Q718.9 760 722 760Q736.6 760 746.6 750.3Q757 740.2 757 724.2Q757 708.9 747.3 698.8Q737.4 688.6 722 688.6ZM728.3 677.3Q725.7 675.4 725.7 672.4Q725.7 667.6 731.1 666Q732.9 665.5 735.3 665.5Q737.7 665.5 739.5 666.1Q741.3 666.6 742.5 667.6Q745 669.6 745 672.6Q745 675.6 742.4 677.4Q739.8 679.3 736.4 679.3Q733.1 679.3 731.3 678.8Q729.6 678.2 728.3 677.3ZM700.9 677.3Q698.2 675.4 698.2 672.4Q698.2 667.6 703.6 666Q705.4 665.5 707.9 665.5Q710.3 665.5 712 666.1Q713.8 666.6 715 667.6Q717.5 669.6 717.5 672.6Q717.5 675.6 714.9 677.4Q712.3 679.3 709 679.3Q705.6 679.3 703.9 678.8Q702.1 678.2 700.9 677.3ZM829.9 758Q832.8 758 832.8 760.5Q832.8 761.5 831.6 762.2Q830.4 763 827.4 763H783V685.6H810.9V759.4H821.1Q824.6 759.4 827.1 758.7Q829.5 758 829.9 758Z" fill="${C}"/><path d="M316.3 850V817.8H316.3L333.5 842.2L330.9 841.6L348 817.8H348.1V850H342V831.6L342.4 834.7L331.9 849.6H331.9L321.1 834.7L322.2 831.8V850ZM372.2 834.6Q372.2 831.4 373.4 828.5Q374.6 825.7 376.8 823.5Q379 821.3 381.8 820Q384.7 818.8 387.9 818.8Q391.2 818.8 394 820Q396.9 821.3 399.1 823.5Q401.3 825.7 402.5 828.5Q403.8 831.4 403.8 834.6Q403.8 837.9 402.5 840.7Q401.3 843.6 399.1 845.7Q396.9 847.9 394 849.1Q391.2 850.3 387.9 850.3Q384.7 850.3 381.8 849.1Q379 847.9 376.8 845.7Q374.6 843.6 373.4 840.7Q372.2 837.9 372.2 834.6ZM378.5 834.6Q378.5 836.6 379.2 838.4Q380 840.2 381.3 841.6Q382.6 842.9 384.4 843.7Q386.1 844.5 388.2 844.5Q390.1 844.5 391.8 843.7Q393.5 842.9 394.8 841.6Q396.1 840.2 396.8 838.4Q397.5 836.6 397.5 834.6Q397.5 832.5 396.7 830.7Q396 828.9 394.7 827.5Q393.4 826.1 391.7 825.4Q390 824.6 388 824.6Q386 824.6 384.3 825.4Q382.5 826.1 381.2 827.5Q379.9 828.9 379.2 830.7Q378.5 832.5 378.5 834.6ZM455.5 851.3 432.1 830.1 433.9 831.1 434 850H427.9V817.9H428.1L451.1 839L449.7 838.4L449.6 819.1H455.7V851.3ZM506.8 846.9Q506.2 847.5 505 848.1Q503.9 848.7 502.3 849.2Q500.8 849.7 499.2 850Q497.6 850.3 496.2 850.3Q492.4 850.3 489.4 849.2Q486.4 848.1 484.2 846.1Q482.1 844.1 480.9 841.4Q479.8 838.7 479.8 835.4Q479.8 831.2 481.1 828.1Q482.4 824.9 484.6 822.8Q486.8 820.8 489.7 819.8Q492.5 818.8 495.7 818.8Q498.7 818.8 501.1 819.4Q503.6 820.1 505.3 821L503.4 826.7Q502.6 826.3 501.4 825.8Q500.1 825.4 498.8 825.2Q497.5 824.9 496.5 824.9Q494 824.9 492 825.5Q490.1 826.1 488.8 827.4Q487.5 828.7 486.8 830.5Q486.1 832.4 486.1 834.9Q486.1 837.1 486.9 838.8Q487.6 840.5 489 841.8Q490.3 843 492.2 843.6Q494.1 844.2 496.4 844.2Q497.7 844.2 498.7 844.1Q499.8 843.9 500.6 843.4V839.7H495.3V833.8H506.8ZM529.8 834.6Q529.8 831.4 531 828.5Q532.2 825.7 534.4 823.5Q536.6 821.3 539.4 820Q542.3 818.8 545.6 818.8Q548.8 818.8 551.7 820Q554.5 821.3 556.7 823.5Q558.9 825.7 560.2 828.5Q561.4 831.4 561.4 834.6Q561.4 837.9 560.2 840.7Q558.9 843.6 556.7 845.7Q554.5 847.9 551.7 849.1Q548.8 850.3 545.6 850.3Q542.3 850.3 539.4 849.1Q536.6 847.9 534.4 845.7Q532.2 843.6 531 840.7Q529.8 837.9 529.8 834.6ZM536.1 834.6Q536.1 836.6 536.8 838.4Q537.6 840.2 538.9 841.6Q540.2 842.9 542 843.7Q543.7 844.5 545.8 844.5Q547.7 844.5 549.4 843.7Q551.1 842.9 552.4 841.6Q553.7 840.2 554.4 838.4Q555.1 836.6 555.1 834.6Q555.1 832.5 554.4 830.7Q553.6 828.9 552.3 827.5Q551.1 826.1 549.3 825.4Q547.6 824.6 545.6 824.6Q543.6 824.6 541.9 825.4Q540.1 826.1 538.8 827.5Q537.5 828.9 536.8 830.7Q536.1 832.5 536.1 834.6ZM585.5 819.1H591.6V844.1H606.1V850H585.5ZM630.4 819.1H636.5V850H630.4ZM659 850 672.9 817.9H673.3L687.2 850H680.2L671.3 827.4L675.7 824.4L665 850ZM668.5 838.8H677.8L679.9 844H666.6Z" fill="${O}"/><path d="M306.3 869.4H310.3V886.1H320V890H306.3ZM333.8 882.4Q333.8 883.4 334.4 884.3Q335 885.2 336 885.7Q337 886.3 338.1 886.3Q339.4 886.3 340.3 885.7Q341.3 885.2 341.9 884.3Q342.5 883.4 342.5 882.4V869.4H346.5V882.5Q346.5 884.7 345.4 886.5Q344.2 888.2 342.3 889.2Q340.4 890.2 338.1 890.2Q335.8 890.2 333.9 889.2Q332 888.2 330.9 886.5Q329.8 884.7 329.8 882.5V869.4H333.8ZM357.4 890V868.6H357.4L368.9 884.8L367.1 884.4L378.5 868.6H378.6V890H374.5V877.7L374.8 879.8L367.8 889.7H367.8L360.6 879.8L361.3 877.9V890ZM389.9 869.4H394V890H389.9ZM435.1 881.4Q435.1 880.1 435.7 879.1Q436.3 878 437.4 877.4Q438.4 876.8 439.7 876.8Q441 876.8 442 877.4Q443.1 878 443.7 879.1Q444.3 880.1 444.3 881.4Q444.3 882.7 443.7 883.8Q443.1 884.8 442 885.4Q441 886 439.7 886Q438.4 886 437.4 885.4Q436.3 884.8 435.7 883.8Q435.1 882.7 435.1 881.4ZM489.5 890.2Q487.8 890.2 486.3 889.6Q484.7 889 483.8 888.1L485.9 884.9Q486.4 885.5 487.4 885.9Q488.3 886.3 489.2 886.3Q489.8 886.3 490.4 886Q490.9 885.7 491.3 885.2Q491.6 884.6 491.6 883.8Q491.6 882.9 491.3 882.2Q490.9 881.6 490.3 881.2Q489.6 880.8 488.7 880.8Q487.8 880.8 487 881.1Q486.3 881.3 485.2 881.9H485.2V871.4H494.4V875.4H488.7V878.4L488.2 877.5Q488.6 877.5 488.9 877.4Q489.3 877.4 489.7 877.4Q491.6 877.4 493 878.3Q494.4 879.1 495.1 880.6Q495.8 882 495.8 883.7Q495.8 885.5 495 887Q494.1 888.5 492.7 889.4Q491.2 890.2 489.5 890.2ZM512 890Q510.4 890 509 889.5Q507.6 888.9 506.5 887.7Q505.4 886.6 504.8 884.8Q504.2 883 504.2 880.6Q504.2 877.9 504.8 876.1Q505.4 874.3 506.4 873.2Q507.5 872.1 508.9 871.7Q510.3 871.2 512 871.2Q513.6 871.2 515 871.8Q516.4 872.3 517.5 873.5Q518.6 874.7 519.2 876.4Q519.8 878.2 519.8 880.6Q519.8 883.1 519.2 884.9Q518.6 886.7 517.5 887.8Q516.4 889 515 889.5Q513.6 890 512 890ZM512 886.1Q513.4 886.1 514.2 885.4Q514.9 884.7 515.3 883.4Q515.6 882.1 515.6 880.5Q515.6 879 515.3 877.8Q514.9 876.6 514.2 875.8Q513.4 875.1 512 875.1Q510.6 875.1 509.8 875.9Q509 876.6 508.7 877.8Q508.4 879.1 508.4 880.6Q508.4 882.1 508.7 883.4Q509 884.7 509.8 885.4Q510.6 886.1 512 886.1ZM527.4 874Q527.4 873.1 527.9 872.4Q528.3 871.6 529.1 871.2Q529.8 870.8 530.7 870.8Q531.6 870.8 532.4 871.2Q533.1 871.6 533.5 872.4Q534 873.1 534 874Q534 874.9 533.5 875.6Q533.1 876.4 532.4 876.8Q531.6 877.3 530.7 877.3Q529.8 877.3 529.1 876.8Q528.3 876.4 527.9 875.6Q527.4 874.9 527.4 874ZM530.7 875.2Q531.2 875.2 531.6 874.9Q531.9 874.5 531.9 874Q531.9 873.6 531.6 873.2Q531.2 872.9 530.7 872.9Q530.3 872.9 529.9 873.2Q529.6 873.6 529.6 874Q529.6 874.5 529.9 874.9Q530.3 875.2 530.7 875.2ZM561.9 890.8 546.3 876.7 547.5 877.4 547.6 890H543.5V868.6H543.7L558.9 882.6L558 882.2L558 869.4H562.1V890.8ZM602.3 871.4H607.9V890H603.8V875.4H602.3ZM625.3 890Q623.7 890 622.3 889.5Q620.9 888.9 619.8 887.7Q618.8 886.6 618.1 884.8Q617.5 883 617.5 880.6Q617.5 877.9 618.1 876.1Q618.7 874.3 619.8 873.2Q620.8 872.1 622.2 871.7Q623.7 871.2 625.3 871.2Q626.9 871.2 628.3 871.8Q629.8 872.3 630.8 873.5Q631.9 874.7 632.5 876.4Q633.2 878.2 633.2 880.6Q633.2 883.1 632.5 884.9Q631.9 886.7 630.8 887.8Q629.7 889 628.3 889.5Q626.9 890 625.3 890ZM625.3 886.1Q626.7 886.1 627.5 885.4Q628.3 884.7 628.6 883.4Q628.9 882.1 628.9 880.5Q628.9 879 628.6 877.8Q628.3 876.6 627.5 875.8Q626.7 875.1 625.3 875.1Q623.9 875.1 623.2 875.9Q622.4 876.6 622.1 877.8Q621.8 879.1 621.8 880.6Q621.8 882.1 622.1 883.4Q622.4 884.7 623.2 885.4Q623.9 886.1 625.3 886.1ZM648.9 890Q647.3 890 645.9 889.5Q644.5 888.9 643.4 887.7Q642.3 886.6 641.7 884.8Q641.1 883 641.1 880.6Q641.1 877.9 641.7 876.1Q642.3 874.3 643.3 873.2Q644.4 872.1 645.8 871.7Q647.2 871.2 648.9 871.2Q650.5 871.2 651.9 871.8Q653.3 872.3 654.4 873.5Q655.5 874.7 656.1 876.4Q656.7 878.2 656.7 880.6Q656.7 883.1 656.1 884.9Q655.5 886.7 654.4 887.8Q653.3 889 651.9 889.5Q650.5 890 648.9 890ZM648.9 886.1Q650.3 886.1 651.1 885.4Q651.9 884.7 652.2 883.4Q652.5 882.1 652.5 880.5Q652.5 879 652.2 877.8Q651.9 876.6 651.1 875.8Q650.3 875.1 648.9 875.1Q647.5 875.1 646.7 875.9Q646 876.6 645.6 877.8Q645.3 879.1 645.3 880.6Q645.3 882.1 645.6 883.4Q646 884.7 646.7 885.4Q647.5 886.1 648.9 886.1ZM664.3 874Q664.3 873.1 664.8 872.4Q665.2 871.6 666 871.2Q666.7 870.8 667.7 870.8Q668.6 870.8 669.3 871.2Q670 871.6 670.4 872.4Q670.9 873.1 670.9 874Q670.9 874.9 670.4 875.6Q670 876.4 669.3 876.8Q668.6 877.3 667.7 877.3Q666.7 877.3 666 876.8Q665.2 876.4 664.8 875.6Q664.3 874.9 664.3 874ZM667.7 875.2Q668.1 875.2 668.5 874.9Q668.8 874.5 668.8 874Q668.8 873.6 668.5 873.2Q668.1 872.9 667.7 872.9Q667.2 872.9 666.8 873.2Q666.5 873.6 666.5 874Q666.5 874.5 666.8 874.9Q667.2 875.2 667.7 875.2ZM680.4 869.4H694.5V873.3H684.5V877.7H693.3V881.6H684.5V886.1H694.9V890H680.4Z" fill="${N}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'khovsgol',
  name: 'Khövsgöl, Mongolia',
  picture:
    'A yard with two round felt gers, a small shop and a log house beside a lake that is just freezing, under a sky full of stars.',
  about: {
    text: 'This is Khatgal, the village at the south end of the lake. To see what holds a ger together, start here:',
    links: [['UNESCO on the Mongol ger', 'https://ich.unesco.org/en/RL/traditional-craftsmanship-of-the-mongol-ger-and-its-associated-customs-00872']] // prettier-ignore
  },
  sticker,
  notices,
  board: { frame: '#a9c3d2', wood: '#7a4f2a', pin: '#b3261d' },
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
    const n = v.w < 1000;
    Object.assign(sign, {
      x: v.x + v.w * (n ? 0.87 : 0.885),
      z: n ? 60 : 90,
      k: (n ? 0.86 : 1) * scaleAt(n ? 60 : 90)
    });
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    draw(dipper, 1010, 96, { px: 0.5, py: 0, sz: -995, fog: 0, em: 1 });
    drawStar();
    draw(far, 960, 180, { py: 0, sz: -1000, fog: 0.4 });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.026, 0.033, 0.07];
    m.moon = [0.05, 0.06, 0.105];
    m.fog = [0.022, 0.03, 0.062];
    m.s0 = [0.003, 0.005, 0.021];
    m.s1 = [0.024, 0.036, 0.086];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { carry: firewood, glow: 0 }) },
    rider: { odds: 2.5, start: rider },
    dog: { odds: 2.5, start: guard },
    wind: { odds: 2.4, start: gust },
    shed: { odds: 1.6, start: () => slideOff(houses) },
    tree: { odds: 1.2, start: () => sift(things) },
    star: { odds: 1.6, start: shootingStar }
  }
};
