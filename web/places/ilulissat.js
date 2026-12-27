// A meadow above Disko Bay in Ilulissat, looking out at the icebergs. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, clamp, groundY, rnd, scaleAt } from '../engine/stage.js';
import { Lamp, standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { puff } from '../engine/snowfield.js';
import { ring } from '../engine/water.js';
import { world } from '../engine/world.js';
import { api } from '../engine/engine.js';
import { afloat, ruffle } from '../kit/afloat.js';
import { Flame, putOut, relight } from '../kit/flame.js';
import { fox } from '../kit/fox.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { House, boarded, slideOff } from '../kit/house.js';
import { lands } from '../kit/owl.js';
import { Actor, live, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, shade, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice, lip } from '../kit/snow.js';
import { cap } from '../kit/solid.js';
import { snowman } from '../kit/snowman.js';
import notices from './ilulissat-notices.js';

let far, feet, yellow, blue, sign, signLamp, globe, sled, upper, shed;
let houses = [],
  things = [],
  lamps = [];
const parts = {};
const water = { y: 424, to: 573, z: -612 };

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [760, 1150],
    [830, 560],
    [800, 60],
    [840, -270]
  ],
  [
    [820, 60],
    [640, -150],
    [540, -330]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.7 + drifts(houses, x, z) * 0.7 + mounds(feet, x, z) * 0.8;

/* ---------- Far away ---------- */
// An iceberg, from the points of its top edge. Faces that lean left take the last light of the sky, and the others are blue.
// No iceberg here ever breaks or rolls
function berg(s, top, base, R) {
  const all = poly([top[0][0], base], ...top, [top.at(-1)[0], base]),
    mid = (a, b, t) => a + (b - a) * t;
  s.fill(all, '#a3b8da', -1000, 0, 0.3);
  s.within(all, () => {
    for (let i = 1; i < top.length; i++) {
      const [[ax, ay], [bx, by]] = [top[i - 1], top[i]],
        lean = clamp((ay - by) / Math.max(6, bx - ax), -1, 1), // up to the right, so it faces left
        color = lean > 0.25 ? '226,237,254' : lean < -0.25 ? '112,138,186' : '190,208,236',
        ya = mid(ay, base, R(0.45, 0.75)),
        yb = mid(by, base, R(0.45, 0.75)),
        slip = R(-12, 12);
      s.wash(poly([ax, ay], [bx, by], [bx + slip, yb], [ax + slip, ya]), `rgba(${color},.85)`);
      s.wash(poly([ax + slip, ya], [bx + slip, yb], [bx + 6, base], [ax - 6, base]), `rgba(${lean > 0 ? '158,182,222' : '94,120,172'},.7)`); // prettier-ignore
      if (Math.abs(lean) < 0.25) s.ink(poly([ax, ay + 1], [bx, by + 1]), 4, 'rgba(232,240,255,.7)'); // fresh snow lies only on what is flat
    }
    const [x0, x1] = [top[0][0], top.at(-1)[0]];
    for (let i = 0; i < (x1 - x0) / 7; i++) {
      const x = R(x0, x1),
        y = R(base - 150, base);
      s.wash(poly([x, y], [x + R(5, 26), y - R(4, 18)], [x + R(8, 30), y + R(2, 12)]), R() < 0.5 ? 'rgba(214,228,250,.16)' : 'rgba(44,66,116,.18)'); // prettier-ignore
    }
    for (let i = 0; i < (x1 - x0) / 130; i++) {
      let x = R(x0, x1),
        y = R(base - 170, base - 40);
      const crack = [[x, y]];
      while (y < base) crack.push([(x += R(-9, 9)), (y += R(8, 22))]);
      s.ink(poly(...crack), R(0.8, 1.8), 'rgba(70,120,190,.4)'); // old meltwater, frozen blue
    }
    s.wash(box(x0, base - 7, x1 - x0, 8), 'rgba(30,50,96,.5)'); // where the waves have worn it
  });
}
function bay() {
  const R = dice(17),
    s = (far = new Sheet(2080, 430, { ss: 1.1 })),
    base = 427;
  // the sun has not risen since November. A little of its light is left, low in the southwest
  const glow = s.a.createRadialGradient(300, 440, 10, 300, 440, 620);
  glow.addColorStop(0, 'rgba(104,142,206,.5)');
  glow.addColorStop(0.5, 'rgba(70,100,170,.2)');
  glow.addColorStop(1, 'rgba(60,90,160,0)');
  s.wash(box(0, 0, 1000, 430), glow);
  // the small ones along the horizon
  for (let x = 30; x < 2060; x += R(34, 120)) {
    const w = R(16, 62),
      h = R(4, 17);
    berg(s, [[x, base - h * 0.4], [x + w * R(0.2, 0.4), base - h], [x + w * R(0.5, 0.8), base - h * R(0.6, 1)], [x + w, base - h * 0.3]], base, R); // prettier-ignore
  }
  berg(s, [[40, 412], [70, 372], [118, 356], [150, 362], [196, 330], [226, 338], [262, 384], [300, 404], [318, 418]], base, R); // prettier-ignore
  berg(s, [[610, 414], [640, 388], [700, 380], [752, 383], [800, 377], [842, 396], [866, 416]], base, R); // prettier-ignore
  berg(s, [[1560, 416], [1590, 380], [1640, 372], [1690, 376], [1712, 340], [1744, 322], [1766, 352], [1800, 372], [1880, 380], [1912, 414]], base, R); // prettier-ignore
  // and the great one, taller than any house
  berg(s, [[1010, 410], [1030, 372], [1052, 352], [1074, 300], [1098, 262], [1116, 218], [1134, 200], [1150, 214], [1164, 262], [1188, 284], [1214, 268], [1238, 282], [1254, 322], [1300, 330], [1352, 326], [1380, 352], [1412, 372], [1430, 410]], base, R); // prettier-ignore
}

/* ---------- Paper stars ---------- */
// Where the points of a seven-pointed star are, and the notches between them
const corner = (i, x, y, r) => {
  const a = (i / 14) * Math.PI * 2 - Math.PI / 2,
    q = i % 2 ? r * 0.36 : r;
  return [x + q * Math.cos(a), y + q * Math.sin(a)];
};
// Seven long points of folded paper, yellow at the heart and orange at the tips
function star(s, x, y, r) {
  const at = i => corner(i, x, y, r);
  for (let i = 0; i < 14; i++) s.fill(poly([x, y], at(i), at(i + 1)), i % 2 ? '#8a3a10' : '#b85a18', 3, 0, 0, i % 2 ? '#7c1e00' : '#ad3500'); // prettier-ignore
  s.fill(oval(x, y, r * 0.2), '#d9962a', 4, 0, 0, '#c87a14');
}
// A window with a star in it, for the houses too far away to walk to
function starWindow(s, x, y, w, h, z, lit) {
  s.fill(box(x - 2.5, y - 2.5, w + 5, h + 5), '#dfe3e6', z);
  s.fill(box(x, y, w, h), '#241c1c', z + 1, 0, 0, lit ? '#5a2c10' : 0);
  s.ink(path(`M${x + w / 2} ${y}v${h}`), 1.4, '#dfe3e6');
  if (lit) star(s, x + w / 2, y + h * 0.48, Math.min(w, h) * 0.52);
}
// A house on the rock, seen from the meadow: boards, a steep dark roof with a little snow, and a star in each window
function smallHouse(s, x, y, w, h, color, windows, R) {
  s.fill(box(x - 1, y - 7, w + 2, 12), '#7d8088', 1, 0, 0.1); // concrete
  s.fill(box(x, y - h, w, h - 6), color, 2, 0, 0.05);
  for (let u = 4; u < w; u += 5) s.ink(path(`M${x + u} ${y - h}v${h - 7}`), 0.7, 'rgba(10,14,30,.3)');
  const [l, r, top, eave] = [x + 7, x + w - 7, y - h - w * 0.27, y - h + 3];
  s.fill(poly([x - 6, eave], [l, top], [r, top], [x + w + 6, eave]), '#2c2f38', 5, 0, 0.5);
  for (let i = 0; i < 7; i++) {
    // the wind leaves snow in streaks, and mostly low down
    const u = R(x - 2, x + w - 26),
      v = R(0.35, 0.95),
      yy = top + (eave - top) * v;
    s.fill(
      poly([u, yy], [u + R(18, 40), yy - R(0, 3)], [u + R(16, 38), yy + R(2, 5)], [u - 2, yy + 3]),
      SNOW,
      6,
      0,
      0.6
    );
  }
  s.line(path(`M${x - 6} ${eave}H${x + w + 6}`), 2.4, '#e4e8ec', 7, 0, 0.3);
  for (const [u, v, ww, hh, lit] of windows) starWindow(s, x + u, y - v, ww, hh, 4, lit);
}

/* ---------- The near shore ---------- */
// Fades the foot of a sheet, between these two heights, so that it runs out into the snow of the meadow
function meltAway(s, from, to) {
  const fade = s.a.createLinearGradient(0, from, 0, to);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(1, 'rgba(0,0,0,1)');
  s.a.save();
  s.a.globalCompositeOperation = 'destination-out';
  s.a.fillStyle = fade;
  s.a.fillRect(0, from, s.w, s.h - from);
  s.a.restore();
}
function dome() {
  const R = dice(23),
    s = (parts.dome = new Sheet(640, 320, { ss: 1.5 })),
    line = [[0, 96], [70, 84], [150, 92], [230, 80], [300, 88], [352, 112], [396, 150], [430, 176], [470, 214], [520, 246], [576, 282], [636, 312]], // prettier-ignore
    top = x => {
      const i = Math.max(
          1,
          line.findIndex(p => p[0] >= x)
        ),
        [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
      return ay + ((by - ay) * (x - ax)) / (bx - ax);
    },
    rock = poly([0, 320], ...line, [636, 320]);
  s.fill(rock, '#b9c7e2', 0, 0.1, 0.6);
  s.within(rock, () => {
    for (let i = 0; i < 90; i++) {
      // hollows and swells in the snow
      const x = R(-10, 640),
        y = top(clamp(x, 0, 636)) + R(4, 230),
        w = R(26, 90);
      s.wash(oval(x, y, w, R(5, 15), R(0, 0.5)), i % 3 ? 'rgba(238,244,255,.3)' : 'rgba(84,104,160,.2)');
    }
    // bare stone breaks through where it is steep. Each piece is rounded, and has snow along its top
    for (let i = 0; i < 46; i++) {
      const x = R(-10, 620),
        y = top(clamp(x, 0, 636)) + 10 + R() ** 1.2 * 210,
        w = R(14, 58),
        h = R(8, 26),
        lean = 0.12 + 0.4 * clamp(x / 500, 0, 1),
        p = (a, b) => `${(x + a * w).toFixed(1)} ${(y + b * h + a * w * lean).toFixed(1)}`;
      s.fill(path(`M${p(-1, 0.3)}Q${p(-0.8, -0.7)} ${p(-0.2, -0.6)}Q${p(0.5, -0.9)} ${p(0.95, -0.1)}Q${p(1.05, 0.7)} ${p(0.4, 0.8)}Q${p(-0.4, 1.1)} ${p(-1, 0.3)}Z`), ['#39425a', '#464f68', '#303950'][R(3) | 0], 2, 0.15, 0.1); // prettier-ignore
      for (let q = 0; q < 3; q++) s.ink(path(`M${p(R(-0.7, 0), R(-0.3, 0.3))}L${p(R(0.1, 0.8), R(-0.1, 0.6))}`), R(1, 2.5), 'rgba(14,20,40,.45)'); // prettier-ignore
      s.line(path(`M${p(-0.95, 0.1)}Q${p(-0.8, -0.8)} ${p(-0.2, -0.7)}Q${p(0.5, -1)} ${p(0.95, -0.2)}`), R(3, 7), '#dfe8fa', 3, 0, 0.8); // prettier-ignore
    }
  });
  s.ink(path('M' + line.map(p => p.join(' ')).join('L')), 4, 'rgba(238,244,255,.7)');
  meltAway(s, 236, 312);
  // a long wooden stair climbs to the houses
  const [x0, y0, x1, y1] = [556, 306, 318, 104];
  for (const d of [0, 15]) s.line(path(`M${x0 + d} ${y0}L${x1 + d} ${y1}`), 4, '#8b7866', 8, 0, 0.3);
  for (let t = 0; t < 1; t += 0.034) {
    const [x, y] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    s.line(path(`M${x - 1} ${y}h18`), 2.6, SNOW, 9, 0, 0.8);
    if (Math.round(t / 0.034) % 4 === 0) s.line(path(`M${x + 17} ${y}v-19`), 2.4, '#9a8672', 10, 0, 0.1);
  }
  s.line(path(`M${x0 + 17} ${y0 - 19}L${x1 + 17} ${y1 - 19}`), 2.6, '#a8937e', 11, 0, 0.5);

  const u = (parts.upper = new Sheet(330, 150, { ss: 2 }));
  u.fill(box(20, 134, 124, 9), '#7d8088', 0, 0, 0.1); // the rock dips under this one
  smallHouse(u, 14, 132, 128, 52, '#d4d8dc', [[14, 42, 19, 21, 1], [50, 42, 19, 21, 1], [96, 42, 19, 21, 1]], R); // prettier-ignore
  u.fill(box(8, 118, 60, 4), '#8b7866', 9, 0, 0.6); // its balcony
  for (let x = 10; x < 68; x += 7) u.ink(path(`M${x} 119v-14`), 1.8, '#e4e8ec');
  u.line(path('M8 104H68'), 2.4, '#e4e8ec', 9, 0, 0.5);
  smallHouse(
    u,
    190,
    138,
    104,
    46,
    '#3f6f5c',
    [
      [14, 38, 18, 20, 1],
      [68, 38, 18, 20, 1]
    ],
    R
  );
}
function buildParts() {
  const R = dice(41);
  parts.shade = shade('#4b5560');
  dome();
  {
    // stones along the shore, dark and rounded, with snow between and on their backs
    const s = (parts.stones = new Sheet(1960, 90, { ss: 1.4 })),
      edge = x => 42 + 8 * Math.sin(x / 150 + 1) + 5 * Math.sin(x / 53);
    let d = 'M0 78V42';
    for (let x = 0; x <= 1960; x += 20) d += `L${x} ${edge(x)}`;
    s.fill(path(d + 'V78Z'), '#aebcd8', 0, 0, 0.8);
    for (let x = 0; x < 1960; x += R(9, 38)) {
      if (Math.sin(x / 83) + Math.sin(x / 31 + 2) < -0.2) continue;
      const w = R(9, 34),
        y = edge(x) + R(-2, 9);
      s.fill(path(`M${x - w} ${y + 9}Q${x - w * 0.8} ${y - w * 0.42} ${x} ${y - w * 0.46}Q${x + w * 0.9} ${y - w * 0.4} ${x + w} ${y + 9}Z`), ['#3a4152', '#2f3544', '#454c5e'][R(3) | 0], 3 + (y - 30) / 4, 0, 0.3); // prettier-ignore
      if (R() < 0.8) s.fill(path(`M${x - w * 0.75} ${y - w * 0.16}Q${x} ${y - w * 0.74} ${x + w * 0.75} ${y - w * 0.14}Q${x} ${y - w * 0.24} ${x - w * 0.75} ${y - w * 0.16}Z`), SNOW, 4 + (y - 30) / 4, 0, 0.8); // prettier-ignore
    }
    let bank = 'M0 78V54';
    for (let x = 0, y = 54; x < 1960;) {
      const w = R(20, 74),
        next = clamp(edge(x + w) + R(4, 15), 47, 64);
      bank += `Q${x + w / 2} ${Math.min(y, next) - R(0, 6)} ${(x += w)} ${(y = next)}`;
    }
    s.fill(path(bank + 'V78Z'), '#f4f7ff', 26, 0, 0.9);
    meltAway(s, 56, 74);
  }
  {
    // a low red building near the shore, plain and far enough off to be nobody's in particular
    const s = (parts.shed = new Sheet(260, 130, { ss: 2 }));
    smallHouse(s, 20, 118, 210, 50, '#8d2f28', [[22, 41, 20, 22, 1], [62, 41, 20, 22, 1], [150, 41, 20, 22, 0]], R); // prettier-ignore
    s.fill(box(112, 76, 22, 38), '#cfd4d8', 3);
    let drift = 'M0 130V124';
    for (let x = 0, y = 124; x < 260;) {
      const w = R(18, 44),
        next = x + w > 250 ? 125 : R(111, 118);
      drift += `Q${x + w / 2} ${Math.min(y, next) - R(0, 3)} ${(x += w)} ${(y = next)}`;
    }
    s.fill(path(drift + 'V130Z'), '#f4f7ff', 12, 0, 0.9); // snow against its foot
    meltAway(s, 118, 129);
  }
  {
    // floating pieces of ice, close enough to see over the shore
    const s = (parts.floes = new Sheet(300, 60, { ss: 2 }));
    berg(
      s,
      [
        [16, 50],
        [30, 34],
        [52, 26],
        [70, 30],
        [92, 40],
        [108, 50]
      ],
      60,
      R
    );
    berg(
      s,
      [
        [190, 52],
        [206, 44],
        [236, 41],
        [262, 46],
        [280, 53]
      ],
      60,
      R
    );
  }
  {
    // a red letter box by a door, with no mark on it
    const s = (parts.post = new Sheet(54, 60, { ss: 3, snow: 1 }));
    s.fill(box(10, 16, 34, 38, 2), '#b3261f', 2, 0, 0.1);
    s.fill(poly([7, 17], [12, 9], [42, 9], [47, 17]), '#8f1d18', 4, 0, 0.6);
    s.fill(box(15, 24, 24, 4, 1), '#3a0d0b', 5);
    s.ink(box(16, 33, 22, 15, 1), 1.2, 'rgba(60,6,6,.6)');
    cap(s, 11, 9, 32, 5, 5, 2, R);
  }
  {
    // a dog sled, put away for the night: a low platform on two long runners, and two tall uprights behind with cord between
    const s = (parts.sled = new Sheet(300, 170, { ss: 2, snow: 1 })),
      runner = (dx, dy, color, z) => {
        s.line(path(`M${30 + dx} ${152 + dy}H${226 + dx}Q${262 + dx} ${150 + dy} ${280 + dx} ${116 + dy}`), 9, color, z, 0, 0.3); // prettier-ignore
        for (const x of [54, 104, 154, 204]) s.line(path(`M${x + dx} ${150 + dy}V${128 + dy}`), 6, color, z, 0, 0.1);
        s.line(path(`M${40 + dx} ${148 + dy}Q${24 + dx} ${84 + dy} ${46 + dx} ${20 + dy}Q${50 + dx} ${10 + dy} ${62 + dx} ${12 + dy}`), 7, color, z, 0, 0.2); // prettier-ignore
      };
    runner(14, -12, '#5d6f86', -6);
    for (let x = 34; x < 236; x += 15) s.fill(poly([x, 131], [x + 12, 131], [x + 24, 119], [x + 12, 119]), '#a78c69', 1, 0, 0.8); // prettier-ignore
    runner(0, 0, '#7f98b8', 6);
    for (const y of [34, 58, 82, 106])
      s.line(path(`M${34 - (y - 60) * 0.02} ${y}L${50} ${y - 14}`), 3.4, '#a78c69', 4, 0, 0.3);
    for (const [a, b] of [[36, 60], [60, 84], [84, 106]]) s.ink(path(`M34 ${a}L50 ${b - 14}M50 ${a - 14}L34 ${b}`), 1.8, '#d8cdb8'); // prettier-ignore
    lip(s, [{ line: [[36, 129], [90, 124], [150, 124], [232, 126]], z: 8, side: 0, sag: 0.3 }], 12, R); // prettier-ignore
  }
  {
    // a round white lamp on a post
    const s = (parts.globe = new Sheet(60, 220, { ss: 2 }));
    s.fill(box(27, 38, 6, 180), '#565d6b', 0, 0, 0.1);
    s.fill(oval(30, 26, 16), '#8b8f98', 4, 0, 0.3, '#ffe9c8');
    s.fill(path('M15 21Q18 7 30 7T45 21Q30 14 15 21Z'), SNOW, 8, 0, 0.8);
  }
  {
    const s = (parts.star = new Sheet(60, 68, { ss: 3 }));
    s.ink(path('M30 0V14'), 1.2, '#22242c');
    star(s, 30, 39, 26);
  }
  {
    // the two posts the notice board is nailed to
    const s = (parts.legs = new Sheet(120, 170, { ss: 1.6 }));
    for (const x of [14, 98]) s.fill(box(x, 6, 9, 164), '#6d5d50', 0, 0, 0.1);
  }
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#8b7866', back: '#5a4a3e', snow: 9 }, [
    [27, 38, 24, 26, 0.04, '#e9e2cf', 3], [57, 38, 20, 28, -0.03, '#f0c98a', 3], [84, 37, 26, 20, 0.05, '#e6d9a8', 2], [116, 39, 20, 26, -0.04, '#d9e2ea', 3],
    [28, 72, 22, 28, -0.05, '#eae6da', 4], [57, 73, 26, 22, 0.04, '#e9e2cf', 2], [90, 66, 20, 30, 0.02, '#e6d9a8', 4], [117, 73, 19, 24, -0.03, '#eae6da', 2]
  ]);
  parts.sign = mapBoard({ post: '#5f6670', wood: '#8b7866', snow: 9 });
  Object.assign(parts, snowman());
}

/* ---------- The houses ---------- */
// The wind strips the roofs, so the dark felt shows between streaks of snow
function windblown(house, R) {
  const c = house.sheet.over.a;
  c.save();
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 150; i++) {
    // thin and long, across the slope, and most of them near the ridge, where it blows hardest
    const [x, y] = house.pt(
        R(-30, house.w + house.side),
        house.hh + house.gable + 20 - R() ** 1.5 * (house.gable + 10)
      ),
      l = R(8, 38),
      down = R(-1, 3);
    c.globalAlpha = R(0.35, 0.95);
    c.fill(path(`M${x} ${y}Q${x + l / 2} ${y - R(1, 3)} ${x + l} ${y + down}Q${x + l / 2} ${y + R(1, 3)} ${x} ${y}Z`));
  }
  c.restore();
}
// The rooms are lit low, so that the paper stars lead
const DIM = ['#2e1408', '#40200c', '#523012'];
const steps = (s, P, z, u) => {
  for (let i = 0; i < 3; i++)
    s.fill(box(...P(u - 9 - i * 4, 11 - i * 7), 64 + i * 8, 8), '#dfe3e6', z + 12 + i * 5, 0, 0.7);
};
function buildHouses() {
  const R = dice(8),
    wood = { walls: boarded, sag: 0.25, banked: 0.6, side: 128 };
  yellow = new House({
    ...wood,
    x: 742,
    z: -330,
    w: 236,
    hh: 128,
    gable: 112,
    door: 164,
    win: [
      [42, 44, 58, 54],
      [92, 146, 46, 44]
    ],
    glass: DIM,
    snow: 9,
    col: {
      front: '#e0bc3c',
      side: '#9c7f30',
      trim: '#e6e9ec',
      door: '#e2e5e8',
      roof: '#2f323a',
      gap: 'rgba(60,36,6,.42)'
    },
    adorn(s, P, z) {
      s.fill(box(...P(-2, 12), 240, 24), '#80848c', z + 5, 0, 0.1); // a concrete foot
      steps(s, P, z, 164);
      // a small roof over the door, on two posts
      for (const u of [150, 220]) s.fill(box(...P(u, 112), 6, 104), '#e6e9ec', z + 14, 0, 0.1);
      s.fill(
        poly(P(140, 112), P(188, 142), P(236, 112), P(230, 106), P(188, 132), P(146, 106)),
        '#e6e9ec',
        z + 18,
        0,
        0.3
      );
      s.fill(poly(P(138, 114), P(188, 146), P(238, 114), P(236, 119), P(188, 152), P(140, 119)), SNOW, z + 20, 0, 0.8);
    }
  });
  blue = new House({
    ...wood,
    x: 176,
    z: -440,
    w: 216,
    hh: 118,
    gable: 96,
    door: 138,
    win: [
      [38, 42, 54, 50],
      [84, 128, 42, 38]
    ],
    glass: DIM,
    snow: 8,
    col: {
      front: '#1f66b8',
      side: '#184c88',
      trim: '#e6e9ec',
      door: '#cfd6dc',
      roof: '#2f323a',
      gap: 'rgba(8,20,44,.45)'
    },
    adorn(s, P, z) {
      s.fill(box(...P(-2, 26), 220, 38), '#9aa6b2', z + 3, 0, 0.1); // its lower floor is paler
      steps(s, P, z, 138);
    }
  });
  houses = [yellow, blue];
  for (const h of houses) windblown(h, R);
}
function build() {
  bay();
  buildParts();
  buildHouses();
  const O = standIn(things),
    flat = { k: 1, sink: 16, fog: 0.12, shadow: false, clip: 0 };
  O(parts.dome, 300, -606, { ...flat, sink: 20 });
  // the houses up there, and the stars in their windows
  upper = O(parts.upper, 172, -604, { ...flat, sink: 0, up: 204, touch: () => putOut(upper) });
  shed = O(parts.shed, 1408, -600, { ...flat, k: 0.86, sink: 10, touch: () => putOut(shed) });
  upper.solidAt = shed.solidAt = function (x, y) {
    return this.inBox(this.outline(), x, y);
  };
  upper.hollow = x => Math.abs(x - upper.x - 1) < 18; // the gap between the two houses
  O(parts.stones, 960, -611, { ...flat, sink: 28, fog: 0.1 });
  for (const [x, y, k, flip] of [[1290, 500, 0.8, 0], [700, 476, 0.6, 1], [1800, 486, 0.7, 1]]) adrift(O(parts.floes, x, -611.6, { k, flip }), y); // prettier-ignore
  globe = new Flame({ sheet: parts.globe, x: 566, z: -420, k: 0.86 * scaleAt(-420), sink: 10, fog: 0.3, high: 190, range: 420, bright: 2.2, color: [0.72, 0.6, 0.42], cast: 1 }); // prettier-ignore
  things.push(globe);
  sled = O(parts.sled, 1118, -236, {
    k: 0.74 * scaleAt(-236),
    sink: 9,
    solid: 1,
    fog: 0,
    touch() {
      // a knock, and its snow slides off
      this.jolt = 1;
      for (const d of [-70, 0, 70]) this.carve(this.x + d * this.k, this.y - 40 * this.k, 34 * this.k);
      puff(this.x, 34, this.z + 14, 16, 60, 8);
    }
  });
  const k = 0.86 * scaleAt(-250);
  const legs = O(parts.legs, 650, -254, { k, sink: 10, fog: 0, py: 1 });
  O(parts.board, 654, -250, { k, up: 48 * k, sink: 0, solid: 1, fog: 0, shadow: false, touch: () => api.onnotices && api.onnotices() }); // prettier-ignore
  O(parts.post, yellow.wx(132), yellow.z + 7, { k: 0.8 * yellow.k, up: 48 * yellow.k, sink: 0, solid: 1, fog: 0, shadow: false, touch: () => api.onmail && api.onmail() }); // prettier-ignore
  sign = standMap(O, parts.sign, 1660);
  const paper = (house, i, k, range) => {
    const [u, v, w, h] = house.win[i];
    return new Lamp({ sheet: parts.star, z: house.z + 9, k: k * house.k, py: 0, len: 30, grab: 26, range, color: range && [1.5, 0.5, 0.1], at: () => [house.wx(u + w / 2), (v + h - 1) * house.k] }); // prettier-ignore
  };
  lamps = [
    paper(yellow, 0, 0.86, 250),
    paper(yellow, 1, 0.7),
    paper(blue, 0, 0.8, 230),
    paper(blue, 1, 0.6),
    (signLamp = mapLamp(sign, { sheet: parts.shade, k: 0.8, py: 0, len: 44, color: [1.5, 0.92, 0.42] }))
  ];
  things.push(...houses);
  feet = [
    ...mapFeet(sign),
    [sled, -80, 0.6],
    [sled, 0, 0.6],
    [sled, 80, 0.6],
    [globe, 0],
    [legs, -44, 0.5],
    [legs, 44, 0.5]
  ];
}
// The ice and the boat are far out, past the light of the windows they are drawn beside
const adrift = (thing, y) => Object.assign(afloat(thing, y, 0.1), { far: -1000 });

/* ---------- Visitors ---------- */
const LOOKS = [
  { coat: '#1f2c44', coatD: '#162035', mitten: '#1c1e22', scarf: '#c8452e', hat: '#d8d2c0', trouser: '#1d2028' },
  { coat: '#8f2a26', coatD: '#6c1f1c', mitten: '#22242a', scarf: '#33475e', hat: '#23262e', trouser: '#22262f' },
  { coat: '#31443f', coatD: '#24332f', mitten: '#2c2622', scarf: '#d0a24a', hat: '#4a5566', trouser: '#20232a' }
];
// A flashlight, held low
function flashlight(x, y, s) {
  s.line(path(`M${x - 3} ${y - 24}l11 4`), 6, '#3a3f48', 8, 0, 0.3);
  s.fill(oval(x + 9, y - 19.5, 3.6), '#ffffff', 9, 0, 0, '#fff3d6');
}
// A raven: all black, with a heavy bill and a wedge for a tail
const RAVEN = '#1b1e29';
function perched(s, t) {
  const x = 75,
    nod = Math.sin(t * 1.3) > 0.7 ? 4 : 0;
  s.fill(path(`M${x - 10} 74L${x - 44} 102L${x - 34} 106L${x - 2} 92Z`), '#12141c', 0, 0, 0.2);
  s.fill(
    path(`M${x - 18} 92Q${x - 20} 68 ${x} 56Q${x + 18} 58 ${x + 16} 80Q${x + 8} 100 ${x - 6} 102Z`),
    RAVEN,
    1,
    0,
    0.3
  );
  s.fill(oval(x + 12, 52 + nod, 13, 11), RAVEN, 2, 0, 0.3);
  s.fill(path(`M${x + 20} ${46 + nod}Q${x + 36} ${46 + nod} ${x + 40} ${55 + nod}Q${x + 28} ${57 + nod} ${x + 20} ${56 + nod}Z`), '#0d0f15', 3, 0, 0.2); // prettier-ignore
  s.ink(path(`M${x - 16} 74Q${x - 6} 92 ${x - 26} 98`), 2, 'rgba(120,140,190,.35)');
  s.wash(oval(x + 16, 50 + nod, 1.6), '#8fa0c4');
  for (const d of [-2, 5]) s.ink(path(`M${x + d} 100v8`), 2.6, '#0d0f15');
}
function flying(s, t) {
  const beat = Math.sin(t * 7) * 15,
    wing = (y, z, c) => {
      const up = y < 60 ? -1 : 1;
      s.fill(path(`M56 60L40 ${y}L52 ${y + up * 3}L50 ${y + up * 9}L62 ${y + up * 7}L64 ${y + up * 11}L76 ${y + up * 4}L92 62Z`), c, z, 0, 0.2); // prettier-ignore
    };
  wing(24 - beat, 0, '#12141c');
  s.fill(path('M18 58L46 56Q72 50 100 56Q106 60 98 66Q70 74 46 66L16 70L24 64Z'), RAVEN, 1, 0, 0.3);
  s.fill(path('M96 54Q112 50 116 56L130 61L114 64Q102 66 96 62Z'), RAVEN, 2, 0, 0.3);
  wing(92 - beat, 3, RAVEN);
}
const raven = () => lands(yellow, [yellow.wx(yellow.w / 2 + 40), (yellow.hh + yellow.gable + 6) * yellow.k], 'raven', perched, flying); // prettier-ignore
// An arctic fox in its winter white, far off along the shore
const WHITE = { coat: '#dfe6f2', legs: ['#a9b4ca', '#bcc6da'], tip: '#f4f7ff', tone: 1 };
// A small open boat with one light picks its way between the ice. It has no hit box, so a snowball flies past it
function boat() {
  const dir = Math.random() < 0.5 ? 1 : -1,
    v = world.view,
    y = 462,
    s = live('jolle', 130, 60),
    me = new Actor({ sheet: s, z: -611.8, k: 0.72, x: dir > 0 ? v.x - 70 : v.x + v.w + 70, flip: dir < 0 ? 1 : 0, tone: 0.9 }); // prettier-ignore
  adrift(me, y);
  me.paint = () => {
    s.clear();
    s.fill(path('M10 40H98Q112 38 122 32Q116 54 104 60H16Q10 52 10 40Z'), '#d9dee4', 0, 0, 0.2);
    s.line(path('M10 40H98Q112 38 122 32'), 3, '#8d2f28', 2, 0, 0.5);
    s.fill(box(3, 30, 10, 20, 2), '#2a2f3a', 1); // its motor
    s.fill(path('M30 42Q28 24 38 22Q48 24 47 42Z'), '#1f2c44', -1, 0, 0.3); // someone in a warm coat, steering
    s.fill(oval(38, 17, 6.5), '#8f2a26', -1, 0, 0.4);
    s.line(path('M84 40V12'), 2.4, '#8a93a2', 1);
    s.fill(oval(84, 10, 4), '#ffffff', 3, 0, 0, '#fff2d8');
  };
  let last = 0;
  return {
    step(t, dt) {
      me.x += dir * 38 * dt;
      me.up = groundY(me.z) - y + Math.sin(t * 2.1) * 1.2;
      me.rot = Math.sin(t * 1.5) * 0.014;
      if (t - last > 0.9) {
        last = t;
        ring(me.x - dir * 46, y + 4, 0.55);
      }
      const now = world.view;
      return dir > 0 ? me.x < now.x + now.w + 90 : me.x > now.x - 90;
    },
    things: () => [me]
  };
}
// A gust ruffles the bay and blows dry snow off the roofs
const gust = () =>
  ruffle(0.5, () => houses.forEach(h => puff(h.wx(rnd(20, h.w)), (h.hh + h.gable * 0.6) * h.k, h.z, 4, 70, 7, 120)));

/* ---------- The sticker, a white window with a paper star, and the ice outside ---------- */
// The name of the town, as an outline of its letters
const WORD =
  'M208.7 888.7l-5 1.1-10.7 0-1.7-.6-.8-1.4 0-1.5 1-1 9.4-1.7 2.3-3.8-.4-5.1 1.1-2.4-1.1-2.2 1.1-11.6-.6-6.7 .9-3.6-.9-4.6 .6-6.3-1.1-3.1-.2-4.6-3.3-3.1-7.7-2.3-1.1-1 0-1.3 .8-1.1 1.7-.5 11.3 .8 22.5-2.4 1.7 1.1-.2 1.9-5 3.7-5.1 1-3.2 2.1-.3 8.8 1 3.1-1.6 6.1 .3 7.4 1.1 5.1-1.1 5.6 .3 11.6 .9 3.8 .7 1.9 3.3 2.1 3.4-.5 3.6 .8 1.3 1.6-.2 1.9-1.4 1.5-4.9 .7-9.4-.5zM239.7 887.5l1.1-2.6 8.4-1.1 3.7-1.4 1.9-2.1 .5-2.2-.4-6.7 .8-9.9-.7-9.2 .7-2.9-1-6.9 .6-1.5 0-4.8-.7-6.1-.8-2.3-2.2-1.7-8.2-3.2-1.4-2.3 1.6-.8 6.8-.3 11.5 .7 12.4-2.2 4.9 .2 3.4 .9 .9 1.4-.8 2.6-13.8 1.8-2.1 1.2-1.3 6.8 1.7 5.7-.4 4.4 .7 3.2-1 7.2 0 18.2 .7 2.3-.9 6 2.4 2.6 3.8 1.7 4.7-0 2.4-.7 7.1 1.3 5.5-.8 5-2.2 1.3-2.3 6.9-7.3 2.2-1.4 2.3-.4 1.7 .8-.2 2-2.6 4-.3 3.3-2.5 3.3-1.1 3.8-2 2-2.9 .9-4.8-.9-1.6 .9-5.6 0-3.6-.9-4.8 .9-15.4-2.2-9.8 .5-4.6 1.4-7.3 .5-1.9-.9zM337.8 878.5l-4.5-11.5-.5-9.6-1.7-2.5-.3-24-2.4-4.2-8.6-5.5 .3-2.1 5.6-1.7 9.2 1 16.3-1 2.3 .2 2.9 1.7-.1 3-7.1 2.8-5.2 4-.8 18.7 1.2 7.3-.4 2.1 .8 .7 .1 5.2 3.7 8.4 4.6 6.7 3.3 1.2 3.3 2.3 7.9 .3 4-.8 4.4-1.9 5.2-3.9 4.2-11.2 1.5-8.3-.6-5.7 1.1-1.9-.8-1.6 .7-9.2-.7-6.6-2.6-4.3-6-2.8-5.4-1.4-.6-1.9 3.5-1.3 7.3-1.2 12 .3 4.1-1.5 3.7-.4 3.1 .9 .3 3.7-1.7 .9-7.4 1.2-2.4 3.2-2.3 9.6-.7 24-3.8 12.6-5.3 7.6-8.5 6.8-5.1 1.3-14.1 .3-9.3-3-1.8-2.2-3.5-2.1zM413.7 887.5l1.1-2.6 8.4-1.1 3.7-1.4 1.5-1.4 .9-2.9-.4-6.7 .8-9.9-.7-9.2 .7-2.9-1-6.9 .6-1.5 0-4.8-.7-6.1-.8-2.3-2.7-2.1-7.4-2.6-1.4-1.3-.3-1.2 1.6-.8 6.8-.3 11.5 .7 12.4-2.2 4.9 .2 3.4 .9 .9 1.4-.8 2.6-13.8 1.8-2.1 1.2-1.3 6.8 1.7 5.7-.4 4.4 .7 3.2-1.2 12 .5 1.7-.3 11.7 .7 2.3-.9 6 2.4 2.6 3.8 1.7 4.7-0 2.4-.7 7.1 1.3 5.5-.8 5-2.2 1.3-2.3 6.9-7.3 2.2-1.4 2.3-.4 1.7 .8-.2 2-2.6 4-.2 3.1-2.6 3.5-1.2 3.8-2 2-2.8 .9-4.8-.9-1.6 .9-5.6 0-3.6-.9-4.8 .9-15.4-2.2-9.8 .5-4.6 1.4-7.3 .5-1.9-.9zM513.3 888.7l-5.3 1.1-10.3 0-1.8-.6-.7-1.4 0-1.6 1-.9 9.4-1.7 2.4-4.2-.5-4.7 1.1-2.4-1.1-2.2 1.1-11.6-.6-6.7 .9-3.6-.9-4.6 .6-6.3-1.1-3.1-.2-4.6-3.4-3.1-7.6-2.3-1.1-1 0-1.3 .8-1.1 1.6-.5 11.4 .8 22.5-2.4 1.6 1.1 0 1.8-5.1 3.8-5.1 1-3.5 2.5-.1 8 1.1 3.5-1.6 6.1 .4 8.1 1 4.4-1.1 5.6 .2 11.6 .7 3.2 1 2.5 3.2 2 3.5-.4 3.6 .8 1.3 1.6-.2 1.9-1.4 1.5-4.9 .7-9.6-.5zM560.1 889.5l-9.5-2-3.3-2.8-.6-4.6 1.4-10.4 2 .5 7.3 11.8 5.2 2.2 7.6 1.3 7.6-3.6 3.8-6.5 .2-5.9-.7-2.5-4.2-4.7-4.2-1.8-4.2-.7-2.2-2-2.9-.7-2.7-2.7-4.9-2.8-5.6-10.4-.1-5.9 1.5-6 3.2-5.4 4.2-3.6 4.1-.6 4.6-1.8 4.8 .3 8.4 2 4.9-3.3 2.1-.2 1.1 2.5-1 3.3 .4 8.6-.9 4-1.3-.3-7.8-10-4.4-1.6-5.1-.4-3.7 .5-2.7 2.1-3 5.8-.4 3.8 1.2 4.5 3.2 3.6 15.2 7.5 6.8 4.5 1.5 3.7 2.3 3 1.5 3.9-.2 8.5-2.5 5.6-2.8 2.8-.6 2-7.6 4.4-3.4 1zM619.4 889.5l-9.1-1.8-3.4-2.6-.9-5 1.4-10.4 2 .5 7.3 11.8 4.8 2.1 7.1 1.4 1.7-.1 6.8-3.5 3.9-6.5 .2-5.6-.7-2.8-4.3-4.7-4.4-1.9-4-.6-2.2-2-2.9-.7-2.7-2.7-4.9-2.9-5.6-10.3-.1-5.9 1.3-5.2 3.4-6.2 4.3-3.6 4.3-.6 4.3-1.8 4.8 .3 8.4 2 4.9-3.3 2.2-.2 1 2.5-1 3.3 .4 8.6-.9 4-1.1-.1-7.6-10-4.8-1.8-5.1-.4-3.7 .5-2.4 1.8-3.3 6.1-.4 3.8 1.2 4.5 3.3 3.6 15.2 7.5 6.7 4.5 1.5 3.7 2.3 3 1.4 3.9-.1 8.5-2.4 5.4-2.7 2.8-.8 2.2-7.6 4.4-3.4 1zM659.5 888.1l1-1.8 3.9-1.3 5.2-3.3 3.1-4.7 3.6-7.4 4-15.4 3.7-10.3 1.3-8 4.4-8 .8-4 5.4-5.4 1.9-1.3 1.3 .1 2.8 5.5 3.5 15.3 1.7 1.9 2.3 5.3 2.4 10.5 1.5 4.1 2 2.1 3.5 10.6 .4 3.3 5 7 3.1 1.6 5.6 1.5 .4 3.2-2.3 1.1-14.4-.9-1.4-.7-8.5 1-4.8-.4 0-2.8 5.8-1.6 1.3-1.7-.3-5.9-1.4-7.1-2.7-5-2.1-1.5-5.6 1.2-4.3-1-6 .1-3 1.4-2.7 2.9-1.1 2.7-1 7.8 2.8 4.4 6.5 3.1 .3 2.1-1.4 2-3.1 .7-4.4-1.2-3.7 0-4.5 .9-7.6 .3-3-1.1zM685.6 853.6l0 3.3 1.7 1.1 13.3-.2 2-1.3 .2-2.8-2.5-5.6-2.6-3.8-2.1-7.6-2.1-3.2-1.4 .9-2.1 4.4zM755.2 887.8l.4-1.6 1.4-1.1 5.4 .1 3.8-1.4 2-1.9 1.5-2.7 1.1-10.4-.7-2.9-.1-12.8 .5-23-.9-2.6-1.2-1-4 .6-5.4-1.4-5.7 .5-7.3 2.8-4.4 6.8-3.3 .2 .8-8.9 3.2-11.2 1.1-.9 1.5-0 7.6 5.4 8.3 1.2 5.2-.8 5.2 .8 5.5-1.1 4 .6 21.2-.5 6.6-4.7 1.9 .1 1.2 1.5 .4 14.7-.6 2.5-2.3-.3-3.4-4.4-4.3-3.5-13.8-.8-5.2 0-.8 .8 0 20.2-.7 3.8 .7 6.2-.7 14.2 .7 7.7 2 4.5 7 1.8 3.6 0 1.1 1.9-.3 2.4-1.4 .9-2.3 .2-3.5-1.3-3.4 .5-5-.9-11.2 1.4-2.6-.5-6.9 1.2-2.7-.4z';
const sticker = () => {
  const W = '#f3f6f8',
    N = '#14224a',
    Y = '#c8962c',
    paper = [],
    [cx, cy, r] = [500, 372, 214];
  const at = i =>
    corner(i, cx, cy, r)
      .map(v => v.toFixed(1))
      .join(' ');
  for (let i = 0; i < 14; i++) paper.push(`<path d="M${cx} ${cy}L${at(i)}L${at(i + 1)}Z" fill="${i % 2 ? '#e2621a' : '#ff9a35'}"/>`); // prettier-ignore
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><path d="M196 138H804V706H196Z"/></clipPath><linearGradient id="sts" x2="0" y2="1"><stop offset="0" stop-color="#0d1738"/><stop offset="1" stop-color="#40629f"/></linearGradient><radialGradient id="stg"><stop offset="0" stop-color="#ffb04a" stop-opacity=".75"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient></defs>
<path d="M128 70H872V730H912V930H88V730H128Z" fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round"/>
<path d="M128 70H872V760H128Z" fill="${Y}"/><path d="M180 70V760M236 70V760M764 70V760M820 70V760" stroke="#8f6a1c" stroke-width="4"/><path d="M160 102H840V742H160Z" fill="${W}"/><path d="M160 102H840V742H160ZM196 138H804V706H196Z" fill="none" stroke="#b9c6d2" stroke-width="4"/>
<g clip-path="url(#stk)"><path d="M196 138H804V706H196Z" fill="url(#sts)"/>${[
    [240, 180],
    [300, 250],
    [742, 190],
    [690, 268],
    [262, 356],
    [760, 330],
    [236, 430],
    [702, 160]
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.8" fill="#fff6d8"/>`)
    .join('')}
<path d="M196 590L232 560L262 566L290 540L318 580L352 590ZM420 590L452 524L492 496L520 440L548 418L566 470L606 494L640 484L668 540L716 552L744 590Z" fill="#a9c0e2"/><path d="M452 524L492 496L520 440L548 418L540 500L500 560L470 590H420ZM232 560L262 566L250 590H196ZM606 494L640 484L630 540L604 590H586Z" fill="#e6eefb"/><path d="M566 470L606 494L590 590H556ZM668 540L716 552L744 590H680Z" fill="#6d8abb"/>
<path d="M196 588H804V706H196Z" fill="#1b3462"/><path d="M430 604L470 636L520 676L548 690L570 660L640 634L736 604Z" fill="#7f9dca" opacity=".45"/><path d="M230 622h70M300 660h110M640 668h96M690 632h70M420 694h60" stroke="#8fb0dc" stroke-width="4" stroke-linecap="round" opacity=".6"/>
<circle cx="${cx}" cy="${cy}" r="330" fill="url(#stg)"/><path d="M${cx} 138V190" stroke="#20242f" stroke-width="4"/>${paper.join('')}<circle cx="${cx}" cy="${cy}" r="34" fill="#ffe08a"/></g>
<path d="M482 138H518V170H482ZM482 604H518V706H482Z" fill="${W}"/><path d="M140 742H860V776H140Z" fill="${W}" stroke="#b9c6d2" stroke-width="4"/><path d="M146 742Q220 716 300 734T470 730T640 736T854 742Z" fill="#fff" stroke="#cfdaea" stroke-width="3"/>
<path d="M88 776H912V930H88Z" fill="${N}"/><path d="M108 794H892V912H108Z" fill="none" stroke="#ff9a35" stroke-width="4"/>
<path d="${WORD}" fill="${W}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'ilulissat',
  name: 'Ilulissat, Greenland',
  picture:
    'A snowy meadow above a dark bay, a yellow house with orange paper stars in its windows, and icebergs doubled in the water.',
  about: {
    text: 'This is a meadow in Ilulissat, above Disko Bay. The icebergs come from the icefjord beside the town, which is a World Heritage site:',
    links: [['UNESCO on the Ilulissat Icefjord', 'https://whc.unesco.org/en/list/1149']]
  },
  sticker,
  stickerSays: 'A sticker like a window that says Ilulissat: an orange paper star, with an iceberg outside.',
  notices,
  board: { frame: '#8b7866', wood: '#5a4a3e', pin: '#e2621a' },
  focus: 960,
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
    const n = v.w < 1000;
    Object.assign(sign, {
      x: v.x + v.w * (n ? 0.87 : 0.885),
      z: n ? 60 : 90,
      k: (n ? 0.86 : 1) * scaleAt(n ? 60 : 90)
    });
    signLamp.z = sign.z + 16;
    sled.x = n ? 1066 : 1118; // clear of the map board
  },
  backdrop() {
    drawStar();
    draw(far, 960, 0, { py: 0, sz: -1000, fog: 0.05, em: 1 });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
    globe.lights(add, fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    globe.tick(dt);
    relight(dt, [
      [upper, 2.4],
      [shed, 2.4]
    ]);
    // the sled rocks for a moment after a knock
    sled.jolt = Math.max(0, (sled.jolt || 0) - dt * 1.4);
    sled.rot = Math.sin(t * 26) * 0.022 * sled.jolt ** 2;
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.028, 0.038, 0.078];
    m.moon = [0.075, 0.1, 0.165];
    m.fog = [0.022, 0.032, 0.066];
    m.s0 = [0.003, 0.006, 0.022];
    m.s1 = [0.026, 0.044, 0.1];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { carry: flashlight, glow: [1.1, 0.95, 0.7] }) },
    raven: { odds: 2.6, start: raven },
    boat: { odds: 3, start: boat },
    fox: { odds: 2, start: () => fox(-520, [0.62, 0.72], WHITE, 0.5) },
    wind: { odds: 1.6, start: gust },
    shed: { odds: 1.6, start: () => slideOff(houses) },
    star: { odds: 1.6, start: shootingStar }
  }
};
