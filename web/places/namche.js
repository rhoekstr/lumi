// A village in Nepal on the terraces of a bowl in the mountainside, seen from its rim on a clear night after snow. The
// lights are below, and a wall of rock and ice fills the sky across the valley. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, any, clamp, ease, mix, scaleAt } from '../engine/stage.js';
import { scenery, standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { surf } from '../engine/snowfield.js';
import { api } from '../engine/engine.js';
import { did } from '../engine/did.js';
import { Flame, putOut, relight } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { haze, peaks, ridge } from '../kit/hills.js';
import { House, endLine, longWall, plaster, slideOff, smoke } from '../kit/house.js';
import { hungLantern } from '../kit/lantern.js';
import { crossing, handsUp, live, pausing, person, visit } from '../kit/people.js';
import {
  boardLegs,
  lampPole,
  mapBoard,
  mapFeet,
  mapLamp,
  noticeBoard,
  poleLight,
  standBoard,
  standMap
} from '../kit/props.js';
import { byHeadTorch } from '../kit/sledge.js';
import { Sleeper } from '../kit/sleeper.js';
import { cloudBank } from '../kit/sky.js';
import { block, cap, fieldstone } from '../kit/solid.js';
import { dice } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { birch, farSpruce, pine, sift } from '../kit/trees.js';
import notices from './namche-notices.js';

let far, bowl, cloud, feet, rock, pole, wallBulb, mail, board, sign, signLamp, sleeper;
let houses = [],
  terraces = [], // the lit windows of the village, one sheet for each terrace
  things = [],
  lamps = [],
  flames = [];
const parts = {};
const WOOD = '#5a4334',
  BLUE = '#2f6f9e',
  GREEN = '#3f7d5e',
  BULBS = ['#e8a04e', '#ffc878', '#ffe6b0'],
  STONES = ['#8a8788', '#7a787e', '#96918e', '#6e6d76'];

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [1036, -620],
    [1030, -420],
    [1000, -270]
  ],
  [
    [-100, -210],
    [420, -230],
    [1000, -270],
    [1420, -240],
    [2020, -200]
  ],
  [
    [1000, -270],
    [1080, -30],
    [1010, 280],
    [1060, 1150]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.6 + drifts(houses, x, z) * 0.45 + mounds(feet, x, z) * 0.7;

/* ---------- Across the valley ---------- */
// One broad mountain, and the far rim of the bowl in front of it, with pines
function mountain() {
  const R = dice(71);
  far = new Sheet(2080, 520, { ss: 1.1 });
  peaks(far, [[-20, 330], [90, 268], [180, 286], [300, 214], [390, 150], [450, 168], [560, 96], [640, 112], [740, 52], [830, 70], [900, 28], [985, 46], [1080, 20], [1160, 58], [1250, 44], [1350, 104], [1440, 92], [1560, 170], [1660, 158], [1790, 230], [1900, 262], [2100, 330]], R); // prettier-ignore
  // ribs of bare rock, where it is too steep for snow
  for (let i = 0; i < 90; i++) {
    const x = R(300, 1740),
      y = 118 + Math.abs(x - 1040) * 0.24 + R(0, 120),
      lean = R(-10, 14);
    far.wash(path(`M${x} ${y}l${R(3, 8)} ${R(6, 14)}l${lean} ${R(16, 40)}l${R(-9, -3)} ${R(-14, -4)}z`), `rgba(66,74,118,${R(0.16, 0.42)})`); // prettier-ignore
  }
  const rim = ridge(far, 262, [[200, 246], [460, 268], [760, 292], [1040, 300], [1320, 284], [1640, 254], [1880, 232], [2090, 226]], '#4b5684', 0, R); // prettier-ignore
  for (let x = 10; x < 2075; x += R(6, 17)) if (R() < 0.85) far.fill(farSpruce(x, rim(x) + R(4, 12), R(18, 38), R), '#2b3560', -990, 0, 0.3); // prettier-ignore
  haze(far, 400, 0.5);
  cloud = cloudBank(R);
}

/* ---------- The village ---------- */
// Seen from above, a terrace that runs round the bowl is the far half of an oval. Each is
// [half its width, the middle, its top], as they step down to the bottom of the bowl
const RINGS = [
  [1240, 330, 96],
  [1090, 344, 134],
  [950, 356, 172],
  [800, 364, 212],
  [640, 370, 250],
  [470, 374, 286]
];
const ring = ([r, base, top], x) => base - (base - top) * Math.sqrt(Math.max(0, 1 - ((x - 1040) / r) ** 2));
const ROOFS = ['#9c4038', '#3f7d6a', '#3c6c98', '#8a4a3c', '#5b6470'];
function village() {
  const R = dice(83);
  bowl = new Sheet(2080, 378, { ss: 1.1 });
  parts.terraces = terraces = RINGS.map(() => ({ sheet: new Sheet(2080, 378, { ss: 0.9 }) }));
  // the top of a terrace from one side to the other, `by` further down
  const across = Array.from({ length: 131 }, (_, i) => i * 16),
    edge = (r, by) => across.map(x => `${x} ${(ring(r, x) + by).toFixed(1)}`).join('L');
  // every terrace is a wall of loose stone with a white field on top, and there are narrow ones between the wide ones
  const steps = RINGS.flatMap((r, i) => {
    const next = RINGS[i + 1];
    return next ? [0, 0.36, 0.7].map(t => r.map((v, j) => mix(v, next[j], t))) : [r];
  });
  steps.forEach((r, i) => {
    bowl.fill(path(`M0 378L${edge(r, 0)}V378Z`), i % 2 ? '#a9b6dc' : '#b4c0e2', -960, 0, 0.7);
    bowl.a.save();
    bowl.a.setLineDash([R(90, 260), R(6, 30), R(40, 160), R(4, 18)]);
    bowl.ink(path(`M${edge(r, 5 + i * 0.12)}`), 2.4 + i * 0.16, 'rgba(48,50,88,.62)');
    bowl.a.restore();
  });
  RINGS.forEach((r, i) => {
    const glow = terraces[i].sheet,
      near = 0.62 + i * 0.13,
      z = -950 + i;
    // more houses toward the middle, and more on the lower terraces
    const spots = [];
    for (let x = 1040 - r[0] * 0.92; x < 1040 + r[0] * 0.92; x += R(34, 60) * near)
      if (R() < (0.34 + i * 0.13) * (1.15 - Math.abs(x - 1040) / (r[0] * 1.25))) spots.push(x);
    for (const x of spots) {
      const foot = ring(r, x) + R(4, 15) * near,
        [w, h, deep] = [R(38, 74) * near, R(20, 32) * near * (1 - i * 0.05), R(11, 16) * near * (1 + i * 0.16)],
        [left, top] = [x - w / 2, foot - h],
        roof = ROOFS[(R() * 5) | 0];
      if (left < -20 || left > 2060) continue;
      for (const t of terraces.slice(0, i + 1)) t.sheet.cut(box(left - 3, top - deep - 3, w + 7, h + deep + 3)); // the lights behind it
      bowl.fill(box(left, top, w, h), ['#8b8794', '#a5a0a6', '#79788c'][(R() * 3) | 0], z, 0, 0.05);
      // the roof from above, white, with its own color left along the edge
      bowl.fill(poly([left - 3, top + 3], [left + 5, top - deep], [left + w - 2, top - deep], [left + w + 4, top + 3]), roof, z, 0, 0.5); // prettier-ignore
      bowl.fill(poly([left - 1, top - 0.5], [left + 5, top - deep - 2], [left + w - 2, top - deep - 2], [left + w + 2, top - 0.5]), '#c9d3ee', z + 0.1, 0, 0.8); // prettier-ignore
      const floors = h > 25 * near ? 2 : 1,
        cold = R() < 0.12;
      for (let f = 0; f < floors; f++)
        for (let u = left + 5 * near; u < left + w - 6 * near; u += 8.4 * near) {
          const q = box(u, top + (5 + f * 11.5) * near, 4.6 * near, 6 * near, 0.4);
          bowl.wash(q, '#34344e');
          if (R() < 0.62) glow.fill(q, '#34344e', z + 0.2, 0, 0, cold ? '#dfe8ff' : '#ffb04e');
        }
    }
  });
  // the first steps of the way down, in the gap of the wall
  for (const [y, w] of [[330, 34], [338, 39], [348, 45], [361, 52]]) {
    bowl.fill(path(`M${1116 - w} ${y}Q1116 ${y - 5} ${1116 + w} ${y}L${1118 + w} ${y + 7}Q1116 ${y + 3} ${1114 - w} ${y + 7}Z`), '#c9d3ee', -930, 0, 0.8); // prettier-ignore
    bowl.ink(path(`M${1114 - w} ${y + 8}Q1116 ${y + 4} ${1118 + w} ${y + 8}`), 2.4, 'rgba(40,42,84,.6)');
  }
}
// Which terrace a finger is on, if it is on one. The sheet starts 80 to the left of the stage, and `LOW` below its top
const LOW = 206;
const terraceAt = (x, y) => terraces.filter((_, i) => ring(RINGS[i], x + 80) < y - LOW + 26).at(-1);
// Puts one out. Never the whole village at once: with more than three dark, the one that has waited longest comes back
function dim(t) {
  const dark = terraces.filter(q => q.out > 0 && q !== t).sort((a, b) => a.out - b.out);
  if (dark.length > 2) dark[0].out = 0;
  putOut(t);
  return { step: () => false }; // over at once, so that another can follow
}

/* ---------- The houses ---------- */
// Gray cut stone in rows, with the long side toward us
function cut(house, s, R) {
  const { w, hh, z } = house,
    P = (u, v) => house.pt(u, v);
  longWall(house, s);
  for (let v = 0; v < hh; v += 12) {
    for (let u = -R(26); u < w; ) {
      const long = R(18, 38),
        [a, b] = [Math.max(0, u), Math.min(w, u + long)];
      if (b > a + 3) s.fill(box(...P(a + 0.7, v + 11.4), b - a - 1.4, 10.6, 1), STONES[(R() * 4) | 0], z, 0, R(0, 0.16));
      u += long;
    }
    s.ink(endLine(house, v), 1, 'rgba(14,14,30,.3)');
  }
}
// White panels under the windows, and the ledge over the door on the ends of its beams
function trims(s, at, z) {
  const { win, col, door } = this;
  for (const [u, v, w] of win) {
    s.fill(box(...at(u - 5, v - 5), w + 10, 13, 1), col.frame, z + 3, 0, 0.1);
    s.fill(box(...at(u, v - 8), w / 2 - 2, 7, 0.5), '#e9e4d8', z + 4, 0, 0.1);
    s.fill(box(...at(u + w / 2 + 2, v - 8), w / 2 - 2, 7, 0.5), '#e9e4d8', z + 4, 0, 0.1);
  }
  const [x, y] = at(door - 14, 122);
  for (let i = 0; i < 6; i++) s.fill(box(x + 4 + i * 12.5, y + 7, 7, 8, 1), WOOD, z + 6, 0, 0.1);
  s.fill(box(x, y, 76, 8, 1), '#6d5140', z + 8, 0, 0.5);
  s.fill(path(`M${x - 2} ${y + 2}Q${x + 12} ${y - 8} ${x + 38} ${y - 7}T${x + 78} ${y + 2}Z`), SNOW, z + 9, 0, 0.8);
}
// A house where a knock brings somebody to the door with something hot to drink. Neighbors still come and go here too
const STAY = 5.5; // seconds they hold it out
class Welcome extends House {
  host = 0;
  aside = 0; // how far along the wall they walk to be seen, where the map board stands before the door
  knock() {
    if (this.open) return;
    this.host = STAY;
    did('welcome');
  }
  tick(dt) {
    super.tick(dt);
    this.host = Math.max(0, this.host - dt);
    this.out = ease(clamp(Math.min((STAY - this.host) * 1.8 - 0.4, this.host * 1.6), 0, 1)); // how far they have come
    if (this.ajar) this.host = Math.min(this.host, 0.6); // a neighbor wants to come in
    if (this.host) this.open = Math.max(this.open, 0.95 * ease(Math.min(1, (STAY - this.host) * 2, this.host * 1.4)));
  }
  extra() {
    super.extra();
    if (!this.host || !this.out) return;
    const s = live('host', 150, 146),
      x = this.wx(this.door + 28 + this.aside * this.out),
      k = this.k * 0.82;
    s.clear();
    if (this.aside) s.wash(oval(70, 137, 25, 5), 'rgba(34,26,66,.45)');
    person(s, this.aside && this.out < 1 ? this.out * 3 : 0, LOOKS[2], (cx, cy) => {
      s.fill(path(`M${cx - 6} ${cy - 44}h21l-4 19h-13z`), '#e9e2d2', 8, 0.1, 0.2); // a cup, held up
      s.fill(oval(cx + 4.5, cy - 44, 10.5, 3), '#c98f63', 9, 0, 0.8);
    });
    draw(s, x, this.y + ((this.aside ? 15 : 3) * this.out - 4) * this.k, { k, px: 66 / 150, py: 136 / 146, sz: this.z + 8, z: this.z + 8, flip: this.flip, al: Math.min(1, this.out * 2), fog: 0.2 }); // prettier-ignore
    smoke(x + (this.flip ? -1 : 1) * 37 * k, this.y - 74 * k, k * 0.24 * this.out, 5, 0.5 * this.lit);
  }
}
function buildHouses() {
  const rows = (us, ...ups) => ups.flatMap(v => us.map((u, i) => [u, v, 38, 40, i % 2])), // every other light stays off the snow
    more = { long: 1, glass: BULBS, adorn: trims, snow: 11, sag: 0.35 };
  houses = [
    new Welcome({
      x: 96, z: -360, w: 340, side: 130, hh: 196, gable: 50, ...more,
      walls: cut,
      door: 226,
      col: { front: '#77757c', side: '#5d5c68', frame: BLUE, trim: '#27567c', roof: '#a5463c', door: '#7a4030' },
      win: rows([20, 88, 156, 288], 122).concat(rows([20, 88, 156], 38)),
      sideWin: [[0.32, 48, 0.28, 40], [0.32, 128, 0.28, 40]]
    }),
    new Welcome({
      x: 1772, z: -340, flip: 1, w: 350, side: 130, hh: 190, gable: 50, ...more,
      walls: plaster,
      door: 236,
      col: { front: '#cfcac6', side: '#8f8b98', frame: GREEN, trim: '#2f5f48', roof: '#3a6a94', door: '#6a3a2c', foot: '#77757c', post: '#c2bdba' },
      win: rows([16, 80, 152, 224, 292], 134).concat(rows([16, 80, 152], 36)),
      sideWin: [[0.3, 44, 0.3, 40]]
    }),
    // an older, lower one of field stone, with its wood under the eaves
    new House({
      x: 560, z: -540, w: 190, side: 110, hh: 104, gable: 46, ...more,
      walls(house, s, R) {
        cut(house, s, R);
        fieldstone(s, (u, v) => house.pt(u, v), house.w, house.hh, house.z, R, STONES);
      },
      door: 112,
      adorn: null,
      col: { front: '#6d6a72', side: '#57555f', frame: '#8a5a34', trim: WOOD, roof: '#6a7078', door: BLUE },
      win: [[28, 40, 38, 36]]
    })
  ]; // prettier-ignore
}

/* ---------- Things in the yard ---------- */
function buildParts() {
  const R = dice(47);
  parts.hung = hungLantern();
  parts.pole = lampPole(R);
  {
    // a bulb over a door, under a round of tin
    const s = (parts.wallBulb = new Sheet(70, 60, { ss: 2.4, snow: 1 }));
    s.line(path('M35 6V22'), 3, '#2c2a2e', 1);
    s.fill(path('M12 34Q16 18 35 17Q54 18 58 34Z'), '#5d6a72', 3, 0, 0.4);
    s.fill(oval(35, 37, 7, 8), '#8f8a80', 2, 0, 0, '#ffd890');
    s.fill(path('M14 28Q18 12 35 11T56 28Q35 18 14 28Z'), SNOW, 4, 0, 0.8);
  }
  {
    // the low stone wall along the edge
    const s = (parts.wall = new Sheet(1120, 96, { ss: 1.3, snow: 1 }));
    s.fill(box(6, 34, 1108, 60), '#5f5e68', 0, 0, 0.05);
    fieldstone(s, (u, v) => [6 + u, 92 - v], 1108, 56, 0, R, STONES);
    cap(s, 6, 36, 1108, 16, 11, 2, R);
  }
  {
    // a pillar of stones, one to each side of the gap where the way goes down to the village
    const s = (parts.pier = new Sheet(90, 170, { ss: 1.4, snow: 1 }));
    block(s, 14, 36, 50, 130, 16, '#5f5e68');
    fieldstone(s, (u, v) => [14 + u, 164 - v], 50, 126, 1, R, STONES);
    cap(s, 10, 36, 58, 18, 15, 3, R);
  }
  {
    // a wooden box for letters, on a short pillar of stones
    const s = (parts.mail = new Sheet(100, 164, { ss: 2.4, snow: 1 }));
    block(s, 20, 92, 48, 68, 20, '#6b6972', -1);
    fieldstone(s, (u, v) => [20 + u, 160 - v], 48, 66, 0, R, STONES);
    block(s, 14, 40, 58, 52, 20, '#8a5a38', 1);
    for (const y of [57, 74]) s.ink(path(`M15 ${y}H71`), 1.3, 'rgba(30,14,8,.5)');
    s.fill(box(26, 54, 34, 5, 1), '#1e1716', 3);
    s.fill(box(22, 49, 42, 5, 1), BLUE, 3, 0, 0.3);
    cap(s, 14, 40, 58, 20, 12, 4, R);
  }
  {
    // a big rock that was here before the houses, with no mark on it
    const s = (parts.rock = new Sheet(230, 150, { ss: 1.7, snow: 1 }));
    s.fill(poly([12, 146], [18, 104], [38, 74], [58, 66], [82, 40], [120, 34], [156, 44], [172, 66], [204, 82], [212, 112], [220, 146]), '#6d6c78', 0, -0.1, 0.2); // prettier-ignore
    s.wash(poly([120, 34], [156, 44], [172, 66], [160, 98], [176, 146], [118, 146], [128, 92]), 'rgba(14,14,40,.3)');
    s.wash(poly([172, 66], [204, 82], [212, 112], [220, 146], [176, 146], [160, 98]), 'rgba(14,14,40,.48)');
    s.wash(poly([38, 74], [58, 66], [72, 100], [50, 146], [12, 146], [18, 104]), 'rgba(210,216,240,.12)');
    for (let i = 0; i < 16; i++) s.ink(path(`M${R(24, 190)} ${R(70, 140)}l${R(-16, 16)} ${R(6, 24)}`), 1.4, 'rgba(16,16,34,.35)');
    s.fill(path('M30 84Q34 66 56 58Q72 32 118 26Q152 28 164 48Q172 60 186 66Q206 72 210 92Q190 80 174 80Q160 60 138 58Q112 60 92 58Q70 74 58 76Q42 76 30 84Z'), SNOW, 6, 0, 0.8);
  }
  parts.board = noticeBoard({ wood: WOOD, back: '#97805f', snow: 9 });
  parts.legs = boardLegs('#4b382c', R);
  parts.sign = mapBoard({ post: '#4b382c', wood: '#7c5e46', snow: 13 });
  parts.pine = pine(230, 420, 9, { bare: 0.3 });
  parts.bare = birch(260, 400, 5, { bark: '#6f6158', twig: '#4c403c', thick: 11 });
  Object.assign(parts, snowman());
}

/* ---------- The dog ---------- */
const FUR = '#a98259',
  DEEP = '#5b463a',
  PALE = '#f0d6ac';
// Curled up tight, with its chin on its hind leg and its tail over its nose
function asleep(s, x, snow) {
  const body = path(`M${x - 56} 90Q${x - 58} 60 ${x - 20} 53Q${x + 16} 48 ${x + 42} 64Q${x + 60} 80 ${x + 48} 100Q${x} 116 ${x - 44} 106Q${x - 56} 102 ${x - 56} 90Z`); // prettier-ignore
  s.fill(body, FUR, 1, 0, 0.5);
  s.within(body, () => s.wash(path(`M${x - 54} 78Q${x - 46} 54 ${x - 6} 49Q${x + 30} 50 ${x + 50} 74Q${x + 20} 64 ${x - 10} 68Q${x - 40} 70 ${x - 54} 78Z`), 'rgba(40,28,26,.62)')); // prettier-ignore
  s.fill(oval(x - 27, 88, 27, 19, -0.2), FUR, 2, -0.1, 0.45);
  s.ink(path(`M${x - 48} 80Q${x - 28} 62 ${x - 4} 82`), 2.2, 'rgba(60,34,20,.55)'); // its hip
  for (let i = 0; i < 12; i++) s.ink(path(`M${x - 46 + i * 7} ${74 + ((i * 7) % 4) * 6}q6 2 6 8`), 1.5, i % 2 ? 'rgba(255,236,208,.25)' : 'rgba(70,40,24,.22)'); // prettier-ignore
  if (snow > 0.15) s.line(path(`M${x - 40} 60Q${x - 20} 54 ${x + 4} 54T${x + 32} 61`), 8 * snow, SNOW, 3, 0, 0.8);
  s.line(path(`M${x + 40} 78Q${x + 46} 92 ${x + 32} 98`), 22, FUR, 3, 0.2, 0.3); // the neck bends round
  for (const [u, v] of [[33, 74], [17, 72]]) s.fill(path(`M${x + u - 7} ${v + 4}Q${x + u + 2} ${v - 16} ${x + u + 9} ${v - 14}Q${x + u + 11} ${v - 2} ${x + u + 6} ${v + 7}Z`), DEEP, 6, 0, 0.35); // prettier-ignore
  s.fill(oval(x + 24, 85, 18, 14, 0.25), DEEP, 7, 0, 0.45);
  s.fill(path(`M${x + 20} 80Q${x + 4} 82 ${x - 5} 92Q${x - 5} 101 ${x + 6} 101Q${x + 20} 100 ${x + 25} 92Z`), PALE, 8, 0, 0.35);
  s.fill(oval(x - 4, 93, 4.4, 3.6), '#17100e', 9, 0, 0.4);
  s.ink(path(`M${x + 14} 81q5 4 9 0`), 2.2, PALE);
  s.line(path(`M${x - 50} 96Q${x - 34} 110 ${x - 2} 106`), 15, FUR, 9, 0, 0.45);
  s.line(path(`M${x - 14} 107L${x + 6} 105`), 13, PALE, 10, 0, 0.45);
}
// `up` goes from 0 to 1 as it wakes and lifts its head
function curled(s, up, jolt, snow) {
  const x = 80 + jolt;
  if (up < 0.35) return asleep(s, x, snow);
  const [hx, hy] = [mix(112, 122, up) + jolt * 1.6, mix(79, 56, up)],
    beat = up * (6 + Math.abs(jolt) * 2);
  const body = path(`M${x - 60} 90Q${x - 60} 62 ${x - 24} 55Q${x + 12} 50 ${x + 38} 62Q${x + 58} 74 ${x + 52} 96Q${x + 2} 114 ${x - 46} 104Q${x - 60} 100 ${x - 60} 90Z`); // prettier-ignore
  s.fill(body, FUR, 1, 0, 0.5);
  s.within(body, () => s.wash(path(`M${x - 56} 78Q${x - 50} 56 ${x - 6} 50Q${x + 30} 52 ${x + 44} 72Q${x} 84 ${x - 56} 78Z`), 'rgba(40,28,26,.45)')); // prettier-ignore
  s.ink(path(`M${x - 22} 68Q${x - 50} 78 ${x - 38} 98`), 2, 'rgba(60,34,20,.4)'); // the curve of its hip
  for (let i = 0; i < 16; i++) s.ink(path(`M${x - 48 + i * 6} ${66 + ((i * 7) % 4) * 6}q6 2 6 8`), 1.5, i % 2 ? 'rgba(255,236,208,.22)' : 'rgba(70,40,24,.2)'); // prettier-ignore
  if (snow > 0.15) s.line(path(`M${x - 44} 61Q${x - 22} 53 ${x + 2} 53T${x + 28} 59`), 8 * snow, SNOW, 3, 0, 0.8);
  // a thick neck, with the ruff paler underneath
  s.line(path(`M${x + 18} 82Q${x + 34} 74 ${hx - 4} ${hy + 8}`), 34, FUR, 3, 0.1, 0.35);
  s.line(path(`M${x + 40} 98Q${hx + 6} ${hy + 30} ${hx + 2} ${hy + 16}`), 16 * up, PALE, 4, 0.2, 0.2);
  for (const [u, z] of [[-13, 4], [2, 7]]) s.fill(path(`M${hx + u - 3} ${hy - 7}L${hx + u + 3} ${hy - 20}Q${hx + u + 11} ${hy - 16} ${hx + u + 11} ${hy - 6}Z`), DEEP, z, 0, 0.3); // prettier-ignore
  s.fill(oval(hx, hy, 18, 14), DEEP, 6, 0.2, 0.4);
  s.fill(path(`M${hx + 7} ${hy - 3}Q${hx + 20} ${hy - 1} ${hx + 26} ${hy + 5}Q${hx + 22} ${hy + 14} ${hx + 2} ${hy + 13}Q${hx + 1} ${hy + 4} ${hx + 7} ${hy - 3}Z`), PALE, 7, 0.3, 0.2); // prettier-ignore
  s.fill(oval(hx + 25, hy + 4, 3.8, 3.2), '#17100e', 8, 0, 0.4);
  if (up > 0.5) s.wash(oval(hx + 7, hy - 4, 2.2), '#120b09');
  // the tail comes round to its nose, and beats on the snow once it is awake
  const tip = [mix(hx + 14, x + 26, up), mix(97, 98 - beat, up)];
  s.line(path(`M${x - 46} 92Q${x - 10} ${mix(108, 110, up)} ${tip}`), 15, FUR, 9, 0, 0.45);
  s.line(path(`M${tip[0] - 14} ${tip[1] + 3}L${tip}`), 13, PALE, 10, 0, 0.45);
}

/* ---------- Putting it together ---------- */
function build() {
  things = [];
  mountain();
  village();
  buildHouses();
  buildParts();
  const O = standIn(things),
    trees = [
      [parts.bare, 40, -230, 1],
      [parts.pine, 1880, -190, 1.1],
      [parts.pine, 1440, -590, 0.78],
      [parts.pine, 1950, -480, 1]
    ].map(([sheet, x, z, k]) => O(sheet, x, z, { k: k * scaleAt(z), sink: 14, sway: 0.0012, bend: 0.02 }));
  // the village lies beyond the wall, so it is drawn over the flat snow that would be there
  scenery(O, bowl, -700, () => {
    draw(bowl, 960, LOW, { py: 0, sz: -700, fog: 0.16, em: 1 });
    for (const t of terraces) draw(t.sheet, 960, LOW, { py: 0, sz: -699, fog: 0.05, em: t.em });
  });
  for (const [x, z, flip] of [[440, -606, 0], [1632, -607, 1]]) O(parts.wall, x, z, { k: 0.94, flip, sink: 10, solid: 1, shadow: false, fog: 0.3 }); // prettier-ignore
  for (const x of [970, 1102]) O(parts.pier, x, -598, { k: 0.6, sink: 12, solid: 1, shadow: false });
  rock = O(parts.rock, 0, -180, { sink: 12, solid: 1, fog: 0.1 });
  mail = O(parts.mail, 0, -39, { sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  board = standBoard(O, parts);
  sign = standMap(O, parts.sign, 1640);
  pole = poleLight(parts.pole, { color: [1.5, 0.9, 0.42] });
  const white = houses[1];
  wallBulb = new Flame({ sheet: parts.wallBulb, x: white.wx(328), z: white.z + 13, k: white.k * 0.9, up: 84 * white.k, high: 20, range: 380, color: [1.35, 0.8, 0.36], solid: 1, shadow: false }); // prettier-ignore
  flames = [pole, wallBulb];
  sleeper = new Sleeper({ sheet: new Sheet(170, 118, { ss: 1.8, live: 1 }), x: 0, z: 0, px: 84 / 170, sink: 6, hitW: 56, hitH: 64, tone: 1.05, high: 46, paint: curled }); // prettier-ignore
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.15, 0.64, 0.25] }))];
  things.push(...flames, ...houses, sleeper);
  feet = [
    [pole, 0],
    [mail, 0],
    [rock, -60],
    [rock, 50],
    ...mapFeet(sign),
    ...[-67, 67].map(d => [board.legs, d]),
    ...trees.map(f => [f, 0])
  ];
}

/* ---------- Visitors ---------- */
// Padded jackets in bright colors, and knitted hats with no pattern
const LOOKS = [
  { coat: '#c2472f', coatD: '#96351f', mitten: '#2c2a30', scarf: '#d8cfba', hat: '#33506e', trouser: '#2a2a32', skin: '#b27a55' }, // prettier-ignore
  { coat: '#2f7f86', coatD: '#226067', mitten: '#a8763c', scarf: '#c9553a', hat: '#d9a44a', trouser: '#33303a', skin: '#bd8560' }, // prettier-ignore
  { long: 1, coat: '#7a4a78', coatD: '#5c375b', mitten: '#d8cfba', scarf: '#e0b04a', hat: '#8c3f3a', trouser: '#2c2830', skin: '#a9714d' } // prettier-ignore
];
// A pack animal whose parents were a yak and a cow, with nothing on its back tonight. `x0` is its tail and `Y` its hooves.
// `still` goes from 0 to 1 as it stops and looks round
function zopkyok(s, x0, Y, t, still) {
  const p = t * 4.4,
    go = 1 - still,
    y = Y - 74 - Math.abs(Math.sin(p)) * 1.4 * go,
    COAT = '#33292a',
    WHITE = '#d9d2c8';
  s.through([1, 0, 0, 1, x0, 0], () => {
    const leg = (u, phase, near) => {
      const a = Math.sin(p + phase) * go,
        lift = Math.max(0, Math.cos(p + phase)) * 6 * go,
        foot = u + a * 11;
      s.line(path(`M${u} ${y + 14}L${u + a * 5} ${y + 44}`), 13, near ? COAT : '#211b1d', near ? 5 : 1, 0, 0.15);
      s.line(path(`M${u + a * 5} ${y + 42}L${foot} ${Y - 5 - lift}`), 8, near ? WHITE : '#7d7672', near ? 5 : 1, 0, 0.15);
      s.line(path(`M${foot - 2} ${Y - 5 - lift}h7`), 8, '#191416', near ? 6 : 1, 0, 0.2);
    };
    leg(26, 0, 0);
    leg(112, Math.PI, 0);
    const swing = Math.sin(p) * 4 * go;
    s.line(path(`M8 ${y - 12}Q-6 ${y + 4} ${-4 + swing} ${y + 30}`), 6, COAT, 2, -0.2, 0.2);
    s.fill(path(`M${-10 + swing} ${y + 22}Q${-16 + swing} ${y + 46} ${-6 + swing * 1.4} ${y + 58}Q${6 + swing} ${y + 44} ${2 + swing} ${y + 22}Z`), WHITE, 2, -0.2, 0.2); // prettier-ignore
    s.fill(path(`M4 ${y - 12}Q16 ${y - 30} 50 ${y - 25}Q80 ${y - 28} 104 ${y - 38}Q124 ${y - 36} 130 ${y - 14}Q134 ${y + 14} 116 ${y + 24}Q66 ${y + 36} 20 ${y + 24}Q-4 ${y + 10} 4 ${y - 12}Z`), COAT, 4, 0, 0.35); // prettier-ignore
    s.fill(path(`M44 ${y - 25}Q70 ${y - 30} 82 ${y - 28}Q92 ${y - 4} 78 ${y + 14}Q60 ${y + 22} 50 ${y + 8}Q38 ${y - 8} 44 ${y - 25}Z`), WHITE, 5, 0, 0.3); // prettier-ignore
    // the skirt of long hair under it, in locks that swing as it walks
    let locks = `M10 ${y + 10}`;
    for (let u = 12; u < 120; u += 9) locks += `Q${u + swing * 0.5} ${y + 38 + ((u * 7) % 5)} ${u + 4 + swing * 0.7} ${y + 40 + ((u * 7) % 5)}Q${u + 9} ${y + 34} ${u + 9} ${y + 28}`; // prettier-ignore
    s.fill(path(`${locks}V${y + 6}Z`), COAT, 5, 0, 0.15);
    for (let u = 18; u < 118; u += 9) s.ink(path(`M${u} ${y + 14}q2 9 ${swing * 0.5} 18`), 1.4, 'rgba(255,230,210,.14)');
    leg(16, Math.PI, 1);
    leg(104, 0, 1);
    const hy = y - 14 - still * 12 + Math.sin(p * 2) * 1.6 * go; // its head hangs low as it walks
    s.fill(path(`M100 ${y - 34}Q124 ${y - 40} 142 ${hy - 12}L146 ${hy + 14}Q130 ${y + 22} 110 ${y + 18}Z`), COAT, 6, 0.2, 0.3);
    s.line(path(`M142 ${hy - 14}Q140 ${hy - 36} 158 ${hy - 42}`), 5.6, '#b9ab94', 5, 0, 0.4);
    s.fill(path(`M134 ${hy - 14}Q150 ${hy - 22} 160 ${hy - 8}L174 ${hy + 14}Q174 ${hy + 26} 162 ${hy + 25}Q146 ${hy + 20} 138 ${hy + 8}Z`), COAT, 8, 0.3, 0.3); // prettier-ignore
    s.fill(path(`M152 ${hy - 12}L160 ${hy - 8}L174 ${hy + 14}Q174 ${hy + 26} 162 ${hy + 25}Q160 ${hy + 8} 152 ${hy - 12}Z`), WHITE, 9, 0.3, 0.3); // prettier-ignore
    s.wash(oval(170, hy + 17, 1.8), '#1a1114');
    s.wash(oval(154, hy - 1, 2.2), '#0c0808');
    s.fill(path(`M138 ${hy - 8}Q122 ${hy - 10} 118 ${hy + 1}Q128 ${hy + 5} 140 ${hy - 1}Z`), COAT, 10, 0, 0.3); // an ear
    s.line(path(`M146 ${hy - 14}Q154 ${hy - 26} 172 ${hy - 30}Q180 ${hy - 36} 176 ${hy - 46}`), 6, '#d3c6ae', 10, 0, 0.4);
    // the bell, on a red strap
    s.ink(path(`M116 ${y - 34}Q134 ${y - 4} 128 ${y + 20}`), 5, '#a83a2c');
    s.fill(path(`M${121 + swing} ${y + 32}l4 -13h8l4 13q-8 4 -16 0z`), '#d9a544', 11, 0.1, 0.4);
    s.fill(oval(129 + swing, y + 34, 2.6), '#6b4712', 12, 0, 0.2);
  });
}
// It goes home for the night, with somebody walking behind by the light of a lamp on the forehead
function goingHome() {
  const s = live('zopkyok', 330, 180),
    stop = handsUp(),
    look = LOOKS[(Math.random() * 3) | 0],
    paint = t => {
      const still = stop.up;
      s.through([1, 0, 0, 1, 0, 38], () => person(s, still > 0.4 ? 0 : t, look, byHeadTorch.carry));
      zopkyok(s, 142, 176, t, still);
    };
  return pausing(crossing({ sheet: s, paint, z: -140, k: 0.94, speed: 36, hitW: 150, hitH: 130, tracks: [], steps: [[-98, 3], [20, 4.4], [96, 4.4]], lamp: [84, 100], glow: byHeadTorch.glow, reach: 260, tone: 0.6 }), stop); // prettier-ignore
}

/* ---------- The sticker, the bowl of lit windows and the zopkyok ---------- */
// The outlines of its lettering, in Rozha One
const NAME =
  'M161.5 850.3h6.7v1.7h-13.5v-1.7h5.1v-40q-2.7-3.7-5.1-3.7v-1.6h15.8l23.6 27.9v-26.3h-6.8v-1.6h14.3v1.6h-5.9v46.2h-1.6l-32.6-40.4zM260.5 850.3v1.7h-22.1v-1.7h4.9l-5.6-11.7h-17l-4.8 11.7h6.6v1.7h-14.4v-1.7h5.7l19.2-46.2h2.1l21.3 46.2zM221.5 836.9h15.4l-8.3-17.2zM328.6 806.6h-4.2v43.7h4.2v1.7h-21v-1.7h4.2v-40.6l-16.6 43.1h-1.9l-18.7-44.2v41.7h6.8v1.7h-13.5v-1.7h5.1v-43.7h-5.2v-1.6h18.8l13.1 31.5 12.1-31.5h16.8zM379.3 823.7h-1.7q0-6.7-4.3-12.4-4.3-5.8-12.3-5.8-4.4 0-7.3 5.3-2.9 5.2-2.9 17.8 0 12.6 2.9 17.8 2.9 5.2 9.1 5.2 6.1 0 10.4-3.9 4.2-3.8 5.2-10.9h1.7q-1.2 8.3-5.8 12.4-4.7 4.1-11.2 4.1-12.5 0-19.2-6-6.6-6.1-6.6-18.9 0-12.8 6.5-18.7 6.5-5.8 17.2-5.8 5.8 0 11.3 3.1 1.8 1.1 2.9 1.1 1.1 0 1.8-1.1 .7-1 .7-2h1.6zM438.9 806.6h-4.2v43.7h4.2v1.7h-21v-1.7h4.2v-22.5h-16.6v22.5h4.2v1.7h-21v-1.7h4.2v-43.7h-4.2v-1.6h21v1.6h-4.2v19.5h16.6v-19.5h-4.2v-1.6h21zM474 850.3q12.6 0 12.6-14.3h1.6v16h-39.4v-1.7h4.2v-43.7h-4.2v-1.6h38.6v14.2h-1.7q0-7.4-3-10-3-2.6-9.6-2.6h-7.5v20.2h3.3q6.1 0 7.7-1.5 1.6-1.5 1.6-6.1h1.6v16.8h-1.6q0-4.7-1.6-6.1-1.6-1.4-7.7-1.4h-3.3v21.8zM537.4 826.3h2.6q10.2 0 10.2-9.7 0-10-10.2-10h-2.6zM537.4 850.3h4.7q5 0 8-2.6 2.9-2.6 2.9-7.5 0-7-3.4-9.6-3.5-2.6-9.5-2.6h-2.7zM520.6 852v-1.7h4.2v-43.7h-4.2v-1.6h21.2q10.4 0 15.3 3.2 4.9 3.1 4.9 8.7 0 4.4-2.9 7.3-2.9 2.8-7.8 2.8v.5q6.1 0 10.2 3.2 4.1 3.2 4.1 9.2 0 6-4.8 9-4.8 3.1-13.7 3.1zM624.5 850.3v1.7h-22.1v-1.7h4.9l-5.6-11.7h-17l-4.8 11.7h6.6v1.7h-14.4v-1.7h5.7l19.2-46.2h2.1l21.3 46.2zM585.5 836.9h15.4l-8.3-17.2zM668.7 834.4h1.7v17.6h-38.6v-1.7l23.8-43.7h-5.4q-7.8 0-11 2.8-3.2 2.8-3.2 11.5h-1.7v-15.9h35.5v1.6l-24.1 43.7h8.8q4 0 6.4-.5 2.4-.6 4.4-2.2 3.4-3 3.4-13.2zM730.9 850.3v1.7h-22.1v-1.7h5l-5.6-11.7h-17l-4.9 11.7h6.6v1.7h-14.3v-1.7h5.6l19.2-46.2h2.1l21.4 46.2zM691.9 836.9h15.4l-8.2-17.2zM788.9 850.3v1.7h-22.1v-1.7h5l-5.6-11.7h-17l-4.9 11.7h6.7v1.7h-14.4v-1.7h5.6l19.3-46.2h2.1l21.3 46.2zM750 836.9h15.3l-8.2-17.2zM813.1 806.6v21.7q8.4 0 11.2-2.4 2.9-2.5 2.9-8.2 0-5.7-2.9-8.4-3-2.7-11.2-2.7zM846.1 852.8h-3.7q-10.5 0-14.6-4.5-3.3-3.5-4.5-9.3-.5-2.5-1.1-4.5-1.3-4.5-5.4-4.5h-3.7v20.3h4.2v1.7h-21v-1.7h4.2v-43.7h-4.2v-1.6h22.1q21.4 0 21.4 12.5 0 4.9-3.6 8-3.6 3.1-9.3 3.1v.6q8.4 0 11.7 11.1 1.7 5.9 3.4 8.4 1.7 2.5 4.1 2.5z';
const REST =
  'M414.6 909.2h3.2v.8h-6.4v-.8h2.4v-19q-1.3-1.8-2.4-1.8v-.8h7.5l11.2 13.3v-12.5h-3.2v-.8h6.8v.8h-2.8v22h-.8l-15.5-19.2zM464.1 909.2q6 0 6-6.8h.8v7.6h-18.8v-.8h2v-20.8h-2v-.8h18.4v6.8h-.8q0-3.6-1.4-4.8-1.4-1.2-4.6-1.2h-3.6v9.6h1.6q2.9 0 3.7-.7 .7-.7 .7-2.9h.8v8h-.8q0-2.2-.7-2.9-.8-.7-3.7-.7h-1.6v10.4zM497.9 888.4v13q3.3 0 4.5-1.4 1.2-1.4 1.2-5 0-3.5-1.2-5.1-1.2-1.5-4.5-1.5zM499.9 909.2v.8h-10v-.8h2v-20.8h-2v-.8h8q11.8-.6 11.8 7.6 0 3.6-3 5.4-3 1.9-8.8 1.6v7zM552.2 909.2v.8h-10.5v-.8h2.3l-2.7-5.6h-8l-2.4 5.6h3.2v.8h-6.8v-.8h2.6l9.2-22h1l10.2 22zM533.6 902.8h7.3l-3.9-8.2zM588.2 902.4h.8v7.6h-18.8v-.8h2v-20.8h-2v-.8h10.4v.8h-2.4v20.8h4q1.3 0 2.2-.2 .9-.2 1.9-.8 1.9-1.3 1.9-5.8z';
const sticker = () => {
  const N = '#1b2352',
    S = '#fbfcfd',
    C = '#fbeed2',
    W = '#ffcf70',
    R = dice(12),
    shape = 'M500 40L884 236V742L500 930L116 742V236Z',
    ribbon = 'M40 760H960L926 852L960 944H40L74 852Z',
    // terraces as they step down, each with its row of houses
    rows = [[404, 330, 0.7], [446, 296, 0.84], [494, 250, 1], [550, 196, 1.2]].map(([y, r, k], i) => {
      let homes = '';
      for (let x = 500 - r; x < 500 + r - 40 * k; x += R(66, 88) * k) {
        const w = R(40, 56) * k,
          foot = y + 26 - Math.sqrt(1 - ((x + w / 2 - 500) / (r + 190)) ** 2) * 46;
        homes += `<path d="M${x.toFixed()} ${foot.toFixed()}v${(-24 * k).toFixed()}h${w.toFixed()}v${(24 * k).toFixed()}z" fill="#59506a"/><path d="M${(x - 4).toFixed()} ${(foot - 22 * k).toFixed()}l6 ${(-12 * k).toFixed()}h${(w - 4).toFixed()}l6 ${(12 * k).toFixed()}z" fill="${S}"/><path d="M${(x - 4).toFixed()} ${(foot - 22 * k).toFixed()}h${(w + 8).toFixed()}" stroke="${['#c2472f', '#3f7d6a', '#3c6c98'][(R() * 3) | 0]}" stroke-width="${(5 * k).toFixed(1)}"/>`; // prettier-ignore
        for (let u = x + 6 * k; u < x + w - 7 * k; u += 12 * k) homes += `<path d="M${u.toFixed()} ${(foot - 5 * k).toFixed()}v${(-11 * k).toFixed()}h${(7 * k).toFixed()}v${(11 * k).toFixed()}z" fill="${W}"/>`; // prettier-ignore
      }
      return `<path d="M90 ${y + 40}Q500 ${y - 70} 910 ${y + 40}V860H90Z" fill="${i % 2 ? '#aebce4' : '#c3cfee'}"/><path d="M90 ${y + 46}Q500 ${y - 64} 910 ${y + 46}" fill="none" stroke="#4d5488" stroke-width="5" stroke-dasharray="70 9 38 7"/>${homes}`; // prettier-ignore
    }).join(''), // prettier-ignore
    stars = Array.from({ length: 26 }, () => `<circle cx="${R(140, 860).toFixed()}" cy="${R(90, 330).toFixed()}" r="${R(1.6, 4).toFixed(1)}"/>`).join(''); // prettier-ignore
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<clipPath id="a"><path d="${shape}"/></clipPath><g fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round"><path d="${shape}"/><path d="${ribbon}"/></g>
<g clip-path="url(#a)"><path d="M90 30H910V940H90Z" fill="${N}"/><g fill="${C}">${stars}</g>
<path d="M90 420L170 318L226 340L318 226L362 246L452 146L500 172L560 122L628 196L668 182L752 288L800 274L910 392V600H90Z" fill="#dbe4f7"/>
<path d="M452 146L500 172L560 122L548 206L586 262L540 300L520 372L470 310L486 236L440 214ZM318 226L362 246L340 300L372 344L320 400L300 318ZM668 182L752 288L800 274L910 392V470L760 430L700 350L712 284Z" fill="#93a3d4"/>
${rows}
<path d="M90 700Q300 640 520 654T910 640V940H90Z" fill="${S}"/>
<g transform="translate(262 560)"><path d="M22 74Q-8 100 4 160L-6 196Q8 190 14 162Q18 120 34 96Z" fill="#2c2425"/><path d="M58 150V214H78V150ZM112 160V214H130V160ZM270 150V214H290V150ZM312 150V214H331V150Z" fill="#d9d2c8"/><path d="M56 206H80V218H56ZM110 206H132V218H110ZM268 206H292V218H268ZM310 206H333V218H310Z" fill="#191416"/>
<path d="M18 92Q30 46 110 58Q210 50 268 22Q330 12 352 50L368 116Q350 158 330 164L318 186L302 168L284 188L268 170L246 194L226 174L204 194L184 174L162 192L142 172L120 190L100 170L78 186L62 164Q8 150 18 92Z" fill="#33292a"/><path d="M130 58Q196 54 214 48Q240 100 206 136Q166 156 142 126Q112 96 130 58Z" fill="#e2dbd0"/>
<path d="M334 34Q376 20 404 46L442 104Q444 134 416 132Q376 122 352 88Z" fill="#33292a"/><path d="M386 34L406 48L442 104Q444 134 416 132Q410 80 386 34Z" fill="#e2dbd0"/><circle cx="392" cy="70" r="6" fill="#0c0808"/><circle cx="430" cy="114" r="5" fill="#33292a"/><path d="M356 38Q318 30 306 56Q330 68 360 54Z" fill="#33292a"/>
<path d="M364 28Q352 -30 398 -52M378 26Q402 -10 446 -16Q470 -30 460 -58" fill="none" stroke="#d3c6ae" stroke-width="15" stroke-linecap="round"/>
<path d="M300 22Q346 90 334 152" fill="none" stroke="#c2472f" stroke-width="13"/><path d="M312 186l12 -36h22l12 36q-22 10 -46 0z" fill="${W}"/><circle cx="335" cy="192" r="8" fill="#8a5a18"/></g>
<path d="M90 772Q300 756 520 764T910 758V940H90Z" fill="#dfe7f7"/></g>
<path d="${ribbon}" fill="#b5402f"/><path d="M74 780H926L900 852L926 924H74L100 852Z" fill="none" stroke="${W}" stroke-width="5"/>
<path d="${NAME}" fill="${C}"/><path d="${REST}" fill="${C}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'namche',
  name: 'Namche Bazaar, Nepal',
  picture:
    'A village at night on the terraces of a snowy bowl, with hundreds of small lit windows below a stone wall, and a huge pale mountain across the valley.',
  about: {
    text: 'Namche Bazaar is a village of the Sherpa people, about 3,440 meters up in the Khumbu, in the mountains of Nepal. Its houses stand on terraces around a bowl in the mountainside, and Kongde Ri fills the sky across the valley. The real village has a stupa and many prayer flags. They are holy, so we left them out of a snowball game. Snow this deep is rare. Look closer:', // prettier-ignore
    links: [['Photos of Namche Bazaar', 'https://commons.wikimedia.org/wiki/Category:Namche_Bazaar']]
  },
  sticker,
  stickerSays:
    'A sticker of terraces full of lit windows under a snowy mountain, with a horned zopkyok that wears a bell. It says Namche Bazaar, Nepal.',
  notices,
  board: { frame: '#4b382c', wood: '#97805f', pin: BLUE },
  focus: 1290,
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
    at(pole, n ? 0.12 : 0.36, n ? 10 : -60, n ? 0.8 : 0.9);
    at(mail, n ? 0.34 : 0.47, n ? 130 : 10, n ? 0.8 : 0.9);
    at(rock, n ? -0.12 : 0.26, n ? -120 : -190, n ? 0.8 : 0.9);
    at(sleeper, 0.6, n ? 330 : 40, n ? 0.76 : 0.82);
    at(board.legs, n ? 0.57 : 0.155, n ? 90 : 0, n ? 0.84 : 0.95);
    board.hang();
    at(sign, n ? 0.87 : 0.9, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
    houses[1].aside = n ? 150 : 0;
  },
  backdrop() {
    draw(far, 960, 34, { py: 0, sz: -4000, fog: 0.05, em: 1 }); // so far off that no lamp here lights it
    cloud.draw(1000, 440);
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
    for (const f of flames) f.lights(add, () => 1); // electric light does not flicker
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    for (const f of flames) f.tick(dt);
    relight(dt, terraces.map(q => [q, 2.3])); // prettier-ignore
    sleeper.tick(dt);
    sleeper.up = surf(sleeper.x, sleeper.z) * 0.8; // it lies on the snow, not in it
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.027, 0.034, 0.07];
    m.moon = [0.06, 0.074, 0.122];
    m.fog = [0.022, 0.03, 0.062];
    m.s0 = [0.003, 0.006, 0.022];
    m.s1 = [0.03, 0.042, 0.094];
  },
  // a tap on the village puts out a terrace, and one on the mountain or the sky brings a cloud up from the valley
  sky: (x, y) => (terraceAt(x, y) ? 'terrace' : 'cloud'),
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, byHeadTorch) },
    zopkyok: { odds: 3, start: goingHome },
    cloud: { odds: 2, start: () => cloud.drift() },
    terrace: { odds: 1.8, start: at => dim(at ? terraceAt(at.x, at.y) : any(terraces)) },
    shed: { odds: 1.6, start: () => slideOff(houses) },
    tree: { odds: 1.4, start: () => sift(things) }
  }
};
