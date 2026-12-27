// The ridge above Zakopane, in the south of Poland, looking over the town to Giewont. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, groundY, mix, scaleAt } from '../engine/stage.js';
import { Lamp, standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { puff } from '../engine/snowfield.js';
import { api } from '../engine/engine.js';
import { deer } from '../kit/deer.js';
import { putOut, relight } from '../kit/flame.js';
import { fox } from '../kit/fox.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { House, slideOff } from '../kit/house.js';
import { crossing, live, passer, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, shade, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { byHeadTorch, sledge } from '../kit/sledge.js';
import { dice, lip, ragged } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { block, cap } from '../kit/solid.js';
import { sift, spruce } from '../kit/trees.js';
import notices from './zakopane-notices.js';

let far, feet, sign, signLamp;
let houses = [],
  things = [],
  lamps = [],
  lights = []; // the town below, in four parts
const parts = {};

/* ---------- Far away ---------- */
// A line of peaks from left to right, as [x, y]. Every one is at its own height, so that Giewont can be known by its shape:
// a long ragged back, a notch, the blunt top, and a lower shoulder
const HIGH = [[-20, 330], [60, 292], [110, 306], [176, 250], [214, 272], [262, 236], [318, 286], [372, 262], [430, 306], [500, 340], [560, 372], [620, 412]]; // prettier-ignore
const GIEWONT = [[560, 412], [602, 372], [648, 336], [684, 322], [706, 300], [742, 304], [768, 282], [806, 288], [836, 268], [866, 274], [890, 262], [904, 286], [918, 292], [944, 244], [966, 218], [990, 214], [1012, 226], [1044, 262], [1070, 292], [1104, 304], [1130, 296], [1166, 318], [1216, 350], [1280, 384], [1320, 412]]; // prettier-ignore
const WEST = [[1190, 412], [1240, 380], [1290, 352], [1340, 350], [1400, 318], [1462, 332], [1530, 300], [1590, 322], [1660, 308], [1740, 336], [1830, 322], [1920, 346], [2100, 352]]; // prettier-ignore
// The line of peaks with small, broken steps between them, down to a level foot
function outline(pts, foot, R) {
  let d = `M${pts[0][0]} ${foot}L${pts[0].join(' ')}`;
  for (let i = 1; i < pts.length; i++) {
    const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
    for (let t = R(0.1, 0.2); t < 0.92; t += R(5, 12) / (bx - ax))
      d += `L${mix(ax, bx, t)} ${mix(ay, by, t) + R(-3, 5)}`;
    d += `L${bx} ${by}`;
  }
  return path(`${d}V${foot}Z`);
}
// One mountain: pale snow, gray rock where it is too steep for snow, and gullies running down from every dip
function mountain(pts, foot, z, snow, rock, R, steep) {
  const all = outline(pts, foot, R);
  far.fill(all, snow, z, 0, 0.35);
  far.within(all, () => {
    for (let i = 1; i < pts.length; i++) {
      const [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]],
        falls = by > ay, // this side looks away from the moon, which stands to the left
        color = falls ? '36,48,92' : '226,234,255',
        fade = far.a.createLinearGradient(0, Math.min(ay, by), 0, Math.min(ay, by) + 105);
      fade.addColorStop(0, `rgba(${color},${falls ? 0.4 : 0.18})`);
      fade.addColorStop(1, `rgba(${color},0)`);
      far.wash(poly([ax, ay], [bx, by], [bx + 14, by + 90], [ax + (falls ? 26 : 4), ay + 120]), fade); // prettier-ignore
    }
    for (let i = 0; i < 150 * steep; i++) {
      const k = 1 + ((R() * (pts.length - 1)) | 0),
        t = R(),
        x = mix(pts[k - 1][0], pts[k][0], t),
        y = mix(pts[k - 1][1], pts[k][1], t) + R(4, 74);
      far.wash(
        poly([x, y], [x + R(3, 9), y + R(3, 8)], [x + R(-4, 8), y + R(14, 40)], [x - R(2, 6), y + R(8, 20)]),
        rock
      );
    }
  });
}
// The town far below. A tap puts a part of it to sleep for a while, so its lights are painted dark and only glow
const TOWN = [[250, 560], [560, 880], [880, 1240], [1240, 1700]]; // prettier-ignore
function town() {
  const R = dice(19),
    DARK = '#2a2f52';
  parts.town = TOWN.map(([from, to]) => {
    const s = new Sheet(to - from + 40, 130, { ss: 1.4 });
    for (let i = 0; i < (to - from) / 2.3; i++) {
      const u = R(),
        x = 20 + u * (to - from),
        deep = R() ** 1.5, // most of it lies in the bottom of the valley
        y = 30 + deep * 74 + 8 * Math.sin((from + x) / 70),
        near = 0.7 + deep,
        c = R() < 0.82 ? '#ffb35c' : '#ffe9c4';
      s.fill(oval(x, y, R(0.8, 1.7) * near, R(0.7, 1.3) * near), DARK, 0, 0, 0, c);
    }
    // one bright street
    for (let u = 0.04; u < 1; u += 0.028) {
      const x = 20 + u * (to - from),
        y = 74 + 9 * Math.sin((from + x) / 120);
      s.fill(oval(x, y, 1.8, 1.4), DARK, 1, 0, 0, '#ffd08a');
    }
    return s;
  });
}
// The bottom of the valley, with snow on its fields. It stands before the far end of the snow you play in
function valley() {
  const R = dice(37),
    s = (parts.valley = new Sheet(2080, 128, { ss: 1.2 })),
    shade = s.a.createLinearGradient(0, 0, 0, 128);
  shade.addColorStop(0, '#1b2449');
  shade.addColorStop(1, '#2c3762');
  let d = 'M0 128V14';
  for (let x = 0; x <= 2080; x += 6) d += `L${x} ${14 + 5 * Math.sin(x / 90) - R(0, 9)}`;
  s.fill(path(d + 'V128Z'), shade, 0, 0, 0.1);
  for (let i = 0; i < 130; i++) s.wash(oval(R(2080), R(34, 124), R(14, 70), R(1.5, 4)), i % 3 ? 'rgba(150,168,220,.13)' : 'rgba(10,16,38,.28)'); // prettier-ignore
}
function mountains() {
  const R = dice(13);
  far = new Sheet(2080, 600, { ss: 1.2 });
  mountain(HIGH, 420, -1000, '#a9b6dc', 'rgba(58,70,116,.42)', R, 1.6);
  mountain(WEST, 420, -1000, '#a3b0d8', 'rgba(58,70,116,.36)', R, 1.6);
  mountain(GIEWONT, 430, -990, '#c2cdee', 'rgba(56,66,112,.5)', R, 2.2);
  // foothills under spruce, darker the nearer they are, with haze between them
  for (const [y0, high, color, haze] of [
    [388, 20, '#3a4776', 0.2],
    [420, 17, '#2b3661', 0.16],
    [452, 13, '#1f294e', 0.1]
  ]) {
    // prettier-ignore
    const top = x => y0 + high * Math.sin(x / 170 + y0) + high * 0.5 * Math.sin(x / 67 + y0 * 2);
    let d = 'M0 600';
    for (let x = 0; x <= 2080; x += 5) d += `L${x} ${top(x) - R(1, high * 0.55)}`;
    far.fill(path(d + 'V600Z'), color, -985 + y0 / 100, 0, 0.3);
    const mist = far.a.createLinearGradient(0, y0 + 4, 0, y0 + 52);
    mist.addColorStop(0, 'rgba(150,164,214,0)');
    mist.addColorStop(1, `rgba(150,164,214,${haze})`);
    far.wash(box(0, y0 + 4, 2080, 48), mist);
  }
}

/* ---------- The log house and the old hut ---------- */
// Pale logs, one on another, with dark gaps between them. A stone foot if `stone` is more than nothing
const logs = stone =>
  function (house, s, R) {
    const { w, side, hh, gable, z, col } = house,
      P = (u, v) => house.pt(u, v),
      row = 13;
    s.fill(poly(P(w, -10), P(w + side, side * 0.2 - 10), P(w + side, hh + side * 0.1), P(w, hh)), col.side, z - 30, 0.72); // prettier-ignore
    s.fill(poly(P(0, -10), P(0, hh), P(w / 2, hh + gable), P(w, hh), P(w, -10)), col.front, z, 0, 0.05);
    for (let v = stone; v < hh + gable - 6; v += row) {
      const e = v > hh ? ((v - hh) * w) / 2 / gable : 0;
      s.ink(poly(P(e, v), P(w - e, v)), 2.4, 'rgba(38,20,12,.62)');
      s.ink(poly(P(e, v + row * 0.62), P(w - e, v + row * 0.62)), 2, 'rgba(255,226,170,.16)');
      // the ends of the logs, where two walls lock into each other
      if (v < hh - 4)
        for (const u of [2, w - 2]) s.fill(oval(...P(u, v + row / 2), 5.4, row * 0.42), col.end, z + 3, 0, 0.2);
    }
    for (let t = 0; t < hh / row; t++) s.ink(poly(P(w, stone + t * row), P(w + side, stone + t * row * 0.94 + side * 0.15)), 1.6, 'rgba(24,12,8,.5)'); // prettier-ignore
    if (!stone) return;
    s.fill(box(...P(-3, stone), w + 6, stone + 10), '#8b8a92', z + 2, 0, 0.1);
    for (let i = 0; i < 60; i++) s.fill(oval(...P(R(4, w - 4), R(0, stone - 4)), R(7, 15), R(4, 7)), i % 2 ? '#9b9aa3' : '#75747f', z + 3, 0, R(0.05, 0.3)); // prettier-ignore
  };
const WIN = [
  [28, 60, 40, 38],
  [84, 60, 40, 38],
  [112, 176, 32, 38],
  [156, 176, 32, 38, 0]
];
// The balcony in the gable, with a solid edge of boards, each cut to the same shape
function balcony(s, P, z, from, to, v, R) {
  const [a, y] = P(from, v),
    [b] = P(to, v);
  s.fill(box(a, y, b - a, 8), '#7a5230', z + 16, 0, 0.3);
  s.fill(box(a, y - 28, b - a, 29), '#3a2416', z + 14);
  for (let x = a + 2; x < b - 7; x += 10.4) s.fill(path(`M${x} ${y - 27}h9l-2 9 2 8 -1.500 10h-6l-1.500 -10 2 -8z`), '#b98650', z + 18, 0, 0.1); // prettier-ignore
  s.fill(box(a, y - 32, b - a, 6), '#c8935a', z + 20, 0, 0.5);
  s.wash(box(a, y + 8, b - a, 12), 'rgba(24,12,8,.4)');
  lip(s, [{ line: [[a - 2, y - 31], [b + 2, y - 31]], z: z + 22, side: 0, sag: 0.35 }], 8, R); // prettier-ignore
}
// The carved spike at the top of the gable
const spike = (s, [x, y], z) => s.fill(path(`M${x - 4} ${y}V${y - 18}l-3 -6 5 -4 2 -14 2 14 5 4 -3 6V${y}Z`), '#8a5c34', z, 0, 0.2); // prettier-ignore

/* ---------- The parts ---------- */
function buildParts() {
  const R = dice(43);
  parts.shade = shade('#4a3a2c');
  parts.tree = spruce(220, 400, 5, 0.8);
  parts.tree2 = spruce(180, 340, 9, 0.75);
  // split rails on short posts, and a hat of snow on every post
  const rails = (wide, high, seed) => {
    const s = new Sheet(wide, high + 30, { ss: 1.7, snow: 1 }),
      r = dice(seed),
      foot = high + 30;
    for (const up of [0.4, 0.74]) {
      let x = 0;
      while (x < wide) {
        const to = Math.min(wide, x + 110),
          y = foot - high * up;
        s.fill(poly([x - 4, y + r(-3, 3)], [to + 5, y + r(-3, 3)], [to + 5, y + 8 + r(-2, 2)], [x - 4, y + 8 + r(-2, 2)]), '#8a6a4c', 0, 0, 0.3); // prettier-ignore
        s.ink(path(`M${x} ${y + 5}L${to} ${y + 5}`), 1.2, 'rgba(40,22,14,.5)');
        x = to;
      }
      lip(s, [{ line: [[2, foot - high * up], [wide - 2, foot - high * up]], z: 3, side: 0, sag: 0.3 }], 6, r); // prettier-ignore
    }
    for (let x = 14; x < wide; x += 110) {
      s.fill(box(x - 6, foot - high, 12, high, 2), '#76583e', 5, 0, 0.1);
      s.wash(box(x + 1, foot - high, 5, high), 'rgba(30,16,12,.3)');
      s.fill(path(`M${x - 11} ${foot - high + 4}Q${x - 13} ${foot - high - 15} ${x} ${foot - high - 17}Q${x + 13} ${foot - high - 15} ${x + 11} ${foot - high + 4}Q${x} ${foot - high + 9} ${x - 11} ${foot - high + 4}Z`), SNOW, 9, 0, 0.7); // prettier-ignore
    }
    return s;
  };
  parts.rails = rails(360, 62, 7);
  {
    // the edge of the ridge, where the ground falls away to the valley, with the same fence along it
    const s = (parts.bank = new Sheet(2080, 96, { ss: 1.3 }));
    let d = 'M0 96V60';
    for (let x = 0; x < 2080; x += 52) d += `Q${x + 26} ${50 + R(-7, 7)} ${x + 52} ${58 + R(-5, 5)}`;
    for (const up of [34, 46]) s.fill(poly([0, 74 - up], [2080, 74 - up + R(-2, 2)], [2080, 79 - up], [0, 79 - up]), '#6a5340', 0, 0, 0.3); // prettier-ignore
    for (let x = 30; x < 2080; x += 74) {
      s.fill(box(x - 4, 20, 8, 60, 1), '#5d4635', 2, 0, 0.1);
      s.fill(path(`M${x - 5} 22Q${x - 5} 15.500 ${x} 15Q${x + 5} 15.500 ${x + 5} 22Z`), SNOW, 4, 0, 0.7);
    }
    s.fill(path(d + 'V96Z'), SNOW, 6, 0, 0.8);
    ragged(s, 90, R);
  }
  {
    // the mailbox: red, wider than tall, under a lid, on two posts by the fence
    const s = (parts.post = new Sheet(110, 170, { ss: 2, snow: 1 }));
    for (const x of [26, 76]) s.fill(box(x, 70, 9, 100, 1), '#76583e', -4, 0, 0.1);
    block(s, 14, 60, 78, 56, 20, '#c32a22', 0);
    s.fill(box(24, 72, 58, 6, 2), '#4a0f0c', 3);
    s.fill(box(22, 66, 62, 6, 2), '#dc4a3c', 6, 0, 0.7);
    s.fill(box(34, 88, 38, 20, 2), '#e9e2d2', 4, 0, 0.1);
    for (const y of [94, 100]) s.ink(path(`M39 ${y}h28`), 1.4, '#7a7468');
    cap(s, 10, 60, 88, 20, 14, 8, R);
  }
  parts.board = noticeBoard({ wood: '#8a6440', back: '#57402c', snow: 9 }, [
    [28, 38, 20, 28, 0.04, '#e9e2cf', 3], [54, 38, 27, 20, -0.04, '#e6d9a8', 2], [87, 38, 22, 28, -0.03, '#eae6da', 3], [115, 39, 20, 24, 0.05, '#d9e2ea', 2],
    [28, 72, 24, 25, -0.03, '#eae6da', 3], [58, 68, 21, 30, 0.03, '#e9e2cf', 4], [84, 74, 28, 21, -0.05, '#e6d9a8', 2], [117, 70, 19, 28, -0.02, '#e9e2cf', 3]
  ]); // prettier-ignore
  parts.sign = mapBoard({ post: '#6b4a30', wood: '#8a6440', snow: 24 });
  Object.assign(parts, snowman());
}

/* ---------- The ground ---------- */
const TRACK = -128; // where the sleighs go, across the snow from side to side
const PATHS = [
  [
    [560, -300],
    [640, -220],
    [760, 60],
    [700, 620],
    [560, 1150]
  ],
  [
    [1108, -450],
    [1060, -320],
    [860, -180],
    [700, -90]
  ]
];
function ground(x, z) {
  let h = open(PATHS, x, z) * 0.8 + drifts(houses, x, z) + mounds(feet, x, z) * 0.8;
  const mid = TRACK + 8 * Math.sin(x / 260);
  for (const r of [-15, 15]) h -= 6 * Math.exp(-(((z - mid - r) / 6.5) ** 2)); // the runners
  h -= 3.5 * Math.exp(-(((z - mid) / 9) ** 2)) * (0.6 + 0.4 * Math.sin(x / 9)); // the horses' hooves between them
  return h;
}

/* ---------- Building it ---------- */
function build() {
  mountains();
  valley();
  town();
  buildParts();
  const house = new House({
    x: 520,
    z: -330,
    w: 300,
    side: 110,
    hh: 120,
    gable: 176,
    door: 190,
    win: WIN,
    snow: 30,
    sag: 0.5,
    walls: logs(30),
    adorn(s, P, z) {
      const R = dice(3);
      balcony(s, P, z, 62, 238, 136, R);
      spike(s, P(150, 292), z + 30);
    },
    col: { front: '#b07f4c', side: '#7a5534', end: '#c99860', trim: '#8a5c34', door: '#6b4527', roof: '#5a4a40' }
  });
  const hut = new House({
    x: 1128,
    z: -480,
    w: 176,
    side: 100,
    hh: 74,
    gable: 78,
    door: 26,
    win: [],
    snow: 26,
    sag: 0.6,
    walls: logs(0),
    chimney() {}, // nobody lives in it
    col: { front: '#5f4634', side: '#402f25', end: '#765a43', trim: '#4a3527', door: '#50392a', roof: '#3f3430' }
  });
  houses = [house, hut];
  const O = standIn(things),
    set = (sheet, left, foot, z, o) => O(sheet, left + sheet.w / 2, z, { k: 1, up: groundY(z) - foot, sink: 0, shadow: false, clip: 0, ...o }); // prettier-ignore
  set(parts.valley, -80, 572, -662, { fog: 0.05 });
  lights = parts.town.map((s, i) => {
    const t = set(s, TOWN[i][0] - 20, 586, -655 + i, { fog: 0.05, touch: () => putOut(t) });
    t.solidAt = (x, y) => t.inBox(t.outline(), x, y); // all of it, not only its small lights
    return t;
  });
  O(parts.bank, 960, -612, { k: 1, sink: 16, fog: 0.15, shadow: false });
  const trees = [
      [parts.tree2, 128, -520, 0.9],
      [parts.tree2, 1480, -540, 0.86, 1],
      [parts.tree, 1600, -400, 1],
      [parts.tree2, 1730, -500, 0.95],
      [parts.tree, 1830, -330, 1.06, 1]
    ].map(([sheet, x, z, k, flip = 0]) => O(sheet, x, z, { k: k * scaleAt(z), flip, bend: 0.03, sink: 12 })), // prettier-ignore
    rails = O(parts.rails, 862, -300, { k: 0.86, sink: 12, solid: 1 }),
    post = O(parts.post, 846, -236, { k: 0.8, sink: 10, solid: 1, touch: () => api.onmail && api.onmail() });
  O(parts.board, hut.wx(126), hut.z + 6, { k: 0.72 * hut.k, up: 20 * hut.k, sink: 0, solid: 1, fog: 0, shadow: false, touch: () => api.onnotices && api.onnotices() }); // prettier-ignore
  sign = standMap(O, parts.sign, 1660);
  lamps = [
    new Lamp({ sheet: parts.shade, z: house.z + 30, k: 0.8, py: 0, len: 30, grab: 34, range: 520, color: [1.15, 0.7, 0.32], cast: 1, at: () => [house.wx(256), 112 * house.k] }), // prettier-ignore
    new Lamp({ sheet: parts.shade, z: hut.z + 30, k: 0.7, py: 0, len: 24, grab: 34, range: 400, color: [1.1, 0.66, 0.3], cast: 1, at: () => [hut.wx(12), 84 * hut.k] }), // prettier-ignore
    (signLamp = mapLamp(sign, { sheet: parts.shade, k: 0.8, py: 0, len: 44, color: [1.5, 0.92, 0.42] }))
  ];
  things.push(...houses);
  feet = [...mapFeet(sign), [post, 0], ...[-140, -50, 40, 130].map(d => [rails, d]), ...trees.map(t => [t, 0])];
}

/* ---------- Who comes by ---------- */
// Everyday winter clothes. What people here wear for feasts is not ours to hand out
const LOOKS = [
  { coat: '#2c3550', coatD: '#1f263b', trouser: '#23252f', hat: '#d8d2c6', scarf: '#a8453a', mitten: '#3a2a24' },
  { coat: '#8c3530', coatD: '#672722', trouser: '#2b2f45', hat: '#34495e', scarf: '#d9c9a4', mitten: '#23252f' },
  { coat: '#4d5a45', coatD: '#384233', trouser: '#2a2622', hat: '#b98a3c', scarf: '#d5d2cb', mitten: '#4a2c20' },
  { coat: '#59406a', coatD: '#412e4e', trouser: '#252a3a', hat: '#c9ccd8', scarf: '#c78a3a', mitten: '#2c2438' }
];
// A heavy horse at a walk, seen from the side. `far` is the one on the other side of the pole
function horse(s, x0, t, far) {
  const Y = 214,
    [coat, shag, mane] = far ? ['#4a372d', '#3a2b24', '#1d1614'] : ['#6d4a34', '#573a2a', '#241a16'],
    face = far ? coat : '#86604a', // lighter, to stand out from the other head
    z = far ? -14 : 6,
    p = t * 4.6 + (far ? 1.3 : 0),
    y = Y - 82 - Math.abs(Math.sin(p)) * 1.6,
    X = u => x0 + u;
  const leg = (u, phase, near) => {
    const a = Math.sin(p + phase),
      lift = Math.max(0, Math.cos(p + phase)) * 8,
      foot = X(u) + a * 14;
    s.line(path(`M${X(u)} ${y + 18}L${X(u) + a * 7} ${y + 48}L${foot} ${Y - 5 - lift}`), 8.5, near ? shag : mane, z + (near ? 3 : -3), 0, 0.1); // prettier-ignore
    s.line(path(`M${foot} ${Y - 14 - lift}v8`), 11, near ? '#54433a' : '#2b221e', z + (near ? 4 : -3), 0, 0.2); // the long hair at the hoof
  };
  leg(28, 0, 0);
  leg(112, Math.PI, 0);
  leg(20, Math.PI, 1);
  leg(104, 0, 1);
  s.fill(path(`M${X(8)} ${y - 16}Q${X(-6)} ${y + 8} ${X(-2 + Math.sin(p) * 3)} ${y + 46}Q${X(10)} ${y + 34} ${X(14)} ${y - 4}Z`), mane, z - 1, -0.2, 0.2); // prettier-ignore
  s.fill(path(`M${X(4)} ${y - 14}Q${X(28)} ${y - 34} ${X(64)} ${y - 24}Q${X(98)} ${y - 32} ${X(124)} ${y - 16}Q${X(130)} ${y + 16} ${X(104)} ${y + 26}Q${X(62)} ${y + 38} ${X(22)} ${y + 25}Q${X(-2)} ${y + 8} ${X(4)} ${y - 14}Z`), coat, z, 0, 0.35); // prettier-ignore
  const nod = Math.sin(p * 2) * 2.4;
  s.fill(path(`M${X(98)} ${y - 18}Q${X(116)} ${y - 52} ${X(140)} ${y - 66 + nod}L${X(158)} ${y - 48 + nod}Q${X(142)} ${y - 20} ${X(122)} ${y + 12}Z`), face, z + 1, 0.2, 0.3); // prettier-ignore
  s.fill(path(`M${X(136)} ${y - 70 + nod}Q${X(154)} ${y - 76 + nod} ${X(166)} ${y - 56 + nod}L${X(184)} ${y - 34 + nod}Q${X(183)} ${y - 22 + nod} ${X(170)} ${y - 24 + nod}Q${X(152)} ${y - 32 + nod} ${X(142)} ${y - 48 + nod}Z`), face, z + 2, 0.3, 0.2); // prettier-ignore
  s.fill(poly([X(140), y - 68 + nod], [X(141), y - 84 + nod], [X(149), y - 70 + nod]), shag, z + 3, 0, 0.3);
  s.fill(path(`M${X(96)} ${y - 22}Q${X(112)} ${y - 58} ${X(140)} ${y - 76 + nod}L${X(149)} ${y - 62 + nod}Q${X(126)} ${y - 50} ${X(117)} ${y - 18}Q${X(106)} ${y - 8} ${X(96)} ${y - 22}Z`), mane, z + 3, 0, 0.3); // prettier-ignore
  s.wash(oval(X(158), y - 56 + nod, 2.2), '#0c0908');
  // harness: a leather collar, straps, reins back to the driver's hands, and a row of round bells round the neck
  s.line(path(`M${X(108)} ${y - 38}Q${X(130)} ${y - 14} ${X(118)} ${y + 20}`), 7, '#7a4526', z + 5, 0.2, 0.3);
  s.ink(path(`M${X(116)} ${y - 2}L${X(4)} ${y + 2}M${X(66)} ${y - 24}V${y + 30}`), 3, '#4a2b1a');
  for (let i = 0; i < 6; i++) {
    const q = i / 5,
      shake = Math.sin(p * 2 + i) * 0.9;
    s.fill(oval(X(114 + 15 * Math.sin(q * 3.1)), y - 34 + q * 44 + shake, 3.4), '#e0b04a', z + 7, 0.2, 0.6, '#5a3c10');
  }
  s.ink(path(`M${X(170)} ${y - 42 + nod}L${X(146)} ${y - 60 + nod}M${X(166)} ${y - 28 + nod}Q${X(60)} ${y - 44} 239 134`), 2, '#5a3420'); // prettier-ignore
}
// A torch, held out to the side: a stick with a small flame
function torch(s, x, y, t, seed) {
  const f = Math.sin(t * 11 + seed) * 2 + Math.sin(t * 23 + seed * 2) * 1.2;
  s.line(path(`M${x} ${y}L${x + 5} ${y - 40}`), 3.4, '#8a6a48', 14, 0, 0.2);
  s.wash(oval(x + 6, y - 52, 20), 'rgba(255,160,70,.16)');
  s.fill(path(`M${x} ${y - 40}Q${x - 3} ${y - 50} ${x + 5 - f} ${y - 66 - f}Q${x + 14} ${y - 50} ${x + 10} ${y - 40}Z`), '#ff9a3c', 15, 0, 0, '#ff8a2c'); // prettier-ignore
  s.fill(path(`M${x + 3} ${y - 40}Q${x + 1} ${y - 47} ${x + 5 - f * 0.6} ${y - 55 - f}Q${x + 10} ${y - 47} ${x + 8} ${y - 40}Z`), '#ffe7ae', 16, 0, 0, '#ffe2a0'); // prettier-ignore
}
// Someone who sits in the sleigh, seen from the side down to the knees
function sitter(s, x, y, look, t, arm) {
  s.through([1, 0, 0, 1, x, y + Math.sin(t * 4.6 + x) * 0.8], () => {
    s.fill(path('M-17 40Q-20 0 -4 -6H6Q20 2 18 40Z'), look.coat, 2, 0, 0.1);
    s.fill(path('M-9 -14Q2 -7 13 -14V-7Q2 1 -9 -7Z'), look.scarf, 5, 0, 0.2);
    s.fill(oval(3, -20, 11, 12), '#d9a17c', 3, 0.2, 0, '#2a180e');
    s.fill(path('M13 -21q4 2.500 0 5z'), '#d9a17c', 3, 0.4, 0, '#2a180e');
    s.wash(oval(9, -21, 1.5), '#20150f');
    s.fill(path('M-10 -21C-11 -40 16 -40 15 -23Q2 -28 -10 -21Z'), look.hat, 5, 0, 0.4);
    s.fill(oval(1, -38, 4.6), look.scarf, 6, 0, 0.5);
    s.line(path(`M2 4Q${arm[0] * 0.5} ${arm[1] * 0.5 + 12} ${arm[0]} ${arm[1]}`), 9, look.coatD, 8, 0.2, 0.2);
    s.fill(oval(arm[0], arm[1], 5), look.mitten, 15, 0, 0.2);
  });
}
// Two horses at a walk, a wooden sleigh, and three people going home by torchlight.
// Nothing here can be hit or hurried: a tap makes the riders lift their torches, and a snowball flies past
function sleigh() {
  const s = live('sleigh', 520, 224);
  let wave = 0, // how much longer the torches are held up, in seconds
    held = 0; // from 0 to 1, how far up they are
  const paint = t => {
    const up = held * 16;
    horse(s, 336, t, 1);
    s.line(path('M214 168Q300 158 462 138'), 5, '#8a6a48', -4, 0, 0.2); // the pole between them
    // two runners, and the frame on them
    s.line(path('M24 214H232Q262 212 262 184'), 6, '#7a5a3c', 4, 0, 0.4);
    s.line(path('M34 206H226Q250 204 250 184'), 5, '#4a3626', -8, 0, 0.2);
    for (const x of [56, 128, 200]) s.line(path(`M${x} 212V186`), 6, '#6b4c32', 3, 0, 0.1);
    // those who ride, and the driver in front in a leather coat
    sitter(s, 86, 116, LOOKS[1], t, [-16, -4 - up]);
    sitter(s, 138, 120, LOOKS[3], t, [22, -6 - up]);
    sitter(s, 206, 118, { coat: '#5a3a26', coatD: '#432a1b', hat: '#3a3f4c', scarf: '#8a8f9c', mitten: '#2a1c14' }, t, [32, 14]); // prettier-ignore
    torch(s, 70, 112 - up, t, 1);
    torch(s, 160, 114 - up, t, 5);
    // the body: boards that flare up toward the back, a carved edge, and a sheepskin over it
    s.fill(path('M30 190L16 118Q14 108 26 110L52 140H226Q246 140 252 126L262 130Q258 178 236 190Z'), '#c08a4c', 8, 0, 0.15); // prettier-ignore
    for (const y of [152, 164, 176]) s.ink(path(`M${24 + (y - 150) * 0.2} ${y}H250`), 1.6, 'rgba(80,44,20,.5)');
    s.line(path('M18 112L52 141H226Q246 141 254 127'), 5, '#e0ad6c', 10, 0, 0.6);
    // the fleece: thick, pale and curly at its edge
    s.fill(
      path('M10 110Q20 98 36 106L62 138Q74 150 64 160Q52 168 34 162Q22 158 18 142Q12 126 10 110Z'),
      '#cfc4ae',
      12,
      0,
      0.3
    );
    for (const [x, y] of [[12, 112], [15, 124], [18, 137], [23, 150], [33, 160], [46, 164], [58, 160], [67, 151]]) s.fill(oval(x, y, 6.5, 6), '#e4dccb', 13, 0, 0.4); // prettier-ignore
    s.wash(path('M22 114Q34 132 52 150M32 112Q42 128 58 142'), 'rgba(120,104,84,.25)');
    s.fill(oval(32, 180, 3.6), '#ff5a44', 13, 0, 0, '#e8281c'); // one small red lamp behind
    horse(s, 300, t, 0);
  };
  const trip = crossing({ sheet: s, paint, z: TRACK, k: 0.92, speed: 50, hitW: 250, hitH: 170, tracks: [15, -15], steps: [], tone: 1 }), // prettier-ignore
    [me] = trip.things(),
    side = d => me.x + (me.flip ? -1 : 1) * d * me.k;
  me.touch = () => (wave = 2.4);
  me.missed = 1; // a snowball flies past the horses and lands beyond them
  let puffs = 0;
  return {
    ...trip,
    step(t, dt) {
      wave = Math.max(0, wave - dt);
      held += ((wave > 0 ? 1 : 0) - held) * Math.min(1, dt * 6);
      if ((puffs += dt) > 0.9) {
        puffs = 0;
        puff(side(232), 118 * me.k, me.z + 8, 3, 16, 7); // the horses' breath
      }
      return trip.step(t, dt);
    },
    lights: add => {
      const flick = 1 + 0.08 * Math.sin(me.x * 0.7) + 0.05 * Math.sin(me.x * 1.9);
      add(side(-150), 176 * me.k, me.z + 26, 520, [0.95, 0.47, 0.17].map(c => c * trip.near() * flick), 0, 1); // prettier-ignore
      add(side(-60), 172 * me.k, me.z + 26, 360, [0.7, 0.34, 0.12].map(c => c * trip.near() * flick)); // prettier-ignore
    }
  };
}
// A red deer. It passes behind the log house and in front of the hut, and stops where both leave it in view
const hind = () =>
  passer({
    sheet: live('hind', 130, 122),
    paint: (s, still, stride) => deer(s, still, stride, { coat: '#8a6a52', near: '#6e523f', far: '#4a382d', rump: 6 }),
    z: -430,
    k: 0.92,
    tone: 0.5,
    hitW: 60,
    hitH: 96,
    speed: 62,
    stops: [0.46, 0.56]
  });

/* ---------- The sticker, a log house with the view inside its gable ---------- */
const WORD =
  'M193.9 833.2l.3-4.1 6.3-7.9 2.8-5.5 11.4-12.7 .8-2.3 5.4-7.4 2.9-1.9 .5-2.1 1.6-1.4 .4-2.1 2.5-1.8 2.4-4.6 2.7-1.8 2.9-6.6-.6-1.6-2.9-.9-15.1 1.3-10.4-.2-3.3 2.1-4.7 4.7-3.2 5.7-2.4 1.8-1.5-1.3-.2-2.6 2.2-5 3.4-11.4 1-.7 4.1 .1 4.2 2 9.2-.7 3.3 .7 2.5-1 16.4 1 1.5-.7 7.1-.1 4.3-1.7 3 .4 1.5 3-.7 2.3-5.1 5.5-6.1 9.5-6.6 7.7-.4 1.5-4.9 4.2-2.5 5.7-18.1 22.6-.5 1.9 1 .9 6.6 2 7.3-2 12.1 0 1-.5 1.5 .5 1.5-.9 1.5 .4 3.5-3 5-9.7 5.8-3.8 1.5 1.3 .6 3.5-6.4 15.2-3.2 2.1-6.4 .8-30.3 0-4.9 .6-4.7-.6-1.4 .6-7 0zM263.5 832l.8-1.7 4.2-1.4 5.3-3.3 3.6-5.6 1.4-4 1.8-2.6 4.1-15.8 3.8-10.6 1.4-8.2 4.4-8.1 .8-4 5.1-5.3 2.4-1.6 1.2 .1 2.7 4.9 3.8 16.3 1.8 2.2 2.3 5.2 2.4 8.4 0 2.2 1.6 4.3 2 2 4 14.3 5 6.9 3.2 1.8 5.6 1.3 .6 3.5-2.4 1.1-14.6-.9-.8-.7-9.4 1-4.9-.4 .1-2.9 5.9-1.6 1.3-1.7-1.7-13.3-2.8-5-2.2-1.6-5.6 1.2-4.5-1-6.4 .2-2.6 1.3-2.8 2.9-1.2 2.8-.9 8.2 2.5 4.1 6.9 3.3 .3 2.2-1.4 2-3.2 .7-4.5-1.2-3.8 0-4.6 .9-7.7 .3-2.6-.8zM290.1 796.9l.1 3.4 1.7 1.1 13.6-.3 2-1.3 .1-3-5.6-10.4-1.9-7.2-1.9-2.8-1.3 .5-2 4.2zM408.9 834.5l-3.9 .2-6.4-2.1-5.3-5.7-6.7-9.3-5.8-4.6-1.7-3-3.9-3.3-.7-1.6-5-4.8-4-.9-1.8 1-.6 1.7 1 8.1-.6 4.4 1.3 6.2-.5 4.4 1.5 1.9 4.6 .8 2.5 1.2 2.1 2-.3 2-1.1 1.1-1.8 .3-8.8-1.9-8 .8-6.7-0-1.8-.7 .7-1.8 3-1.2 2.7-2.4 1.1-2.1 .2-6.7 .8-1.6-.2-12.1-1.1-4.2 0-5.4 .8-2.5-.5-2.6 .5-7.8-.8-7.3-1.4-3.5-1.7-1.7-2.5-.2-3.9-1.7-.8-1.2 .2-1.9 11.8-.1 3.7 .7 6.9-1.2 4.6 1.1-.2 2.4-5 2.7-1.5 4.6-.1 3.9-1.1 2.4 1.1 1.2-.7 10.2 1 .6 2.7-2.4 6.9-4.1 2.7-5.2 3.1-1.6 5-6.6 .7-1.9-1.8-2.8-3.1-.2-1.5-1.5 .1-1.4 1.5-1.8 6.9 .4 12.5-1 4.9 1.5-.1 1.7-12.3 5.7-11.6 13.1-3 1.5-3.4 3.9 .2 3.2 6.2 4.5 9.9 11.1 2.5 .9 2.4 3.8 1.5 .6 13.9 13.6 4.9 1.7 .6 2.4-1.4 2.2-3.1 .7zM422.6 808l.7-2.7-1.4-6.8 2-16.4 2.5-2.6 .9-2.4 4.5-3.8 3-4.3 9.9-6.3 7.4-3.1 3.4 .3 4.2-1.1 7.8-.3 11.1 2.7 4.8 4.7 6 3.5 3.2 2.9 .5 2.2 2.8 3.2 3.3 7 .3 4.3 1.4 4.2-.1 10.7-6.1 13.4-2.5 1.6-1.8 3.4-1.9 1.1-4.9 5.7-7.8 3.1-1.2 1.2-4.1 .4-4.1 1.8-2.8 .1-7.1-1.3-8.6-.6-1.8-.5-.8-1.1-4.6-1-3.6-3.9-4.1-1.7-1.4-1.3-5.4-10.2-3.2-3.4zM433.5 796.5l2.7 6.5 .3 5.1 2.6 2.8 .4 4.1 1.8 1.6 1.8 3.7 7.5 6.1 6.9 3 4.7 .5 10-1.8 6-3.7 3.2-3 3.8-7 1.9-5.3 1.3-13.1-3.8-8.6 .2-2.5-1.7-2.9-1.3-4.8-4.4-5.6-4.3-3.7-3.1-1.5-3.8-.2-1.3-1.7-3.9-1.2-5.5-.2-6.4 1.6-4.7 3.7-.5 1.1-2 .8-4 4.2-1.9 3.5-1.2 4.1-.8 6.7 .3 5.4zM510.9 830.8l1.7-2.3 4.7-.2 2.6-.9 3.8-4.1-.2-8.4 1.1-5.5-1.1-6.8 .8-2.5-.5-3.8 .5-6.9-.8-1.4-.6-6.3 .7-2.7-1.3-6.1-1.9-4.3-8-2.3-1.2-1.3-.2-1.7 4.9-1.1 4.3 .5 8.3-.8 1.7 .6 5.2-.9 6.7 0 12.2 1.6 7.3 4.1 2.3 2.6 1.8 6.8 .4 6.1-.9 5-1.7 2.2-1.2 3.2-5.5 5.4-4.8 2.5-6.7 1.2-3.7-1-1.5-1.8 1.1-1 6-1.2 4.3-3.2 3.1-4 1.4-3.3 .6-4.3-1.8-8.5-7.6-7.1-4.6-1.1-4.1 0-3.8 1.4-1.1 1.3 .3 12.5-.9 2.7 1.2 6 0 11.3-.7 3.6 1.8 18 .8 1.6 4 2.6 3 1.4 3.4 .3 2.1 1.7-.4 1.9-1.8 1.2-3 .6-6.5-.6-2.3 .4-4.9-1.1-10.9 1.4-5.7-.8-1.8-1.1zM568.9 832l.8-1.7 4.2-1.4 5.3-3.3 3.6-5.6 1.4-4 1.8-2.6 4.1-15.8 3.8-10.6 1.4-8.2 4.4-8.1 .8-4 5.1-5.3 2.4-1.6 1.2 .1 2.7 4.9 3.8 16.3 1.9 2.2 2.2 5.2 2.4 8.4 0 2.2 1.6 4.3 2 2 4 14.3 5 6.9 3.2 1.8 5.6 1.3 .6 3.5-2.4 1.1-14.6-.9-.8-.7-9.4 1-4.9-.4 .1-2.9 5.9-1.6 1.3-1.7-1.7-13.3-2.8-5-2.2-1.6-5.6 1.2-4.5-1-6.4 .2-2.6 1.3-2.8 2.9-1.2 2.8-.9 8.2 2.5 4.1 6.9 3.3 .3 2.2-1.4 2-3.2 .7-4.5-1.2-3.8 0-4.6 .9-7.7 .3-2.6-.8zM595.5 796.9l.1 3.4 1.7 1.1 13.6-.3 2-1.3 .1-3-5.6-10.4-1.9-7.2-1.9-2.8-1.3 .5-2 4.2zM655.5 828.7l1.5-.8 1.9-3-.3-1.4 1.6-1.9 1.4-12.4 .8-2.2-.2-7.9 1-4.7 .9-16.4-2.1-6.5-2.1-.9-3.2-3-4.2-.8-2.7-1.9-3-.2-1.6-2.2 .5-1.3 2-1 3.7-.3 11.4 1.6 4.6-1.1 2.6 1.2 7.2 9.1 4 2.8 1.8 3.3 4.3 4 1.8 3.7 4.3 3.6 1.4 3.1 5.7 5.1 3.6 5.5 5.1 4.9 1.6 2.6 2.4 1.9 2.8 .7 .9-6.3-.7-13 1.6-6.5-.6-2 0-10.2 .8-1.7-.1-2-2.6-4-7.6-2.7-4.7-4.3 4-1 12.6 1.4 10.3-.8 2.3 .9 .5 1.5-.6 1.9-7.7 2.7-.6 1.7-2.7 3.1 1.3 3.9-.8 10.5-.8 2.5-.1 9.2-1 3.2-1.3 13.6 .3 7.7 1.6 8.1-.4 4.6-2.4 .1-3.7-3-7.9-8.9-3.4-5.1-8-8.8-2.1-1.4-4.6-5.8-6.1-5.3-4.6-7.6-4.1-4.9-3.6-3-1.1-2-1.1-.4-1.6 1.1-.3 4.4 .5 1.9-.4 2.6 1.2 5.6-.2 6.6-.8 4 .6 7.2-.9 2.8 .5 5.3 1.5 3.5 2 2.7 4.9 2.6 6 1.2 1.3 4.1-1.8 1.8-1.9 .6-7.4-1.5-18.5 .2-2.6-1.1 .3-2.1 2.2-1.7zM740.6 830.9l.7-1.6 2.2-1.1 8.6-.9 3.4-3.3 .3-5.4 .7-1.2-1.2-11 1.9-7.7-1-1 0-18.8-.6-6.4-3.9-3.7-4.1-.1-5-1.6-1-1.5 .3-2.5 1.8-.7 3.8 .1 17.6 2.1 5.3-1.5 7.1 .5 4.9-.8 2.1 .8 10.2 .5 4.1 1 1.9 15.4-2.2-.8-6.1-9.7-3.7-1-1.8-1.5-16-.4-2.7 2.3-.9 3.9-.1 10.7-.6 2.5 .1 5.5 1.4 3.7 1.5 1.7 8.6 .3 6.1-.8 4.3-2.9 2.6-7.3 1.8-.9 .8 .8-0 5.2-1.2 3.1 1.2 14.7-.6 2.7-2.5 .5-.8-.7-1.9-7.2-1.1-1.1-8.6-2.5-8.9-.6-1.9 2-.9 3.2 .6 16.6 2.2 3.8 4.6 2.8 5.9 .9 12.2-.4 4.2-1.6 2.4-2 5.8-6.6 1.6-3.3 1.5-.5 .7 1.4-3.8 14.8-2.4 1.5-6.7 .7-2.5-.6-13 .6-15.4-.6-12.2 .4-5.7 1.3-4.2-1.2-1.4-1.4z';
const sticker = () => {
  const horse = x => `<path transform="translate(${x} 680) scale(1.45)" d="M0 -46q-10 4 -9 26l5 0q0 -14 8 -18l3 38h8l1 -30h26l5 30h8l1 -40q8 -8 13 -20l14 8q6 -2 4 -8l-13 -15l-2 -8l-5 5q-15 5 -21 23q-24 -4 -46 9z" fill="#24160f"/>`, // prettier-ignore
    flame = (x, y) => `<path d="M${x} ${y + 34}V${y}" stroke="#a87b4d" stroke-width="5"/><circle cx="${x}" cy="${y - 12}" r="30" fill="#ffab4a" opacity=".28"/><path d="M${x - 8} ${y + 2}q-6 -14 8 -34q14 20 8 34z" fill="#ffb14e"/><path d="M${x - 4} ${y + 2}q-2 -8 4 -18q6 10 4 18z" fill="#fff0c4"/>`, // prettier-ignore
    rider = (x, coat, hat) => `<path d="M${x - 15} 640q-1 -34 15 -36q16 2 15 36z" fill="${coat}"/><circle cx="${x}" cy="594" r="12" fill="#e3ab86"/><path d="M${x - 13} 592q0 -20 13 -20t13 20q-13 -6 -26 0z" fill="${hat}"/>`; // prettier-ignore
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><path d="M500 150L800 520V700H200V520Z"/></clipPath><linearGradient id="sts" x2="0" y2="1"><stop offset="0" stop-color="#0d1740"/><stop offset="1" stop-color="#4a5c9c"/></linearGradient></defs>
<path d="M500 52L944 566L850 610V884H150V610L56 566Z" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/>
<path d="M500 140L850 560V884H150V560Z" fill="#b98148"/>
<path d="M150 736H850M150 862H850" stroke="#6e4524" stroke-width="7"/>
<g clip-path="url(#stk)"><path d="M190 140H810V704H190Z" fill="url(#sts)"/>
${[[470, 236], [540, 262], [424, 304], [596, 330], [350, 392], [648, 402], [500, 318], [706, 456]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + (i % 3)}" fill="#fff6dc"/>`).join('')}
<path d="M190 540L250 502L300 508L352 470L400 478L446 452L474 462L506 400L532 372L566 376L604 424L640 462L690 456L740 494L820 516V600H190Z" fill="#dfe7f8"/>
<path d="M532 372L566 376L604 424L640 462L690 456L740 494L820 516V600H600L560 500L584 440ZM446 452L474 462L470 520L440 490ZM352 470L400 478L392 530L360 506Z" fill="#8c9bc8"/>
<path d="M190 556${[...Array(32).keys()].map(i => `l10 ${i % 2 ? 20 : -22}l10 ${i % 2 ? -14 : 14}`).join('')}V640H190Z" fill="#1c2852"/>
${[[236, 586], [268, 592], [304, 584], [340, 594], [612, 590], [652, 584], [690, 594], [726, 586], [760, 592]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#ffc066"/>`).join('')}
<path d="M190 626Q340 604 500 614T810 612V704H190Z" fill="#f4f6fc"/><path d="M190 684Q480 662 810 680V704H190Z" fill="#cdd8ef"/>
${flame(262, 552)}${flame(386, 556)}${rider(290, '#a83a30', '#e9dfc8')}${rider(350, '#35528a', '#d9a13c')}
<path d="M236 616q10 2 14 20h146q14 0 18 -12l8 3q-3 40 -24 42H262q-20 -8 -26 -53z" fill="#d79a52"/><path d="M240 686H410Q432 684 430 664" fill="none" stroke="#6e4524" stroke-width="7" stroke-linecap="round"/><path d="M280 668V686M372 668V686" stroke="#6e4524" stroke-width="6"/><path d="M408 636L520 640" stroke="#6e4524" stroke-width="5"/>
${horse(552)}${horse(520)}</g>
<path d="M200 700V520L500 150L800 520V700Z" fill="none" stroke="#6e4524" stroke-width="12"/>
<path d="${WORD}" fill="#2c180e"/>
<path d="M500 60L930 566L858 600L500 176L142 600L70 566Z" fill="#6e4524"/>
<path d="M500 34Q524 36 540 62L946 540Q966 572 930 582Q900 590 884 562Q860 570 846 530Q820 540 802 494Q770 500 752 440Q722 446 706 388Q672 392 660 334Q626 336 612 276Q580 280 566 224Q530 224 500 150Q470 224 434 224Q420 280 388 276Q374 336 340 334Q328 392 294 388Q278 446 248 440Q230 500 198 494Q180 540 154 530Q140 570 116 562Q100 590 70 582Q34 572 54 540L460 62Q476 36 500 34Z" fill="#fbfcff"/>
<path d="M500 60L540 92Q700 280 900 530M500 60L460 92Q300 280 100 530" fill="none" stroke="#c9d6ee" stroke-width="9" stroke-linecap="round" opacity=".7"/></svg>`; // prettier-ignore
};

/* ---------- The place ---------- */
export default {
  id: 'zakopane',
  name: 'Zakopane, Poland',
  picture: 'A log house under deep snow on a ridge, the lights of a town far below, and the mountain Giewont behind.',
  about: {
    text: 'This is the long ridge north of Zakopane, looking south over the town. The mountain in the middle is Giewont, in the Tatras. About the park that keeps it:',
    links: [['Tatra National Park', 'https://tpn.gov.pl/']]
  },
  sticker,
  stickerSays:
    'A sticker like a log house that says Zakopane: a horse-drawn sleigh with two torches, and mountains behind it.',
  notices,
  board: { frame: '#8a6440', wood: '#6b4c32', pin: '#c32a22' },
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
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    relight(
      dt,
      lights.map(l => [l, 2.4])
    );
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.028, 0.036, 0.074];
    m.moon = [0.085, 0.1, 0.155];
    m.fog = [0.024, 0.031, 0.062];
    m.s0 = [0.003, 0.006, 0.024];
    m.s1 = [0.034, 0.046, 0.1];
  },
  sky: () => 'star',
  events: {
    walk: {
      odds: 4,
      start: from => visit(houses, LOOKS, from, byHeadTorch)
    },
    sleigh: { odds: 5, start: sleigh },
    sledge: { odds: 2.4, start: () => sledge(LOOKS[2], LOOKS[1], -40) },
    deer: { odds: 2, start: hind },
    fox: { odds: 1.6, start: () => fox(-370, [0.46, 0.56]) },
    shed: { odds: 1.8, start: () => (Math.random() < 0.5 ? slideOff(houses) : sift(things)) },
    star: { odds: 1.4, start: at => shootingStar({ low: 80, left: 0.62, ...at }) }
  }
};
