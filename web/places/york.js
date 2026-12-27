// College Green in York, looking west to the Minster. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, any, clamp, ease, mix, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { Flame } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { drawn, horse, sitter } from '../kit/horse.js';
import { House, brick, endWall, plaster, slideOff } from '../kit/house.js';
import { crossing, live, person, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice, heap } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { block, cap } from '../kit/solid.js';
import { birch, sift } from '../kit/trees.js';
import notices from './york-notices.js';

let far, feet, college, two, wall, board, mail, sign, signLamp, post, dial, bench, minsterX, minsterK;
let houses = [],
  things = [],
  lamps = [],
  flames = [];
const parts = {};

/* ---------- The lie of the snow ---------- */
// The street in front of the houses, and a way trodden across the green
const PATHS = [
  [
    [-100, -150],
    [500, -170],
    [1000, -165],
    [1500, -130],
    [2020, -110]
  ],
  [
    [900, 1150],
    [860, 700],
    [900, 380],
    [980, 120],
    [1090, -60],
    [1180, -160]
  ]
];
// It is ankle deep, not knee deep
const ground = (x, z) => open(PATHS, x, z) * 0.7 + drifts(houses, x, z) * 0.3 + mounds(feet, x, z) * 0.7;

/* ---------- Far away ---------- */
// The east front. Its stone glows as if the floodlights were turned low
function minster() {
  const s = (parts.minster = new Sheet(620, 760, { ss: 1.5 })),
    R = dice(61),
    STONE = '#b9ab8f',
    stone = (p, z, side, lit = 1) => {
      const g = s.e.createLinearGradient(0, 740, 0, 60);
      for (const [at, a] of [
        [0, 0.62],
        [0.35, 0.5],
        [1, 0.2]
      ])
        g.addColorStop(at, `rgb(${[232, 196, 142].map(c => (c * a * lit) | 0)})`);
      s.fill(p, STONE, z, side, 0.05, g);
    };
  // a buttress that climbs in steps to a thin pinnacle
  const pinnacle = (x, w, foot, top, z) => {
    const h = foot - top;
    stone(box(x - w / 2, top + h * 0.2, w, h * 0.8), z, -0.2, 1.1);
    stone(poly([x - w * 0.42, top + h * 0.2], [x, top], [x + w * 0.42, top + h * 0.2]), z, 0, 1.05);
    for (const [at, wide] of [
      [0.2, 1.25],
      [0.42, 1.3],
      [0.66, 1.4]
    ])
      stone(box(x - (w * wide) / 2, top + h * at, w * wide, 6), z + 1, 0, 1.3);
    s.ink(path(`M${x + w * 0.3} ${top + h * 0.22}V${foot}`), w * 0.3, 'rgba(24,16,40,.32)');
    s.ink(path(`M${x - w * 0.12} ${top + h * 0.24}V${foot}`), 1.2, 'rgba(24,16,40,.3)');
    for (let i = 1; i < 5; i++)
      s.ink(path(`M${x - w * 0.2} ${top + (h * i) / 26}h${w * 0.4}`), 2, 'rgba(24,16,40,.25)');
  };
  // a tall pointed window, `n` lights wide
  const arch = (x, y, w, h, rise) =>
    path(
      `M${x - w / 2} ${y}V${y - h}Q${x - w / 2} ${y - h - rise * 0.62} ${x} ${y - h - rise}Q${x + w / 2} ${y - h - rise * 0.62} ${x + w / 2} ${y - h}V${y}Z`
    );
  const glass = (x, y, w, h, rise, n) => {
    stone(arch(x, y + 7, w + 16, h + 7, rise + 10), -970, 0, 1.25);
    s.fill(arch(x, y, w, h, rise), '#1a2136', -969, 0, 0, '#141a2c');
    const lead = d => s.line(path(d), 2.2, '#8f846f', -968, 0, 0, '#6a5940');
    s.within(arch(x, y, w, h, rise), () => {
      for (let i = 1; i < n; i++) lead(`M${x - w / 2 + (w * i) / n} ${y}V${y - h - rise}`);
      for (let v = 0.16; v < 1; v += 0.17) lead(`M${x - w / 2} ${y - h * v}H${x + w / 2}`);
      if (n < 5) return;
      // the head of the window: three smaller arches with finer tracery between them
      for (const [dx, k] of [
        [-w / 3, 1],
        [0, 1.5],
        [w / 3, 1]
      ]) {
        const r = w / 6;
        lead(`M${x + dx - r} ${y - h}Q${x + dx - r} ${y - h - r * k} ${x + dx} ${y - h - r * 1.7 * k}`);
        lead(`M${x + dx + r} ${y - h}Q${x + dx + r} ${y - h - r * k} ${x + dx} ${y - h - r * 1.7 * k}`);
      }
      for (let i = 0; i < 150; i++)
        s.fill(
          box(x + R(-w / 2, w / 2), y - R(0, h + rise * 0.8), R(3, 8), R(4, 10)),
          '#24304a',
          -968.5,
          0,
          0,
          ['#1c2a44', '#2a2036', '#17303a'][(R() * 3) | 0]
        );
      for (let i = 1; i < n; i++) lead(`M${x - w / 2 + (w * i) / n} ${y}V${y - h}`);
    });
  };
  for (const side of [-1, 1]) {
    const X = x => 310 + side * x;
    stone(poly([X(100), 740], [X(100), 420], [X(205), 474], [X(205), 740]), -985, side * 0.2, 0.82);
    for (let i = 0; i < 6; i++) stone(box(X(110 + i * 17) - 4, 424 + i * 8.6, 8, 12), -984, 0, 0.95); // openwork along the edge
    glass(X(154), 670, 50, 120, 46, 3);
  }
  stone(poly([205, 740], [205, 236], [310, 190], [415, 236], [415, 740]), -980, 0);
  for (let i = 0; i < 14; i++) {
    const x = 214 + i * 14.4;
    stone(box(x - 3.4, 236 - (105 - Math.abs(x - 310)) * 0.44 - 13, 7, 18), -979, 0, 1.15);
  }
  // small blind arches under the big window, and more above it
  for (let i = 0; i < 12; i++) {
    s.ink(arch(228 + i * 15, 708, 9, 20, 9), 1.6, 'rgba(24,16,40,.4)');
    if (i % 2) s.ink(arch(228 + i * 15, 262, 8, 9, 8), 1.3, 'rgba(24,16,40,.35)');
  }
  glass(310, 664, 158, 262, 104, 9);
  for (const [x, w, top] of [
    [205, 30, 74],
    [415, 30, 74],
    [100, 24, 296],
    [520, 24, 296]
  ])
    pinnacle(x, w, 740, top, -960);
  pinnacle(310, 13, 196, 108, -962);
  for (let i = 0; i < 900; i++) {
    const x = R(92, 528),
      y = R(240, 738);
    s.tint(box(x, y, R(5, 14), R(2, 5)), i % 2 ? 'rgba(255,240,210,.10)' : 'rgba(40,30,60,.12)');
  }
}
// Roofs, chimneys and bare trees beyond the green, with snow lying at their feet
function skyline() {
  const R = dice(17);
  far = new Sheet(2080, 340);
  for (let x = -20; x < 2090;) {
    const w = R(70, 150),
      h = R(34, 74),
      g = R(18, 34),
      y = 318,
      c = ['#2b3049', '#313650', '#262b43'][(R() * 3) | 0];
    far.fill(
      poly([x, y], [x, y - h], [x + w * 0.5, y - h - g], [x + w, y - h], [x + w, y]),
      c,
      -960,
      R(-0.3, 0.3),
      0.1
    );
    far.line(
      path(`M${x - 3} ${y - h + 2}L${x + w * 0.5} ${y - h - g}L${x + w + 3} ${y - h + 2}`),
      6,
      '#8d9cbd',
      -958,
      0,
      0.7
    );
    if (R() < 0.6) far.fill(box(x + w * R(0.2, 0.7), y - h - g - 6, 9, 26), c, -957, 0, 0.1);
    x += w * R(0.7, 1.05);
  }
  for (let i = 0; i < 46; i++) {
    const x = R(2080),
      h = R(60, 120);
    for (let b = 0; b < 9; b++) {
      const a = R(-0.7, 0.7);
      far.line(
        path(`M${x} 320Q${x} ${320 - h * 0.5} ${x + a * h * 0.6} ${320 - h * R(0.6, 1)}`),
        1.6,
        '#39405c',
        -955,
        a,
        0.2
      );
    }
  }
  for (let x = -20; x < 2100; x += R(26, 60)) {
    const w = R(40, 90);
    far.fill(oval(x, 296, w, R(10, 20)), '#5d6b8f', -950, R(-0.2, 0.2), 0.6);
    far.fill(oval(x, 302, w * 0.9, R(8, 15)), '#8d9cbd', -949, 0, 0.8);
  }
}

/* ---------- Buildings ---------- */
// St William's College: pale stone below, black timber and plaster above, and the upper floor leans out over the street
function jettied(house, s, R) {
  const { w, side, hh, z, col } = house,
    P = (u, v) => house.pt(u, v),
    floor = 118;
  endWall(house, s);
  s.fill(poly(P(0, -10), P(w, -10), P(w, floor), P(0, floor)), col.stone, z - 4, 0, 0.05);
  for (let v = 0, row = 0; v < floor; v += 15, row++) {
    s.ink(poly(P(0, v), P(w, v)), 1, 'rgba(40,30,40,.28)');
    for (let u = R(8, 30); u < w; u += R(26, 44)) {
      s.ink(poly(P(u, v), P(u, v + 15)), 1, 'rgba(40,30,40,.24)');
      if (R() < 0.4) s.wash(box(...P(u, v + 15), R(16, 30), 15), patch(R));
    }
  }
  // the coved underside of the jetty, then the timbers
  for (let i = 0; i < 6; i++)
    s.fill(
      box(...P(-i, floor + 3 + i * 3), w + i * 2, 4),
      i < 3 ? '#4a4038' : '#8d816c',
      z - 2 + i,
      0,
      -0.5 + i * 0.12
    );
  s.fill(poly(P(-7, floor + 16), P(w + 7, floor + 16), P(w + 7, hh + 8), P(-7, hh + 8)), col.front, z + 5, 0, 0.05);
  const beam = (a, b, wide = 6) => s.line(path(`M${P(...a)}L${P(...b)}`), wide, col.beam, z + 6, 0, 0.1);
  beam([-7, floor + 18], [w + 7, floor + 18], 9);
  beam([-7, hh - 2], [w + 7, hh - 2], 8);
  beam([-7, floor + 48], [w + 7, floor + 48], 4);
  for (let u = -4; u <= w + 6; u += 17) beam([u, floor + 16], [u, hh], u % 4 ? 4 : 5.5);
  // rows of stone on the end wall
  const e = (t, v) => P(w + side * t, side * 0.2 * t + v * (1 - 0.1 * t));
  for (let v = 15; v < hh; v += 15) {
    s.ink(poly(e(0, v), e(1, v)), 1, 'rgba(40,30,40,.28)');
    for (let t = R(0.04, 0.16); t < 1; t += R(0.14, 0.24)) s.ink(poly(e(t, v - 15), e(t, v)), 1, 'rgba(40,30,40,.24)');
  }
}
const patch = R => (R() < 0.5 ? 'rgba(255,244,214,.14)' : 'rgba(60,50,80,.13)');
const leaf = R => ['#26302f', '#2c3735', '#212a2b'][(R() * 3) | 0];
// Small windows standing up out of a roof
function dormers(house, list) {
  const s = house.sheet,
    [a, , c] = house.shape.slope;
  for (const u of list) {
    const x = c[0] + u,
      y = mix(c[1], a[1], 0.46) - house.snow;
    s.fill(
      poly([x - 15, y + 24], [x - 15, y], [x, y - 14], [x + 15, y], [x + 15, y + 24]),
      house.col.front,
      house.z + 20,
      0,
      0.1
    );
    s.fill(box(x - 9, y + 2, 18, 16), '#5a3a1c', house.z + 21, 0, 0, u % 3 ? '#e29a48' : '#54402c');
    s.fill(box(x - 1, y + 2, 2, 16), house.col.beam || '#e6dfd0', house.z + 22);
    s.line(path(`M${x - 19} ${y + 3}L${x} ${y - 15}L${x + 19} ${y + 3}`), 8, SNOW, house.z + 23, 0, 0.7);
  }
}
function buildHouses() {
  college = new House({
    x: 1010,
    z: -290,
    long: true,
    walls: jettied,
    lattice: true,
    col: {
      front: '#d6cbb2',
      beam: '#2b2420',
      stone: '#b8aa8c',
      side: '#b0a287',
      trim: '#2f2723',
      door: '#2f6fa8',
      roof: '#8a4a34'
    },
    w: 590,
    side: 170,
    hh: 208,
    gable: 104,
    door: 262,
    win: [
      [46, 34, 50, 54],
      [150, 34, 50, 54, 0],
      [374, 34, 50, 54],
      [490, 34, 50, 54, 0],
      ...[46, 158, 270, 382, 494].map(u => [u, 146, 44, 36, 0])
    ],
    snow: 15,
    sag: 0.4,
    banked: 0.45,
    adorn: (s, at, z) => {
      // the stone arch over the doors, and a joint down the middle of them
      const [x, y] = at(285, 100);
      s.fill(
        path(
          `M${x - 32} ${y + 108}V${y}Q${x - 28} ${y - 16} ${x} ${y - 20}Q${x + 28} ${y - 16} ${x + 32} ${y}V${y + 108}H${x + 24}V${y + 4}H${x - 24}V${y + 108}Z`
        ),
        '#cfc2a4',
        z + 7,
        0,
        0.1
      );
      s.ink(path(`M${x} ${y + 6}V${y + 106}`), 2.4, 'rgba(0,0,0,.55)');
    }
  });
  two = new House({
    x: 742,
    z: -470,
    long: true,
    walls: brick,
    col: { front: '#9c5e42', side: '#75452f', trim: '#e4dccb', door: '#17181c', roof: '#8a4a34' },
    w: 236,
    side: 130,
    hh: 262,
    gable: 62,
    door: 78,
    win: [
      [22, 32, 38, 62],
      [184, 32, 38, 62, 0],
      ...[22, 96, 172].map(u => [u, 128, 36, 50, 0]),
      ...[22, 96, 172].map(u => [u, 202, 36, 36, 0])
    ],
    snow: 15,
    sag: 0.4,
    banked: 0.45,
    adorn: (s, at, z) => {
      // the second of the two black doors, in the same white frame
      s.fill(box(...at(126, 101), 50, 111, 2), '#e4dccb', z + 3);
      s.fill(box(...at(130, 96), 42, 104), '#17181c', z + 5);
      s.fill(oval(...at(137, 44), 2.2), '#d9b36a', z + 8);
      s.fill(box(...at(66, 112), 116, 8, 1), '#e4dccb', z + 7, 0, 0.5);
    }
  });
  // the pale stone house on the corner by the Minster
  const corner = new House({
    x: 520,
    z: -640,
    long: true,
    walls: plaster,
    col: {
      front: '#b3a587',
      side: '#8a7d66',
      foot: '#9a8d74',
      post: '#bfb195',
      trim: '#e4dccb',
      door: '#5a2f2a',
      roof: '#7d4835'
    },
    w: 210,
    side: 110,
    hh: 150,
    gable: 62,
    door: 82,
    win: [[24, 34, 34, 46], [148, 34, 34, 46, 0], ...[24, 88, 148].map(u => [u, 98, 32, 34, 0])],
    snow: 15,
    sag: 0.4,
    banked: 0.45
  });
  const cottage = new House({
    x: 1626,
    z: -196,
    long: true,
    walls: brick,
    col: { front: '#8f553f', side: '#6b3d2d', trim: '#ddd5c4', roof: '#8a4a34', door: '#2f4a3c' },
    w: 268,
    side: 120,
    hh: 124,
    gable: 62,
    door: 30,
    win: [[104, 30, 132, 60]],
    snow: 15,
    sag: 0.4,
    banked: 0.45
  });
  houses = [college, two, corner, cottage];
}

/* ---------- Things on the green ---------- */
// A square gas lantern, wider at the top, with a gilded finial
function gas(s, x, y) {
  const g = s.e.createRadialGradient(x, y - 26, 2, x, y - 26, 34);
  g.addColorStop(0, '#fff6da');
  g.addColorStop(0.4, '#e2b878');
  g.addColorStop(1, '#8a6a40');
  s.fill(poly([x - 19, y - 52], [x + 19, y - 52], [x + 12, y - 6], [x - 12, y - 6]), '#e8dcc0', 2, 0, 0.1, g);
  s.fill(oval(x, y - 26, 3.4, 7), '#fff', 3, 0, 0, '#fffdf2');
  for (const [a, b] of [
    [-19, -12],
    [-3, -2],
    [19, 12]
  ])
    s.line(path(`M${x + a} ${y - 52}L${x + b} ${y - 6}`), 2.6, '#17181c', 5, 0, 0.1);
  s.line(path(`M${x - 19} ${y - 52}H${x + 19}M${x - 13} ${y - 6}H${x + 13}`), 4, '#17181c', 6, 0, 0.3);
  s.fill(poly([x - 23, y - 53], [x - 9, y - 70], [x + 9, y - 70], [x + 23, y - 53]), '#1c1d22', 7, 0, 0.5);
  s.fill(
    path(`M${x - 18} ${y - 58}Q${x} ${y - 82} ${x + 18} ${y - 58}Q${x} ${y - 66} ${x - 18} ${y - 58}Z`),
    SNOW,
    8,
    0,
    0.8
  );
  s.line(path(`M${x} ${y - 78}V${y - 68}`), 3, '#c99a3c', 9);
  s.fill(oval(x, y - 81, 3.6, 4.6), '#e0b04a', 9, 0, 0.3);
  for (const d of [-20, 20]) s.fill(oval(x + d, y - 54, 2.4), '#e0b04a', 9, 0, 0.3);
}
function buildParts() {
  const R = dice(23);
  {
    const s = (parts.lamp = new Sheet(64, 96, { ss: 2.4, snow: 1 }));
    gas(s, 32, 92);
    s.line(path('M32 86V95'), 6, '#17181c', 4);
  }
  {
    // a smaller one that hangs over the map
    const s = (parts.hung = new Sheet(64, 104, { ss: 2.4 }));
    gas(s, 32, 100);
    s.ink(oval(32, 8, 5), 2.4, '#17181c');
  }
  {
    // the same lantern held out from a wall by a scrolled iron arm
    const s = (parts.bracket = new Sheet(84, 124, { ss: 2.4, snow: 1 }));
    gas(s, 42, 90);
    s.fill(box(14, 106, 9, 18, 2), '#17181c', 1, 0, 0.1);
    s.line(path('M42 84V96Q42 112 22 116M42 96Q54 100 56 110Q50 118 44 110'), 4, '#17181c', 4, 0, 0.2);
  }
  {
    const s = (parts.post = new Sheet(90, 300, { ss: 1.8, snow: 1 }));
    s.fill(path('M38 6H52L55 210H35Z'), '#22242b', 0, 0, 0.05);
    for (const [y, w] of [
      [6, 22],
      [54, 16],
      [150, 18],
      [206, 26],
      [222, 30]
    ])
      s.fill(box(45 - w / 2, y, w, 7, 2), '#2b2d36', 3, 0, 0.5);
    s.fill(path('M32 212H58L62 298H28Z'), '#1c1e25', 2, 0, 0.05);
    s.line(path('M16 40H74'), 5, '#22242b', 5, 0, 0.5); // the bar that steadied the lamplighter's ladder
    for (const x of [15, 75]) s.fill(oval(x, 40, 4), '#c99a3c', 6, 0, 0.3);
    s.ink(path('M42 60V205M48 60V205'), 1.2, 'rgba(255,236,200,.16)');
    s.line(path('M20 36H70'), 4, SNOW, 6, 0, 0.8);
  }
  {
    // A run of old wall, pale stone patched with brick
    const s = (parts.wall = new Sheet(430, 220, { ss: 1.7, snow: 1, side: 14 }));
    block(s, 8, 44, 380, 172, 26, '#a79a80', 0);
    for (let y = 46, row = 0; y < 214; y += 17, row++)
      for (let x = 8 - R(0, 22); x < 386;) {
        const w = R(20, 40),
          a = Math.max(9, x),
          b = Math.min(387, x + w - 1.6);
        if (b > a + 3)
          s.fill(
            box(a, y, b - a, 15.4, 2),
            ['#b5a88b', '#a89a7e', '#beb196', '#998c74'][(R() * 4) | 0],
            1,
            R(-0.15, 0.15),
            0.12
          );
        x += w;
      }
    for (const [x, y, n] of [
      [150, 162, 5],
      [330, 60, 4],
      [14, 180, 4]
    ])
      for (let r = 0; r < 5; r++)
        for (let i = 0; i < n - (r % 2); i++)
          s.fill(
            box(x + i * 13 + (r % 2) * 6, y + r * 6.6, 12, 5.6, 1),
            ['#93523a', '#85472f', '#a1604a'][(R() * 3) | 0],
            2,
            0,
            0.1
          );
    cap(s, 8, 44, 380, 26, 15, 3, dice(71));
  }
  {
    // The red wall box, without its crown or any words
    const s = (parts.mail = new Sheet(72, 128, { ss: 2.4, snow: 1 }));
    s.fill(box(3, 8, 66, 118, 4), '#8d8069', 0, 0, 0.1);
    s.fill(path('M8 122V24Q36 8 64 24V122Z'), '#b3201c', 3, 0, 0.05);
    s.fill(path('M6 26Q36 6 66 26V33Q36 16 6 33Z'), '#c9302a', 8, 0, 0.6);
    s.fill(box(15, 38, 42, 9, 2), '#8c1713', 6, 0, 0.4);
    s.wash(box(18, 41, 36, 4, 1), '#12090a');
    s.fill(poly([24, 42], [48, 40], [50, 58], [26, 60]), '#f1e6cb', 9, 0, 0.1);
    s.wash(box(40, 44, 6, 7), '#2f5a86');
    s.fill(box(15, 66, 42, 50, 2), '#a81d19', 5, 0, 0.1);
    s.ink(box(15, 66, 42, 50, 2), 1.6, 'rgba(40,0,0,.6)');
    s.fill(box(26, 74, 20, 14, 1), '#e8e2d2', 6, 0, 0.1);
    s.fill(oval(50, 96, 2.4), '#d9b36a', 7);
    s.ink(path('M9 30V120'), 2, 'rgba(255,180,150,.35)');
    s.fill(path('M4 22Q36 0 68 22Q68 27 60 24Q36 11 12 24Q4 27 4 22Z'), SNOW, 10, 0, 0.7);
  }
  {
    // The sundial: a fluted column with a cube and a ball on it, and a round seat that four stone lions carry
    const s = (parts.dial = new Sheet(150, 290, { ss: 1.8, snow: 1 })),
      C = '#a99d86';
    s.fill(oval(75, 272, 66, 13), '#8d8270', -4, 0, 0.5);
    for (const [x, z] of [
      [34, 2],
      [116, 2],
      [60, 8],
      [90, 8]
    ]) {
      s.fill(
        path(`M${x - 11} 272Q${x - 14} 252 ${x - 4} 246Q${x + 6} 238 ${x + 11} 248Q${x + 15} 262 ${x + 10} 272Z`),
        '#978b75',
        z,
        (x - 75) / 90,
        0.1
      );
      s.fill(oval(x + 1, 250, 7.5, 7), '#a2957e', z + 3, 0, 0.2);
      s.ink(path(`M${x - 5} 268v4M${x + 3} 268v4M${x - 3} 249h2M${x + 3} 249h2`), 1.6, 'rgba(20,14,30,.6)');
    }
    s.fill(path('M12 230Q75 252 138 230V240Q75 262 12 240Z'), C, 10, 0, 0.1);
    s.fill(oval(75, 230, 63, 11), '#bdb198', 9, 0, 0.8);
    for (let i = 0; i < 8; i++) {
      const a = -1 + i / 4;
      s.fill(
        path(`M${75 + a * 13} 230L${75 + a * 10} 84H${75 + (a + 0.25) * 10 + 0.6}L${75 + (a + 0.25) * 13 + 0.6} 230Z`),
        i % 2 ? C : '#b8ac93',
        12,
        (a + 0.12) * 0.9,
        0.05
      );
    }
    s.fill(box(59, 222, 32, 9, 2), C, 13, 0, 0.3);
    s.fill(box(60, 76, 30, 9, 2), '#b8ac93', 13, 0, 0.4);
    block(s, 60, 46, 26, 30, 12, '#b5a98f', 14);
    s.ink(oval(73, 61, 9), 1.4, 'rgba(30,20,20,.6)');
    s.line(path('M73 61L79 55'), 1.8, '#c99a3c', 16);
    s.fill(oval(76, 33, 11), '#b8ac93', 14, 0, 0.2);
    for (const [y, w, h] of [
      [24, 11, 5],
      [226, 40, 5]
    ])
      s.fill(oval(75.5, y, w, h), SNOW, 18, 0, 0.7);
    s.fill(
      path('M14 229Q30 219 60 221V228Q40 230 16 236ZM136 229Q120 219 92 221V228Q112 230 134 236Z'),
      SNOW,
      17,
      0,
      0.7
    );
  }
  {
    // A long bench of pale stone, gently curved
    const s = (parts.bench = new Sheet(380, 92, { ss: 1.7, snow: 1, side: 8 }));
    s.fill(path('M14 40Q190 74 366 40V58Q190 94 14 58Z'), '#c9bda3', 0, 0, 0.3);
    s.fill(path('M14 40Q190 74 366 40L352 28Q190 58 28 28Z'), '#c0b49a', -4, 0, 0.8);
    for (const x of [74, 134, 192, 250, 308])
      s.ink(path(`M${x} ${52 + 14 * Math.sin((x / 380) * 3.14)}v18`), 1.4, 'rgba(30,20,30,.4)');
    s.fill(path('M12 38Q190 72 368 38Q372 30 354 24Q190 52 26 24Q8 30 12 38Z'), SNOW, 3, 0, 0.75);
    s.line(path('M14 38Q190 71 366 38'), 8, SNOW, 5, 0, 0.9);
  }
  {
    const s = (parts.bollard = new Sheet(36, 84, { ss: 2, snow: 1 }));
    s.fill(path('M12 82L13 18Q18 8 23 18L24 82Z'), '#1d1f26', 0, 0, 0.1);
    for (const y of [26, 62]) s.fill(box(10, y, 16, 5, 2), '#2b2d36', 2, 0, 0.5);
    s.fill(oval(18, 14, 10, 7), SNOW, 4, 0, 0.7);
  }
  {
    // A clipped hedge, far off, with snow along the top
    const s = (parts.hedge = new Sheet(560, 74, { ss: 1.4, snow: 1 }));
    for (let x = 16; x < 548; x += R(8, 15))
      s.fill(oval(x, R(44, 52), R(12, 18), 24), leaf(R), R(-4, 4), R(-0.3, 0.3), 0.2);
    for (let x = 20; x < 540; x += R(18, 30)) heap(s, x, R(26, 31), R(36, 56), 8);
  }
  parts.sign = mapBoard({ post: '#23272e', wood: '#2d3a3a', snow: 15 });
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#24332f', back: '#6a4d38', snow: 9 }, [
    [26, 37, 34, 25, -0.03, '#f6f0e2', 3], [66, 37, 24, 33, 0.05, '#dfe6e6', 4], [96, 38, 20, 20, -0.08, '#ecd591', 1],
    [121, 38, 20, 28, 0.04, '#f0dfb4', 4], [27, 69, 24, 36, 0.05, '#f0dfb4', 5], [57, 76, 28, 25, -0.05, '#f6f0e2', 3],
    [91, 65, 24, 38, 0.02, '#f6f0e2', 5], [121, 73, 19, 27, -0.06, '#dfe6e6', 2]
  ]);
  Object.assign(parts, snowman());
}
function build() {
  minster();
  skyline();
  buildHouses();
  dormers(college, [70, 170, 270, 370, 470, 570]);
  dormers(two, [80, 190]);
  buildParts();
  const O = standIn(things);
  const LIME = { bark: '#5a5048', twig: '#4a403c' },
    lime = birch(760, 760, 5, { ...LIME, thick: 19 }),
    cherry = birch(300, 330, 9, { ...LIME, thick: 7 });
  const tree = (s, x, z, k, o) => O(s, x, z, { k: k * scaleAt(z), sink: 12, sway: 0.0015, bend: 0.03, ...o });
  const trees = [tree(lime, 150, -330, 1), tree(cherry, 420, -380, 1), tree(cherry, 300, -250, 1.05, { flip: 1 })];
  for (const [x, z] of [
    [60, -700],
    [440, -760],
    [880, -760],
    [1700, -640],
    [2000, -700]
  ])
    O(parts.hedge, x, z, { sink: 10 });
  const bollards = [1020, 1110, 1200, 1380, 1470].map(x => O(parts.bollard, x, -206, { k: 0.72, sink: 8 }));
  dial = O(parts.dial, 700, -60, { sink: 12, solid: 1 });
  bench = O(parts.bench, 640, 190, { sink: 34, solid: 1 });
  wall = O(parts.wall, 240, -40, { sink: 14, solid: 1, fog: 0 });
  mail = O(parts.mail, 0, -39, { sink: 0, solid: 1, fog: 0, shadow: false, touch: () => api.onmail && api.onmail() });
  board = O(parts.board, 0, -39, {
    sink: 0,
    solid: 1,
    fog: 0,
    shadow: false,
    touch: () => api.onnotices && api.onnotices()
  });
  sign = standMap(O, parts.sign, 1560);
  post = O(parts.post, 1300, 20, { sink: 18, solid: 1, fog: 0 });
  const PALE = [1.5, 0.97, 0.45];
  flames = [
    new Flame({ sheet: parts.lamp, x: 0, z: 21, high: 50, range: 420, color: PALE, cast: 1, solid: 1, shadow: false }),
    new Flame({
      sheet: parts.bracket,
      x: 0,
      z: -34,
      high: 70,
      range: 300,
      color: [1.3, 0.83, 0.38],
      cast: 1,
      solid: 1,
      shadow: false
    }),
    new Flame({
      sheet: parts.bracket,
      x: college.wx(566),
      z: college.z + 8,
      k: college.k,
      up: 118 * college.k,
      high: 70,
      range: 330,
      color: [0.85, 0.55, 0.25],
      solid: 1,
      shadow: false
    }),
    new Flame({
      sheet: parts.bracket,
      x: two.wx(124),
      z: two.z + 8,
      k: two.k,
      up: 116 * two.k,
      high: 70,
      range: 330,
      color: [0.85, 0.55, 0.25],
      solid: 1,
      shadow: false
    })
  ];
  post.touch = flames[0].touch;
  lamps = [
    (signLamp = mapLamp(sign, {
      sheet: parts.hung,
      k: 0.72,
      py: 6 / 104,
      color: [1.2, 0.77, 0.36]
    }))
  ];
  things.push(...flames, ...houses);
  feet = [
    [post, 0],
    ...mapFeet(sign),
    [dial, 0],
    ...[-150, 0, 150].map(d => [wall, d]),
    ...[-185, 185].map(d => [bench, d]),
    ...[-125, -62, 0, 62, 125].map(d => [bench, d, 0.75]),
    ...trees.map(t => [t, 0]),
    ...bollards.map(t => [t, 0, 0.5])
  ];
}

/* ---------- Visitors ---------- */
// Ordinary coats for damp cold
const LOOKS = [
  {
    long: 1,
    coat: '#2f3a4a',
    coatD: '#242d3a',
    mitten: '#1f2026',
    scarf: '#a8462f',
    hat: '#6d2f2c',
    trouser: '#20242c'
  },
  { coat: '#5a6147', coatD: '#454b37', mitten: '#2a2a2e', scarf: '#c9b48a', hat: '#3a4046', trouser: '#2b3342' },
  {
    long: 1,
    coat: '#6b5140',
    coatD: '#533e31',
    mitten: '#2e2b33',
    scarf: '#56707f',
    hat: '#b9ab92',
    trouser: '#26272d'
  },
  { coat: '#8c3b34', coatD: '#6e2d28', mitten: '#26262c', scarf: '#d3c9b4', hat: '#2c3340', trouser: '#2a2f3a' }
];
// A shopping bag
function bag(x, y, s) {
  s.line(path(`M${x - 6} ${y}Q${x} ${y - 14} ${x + 6} ${y}`), 2, '#5b4a36', 6);
  s.fill(poly([x - 10, y], [x + 10, y], [x + 9, y + 24], [x - 9, y + 24]), '#b79a63', 7, 0, 0.1);
}

// The lamplighter, with a small flame on a long pole. They stop at the lamp on the green, turn it down, and light it
// again
function lamplighter() {
  const s = live('lamplighter', 250, 330),
    look = LOOKS[1],
    lamp = flames[0];
  let up = 0, // from 0 to 1, how far the pole is raised
    here = false;
  const paint = t => {
    // it stands nearly upright in their hand, and slides up through it
    const pole = (x, low) => {
      const y = low - 26, // the hand itself, not what hangs from it
        [tx, ty] = [mix(x + 20, 110, up), mix(y - 190, -162, up)],
        far = 250 / Math.hypot(tx - x, ty - y);
      s.line(path(`M${tx + (x - tx) * far} ${ty + (y - ty) * far}L${tx} ${ty}`), 4, '#8a6a48', 9, 0, 0.4);
      s.line(path(`M${tx} ${ty}l4 -9`), 4.6, '#c79a4a', 9, 0, 0.4); // its brass end
      s.fill(oval(tx + 5, ty - 13, 3.4, 5), '#fff3cf', 10, 0, 0, '#ffd48a');
      s.fill(oval(x, y, 5.5), look.mitten, 10, 0.2);
    };
    s.through([1, 0, 0, 1, 40, 186], () => person(s, here ? 0 : t, look, pole));
  };
  return crossing({
    sheet: s,
    paint,
    z: 34,
    k: 0.9,
    speed: 54,
    hitW: 45,
    hitH: 130,
    tracks: [],
    steps: [[-19, 4]],
    lamp: [150, 230],
    glow: [0.5, 0.34, 0.16],
    reach: 170,
    tone: 0.4,
    stop: {
      at: dir => lamp.x - dir * 30,
      busy(secs) {
        here = secs < 4.6;
        up = ease(clamp(Math.min(secs, 4.6 - secs) / 1.1, 0, 1));
        if (secs > 1.2 && secs < 2.6) lamp.out = 0.1;
        return here;
      }
    }
  });
}
// A hansom cab: one horse, two wheels, and the driver high up behind. A tap makes the driver wave
function cab() {
  const s = live('cab', 420, 240),
    DARK = '#1f2430',
    Y = 232,
    driver = { coat: '#4a4038', coatD: '#372f29', hat: '#23252e', scarf: '#a8462f', mitten: '#2a1c14' };
  const paint = (t, up) => {
    const hand = [mix(32, 26, up), mix(18, -40, up)];
    // the driver, on a seat behind the roof
    s.fill(path('M30 106H64V150L54 156Z'), '#2a3348', 1, 0, 0.3);
    s.line(path('M26 106H66'), 5, DARK, 9, 0, 0.5);
    sitter(s, 48, 64, driver, t, hand);
    // the cab: a rounded back, a roof, and an open front with a low door
    s.fill(path('M62 82H146Q152 84 150 92L140 118L150 158Q146 178 118 180H92Q62 172 58 128Z'), '#2f3a52', 3, 0, 0.15);
    s.fill(path('M120 96H144L134 120L136 146H120Z'), '#6b4a36', 4, 0, 0.1, '#3a2010'); // the seat inside, by its own lamp
    s.fill(box(74, 98, 34, 30, 4), '#ffd9a0', 5, 0, 0, '#c98a44');
    s.ink(box(74, 98, 34, 30, 4), 2.6, '#c79a4a');
    s.line(path('M62 138Q90 150 140 146'), 2.4, '#c79a4a', 5, 0, 0.4);
    s.fill(path('M56 84Q60 72 74 72H142Q156 74 154 84Q104 78 56 84Z'), SNOW, 6, 0, 0.8);
    // the shafts, the step, and the wheel in front of it all
    s.line(path('M110 176Q160 184 200 162L328 154'), 5, '#6d4a2c', 8, 0, 0.4);
    s.line(path('M148 176v14h16'), 4, DARK, 6, 0, 0.4);
    const [x, y, r] = [100, Y - 42, 40];
    s.ink(oval(x, y, r), 5.5, '#8c3b34');
    for (let i = 0; i < 12; i++) {
      const a = t * 1.35 + (i * Math.PI) / 6;
      s.ink(path(`M${x} ${y}l${Math.cos(a) * r} ${Math.sin(a) * r}`), 2.4, '#8c3b34');
    }
    s.fill(oval(x, y, 6), '#c79a4a', 9, 0, 0.3);
    s.fill(box(112, 126, 11, 16, 2), '#fff0c8', 10, 0, 0, '#ffcf80'); // its lamp
    s.ink(box(112, 126, 11, 16, 2), 2, DARK);
    horse(s, 206, Y, t, { hands: [48 + hand[0], 64 + hand[1]] });
  };
  return drawn({ sheet: s, paint, breath: [178, 120], z: -120, k: 0.84, speed: 54, hitW: 190, hitH: 190, lamp: [122, 104], reach: 300, tracks: [6, -6], tone: 1 }); // prettier-ignore
}
// Someone out with a dog, which has to smell everything
function walker() {
  const s = live('dog', 250, 160),
    look = any(LOOKS),
    coat = any(['#6b4a2f', '#3a322e', '#a8855c']);
  const paint = t => {
    s.through([1, 0, 0, 1, 4, 18], () => person(s, t, look, () => {}));
    const y = 158,
      nose = clamp(Math.sin(t * 0.9) * 2.4 - 1, 0, 1),
      hx = 206 + nose * 5,
      hy = y - 45 + nose * 27;
    [150, 160, 184, 193].forEach((x, i) =>
      s.line(
        path(`M${x} ${y - 24}l${Math.sin(t * 11 + (i * Math.PI) / 1.5) * 7} 22`),
        6,
        i % 2 ? coat : '#2b2320',
        i % 2 ? 4 : 1,
        0,
        0.1
      )
    );
    s.line(path(`M146 ${y - 34}Q134 ${y - 44} ${130 + Math.sin(t * 14) * 3} ${y - 54}`), 5, coat, 2, 0, 0.3);
    s.fill(
      path(
        `M143 ${y - 30}Q146 ${y - 43} 170 ${y - 41}Q196 ${y - 44} 199 ${y - 32}Q198 ${y - 20} 184 ${y - 20}Q160 ${y - 17} 148 ${y - 22}Z`
      ),
      coat,
      3,
      0,
      0.4
    );
    s.line(path(`M192 ${y - 34}L${hx} ${hy}`), 12, coat, 4, 0.1, 0.3);
    s.fill(oval(hx + 2, hy - 2, 9, 7.5), coat, 5, 0.2, 0.3);
    s.line(path(`M${hx + 6} ${hy + 1}l11 ${2 + nose * 3}`), 7, coat, 5, 0.3, 0.2);
    s.fill(oval(hx + 18, hy + 3 + nose * 3, 2.6), '#15110f', 7);
    s.line(path(`M${hx - 3} ${hy - 7}l-3 11`), 5, '#2b2320', 7, 0, 0.1);
    s.line(path(`M${hx - 13} ${hy + 1}l4 9`), 3.4, '#a8462f', 7, 0, 0.3);
    s.ink(path(`M100 ${y - 58}Q150 ${y - 50} ${hx - 12} ${hy + 2}`), 1.8, '#a8462f'); // the lead, over its back to the collar
  };
  return crossing({
    sheet: s,
    paint,
    z: 10,
    k: 0.9,
    speed: 50,
    hitW: 105,
    hitH: 120,
    tracks: [],
    steps: [
      [-52, 4],
      [46, 2.2]
    ]
  });
}

/* ---------- The sticker, a luggage label in the shape of the Great East Window ---------- */
const sticker = () => {
  const C = '#f6ead0',
    R = '#a8231d',
    G = '#d9a441',
    outer = 'M150 940V430Q160 170 500 40Q840 170 850 430V940Z',
    inner = 'M192 900V436Q204 200 500 84Q796 200 808 436V900Z',
    arch = (x, y, w, h) =>
      `M${x - w / 2} ${y}V${y - h}Q${x - w / 2} ${y - h - w * 0.5} ${x} ${y - h - w * 0.85}Q${x + w / 2} ${y - h - w * 0.5} ${x + w / 2} ${y - h}V${y}Z`,
    pinnacle = (x, w, top, foot) =>
      `<path d="M${x - w / 2} ${foot}V${top + 62}L${x} ${top}L${x + w / 2} ${top + 62}V${foot}Z"/><path d="M${x - w * 0.7} ${top + 60}h${w * 1.4}v7h${-w * 1.4}z"/>`,
    window = (x, y, w, h) =>
      `<path d="M${x} ${y}h${w}v${h}h${-w}z" fill="#ffd98a" stroke="#231c1a" stroke-width="5"/><path d="M${x + w / 3} ${y}v${h}M${x + (w * 2) / 3} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#231c1a" stroke-width="3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><path d="${inner}"/></clipPath><linearGradient id="stn" x2="0" y2="1"><stop offset="0" stop-color="#0d1536"/><stop offset=".7" stop-color="#34407c"/></linearGradient><radialGradient id="stg"><stop offset="0" stop-color="#fff0c4" stop-opacity=".9"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient></defs>
<path d="${outer}M60 626H940V790H60Z" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/>
<path d="${outer}" fill="${R}"/><path d="M168 922V432Q180 184 500 60Q820 184 832 432V922Z" fill="none" stroke="${G}" stroke-width="5"/><path d="${inner}" fill="${C}"/>
<g clip-path="url(#stk)"><path d="M180 60H820V700H180Z" fill="url(#stn)"/>
<g fill="${C}"><circle cx="330" cy="250" r="3"/><circle cx="290" cy="330" r="4"/><circle cx="660" cy="236" r="4"/><circle cx="716" cy="330" r="3"/><circle cx="640" cy="180" r="3"/><circle cx="380" cy="190" r="3"/><circle cx="752" cy="412" r="3"/><circle cx="246" cy="420" r="3"/></g>
<g fill="#cdbb94"><path d="M392 560V300L500 262L608 300V560Z"/><path d="M300 560V396L392 356V560ZM700 560V396L608 356V560Z" fill="#b5a27c"/>${pinnacle(392, 26, 196, 560)}${pinnacle(608, 26, 196, 560)}${pinnacle(300, 20, 312, 560)}${pinnacle(700, 20, 312, 560)}</g>
<path d="${arch(500, 560, 140, 146)}" fill="#1b2446" stroke="#efe0b8" stroke-width="8"/><path d="M465 560V370M500 560V340M535 560V370M430 520H570M430 470H570M430 420H570" stroke="#a8976f" stroke-width="4"/><path d="${arch(346, 560, 44, 90)}${arch(654, 560, 44, 90)}" fill="#1b2446" stroke="#efe0b8" stroke-width="6"/>
<path d="M180 640Q300 560 400 590Q640 540 820 580V720H180Z" fill="#93a6cf"/>
<path d="M430 640V560H790V640Z" fill="#cbb88f"/><path d="M418 566V486H802V566Z" fill="#efe4c8"/><path d="M418 566V558H802V570H418ZM418 486H802V494H418ZM432 486V566M452 486V566M526 486V566M546 486V566M620 486V566M640 486V566M714 486V566M734 486V566M786 486V566" fill="#231c1a" stroke="#231c1a" stroke-width="7"/>
${window(462, 502, 54, 42)}${window(556, 502, 54, 42)}${window(650, 502, 54, 42)}${window(742, 502, 36, 42)}${window(452, 584, 50, 40)}${window(640, 584, 50, 40)}${window(718, 584, 50, 40)}<path d="M548 640V594Q568 572 588 594V640Z" fill="#2f6fa8" stroke="#8a7a58" stroke-width="6"/>
<path d="M400 494L446 418Q450 410 462 410H820V494Z" fill="#fbfcfd"/><path d="M400 494Q500 506 600 496T820 496V484H406Z" fill="#c8d5e8"/>
<path d="M180 640Q420 606 820 634V720H180Z" fill="#f4f7fb"/>
<circle cx="292" cy="474" r="120" fill="url(#stg)"/><path d="M286 540H298L304 700H280Z" fill="#1b1d24"/><path d="M254 556H330" stroke="#1b1d24" stroke-width="8"/><circle cx="252" cy="556" r="7" fill="${G}"/><circle cx="332" cy="556" r="7" fill="${G}"/>
<path d="M250 426H334L318 536H266Z" fill="#ffe9ae" stroke="#1b1d24" stroke-width="8" stroke-linejoin="round"/><path d="M292 426V536" stroke="#1b1d24" stroke-width="5"/><path d="M292 462q12 20 0 34q-12 -14 0 -34z" fill="#fffdf2"/><path d="M240 428L272 394H312L344 428Z" fill="#1b1d24"/><path d="M252 412Q292 366 332 412Q292 398 252 412Z" fill="#fbfcfd"/><circle cx="292" cy="376" r="8" fill="${G}"/></g>
<path d="M60 626H940L908 708L940 790H60L92 708Z" fill="#17234a"/><path d="M84 640H918L890 708L918 776H84L110 708Z" fill="none" stroke="${G}" stroke-width="4"/>
<path d="M293.4 757.6Q293.4 755.6 295.3 753.3Q299.1 748.7 302.5 742.8L306.3 736.1L262.8 656.4H305.5L326.4 700.5L345.1 667.2Q347.2 663.4 348.7 659.5Q350.1 655.6 352.5 655.6Q355.6 655.6 355.6 658.6Q355.6 660.3 354.2 662.6L304.1 751.9Q303.3 753.4 302.8 754.4L301.6 757Q299.7 760.8 296.5 760.8Q293.4 760.8 293.4 757.6ZM395.2 669.8Q410.6 655 433.8 655Q456.9 655 471.6 669.6Q486.5 684.4 486.5 708Q486.5 731.5 471.2 746.7Q461.6 756 447.6 759.6Q440.7 761.4 431.5 761.4Q422.3 761.4 412.6 757.6Q402.9 753.8 395.7 746.8Q388.4 739.7 384.2 729.6Q379.9 719.6 379.9 707.7Q379.9 695.8 383.9 686.3Q388 676.8 395.2 669.8ZM433.7 660.4Q429.7 660.4 426.2 661V755.5Q429.5 756 433.7 756Q453.3 756 466.7 743Q480.7 729.5 480.7 708Q480.7 687.6 467.5 674Q454.3 660.4 433.7 660.4ZM570.8 724.5 576.8 724.9Q589.7 724.9 598.7 715.9Q607.7 706.9 607.7 693.5Q607.7 675.9 592.2 667.4Q583.7 662.7 574.1 662Q570 661.6 566.4 661.6H561.5Q559.9 661.6 558.7 661.7V760H521.4V656.4Q538.5 656.4 549.2 656.4Q559.8 656.4 563 656.4Q566.2 656.5 568.7 656.6Q571.3 656.7 573.5 656.9Q576.7 657.2 582.6 658.3Q588.5 659.4 594.3 662.4Q600.1 665.5 604.2 670.1Q613.2 679.7 613.2 693.1Q613.2 706.2 604.9 716.3Q596.3 726.7 582 729.7Q588.8 750.8 599.4 754.9Q602.6 756.1 605.8 756.1L611.6 754.7Q614.3 754.7 614.3 757.5Q614.3 761.4 605.3 761.4Q598.7 761.4 593.2 757.7Q584.6 752.6 578.6 737.8L576.5 732.6Q576 731.4 575.6 731.1Q575.2 730.8 574.2 730.8Q573.2 730.8 572.4 730.9L570.7 731Q567.8 731 566.7 729.9Q565.6 728.8 565.6 727.6Q565.6 724.5 570.8 724.5ZM645.3 656.4H682.7V686.7L708.8 667Q714.2 662.8 716.7 660.2Q719.2 657.5 719.9 657Q720.5 656.4 721 656.1Q721.9 655.6 723.2 655.6Q724.6 655.6 725.4 656.3Q726.2 657.1 726.2 658Q726.2 658.9 726 659.5Q725.7 660.2 725.1 661Q723.6 662.7 719.5 665.9L703.1 678.3L730.6 745.5Q731.4 747.4 732.1 748.9L733.3 751.5L734.6 754Q735.1 755 735.5 756Q735.9 756.9 735.8 757.8Q735.7 758.7 735.3 759.4Q734.2 761 732.8 761Q730.7 761 729.7 759.9Q728.4 758.2 727.7 756.3L726.4 752.2Q725.7 750.1 724.6 747.3L698.1 682.1L682.7 693.8V760H645.3Z" fill="${C}"/><path d="M340.9 813.6H362.9V819.8H347.2V826.7H361.1V832.8H347.2V839.8H363.6V846H340.9ZM415.2 847.3 390.6 825.1 392.5 826.2 392.6 846H386.2V812.3H386.4L410.4 834.4L409 833.8L408.9 813.6H415.3V847.3ZM466 842.7Q465.4 843.4 464.2 844Q462.9 844.6 461.3 845.2Q459.7 845.7 458 846Q456.4 846.4 454.9 846.4Q450.9 846.4 447.7 845.2Q444.6 844 442.3 841.9Q440.1 839.8 438.9 837Q437.7 834.1 437.7 830.7Q437.7 826.3 439.1 823Q440.4 819.7 442.7 817.6Q445 815.4 448 814.3Q451 813.3 454.3 813.3Q457.5 813.3 460.1 813.9Q462.7 814.6 464.5 815.6L462.4 821.6Q461.6 821.1 460.3 820.7Q459 820.3 457.6 820Q456.2 819.7 455.2 819.7Q452.5 819.7 450.5 820.3Q448.5 821 447.1 822.3Q445.7 823.6 445 825.6Q444.3 827.6 444.3 830.2Q444.3 832.4 445.1 834.3Q445.9 836.1 447.3 837.4Q448.8 838.7 450.7 839.3Q452.7 840 455 840Q456.4 840 457.6 839.8Q458.7 839.6 459.5 839.1V835.2H453.9V829.1H466ZM489.2 813.6H495.6V839.8H510.8V846H489.2ZM529.8 846 544.4 812.3H544.7L559.3 846H551.9L542.6 822.3L547.2 819.2L536.1 846ZM539.8 834.3H549.5L551.7 839.7H537.8ZM609 847.3 584.5 825.1 586.4 826.2 586.5 846H580V812.3H580.3L604.3 834.4L602.9 833.8L602.8 813.6H609.2V847.3ZM633.6 846V813.6H643.3Q648.1 813.6 651.6 815.1Q655 816.5 657.1 818.9Q659.2 821.4 660.2 824.4Q661.1 827.3 661.1 830.4Q661.1 834 659.8 836.9Q658.5 839.8 656.3 841.8Q654 843.8 651.1 844.9Q648.1 846 644.8 846ZM640 839.8H643.7Q646.2 839.8 648.1 839.2Q650.1 838.6 651.6 837.3Q653 836.1 653.8 834.2Q654.5 832.4 654.5 829.9Q654.5 826.8 653.5 824.8Q652.5 822.8 650.9 821.7Q649.4 820.6 647.8 820.1Q646.3 819.7 645.2 819.7H640Z" fill="${R}"/><path d="M308.3 872.4H313V891.5H324V896H308.3ZM339 887.3Q339 888.4 339.7 889.4Q340.3 890.5 341.4 891.1Q342.5 891.7 343.8 891.7Q345.3 891.7 346.4 891.1Q347.5 890.5 348.2 889.4Q348.8 888.4 348.8 887.3V872.4H353.4V887.4Q353.4 890 352.1 892Q350.9 894 348.7 895.1Q346.5 896.3 343.8 896.3Q341.2 896.3 339.1 895.1Q336.9 894 335.6 892Q334.3 890 334.3 887.4V872.4H339ZM365 896V871.5H365L378.1 890L376.2 889.6L389.2 871.5H389.3V896H384.6V882L384.9 884.4L377 895.7H376.9L368.7 884.4L369.5 882.1V896ZM401.4 872.4H406V896H401.4ZM450.4 886.2Q450.4 884.7 451.1 883.5Q451.8 882.3 453 881.6Q454.2 880.9 455.6 880.9Q457.1 880.9 458.3 881.6Q459.5 882.3 460.2 883.5Q461 884.7 461 886.2Q461 887.7 460.2 888.9Q459.5 890.1 458.3 890.8Q457.1 891.5 455.6 891.5Q454.2 891.5 453 890.8Q451.8 890.1 451.1 888.9Q450.4 887.7 450.4 886.2ZM510 896.3Q508.1 896.3 506.3 895.6Q504.5 894.8 503.5 893.9L505.9 890.1Q506.5 890.8 507.6 891.3Q508.6 891.8 509.6 891.8Q510.4 891.8 511 891.5Q511.7 891.1 512 890.5Q512.4 889.9 512.4 888.9Q512.4 887.9 512 887.1Q511.6 886.4 510.9 885.9Q510.1 885.5 509.1 885.5Q508.1 885.5 507.2 885.8Q506.3 886 505.1 886.7H505.1V874.8H515.7V879.3H509.1V882.7L508.5 881.7Q509 881.7 509.4 881.6Q509.8 881.6 510.2 881.6Q512.5 881.6 514 882.6Q515.6 883.6 516.4 885.2Q517.2 886.8 517.2 888.8Q517.2 890.9 516.3 892.6Q515.3 894.3 513.7 895.3Q512 896.3 510 896.3ZM525.1 891.4V891.3L538.7 874.5H538.7V887.8H541.2V891.4H538.7V896H534V891.4ZM534.3 884.7 531.8 888 531.4 887.8H534V884.5ZM549.2 877.7Q549.2 876.7 549.7 875.8Q550.2 875 551.1 874.5Q552 874 553 874Q554.1 874 554.9 874.5Q555.7 875 556.2 875.8Q556.7 876.7 556.7 877.7Q556.7 878.7 556.2 879.6Q555.7 880.4 554.9 880.9Q554.1 881.4 553 881.4Q552 881.4 551.1 880.9Q550.2 880.4 549.7 879.6Q549.2 878.7 549.2 877.7ZM553 879.1Q553.6 879.1 554 878.7Q554.4 878.3 554.4 877.8Q554.4 877.2 554 876.8Q553.6 876.4 553 876.4Q552.5 876.4 552.1 876.8Q551.7 877.2 551.7 877.8Q551.7 878.3 552.1 878.7Q552.5 879.1 553 879.1ZM587.8 897 570 880.8 571.4 881.6 571.4 896H566.7V871.5H566.9L584.4 887.6L583.4 887.1L583.3 872.4H588V897ZM631.4 874.8H637.8V896H633.1V879.3H631.4ZM647.5 877.7Q647.5 876.7 648 875.8Q648.5 875 649.4 874.5Q650.3 874 651.3 874Q652.3 874 653.2 874.5Q654 875 654.5 875.8Q655 876.7 655 877.7Q655 878.7 654.5 879.6Q654 880.4 653.2 880.9Q652.3 881.4 651.3 881.4Q650.3 881.4 649.4 880.9Q648.5 880.4 648 879.6Q647.5 878.7 647.5 877.7ZM651.3 879.1Q651.9 879.1 652.3 878.7Q652.7 878.3 652.7 877.8Q652.7 877.2 652.3 876.8Q651.9 876.4 651.3 876.4Q650.8 876.4 650.4 876.8Q650 877.2 650 877.8Q650 878.3 650.4 878.7Q650.8 879.1 651.3 879.1ZM663 872.6H668.5L673.5 887.4L672.7 887.1L677.1 876.2L679.3 882.5L672.5 897.1ZM674.8 872.6H679.4L685.2 886.9L684.4 886.8L688.7 872.6H693.7L684.6 897Z" fill="#17234a"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'york',
  name: 'York, England',
  picture: 'A snowy green beside York Minster at night, with old houses and old gas lanterns.',
  about: {
    text: 'This is College Green, beside York Minster. To see more of it, start here:',
    links: [['Photos of College Street', 'https://commons.wikimedia.org/wiki/Category:College_Street,_York']]
  },
  sticker,
  stickerSays:
    'An arched sticker that says York, England: the Minster at night, an old timbered building with its upper floor jutting out, and a lit gas lantern.',
  notices,
  board: { frame: '#1d2b27', wood: '#6a4d38', pin: '#b3201c' },
  focus: 900,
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
    minsterX = v.x + v.w * (n ? 0.4 : 0.29);
    minsterK = n ? 0.62 : 0.54; // clear of the buttons
    at(wall, n ? 0.16 : 0.14, n ? 0 : -30, n ? 0.92 : 1);
    const on = (t, dx, up) => Object.assign(t, { x: wall.x + dx * wall.k, z: wall.z + 1, k: wall.k, up: up * wall.k });
    on(mail, n ? -66 : -110, 6);
    on(board, n ? 106 : 70, 36);
    on(flames[1], n ? -4 : -20, 92);
    at(dial, n ? 0.55 : 0.375, n ? -110 : -70);
    at(bench, n ? 0.3 : 0.33, n ? 250 : 170, 0.95);
    at(post, n ? 0.66 : 0.575, 20);
    Object.assign(flames[0], { x: post.x, z: post.z + 1, k: post.k, up: 280 * post.k - 18 });
    at(sign, n ? 0.86 : 0.88, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    drawStar();
    draw(parts.minster, minsterX, 456, { k: minsterK, px: 0.5, py: 740 / 760, em: 1, fog: 0.2, sz: -1000 });
    draw(far, 960, 180, { py: 0, sz: -990, fog: 0.45 });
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
    m.amb = [0.026, 0.03, 0.062];
    m.moon = [0.032, 0.038, 0.07];
    m.fog = [0.03, 0.034, 0.06];
    m.s0 = [0.006, 0.008, 0.026];
    m.s1 = [0.04, 0.042, 0.085];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { carry: bag, glow: 0 }) },
    lamplighter: { odds: 3, start: lamplighter },
    cab: { odds: 3, start: cab },
    dog: { odds: 3, start: walker },
    shed: { odds: 2, start: () => slideOff(houses) },
    tree: { odds: 1.6, start: () => sift(things) },
    star: { odds: 1.2, start: shootingStar }
  }
};
