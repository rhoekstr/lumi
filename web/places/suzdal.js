// A small old town in Russia, seen across a frozen river on a moonlit night. Two wooden houses with carved windows stand
// on our bank, and a white cathedral with five blue domes on the other. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, any, ease, mix, rnd, scaleAt } from '../engine/stage.js';
import { Lamp, scenery, standIn } from '../engine/things.js';
import { dent, puff } from '../engine/snowfield.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { fire } from '../engine/surprises.js';
import { putOut, relight } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { drawn, sitter } from '../kit/horse.js';
import { House, endLine, longWall, slideOff } from '../kit/house.js';
import { hungLantern, lantern } from '../kit/lantern.js';
import { Actor, live, passer, visit } from '../kit/people.js';
import { boardLegs, mapBoard, mapFeet, mapLamp, noticeBoard, standBoard, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { block, cap } from '../kit/solid.js';
import { dice, gable, heap, lip } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { birch, sift, spruce } from '../kit/trees.js';
import notices from './suzdal-notices.js';

let far, ice, feet, post, postLamp, gateLamp, gate, mail, board, sign, signLamp, boot;
let houses = [],
  windows = [], // the lit windows across the river, one sheet for each building
  things = [],
  lamps = [];
const parts = {};
const GRAY = '#c2b8aa', // old carved wood
  RED = '#a8352f',
  DOME = '#28478f',
  GOLD = '#e8bc58',
  WHITE = '#c0c7dc', // white walls
  MOON = '#474e66'; // what the moon adds to them, so far from any lamp

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [-100, -128],
    [700, -140],
    [1300, -120],
    [2020, -134]
  ],
  [
    [900, -300],
    [960, -100],
    [1010, 260],
    [1060, 1150]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.8 + drifts(houses, x, z) * 0.6 + mounds(feet, x, z) * 0.8;

/* ---------- Across the river ---------- */
// The bank and what stands on it. The sheet starts 80 to the left of the stage and `TOP` below its top
const TOP = 150;
// An onion dome with its foot at (x, y): narrow at the neck, fat above it, and drawn up into a long point
const onion = (x, y, w, h) =>
  path(`M${x - w * 0.3} ${y}C${x - w * 0.62} ${y - h * 0.14} ${x - w * 0.6} ${y - h * 0.42} ${x - w * 0.25} ${y - h * 0.58}Q${x - w * 0.05} ${y - h * 0.69} ${x} ${y - h}Q${x + w * 0.05} ${y - h * 0.69} ${x + w * 0.25} ${y - h * 0.58}C${x + w * 0.6} ${y - h * 0.42} ${x + w * 0.62} ${y - h * 0.14} ${x + w * 0.3} ${y}Z`); // prettier-ignore
function dome(x, y, w, h, drum, color, R) {
  const s = far,
    d = w * 0.52,
    shape = onion(x, y, w, h);
  s.fill(box(x - d / 2, y, d, drum), WHITE, -940, 0, 0.1, MOON);
  s.wash(box(x + d * 0.08, y, d * 0.42, drum), 'rgba(50,60,120,.36)');
  for (const u of [-0.24, 0.16]) s.wash(box(x + d * u, y + drum * 0.28, d * 0.12, drum * 0.5, 1), '#39426f');
  s.fill(box(x - d / 2 - 2, y - 1, d + 4, 4, 1), '#c7d0ea', -940, 0, 0.4);
  s.fill(shape, color, -940, 0, 0.35, '#0c1a40');
  s.within(shape, () => {
    s.wash(oval(x + w * 0.42, y - h * 0.2, w * 0.36, h * 0.5), 'rgba(10,14,50,.42)');
    s.wash(oval(x - w * 0.22, y - h * 0.34, w * 0.12, h * 0.2), 'rgba(190,212,255,.3)');
    if (color === DOME)
      for (let row = 0; row < 4; row++)
        for (let i = -2; i <= 2; i++) s.wash(oval(x + (i + (row % 2) / 2) * w * 0.21, y - h * (0.07 + row * 0.145), 1.35), GOLD); // prettier-ignore
    s.fill(path(`M${x - w * 0.6} ${y - h * 0.3}Q${x - w * 0.3} ${y - h * 0.66} ${x - 2} ${y - h * 0.62}Q${x - w * 0.2} ${y - h * R(0.4, 0.5)} ${x - w * 0.36} ${y - h * 0.32}Q${x - w * 0.5} ${y - h * 0.24} ${x - w * 0.6} ${y - h * 0.3}Z`), '#d5def3', -939, 0, 0.8); // prettier-ignore
  });
  s.ink(path(`M${x} ${y - h + 3}v-13M${x - 3.4} ${y - h - 5}h6.8`), 1.5, GOLD);
}
function town() {
  const R = dice(37);
  far = new Sheet(2080, 420, { ss: 1.2 });
  const s = far;
  // trees behind the town, bare and white with frost, and the bank in front of them
  for (let x = 0; x < 2080; x += R(14, 40)) {
    const high = R(26, 62) * (x > 880 && x < 1680 ? 0.7 : 1),
      foot = 326;
    s.ink(path(`M${x} ${foot}q${R(-2, 2)} ${-high * 0.5} ${R(-3, 3)} ${-high}`), 1.8, 'rgba(52,58,104,.7)');
    for (let i = 0; i < 16; i++) {
      const v = R(0.25, 0.95), // the lower a branch, the farther it reaches
        out = R(-1, 1) * high * (1.05 - v) * 0.62;
      s.ink(path(`M${x} ${foot - high * v}q${out * 0.5} ${-high * 0.13} ${out} ${-high * R(0.06, 0.2)}`), 1, i % 2 ? 'rgba(134,148,198,.5)' : 'rgba(56,64,112,.6)'); // prettier-ignore
    }
  }
  s.fill(path('M0 334Q300 322 620 330Q800 316 940 312Q1300 304 1640 314Q1780 322 2080 330V420H0Z'), '#a3b1da', -960, 0, 0.6); // prettier-ignore
  for (let i = 0; i < 60; i++) s.wash(oval(R(0, 2080), R(338, 400), R(30, 90), R(3, 8), R(-0.1, 0.1)), i % 2 ? 'rgba(76,92,156,.16)' : 'rgba(226,234,255,.16)'); // prettier-ignore
  // each building says where its windows are and how far it stands `over` them, and their light is drawn on a sheet of its own
  const lit = (x, y, w, h, over, panes) => {
    const glow = new Sheet(w, h, { ss: 1.2 });
    for (const [a, b, c, d] of panes) {
      s.wash(box(a, b, c, d, 0.6), '#2c335c');
      glow.fill(box(a - x, b - y, c, d, 0.6), '#ffc26a', 0, 0, 0, '#ffb552');
    }
    windows.push({ sheet: glow, x: x - 80, y: y + TOP, w, h, over });
  };
  parts.across = windows = [];
  {
    // the little log church, with a roof as steep as a wedge
    const [x, y] = [958, 320];
    s.fill(box(x - 46, y - 26, 34, 26), '#43415f', -945, 0, 0.1);
    s.fill(poly([x - 50, y - 25], [x - 34, y - 42], [x - 10, y - 42], [x - 10, y - 25]), '#c9d3ec', -944, 0, 0.8);
    s.fill(box(x - 16, y - 38, 48, 38), '#514b66', -943, 0, 0.1);
    for (let v = 5; v < 36; v += 5) s.ink(path(`M${x - 16} ${y - v}h48`), 1, 'rgba(18,18,44,.5)');
    s.fill(poly([x - 22, y - 34], [x + 8, y - 96], [x + 38, y - 34]), '#474360', -942, 0, 0.3);
    s.line(path(`M${x - 22} ${y - 34}L${x + 8} ${y - 96}`), 5, '#d2dbf1', -941, 0, 0.8);
    s.line(path(`M${x + 8} ${y - 96}L${x + 38} ${y - 34}`), 3, '#aebadb', -941, 0, 0.8);
    s.fill(box(x + 5, y - 110, 6, 18), '#4d4966', -941, 0, 0.1);
    s.fill(onion(x + 8, y - 107, 19, 28), '#7f88a8', -940, 0, 0.4);
    s.ink(path(`M${x + 8} ${y - 133}v-9M${x + 5} ${y - 138}h6`), 1.3, GOLD);
    lit(x - 50, y - 60, 90, 60, 90, [[x - 6, y - 24, 6, 9], [x + 14, y - 24, 6, 9], [x - 36, y - 17, 6, 8]]);
  }
  {
    // the long white house of the bishops
    const [x, y] = [1236, 316];
    s.fill(box(x, y - 56, 216, 56), WHITE, -945, 0, 0.1, MOON);
    s.wash(box(x + 150, y - 56, 66, 56), 'rgba(50,60,120,.26)');
    s.fill(poly([x - 5, y - 54], [x + 12, y - 78], [x + 206, y - 78], [x + 221, y - 54]), '#cdd7ef', -944, 0, 0.8);
    s.line(path(`M${x - 5} ${y - 54}H${x + 221}`), 3, '#4d5a72', -943);
    for (const u of [40, 118, 176]) s.fill(box(x + u, y - 90, 8, 16), '#7f8ab4', -944, 0, 0.1);
    lit(x, y - 56, 216, 56, 40, [0, 1].flatMap(row => Array.from({ length: 12 }, (_, i) => [x + 9 + i * 17.4, y - 46 + row * 22, 6, 10]).filter(() => R() < 0.6))); // prettier-ignore
  }
  {
    // the cathedral, whose walls end in a row of half circles
    const [x, y] = [1140, 318];
    for (const u of [-31, 31]) dome(x + u, y - 140, 35, 52, 38, DOME, R);
    dome(x, y - 152, 54, 80, 52, DOME, R);
    let top = `M${x - 80} ${y}V${y - 100}`;
    for (let i = 0; i < 4; i++) top += `a20 17 0 0 1 40 0`;
    s.fill(path(`${top}V${y}Z`), WHITE, -938, 0, 0.12, MOON);
    s.wash(path(`M${x + 40} ${y}V${y - 100}a20 17 0 0 1 40 0V${y}Z`), 'rgba(50,60,120,.3)');
    for (let i = 0; i < 4; i++) s.line(path(`M${x - 79 + i * 40} ${y - 101}a19 17 0 0 1 38 0`), 3.4, '#dde5f7', -937, 0, 0.8);
    for (const u of [-80, -40, 0, 40, 77]) s.fill(box(x + u - 1, y - 100, 4, 100), '#c9d2ec', -937, 0, 0.1);
    s.ink(path(`M${x - 80} ${y - 52}H${x + 80}`), 3, 'rgba(70,80,140,.5)');
    for (const u of [-58, 58]) dome(x + u, y - 112, 38, 56, 36, DOME, R);
    lit(x - 80, y - 100, 160, 100, 135, [-62, -22, 18, 58].flatMap(u => [[x + u, y - 88, 6, 24], [x + u, y - 40, 6, 20]])); // prettier-ignore
  }
  {
    // the bell tower: eight sides, arches for the bells, and a tall tent of stone
    const [x, y] = [1512, 322];
    s.fill(box(x - 30, y - 104, 60, 104), WHITE, -940, 0, 0.1, MOON);
    s.wash(box(x + 12, y - 104, 18, 104), 'rgba(50,60,120,.34)');
    for (const v of [104, 66]) s.fill(box(x - 32, y - v, 64, 4), '#d5def3', -939, 0, 0.5);
    for (const [u, w] of [[-26, 11], [-8, 16], [15, 11]]) s.fill(path(`M${x + u} ${y - 70}v-18a${w / 2} ${w / 2} 0 0 1 ${w} 0v18z`), '#2f3765', -938); // prettier-ignore
    s.fill(oval(x, y - 80, 4.4, 5), '#8a7a4a', -937, 0, 0.3);
    s.fill(poly([x - 33, y - 104], [x - 3, y - 206], [x + 3, y - 206], [x + 33, y - 104]), '#aab5d9', -939, 0, 0.25, MOON);
    s.wash(poly([x + 10, y - 104], [x + 2, y - 206], [x + 3, y - 206], [x + 33, y - 104]), 'rgba(50,60,120,.36)');
    s.line(path(`M${x - 32} ${y - 105}L${x - 3} ${y - 204}`), 3, '#dde5f7', -938, 0, 0.7);
    for (const [v, n] of [[120, 3], [144, 2], [166, 1]]) for (let i = 0; i < n; i++) s.wash(box(x + (i - (n - 1) / 2) * 13 - 2, y - v, 4, 7, 1), '#39426f'); // prettier-ignore
    s.fill(onion(x, y - 204, 12, 18), '#3f7464', -937, 0, 0.4);
    s.ink(path(`M${x} ${y - 220}v-8M${x - 3} ${y - 225}h6`), 1.3, GOLD);
    lit(x - 30, y - 60, 60, 60, 165, [[x - 18, y - 44, 6, 11], [x + 4, y - 44, 6, 11]]);
  }
  river(R);
}
// The river, frozen and white, with the tracks of a sledge along it, and our own bank with its dry reeds
function river(R) {
  ice = new Sheet(2080, 104, { ss: 1.2 });
  ice.fill(path('M0 22Q520 4 1040 10T2080 24V92H0Z'), '#8fa3d4', -700, 0, 0.85);
  for (let i = 0; i < 70; i++) ice.wash(oval(R(0, 2080), R(22, 80), R(40, 150), R(1.5, 5)), i % 3 ? 'rgba(224,234,255,.24)' : 'rgba(52,72,140,.2)'); // prettier-ignore
  for (const y of [40, 45]) ice.ink(path(`M0 ${y + 8}Q500 ${y - 6} 1040 ${y}T2080 ${y + 10}`), 1.6, 'rgba(58,74,140,.5)');
  for (let x = 0; x < 2080; x += R(3, 12)) ice.ink(path(`M${x} ${R(16, 24)}q${R(-2, 2)} -8 ${R(-4, 5)} ${R(-18, -9)}`), 1.1, 'rgba(78,76,110,.7)'); // prettier-ignore
  let near = 'M0 104V84';
  for (let x = 0; x < 2080; x += 80) near += `Q${x + 40} ${R(66, 78)} ${x + 80} ${R(76, 84)}`;
  ice.fill(path(`${near}V104Z`), '#c3cfee', -690, 0, 0.8);
  for (let i = 0; i < 26; i++) {
    const x = R(0, 2080);
    for (let j = 0; j < 7; j++) ice.ink(path(`M${x + j * 3} 88q${R(-3, 3)} -14 ${R(-6, 8)} ${R(-34, -18)}`), 1.3, 'rgba(92,78,84,.8)'); // prettier-ignore
  }
}
// Which building across the river a finger is on, if it is on one
const across = (x, y) => windows.find(q => x > q.x - 8 && x < q.x + q.w + 8 && y > q.y - q.over && y < q.y + q.h + 8);

/* ---------- The houses ---------- */
// A flower with six straight petals, cut into the wood
const flower = (s, x, y, r, color) => {
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    s.fill(oval(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.42, r * 0.2, a), color, 0, 0, 0.2);
  }
};
// The older kind of window frame, of bare wood: a ledge on top, a flower under it, shutters folded open, a sill on two feet
function bare(s, at, z) {
  const { win, w, hh, gable: g } = this;
  for (const [u, v, ww, wh] of win) {
    const [x, y] = at(u, v + wh);
    if (wh > 30) for (const a of [x - 21, x + ww + 6]) {
      s.fill(box(a, y - 2, 15, wh + 6, 1), GRAY, z + 4, 0, 0.1);
      for (let i = 0; i < 3; i++) {
        const panel = box(a + 2.5, y + 1 + (i * (wh + 3)) / 3, 10, wh / 3 - 3, 0.5);
        s.fill(panel, '#8b8178', z + 5, 0, 0.1);
        s.ink(panel, 1, 'rgba(40,26,24,.6)');
      }
    }
    s.fill(box(x - 8, y - 19, ww + 16, 15, 1), GRAY, z + 5, 0, 0.15);
    s.ink(box(x - 6, y - 17, ww + 12, 11, 1), 1, 'rgba(40,26,24,.5)');
    flower(s, x + ww / 2, y - 11.5, 7, '#5d4a40');
    for (const a of [x + 1, x + ww - 1]) s.wash(oval(a, y - 11.5, 2.4), '#5d4a40');
    s.fill(poly([x - 14, y - 19], [x - 9, y - 26], [x + ww + 9, y - 26], [x + ww + 14, y - 19]), '#dcd3c4', z + 8, 0, 0.5);
    s.fill(path(`M${x - 13} ${y - 23}q${ww / 2 + 13} -14 ${ww + 26} 0q2 4 -4 4h-${ww + 18}q-6 0 -4 -4z`), SNOW, z + 9, 0, 0.8); // prettier-ignore
    for (const a of [x - 3, x + ww - 3]) s.fill(box(a, y + wh + 8, 6, 9, 2), GRAY, z + 4, 0, 0.1);
  }
  // a band of carved half circles where the gable begins
  s.fill(box(...at(0, hh + 12), w, 20, 1), '#a89e92', z + 4, 0, 0.1);
  for (let u = 14; u < w - 4; u += 28) {
    const [x, y] = at(u, hh - 6);
    s.fill(path(`M${x - 12} ${y}a12 13 0 0 1 24 0z`), '#ddd4c5', z + 5, 0, 0.3);
    for (let i = 1; i < 6; i++) s.ink(path(`M${x} ${y}l${-Math.cos((i * Math.PI) / 6) * 11} ${-Math.sin((i * Math.PI) / 6) * 12}`), 1.2, 'rgba(40,32,40,.6)'); // prettier-ignore
  }
  // lace along both edges of the gable, and a short board that hangs from each end like a towel
  const steep = g / (w / 2),
    edge = (t, side) => at(w / 2 + side * t * (w / 2 + 20), hh + g - t * (w / 2 + 20) * steep - 15);
  for (const side of [-1, 1]) {
    s.line(path(`M${edge(0, side)}L${edge(1, side)}`), 11, GRAY, z + 7, 0, 0.2);
    for (let t = 0.05; t < 0.98; t += 0.066) {
      const [x, y] = edge(t, side);
      s.fill(oval(x, y + 6, 5.4), GRAY, z + 7, 0, 0.2);
      s.wash(oval(x, y + 5, 2), 'rgba(24,18,30,.85)');
    }
  }
  for (const [x, y] of [edge(0, 1), edge(0.97, 1), edge(0.97, -1)]) {
    s.fill(path(`M${x - 7} ${y}h14v30l-7 9l-7 -9z`), '#d2c8b9', z + 9, 0, 0.2);
    flower(s, x, y + 15, 6, '#5b524e');
  }
}
// The newer kind, painted: a pointed crown, scrolls at the lower corners, and lace sawn right through
function painted(s, at, z) {
  const { win } = this;
  for (const [u, v, ww, wh] of win) {
    const [x, y] = at(u, v + wh),
      mid = x + ww / 2,
      [l, r, b] = [x - 11, x + ww + 11, y + wh + 6];
    for (const a of [l, r - 8]) s.fill(box(a, y - 6, 8, wh + 12, 1), RED, z + 5, 0, 0.2);
    s.fill(path(`M${l - 5} ${y - 5}Q${l - 7} ${y - 16} ${l + 5} ${y - 17}Q${mid - 12} ${y - 18} ${mid} ${y - 33}Q${mid + 12} ${y - 18} ${r - 5} ${y - 17}Q${r + 7} ${y - 16} ${r + 5} ${y - 5}Z`), RED, z + 6, 0, 0.3); // prettier-ignore
    for (const q of [-15, 0, 15]) s.wash(oval(mid + q, y - 12, 3), '#f0dcc8');
    s.fill(oval(mid, y - 22, 3), '#f0dcc8', z + 7, 0, 0.3);
    s.fill(path(`M${l - 3} ${b}H${r + 3}Q${r + 6} ${b + 13} ${r - 7} ${b + 11}Q${mid + 10} ${b + 6} ${mid} ${b + 15}Q${mid - 10} ${b + 6} ${l + 7} ${b + 11}Q${l - 6} ${b + 13} ${l - 3} ${b}Z`), RED, z + 6, 0, 0.1); // prettier-ignore
    for (const q of [l + 4, r - 4]) s.wash(oval(q, b + 6, 2), '#f0dcc8');
    s.fill(path(`M${l - 6} ${y - 14}Q${mid - 10} ${y - 22} ${mid} ${y - 37}Q${mid + 10} ${y - 22} ${r + 6} ${y - 14}Q${r - 2} ${y - 19} ${mid + 10} ${y - 20}L${mid} ${y - 30}L${mid - 10} ${y - 20}Q${l + 2} ${y - 19} ${l - 6} ${y - 14}Z`), SNOW, z + 9, 0, 0.8); // prettier-ignore
  }
}
// Flat boards that lie along the wall, over a foot of white brick
function planked(house, s, R) {
  const { w, side, hh, z, col } = house,
    P = (u, v) => house.pt(u, v);
  longWall(house, s);
  for (let v = 28; v < hh + 8; v += 7) {
    s.fill(box(...P(0, v + 6.4), w, 5.8), R() < 0.5 ? col.front : col.board, z, 0, R(0.05, 0.25));
    s.ink(endLine(house, v), 1, 'rgba(10,14,34,.4)');
  }
  s.fill(poly(P(-3, -10), P(w, -10), P(w, 26), P(-3, 26)), '#b9b6c0', z + 3, 0, 0.1);
  s.fill(poly(P(w, -10), P(w + side, side * 0.2 - 10), P(w + side, side * 0.2 + 22), P(w, 26)), '#85839c', z - 28, 0.72);
  for (let v = 2, row = 0; v < 26; v += 7, row++) {
    s.ink(poly(P(-3, v), P(w, v)), 0.8, 'rgba(60,56,90,.4)');
    for (let u = (row % 2) * 8; u < w; u += 16) s.ink(poly(P(u, v), P(u, v + 7)), 0.8, 'rgba(60,56,90,.3)');
  }
  for (const u of [-2, w - 9]) s.fill(box(...P(u, hh + 6), 11, hh - 18), RED, z + 4, 0, 0.1);
}
function buildHouses() {
  const log = [[24, 26, 36, 46], [92, 26, 36, 46, 0], [24, 108, 36, 46, 0], [107, 108, 36, 46], [190, 108, 36, 46, 0], [112, 206, 26, 26, 0]]; // prettier-ignore
  houses = [
    new House({
      x: 806, z: -330, flip: 1, w: 250, side: 150, hh: 176, gable: 142,
      door: 166, win: log, adorn: bare, snow: 17,
      sideWin: [[0.36, 104, 0.26, 44]],
      col: { front: '#6f4a35', side: '#4a342c', log: '#745040', end: '#b98d63', frame: '#a49b90', roof: '#5a4c46', door: '#5d4a3e' }
    }),
    new House({
      x: 1404, z: -345, long: 1, w: 316, side: 120, hh: 152, gable: 66,
      walls: planked, adorn: painted, snow: 16,
      door: 246, win: [[26, 44, 38, 48], [100, 44, 38, 48, 0], [174, 44, 38, 48]],
      sideWin: [[0.34, 46, 0.3, 46]],
      col: { front: '#46698f', board: '#51769c', side: '#354f74', frame: '#cdb9a8', trim: RED, roof: '#5a4c46', door: '#7d3029' }
    })
  ]; // prettier-ignore
}

/* ---------- Things on the meadow ---------- */
function buildParts() {
  const R = dice(53);
  parts.hung = hungLantern();
  {
    // a barn on four legs, where the damp and the mice cannot reach
    const s = (parts.barn = new Sheet(260, 250, { ss: 1.5, snow: 1 }));
    for (const [x, y] of [[196, 214], [150, 214], [46, 240], [138, 240]]) s.fill(poly([x, y], [x + 1, y - 60], [x + 11, y - 60], [x + 12, y]), '#4d3b31', x > 145 ? -20 : 0, 0, 0.1); // prettier-ignore
    s.fill(poly([152, 96], [206, 84], [206, 176], [152, 188]), '#4a382f', -10, 0.7, 0.1);
    for (let y = 100; y < 186; y += 11) s.ink(path(`M152 ${y + 1}L206 ${y - 11}`), 1.6, 'rgba(10,8,18,.5)');
    s.fill(poly([40, 188], [40, 96], [96, 30], [152, 96], [152, 188]), '#54402f', 0);
    for (let y = 90; y < 184; y += 11) s.fill(box(38, y, 116, 10, 4), R() < 0.5 ? '#765a45' : '#674d3b', 1, 0, 0.22);
    for (let y = 36; y < 90; y += 11) s.fill(box(96 - (y - 30) * 0.85, y, (y - 30) * 1.7, 10, 3), '#674d3b', 1, 0, 0.2);
    for (let y = 95; y < 188; y += 11) for (const x of [38, 153]) s.fill(oval(x, y, 5.4), '#a98a68', 4);
    s.fill(box(78, 122, 34, 56, 1), '#352a26', 3, 0, 0.1);
    s.ink(path('M95 122V178'), 1.2, 'rgba(0,0,0,.6)');
    s.fill(poly([96, 26], [152, 14], [226, 96], [172, 112]), '#4a3b36', -5, 0.5, 0.3);
    lip(s, [{ line: [[172, 108], [226, 94]], z: -2, side: 0.5, sag: 0.4 }], 20, R);
    s.fill(poly([97, 14], [152, 3], [226, 82], [173, 96]), SNOW, -3, 0.5, 0.74);
    lip(s, gable([20, 112], [96, 26], [172, 112], 6), 19, R);
    s.fill(path('M34 190q60 -10 122 0q0 6 -8 5h-106q-8 0 -8 -5z'), SNOW, 6, 0, 0.8);
  }
  {
    // the gate of the yard, of planks under a little ridge, and a length of fence
    const s = (parts.gate = new Sheet(250, 176, { ss: 1.8, snow: 1 }));
    for (let x = 146; x < 240; x += 15) s.fill(poly([x, 172], [x, 78 + R(-3, 3)], [x + 6, 70], [x + 13, 78], [x + 13, 172]), '#66574c', -2, 0, R(0, 0.2)); // prettier-ignore
    for (const y of [100, 146]) s.fill(box(142, y, 104, 7, 1), '#7d6c5e', 0, 0, 0.3);
    for (let x = 32; x < 118; x += 14.5) s.fill(box(x, 64, 13.6, 106, 1), R() < 0.5 ? '#75624f' : '#836e59', 1, 0, R(0, 0.15));
    for (const y of [82, 140]) s.fill(box(32, y, 87, 8, 1), GRAY, 3, 0, 0.3);
    flower(s, 75, 112, 15, '#b3a898');
    for (const x of [18, 120]) block(s, x, 34, 15, 138, 10, '#5b4a3f', 4);
    s.fill(poly([6, 38], [22, 14], [150, 14], [158, 38]), '#54443b', 8, 0, 0.4);
    lip(s, [{ line: [[2, 36], [160, 36]], z: 9, side: 0, sag: 0.35 }], 15, R);
    s.fill(poly([6, 26], [22, 5], [150, 5], [156, 26]), SNOW, 9, 0, 0.74);
    lip(s, [{ line: [[144, 74], [246, 74]], z: 3, side: 0, sag: 0.2 }], 8, R);
  }
  {
    // a post with an arm for a lantern
    const s = (parts.post = new Sheet(120, 290, { ss: 1.8, snow: 1 }));
    block(s, 20, 12, 14, 274, 9, '#5b4a3f');
    s.line(path('M32 44H98'), 7, '#6b584a', 3, 0, 0.4);
    s.line(path('M33 78Q56 74 68 46'), 5, '#5b4a3f', 2, 0, 0.2);
    s.line(path('M92 46v10'), 2, '#2b2826', 3);
    s.line(path('M44 39H99'), 5, SNOW, 4, 0, 0.8);
    cap(s, 20, 12, 14, 9, 10, 4, R);
  }
  {
    // a green tin box for letters. The painted envelope was for those who could not read
    const s = (parts.mail = new Sheet(110, 176, { ss: 2.4, snow: 1 }));
    block(s, 40, 80, 14, 92, 10, '#5b4a3f', -1);
    block(s, 18, 34, 58, 58, 18, '#2e5a48', 1);
    s.ink(box(21, 37, 52, 52, 2), 1.4, 'rgba(210,190,130,.55)');
    s.fill(box(29, 42, 36, 5, 1), '#12201b', 3);
    s.fill(box(29, 55, 36, 24, 1), '#ece7da', 3, 0, 0.1);
    s.ink(path('M29 55L47 69L65 55M29 79L42 66M65 79L52 66'), 1.2, 'rgba(90,80,80,.7)');
    s.fill(oval(47, 70, 4.6), '#c0382c', 4, 0, 0.3);
    cap(s, 18, 34, 58, 18, 13, 4, R);
  }
  {
    // birch logs, stacked for the stove
    const s = (parts.wood = new Sheet(190, 116, { ss: 1.8, snow: 1 }));
    for (const x of [10, 166]) s.fill(box(x, 24, 8, 90, 1), '#4d3e36', 2, 0, 0.1);
    for (let row = 0; row < 5; row++) for (let i = 0; i < 9 - (row % 2); i++) {
      const [x, y] = [27 + i * 17 + (row % 2) * 8, 105 - row * 15];
      s.fill(oval(x, y, 8.6), '#cfc6c0', 1, 0, 0.1);
      s.fill(oval(x, y, 6.8), R() < 0.5 ? '#b98f66' : '#a67d58', 2, 0, 0.1);
      s.ink(oval(x, y, 3.2), 0.8, 'rgba(80,44,24,.5)');
    }
    lip(s, [{ line: [[8, 38], [182, 38]], z: 5, side: 0, sag: 0.3 }], 17, R);
    heap(s, 95, 34, 150, 14);
  }
  parts.board = noticeBoard({ wood: '#6b584a', back: '#9a8a74', snow: 12 });
  parts.legs = boardLegs('#54443b', R);
  parts.sign = mapBoard({ post: '#54443b', wood: '#7d6c5e', snow: 18 });
  parts.birch = birch(400, 470, 11);
  parts.birch2 = birch(260, 400, 4);
  parts.spruce = spruce(210, 400, 6, 0.8);
  Object.assign(parts, snowman());
}

/* ---------- The boot ---------- */
// A felt boot flies over the gate and lands in the snow, and its toe points somewhere. A tap turns it again
class Boot extends Actor {
  constructor() {
    super({ sheet: new Sheet(100, 80, { ss: 2, live: 1 }), x: 0, z: 0, py: 0.7, hitW: 34, hitH: 34, tone: 1, sink: 0 });
    this.gone = 1;
    this.toe = 0; // which way it points, as an angle
  }
  toss() {
    const { x, z } = gate;
    Object.assign(this, { gone: 0, shadow: true, t: 0, from: [x, z], to: [x + rnd(-20, 150), rnd(-220, -170)], high: 150, long: 1.5, end: rnd(0, 6.28), rest: 0 }); // prettier-ignore
    return { step: () => this.t < this.long };
  }
  touch() {
    if (this.t >= this.long) Object.assign(this, { t: 0, from: this.to, high: 34, long: 0.7, end: this.toe + rnd(1, 5), rest: 0 }); // prettier-ignore
  }
  onhit() {
    this.touch();
  }
  solidAt(x, y) {
    return !this.gone && super.solidAt(x, y);
  }
  trickNear(x, y, least) {
    return !this.gone && super.trickNear(x, y, least);
  }
  tick(dt) {
    if (this.gone) return;
    const flying = this.t < this.long;
    this.t += dt;
    const q = Math.min(1, this.t / this.long);
    this.x = mix(this.from[0], this.to[0], q);
    this.z = mix(this.from[1], this.to[1], q);
    this.k = 0.8 * scaleAt(this.z);
    this.up = this.high * 4 * q * (1 - q) + 4;
    this.flat = 1 - ease(Math.min(1, (1 - q) * 6)); // it lies down as it lands
    this.toe = this.end - (1 - q) * 9;
    if (flying && q === 1) {
      puff(this.x, 4, this.z + 6, 12, 70, 9);
      dent(this.x, this.z, 24, 5, 0.5, 18);
    }
    // after a while the snow has it, or its owner does
    this.rest += dt;
    this.sink = 40 * ease(Math.max(0, this.rest - 40) / 4);
    if (this.rest > 44) Object.assign(this, { gone: 1, shadow: false });
  }
  paint() {
    const s = this.sheet,
      [c, n] = [Math.cos(this.toe), Math.sin(this.toe)],
      low = mix(1, 0.5, this.flat), // seen from above, once it lies on the snow
      side = Math.cos(this.end) < 0 ? -low : low; // it never comes to rest with its sole up
    s.clear();
    s.through([c, n * low, -n * Math.sign(side), c * side, 50, 48], () => {
      s.fill(path('M-24 -30Q-14 -34 0 -31L1 -4Q18 -4 27 5Q32 14 24 20H-18Q-28 19 -26 6Z'), '#9b8d82', 2, 0, 0.4);
      s.fill(oval(-12, -31, 11.5, 3.6), '#3a302e', 3, 0, 0.2);
      s.ink(path('M-25 0Q-12 6 1 -4'), 1.6, 'rgba(40,30,30,.35)');
      s.fill(path('M-26 10Q0 14 29 9Q32 16 24 21H-18Q-27 20 -26 10Z'), '#2c2a30', 3, 0, 0.35); // a rubber galosh
    });
  }
  draw() {
    if (!this.gone) super.draw();
  }
}

/* ---------- Visitors ---------- */
// Long coats, big wool shawls over the head, and fur hats. Red is for one shawl only
const LOOKS = [
  { long: 1, plain: 1, coat: '#5a463a', coatD: '#43342b', mitten: '#8d8078', scarf: '#a8322c', hat: '#a8322c', trouser: '#6d625c' }, // prettier-ignore
  { long: 1, plain: 1, coat: '#38445f', coatD: '#28324a', mitten: '#b9ab98', scarf: '#8f949f', hat: '#8f949f', trouser: '#4a4440' }, // prettier-ignore
  { long: 1, plain: 1, coat: '#6a5a48', coatD: '#4e4236', mitten: '#3a332e', scarf: '#544a44', hat: '#3d302a', trouser: '#3a3634' } // prettier-ignore
];
// A light horse on the run, with its tail at `x0` and its hooves at `Y`.
//   gallop    where it is in its stride, or left out for a trot
//   turn      1 with its head turned to our side, -1 to the other
function runner(s, x0, Y, t, { coat, dark, mane, gallop, turn = 0, z }) {
  const run = gallop !== undefined,
    p = t * (run ? 9 : 10.5) + (gallop || 0),
    rock = run ? Math.sin(p) * 0.055 : 0,
    [c, n] = [Math.cos(rock), Math.sin(rock)],
    y = Y - 74 - (run ? Math.max(0, Math.sin(p + 0.6)) * 7 : Math.abs(Math.sin(p)) * 3);
  const leg = (u, phase, near, fore) => {
    const a = Math.sin(p + phase),
      lift = Math.max(0, Math.cos(p + phase)),
      reach = run ? 24 : 18,
      knee = [u + a * reach * 0.5 + (fore ? lift * 7 : -lift * 3), y + 44 - lift * 9],
      foot = [u + a * reach + (fore ? -lift * 3 : -lift * 9), Y - 3 - lift * (run ? 22 : 16)];
    s.line(path(`M${u} ${y + 14}L${knee}`), 9.5, near ? coat : dark, z + (near ? 3 : -3), 0, 0.15);
    s.line(path(`M${knee}L${foot}`), 6, near ? coat : dark, z + (near ? 3 : -3), 0, 0.15);
    s.line(path(`M${foot[0] - 1} ${foot[1]}h6`), 6, '#1d1716', z + (near ? 4 : -3), 0, 0.2);
  };
  s.through([c, n, -n, c, x0 + n * Y, (1 - c) * Y - n * 66], () => {
    const [h1, h2, f1, f2] = run ? [0, 0.7, 2.3, 3] : [0, Math.PI, Math.PI, 0];
    leg(24, h1, 0);
    leg(100, f1, 0, 1);
    const stream = Math.sin(p) * 5;
    s.fill(path(`M6 ${y - 14}Q-22 ${y - 18 + stream} -40 ${y + 6 + stream}Q-20 ${y + 2} -14 ${y + 14}Q-2 ${y + 6} 10 ${y - 4}Z`), mane, z - 1, -0.2, 0.3); // prettier-ignore
    s.fill(path(`M2 ${y - 6}Q6 ${y - 26} 32 ${y - 23}Q60 ${y - 17} 84 ${y - 24}Q108 ${y - 28} 116 ${y - 8}Q118 ${y + 16} 100 ${y + 20}Q74 ${y + 22} 52 ${y + 16}Q30 ${y + 22} 14 ${y + 18}Q0 ${y + 8} 2 ${y - 6}Z`), coat, z, 0, 0.4); // prettier-ignore
    leg(18, h2, 1);
    leg(94, f2, 1, 1);
    const nod = Math.sin(p * (run ? 1 : 2)) * 3;
    if (turn > 0) {
      // the neck bends down and out, and the face looks past us
      s.fill(path(`M84 ${y - 22}Q104 ${y - 46} 124 ${y - 42 + nod}L138 ${y - 18 + nod}Q126 ${y + 6} 104 ${y + 14}Z`), coat, z + 5, 0.3, 0.3); // prettier-ignore
      s.fill(path(`M82 ${y - 22}Q96 ${y - 52} 122 ${y - 48 + nod}L118 ${y - 36 + nod}Q106 ${y - 26} 100 ${y - 4}Q90 ${y - 8} 82 ${y - 22}Z`), mane, z + 6, 0, 0.3); // prettier-ignore
      for (const u of [120, 137]) s.fill(poly([u - 3, y - 42 + nod], [u + (u > 130 ? 6 : 0), y - 57 + nod], [u + 6, y - 40 + nod]), dark, z + 6, 0, 0.3); // prettier-ignore
      s.fill(path(`M117 ${y - 40 + nod}Q130 ${y - 50 + nod} 144 ${y - 40 + nod}Q148 ${y - 20 + nod} 146 ${y - 4 + nod}Q142 ${y + 6 + nod} 133 ${y + 4 + nod}Q126 ${y - 2 + nod} 124 ${y - 12 + nod}Z`), coat, z + 8, 0.35, 0.3); // prettier-ignore
      s.fill(path(`M131 ${y - 42 + nod}Q137 ${y - 24 + nod} 138 ${y - 6 + nod}Q142 ${y - 10 + nod} 141 ${y - 20 + nod}Z`), '#e5d8c6', z + 9, 0.3, 0.3); // prettier-ignore
      s.wash(oval(125, y - 27 + nod, 2.2), '#0c0908');
      s.wash(oval(143.500, y - 28 + nod, 1.8), '#0c0908');
      for (const u of [134, 141]) s.wash(oval(u, y + nod, 1.5), '#160e0c');
    } else {
      const f = turn < 0 ? 0.72 : 1, // seen partly from behind, its head is shorter
        X = u => 128 + (u - 128) * f;
      s.fill(path(`M84 ${y - 20}Q100 ${y - 56} 126 ${y - 72 + nod}L144 ${y - 54 + nod}Q130 ${y - 22} 108 ${y + 12}Z`), coat, z + 1, 0.2, 0.3); // prettier-ignore
      s.fill(path(`M${X(122)} ${y - 74 + nod}Q${X(138)} ${y - 80 + nod} ${X(149)} ${y - 62 + nod}L${X(167)} ${y - 42 + nod}Q${X(168)} ${y - 31 + nod} ${X(157)} ${y - 31 + nod}Q${X(140)} ${y - 38 + nod} ${X(130)} ${y - 52 + nod}Z`), coat, z + 2, 0.3, 0.3); // prettier-ignore
      for (const u of [124, 132]) s.fill(poly([X(u), y - 72 + nod], [X(u) + 3, y - 89 + nod], [X(u) + 8, y - 73 + nod]), dark, z + 3, 0, 0.3); // prettier-ignore
      s.fill(path(`M80 ${y - 22}Q92 ${y - 62} 122 ${y - 80 + nod}L131 ${y - 68 + nod}Q112 ${y - 54} 103 ${y - 18}Q92 ${y - 12} 80 ${y - 22}Z`), mane, z + 3, 0, 0.3); // prettier-ignore
      if (turn === 0) s.wash(oval(142, y - 62 + nod, 2), '#0c0908');
    }
  });
  return y;
}
const BAY = { coat: '#7a4a30', dark: '#4e2f22', mane: '#1f1614' };
// Three horses abreast before a low sleigh with straw in it. The middle one trots under the bow with the bells, and the
// other two canter with their heads turned out
function troika() {
  const s = live('troika', 560, 224),
    Y = 214;
  const paint = (t, up) => {
    runner(s, 394, Y - 18, t, { ...BAY, coat: '#5a3524', gallop: 1.6, turn: -1, z: -30 });
    s.line(path('M214 170Q300 160 440 134'), 5, '#8d7a62', -12, 0, 0.3); // the shaft on the other side
    // the bow over the neck of the middle one, seen almost from its side
    const bob = Math.abs(Math.sin(t * 10.5)) * 3;
    s.line(path(`M430 ${142 - bob}C418 ${24 - bob} 464 ${18 - bob} 463 ${112 - bob}`), 6.5, RED, -8, 0, 0.5);
    const y = runner(s, 346, Y - 8, t, { ...BAY, z: 0 });
    s.line(path(`M440 ${y - 40}Q462 ${y - 14} 450 ${y + 18}`), 9, '#4a2c22', 6, 0.2, 0.3); // a thick collar
    s.line(path(`M430 ${142 - bob}C416 ${66 - bob} 424 ${42 - bob} 441 ${42 - bob}`), 6.5, RED, 8, 0, 0.5);
    for (const [u, v] of [[421, 104], [423, 72], [439, 43]]) s.wash(oval(u, v - bob, 2), GOLD);
    for (const u of [440, 449]) s.fill(path(`M${u - 4} ${62 - bob + Math.sin(t * 12 + u) * 1.5}l2 -9h4l2 9q-4 3 -8 0z`), GOLD, 9, 0.1, 0.5); // prettier-ignore
    s.line(path(`M206 182Q300 176 432 ${146 - bob}`), 5, '#a08c70', 4, 0, 0.4);
    // the sleigh: two runners, and boards that open out toward the back
    s.line(path('M22 214H236Q262 212 266 186'), 6, '#6d5a4c', 14, 0, 0.4);
    for (const x of [58, 128, 200]) s.line(path(`M${x} 212V192`), 6, '#54443b', 13, 0, 0.1);
    const lift = up * 16;
    sitter(s, 92, 124, LOOKS[0], t, [-15, -2 - lift]);
    sitter(s, 138, 126, LOOKS[1], t, [20, -4 - lift]);
    sitter(s, 206, 116, { ...LOOKS[2], coat: '#6e5138', coatD: '#50392a' }, t, [30, 14]);
    for (let i = 0; i < 26; i++) s.line(path(`M${34 + i * 7} 158q${((i * 5) % 9) - 4} -7 ${((i * 7) % 13) - 6} ${-9 - ((i * 11) % 8)}`), 2.2, i % 2 ? '#c9a55e' : '#a98444', 9, 0, 0.4); // prettier-ignore
    s.fill(path('M26 194L10 142Q9 134 20 136L46 156H226Q246 154 256 140L264 144Q262 184 238 194Z'), '#6f2f2a', 12, 0, 0.15);
    for (const v of [168, 180]) s.ink(path(`M${22 - (v - 180) * 0.2} ${v}H250`), 1.6, 'rgba(30,8,10,.55)');
    s.line(path('M12 137L46 157H226Q247 155 257 141'), 5, '#9a4a3c', 14, 0, 0.6);
    // a striped rug over the side
    s.fill(poly([84, 152], [170, 152], [174, 184], [80, 184]), '#3c4a6c', 15, 0, 0.2);
    for (const [v, c] of [[158, '#c9b48c'], [166, '#a8322c'], [174, '#c9b48c']]) s.line(path(`M${84 - (v - 152) * 0.12} ${v}H${170 + (v - 152) * 0.12}`), 3, c, 16, 0, 0.2); // prettier-ignore
    lantern(s, 258, 176, 0.52, 18);
    runner(s, 322, Y, t, { ...BAY, coat: '#8a5638', gallop: 0, turn: 1, z: 20 });
    // straps on the near horse, and the reins
    s.line(path('M424 126Q440 146 430 164'), 4, '#3a241c', 28, 0.2, 0.3);
    s.ink(path('M426 146Q330 150 250 172M412 124V166'), 3, '#3a241c');
    s.ink(path('M236 131Q340 100 446 150M236 131Q360 92 486 100'), 1.8, '#3a241c');
  };
  return drawn({ sheet: s, paint, breath: [238, 104], z: -124, k: 0.92, speed: 92, hitW: 250, hitH: 160, lamp: [272, 40], reach: 380, tracks: [15, -15], steps: [[120, 4.4], [80, 4.4], [100, 4]], tone: 0.9 }); // prettier-ignore
}
// A brown hare, that sits up tall when it stops
const hare = () =>
  passer({
    sheet: live('hare', 110, 84),
    z: -60,
    k: 0.72,
    hitW: 36,
    hitH: 60,
    speed: 104,
    tone: 0.7,
    paint(s, still, ph) {
      const COAT = '#a9845c',
        ear = (x, y, lean, c) => {
          s.fill(path(`M${x} ${y}Q${x + lean - 5} ${y - 18} ${x + lean * 1.6} ${y - 30}Q${x + lean + 7} ${y - 14} ${x + 6} ${y}Z`), c, 3, 0, 0.3); // prettier-ignore
          s.wash(oval(x + lean * 1.6, y - 27, 2.4, 4), '#231a18');
        };
      if (still) {
        s.fill(path('M34 80Q24 62 38 46Q50 32 62 42Q70 58 66 80Z'), COAT, 1, 0, 0.3);
        s.fill(path('M54 48Q66 54 63 80H54Q58 62 54 48Z'), '#dccbb2', 2, 0.2, 0.2);
        s.fill(oval(40, 74, 14, 8), '#8d6c4a', 2, 0, 0.3);
        s.fill(oval(31, 75, 5), '#efe8dc', 1);
        s.line(path('M60 54L63 66'), 4, COAT, 3);
        ear(54, 32, -4, '#8d6c4a');
        ear(59, 32, 1, COAT);
        s.fill(path('M50 36Q54 26 64 30Q74 35 74 40Q68 46 58 45Q50 44 50 36Z'), COAT, 4, 0.2, 0.3);
        s.wash(oval(63, 35, 1.7), '#140e0c');
        return;
      }
      const q = Math.sin(ph * 0.8),
        y = 62 - Math.max(0, q) * 12;
      s.line(path(`M34 ${y + 2}L${26 - q * 16} ${Math.min(80, y + 18)}`), 6.500, '#8d6c4a', 1, 0, 0.2);
      s.line(path(`M66 ${y + 2}L${74 + q * 14} ${Math.min(80, y + 18)}`), 4.500, '#8d6c4a', 1, 0, 0.2);
      s.fill(path(`M22 ${y + 2}Q26 ${y - 18} 48 ${y - 16}Q68 ${y - 14} 76 ${y - 6}Q74 ${y + 8} 56 ${y + 8}Q34 ${y + 12} 22 ${y + 2}Z`), COAT, 2, 0, 0.35); // prettier-ignore
      s.fill(oval(21, y - 4, 5), '#efe8dc', 1);
      ear(74, y - 14, -9, '#8d6c4a');
      ear(78, y - 14, -7, COAT);
      s.fill(path(`M70 ${y - 10}Q76 ${y - 20} 86 ${y - 16}Q95 ${y - 11} 94 ${y - 6}Q86 ${y - 1} 76 ${y - 2}Z`), COAT, 4, 0.2, 0.3);
      s.wash(oval(85, y - 12, 1.7), '#140e0c');
    }
  });

/* ---------- Putting it together ---------- */
function build() {
  things = [];
  town();
  buildHouses();
  buildParts();
  const O = standIn(things),
    trees = [
      [parts.birch, 452, -300, 1],
      [parts.birch2, 60, -400, 1],
      [parts.birch2, 1905, -250, 1.05],
      [parts.spruce, 1352, -560, 0.8],
      [parts.spruce, 1276, -590, 0.62]
    ].map(([sheet, x, z, k]) => O(sheet, x, z, { k: k * scaleAt(z), sink: 14, sway: 0.0014, bend: 0.03 }));
  // the river lies where the snow would be, so it is drawn over it
  scenery(O, ice, -705, () => draw(ice, 960, 484, { py: 0, sz: -700, fog: 0.2, em: 1 }));
  const barns = [[200, -520, 1], [356, -560, 0.94]].map(([x, z, k]) => O(parts.barn, x, z, { k: k * scaleAt(z), sink: 10, solid: 1 })); // prettier-ignore
  O(parts.wood, 535, -262, { sink: 10, solid: 1 });
  gate = O(parts.gate, 900, -322, { px: 75 / 250, sink: 12, solid: 1, touch: () => fire('boot') });
  post = O(parts.post, 0, -40, { px: 27 / 120, sink: 12, solid: 1, fog: 0 });
  mail = O(parts.mail, 0, -39, { px: 47 / 110, sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  board = standBoard(O, parts);
  sign = standMap(O, parts.sign, 1640);
  const hang = { sheet: parts.hung, py: 6 / 104, len: 50, grab: 34, range: 300 };
  postLamp = new Lamp({ ...hang, cast: 1, color: [1.5, 0.82, 0.31], at: () => [post.x + 65 * post.k, 228 * post.k] });
  gateLamp = new Lamp({ ...hang, k: 0.62, z: gate.z + 14, cast: 0, color: [1.1, 0.6, 0.23], at: () => [gate.x + 52 * gate.k, 118 * gate.k] }); // prettier-ignore
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.15, 0.64, 0.25] })), postLamp, gateLamp]; // prettier-ignore
  boot = new Boot();
  things.push(...houses, boot);
  feet = [
    [post, 0],
    [mail, 0],
    [gate, -48],
    [gate, 50],
    ...barns.flatMap(b => [[b, -78], [b, 14]]),
    ...mapFeet(sign),
    ...[-67, 67].map(d => [board.legs, d]),
    ...trees.map(f => [f, 0])
  ]; // prettier-ignore
}

/* ---------- The sticker, a carved window with the troika in it ---------- */
// The outlines of its lettering, in Ruslan Display
const NAME =
  'M320.9 814.2q-4.2-.6-8.9-.6-4.7 0-9.2 .6 2.8 4.8 6.6 7.8 3.9 3.1 9.8 6 5.8 3 9.5 5.5 3.7 2.5 8.2 8.2 4.5 5.7 5.6 12-5 6.4-13.2 11.3-8.2 5-16.8 6.6-5.9-.5-14.8-3.2-8.8-2.8-13.3-2.8-4.5 0-9 2.8 1.9-5.3 6.2-13.3h.8q6.7 0 12.5 2.1 5.9 2.1 10.8 4.2 4.8 2 7.8 2 2.9 0 4.3-.4 0-6.8-4.3-11.3-2.3-2.4-3.9-3.7-1.6-1.3-4.9-3.6l-1.8-1.2q-7.1-4.9-11.7-10-4.5-5-6.6-12.4 3.3-7.4 6.5-12.8 9.9-2.4 20.5-2.4h4.6q9 0 20.5 2.5-1.7 6.9-4.1 12.4-8.7 .6-13.5 .6 1-2.4 1.8-6.9zM417.4 808q.4 6.8 .4 19.7 0 13-1.7 27.6-10.8 7-25.9 7-20 0-32.4-7-1.4-11.2-1.4-21.8 0-10.5 1.6-25.5h28q-4.2 22.6-4.4 43.4 4.4 3.9 12.6 3.9 8.2 0 12.6-2.9 .2-3.4 .2-9.9 0-16.4-2.9-34.5zM469 853h1q4.3 0 7-1.9 2.7-2 3.9-7 7.7 .2 12.5 .4-1.6 9.1-4.2 15.5h-59.4q14.1-25.2 30.8-44.7-2.5-.5-6.9-.5-4.3 0-7.9 2.6-3.5 2.7-4.4 7-8-.5-10.2-.7l3.2-15.7h57.9q-18.4 20-32 44 5.4 1 8.7 1zM533 805.6q20 0 32.6 5 4.5 8.9 4.5 18.1 0 11.7-8 20.4-11.7 12.4-31.5 12.4-6.9 0-18.7-1.6-4-20.9-4-38.6 0-6.1 .6-13.3 16.8-2.4 24.5-2.4zM536.1 813.4q-1.9 19.6-1.9 28 0 8.5 .3 13.8 5.6-3 8.8-10.1 3.2-7.1 3.2-14.5 0-7.3-2.7-12-2.6-4.7-7.7-5.2zM652.6 859.2v.8h-24.1q-.4-5.7-1.8-12.3-7.3 7.3-14.5 12.3h-24.3q-.7-4.3-.7-11.3 0-7 2.1-14.1 7.5-2.2 14.4-7.4 6.9-5.2 10-11.2-2.9-4.6-5.9-8h34.5q10.3 22.6 10.3 51.2zM624.9 840.1q-2.6-8.9-7.1-17.4-4.9 14.3-5.6 27.1 7.7-4.2 12.7-9.7zM709.4 844.1M721.9 844.5q-1.6 9.4-4.2 15.5h-51.1q-1.9-13.3-1.9-27.6 0-14.2 1.4-24.4h30q-6.9 26.3-7.1 44 4.9 1.1 9.4 1.1 4.4 0 7.1-2 2.6-2 3.9-7z'; // prettier-ignore
const REST =
  'M426.7 902.3M426.7 903.7q-3.4 1.8-8.4 2.8 3.6 1 7 1h.8q2.3 3.4 3 8.5h-10.9q-.4-2.9-1.7-5.1-1.2-2.1-3.1-2.8 0 .7 0 2.8 0 2.2 .2 5.1h-9.1q-1.3-6.1-1.3-11.3 0-5.2 .6-9.7h22q.9 4.2 .9 7.3zM414.3 897.8q-.5 3.7-.8 7.3 2.3-.4 3.8-1.7-.8-2.8-3-5.6zM465.9 895q.2 2.7 .2 8 0 5.2-.7 11.1-4.4 2.8-10.5 2.8-8.1 0-13.1-2.8-.5-4.5-.5-8.8 0-4.3 .6-10.3h11.3q-1.7 9.1-1.8 17.5 1.8 1.6 5.1 1.6 3.3 0 5.1-1.2 .1-1.4 .1-4 0-6.6-1.2-13.9zM493.5 897.5q-1.7-.2-3.6-.2-1.9 0-3.7 .2 1.1 2 2.6 3.2 1.6 1.2 4 2.4 2.3 1.2 3.8 2.2 1.5 1 3.3 3.3 1.8 2.3 2.3 4.8-2 2.6-5.3 4.6-3.4 2-6.8 2.7-2.4-.2-6-1.3-3.6-1.1-5.4-1.1-1.8 0-3.6 1.1 .8-2.1 2.5-5.4h.3q2.7 0 5.1 .9 2.4 .8 4.3 1.6 2 .9 3.2 .9 1.2 0 1.7-.2 0-2.8-1.7-4.6-.9-.9-1.6-1.5-.6-.5-2-1.4l-.7-.5q-2.9-2-4.7-4-1.9-2.1-2.7-5 1.3-3 2.6-5.2 4-1 8.3-1h1.9q3.6 0 8.2 1-.6 2.8-1.6 5-3.5 .3-5.5 .3 .4-1 .8-2.8zM528.1 897.5q-1.7-.2-3.6-.2-1.9 0-3.7 .2 1.2 2 2.7 3.2 1.6 1.2 3.9 2.4 2.4 1.2 3.9 2.2 1.5 1 3.3 3.3 1.8 2.3 2.3 4.8-2.1 2.6-5.4 4.6-3.3 2-6.8 2.7-2.3-.2-5.9-1.3-3.6-1.1-5.4-1.1-1.8 0-3.6 1.1 .7-2.1 2.5-5.4h.3q2.7 0 5.1 .9 2.3 .8 4.3 1.6 1.9 .9 3.1 .9 1.2 0 1.8-.2 0-2.8-1.8-4.6-.9-.9-1.5-1.5-.7-.5-2-1.4l-.7-.5q-2.9-2-4.7-4-1.9-2.1-2.7-5 1.3-3 2.6-5.2 4-1 8.3-1h1.8q3.7 0 8.3 1-.7 2.8-1.6 5-3.6 .3-5.5 .3 .4-1 .7-2.8zM559.4 895v1.1q0 11.1-1.4 19.9h-10.1q.8-3.9 .8-8.9 0-5.1-.7-12.1zM598.6 915.7v.3h-9.7q-.2-2.3-.7-5-3 3-5.9 5h-9.8q-.3-1.7-.3-4.6 0-2.8 .9-5.6 3-.9 5.8-3 2.8-2.1 4-4.6-1.1-1.8-2.4-3.2h14q4.1 9.1 4.1 20.7zM587.4 908q-1-3.6-2.8-7.1-2 5.8-2.3 11 3.1-1.7 5.1-3.9z'; // prettier-ignore
const sticker = () => {
  const N = '#1b2352',
    S = '#fbfcfd',
    C = '#fbeed2',
    G = '#ffcf70',
    frame = 'M500 34Q552 118 690 126Q806 124 854 178V800H146V178Q194 124 310 126Q448 118 500 34Z',
    ribbon = 'M40 760H960L926 852L960 944H40L74 852Z',
    R = dice(19),
    dots = (list, r, color) => `<g fill="${color}">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,
    stars = Array.from({ length: 18 }, () => [R(230, 770).toFixed(), R(240, 470).toFixed()]),
    gold = [[440, 440], [500, 446], [560, 440], [412, 400], [470, 402], [530, 402], [588, 400], [440, 358], [500, 362], [560, 358], [480, 318], [520, 318]].map(([x, y]) => `M${x} ${y - 9}l3 6l6 3l-6 3l-3 6l-3 -6l-6 -3l6 -3z`).join(''), // prettier-ignore
    // a horse from the front, with its head turned by `turn` degrees
    horse = (x, y, turn, coat, k) =>
      `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-62 180Q-70 60 -34 0H34Q70 60 62 180Z" fill="${coat}"/><g transform="rotate(${turn})"><path d="M-40 -84L-46 -132L-14 -96ZM40 -84L46 -132L14 -96Z" fill="${coat}"/><path d="M-44 -88Q0 -112 44 -88Q48 -20 30 44Q26 86 0 88Q-26 86 -30 44Q-48 -20 -44 -88Z" fill="${coat}"/><path d="M-10 -70Q0 -80 10 -70L8 40Q0 56 -8 40Z" fill="${C}"/><path d="M-18 -102Q0 -120 18 -102Q8 -70 4 -52Q-14 -76 -18 -102Z" fill="#1f1614"/><path d="M-38 6H38M-44 -44L-34 6M44 -44L34 6" stroke="#3a241c" stroke-width="7" fill="none"/><circle cx="-30" cy="-40" r="6" fill="#120c0a"/><circle cx="30" cy="-40" r="6" fill="#120c0a"/><ellipse cx="-12" cy="66" rx="5" ry="7" fill="#1f1614"/><ellipse cx="12" cy="66" rx="5" ry="7" fill="#1f1614"/></g></g>`; // prettier-ignore
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<clipPath id="a"><path d="M226 232H774V800H226Z"/></clipPath><g fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round"><path d="${frame}"/><path d="${ribbon}"/></g>
<path d="${frame}" fill="#a8352f"/><path d="M180 196Q210 158 314 160Q452 154 500 84Q548 154 686 160Q790 158 820 196Z" fill="none" stroke="${G}" stroke-width="7" stroke-linejoin="round"/>
${dots([[270, 188], [340, 188], [410, 184], [590, 184], [660, 188], [730, 188], [186, 260], [186, 330], [186, 400], [186, 470], [186, 540], [186, 610], [186, 680], [814, 260], [814, 330], [814, 400], [814, 470], [814, 540], [814, 610], [814, 680]], 11, C)}
<g fill="${C}">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="500" cy="136" rx="7" ry="13" transform="rotate(${a} 500 152)"/>`).join('')}</g>
<path d="M214 220H786V800H214Z" fill="${C}"/><g clip-path="url(#a)"><path d="M226 232H774V800H226Z" fill="${N}"/>${dots(stars, 3, C)}
<path d="M424 470H576V640H424Z" fill="#e3e8f5"/><path d="M450 490h14v90h-14ZM493 490h14v90h-14ZM536 490h14v90h-14Z" fill="#59659c"/><path d="M434 476C352 440 372 372 446 338Q492 312 500 244Q508 312 554 338C628 372 648 440 566 476Z" fill="#2f55a8"/><path d="${gold}" fill="${G}"/><path d="M390 400Q400 352 452 334Q474 324 486 304Q466 344 436 360Q410 374 390 400Z" fill="${S}"/>
<path d="M200 640Q360 590 500 604T800 636V820H200Z" fill="#c3cfee"/>
${horse(338, 648, 17, '#9a5c3a', 0.92)}${horse(662, 648, -17, '#9a5c3a', 0.92)}
<path d="M412 760C392 560 420 452 500 448S608 560 588 760" fill="none" stroke="#c8402f" stroke-width="22"/><path d="M404 660h20M407 600h20M418 540h20M446 490l12 14M596 660h-20M593 600h-20M582 540h-20M554 490l-12 14" stroke="${G}" stroke-width="7"/>
${horse(500, 640, 0, '#7a4630', 1.06)}<path d="M484 480l5 -22h22l5 22q-16 10 -32 0z" fill="${G}"/><circle cx="500" cy="486" r="6" fill="#8a5a18"/>
<path d="M200 752Q350 722 500 736T800 748V820H200Z" fill="${S}"/></g>
<path d="M500 232V262M226 232H774" stroke="${C}" stroke-width="10"/>
<g transform="translate(716 706)"><path d="M-34 6L-64 26L-34 24Z" fill="#23232e"/><path d="M-40 10Q-34 -26 2 -28Q34 -24 34 6Q28 40 -4 40Q-34 38 -40 10Z" fill="#8d93a8"/><path d="M4 -8Q36 -10 34 10Q26 40 -4 40Q-10 14 4 -8Z" fill="#e0533f"/><path d="M-2 -20Q6 -40 28 -34Q42 -26 34 -10Q14 -4 -2 -20Z" fill="#23232e"/><path d="M36 -26l13 7l-13 5z" fill="#4a4a52"/><circle cx="24" cy="-24" r="3.4" fill="#fff"/></g>
<path d="${ribbon}" fill="${N}"/><path d="M74 780H926L900 852L926 924H74L100 852Z" fill="none" stroke="${G}" stroke-width="5"/>
<path d="${NAME}" fill="${C}"/><path d="${REST}" fill="${G}" transform="translate(0 -9)"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'suzdal',
  name: 'Suzdal, Russia',
  picture:
    'A snowy meadow at night with two carved wooden houses, and across a frozen river a little log church, a white cathedral with five blue domes, a long white house and a tall bell tower.', // prettier-ignore
  about: {
    text: 'Suzdal is a small old town in Russia, first named in the chronicles under the year 1024. The white cathedral across the river was begun in the 1220s, and gold stars cover the blue domes. The river is the Kamenka, frozen hard. Both carved houses really stand in Suzdal, but not here, so we brought them to the bank. It is an evening lit by kerosene, in no particular year.', // prettier-ignore
    links: [['Photos of the Suzdal Kremlin', 'https://commons.wikimedia.org/wiki/Category:Suzdal_Kremlin']]
  },
  sticker,
  stickerSays:
    'A sticker like a carved red window. In it are three horses under a bow with a bell, and a blue dome with gold stars, with a bullfinch on the sill. It says Suzdal, Russia.', // prettier-ignore
  notices,
  board: { frame: '#54443b', wood: '#9a8a74', pin: RED },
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
    at(post, n ? 0.12 : 0.55, n ? 10 : -60, n ? 0.8 : 0.9);
    Object.assign(postLamp, { z: post.z + 14, k: 0.8 * post.k });
    at(mail, n ? 0.34 : 0.66, n ? 130 : 0, n ? 0.8 : 0.9);
    at(board.legs, n ? 0.57 : 0.13, n ? 90 : 0, n ? 0.84 : 0.95);
    board.hang();
    at(sign, n ? 0.87 : 0.9, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    drawStar();
    draw(far, 960, TOP, { py: 0, sz: -4000, fog: 0.08, em: 1 }); // too far off for any lamp here to light it
    for (const q of windows) draw(q.sheet, q.x + q.w / 2, q.y, { py: 0, sz: -4000, fog: 0, em: q.em });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    relight(dt, windows.map(q => [q, 2.2])); // prettier-ignore
    boot.tick(dt);
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.03, 0.037, 0.074];
    m.moon = [0.07, 0.084, 0.136];
    m.fog = [0.026, 0.034, 0.068];
    m.s0 = [0.004, 0.007, 0.026];
    m.s1 = [0.036, 0.048, 0.104];
  },
  // a tap on a building across the river puts out its lights, and one on the sky brings a shooting star
  sky: (x, y) => (across(x, y) ? 'windows' : 'star'),
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from) },
    troika: { odds: 4, start: troika },
    hare: { odds: 2, start: hare },
    boot: { odds: 2, start: () => boot.toss() },
    windows: { odds: 1, start: at => (putOut(at ? across(at.x, at.y) : any(windows)), { step: () => false }) },
    star: { odds: 1.4, start: at => shootingStar({ low: 170, ...at }) },
    shed: { odds: 1.6, start: () => slideOff(houses) },
    tree: { odds: 1.4, start: () => sift(things) }
  }
};
