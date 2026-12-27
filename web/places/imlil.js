// A village on its slope in the High Atlas, on a winter evening before the electric light came. Everything special to this
// place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { cat } from '../kit/cat.js';
import { donkey } from '../kit/donkey.js';
import { FlatHouse } from '../kit/flat.js';
import { Flame } from '../kit/flame.js';
import { fox } from '../kit/fox.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { haze, peaks, ridge } from '../kit/hills.js';
import { slideOff } from '../kit/house.js';
import { lantern } from '../kit/lantern.js';
import { crossing, handsUp, live, person, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { block, cap, round } from '../kit/solid.js';
import { dice, lip } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { birch, sift } from '../kit/trees.js';
import notices from './imlil-notices.js';

let far, feet, brass, wall, mail, board, post, oven, jars, sign, signLamp, old;
let houses = [],
  things = [],
  lamps = [],
  flames = [];
const parts = {};
const WOOD = '#5f4330',
  BLUE = '#3f7f96',
  GLASS = ['#b8621f', '#f0a04a', '#ffcd7e']; // candles and oil, from the top down

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [-100, -200],
    [420, -220],
    [960, -280],
    [1400, -200],
    [2020, -190]
  ],
  [
    [960, -280],
    [990, -40],
    [930, 260],
    [1000, 1150]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.7 + drifts(houses, x, z) * 0.5 + mounds(feet, x, z) * 0.8;

/* ---------- Far away ---------- */
// Snowy peaks behind a low gap, and the village stepping up its slope on the right
function valley() {
  const R = dice(37);
  far = new Sheet(2080, 460, { ss: 1.1 });
  ridge(far, 200, [[200, 150], [520, 176], [800, 236], [1010, 246], [1240, 200], [1560, 130], [2090, 110]], '#a4b1dc', -0.1, R); // prettier-ignore
  peaks(far, [[-20, 150], [60, 92], [130, 40], [210, 84], [300, 66], [400, 34], [470, 78], [560, 112], [650, 150], [760, 206], [860, 244], [960, 262], [1060, 236], [1150, 196], [1230, 140], [1310, 96], [1390, 118], [1480, 62], [1580, 84], [1690, 30], [1780, 70], [1890, 22], [1990, 60], [2100, 40]], R); // prettier-ignore
  ridge(far, 150, [[180, 130], [420, 210], [640, 262], [880, 286], [1080, 270], [1300, 226], [2090, 200]], '#5d6795', 0, R); // prettier-ignore
  const slope = ridge(far, 330, [[420, 330], [900, 336], [1100, 306], [1340, 232], [1620, 176], [1860, 150], [2090, 128]], '#4a5282', -0.1, R); // prettier-ignore
  const homes = [];
  for (let i = 0; i < 88; i++) {
    const x = R(1080, 2070),
      top = slope(x);
    homes.push([x, top + 16 + R() ** 0.8 * (344 - top)]);
  }
  for (let i = 0; i < 9; i++) homes.push([R(20, 700), R(318, 344)]);
  homes.sort((a, b) => a[1] - b[1]);
  homes.forEach(([x, foot], i) => {
    const near = 0.7 + ((foot - 140) / 200) * 0.6,
      [w, h, d] = [R(34, 62) * near, R(22, 46) * near, R(10, 16)],
      z = -960 + i / 4;
    far.fill(box(x - w / 2, foot - h, w, h), ['#8d6f6c', '#94786a', '#7c6462', '#9b7f74'][i % 4], z, 0, 0.05);
    far.fill(poly([x + w / 2, foot - h], [x + w / 2 + d, foot - h - 3], [x + w / 2 + d, foot - 3], [x + w / 2, foot]), '#54496a', z, 0.7, 0); // prettier-ignore
    far.fill(poly([x - w / 2 - 2, foot - h + 2], [x - w / 2 + d, foot - h - 5], [x + w / 2 + d + 1, foot - h - 5], [x + w / 2 + 1, foot - h + 2]), '#c3cfea', z + 0.1, 0, 0.8); // prettier-ignore
    for (let u = x - w / 2 + 7; u < x + w / 2 - 6; u += 13) far.fill(box(u, foot - h * 0.66, 4.5, 6, 0.5), R() < 0.3 ? '#ffb15a' : '#3a3048', z + 0.2, 0, 0, R() < 0.3 && '#ffb15a'); // prettier-ignore
  });
  haze(far, 330);
}

/* ---------- The houses ---------- */
// Earth plaster, patched by hand and never quite even
function plaster(s, at, wide, high, z, R) {
  for (let i = 0; i < (wide * high) / 900; i++) {
    const [x, y] = at(R(14, wide - 14), R(10, high - 8));
    s.wash(oval(x, y, R(5, 14), R(2, 7), R(-0.4, 0.4)), i % 2 ? 'rgba(255,226,196,.13)' : 'rgba(60,24,20,.12)');
  }
  for (let i = 0; i < 5; i++) {
    const [x, y] = at(R(20, wide - 20), R(30, high - 10));
    s.ink(path(`M${x} ${y}q${R(-8, 8)} ${R(6, 12)} ${R(-6, 6)} ${R(14, 24)}`), 1, 'rgba(50,20,18,.22)');
  }
}
// Rough stones from the fields, laid in earth
function fieldstone(s, at, wide, high, z, R) {
  for (let v = 2; v < high - 5; v += 13)
    for (let u = -R(16); u < wide; ) {
      const long = R(14, 34),
        [a, b] = [Math.max(1, u), Math.min(wide - 1, u + long - 2.4)];
      if (b > a + 4) {
        const [[x0, y1], [x1, y0]] = [at(a, v), at(b, Math.min(high - 1, v + 11))];
        s.fill(path(`M${x0 + 3} ${y0}H${x1 - 2}Q${x1 + 1} ${(y0 + y1) / 2} ${x1 - 3} ${y1}H${x0 + 2}Q${x0 - 1} ${(y0 + y1) / 2} ${x0 + 3} ${y0}Z`), ['#8f7a68', '#7d6b5f', '#a08a72', '#86705f'][(R() * 4) | 0], z, R(-0.2, 0.2), R(0, 0.2)); // prettier-ignore
      }
      u += long;
    }
}
// Brushwood laid along the edge of a roof, under the earth, so that the rain drips clear of the wall
function brushEdge(s, at, wide, high, z) {
  const R = dice(wide | 0);
  for (let u = -6; u < wide + 4; u += 3.4) {
    const [x, y] = at(u, high);
    s.line(path(`M${x + R(-2, 2)} ${y - 1}l${R(-3, 3)} ${R(9, 17)}`), 2.2, ['#6b4c36', '#523a2b', '#80604a'][(R() * 3) | 0], z + 6, 0, R(0, 0.4)); // prettier-ignore
  }
}
const small = (...us) => us.map(([u, v, dim]) => [u, v, 34, 40, ...(dim ? [0] : [])]);
const col = { front: '#b98570', side: '#96695c', frame: WOOD, trim: '#e6d6c2', door: '#6d4630' };
function buildHouses() {
  const size = { side: 130, glass: GLASS, lattice: true, masonry: plaster, edge: '#a07a66' };
  const left = new FlatHouse({
      ...size,
      x: 190, z: -330, w: 372, hh: 148,
      upper: { u: 0, w: 214, high: 118 },
      door: 262,
      col: { ...col, door: BLUE },
      win: small([38, 62], [116, 62], [190, 62, 1], [48, 206, 1], [132, 206]),
      sideWin: [[0.4, 62, 0.22, 36]]
    }), // prettier-ignore
    back = new FlatHouse({ ...size, x: 636, z: -650, w: 330, side: 100, hh: 156, upper: { u: 90, w: 240, high: 110 }, door: 48, col: { ...col, front: '#c09a6c', side: '#977757' }, edge: '#a98a66', win: small([140, 62], [214, 62, 1], [276, 62, 1], [130, 210], [240, 210, 1]) }), // prettier-ignore
    middle = new FlatHouse({ ...size, x: 1130, z: -570, w: 270, side: 100, hh: 150, door: 176, col: { ...col, front: '#a06f5c', side: '#80584c' }, win: small([34, 62], [104, 62, 1]) }), // prettier-ignore
    right = new FlatHouse({
      ...size,
      x: 1700, z: -330, flip: 1, w: 330, hh: 146,
      door: 232,
      masonry: fieldstone,
      col: { ...col, front: '#6d5749', side: '#6f5a4e' },
      edge: '#8b7462',
      win: small([40, 60], [138, 60]),
      sideWin: [[0.4, 60, 0.22, 36]],
      adorn(s, at, z) { brushEdge(s, at, this.w, this.hh, z); }
    }); // prettier-ignore
  houses = [left, back, middle, right];
}

/* ---------- Things in the lane ---------- */
// A lantern of brass, cut through all over, so that its light falls in spots
function pierced(s, x, y, k = 1) {
  s.through([k, 0, 0, k, x, y], () => {
    const B = '#a9782e',
      hole = (u, v, r) => s.fill(oval(u, v, r, r * 1.2), '#ffe2a0', 5, 0, 0, '#ffd884');
    s.ink(oval(0, -66, 6), 2.4, '#7a5524');
    s.fill(path('M-4 -60H4L7 -52H-7Z'), B, 3, 0, 0.4);
    s.fill(path('M-24 -24Q-26 -48 0 -53Q26 -48 24 -24Z'), B, 2, 0, 0.4);
    s.fill(box(-28, -26, 56, 7, 2), '#c8953f', 4, 0, 0.5);
    s.fill(path('M-24 -20H24L20 22H-20Z'), '#8f6425', 1, 0, 0.1);
    s.fill(path('M8 -20H24L20 22H7Z'), '#6f4c1c', 2, 0.6, 0);
    s.fill(box(-25, 21, 50, 6, 2), '#c8953f', 4, 0, 0.3);
    s.fill(path('M-18 27Q-12 44 0 47Q12 44 18 27Z'), B, 2, 0, -0.2);
    s.fill(oval(0, 50, 3.4), '#c8953f', 3);
    for (const [v, n, w, r] of [[-43, 3, 11, 1.8], [-33, 5, 9, 2], [34, 4, 8, 1.8]]) for (let i = 0; i < n; i++) hole((i - (n - 1) / 2) * w, v, r); // prettier-ignore
    // a star with petals around it on each side
    for (const [u, w] of [[-8, 1], [15, 0.62]]) {
      hole(u, 1, 3.2 * w + 0.6);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        hole(u + Math.cos(a) * 9 * w, 1 + Math.sin(a) * 11, 1.9);
      }
      for (const v of [-14, 16]) for (const d of [-9, 0, 9]) hole(u + d * w, v, 1.5);
    }
  });
}
// The spots of light it throws on the snow around its foot, in rings that grow wider
function spotSheet() {
  const s = new Sheet(560, 190, { ss: 1.3 });
  for (let ring = 0; ring < 6; ring++) {
    const n = 11 + ring * 2,
      far = 58 + ring * 41;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 1.3,
        [x, y] = [280 + Math.cos(a) * far, 95 + Math.sin(a) * far * 0.33],
        r = 5 + ring * 1.7;
      s.fill(oval(x, y, r, r * 0.42, Math.sin(2 * a) * 0.2), `rgba(255,214,150,${0.85 - ring * 0.11})`, 0, 0, 0.9, '#ff9a3c'); // prettier-ignore
    }
  }
  return s;
}
function buildParts() {
  const R = dice(29);
  {
    const s = (parts.hung = new Sheet(64, 104, { ss: 2.4 }));
    lantern(s, 32, 62);
    s.ink(path('M32 11V4'), 2.4, '#2a2624');
  }
  {
    const s = (parts.bracket = new Sheet(96, 124, { ss: 2.2, snow: 1 }));
    lantern(s, 56, 74, 0.9);
    // a board on the wall, the arm, and a brace under it
    s.fill(path('M3 14H12V52H3Z'), '#4a3226', 1, 0, 0.3);
    s.line(path('M8 26H58'), 4, '#3a2a22', 4, 0, 0.3);
    s.ink(path('M11 47Q15 34 30 28'), 3, '#2f221c');
    s.ink(path('M56 26V32'), 2.8, '#2a2624');
    s.line(path('M12 23H56'), 4, SNOW, 6, 0, 0.8);
  }
  {
    const s = (parts.brass = new Sheet(84, 150, { ss: 2.6, snow: 1 }));
    pierced(s, 42, 84);
    s.fill(path('M18 34Q20 24 42 23T66 34Q54 40 42 37T18 34Z'), SNOW, 8, 0, 0.8);
    parts.spots = spotSheet();
  }
  {
    // a pole of walnut wood with an arm, for the brass lantern
    const s = (parts.post = new Sheet(130, 260, { ss: 1.9, snow: 1 }));
    s.fill(path('M26 258L31 24Q37 16 43 24L48 258Z'), WOOD, 0, 0, 0.1);
    s.wash(path('M39 22L43 24L48 258H40Z'), 'rgba(20,10,14,.35)');
    s.line(path('M36 42H104'), 7, WOOD, 3, 0, 0.4);
    s.line(path('M40 78Q48 58 72 45'), 5, '#523a2b', 2, 0, 0.2);
    s.ink(path('M98 44v10'), 2.6, '#2a2624');
    s.line(path('M44 37H106'), 6, SNOW, 6, 0, 0.8);
    s.fill(path('M27 24Q28 10 37 10T47 24Q37 28 27 24Z'), SNOW, 6, 0, 0.8);
  }
  {
    // a low dry-stone wall
    const s = (parts.wall = new Sheet(330, 108, { ss: 1.7, snow: 1, side: 12 }));
    block(s, 8, 34, 280, 72, 26, '#4f4640', -4);
    fieldstone(s, (u, v) => [8 + u, 104 - v], 280, 70, 0, R);
    cap(s, 8, 34, 280, 26, 15, 2, R);
  }
  {
    // an oven of clay for flat loaves, with the fire at the back of it
    const s = (parts.oven = new Sheet(200, 150, { ss: 2, snow: 1 }));
    round(14, (a, b, side) => s.fill(path(`M${92 + a * 78} 146Q${92 + a * 80} 60 ${92 + a * 22} 40H${92 + b * 22}Q${92 + b * 80} 60 ${92 + b * 78} 146Z`), '#a9765a', 0, side, 0.25)); // prettier-ignore
    for (let i = 0; i < 14; i++) s.wash(oval(R(34, 150), R(66, 138), R(5, 12), R(2, 6), R(-0.4, 0.4)), i % 2 ? 'rgba(255,220,190,.14)' : 'rgba(50,20,16,.14)'); // prettier-ignore
    const g = s.e.createRadialGradient(80, 128, 3, 80, 122, 34);
    g.addColorStop(0, '#fff0b8');
    g.addColorStop(0.4, '#ff9a3c');
    g.addColorStop(1, '#6b2210');
    s.fill(path('M44 140V122Q46 90 80 90T116 122V140Z'), '#7d5644', 2, 0, 0.1);
    s.fill(path('M51 140V122Q54 97 80 97T109 122V140Z'), '#a8431c', 3, 0, 0, g);
    // a loaf leaning in the mouth of it
    s.fill(oval(94, 134, 15, 5.4), '#8a4f26', 5, 0, 0.5);
    s.fill(oval(94, 132, 14, 4.4), '#e0a863', 6, 0, 0.6);
    s.line(path('M36 145H124'), 9, '#8f7a68', 4, 0, 0.5);
    lip(s, [{ line: [[30, 70], [62, 46], [92, 39], [124, 46], [156, 72]], z: 10, side: 0, sag: 0.5 }], 17, R); // prettier-ignore
  }
  {
    // two clay jars and a basket of walnuts
    const s = (parts.jars = new Sheet(190, 120, { ss: 2, snow: 1 })),
      jar = (x, y, k, z, clay = '#b0714e') =>
        s.through([k, 0, 0, k, x, y], () => {
          round(9, (a, b, side) => s.fill(path(`M${a * 17} 0Q${a * 50} -34 ${a * 25} -70L${a * 13} -84H${b * 13}L${b * 25} -70Q${b * 50} -34 ${b * 17} 0Z`), clay, z, side, 0.1)); // prettier-ignore
          s.fill(oval(0, -86, 17, 5), '#c08660', z + 3, 0, 0.6);
          s.line(path('M-14 -82Q-38 -84 -31 -58M14 -82Q38 -84 31 -58'), 5.4, '#a86a48', z + 2, 0, 0.2);
          s.fill(path('M-18 -86Q-14 -99 0 -98T18 -86Q8 -80 0 -84T-18 -86Z'), SNOW, z + 5, 0, 0.8);
        });
    jar(42, 114, 1, 0);
    jar(103, 116, 0.74, 4, '#c79a6c');
    s.fill(path('M122 84H180L172 116Q150 121 130 116Z'), '#a8824e', 6, 0, 0.1);
    for (let v = 0; v < 4; v++) s.ink(path(`M${123 + v * 2} ${90 + v * 7}q28 6 ${56 - v * 4} 0`), 1.6, 'rgba(70,40,20,.5)');
    for (let i = 0; i < 20; i++) s.fill(oval(R(128, 174), R(77, 86), 4.6, 4), i % 2 ? '#c39a64' : '#a97f4c', 7, R(-0.3, 0.3), 0.4); // prettier-ignore
    s.line(path('M120 86Q151 94 182 86'), 6, '#8a6638', 9, 0, 0.4);
  }
  {
    // a plain yellow mailbox. No mark on it and no words
    const s = (parts.mail = new Sheet(84, 160, { ss: 2.4, snow: 1 }));
    s.fill(box(33, 100, 14, 58), WOOD, -1, 0, 0.1);
    block(s, 14, 34, 50, 70, 14, '#f0b420', 0);
    s.fill(box(21, 50, 36, 6, 2), '#2a1a0c', 3, 0, 0.1);
    s.fill(box(18, 46, 42, 4, 1), '#ffd050', 4, 0, 0.6);
    s.ink(box(22, 66, 34, 30, 2), 1.8, 'rgba(110,70,10,.6)');
    s.fill(oval(50, 82, 2.2), '#6b4712', 4);
    cap(s, 14, 34, 50, 14, 14, 4, R);
  }
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#5b3f2e', back: '#a08058', snow: 9 }, [
    [28, 38, 32, 26, -0.04, '#f2e7cf', 3], [66, 37, 28, 34, 0.03, '#e6d2a4', 5], [101, 38, 34, 24, -0.03, '#f4ecda', 3],
    [27, 71, 30, 32, 0.04, '#eadcc0', 4], [63, 77, 36, 24, -0.05, '#f0dfb4', 3], [105, 69, 28, 34, 0.04, '#f2e7cf', 5]
  ]);
  {
    const s = (parts.legs = new Sheet(190, 190, { ss: 1.7, snow: 1 }));
    for (const x of [16, 150]) block(s, x, 12, 12, 176, 10, '#4d3628');
    for (const x of [16, 150]) cap(s, x, 12, 12, 10, 8, 2, R);
  }
  parts.sign = mapBoard({ post: '#4d3628', wood: '#7d5a40', snow: 14 });
  Object.assign(parts, snowman());
}

/* ---------- Putting it together ---------- */
function build() {
  things = [];
  valley();
  buildHouses();
  buildParts();
  const O = standIn(things),
    BARK = { bark: '#6d6058', twig: '#564944' }, // walnut
    tree = (w, h, seed, thick, x, z, tall) => O(birch(w, h, seed, { ...BARK, thick, tall }), x, z, { k: scaleAt(z), sink: 14, sway: 0.0012, bend: 0.025 }), // prettier-ignore
    right = houses[3];
  old = tree(580, 640, 21, 22, 40, -190, 520);
  const trees = [old, tree(400, 540, 33, 10, 1880, -480, 440), tree(380, 500, 27, 9, 1040, -700, 400)];
  wall = O(parts.wall, 0, -40, { sink: 14, solid: 1, fog: 0 });
  post = O(parts.post, 0, -40, { sink: 14, solid: 1, fog: 0 });
  mail = O(parts.mail, 0, -39, { tone: 1.1, sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  const legs = O(parts.legs, 0, -60, { sink: 16, solid: 1, fog: 0 });
  board = O(parts.board, 0, -59, { sink: 0, solid: 1, fog: 0, shadow: false, legs, touch: () => api.onnotices && api.onnotices() }); // prettier-ignore
  jars = O(parts.jars, 0, 60, { sink: 12, solid: 1 });
  sign = standMap(O, parts.sign, 1660);
  oven = new Flame({ sheet: parts.oven, x: 0, z: 60, high: 30, range: 380, color: [1.5, 0.6, 0.18], cast: 1, solid: 1, sink: 12 }); // prettier-ignore
  flames = [
    (brass = new Flame({ sheet: parts.brass, x: 0, z: -39, high: 66, range: 520, color: [1.45, 0.82, 0.32], cast: 1, solid: 1, shadow: false })), // prettier-ignore
    new Flame({ sheet: parts.bracket, x: right.wx(292), z: right.z + 11, k: right.k, up: 30 * right.k, high: 52, px: 0.1, flip: 1, range: 380, color: [1, 0.52, 0.19], solid: 1, shadow: false }), // prettier-ignore
    oven
  ];
  post.touch = brass.touch;
  // the spots of light lie flat on the snow, so they are drawn before whoever and whatever stands there. They fade with the lantern,
  // and there is nothing to touch or to hit
  O(parts.spots, 0, -250, {
    shadow: false,
    missed: 1,
    hollow: () => true,
    draw: () => draw(parts.spots, brass.x, brass.y + brass.up + 6, { py: 0.5, k: brass.k, al: brass.lit, sz: -250, z: brass.z, em: 0.7 * brass.lit, fog: 0 }) // prettier-ignore
  });
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.2, 0.68, 0.27] }))];
  things.push(...flames, ...houses);
  feet = [
    [post, 0],
    [mail, 0],
    [oven, 0],
    ...mapFeet(sign),
    ...[-120, -40, 40, 110].map(d => [wall, d]),
    ...[-67, 67].map(d => [legs, d]),
    ...[-50, 0, 50].map(d => [jars, d]),
    ...trees.map(t => [t, 0])
  ];
}

/* ---------- Visitors ---------- */
// Plain wool. The first two have the hood up, and one of them leads the mule
const LOOKS = [
  { long: 1, hood: 1, coat: '#6b543f', coatD: '#523f2f', mitten: '#8c5a3a', scarf: '#c9b48c', hat: '#6b543f', trouser: '#2c2624' }, // prettier-ignore
  { long: 1, hood: 1, coat: '#8a7f70', coatD: '#6c6257', mitten: '#7a4a34', scarf: '#8c3f34', hat: '#8a7f70', trouser: '#2f2a28' }, // prettier-ignore
  { long: 1, coat: '#7a3f46', coatD: '#5e3036', mitten: '#d8cfba', scarf: '#d9a44a', hat: '#c9a24a', trouser: '#2a262e' }, // prettier-ignore
  { coat: '#3f5a66', coatD: '#30454f', mitten: '#c9a24a', scarf: '#d8cfba', hat: '#7a4632', trouser: '#2a2a30' }
];
const MULE = { coat: '#6b4a38', dark: '#3c2a22', pale: '#c2a585' };
// A mule under a striped blanket, and whoever leads it home. A tap, and it stops. It moves on when it is ready
function mule() {
  const s = live('mule', 360, 170),
    look = LOOKS[(Math.random() * 2) | 0],
    stop = handsUp(),
    k = 1.14,
    paint = t => {
      const step = stop.up > 0.4 ? 0 : t,
        st = Math.sin(step * 7);
      let halter;
      s.through([k, 0, 0, k, 24, 164 - 144 * k], () => {
        halter = donkey(s, 0, 144, t, stop.up, MULE);
        const y = 144 - 62;
        s.fill(path(`M22 ${y - 24}Q46 ${y - 28} 70 ${y - 24}L74 ${y + 8}Q46 ${y + 16} 18 ${y + 8}Z`), '#b04a38', 11, 0, 0.3);
        for (const [u, c] of [[30, '#e8d8b8'], [38, '#2f3a5c'], [54, '#2f3a5c'], [62, '#e8d8b8']]) s.line(path(`M${u} ${y - 24}L${u - 2 + (u - 46) * 0.1} ${y + 10}`), 3.6, c, 12, 0, 0.3); // prettier-ignore
        s.fill(path(`M20 ${y - 22}Q46 ${y - 33} 72 ${y - 22}Q46 ${y - 18} 20 ${y - 22}Z`), SNOW, 13, 0, 0.8);
      });
      halter = [24 + halter[0] * k, 164 - (144 - halter[1]) * k];
      s.ink(path(`M${halter}Q${(halter[0] + 236) / 2} ${Math.max(halter[1], 105) + 16} ${248 + 14 * st} 117`), 2.2, '#c9b48c'); // prettier-ignore
      s.through([1, 0, 0, 1, 190, 26], () => person(s, step, look));
    },
    trip = crossing({ sheet: s, paint, z: -130, k: 0.94, speed: 42, hitW: 140, hitH: 130, tracks: [], steps: [[-90, 2.6], [76, 4]], lamp: [292, 44], glow: [1.3, 0.68, 0.25], reach: 270, tone: 0.5 }), // prettier-ignore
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

/* ---------- The sticker, a mule and its driver under a brass lantern ---------- */
// The outlines of its lettering, in El Messiri
const NAME =
  'M351.3 850q-3.7 0-5.8-1.2-2-1.2-2.9-4.3-.8-3-.8-8.3v-56.2h13.8v56.2q0 4.8 1.3 7.7 1.3 2.9 6.1 2.9h1v3.2zM469.4 854.8q-7.6 0-12.4-2.4-4.8-2.4-6.9-7.4-2.2-5.1-2.2-13v-37.5l-23.2 55.5h-3.5l-28.4-57.7v57.7h-5.3v-70h12.9l25.7 52.1 21.7-52.1h13.9v52q0 9.6 1.6 14.4 1.7 4.9 6.1 5.7zM495.6 850v-56.2q0-4.8-1.3-7.7-1.3-2.9-6.1-2.9h-1.1v-3.2h12.7q3.8 0 5.8 1.3 2.1 1.3 2.9 4.3 .9 2.9 .9 8.2v51.4h36.6v4.8zM577.9 850q-3.7 0-5.8-1.2-2.1-1.2-2.9-4.3-.9-3-.9-8.3v-56.2h13.8v56.2q0 4.8 1.3 7.7 1.4 2.9 6.1 2.9h1.1v3.2zM616.2 850v-56.2q0-4.8-1.3-7.7-1.3-2.9-6.1-2.9h-1v-3.2h12.7q3.7 0 5.8 1.3 2 1.3 2.9 4.3 .8 2.9 .8 8.2v51.4h36.6v4.8z';
const REST =
  'M228.8 908v-21.4q0-1.8-.5-2.9-.5-1.1-2.3-1.1h-.6v-1h4.3q1.4 0 2.2 .4 .8 .5 1.1 1.6 .3 1 .3 3v6.9h11.3v-11.9h4.6v21.4q0 1.8 .5 2.9 .5 1.1 2.3 1.1h.5v1h-4.3q-1.4 0-2.2-.4-.7-.4-1.1-1.5-.3-1.1-.3-3.1v-7.8h-11.3v12.8zM265.1 908q-1.4 0-2.2-.4-.8-.4-1.1-1.5-.3-1.1-.3-3.1v-21.4h4.6v21.4q0 1.8 .5 2.9 .5 1.1 2.3 1.1h.5v1zM290.6 908.8q-3 0-5.6-1.1-2.6-1.1-4.5-3.1-1.8-1.9-2.9-4.5-1-2.7-1-5.7 0-3.8 1.6-6.9 1.5-3.1 4.4-4.9 2.9-1.8 6.8-1.8 3.7 0 6.2 1 2.4 .9 3.5 2.2 .8 1 .9 2.6 .1 1.6 .1 2.9h-1q-.8-3.6-2.9-5.3-2-1.7-5.6-1.7-2.4 0-4.1 1-1.8 1-2.9 2.7-1.1 1.7-1.6 3.8-.5 2.1-.5 4.4 0 4.8 1.2 7.6 1.3 2.8 3.4 4 2 1.2 4.5 1.2 2 0 3.3-.3 1.4-.3 2.5-.9v-7q0-.9 .2-1.7 .2-.9 1-1.6 .7-.7 2.2-1.1 1.4-.4 3.9-.4v.9q-1.6 0-2.2 1-.6 1-.6 2.8v7.3q-2.2 1.4-4.7 2-2.5 .6-5.6 .6zM313.1 908v-21.4q0-1.8-.5-2.9-.5-1.1-2.3-1.1h-.6v-1h4.4q1.4 0 2.1 .4 .8 .5 1.1 1.6 .4 1 .4 3v6.9h11.2v-11.9h4.6v21.4q0 1.8 .5 2.9 .5 1.1 2.3 1.1h.6v1h-4.4q-1.4 0-2.1-.4-.8-.4-1.1-1.5-.4-1.1-.4-3.1v-7.8h-11.2v12.8zM382.5 908.2q-1.1 0-2.5-.4-1.4-.3-2.7-1.4-1.3-1.1-2.2-3.4l-1-2.4h-10.8l-3.3 7.4h-1.9l11.5-26.4h1.5l9 21.4q.8 1.9 1.7 2.9 1 1 2.5 1.1v1q-.3 0-.8 .1-.5 .1-1 .1zM364 898.9h9.3l-4.5-10.9zM397.9 908v-24.7h-3.2q-2.2 0-3.5 1.1-1.3 1.1-1.3 3.6h-1v-3.2q0-.8 .3-1.5 .3-.8 1-1.2 .7-.5 2.1-.5h18.7v1.7h-8.6v24.7zM420.3 908v-21.4q0-1.8-.5-2.9-.5-1.1-2.3-1.1h-.6v-1h4.3q1.4 0 2.2 .4 .8 .5 1.1 1.6 .3 1 .3 3v19.7h14v1.7zM468.9 908.2q-1.1 0-2.5-.4-1.4-.3-2.7-1.4-1.3-1.1-2.2-3.4l-1-2.4h-10.8l-3.3 7.4h-1.9l11.5-26.4h1.5l9 21.4q.8 1.9 1.7 2.9 1 1 2.5 1.1v1q-.3 0-.8 .1-.5 .1-1 .1zM450.4 898.9h9.3l-4.5-10.9zM485.7 908.7q-1.7 0-3.3-.3-1.6-.4-2.9-1-1.4-.6-2.1-1.5-.8-.9-.8-2.1v-4.5h.9q.7 4.1 2.6 5.9 2 1.8 5.4 1.8 1.4 0 2.6-.5 1.2-.4 1.8-1.3 .7-.9 .7-2.2 0-1.7-1.1-2.9-1.1-1.2-3.1-2.4l-4.9-2.9q-2.7-1.6-3.8-3.2-1.1-1.7-1.1-3.9 0-3.1 2.3-5 2.3-1.8 6.2-1.8 1.6 0 3.1 .3 1.6 .3 2.9 .9 1.3 .7 2.1 1.5 .7 .9 .7 2.1v4.5h-.9q-.7-4.1-2.6-5.9-1.9-1.7-5.1-1.7-1.3 0-2.4 .5-1 .5-1.6 1.3-.6 .9-.6 2.2 0 1.6 1.1 2.7 1.1 1.1 3.1 2.3l5 2.9q2.6 1.5 3.8 3 1.3 1.5 1.3 3.7 0 3.5-2.5 5.5-2.4 2-6.8 2zM521.1 897.1q-1 0-1.6-.7-.7-.6-.7-1.6 0-1 .7-1.7 .6-.7 1.6-.7 1.1 0 1.7 .7 .7 .7 .7 1.7 0 1-.7 1.6-.6 .7-1.7 .7zM579.5 909.8q-2.9 0-4.6-.9-1.8-.9-2.5-2.8-.7-1.9-.7-4.9v-14.7l-9.3 21.5h-1.1l-10.6-22.1v22.1h-1.8v-26.4h4.4l9.6 20.1 8.7-20.1h4.6v19.6q0 3.6 .8 5.6 .7 1.9 2.5 2.1zM599.7 908.8q-3.9 0-6.8-1.9-2.9-1.8-4.5-5-1.6-3.1-1.6-7.1 0-4 1.6-7.1 1.6-3.2 4.5-5 2.9-1.9 6.8-1.9 3.9 0 6.8 1.9 2.8 1.8 4.4 5 1.6 3.1 1.6 7.1 0 4-1.6 7.1-1.6 3.2-4.4 5-2.9 1.9-6.8 1.9zM599.7 907.1q2.5 0 4.3-1.5 1.7-1.4 2.7-4.2 .9-2.8 .9-6.6 0-3.9-.9-6.6-1-2.8-2.7-4.2-1.8-1.5-4.3-1.5-2.5 0-4.3 1.5-1.8 1.4-2.7 4.2-1 2.7-1 6.6 0 3.8 1 6.6 .9 2.8 2.7 4.2 1.8 1.5 4.3 1.5zM641.3 908.4q-1.4 0-2.6-.6-1.2-.5-2.4-1.8-1.2-1.2-2.5-3.4l-4-6.7h-2.1v12.1h-4.6v-21.4q0-1.8-.5-2.9-.5-1.1-2.3-1.1h-.6v-1h10.8q1.1 0 2.5 .1 1.3 .2 2.7 .6 1.4 .4 2.6 1.2 1.2 .8 2 2.1 .7 1.3 .7 3.2 0 2.2-.9 3.6-1 1.3-2.5 2.1-1.5 .7-3.1 1.1l4.2 7q1.6 2.6 2.8 3.4 1.3 .9 2.4 1.1v.9q-.3 .2-1.1 .3-.7 .1-1.5 .1zM627.7 894.4h2.6q.9 0 1.9-.3 1-.3 1.9-1 .9-.6 1.4-1.7 .6-1.1 .6-2.6 0-1.6-.6-2.7-.5-1.1-1.4-1.7-.8-.7-1.8-1-1-.3-2-.3-.4 0-1.1 .1-.7 .1-1.5 .2zM662.9 908.8q-3.9 0-6.8-1.9-2.9-1.8-4.5-5-1.5-3.1-1.5-7.1 0-4 1.5-7.1 1.6-3.2 4.5-5 2.9-1.9 6.8-1.9 3.9 0 6.8 1.9 2.9 1.8 4.5 5 1.6 3.1 1.6 7.1 0 4-1.6 7.1-1.6 3.2-4.5 5-2.9 1.9-6.8 1.9zM662.9 907.1q2.6 0 4.3-1.5 1.8-1.4 2.7-4.2 1-2.8 1-6.6 0-3.9-1-6.6-.9-2.8-2.7-4.2-1.7-1.5-4.3-1.5-2.5 0-4.3 1.5-1.7 1.4-2.7 4.2-.9 2.7-.9 6.6 0 3.8 .9 6.6 1 2.8 2.7 4.2 1.8 1.5 4.3 1.5zM696.9 908.8q-4.1 0-7-1.8-2.9-1.8-4.4-4.9-1.5-3.1-1.5-6.9 0-3 .9-5.7 1-2.6 2.8-4.5 1.8-2 4.1-3.1 2.3-1.1 5.1-1.1 3.5 0 5.9 1 2.3 .9 3.4 2.2 .8 1 .9 2.6 .1 1.7 .1 3.5h-1q-.8-3.8-2.8-5.7-2-1.9-5.3-1.9-2.6 0-4.6 1.2-2.1 1.1-3.4 3.9-1.2 2.8-1.2 7.6 0 2.3 .5 4.4 .5 2.1 1.6 3.8 1.1 1.7 2.9 2.7 1.7 1 4.2 1 2.8 0 5.1-1.5 2.3-1.4 3.8-4.2l1.1 .9q-1.8 3.5-4.6 5-2.7 1.5-6.6 1.5zM728.8 908.8q-4.1 0-7-1.8-2.9-1.8-4.4-4.9-1.5-3.1-1.5-6.9 0-3 1-5.7 .9-2.6 2.7-4.5 1.8-2 4.1-3.1 2.4-1.1 5.1-1.1 3.5 0 5.9 1 2.3 .9 3.4 2.2 .8 1 .9 2.6 .1 1.7 .1 3.5h-1q-.8-3.8-2.8-5.7-2-1.9-5.3-1.9-2.5 0-4.6 1.2-2.1 1.1-3.3 3.9-1.3 2.8-1.3 7.6 0 2.3 .5 4.4 .6 2.1 1.7 3.8 1.1 1.7 2.8 2.7 1.7 1 4.2 1 2.8 0 5.1-1.5 2.3-1.4 3.8-4.2l1.2 .9q-1.9 3.5-4.7 5-2.7 1.5-6.6 1.5zM760.7 908.8q-3.9 0-6.8-1.9-2.9-1.8-4.5-5-1.5-3.1-1.5-7.1 0-4 1.5-7.1 1.6-3.2 4.5-5 2.9-1.9 6.8-1.9 3.9 0 6.8 1.9 2.9 1.8 4.5 5 1.6 3.1 1.6 7.1 0 4-1.6 7.1-1.6 3.2-4.5 5-2.9 1.9-6.8 1.9zM760.7 907.1q2.6 0 4.3-1.5 1.8-1.4 2.7-4.2 1-2.8 1-6.6 0-3.9-1-6.6-.9-2.8-2.7-4.2-1.7-1.5-4.3-1.5-2.5 0-4.3 1.5-1.7 1.4-2.7 4.2-.9 2.7-.9 6.6 0 3.8 .9 6.6 1 2.8 2.7 4.2 1.8 1.5 4.3 1.5z';
const sticker = () => {
  const N = '#1b2550',
    C = '#f8ecd2',
    S = '#fbfcfd',
    P = '#c8694c',
    D = '#99492f',
    B = '#d9a03c',
    W = '#ffd884',
    M = '#5a3626',
    arch = 'M150 760V400C120 210 300 70 500 60C700 70 880 210 850 400V760Z',
    ribbon = 'M50 742H950L918 842L950 942H50L82 842Z',
    home = (x, y, w, h, u) => `<path d="M${x} ${y}h${w}v${h}h-${w}Z" fill="${P}"/><path d="M${x + w} ${y}l22 -8v${h}h-22Z" fill="${D}"/><path d="M${x - 6} ${y + 4}l18 -16h${w + 16}l-6 16Z" fill="${S}"/>${u.map(i => `<path d="M${x + i} ${y + 20}h15v19h-15Z" fill="${W}"/>`).join('')}`; // prettier-ignore
  let holes = '',
    spots = '';
  for (const [y, n, w] of [[196, 3, 20], [216, 5, 17], [250, 4, 19], [270, 3, 24], [290, 4, 19], [330, 3, 16]]) for (let i = 0; i < n; i++) holes += `<circle cx="${500 + (i - (n - 1) / 2) * w}" cy="${y}" r="4.6"/>`; // prettier-ignore
  for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 9 + ring * 3; i++) {
    const a = (i / (9 + ring * 3)) * Math.PI * 2 + ring;
    spots += `<ellipse cx="${(500 + Math.cos(a) * (110 + ring * 84)).toFixed()}" cy="${(700 + Math.sin(a) * (14 + ring * 11)).toFixed()}" rx="${9 + ring * 2}" ry="${3.4 + ring * 0.6}"/>`; // prettier-ignore
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<clipPath id="a"><path d="${arch}"/></clipPath><path d="${arch}${ribbon}" fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round"/>
<path d="${arch}" fill="${N}"/><g clip-path="url(#a)">
<path d="M60 620L250 330L390 520L470 440L640 620ZM520 620L740 280L960 620Z" fill="#8792c4"/><path d="M60 620L250 330L268 400L240 440L290 500L262 560L300 620ZM380 620L470 440L480 520L500 620ZM520 620L740 280L752 370L722 420L776 480L742 540L790 620Z" fill="${S}"/>
<path d="M100 640Q300 560 480 600Q700 540 900 480V780H100Z" fill="#3b4680"/>
${home(716, 474, 74, 70, [14, 44])}${home(620, 520, 66, 62, [12, 40])}${home(752, 552, 92, 78, [14, 58])}${home(172, 520, 84, 66, [18, 52])}${home(228, 566, 92, 72, [16, 58])}
<path d="M100 650Q300 610 500 634Q720 604 900 640V790H100Z" fill="${S}"/><g fill="${W}">${spots}</g>
<path d="M280 214l5 15l15 5l-15 5l-5 15l-5 -15l-15 -5l15 -5ZM706 176l5 15l15 5l-15 5l-5 15l-5 -15l-15 -5l15 -5Z" fill="${W}"/><g fill="${C}"><circle cx="360" cy="150" r="4"/><circle cx="220" cy="300" r="4"/><circle cx="640" cy="120" r="4"/><circle cx="780" cy="246" r="4"/><circle cx="330" cy="290" r="3.4"/><circle cx="650" cy="260" r="3.4"/></g></g>
<path d="M500 60V152" stroke="${B}" stroke-width="7"/><path d="M448 236Q444 164 500 152Q556 164 552 236Z" fill="${B}"/><path d="M438 232h124v14H438ZM446 302h108v13H446Z" fill="#f0c05a"/><path d="M448 246H552L546 302H454Z" fill="#8f6222"/><path d="M460 315H540Q532 350 500 362Q468 350 460 315Z" fill="${B}"/><circle cx="500" cy="370" r="8" fill="#f0c05a"/><g fill="#fff3cf">${holes}</g>
<g fill="${M}"><path d="M330 566Q342 544 392 548Q452 540 474 556L512 500L500 462Q506 452 516 464L522 496L530 460Q540 452 542 466L538 500Q556 506 566 528L588 546Q590 562 574 562Q556 560 542 548Q524 574 506 598Q498 616 482 618L486 690H468L460 622Q410 636 366 622L356 690H338L342 612Q326 594 330 566Z"/><path d="M332 568Q306 584 314 628" fill="none" stroke="${M}" stroke-width="8"/><path d="M308 622h12v26h-12Z"/></g>
<path d="M368 546Q404 536 440 545L446 606Q404 622 362 606Z" fill="#c8402f"/><path d="M382 543L378 611M426 543L430 611" stroke="${C}" stroke-width="8"/><path d="M396 541L394 613M412 541L414 613" stroke="${N}" stroke-width="6"/><circle cx="548" cy="522" r="4" fill="${C}"/>
<path d="M566 548Q610 602 640 584" fill="none" stroke="${C}" stroke-width="4.5"/>
<path d="M652 690L648 566Q636 520 654 494Q658 476 648 464Q690 462 706 502Q708 520 702 540Q724 566 722 690Z" fill="#7a5a40"/><path d="M706 502Q688 498 684 518Q682 536 702 540Q712 520 706 502Z" fill="#d9a17c"/><path d="M690 566Q720 588 746 584" fill="none" stroke="#5f4530" stroke-width="16" stroke-linecap="round"/><path d="M738 594h24v34h-24Z" fill="${W}" stroke="${N}" stroke-width="5"/><path d="M738 594Q750 572 762 594" fill="none" stroke="${N}" stroke-width="4"/>
<path d="${ribbon}" fill="${P}"/><path d="M82 760H918L892 842L918 924H82L108 842Z" fill="none" stroke="${W}" stroke-width="5"/>
<path d="${NAME}" fill="${C}"/><path d="${REST}" fill="${C}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'imlil',
  name: 'Imlil, Morocco',
  picture:
    'A snowy village of flat-roofed houses under high peaks at night, and a brass lantern that throws spots of light on the snow.',
  about: {
    text: 'Imlil is a valley village in the High Atlas mountains. This is an evening after heavy snow, as it might have looked some decades ago, before the electric light came. Snow this deep is rare here. To see more of it, start here:', // prettier-ignore
    links: [['Photos of Imlil', 'https://commons.wikimedia.org/wiki/Category:Imlil']]
  },
  sticker,
  stickerSays:
    'A sticker of someone in a hooded cloak leading a mule through the snow, with a brass lantern hanging above them, flat-roofed houses and white peaks. It says Imlil, High Atlas, Morocco.', // prettier-ignore
  notices,
  board: { frame: '#4d3628', wood: '#94764f', pin: BLUE },
  focus: 1010,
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
    at(old, v.w < 1200 ? -0.08 : 0.01, -190);
    at(wall, n ? 0.0 : 0.19, n ? 20 : -20, n ? 0.8 : 1);
    at(post, n ? 0.34 : 0.335, n ? 30 : 0, n ? 0.84 : 0.95);
    Object.assign(brass, { x: post.x + 33 * post.k, z: post.z + 1, k: post.k, up: 84 * post.k });
    at(mail, n ? 0.15 : 0.47, n ? 110 : 10, n ? 0.8 : 0.9);
    at(board.legs, n ? 0.61 : 0.66, n ? 90 : 0, n ? 0.84 : 0.95);
    Object.assign(board, { x: board.legs.x, z: board.legs.z + 1, k: board.legs.k, up: 62 * board.legs.k });
    at(oven, n ? 0.24 : 0.12, n ? 330 : 130, n ? 0.8 : 0.95);
    at(jars, n ? 0.85 : 0.775, n ? 330 : 40, n ? 0.76 : 0.9);
    at(sign, n ? 0.87 : 0.9, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    drawStar();
    draw(far, 960, 130, { py: 0, sz: -990, fog: 0.3, em: 1.1 });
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
    m.amb = [0.026, 0.032, 0.066];
    m.moon = [0.056, 0.068, 0.12];
    m.fog = [0.026, 0.033, 0.064];
    m.s0 = [0.004, 0.007, 0.026];
    m.s1 = [0.034, 0.042, 0.092];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from) },
    mule: { odds: 4, start: mule },
    cat: { odds: 2.4, start: () => cat(-172, [0.4, 0.62]) },
    fox: { odds: 2, start: () => fox(-500, [0.62, 0.72], undefined, 0.6) },
    shed: { odds: 1.6, start: () => slideOff(houses) },
    tree: { odds: 1.6, start: () => sift(things) },
    star: { odds: 1.4, start: shootingStar }
  }
};
