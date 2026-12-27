// The meadow in the middle of Wengen, in the Bernese Oberland, looking up to the Jungfrau. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, clamp, groundY, scaleAt } from '../engine/stage.js';
import { Lamp, standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { surf } from '../engine/snowfield.js';
import { world } from '../engine/world.js';
import { api } from '../engine/engine.js';
import { Flame, relight } from '../kit/flame.js';
import { fox } from '../kit/fox.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { crag } from '../kit/hills.js';
import { House, boarded, shutters, slideOff } from '../kit/house.js';
import { Actor, crossing, live, person, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, shade, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice, lip } from '../kit/snow.js';
import { cap } from '../kit/solid.js';
import { snowman } from '../kit/snowman.js';
import { farSpruce, sift, spruce } from '../kit/trees.js';
import notices from './wengen-notices.js';

let far, peak, mist, feet, chalet, barn, sign, signLamp, fir;
let cloud = 0, // from 0 to 1, when the valley's cloud hides the mountain
  houses = [],
  things = [],
  lamps = [],
  posts = [], // the lamps on posts around the meadow
  clusters = [];
const parts = {};

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [420, 1150],
    [640, 560],
    [930, 120],
    [1070, -250]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.75 + drifts(houses, x, z) * 0.9 + mounds(feet, x, z) * 0.8;

/* ---------- Far away ---------- */
// The Jungfrau stands pale and far behind the end of a long, dark, wooded ridge. From here nobody sees the Eiger
function mountains() {
  const R = dice(17);
  far = new Sheet(2080, 480, { ss: 1.1 }); // its foot reaches down behind the hillside
  peak = crag(far, [[800, 330], [900, 262], [985, 214], [1050, 176], [1094, 142], [1126, 130], [1160, 104], [1192, 98], [1216, 112], [1250, 132], [1276, 120], [1296, 128], [1330, 168], [1400, 206], [1476, 250], [1580, 308], [1700, 372]], '#a9b6da', '236,242,255', R); // prettier-ignore
  // The moon is on all of it, and it stands so high that it catches more than the valley does
  const face = [];
  for (let x = 800; x <= 1700; x += 10) face.push([x, peak(x) - 3]);
  far.e.fillStyle = '#1f2836';
  far.e.fill(poly([800, 480], ...face, [1700, 480]));
  // snow and ice lie over most of its face
  for (let i = 0; i < 300; i++) {
    const x = R(900, 1420),
      y = 116 + Math.abs(x - 1190) * 0.62 + R(8, 190),
      w = R(18, 60);
    far.wash(
      path(
        `M${x - w} ${y}Q${x - w * 0.2} ${y - R(4, 16)} ${x + w} ${y + R(4, 20)}Q${x} ${y + R(6, 18)} ${x - w} ${y}Z`
      ),
      `rgba(236,242,255,${R(0.1, 0.3)})`
    );
  }
  crag(far, [[1380, 398], [1500, 346], [1590, 318], [1650, 296], [1730, 306], [1800, 282], [1900, 300], [1990, 276], [2100, 300]], '#46527a', '160,178,220', R); // prettier-ignore
  // the forest climbs the lower half of the ridge
  const top = crag(far, [[-20, 236], [60, 190], [150, 134], [230, 92], [290, 70], [360, 78], [420, 58], [500, 74], [580, 66], [650, 92], [740, 116], [830, 168], [920, 204], [1000, 252], [1090, 300], [1190, 344], [1300, 392]], '#3f4a6c', '168,184,222', R); // prettier-ignore
  for (let row = 0; row < 11; row++)
    for (let x = -10; x < 1290; x += R(4, 9)) {
      const high = top(x),
        y = high + (430 - high) * (0.42 + 0.075 * row) + R(-8, 12) + 14 * Math.sin(x / 60 + row);
      // slides and gullies stay bare
      const across = x + (y - 240) * 0.55 + R(-7, 7);
      if (Math.sin(across / 83 + 1) + Math.sin(across / 37) > 1.35) continue;
      far.fill(farSpruce(x, y, R(22, 36) + row, R), ['#16203a', '#1a2643', '#121a31'][R(3) | 0], -990 + row, 0, 0.25);
    }
  for (let x = 1290; x < 2090; x += R(5, 11)) far.fill(farSpruce(x, 432 - R(0, 12) - 26 * Math.sin((x - 1290) / 420) ** 2, R(24, 44), R), '#18223d', -980, 0, 0.25); // prettier-ignore
  // cloud, in soft billows with the moon on them
  mist = new Sheet(1000, 420, { ss: 0.6 });
  for (let i = 0; i < 240; i++) {
    const along = R(-1, 1),
      y = 330 - R() * (1 - along ** 2) * 230,
      x = 480 + along * 330 + (340 - y) * 0.45, // it leans to the right
      r = R(36, 120),
      pale = R(0.8, 1.35) * (1.2 - y / 700);
    for (const [c, color] of [[mist.a, [196, 208, 240]], [mist.e, [92, 104, 142]]]) {
      const soft = c.createRadialGradient(x, y, 0, x, y, r),
        tint = color.map(n => (n * pale) | 0);
      soft.addColorStop(0, `rgba(${tint},.4)`);
      soft.addColorStop(0.5, `rgba(${tint},.16)`);
      soft.addColorStop(1, `rgba(${tint},0)`);
      c.fillStyle = soft;
      c.fill(oval(x, y, r));
    }
  } // prettier-ignore
}
// How high the hillside stands behind the meadow, in its own sheet
const slope = x => 46 + 146 * (1 - Math.exp(-(((x + 60) / 1050) ** 2))) + 6 * Math.sin(x / 70);
function hillside() {
  const R = dice(23),
    s = (parts.slope = new Sheet(2080, 300, { ss: 1.1 }));
  let d = 'M0 300';
  for (let x = 0; x <= 2080; x += 20) d += `L${x} ${slope(x)}`;
  s.fill(path(d + 'V300Z'), '#aebbd8', 0, 0, 0.7);
  for (let i = 0; i < 120; i++) {
    const x = R(2080);
    s.wash(oval(x, slope(x) + R(20, 240), R(40, 150), R(3, 9), -0.12), i % 2 ? 'rgba(70,88,140,.12)' : 'rgba(232,238,255,.16)'); // prettier-ignore
  }
  // the foot of it takes on the color of the meadow
  for (let i = 0; i < 12; i++) s.wash(box(0, 300 - (i + 1) * 9, 2080, (i + 1) * 9), 'rgba(92,112,172,.07)');
  // the edge of the wood
  for (let x = 0; x < 2080; x += R(7, 24)) s.fill(farSpruce(x, slope(x) + R(2, 12), R(26, 54), R), ['#141d33', '#19233c'][R(2) | 0], -6, 0, 0.3); // prettier-ignore
  // the rails the train climbs on
  let rail = '';
  for (let x = 0; x <= 2080; x += 26) rail += `${x ? 'L' : 'M'}${x} ${track(x)}`;
  s.ink(path(rail), 3, 'rgba(60,72,112,.55)');
}
const track = x => slope(x) + 34;
// A chalet on the hillside: wide and low, its gable toward us, with balconies and a stone ground floor
function farChalet(s, x, y, w, R) {
  const h = w * 0.5,
    g = w * 0.2,
    out = w * 0.13,
    wood = ['#4a3327', '#3a2a24', '#5c4030', '#6b4a33'][R(4) | 0];
  s.fill(box(x, y - h * 0.36, w, h * 0.4), '#b9bac6', 0, 0, 0.05);
  s.fill(poly([x, y - h * 0.34], [x, y - h], [x + w / 2, y - h - g], [x + w, y - h], [x + w, y - h * 0.34]), wood, 1, 0, 0.05); // prettier-ignore
  const pane = (u, v, a, b) => {
    const on = R() < 0.6;
    s.fill(box(x + u, y - v, a, b), '#1a2036', 2, 0, 0, on ? (R() < 0.85 ? '#ffb258' : '#ffe0b0') : null); // prettier-ignore
  };
  const pw = Math.max(3, w * 0.085),
    n = Math.max(2, Math.floor(w / 13));
  for (let i = 0; i < n; i++) {
    const u = (w * (i + 0.5)) / n - pw / 2;
    pane(u, h * 0.86, pw, h * 0.2);
    pane(u, h * 0.26, pw, h * 0.17);
  }
  if (w > 40) pane(w / 2 - pw / 2, h * 1.12, pw, h * 0.16);
  s.fill(box(x - 2, y - h * 0.58, w + 4, h * 0.13), '#7a5a41', 3, 0, 0.1); // the balcony
  s.fill(box(x - 2, y - h * 0.62, w + 4, h * 0.05), SNOW, 4, 0, 0.8);
  s.fill(poly([x - out, y - h + 2], [x + w / 2, y - h - g - 4], [x + w + out, y - h + 2], [x + w + out, y - h - 4], [x + w / 2, y - h - g - 12], [x - out, y - h - 4]), SNOW, 5, 0, 0.75); // prettier-ignore
}
// Three parts of the village, each with its own windows to put out. The train passes between the houses above the track
// and those below it, so each part has two sheets
const VILLAGE = [150, 640, 1500];
// What lit windows throw on the snow below them, gone when they are dark
function pool(s, x, y, r) {
  for (const [c, color] of [[s.a, '196,192,214,.3'], [s.e, '255,140,60,.3']]) {
    c.save();
    c.translate(x, y);
    c.scale(1, 0.22);
    c.fillStyle = c.createRadialGradient(0, 0, 0, 0, 0, r);
    c.fillStyle.addColorStop(0, `rgba(${color})`);
    c.fillStyle.addColorStop(1, 'rgba(0,0,0,0)');
    c.fill(oval(0, 0, r));
    c.restore();
  }
} // prettier-ignore
function village() {
  [parts.above, parts.below] = [[], []];
  VILLAGE.forEach((mid, n) => {
    const R = dice(31 + n),
      [above, below] = [parts.above, parts.below].map(all => (all[n] = new Sheet(620, 300, { ss: 1.7 }))),
      left = mid - 310,
      list = [];
    for (let row = 0; row < 5; row++)
      for (let x = R(14, 60); x < 560; x += R(58, 128)) {
        const X = left + x,
          y = slope(X) + 26 + row * 38 + R(-9, 9),
          w = 26 + row * 7 + R(0, 14);
        if (y > 262 || Math.abs(y - 8 - track(X)) < 17) continue;
        if (X > 1150 && X < 1270) continue; // the near chalet's chimney stands before this
        list.push([x, y, w]);
      }
    list.sort((a, b) => a[1] - b[1]);
    for (const [x, y, w] of list) {
      const s = y < track(left + x) + 8 ? above : below;
      if (R() < 0.6) s.fill(farSpruce(x - R(6, 14), y + 3, R(26, 50), R), '#141d33', -2, 0, 0.35);
      pool(s, x + w / 2, y + 4, w * 0.95);
      farChalet(s, x, y, w, R);
      if (R() < 0.35) s.fill(farSpruce(x + w + R(8, 16), y + 5, R(24, 44), R), '#19233c', 4, 0, 0.35);
    }
  });
}

/* ---------- The near houses ---------- */
// A chalet's walls: a white stone ground floor and dark wood above
function chaletWall(house, s, R) {
  const { w, side, hh, gable, z, col } = house,
    P = (u, v) => house.pt(u, v),
    stone = 84,
    roofAt = u => hh + gable - (Math.abs(u - w / 2) * gable * 2) / w;
  s.fill(poly(P(w, -10), P(w + side, side * 0.2 - 10), P(w + side, stone + side * 0.17), P(w, stone)), '#8d8f9c', z - 30, 0.72); // prettier-ignore
  s.fill(poly(P(w, stone), P(w + side, stone + side * 0.17), P(w + side, hh + side * 0.1), P(w, hh)), col.side, z - 30, 0.72); // prettier-ignore
  s.fill(box(...P(0, stone), w, stone + 10), '#d9d6cf', z, 0, 0.05);
  for (let i = 0; i < 70; i++) s.wash(box(...P(R(w - 24), R(4, stone)), R(10, 26), R(3, 8)), i % 2 ? 'rgba(120,112,110,.16)' : 'rgba(255,255,255,.2)'); // prettier-ignore
  s.fill(poly(P(0, stone), P(0, hh), P(w / 2, hh + gable), P(w, hh), P(w, stone)), col.front, z, 0, 0.05);
  for (let v = stone + 9; v < hh + gable; v += 9) {
    const e = v > hh ? ((v - hh) * w) / 2 / gable : 0;
    s.ink(poly(P(e, v), P(w - e, v)), 1.3, 'rgba(18,8,6,.5)');
  }
  for (let i = 0; i < 90; i++) {
    const u = R(w - 30),
      v = R(stone + 6, roofAt(u) - 8);
    s.wash(box(...P(u, v), R(14, 40), 6), i % 2 ? 'rgba(255,186,120,.1)' : 'rgba(20,8,8,.2)');
  }
  for (let t = 0.12; t < 1; t += 0.12) s.ink(poly(P(w + side * t, stone + side * 0.17 * t), P(w + side * t, hh + side * 0.1 * t)), 1, 'rgba(12,6,6,.4)'); // prettier-ignore
}
// A balcony right across the front, with a carved edge and snow along its rail
function balcony(s, P, z, from, to, v, R) {
  const [a, y] = P(from, v),
    [b] = P(to, v);
  s.fill(box(a, y, b - a, 7), '#4a3023', z + 16, 0, 0.3);
  s.fill(box(a, y - 26, b - a, 27), '#2c1c16', z + 14, 0, 0); // the dark behind the rail
  s.fill(box(a, y - 27, b - a, 6), '#7d5638', z + 20, 0, 0.4);
  for (let x = a + 3; x < b - 6; x += 9.4) s.fill(path(`M${x} ${y - 22}h6l-1.500 7 1.500 6 -1 10h-4l-1 -10 1.500 -6z`), '#6d4a32', z + 18, 0, 0.1); // prettier-ignore
  s.wash(box(a, y + 6, b - a, 9), 'rgba(12,6,8,.4)'); // what it keeps in shadow
  for (const x of [a + 4, (a + b) / 2, b - 10]) s.line(path(`M${x} ${y + 6}q2 14 0 20`), 5, '#4a3023', z + 10, 0, 0.1);
  lip(s, [{ line: [[a - 2, y - 26], [b + 2, y - 26]], z: z + 22, side: 0, sag: 0.35 }], 8, R); // prettier-ignore
}
function build() {
  mountains();
  hillside();
  village();
  buildParts();
  const WIN = [
    [26, 124, 34, 42],
    [92, 124, 34, 42, 0],
    [186, 124, 34, 42, 0],
    [252, 124, 34, 42],
    [30, 24, 38, 38],
    [242, 24, 38, 38]
  ];
  chalet = new House({
    x: 940,
    z: -330,
    w: 312,
    side: 120,
    hh: 184,
    gable: 66,
    door: 130,
    win: WIN,
    snow: 26,
    sag: 0.45,
    flue: 58,
    banked: 0.8,
    walls: chaletWall,
    adorn(s, P, z) {
      const R = dice(3);
      shutters(s, P, z, WIN, '#8e2a22', 'rgba(50,6,6,.45)');
      s.fill(box(...P(142, 238), 28, 26), '#e8e2d4', z + 3);
      s.fill(box(...P(145, 235), 22, 20), '#5a3a1c', z + 4, 0, 0, '#ffc163');
      balcony(s, P, z, -8, 320, 104, R);
    },
    col: { front: '#5e3d2a', side: '#43291f', trim: '#e8e2d4', door: '#6a3a24', roof: '#57443c' }
  });
  barn = new House({
    x: 588,
    z: -430,
    w: 196,
    side: 130,
    hh: 92,
    gable: 58,
    door: 34,
    win: [],
    snow: 22,
    sag: 0.6,
    walls: boarded,
    chimney() {}, // nobody lives in a barn
    col: {
      front: '#54392b',
      side: '#38261f',
      trim: '#3f2a20',
      door: '#6b4a34',
      roof: '#3a3230',
      gap: 'rgba(14,8,8,.55)'
    }
  });
  houses = [chalet, barn];
  const O = standIn(things);
  O(parts.slope, 960, -655, { k: 1, up: groundY(-655) - 566, sink: 0, fog: 0.2, shadow: false, clip: 0 });
  clusters = VILLAGE.flatMap((mid, n) => {
    const both = [parts.above[n], parts.below[n]].map((sheet, low) => {
      const z = low ? -640 + n : -654 + n;
      return O(sheet, mid - 80, z, { k: 1, up: groundY(z) - 566, sink: 0, fog: 0.18, shadow: false, clip: 0 });
    });
    for (const t of both) t.touch = () => both.forEach(b => (b.out = b.out ? 0 : 20));
    return both;
  });
  fir = O(parts.fir, 868, -480, {
    k: 0.9,
    bend: 0.02,
    sink: 10,
    touch() {
      this.out = this.out ? 0 : 20;
      this.shake(this.x, this.y - 160, 0.5);
    }
  });
  const trees = [
      [parts.tree, 250, -330, 1],
      [parts.tree2, 400, -500, 0.86],
      [parts.tree2, 1560, -500, 0.92, 1],
      [parts.tree, 1790, -300, 1.06, 1],
      [parts.tree2, 150, -560, 0.8]
    ].map(([sheet, x, z, k, flip = 0]) => O(sheet, x, z, { k: k * scaleAt(z), flip, bend: 0.03, sink: 12 })), // prettier-ignore
    wood = O(parts.wood, 1420, -250, { k: 0.86, sink: 12, solid: 1 }),
    post = O(parts.post, 872, -170, { sink: 14, solid: 1, touch: () => api.onmail && api.onmail() });
  O(parts.board, barn.wx(134), barn.z + 6, { k: 0.72 * barn.k, up: 24 * barn.k, sink: 0, solid: 1, fog: 0, shadow: false, touch: () => api.onnotices && api.onnotices() }); // prettier-ignore
  sign = standMap(O, parts.sign, 1660);
  posts = [[200, -170], [1330, -520]].map(([x, z]) => {
    const k = 0.86 * scaleAt(z);
    return new Flame({ sheet: parts.lamp, x, z, k, sink: 10, fog: 0.6, high: 158, range: 280 / k, bright: 3, color: [0.5, 0.6, 0.8] });
  }); // prettier-ignore
  lamps = [
    new Lamp({ sheet: parts.shade, z: chalet.z + 30, k: 0.8, py: 0, len: 44, grab: 34, range: 480, color: [0.95, 0.56, 0.24], cast: 1, at: () => [chalet.wx(204), 98 * chalet.k] }), // prettier-ignore
    new Lamp({ sheet: parts.shade, z: barn.z + 30, k: 0.7, py: 0, len: 26, grab: 34, range: 400, color: [1.2, 0.72, 0.32], cast: 1, at: () => [barn.wx(barn.door + 23), 112 * barn.k] }), // prettier-ignore
    (signLamp = mapLamp(sign, { sheet: parts.shade, k: 0.8, py: 0, len: 44, color: [1.5, 0.92, 0.42] }))
  ];
  things.push(...posts, ...houses);
  O(parts.bank, 960, -612, { k: 1, sink: 16, fog: 0.15, shadow: false });
  feet = [...mapFeet(sign), [post, 0], [wood, -60], [wood, 60], ...trees.map(t => [t, 0]), [fir, 0], ...posts.map(p => [p, 0, 0.6])]; // prettier-ignore
}
function buildParts() {
  const R = dice(47);
  parts.shade = shade('#3c4440');
  parts.tree = spruce(230, 400, 5, 0.75);
  parts.tree2 = spruce(180, 330, 9, 0.7);
  {
    // the big fir, wound with warm white lights
    const s = (parts.fir = spruce(210, 372, 14, 0.5));
    for (let t = 0.04; t < 0.9; t += 0.0062) {
      const half = 100 * 0.94 * t ** 0.82,
        u = R(-1, 1),
        x = 105 + u * half * 0.8,
        y = 372 * (0.03 + t * 0.87) + 22 * t * Math.abs(u);
      s.fill(oval(x, y, 1.9), '#fff0cc', 6, 0, 0, '#ffc873');
      s.wash(oval(x, y, 6), 'rgba(255,206,130,.2)');
    }
  }
  {
    // the far edge of the meadow: a bank of snow, and a fence that shows here and there
    const s = (parts.bank = new Sheet(2080, 84, { ss: 1.3 }));
    let d = 'M0 84V46';
    const stakes = [];
    for (let x = 0; x < 2080; x += 40) d += `Q${x + 20} ${34 + R(-9, 9)} ${x + 40} ${44 + R(-6, 6)}`;
    s.fill(path(d + 'V84Z'), SNOW, 2, 0, 0.8);
    for (const [from, to] of [
      [90, 470],
      [980, 1290],
      [1500, 1990]
    ]) {
      for (let x = from; x <= to; x += 44) {
        s.line(path(`M${x} 72V${20 + R(-2, 2)}`), 4, '#4a372c', 4, 0, 0.1);
        stakes.push(x);
      }
      for (const y of [28, 42])
        s.line(path(`M${from - 12} ${y}L${to + 12} ${y + R(-3, 3)}`), 3.4, '#5a4436', 5, 0, 0.3);
      s.line(path(`M${from - 12} 26L${to + 12} 25`), 2.6, SNOW, 6, 0, 0.8);
    }
    d = 'M0 84V62';
    for (let x = 0; x < 2080; x += 52) d += `Q${x + 26} ${50 + R(-7, 7)} ${x + 52} ${60 + R(-5, 5)}`;
    s.fill(path(d + 'V84Z'), SNOW, 9, 0, 0.9);
    for (const x of stakes)
      s.fill(path(`M${x - 15} 68Q${x - 8} 57 ${x} 56Q${x + 9} 57 ${x + 16} 68Z`), SNOW, 10, 0, 0.8);
    // its foot runs out into the meadow unevenly
    for (let x = -20; x < 2090; x += R(16, 44)) s.cut(oval(x, 78, R(20, 60), R(3, 13)));
  }
  {
    // a lamp on a post. Cool white, as they are here
    const s = (parts.lamp = new Sheet(60, 190, { ss: 2 }));
    s.line(path('M30 188V34'), 4.5, '#3b414c', 0, 0, 0.2);
    s.fill(box(20, 18, 20, 17, 3), '#eef4ff', 2, 0, 0, '#dbe8ff');
    s.fill(path('M15 19Q30 6 45 19Z'), '#2c313b', 4, 0, 0.4);
    s.fill(path('M16 15Q30 2 44 15Q30 11 16 15Z'), SNOW, 6, 0, 0.8);
  }
  {
    // split logs between two poles, with snow on top
    const s = (parts.wood = new Sheet(250, 120, { ss: 1.8, snow: 1 }));
    s.fill(box(16, 40, 218, 80), '#2a1c17', -4);
    for (let y = 48; y < 118; y += 10.5)
      for (let x = 20; x < 228; x += R(10, 14)) {
        const r = R(4.6, 6.4),
          half = R() < 0.6;
        s.fill(half ? path(`M${x} ${y + r}a${r} ${r} 0 0 1 ${2 * r} 0z`) : oval(x + r, y, r, r * 0.9), ['#c49a6a', '#b58757', '#d3ad7c', '#a57a50'][R(4) | 0], 2, 0, 0.05); // prettier-ignore
      }
    for (const x of [14, 236]) s.line(path(`M${x} 120V26`), 7, '#6b5140', 5, 0, 0.1);
    lip(s, [{ line: [[24, 40], [226, 38]], z: 8, side: 0, sag: 0.4 }], 17, R); // prettier-ignore
  }
  {
    // a plain yellow box on a stone post
    const s = (parts.post = new Sheet(90, 160, { ss: 2.4, snow: 1 }));
    s.fill(path('M32 160L35 82H55L58 160Z'), '#8a8a92', -2, 0, 0.1);
    s.ink(path('M38 104h12M41 124h14M36 142h12'), 1.2, 'rgba(40,40,56,.4)');
    s.fill(box(18, 34, 54, 54, 7), '#e2b22c', 0, 0, 0.1);
    s.fill(box(24, 43, 42, 8, 2), '#a87e12', 3, 0, 0.5);
    s.fill(box(31, 58, 28, 20, 1.5), '#f1ead6', 3, 0, 0.05);
    s.ink(path('M35 64h20M35 69h16M35 74h18'), 1, 'rgba(70,60,40,.5)');
    cap(s, 16, 34, 48, 6, 14, 3, R);
  }
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#7a5439', back: '#5d3d2a', snow: 9 }, [
    [27, 38, 22, 28, -0.05, '#e9e2cf', 3], [55, 37, 26, 20, 0.04, '#e6d9a8', 2], [87, 39, 20, 28, 0.03, '#eae6da', 3], [113, 38, 22, 22, -0.04, '#d9e2ea', 2],
    [29, 74, 26, 22, 0.03, '#e6d9a8', 2], [60, 70, 20, 30, -0.03, '#eae6da', 4], [86, 76, 26, 20, 0.05, '#e9e2cf', 2], [118, 70, 19, 28, 0.02, '#e9e2cf', 3]
  ]);
  parts.sign = mapBoard({ post: '#4a342a', wood: '#6b4a36', snow: 13 });
  Object.assign(parts, snowman());
}

/* ---------- Visitors ---------- */
const LOOKS = [
  { coat: '#a8322a', coatD: '#7f241f', mitten: '#1c1e22', scarf: '#e4ddcb', hat: '#26304a', trouser: '#22252b' },
  { coat: '#27406a', coatD: '#1c2f50', mitten: '#5a2a22', scarf: '#c23b30', hat: '#d8d2c0', trouser: '#2a2c36' },
  { coat: '#3a3d44', coatD: '#2a2c33', mitten: '#7a2f28', scarf: '#4f7a5c', hat: '#a8392f', trouser: '#23252b' }
];
// A lamp on the forehead
function headTorch(x, y, s) {
  s.fill(oval(x - 19, y - 71, 3.6), '#ffffff', 12, 0, 0, '#e6f0ff');
}
// The machine that combs the snow flat. Its white light sweeps over the barn and the trees, and it leaves the snow ribbed
function groomer() {
  const s = live('groomer', 300, 130),
    paint = t => {
      const j = Math.sin(t * 17) * 0.7;
      s.fill(path('M6 96L34 90V118L8 122Z'), '#3a3f49', -2, 0, 0.3); // the comb behind it
      s.line(path('M30 100L62 84'), 7, '#4a505c', 0, 0, 0.2);
      s.fill(box(56, 92, 168, 32, 15), '#20242d', 0, 0, 0.1);
      for (let x = 62; x < 216; x += 10) s.ink(path(`M${x + ((t * 60) % 10)} 93v5M${x + 10 - ((t * 60) % 10)} 119v5`), 3, '#5b616e'); // prettier-ignore
      for (const x of [76, 108, 140, 172, 204]) s.fill(oval(x, 108, 9), '#4b515e', 2, 0, 0.1);
      s.fill(path(`M58 ${92 + j}V${70 + j}H128L136 ${66 + j}H222V${92 + j}Z`), '#a8322a', 4, 0, 0.2);
      s.fill(path(`M138 ${68 + j}L148 ${26 + j}H196L216 ${68 + j}Z`), '#2b303b', 5, 0, 0.2);
      s.fill(path(`M152 ${62 + j}L158 ${33 + j}H190L206 ${62 + j}Z`), '#53617a', 6, 0, 0, '#38465e');
      s.fill(box(146, 20 + j, 54, 7, 2), '#8f2a24', 6, 0, 0.5);
      for (const x of [166, 184, 198]) s.fill(oval(x, 18 + j, 4.4), '#ffffff', 8, 0, 0, '#f2f8ff');
      s.fill(oval(218, 80 + j, 5), '#ffffff', 8, 0, 0, '#f2f8ff');
      s.fill(
        oval(150, 15 + j, 3.4),
        '#ffb03a',
        8,
        0,
        0,
        `rgb(${[255, 154, 32].map(c => (c * (0.6 + 0.4 * Math.sin(t * 4))) | 0)})`
      );
      s.line(path('M222 84L262 78'), 6, '#4a505c', 3, 0, 0.2);
      s.fill(path('M258 64L274 68Q268 98 280 120L262 118Q250 92 258 64Z'), '#6d7482', 6, 0.4, 0.2); // the blade
    };
  return crossing({ sheet: s, paint, z: -545, k: 0.62, speed: 60, hitW: 120, hitH: 100, lamp: [292, 78], glow: [0.62, 0.74, 0.95], reach: 460, tracks: [22, 13, 4, -5, -14], every: 5, tone: 0.75 }); // prettier-ignore
}
// The cog train climbs between the chalets, a row of warm windows
function train() {
  const s = live('train', 230, 40),
    dir = Math.random() < 0.5 ? 1 : -1,
    v = world.view,
    me = new Actor({ sheet: s, z: -650, k: 0.8, x: dir > 0 ? v.x - 130 : v.x + v.w + 130, flip: dir < 0 ? 1 : 0, em: 2.6, tone: 0.8, fog: 0.15, sink: 0, clip: 0, shadow: false }); // prettier-ignore
  me.solidAt = me.snowAt = () => false; // too far for a snowball
  me.paint = () => {
    s.clear();
    for (const x of [4, 118]) {
      s.fill(box(x, 6, 108, 26, 5), '#d8b23a', 0, 0, 0.1);
      s.fill(box(x, 21, 108, 11, 3), '#2f5a44', 1, 0, 0.05);
      s.fill(box(x + 2, 3, 104, 5, 2), SNOW, 2, 0, 0.8);
      for (let u = 7; u < 100; u += 13.5) s.fill(box(x + u, 11, 9.5, 9, 1), '#ffd795', 3, 0, 0, '#ffc06a');
    }
    s.fill(oval(226, 25, 2.6), '#ffffff', 4, 0, 0, '#fff4da');
  };
  const at = x => 566 - 300 + track(x + 80); // the slope's sheet starts 80 to the left of the stage
  return {
    step(t, dt) {
      me.x += dir * 44 * dt;
      me.up = groundY(me.z) - at(me.x) - 1;
      me.rot = Math.atan((at(me.x + 60) - at(me.x - 60)) / 120);
      const now = world.view;
      return dir > 0 ? me.x < now.x + now.w + 130 : me.x > now.x - 130;
    },
    things: () => [me]
  };
}
// Somebody pulls a tired child home on a wooden sledge
function sledge() {
  const s = live('sledge', 280, 146),
    [grown, child] = [LOOKS[0], LOOKS[1]],
    paint = t => {
      // the sledge: two runners that curl up in front, and slats
      s.line(path('M8 139H92Q108 138 108 122'), 5, '#b98a55', 2, 0, 0.3);
      for (const x of [24, 54, 84]) s.line(path(`M${x} 138V122`), 4, '#a57845', 1, 0, 0.1);
      s.fill(box(10, 116, 90, 7, 2), '#c79a62', 3, 0, 0.5);
      // the child, wrapped up, legs out in front
      const n = Math.sin(t * 2.2) * 1.2;
      s.line(path('M52 110Q72 104 88 112'), 12, child.trouser, 4, 0, 0.1);
      s.fill(path('M86 106h10q5 6 1 11h-12z'), '#4a3426', 5, 0, 0.2);
      s.fill(path(`M34 116Q32 ${84 + n} 50 ${80 + n}Q66 ${82 + n} 64 116Z`), child.coat, 5, 0, 0.1);
      s.line(path(`M54 ${92 + n}Q66 102 76 104`), 8, child.coatD, 7, 0.2);
      s.fill(oval(51, 71 + n, 10.5, 11), '#d9a17c', 6, 0.2, 0, '#2a180e');
      s.fill(path(`M60 ${70 + n}q4 2.500 0 5z`), '#d9a17c', 6, 0.4, 0, '#2a180e');
      s.wash(oval(57, 69 + n, 1.4), '#20150f');
      s.fill(
        path(`M39 ${70 + n}C38 ${54 + n} 62 ${52 + n} 63 ${67 + n}Q51 ${63 + n} 39 ${70 + n}Z`),
        child.hat,
        8,
        0,
        0.4
      );
      s.fill(oval(50, 55 + n, 4.6), child.scarf, 9, 0, 0.5);
      s.fill(
        path(`M40 ${80 + n}Q52 ${87 + n} 63 ${79 + n}V${86 + n}Q52 ${92 + n} 40 ${87 + n}Z`),
        child.scarf,
        9,
        0,
        0.1
      );
      s.ink(path(`M106 126Q150 116 ${201 + Math.sin(t * 5.6) * 14} 91`), 1.6, '#cbbd9c'); // the rope, to the hand that swings
    };
  const walker = live('person', 150, 146),
    trip = crossing({ sheet: s, paint, z: -150, k: 0.9, speed: 52, hitW: 110, hitH: 110, tracks: [9, -9], steps: [[62, 0.9]], tone: 0.6 }), // prettier-ignore
    [sled] = trip.things(),
    ahead = new Actor({ sheet: walker, z: -150, k: 0.9, x: sled.x + (sled.flip ? -62 : 62), hitW: 26, hitH: 128, px: 66 / 150, py: 140 / 146, tone: 0.6, flip: sled.flip }); // prettier-ignore
  ahead.paint = t => {
    walker.clear();
    person(walker, t * 0.8, grown, headTorch);
  };
  ahead.touch = ahead.onhit = sled.touch;
  return {
    ...trip,
    step(t, dt) {
      const more = trip.step(t, dt);
      ahead.x = sled.x + (sled.flip ? -1 : 1) * 62;
      ahead.up = surf(ahead.x, ahead.z) * 0.6;
      return more;
    },
    lights: add => add(ahead.x + (sled.flip ? -70 : 70), 70, ahead.z + 20, 260, [0.62, 0.7, 0.85].map(c => c * trip.near())), // prettier-ignore
    things: () => [sled, ahead]
  };
}
// Cloud drifts up from the valley, hides the mountain, and clears again
const drift = () => ({ step: t => ((cloud = Math.sin(clamp(t / 20, 0, 1) * Math.PI) ** 0.6), t < 20) });

/* ---------- The sticker, a luggage label under a chalet's wide roof ---------- */
const sticker = () => {
  const C = '#f6ead0',
    N = '#17244a',
    W = '#4a3024',
    O = '#a8322a',
    body = 'M136 340L500 160L864 340V820Q864 868 810 880L500 940L190 880Q136 868 136 820Z',
    inner = 'M170 336L500 172L830 336V812Q830 842 792 850L500 906L208 850Q170 842 170 812Z',
    roof = 'M44 356L500 128L956 356L932 402L500 188L68 402Z',
    snow = 'M34 350Q30 332 50 322L484 104Q500 96 516 104L950 322Q970 332 966 350Q950 362 930 350L500 140L70 350Q50 362 34 350Z',
    fir = (x, y, h) => `<path d="M${x} ${y - h}L${x + h * 0.2} ${y - h * 0.6}H${x + h * 0.1}L${x + h * 0.28} ${y - h * 0.28}H${x + h * 0.15}L${x + h * 0.36} ${y}H${x - h * 0.36}L${x - h * 0.15} ${y - h * 0.28}H${x - h * 0.28}L${x - h * 0.1} ${y - h * 0.6}H${x - h * 0.2}Z" fill="#1d3a38"/>`, // prettier-ignore
    small = [[232, 548, 40], [296, 530, 34], [352, 552, 42], [700, 540, 36], [752, 556, 42]].map(([x, y, w]) => `<path d="M${x} ${y}v-${w * 0.5}l${w / 2} -${w * 0.22}l${w / 2} ${w * 0.22}v${w * 0.5}Z" fill="${W}"/><path d="M${x - 6} ${y - w * 0.46}L${x + w / 2} ${y - w * 0.86}L${x + w + 6} ${y - w * 0.46}l0 6L${x + w / 2} ${y - w * 0.66}L${x - 6} ${y - w * 0.36}Z" fill="#fbfcfd"/><path d="M${x + w * 0.18} ${y - w * 0.34}h${w * 0.2}v${w * 0.2}h-${w * 0.2}ZM${x + w * 0.6} ${y - w * 0.34}h${w * 0.2}v${w * 0.2}h-${w * 0.2}Z" fill="#ffc45e"/>`).join(''), // prettier-ignore
    windows = [430, 474, 518, 562].map(x => `<path d="M${x - 11} 512h28v26h-28Z" fill="${O}"/><path d="M${x - 4} 510h14v28h-14Z" fill="#ffc45e" stroke="${C}" stroke-width="2.5"/>`).join(''); // prettier-ignore
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><path d="${inner}"/></clipPath><linearGradient id="sts" x2="0" y2="1"><stop offset="0" stop-color="#0f1a44"/><stop offset="1" stop-color="#4a68a8"/></linearGradient></defs>
<path d="${body}${roof}${snow}M70 606H930V742H70Z" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/>
<path d="${body}" fill="${W}"/><path d="M153 338L500 166L847 338V816Q847 855 801 865L500 923L199 865Q153 855 153 816Z" fill="none" stroke="#c99a5e" stroke-width="4"/><path d="${inner}" fill="${C}"/>
<g clip-path="url(#stk)"><path d="M160 160H840V600H160Z" fill="url(#sts)"/>${[
    [250, 380],
    [330, 330],
    [420, 268],
    [640, 300],
    [720, 352],
    [780, 400],
    [560, 250]
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#fff6d8"/>`)
    .join('')}
<path d="M300 520L372 452L424 420L470 352L508 322L532 330L560 356L584 344L604 366L640 418L700 456L790 520V580H300Z" fill="#eaf0fb"/><path d="M508 322L532 330L560 356L584 344L604 366L640 418L700 456L790 520L690 500L610 452L566 398L540 392L524 440L500 400Z" fill="#a9b9dc"/>
<path d="M160 372L236 398L320 440L400 486L480 522V600H160Z" fill="#2b3a66"/><path d="M840 452L770 480L690 512L620 534V600H840Z" fill="#33457a"/>
<path d="M160 520Q340 508 500 548T840 530V620H160Z" fill="#dfe8f6"/>${small}${fir(196, 590, 96)}${fir(800, 592, 104)}
<path d="M414 604V500H586V604Z" fill="${W}"/><path d="M414 604V566H586V604Z" fill="#efe9dc"/><path d="M414 502L500 458L586 502Z" fill="${W}"/>${windows}<path d="M486 566h28v40h-28Z" fill="${O}"/><path d="M400 545H600V556H400Z" fill="#8a6040"/><path d="M400 540H600V546H400Z" fill="#fbfcfd"/><path d="M378 508L500 440L622 508L614 520L500 458L386 520Z" fill="#fbfcfd"/><path d="M493 478h14v14h-14Z" fill="#ffc45e"/>
<path d="M160 590Q340 578 500 596T840 588V640H160Z" fill="#f7f9fd"/></g>
<path d="${roof}" fill="#6b4632"/><path d="M68 380L500 164L932 380" fill="none" stroke="#c99a5e" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/><path d="${snow}" fill="#fbfcfd"/>
<path d="M70 606H930L900 674L930 742H70L100 674Z" fill="${N}"/><path d="M93 619H908L882 674L908 729H93L118 674Z" fill="none" stroke="#c99a5e" stroke-width="4"/>
<path d="M338.4 645.8Q338.4 646.6 338.1 647.7Q336.9 651 335.9 653.4L309 718.8L289.8 676L270 718.8L239.9 644.1H267.7L282 682.2L301.4 640.9L319.4 682.1L332.1 652.3Q332.7 650.6 333.2 649L334.1 645.9Q334.6 643.6 336.5 643.6Q338.4 643.6 338.4 645.8ZM405.6 711.6Q408.2 711.6 408.2 713.7Q408.2 714.6 407 715.3Q405.9 716 403.2 716H360.2V644.1Q380.2 644.1 400.2 644.1L404.4 644Q408.2 644 408.2 646.2Q408.2 647.1 407.5 647.8Q406.9 648.6 406.1 648.6Q404.8 648.6 403.3 648.3Q401.1 647.8 397.3 647.8H386.1V663.3H395.3Q395.3 663.3 401.6 663Q402.7 663 403.5 663.6Q404.3 664.1 404.3 665.1Q404.3 667.2 401.4 667.2L399.2 667.1Q397.6 667 396.4 667H386.1V712.3H397.3Q401.1 712.3 402.6 712Q404.5 711.6 405.6 711.6ZM438.3 708.7 438.5 713.8Q438.5 715.1 437.8 715.8Q437.1 716.6 436.1 716.6Q435.1 716.6 434.4 715.9Q433.8 715.2 433.8 714.5Q433.8 713.7 433.9 713Q434 712.3 434.1 711.4Q434.4 710 434.4 704.1V640.9L489.6 684.7V654.4Q489.6 650.9 489.4 649.5Q489.1 647.1 489.1 646.1Q489.1 643.6 491.3 643.6Q492.2 643.6 493 644.2Q493.7 644.8 493.7 646V647.8L493.5 655.1V718.8L438.3 675.5ZM584 712.3 584.1 708.8V700.8Q576.9 712.7 563 715.9Q558.6 717 552.7 717Q546.8 717 540.6 714.5Q534.3 712.1 529.6 707.5Q519.2 697.4 519.2 681Q519.2 665.3 530.2 654.5Q541.6 643.2 558.9 643.2Q567.6 643.2 574.7 646.5Q579 648.4 580.8 650.1Q582.5 651.7 582.5 652.7Q582.5 653.7 581.9 654.4Q581.3 655.1 580.2 655.1Q579.1 655.1 577.8 653.9Q573.9 650.5 570.9 649.4Q568 648.4 566.2 647.9Q564.4 647.4 563 647.2Q560.8 646.9 557.8 646.9Q554.8 646.9 552.3 647.4V713.2Q552.8 713.2 553.4 713.2H554.4Q569.5 713.2 578.8 701.8Q582 697.9 584.1 692.5V687.7Q584.1 687.7 583.8 683.1Q583.8 680.4 586 680.4Q587.1 680.4 587.7 681.1Q588.3 681.9 588.3 682.9L588 687.2V706L588.3 713.9Q588.3 715.1 587.6 715.8Q586.9 716.6 586 716.6Q583.8 716.6 583.8 714.2Q583.8 713.6 584 712.3ZM662.5 711.6Q665.1 711.6 665.1 713.7Q665.1 714.6 663.9 715.3Q662.8 716 660.1 716H617.1V644.1Q637.1 644.1 657.1 644.1L661.3 644Q665.1 644 665.1 646.2Q665.1 647.1 664.4 647.8Q663.8 648.6 663 648.6Q661.7 648.6 660.2 648.3Q658 647.8 654.2 647.8H643V663.3H652.2Q652.2 663.3 658.5 663Q659.6 663 660.4 663.6Q661.2 664.1 661.2 665.1Q661.2 667.2 658.3 667.2L656.1 667.1Q654.4 667 653.3 667H643V712.3H654.2Q658 712.3 659.5 712Q661.4 711.6 662.5 711.6ZM695.2 708.7 695.4 713.8Q695.4 715.1 694.7 715.8Q694 716.6 693 716.6Q692 716.6 691.3 715.9Q690.7 715.2 690.7 714.5Q690.7 713.7 690.8 713Q690.9 712.3 691 711.4Q691.3 710 691.3 704.1V640.9L746.5 684.7V654.4Q746.5 650.9 746.3 649.5Q746 647.1 746 646.1Q746 643.6 748.2 643.6Q749.1 643.6 749.9 644.2Q750.6 644.8 750.6 646V647.8L750.4 655.1V718.8L695.2 675.5Z" fill="${C}"/><path d="M257.7 775Q261.6 775 263.9 776.6Q266.2 778.1 266.2 781.3Q266.2 783.6 265.1 785.1Q264 786.7 262 787.4Q260.1 788.2 257.5 788.2L256.8 785.5Q259.8 785.5 262.2 786.4Q264.6 787.2 266 788.8Q267.4 790.4 267.4 792.6Q267.4 794.7 266.7 796.1Q266 797.5 264.7 798.4Q263.5 799.2 261.9 799.6Q260.4 800 258.7 800H250.4V775ZM258.3 785.2Q259.7 785.2 260.4 784.3Q261.1 783.4 261.1 782.3Q261.1 781 260.3 780.4Q259.4 779.7 257.9 779.7H255.3V785.2ZM258.5 795.4Q259.5 795.4 260.4 795.1Q261.3 794.8 261.8 794.2Q262.3 793.6 262.3 792.6Q262.3 791.5 261.7 791Q261.1 790.4 260.1 790.2Q259.2 790 258.1 790H255.3V795.4ZM281.4 775H298.4V779.7H286.3V785.1H297V789.8H286.3V795.2H298.9V800H281.4ZM320.6 775Q322.9 775 324.8 775.6Q326.6 776.2 327.8 777.3Q329.1 778.4 329.7 779.9Q330.4 781.5 330.4 783.4Q330.4 784.9 329.9 786.5Q329.5 788 328.4 789.3Q327.4 790.5 325.7 791.3Q324 792 321.5 792H317.9V800H313V775ZM321.4 787.3Q322.6 787.3 323.3 786.9Q324.1 786.5 324.5 786Q324.9 785.4 325.1 784.8Q325.3 784.1 325.3 783.6Q325.3 783.2 325.2 782.5Q325 781.9 324.7 781.3Q324.3 780.6 323.5 780.2Q322.8 779.7 321.5 779.7H317.9V787.3ZM326.1 790.3 332.2 800H326.5L320.2 790.5ZM367.7 801 348.8 783.9 350.2 784.7 350.3 800H345.3V774H345.5L364.1 791.1L363 790.6L362.9 775H367.9V801ZM383.3 775H400.4V779.7H388.3V785.1H399V789.8H388.3V795.2H400.9V800H383.3ZM428.3 781Q426.9 780.2 425.4 779.7Q423.9 779.2 422.7 779.2Q421.1 779.2 420.1 779.9Q419.2 780.5 419.2 781.8Q419.2 782.7 419.9 783.4Q420.6 784.1 421.7 784.6Q422.8 785.2 424 785.6Q425.1 786 426.2 786.6Q427.2 787.1 428.1 788Q428.9 788.8 429.5 790.1Q430 791.3 430 793.1Q430 795 429 796.6Q428 798.3 426.1 799.3Q424.2 800.3 421.4 800.3Q420 800.3 418.5 800Q417 799.7 415.6 799.1Q414.2 798.5 412.8 797.6L415 793.7Q415.9 794.4 416.9 794.9Q418 795.4 419 795.6Q420.1 795.9 421 795.9Q421.8 795.9 422.7 795.7Q423.6 795.4 424.2 794.8Q424.8 794.2 424.8 793.1Q424.8 792.4 424.3 791.7Q423.8 791.1 423 790.6Q422.2 790.1 421.2 789.7Q420 789.3 418.8 788.7Q417.6 788.1 416.5 787.3Q415.4 786.5 414.8 785.2Q414.1 784 414.1 782.2Q414.1 780 415.1 778.4Q416.1 776.8 417.8 775.9Q419.6 774.9 421.9 774.8Q424.9 774.8 426.8 775.6Q428.7 776.3 430.2 777.3ZM443.8 775H460.9V779.7H448.7V785.1H459.5V789.8H448.7V795.2H461.3V800H443.8ZM494 787.5Q494 784.9 494.9 782.6Q495.9 780.3 497.7 778.5Q499.4 776.7 501.7 775.7Q504.1 774.7 506.7 774.7Q509.3 774.7 511.6 775.7Q514 776.7 515.7 778.5Q517.5 780.3 518.5 782.6Q519.5 784.9 519.5 787.5Q519.5 790.2 518.5 792.5Q517.5 794.8 515.7 796.5Q514 798.3 511.6 799.3Q509.3 800.3 506.7 800.3Q504.1 800.3 501.7 799.3Q499.4 798.3 497.7 796.5Q495.9 794.8 494.9 792.5Q494 790.2 494 787.5ZM499.1 787.5Q499.1 789.2 499.7 790.6Q500.2 792.1 501.3 793.2Q502.4 794.3 503.8 794.9Q505.2 795.5 506.9 795.5Q508.5 795.5 509.9 794.9Q511.2 794.3 512.3 793.2Q513.3 792.1 513.8 790.6Q514.4 789.2 514.4 787.5Q514.4 785.8 513.8 784.4Q513.2 782.9 512.2 781.8Q511.2 780.7 509.8 780.1Q508.4 779.5 506.7 779.5Q505.1 779.5 503.7 780.1Q502.3 780.7 501.3 781.8Q500.2 782.9 499.6 784.4Q499.1 785.8 499.1 787.5ZM540.8 775Q544.7 775 547 776.6Q549.3 778.1 549.3 781.3Q549.3 783.6 548.2 785.1Q547.1 786.7 545.1 787.4Q543.1 788.2 540.6 788.2L539.9 785.5Q542.9 785.5 545.3 786.4Q547.7 787.2 549.1 788.8Q550.5 790.4 550.5 792.6Q550.5 794.7 549.8 796.1Q549.1 797.5 547.8 798.4Q546.6 799.2 545 799.6Q543.5 800 541.8 800H533.5V775ZM541.4 785.2Q542.8 785.2 543.5 784.3Q544.2 783.4 544.2 782.3Q544.2 781 543.4 780.4Q542.5 779.7 541 779.7H538.4V785.2ZM541.6 795.4Q542.6 795.4 543.5 795.1Q544.4 794.8 544.9 794.2Q545.4 793.6 545.4 792.6Q545.4 791.5 544.8 791Q544.2 790.4 543.2 790.2Q542.3 790 541.2 790H538.4V795.4ZM564.5 775H581.5V779.7H569.4V785.1H580.1V789.8H569.4V795.2H582V800H564.5ZM603.7 775Q606 775 607.9 775.6Q609.7 776.2 610.9 777.3Q612.2 778.4 612.8 779.9Q613.5 781.5 613.5 783.4Q613.5 784.9 613 786.5Q612.6 788 611.5 789.3Q610.5 790.5 608.8 791.3Q607.1 792 604.6 792H601V800H596.1V775ZM604.5 787.3Q605.7 787.3 606.4 786.9Q607.1 786.5 607.6 786Q608 785.4 608.2 784.8Q608.4 784.1 608.4 783.6Q608.4 783.2 608.3 782.5Q608.1 781.9 607.8 781.3Q607.4 780.6 606.6 780.2Q605.9 779.7 604.6 779.7H601V787.3ZM609.2 790.3 615.3 800H609.6L603.3 790.5ZM628.4 775H633.4V795.2H645.1V800H628.4ZM656.4 800 667.7 774H668L679.2 800H673.5L666.3 781.7L669.9 779.3L661.3 800ZM664.1 791H671.6L673.4 795.1H662.6ZM714.3 801 695.3 783.9 696.8 784.7 696.9 800H691.9V774H692.1L710.7 791.1L709.6 790.6L709.5 775H714.4V801ZM729.9 800V775H737.4Q741.1 775 743.8 776.1Q746.4 777.2 748.1 779.1Q749.7 781 750.4 783.3Q751.2 785.6 751.2 787.9Q751.2 790.7 750.2 792.9Q749.2 795.2 747.4 796.8Q745.7 798.3 743.4 799.2Q741.1 800 738.6 800ZM734.8 795.2H737.7Q739.6 795.2 741.1 794.7Q742.7 794.3 743.8 793.3Q744.9 792.4 745.5 790.9Q746.1 789.5 746.1 787.6Q746.1 785.1 745.3 783.6Q744.5 782 743.3 781.2Q742.1 780.3 740.9 780Q739.7 779.7 738.8 779.7H734.8Z" fill="${O}"/><path d="M337.1 826.9H340.9V842.4H349.8V846H337.1ZM363.1 838.9Q363.1 839.8 363.7 840.7Q364.2 841.5 365.1 842Q366 842.5 367.1 842.5Q368.3 842.5 369.2 842Q370.1 841.5 370.6 840.7Q371.1 839.8 371.1 838.9V826.9H374.9V839Q374.9 841.1 373.8 842.7Q372.8 844.4 371 845.3Q369.2 846.2 367.1 846.2Q364.9 846.2 363.2 845.3Q361.4 844.4 360.4 842.7Q359.4 841.1 359.4 839V826.9H363.1ZM385.4 846V826.1H385.4L396.1 841.2L394.5 840.8L405.1 826.1H405.1V846H401.3V834.6L401.6 836.5L395.1 845.7H395.1L388.4 836.5L389 834.7V846ZM416.1 826.9H419.8V846H416.1ZM459.3 838Q459.3 836.8 459.8 835.9Q460.4 834.9 461.4 834.3Q462.4 833.7 463.5 833.7Q464.7 833.7 465.7 834.3Q466.7 834.9 467.3 835.9Q467.9 836.8 467.9 838Q467.9 839.2 467.3 840.2Q466.7 841.2 465.7 841.7Q464.7 842.3 463.5 842.3Q462.4 842.3 461.4 841.7Q460.4 841.2 459.8 840.2Q459.3 839.2 459.3 838ZM505 842.2V842.2L516 828.6H516.1V839.4H518.1V842.2H516.1V846H512.3V842.2ZM512.5 836.8 510.4 839.5 510.1 839.4H512.3V836.7ZM537.8 828.8 531.4 846H527.2L532.5 832L533.8 832.4H526.2V828.8ZM544.8 831.1Q544.8 830.3 545.2 829.6Q545.6 828.9 546.3 828.5Q547 828.1 547.9 828.1Q548.7 828.1 549.4 828.5Q550.1 828.9 550.5 829.6Q550.9 830.3 550.9 831.1Q550.9 832 550.5 832.7Q550.1 833.4 549.4 833.8Q548.7 834.2 547.9 834.2Q547 834.2 546.3 833.8Q545.6 833.4 545.2 832.7Q544.8 832 544.8 831.1ZM547.9 832.2Q548.3 832.2 548.7 831.9Q549 831.6 549 831.2Q549 830.7 548.7 830.4Q548.3 830.1 547.9 830.1Q547.5 830.1 547.1 830.4Q546.8 830.7 546.8 831.2Q546.8 831.6 547.1 831.9Q547.5 832.2 547.9 832.2ZM577.3 846.8 562.8 833.7 563.9 834.3 564 846H560.2V826.1H560.3L574.5 839.2L573.7 838.8L573.6 826.9H577.4V846.8ZM615.2 840.4Q615.2 839.1 615.7 838.1Q616.2 837.2 616.9 836.6Q617.6 836 618.2 835.6Q617.6 835 617.2 834.4Q616.8 833.7 616.8 832.6Q616.8 831.4 617.5 830.5Q618.1 829.6 619.2 829.1Q620.4 828.6 621.7 828.6Q623.1 828.6 624.2 829.1Q625.3 829.6 626 830.4Q626.7 831.3 626.7 832.4Q626.7 833.7 626.3 834.3Q625.9 835 625.2 835.6Q625.9 836 626.5 836.6Q627.2 837.2 627.7 838.2Q628.2 839.1 628.2 840.4Q628.2 841.9 627.4 843.2Q626.5 844.6 625 845.4Q623.6 846.2 621.7 846.2Q619.8 846.2 618.3 845.4Q616.8 844.6 616 843.2Q615.2 841.9 615.2 840.4ZM619 840.3Q619 841 619.4 841.6Q619.8 842.3 620.4 842.7Q621 843 621.7 843Q622.4 843 623.1 842.7Q623.7 842.3 624.1 841.6Q624.4 841 624.4 840.3Q624.4 839.5 624.1 838.9Q623.7 838.3 623.2 837.9Q622.6 837.5 621.8 837.5Q621.1 837.4 620.5 837.8Q619.8 838.2 619.4 838.8Q619 839.4 619 840.3ZM620.5 833Q620.5 833.5 620.9 833.9Q621.3 834.3 621.8 834.3Q622.3 834.3 622.7 833.9Q623.1 833.5 623.1 833Q623.1 832.5 622.7 832.1Q622.3 831.7 621.8 831.7Q621.3 831.7 620.9 832.1Q620.5 832.5 620.5 833ZM635.2 831.1Q635.2 830.3 635.6 829.6Q636 828.9 636.7 828.5Q637.4 828.1 638.3 828.1Q639.1 828.1 639.8 828.5Q640.5 828.9 640.9 829.6Q641.3 830.3 641.3 831.1Q641.3 832 640.9 832.7Q640.5 833.4 639.8 833.8Q639.1 834.2 638.3 834.2Q637.4 834.2 636.7 833.8Q636 833.4 635.6 832.7Q635.2 832 635.2 831.1ZM638.3 832.2Q638.7 832.2 639 831.9Q639.4 831.6 639.4 831.2Q639.4 830.7 639 830.4Q638.7 830.1 638.3 830.1Q637.8 830.1 637.5 830.4Q637.2 830.7 637.2 831.2Q637.2 831.6 637.5 831.9Q637.8 832.2 638.3 832.2ZM650.5 826.9H663.6V830.5H654.3V834.6H662.5V838.2H654.3V842.4H664V846H650.5Z" fill="${N}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'wengen',
  name: 'Wengen, Switzerland',
  picture: 'A snowy meadow, a wooden chalet with lit windows, and a village climbing the hillside under the Jungfrau.',
  about: {
    text: 'This is the meadow in the middle of Wengen. No road goes there, so people and goods come up from the valley by cog train. The white mountain is the Jungfrau, part of a World Heritage site:',
    links: [['World Heritage Swiss Alps Jungfrau-Aletsch', 'https://jungfraualetsch.ch/en/']]
  },
  sticker,
  notices,
  board: { frame: '#7a5439', wood: '#6b4630', pin: '#b3261d' },
  focus: 960,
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
    drawStar();
    draw(far, 960, 0, { py: 0, sz: -4000, fog: 0.05, em: 1 }); // so far off that no lamp here lights it
    if (cloud > 0.01)
      draw(mist, 1190 - 60 * (1 - cloud), 520 - 60 * cloud, {
        py: 1,
        sz: -4000,
        al: cloud,
        k: 1.15,
        fog: 0.05,
        em: 0.5
      });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
    add(fir.x, 150 * fir.k, fir.z + 40, 420, [0.95, 0.62, 0.3].map(c => c * fir.lit)); // prettier-ignore
    for (const p of posts) p.lights(add, fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    for (const p of posts) p.tick(dt);
    relight(dt, [...clusters.map(c => [c, 2.4]), [fir, 2.6]]);
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.028, 0.036, 0.074];
    m.moon = [0.085, 0.1, 0.155];
    m.fog = [0.022, 0.03, 0.062];
    m.s0 = [0.003, 0.006, 0.024];
    m.s1 = [0.032, 0.046, 0.1];
  },
  // a tap on the Jungfrau brings the cloud. Its sheet starts 80 to the left of the stage
  sky: (x, y) => (x > 720 && x < 1560 && y > peak(x + 80) ? 'cloud' : 'star'),
  events: {
    walk: {
      odds: 5,
      start: from => visit(houses, LOOKS, from, { carry: headTorch, glow: [0.45, 0.52, 0.64], high: 70 })
    },
    groomer: { odds: 2.6, start: groomer },
    train: { odds: 3, start: train },
    sledge: { odds: 2.6, start: sledge },
    fox: { odds: 1.8, start: () => fox(-370, [0.2, 0.42]) },
    cloud: { odds: 1.5, start: drift },
    shed: { odds: 1.8, start: () => (Math.random() < 0.5 ? slideOff(houses) : sift(things)) },
    star: { odds: 1.4, start: () => shootingStar({ low: 80, left: 0.62 }) } // clear of the high ridge
  }
};
