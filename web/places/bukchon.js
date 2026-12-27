// An open place among the old houses of Bukchon in Seoul, on a winter night in the 1960s.
// Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, clamp, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { world } from '../engine/world.js';
import { acts } from '../engine/surprises.js';
import { cat } from '../kit/cat.js';
import { Flame } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { haze, ridge } from '../kit/hills.js';
import { slideOff } from '../kit/house.js';
import { lantern } from '../kit/lantern.js';
import { lands } from '../kit/owl.js';
import { crossing, handsUp, live, person, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { block, cap, round } from '../kit/solid.js';
import { TileHouse, tileRoof } from '../kit/tiled.js';
import { birch, pine, sift } from '../kit/trees.js';
import notices from './bukchon-notices.js';

let far, feet, mail, board, jars, coal, stove, pole, sign, signLamp, old;
let houses = [],
  things = [],
  lamps = [],
  flames = [],
  row; // the gate, its wall and the house beside it leave no gap to walk through
const parts = {};
const perch = [0, 0]; // where the magpie lands
const WOOD = '#5a3d2c',
  RED = '#d5382c',
  BLUE = '#2f5fae';

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [-100, -200],
    [420, -215],
    [960, -250],
    [1500, -205],
    [2020, -190]
  ],
  [
    [1000, -640],
    [980, -250],
    [900, 200],
    [970, 1150]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.7 + drifts(houses, x, z) * 0.5 + mounds(feet, x, z) * 0.8;

/* ---------- Far away ---------- */
// The hill of rock behind the old quarter, and roof above roof climbing toward it
function quarter() {
  const R = dice(73);
  far = new Sheet(2080, 400, { ss: 1.1 });
  ridge(far, 200, [[240, 168], [520, 150], [700, 96], [830, 40], [960, 84], [1130, 142], [1400, 120], [1700, 160], [2090, 146]], '#565d86', 0.15, R); // prettier-ignore
  const hill = ridge(far, 262, [[240, 236], [560, 226], [900, 210], [1240, 218], [1600, 230], [2090, 240]], '#7c86ae', -0.1, R); // prettier-ignore
  for (let i = 0; i < 64; i++) {
    const near = i / 64,
      w = R(56, 96) * (0.6 + near * 0.7),
      x = R(-20, 2060),
      foot = Math.min(hill(x) + near * 58, 278 + near * 14),
      h = w * 0.24,
      z = -960 + i,
      eave = foot - h;
    far.fill(box(x, eave - 2, w, h + 2), '#a89c92', z, 0, 0.05);
    far.fill(path(`M${x - 9} ${eave - 3}Q${x + w / 2} ${eave + 4} ${x + w + 9} ${eave - 3}L${x + w - 4} ${eave - h * 0.95}Q${x + w / 2} ${eave - h * 0.8} ${x + 4} ${eave - h * 0.95}Z`), '#b9c4e0', z + 0.2, 0, 0.75); // prettier-ignore
    for (let u = 4; u < w; u += 7) far.ink(path(`M${x + u} ${eave - h * 0.8}L${x - 6 + (u * (w + 12)) / w} ${eave}`), 1, 'rgba(70,80,120,.35)'); // prettier-ignore
    far.line(path(`M${x + 3} ${eave - h}Q${x + w / 2} ${eave - h * 0.85} ${x + w - 3} ${eave - h}`), 3, '#454b5e', z + 0.4, 0, 0.1); // prettier-ignore
    if (R() < 0.55) far.fill(box(x + w * R(0.2, 0.65), foot - h * 0.72, w * 0.14, h * 0.5, 1), '#ffbf6a', z + 0.5, 0, 0, '#ffbf6a'); // prettier-ignore
  }
  haze(far, 300);
}

/* ---------- The houses ---------- */
const col = { front: '#efe4cc', side: '#cdbfa4', frame: '#4f3626', trim: '#4a3224', post: '#4a3224', foot: '#6a6c77', door: '#5f4230' }; // prettier-ignore
// A plank door with iron rings, for a gate
class Gate extends TileHouse {
  leaf(s, x, y, w, h, open) {
    super.leaf(s, x, y, w, h, open);
    const by = Math.cos(open * 1.35);
    for (const v of [0.2, 0.8]) s.fill(box(x + 3, y + h * v, Math.max(4, w * by - 6), 5, 1), '#2f2622', this.z + 7, 0, 0.1); // prettier-ignore
    s.ink(oval(x + w * by * 0.8, y + h * 0.5, 5), 2.4, '#b08a4a');
  }
}
function buildHouses() {
  const paper = (...us) => us.map(([u, w, dim]) => [u, 52, w, 60, ...(dim ? [0] : [])]),
    size = { hh: 132, gable: 92, side: 130, over: 36, lift: 18, col };
  const left = new TileHouse({ ...size, x: 232, z: -330, w: 400, door: 246, win: paper([28, 56, 1], [110, 56], [326, 48, 1]), sideWin: [[0.35, 56, 0.3, 44]] }), // prettier-ignore
    back = new TileHouse({ ...size, x: 700, z: -640, w: 380, door: 42, win: paper([128, 56, 1], [210, 56], [300, 56, 1]) }), // prettier-ignore
    right = new TileHouse({ ...size, x: 1800, z: -340, flip: 1, w: 360, door: 246, win: paper([28, 56], [110, 56, 1]), sideWin: [[0.35, 56, 0.3, 44]] }), // prettier-ignore
    gate = new Gate({ x: 1004, z: -400, w: 150, side: 60, hh: 146, gable: 58, over: 40, lift: 16, door: 52, col, win: [], chimney() {} }); // prettier-ignore
  houses = [left, back, right, gate];
  row = { z: gate.z - 4, ends: [gate.ends[0], right.ends[1]] };
}

/* ---------- Things in the lane ---------- */
// A lantern of silk, red above and blue below
function silk(s, x, y, k = 1) {
  s.through([k, 0, 0, k, x, y], () => {
    const half = (d, color, light) => {
      const g = s.e.createRadialGradient(0, 0, 3, 0, 0, 34);
      g.addColorStop(0, light);
      g.addColorStop(1, color);
      s.fill(path(d), color, 2, 0, 0.1, g);
    };
    half('M-19 -30H19Q25 -14 24 0H-24Q-25 -14 -19 -30Z', RED, '#ffb27a');
    half('M-24 0H24Q25 14 19 28H-19Q-25 14 -24 0Z', BLUE, '#7fa6f0');
    s.ink(path('M-9 -30Q-12 0 -9 28M9 -30Q12 0 9 28'), 1.2, 'rgba(40,10,20,.4)');
    s.fill(box(-15, -36, 30, 7, 2), '#2a2024', 4, 0, 0.3);
    s.fill(box(-14, 27, 28, 6, 2), '#2a2024', 4, 0, 0);
    s.ink(path('M0 -36V-46M0 33V40'), 2, '#2a2024');
    s.line(path('M-6 40H6'), 3, '#2a2024', 4);
    for (const [a, c] of [[-4, RED], [0, BLUE], [4, RED]]) s.ink(path(`M${a} 40v12`), 2.4, c); // prettier-ignore
  });
}
// A round sauce jar with a wide lid
function crock(s, x, y, w, h, z) {
  round(10, (a, b, side) => {
    s.fill(path(`M${x + a * w * 0.3} ${y}Q${x + a * w * 0.66} ${y - h * 0.62} ${x + a * w * 0.38} ${y - h}L${x + b * w * 0.38} ${y - h}Q${x + b * w * 0.66} ${y - h * 0.62} ${x + b * w * 0.3} ${y}Z`), '#7a4430', z, side, 0.1); // prettier-ignore
  });
  s.ink(path(`M${x - w * 0.47} ${y - h * 0.62}q${w * 0.47} ${h * 0.1} ${w * 0.94} 0`), 2, 'rgba(255,200,150,.25)');
  s.fill(path(`M${x - w * 0.46} ${y - h}Q${x} ${y - h - 12} ${x + w * 0.46} ${y - h}Q${x} ${y - h + 7} ${x - w * 0.46} ${y - h}Z`), '#5f3424', z + 2, 0, 0.6); // prettier-ignore
  s.fill(path(`M${x - w * 0.44} ${y - h - 1}Q${x - w * 0.36} ${y - h - w * 0.34} ${x} ${y - h - w * 0.36}T${x + w * 0.44} ${y - h - 1}Q${x} ${y - h + 5} ${x - w * 0.44} ${y - h - 1}Z`), SNOW, z + 3, 0, 0.75); // prettier-ignore
}
function buildParts() {
  const R = dice(31);
  {
    const s = (parts.silk = new Sheet(64, 110, { ss: 2.6 }));
    silk(s, 32, 50);
  }
  {
    // the lamp on the map board: plain paper, square
    const s = (parts.hung = new Sheet(64, 104, { ss: 2.4 }));
    const g = s.e.createRadialGradient(32, 58, 3, 32, 58, 34);
    g.addColorStop(0, '#fff0cc');
    g.addColorStop(1, '#c98a44');
    s.fill(box(14, 34, 36, 48, 2), '#efe0c0', 2, 0, 0.1, g);
    for (const x of [13, 31, 49]) s.fill(box(x - 1, 32, 3, 52), WOOD, 3, 0, 0.1);
    for (const y of [32, 57, 82]) s.fill(box(12, y, 40, 3), WOOD, 3, 0, 0.2);
    s.ink(path('M32 32V6'), 2.4, '#2a2624');
  }
  {
    // a wooden pole with a bulb under a tin shade
    const s = (parts.pole = new Sheet(130, 330, { ss: 1.8, snow: 1 }));
    s.fill(poly([30, 326], [33, 10], [42, 10], [46, 326]), '#5b4738', 0, 0.1, 0.1);
    s.wash(poly([38, 326], [38, 10], [42, 10], [46, 326]), 'rgba(16,12,34,.35)');
    for (let i = 0; i < 12; i++) s.ink(path(`M${35 + R(0, 7)} ${R(20, 200)}v${R(30, 90)}`), 1, 'rgba(20,12,16,.4)');
    s.line(path('M38 52Q66 36 88 50'), 4, '#2c2a2e', 3, 0, 0.3);
    s.fill(path('M66 66Q70 50 88 49Q106 50 110 66Z'), '#54606a', 6, 0, 0.4);
    s.fill(oval(88, 69, 8, 9), '#ffe9b0', 5, 0, 0, '#ffe2a0');
    s.fill(path('M68 60Q70 44 88 43T108 60Q88 50 68 60Z'), SNOW, 8, 0, 0.8);
    s.fill(path('M31 12Q30 2 38 2T45 12Z'), SNOW, 4, 0, 0.8);
    s.fill(box(20, 24, 36, 5, 1), '#4a3a2e', 4, 0, 0.3);
    for (const x of [24, 52]) s.fill(box(x - 3, 16, 6, 9, 2), '#d8d2c4', 5, 0, 0.3);
    s.line(path('M20 23H56'), 4, SNOW, 6, 0, 0.8);
  }
  {
    // jars on their low stone stand
    const s = (parts.jars = new Sheet(270, 170, { ss: 1.9, snow: 1, side: 10 }));
    block(s, 14, 122, 206, 42, 34, '#7b7780', -6);
    for (let u = 14; u < 214; u += 34) s.ink(path(`M${u + 17} 124v18M${u + 34} 142v20M14 142H220`), 1.4, 'rgba(20,16,34,.4)'); // prettier-ignore
    cap(s, 14, 122, 206, 34, 9, -5, R);
    crock(s, 62, 112, 62, 74, 0);
    crock(s, 134, 110, 70, 88, 0);
    crock(s, 200, 113, 52, 60, 1);
    crock(s, 40, 124, 40, 44, 6);
    crock(s, 98, 126, 46, 48, 7);
    crock(s, 160, 126, 42, 42, 7);
  }
  {
    // an iron drum turned into a stove, with sweet potatoes on top and a fire at its foot
    const s = (parts.stove = new Sheet(156, 176, { ss: 2, snow: 1 }));
    round(12, (a, b, side) => s.fill(box(78 + a * 50, 74, (b - a) * 50, 86), '#5a4a46', 0, side, 0.1));
    s.fill(oval(78, 74, 50, 11), '#6d5a52', 2, 0, 0.7);
    for (const y of [88, 146]) s.ink(path(`M28 ${y}Q78 ${y + 13} 128 ${y}`), 3, 'rgba(20,12,14,.5)');
    const g = s.e.createRadialGradient(78, 138, 2, 78, 138, 20);
    g.addColorStop(0, '#fff0b8');
    g.addColorStop(0.5, '#ff9a3c');
    g.addColorStop(1, '#a8320f');
    s.fill(path('M60 146V132Q60 126 66 126H90Q96 126 96 132V148Q78 151 60 146Z'), '#c2501c', 4, 0, 0, g);
    for (const x of [68, 78, 88]) s.fill(box(x - 1.5, 126, 3, 23), '#2c2020', 5, 0, 0.1);
    // the pipe, and what is done on top
    s.fill(box(98, 12, 13, 66, 2), '#4a4246', -1, 0.2, 0.1);
    s.fill(poly([92, 14], [104, 2], [118, 14]), '#4a4246', 1, 0, 0.5);
    for (const [x, y, a] of [[52, 68, 0.3], [70, 72, -0.2], [62, 62, 0.1]]) s.fill(oval(x, y, 13, 6, a), '#8a3f4c', 6, 0, 0.4); // prettier-ignore
    for (const x of [40, 72, 104]) s.fill(box(x, 158, 12, 12), '#8a8088', 6, 0, 0.1); // it stands on bricks
  }
  {
    // a mailbox with a rounded top, red and blue, as from 1967. Which part was which is our guess. No mark on it and no words
    const s = (parts.mail = new Sheet(80, 150, { ss: 2.4, snow: 1 }));
    s.fill(box(30, 98, 18, 48), '#27406e', -1, 0, 0.1);
    block(s, 14, 32, 48, 72, 14, '#3f6bb0', 0);
    s.fill(box(14, 32, 48, 34), '#d8382e', 1, 0, 0.05);
    s.wash(poly([62, 32], [72.5, 30], [72.5, 64], [62, 66]), 'rgba(190,40,36,.8)');
    s.fill(path('M14 34Q14 12 38 12T62 34Z'), '#d8382e', 1, 0, 0.3);
    s.fill(box(22, 46, 32, 5, 2), '#2a0e0c', 3, 0, 0);
    s.fill(path('M19 45Q38 36 57 45V42Q38 32 19 42Z'), '#dd5a4c', 4, 0, 0.5);
    s.ink(box(22, 70, 32, 28, 3), 1.6, 'rgba(10,20,60,.6)');
    s.fill(path('M10 26Q12 6 38 5Q64 6 73 22Q62 18 54 22Q42 17 32 22Q20 19 10 26Z'), SNOW, 6, 0, 0.75);
  }
  // prettier-ignore
  parts.board = noticeBoard({ wood: WOOD, back: '#a58a66', snow: 9 }, [
    [28, 38, 32, 26, -0.04, '#f2e7cf', 3], [66, 37, 28, 34, 0.03, '#e6d2a4', 5], [101, 38, 34, 24, -0.03, '#f4ecda', 3],
    [27, 71, 30, 32, 0.04, '#eadcc0', 4], [63, 77, 36, 24, -0.05, '#f0dfb4', 3], [105, 69, 28, 34, 0.04, '#f2e7cf', 5]
  ]);
  {
    // its legs, and the small tiled roof over it
    const s = (parts.legs = new Sheet(260, 260, { ss: 1.7, snow: 1 }));
    for (const x of [50, 184]) block(s, x, 60, 12, 196, 10, WOOD, -4);
    tileRoof(s, (u, v) => [42 + u, 256 - v], { w: 160, side: 26, low: 196, high: 226, over: 22, lift: 8, z: 0, snow: 9, roll: R }); // prettier-ignore
  }
  {
    // a garden wall with patterns in its brick, and a small tiled roof of its own
    const s = (parts.wall = new Sheet(430, 170, { ss: 1.7, snow: 1, side: 12 }));
    s.fill(box(24, 44, 370, 124), '#a4573c', -2, 0, 0.05);
    for (let y = 46, row = 0; y < 128; y += 8, row++)
      for (let x = 24 + (row % 2 ? -9 : 0); x < 392; x += 18) s.fill(box(Math.max(24, x), y, Math.min(394, x + 16.6) - Math.max(24, x), 6.8), ['#b9674a', '#ab5a40', '#c27556'][(R() * 3) | 0], 0, 0, 0.1); // prettier-ignore
    s.fill(box(20, 128, 378, 40), '#77747d', 2, 0, 0.15);
    for (let x = 24; x < 396; x += 42) s.ink(path(`M${x} 130v18M${x + 21} 148v20M20 148H398`), 1.4, 'rgba(20,16,34,.4)'); // prettier-ignore
    // squares within squares, in pale mortar
    for (let x = 46; x < 380; x += 70) {
      for (const d of [0, 9, 18]) s.ink(box(x + d, 60 + d, 54 - 2 * d, 54 - 2 * d), 2.6, '#e8d7bd');
      s.ink(path(`M${x} 60l54 54M${x + 54} 60l-54 54`), 1.6, 'rgba(232,215,189,.6)');
    }
    tileRoof(s, (u, v) => [24 + u, 168 - v], { w: 370, side: 18, low: 122, high: 146, over: 14, lift: 0, z: 6, snow: 10, roll: R }); // prettier-ignore
  }
  {
    // coal that has burned out, pressed into cylinders with holes, and one crumbled over the ice
    const s = (parts.coal = new Sheet(130, 84, { ss: 2.2, snow: 1 })),
      one = (x, y, z) => {
        s.fill(path(`M${x - 17} ${y - 22}V${y}Q${x} ${y + 9} ${x + 17} ${y}V${y - 22}Z`), '#c7a78e', z, 0.2, 0.1);
        s.fill(oval(x, y - 22, 17, 6.4), '#dcc2aa', z + 1, 0, 0.6);
        for (const [u, v] of [[-10, 0], [-4, -3], [4, -3], [10, 0], [-4, 3], [4, 3], [0, 0]]) s.fill(oval(x + u, y - 22 + v, 1.9, 1.1), '#6d5042', z + 2, 0, 0); // prettier-ignore
      };
    one(30, 70, 0);
    one(66, 73, 1);
    one(47, 50, 3);
    s.fill(path('M31 27Q34 16 47 16T63 27Q47 34 31 27Z'), SNOW, 6, 0, 0.8);
    for (let i = 0; i < 34; i++) s.fill(oval(R(84, 126), R(68, 80), R(1, 3.4), R(1, 2)), i % 3 ? '#c7a78e' : '#a88670', 2, 0, 0.4); // prettier-ignore
  }
  parts.sign = mapBoard({ post: '#4a3224', wood: '#6f4f38', snow: 14 });
  Object.assign(parts, snowman());
}
// The last fruit on a persimmon tree, left up there for the magpies
function persimmons() {
  const s = birch(420, 470, 23, { bark: '#54463f', twig: '#463a37', thick: 15 }),
    R = dice(12);
  // prettier-ignore
  for (const [x, y] of [[132, 150], [180, 96], [236, 128], [268, 118], [310, 160], [208, 172], [158, 214], [286, 214]]) {
    s.ink(path(`M${x} ${y - 16}V${y - 6}`), 1.6, '#463a37');
    s.fill(oval(x, y, 8.4, 7.6), '#e8692a', 6, R(-0.2, 0.2), 0.25);
    s.fill(path(`M${x - 7} ${y - 4}Q${x} ${y - 13} ${x + 7} ${y - 4}Q${x} ${y - 1} ${x - 7} ${y - 4}Z`), SNOW, 8, 0, 0.8); // prettier-ignore
  }
  return s;
}

/* ---------- Putting it together ---------- */
function build() {
  things = [];
  quarter();
  buildHouses();
  buildParts();
  const O = standIn(things),
    tree = (sheet, x, z, k, o) => O(sheet, x, z, { k: k * scaleAt(z), sink: 14, sway: 0.0012, bend: 0.025, ...o });
  old = tree(persimmons(), 60, -180, 1);
  const trees = [old, tree(pine(270, 470, 8), 610, -690, 1), tree(pine(230, 380, 19), 1450, -640, 1.1, { flip: 1 }), tree(pine(260, 430, 27), 1850, -520, 1)], // prettier-ignore
    [left, , right, gate] = houses;
  mail = O(parts.mail, 0, -39, { sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  const legs = O(parts.legs, 0, -60, { sink: 16, solid: 1, fog: 0 });
  board = O(parts.board, 0, -59, { sink: 0, solid: 1, fog: 0, shadow: false, legs, touch: () => api.onnotices && api.onnotices() }); // prettier-ignore
  jars = O(parts.jars, 0, 60, { sink: 12, solid: 1 });
  coal = O(parts.coal, 0, 60, { sink: 6, solid: 1 });
  const wall = O(parts.wall, 1276, -404, { k: gate.k, sink: 12, solid: 1 });
  sign = standMap(O, parts.sign, 1660);
  const hang = u => new Flame({ sheet: parts.silk, x: gate.wx(u), z: gate.z + 26, k: gate.k * 0.8, up: 52 * gate.k, high: 50, range: 320, color: [0.74, 0.34, 0.23], solid: 1, shadow: false }); // prettier-ignore
  flames = [hang(20), hang(130)];
  // a small lamp under the eave, beside a door
  for (const h of [left, right]) flames.push(new Flame({ sheet: parts.hung, x: h.wx(222), z: h.z + 30, k: h.k * 0.62, up: 62 * h.k, high: 46, range: 380, color: [1.1, 0.66, 0.3], solid: 1, shadow: false })); // prettier-ignore
  stove = new Flame({ sheet: parts.stove, x: 0, z: 0, high: 34, range: 390, color: [1.6, 0.62, 0.16], cast: 1, solid: 1, sink: 10 }); // prettier-ignore
  pole = new Flame({ sheet: parts.pole, x: 0, z: -260, k: scaleAt(-260), high: 254, range: 460, color: [1.15, 0.72, 0.32], solid: 1, sink: 14 }); // prettier-ignore
  flames.push(stove, pole);
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.2, 0.72, 0.32] }))];
  things.push(...flames, ...houses);
  feet = [
    [mail, 0],
    [pole, 0],
    [stove, 0],
    [coal, 0],
    ...[-150, -50, 50, 150].map(d => [wall, d]),
    ...mapFeet(sign),
    ...[-67, 67].map(d => [legs, d]),
    ...[-80, 0, 80].map(d => [jars, d]),
    ...trees.map(t => [t, 0])
  ];
}

/* ---------- Visitors ---------- */
const LOOKS = [
  { long: 1, coat: '#3f4658', coatD: '#303646', mitten: '#a8443c', scarf: '#d8cfba', hat: '#2a2c34', trouser: '#24242c' }, // prettier-ignore
  { long: 1, coat: '#6b4450', coatD: '#53343e', mitten: '#e0d5bd', scarf: '#7f93b8', hat: '#d8cfba', trouser: '#2a262e' }, // prettier-ignore
  { coat: '#5c5648', coatD: '#474336', mitten: '#3a2c26', scarf: '#8a3b34', hat: '#3a3734', trouser: '#2c2a2c' }
];
const KIDS = [
  { coat: '#b5483c', coatD: '#8d352c', mitten: '#e8dcc0', scarf: '#e2b653', hat: '#4a5a80', trouser: '#2f3140' },
  { coat: '#4f6a94', coatD: '#3b5075', mitten: '#c9a24a', scarf: '#d8cfba', hat: '#7a4632', trouser: '#2a2a30' }
];
const GINGER = ['#c98a4e', '#94602f', 'rgba(120,60,20,.6)'];
// They stop outside a house until its door has been open for a while. They stand `before` to the left of the door, because
// the notice board hides what is to the right of the gate on a phone
const callAt = (house, before) => ({
  still: false,
  at: () => house.wx(house.door + 23) - before,
  busy(there) {
    this.still = there < 5;
    house.ajar = clamp(Math.min(there - 1.5, 5 - there) * 1.5, 0, 1);
    return this.still;
  }
});
// There is room at the gate for one party at a time
const unless = (other, start) => () => !acts.some(a => a.n === other) && start();
// The friends of a groom bring a box of gifts to the bride's house, the evening before the wedding. They stop at the gate
// and will not go on until somebody comes out to them
function giftBox() {
  const s = live('gifts', 400, 160),
    stop = handsUp(),
    [bearer, ahead, behind] = LOOKS,
    call = callAt(houses[3], 118);
  const paint = t => {
      const step = call.still || stop.up > 0.4 ? 0 : t,
        cheer = 10 * stop.up,
        one = (x, look, late, carry) => s.through([1, 0, 0, 1, x, 14 - cheer * Math.abs(Math.sin(t * 9 + late))], () => person(s, step + late, look, carry)); // prettier-ignore
      one(0, behind, 0.4, () => {});
      // the box, in a wrapping cloth gathered on top, on a band across the shoulders
      s.through([1, 0, 0, 1, 118, 14], () => {
        s.fill(box(16, 56, 42, 40, 3), RED, 3, 0, 0.1);
        s.wash(poly([16, 96], [58, 96], [58, 80]), 'rgba(60,8,20,.35)');
        s.fill(path('M26 46Q30 40 37 44Q44 40 49 46L42 57H32Z'), '#ef6a50', 4, 0, 0.5);
        s.fill(box(31, 52, 13, 6, 1), '#efe8d8', 5, 0, 0.2);
        s.line(path('M22 60Q50 48 66 62M24 92Q52 96 68 84'), 4, '#efe8d8', 12, 0, 0.3);
      });
      one(118, bearer, 0, () => {});
      squid(s, 118 + 73, 14 + 42);
      one(236, ahead, 0.8, (x, y, sheet) => silk(sheet, x + 3, y + 8, 0.5));
    },
    trip = crossing({
      from: { x: world.view.x - 225, dir: 1 }, sheet: s, paint, z: -120, k: 0.92, speed: 38, hitW: 190, hitH: 120, tracks: [], tone: 0.5, // prettier-ignore
      steps: [[-130, 4], [-12, 4], [106, 4]], lamp: [338, 44], glow: [0.8, 0.4, 0.24], reach: 230,
      stop: call
    }), // prettier-ignore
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
// A dried squid with two holes to look through, worn as a mask
function squid(s, x, y) {
  s.fill(path(`M${x - 13} ${y - 8}L${x} ${y - 26}L${x + 13} ${y - 8}L${x + 8} ${y - 7}V${y + 10}H${x - 8}V${y - 7}Z`), '#d9a066', 13, 0.1, 0.3); // prettier-ignore
  for (let i = 0; i < 6; i++) s.line(path(`M${x - 7 + i * 2.8} ${y + 9}q${i % 2 ? 3 : -3} 8 ${(i - 2.5) * 1.2} ${13 + (i % 3) * 3}`), 2.2, '#c98d54', 13, 0, 0.2); // prettier-ignore
  for (const d of [-3.4, 4]) s.wash(oval(x + d, y - 1, 2), '#2a140c');
}
// Rice cakes and buckwheat jelly, carried in a wooden tray and sold by calling out
function seller() {
  const s = live('seller', 170, 150),
    call = callAt(houses[3], 60),
    tray = (u, v, sheet) => {
      sheet.fill(box(u - 26, v - 32, 52, 15, 2), '#a97c50', 8, 0, 0.1);
      sheet.fill(box(u - 26, v - 35, 52, 5, 1), '#c79a68', 9, 0, 0.6);
      sheet.fill(path(`M${u - 23} ${v - 35}Q${u - 10} ${v - 46} ${u} ${v - 42}T${u + 23} ${v - 35}Z`), '#f1ead9', 9, 0, 0.5); // prettier-ignore
      sheet.ink(path(`M${u - 22} ${v - 34}Q${u - 34} ${v - 56} ${u - 40} ${v - 50}`), 3, '#5a4030');
      // the arm that holds it from below
      sheet.line(path(`M74 66Q80 88 ${u - 4} ${v - 16}`), 9, LOOKS[2].coatD, 11, 0.2);
      sheet.fill(oval(u - 2, v - 16, 5.4), LOOKS[2].mitten, 12);
      lantern(sheet, u + 14, v + 4, 0.42, 10);
    };
  return crossing({
    sheet: s, paint: t => s.through([1, 0, 0, 1, 14, 4], () => person(s, call.still ? 0 : t, LOOKS[2], tray)),
    z: -135, k: 0.9, speed: 46, hitW: 60, hitH: 120, tracks: [], steps: [[-4, 4]], tone: 0.5,
    lamp: [126, 34], glow: [0.85, 0.47, 0.19], reach: 210, stop: call
  }); // prettier-ignore
}
// A homemade sled: a board on two runners. One child rides, with a spiked stick in each hand, and one pushes
function sledding() {
  const s = live('sled', 250, 146),
    [child, push] = KIDS;
  return crossing({
    sheet: s,
    paint: t => {
      s.through([0.84, 0, 0, 0.84, 30, 24], () => person(s, t * 1.25, push, () => {}));
      s.line(path('M106 139H222'), 4, '#8d8f98', 2, 0, 0.3);
      for (const x of [120, 206]) s.fill(box(x, 126, 9, 12), '#8a6240', 2, 0, 0.1);
      s.fill(box(104, 119, 120, 8, 1), '#c79a62', 4, 0, 0.5);
      const n = Math.sin(t * 5) * 1.6,
        pull = Math.sin(t * 5) * 12;
      s.through([1, 0, 0, 1, -22, 0], () => {
        s.fill(path('M136 120Q134 106 156 106H176Q200 108 196 120Z'), child.trouser, 5, 0, 0.3); // legs crossed
        s.fill(path(`M146 112Q142 ${80 + n} 162 ${76 + n}Q180 ${78 + n} 178 112Z`), child.coat, 6, 0, 0.1);
        s.fill(oval(165, 65 + n, 11, 11.5), '#d9a17c', 7, 0.2, 0, '#2a180e');
        s.wash(oval(171, 63 + n, 1.5), '#20150f');
        s.fill(path(`M152 ${64 + n}C151 ${47 + n} 178 ${45 + n} 178 ${61 + n}Q165 ${57 + n} 152 ${64 + n}Z`), child.hat, 8, 0, 0.4); // prettier-ignore
        s.fill(path(`M151 ${75 + n}Q164 ${83 + n} 177 ${74 + n}V${81 + n}Q164 ${88 + n} 151 ${82 + n}Z`), child.scarf, 9, 0, 0.1); // prettier-ignore
        s.line(path(`M168 ${88 + n}Q182 ${98 + n} ${196 + pull * 0.6} 100`), 8, child.coatD, 9, 0.2);
        s.line(path(`M${198 + pull * 0.6} 94L${200 + pull} 141`), 3.4, '#b98a55', 10, 0, 0.2);
        s.fill(oval(197 + pull * 0.6, 101, 4.6), child.mitten, 11);
      });
    },
    z: 30, k: 0.94, speed: 64, hitW: 130, hitH: 110, tracks: [7, -7], steps: [[-58, 3]], tone: 0.75
  }); // prettier-ignore
}
// A magpie that comes for the last persimmons
const magpie = () => lands(old, perch, 'magpie', perched, gliding, 1.5);
function bird(s, x, y) {
  s.fill(path(`M${x - 8} ${y}Q${x - 6} ${y - 20} ${x + 14} ${y - 22}Q${x + 26} ${y - 18} ${x + 22} ${y - 4}Q${x + 14} ${y + 8} ${x - 8} ${y}Z`), '#23283a', 2, 0, 0.3); // prettier-ignore
  s.fill(path(`M${x + 4} ${y + 2}Q${x + 20} ${y + 6} ${x + 21} ${y - 6}Q${x + 12} ${y - 8} ${x + 4} ${y + 2}Z`), '#f4f2ea', 3, 0, 0.2); // prettier-ignore
  s.fill(oval(x + 23, y - 23, 9.5, 9), '#1c2030', 4, 0.2, 0.3);
  s.fill(path(`M${x + 31} ${y - 26}l12 4l-12 3z`), '#14161e', 5, 0.3, 0.3);
  s.wash(oval(x + 26, y - 25, 1.7), '#d8dcec');
}
function perched(s, t) {
  const peck = Math.max(0, Math.sin(t * 2.4)) * 4;
  s.fill(path('M58 82L14 104L18 109L62 92Z'), '#28406a', 0, 0, 0.2);
  bird(s, 66, 90 + peck);
  s.fill(path(`M62 ${76 + peck}Q76 ${70 + peck} 82 ${80 + peck}Q70 ${90 + peck} 52 ${90 + peck}Z`), '#2d4a7c', 5, 0, 0.4); // prettier-ignore
  s.ink(path('M72 97v11M78 97v11'), 2, '#2a2430');
}
function gliding(s, t) {
  const beat = Math.sin(t * 13) * (0.5 + 0.5 * Math.sin(t * 1.7) ** 2);
  s.fill(path('M56 58L8 64L10 70L58 66Z'), '#28406a', 0, 0, 0.2);
  for (const [z, c] of [[0, '#e8e6de'], [6, '#2d4a7c']]) s.fill(path(`M62 58Q${60 - z} ${50 - 34 * beat} ${40 + z} ${46 - 38 * beat}Q${74 + z} ${48 - 20 * beat} 86 56Z`), c, z, 0, 0.3); // prettier-ignore
  bird(s, 62, 66);
}

/* ---------- The sticker, a tiled roof between two silk lanterns ---------- */
// The outlines of its lettering, in Gowun Batang. The Korean says Bukchon too
const NAME =
  'M268.4 837q-1.2 0-1.2-1.1 0-.4 .3-1.8 .3-1.3 .7-2.1 4.2-.2 5.8-2.3 1.6-2.1 1.6-6.7v-50.9q0-3.8-.4-5.4-.5-1.6-2-2-1.5-.3-4.7-.3 0-1.5 .2-2.8 .2-1.3 .3-1.8 .4-1.2 1.3-1.2h27.1q11.5 .2 18.2 5 6.7 4.9 6.7 12.7 0 6-4.2 10.8-4.3 4.8-11.1 6.8 5.2 .9 9.9 3.5 4.8 2.6 7.8 6.9 3 4.3 3 10.5 0 10.7-8.5 16.5-8.5 5.7-23.8 5.7zM289.1 831.1q1.2 .1 2.5 .2 1.3 0 2.4 0 10 0 16.2-3.9 6.3-3.9 6.3-12.8 0-8.6-6-12.8-6.1-4.2-19.7-4.2-1.5 0-2.5 0-1 0-1.8 .1v25.3q0 5 .5 6.4 .4 1.5 2.1 1.7zM286.5 791.8q.8 .1 1.7 .1 1 0 2.3 0 9.1 0 15-3.5 6-3.6 6-11.1 0-6.8-4.4-9.9-4.5-3-11.7-3-1.5 0-3 .1-1.4 .1-3 .4-1.8 .5-2.3 2.3-.6 1.7-.6 4.9zM363.8 838.7q-4.3 0-8.1-1.9-3.7-2-6-5.8-2.2-3.7-2.2-9.2l.1-25.5q0-2.3-.7-3.1-.7-.8-2.4-1l-4.1-.3q-1.1-.1-1.1-1.5 0-1.5 1.1-3.5 1.8-.6 4.7-1 2.8-.5 5.6-.7 2.8-.2 4.2-.2 2.1 0 3.1 1 1 1 .8 3.6-.2 4.4-.3 9.6-.1 5.1-.1 9.7v10.1q0 6.2 2.9 8.5 2.9 2.4 6.8 2.4 3.5 0 7.2-1.5 3.7-1.4 6.4-3.9 .2-4.7 .3-10.3 .1-5.5 .2-10.6 0-5.2 0-8.7 0-1.5-.6-2.1-.6-.6-2.1-.7l-3.4-.2q-1.2 0-1.2-1.5 0-1.5 1.2-3.5 1.9-.5 4.5-.9 2.7-.5 5.4-.8 2.6-.2 3.9-.2 1.9 0 2.8 .9 .8 1 .6 3.7-.1 2.2-.3 6.8-.1 4.7-.3 10.5-.1 5.7-.1 11.2-.1 5.5-.1 9.4 0 2 .6 2.7 .7 .6 2 .6h3.6q1.1 0 1.1 1.4 0 1.6-1.1 3.6-2.5 .9-5.9 1.6-3.4 .8-5.5 .8-1.6-.4-3.3-2.2-1.8-1.9-2.3-5.2-3.9 4-8.6 6-4.7 1.9-9.3 1.9zM457.8 838.7q-3.1 0-5.6-1.4-2.5-1.5-5.2-4.9l-15-18.3-4.2 4v8.9q0 2.1 .6 3 .6 .9 2.2 1.1 1.7 .2 4.3 .2 0 3.1-.4 4.6-.4 1.1-1.3 1.1h-22.9q-1.1 0-1.1-1.1 0-.4 .1-1.8 .1-1.4 .5-2.1 3.6-.2 5.1-1.8 1.5-1.6 1.8-4.4 .2-2.1 .3-7.5 .1-5.3 .3-12.3 .1-7 .2-14.3 .1-7.3 .1-13.2 0-4.3-.1-7.5-.1-3.2-.2-4.5-.1-1.9-.8-3-.7-1.2-2.5-1.3l-3.7-.2q-1.1 0-1.1-1.5 0-1.5 1.1-3.5 1.7-.5 4.6-.8 3-.4 5.9-.6 2.8-.3 4.2-.3 2.2 0 3 1.1 .9 1.1 .6 3.9-.1 2.5-.2 7.8-.2 5.3-.3 12.3-.1 6.9-.2 14.5 0 7.5-.1 14.3l15.4-14.3q2-2 2-3.1 0-1.4-3.6-1.4 0-.8 .2-2.1 .2-1.3 .5-2.1 .6-1.2 2.1-1.2h18.5q1.1 0 1.1 1.3 0 .8-.2 2-.2 1.3-.5 2.1-2.6 .2-4.5 .7-1.8 .6-4 2.3-2.2 1.6-6 5.1l-9.2 8.5q6.2 8.3 10.3 13.2 4.1 4.9 6.8 7.4 2.7 2.5 4.9 3.4 2.2 .9 4.7 1.1 .1 1.5-.1 2.6-.3 1.1-.6 2.3-4.5 1.7-7.8 1.7zM502.7 838.7q-7 0-12.9-2.8-6-2.8-9.5-8.6-3.5-5.8-3.5-14.8 0-8.4 3.4-15 3.4-6.6 9.8-10.4 6.5-3.8 15.4-3.8 6.1 0 9.9 1.7 3.9 1.6 5.8 3.6 1.8 2 1.8 2.9 0 1.1-1.2 2.5-1.1 1.4-2.9 2.5-1.8 1.1-3.7 1.6-1.6-5-5.1-6.6-3.4-1.7-7.3-1.7-4.8 0-8.1 2.8-3.3 2.9-4.9 7.5-1.6 4.6-1.6 9.6 0 5.3 1.8 10.2 1.9 4.9 5.6 8.1 3.7 3.1 9.1 3.1 4.8 0 9.3-2 4.6-1.9 7.4-4.8 1.2 1.1 2.1 2.5 1 1.5 1 2.6 0 1.7-2.3 3.3-4.5 3.1-9.6 4.6-5.2 1.4-9.8 1.4zM536.5 837q-1.1 0-1.1-1.1 0-.4 .1-1.8 .1-1.4 .6-2.1 3.6-.2 5.1-1.8 1.5-1.6 1.7-4.4 .2-2.1 .3-7.5 .2-5.3 .3-12.3 .2-7 .2-14.3 .1-7.3 .1-13.2 0-4.3-.1-7.5 0-3.2-.1-4.5-.1-1.9-.9-3-.7-1.2-2.5-1.3l-3.7-.2q-1.1 0-1.1-1.5 0-1.5 1.1-3.5 1.7-.5 4.7-.8 2.9-.4 5.8-.6 2.8-.3 4.2-.3 2.2 0 3.1 1.1 .8 1.1 .6 3.9-.1 2.3-.2 7-.1 4.7-.3 11-.1 6.3-.2 13.2 3.7-3.7 8.5-6 4.7-2.2 9.5-2.2 7 0 11.4 3.9 4.4 3.9 4.4 12.5v13.6q0 5.4 .1 9.1 .1 3.8 .3 5.7 .3 2.4 2 2.9 2 .4 5.5 .4 0 3-.5 4.5-.3 1.1-1.2 1.1h-23.5q-1.1 0-1.1-1.1 0-.4 .1-1.6 .1-1.2 .5-2.3 3.6-.2 5.1-1.8 1.4-1.6 1.8-4.4 .5-4.7 .5-12.5 0-2.2 0-4.4-.1-2.1-.2-4-.3-6.6-2.5-9.7-2.2-3.2-7.4-3.2-3.5 0-7.1 1.4-3.6 1.4-6.3 4.2 0 5.8-.1 11.3 0 5.4 0 9.9v8.2q0 2.1 .6 3 .6 .9 2.2 1.1 1.8 .2 4.4 .2 0 3.1-.5 4.6-.3 1.1-1.2 1.1zM632.5 838.7q-7.7 0-13.4-3.2-5.8-3.3-9-9.3-3.2-6-3.2-13.9 0-8.6 3.5-15.1 3.6-6.5 10-10.2 6.3-3.7 14.6-3.7 7.8 0 13.5 3.2 5.8 3.3 9 9.2 3.2 5.8 3.2 13.8 .1 8.5-3.5 15.1-3.6 6.6-10 10.4-6.3 3.7-14.7 3.7zM634.6 831.9q7 0 11-5.3 4-5.2 4-14.4 0-10.6-4.8-16.3-4.7-5.8-11.9-5.8-6.8 0-10.9 5.3-4 5.4-4 14.8 0 10.2 4.6 15.9 4.6 5.8 12 5.8zM675.1 837q-1.1 0-1.1-1.1 0-.8 .1-2 .2-1.2 .6-1.9 3.6-.2 5.1-1.8 1.6-1.6 1.8-4.4 .2-1.9 .3-5.8 0-3.9 0-8.3 0-4.3 0-8.8-.1-4.4-.2-6.9-.2-4-3.4-4.3l-3.8-.4q-1.1 0-1.1-1.4 0-1.6 1.1-3.6 1.9-.4 4.7-.8 2.8-.4 5.5-.8 2.7-.3 4-.3 2.3 0 3.1 1.1 .9 1.1 .9 3.9 0 1 0 2.2 3.7-3.8 8.5-6.1 4.8-2.2 9.6-2.2 7 0 11.4 3.9 4.4 3.9 4.4 12.5v13.6q0 5.4 .1 9.1 0 3.8 .2 5.7 .4 2.4 2.1 2.9 2 .4 5.4 .4 0 3-.4 4.5-.3 1.1-1.2 1.1h-23.6q-1.1 0-1.1-1.1 0-.4 .1-1.6 .1-1.2 .6-2.3 3.6-.2 5-1.8 1.5-1.6 1.8-4.4 .6-4.7 .6-12.5 0-2.2-.1-4.4 0-2.1-.1-4-.4-6.6-2.6-9.7-2.1-3.2-7.3-3.2-3.6 0-7.2 1.5-3.5 1.4-6.3 4.2 0 4.3-.1 9-.1 4.7-.1 9.1 0 3.3 .1 6.5 .1 3.1 .2 5.9 .1 1.4 .6 2.1 .6 .6 1.3 .7 2 .3 5.1 .3 0 1.1-.1 2.6-.1 1.5-.3 2-.4 1.1-1.6 1.1z';
const REST =
  'M340.2 883.8q-.5 0-.8-.5-.4-.5-.4-1.6l-.2-6.7q0-.2 0-.3 0-.2 0-.3 0-1.5-.2-2.3-.1-.8-1.1-1.6-.3-.3-.4-.6-.1-.2 .1-.7 .5-.7 1-.8 .6-.2 1.1 0 .7 .1 1.6 .7 .9 .5 1.4 .9 .4 .4 .6 .6 .1 .3 .1 .4-.1 .4-.1 .8 0 .5 0 1 1 0 2.6 0 1.7-.1 3.6-.1 1.8-.1 3.5-.2 1.7-.1 2.8-.2 0-1.5-.2-2.2-.1-.7-1-1.3-.3-.4-.5-.6-.1-.3 .1-.8 .4-.7 1-.9 .5-.1 1.1 0 1.4 .4 2.8 1.3 1 .7 1.1 1.3-.2 .8-.3 2-.1 1.2-.1 2l-.1 6.7q0 1.6-.8 2.5-.8 1-1.8 1-1.1 0-1.3-1.3-1 0-2.8 0-1.7 0-3.7 .1-1.9 0-3.6 .1-1.8 0-2.9 .1-.3 .7-.9 1.1-.7 .4-1.3 .4zM357.6 907q-.6 0-.9-.3-.2-.3-.3-.6-.1-.7-.2-1.6 0-.8 0-1.7l-.1-6.1q0-.4-.2-.5-.1-.1-.4-.1-1.1 0-3.8 .1-2.6 0-5.6 .2-1.4 .1-2.7 .2-1.3 .2-2.4 .4-.8 .2-1.1 .2-.3-.1-.7-.3-.5-.4-1.2-1-.7-.5-.9-1 0-.4 .4-.9 .4-.6 1-.6 1 .2 2.6 .3 1.6 .1 3 .1 .8 0 1.6 0 .9 0 1.7 0 0-1.1-.1-2.5 0-1.3 0-2.5-1.8 .1-3.5 .2-1.7 .1-3.2 .1-1.8 .1-3.3 .3-1.5 .2-2.8 .5-.9 .2-1.3 .1-.4-.1-.9-.4-.2-.2-.7-.7-.5-.4-.9-.8-.5-.4-.6-.6 0-.4 .4-1 .5-.6 1-.6 1.3 .3 3.2 .4 1.9 .2 4 .2 2 0 4.4 0 2.5 0 5-.1 2.5-.1 4.7-.2 2.2 0 3.8-.1 2.6-.2 4.9-.4 2.2-.3 3.5-.6 .8-.2 1.2-.2 .3 .1 .6 .5 .3 .5 .6 1.2 .3 .7 .3 1 0 .5-.6 .9-.5 .5-.8 .5-1.2-.2-2.3-.2-1.1-.1-2.6-.1-1.5-.1-3.8-.1-1.3 0-2.9 .1-1.5 0-3.1 0 0 1.1-.1 2.4 0 1.4-.2 2.5 .2 0 .4 0 .2 0 .4 0 1.2-.1 2.2-.3 1-.1 1.8-.4 .4-.1 .5-.2 .2 0 .6 .1l2.8 .5q.4 0 .5 .2 .1 .2 0 .6 0 .4-.1 1.1-.1 .7-.1 1.5-.1 .7-.1 1.3l-.1 4.2q0 1.1-.3 2.2-.3 1.1-.8 1.8-.6 .7-1.4 .8zM342.8 879.7q1.1 0 2.8 0 1.7-.1 3.5-.1 1.9-.1 3.6-.2 1.6 0 2.7-.1v-4.3q-1 0-2.7 0-1.6 .1-3.5 .1-1.9 .1-3.6 .2-1.7 0-2.8 .1zM386.9 885.5q-.4 .1-1.2 0-.7-.1-.9-.7-.2-.3 0-.6 .2-.4 .5-.5 2.7-.8 5-2 2.3-1.2 3.9-2.6 1.7-1.3 2.5-2.4 .1-.3 .3-.7 .1-.5 .1-.9-.3 0-.5 0-.2 0-.4 0-1.6 .1-3.2 .2-1.6 .2-3.2 .6-.8 .1-1 .1-.3 0-.7-.4-.3-.3-.9-.8-.6-.6-.8-.9-.1-.5 .4-1 .4-.5 .8-.5 1.3 .3 3 .4 1.7 0 3.9 0 2 0 3.7-.1 1.7-.1 3.8-.2 2.3-.2 4.1-.5 1.8-.3 2.3-.5 .7-.2 1 .3 .7 1.2 .8 2.1 0 .3-.4 .8-.5 .4-.8 .4-.4-.1-1.5-.1-1.1-.1-2.5-.1-1.5 0-3 0-.5 0-1 0-.4 0-.8 0 .5 .5 .9 1 .3 .6 .2 1-.1 .2-.3 .5-.1 .2-.3 .4 1.7 .6 3.5 1 1.7 .4 3.6 .5 .6 .1 1.3 .7 .8 .7 1.3 1.4 .6 .7 .6 1.2 0 .6-.6 1.2-.6 .5-1 .5-2.5-1.3-5.2-2.5-2.7-1.2-5.2-2.2-2.7 2.4-6 3.9-3.3 1.6-6.1 2zM383.8 892.2q-.9 .2-1.3 .1-.4-.1-.9-.4-.2-.2-.7-.7-.5-.4-.9-.8-.5-.4-.5-.6-.1-.4 .3-1 .5-.6 1-.6 1.3 .3 3.2 .5 1.9 .1 4 .1 2 0 4.4 0 2.4 0 4.9-.1v-1.3q0-1.3-.3-1.8-.2-.4-.7-.8-.7-.5-.4-1.2 .3-.7 .8-.9 .6-.2 1.1 0 1.5 .3 2.7 1.1 .9 .6 .9 1-.1 .6-.2 1.3-.2 .6-.2 1.4l0 1.1q1.4 0 2.7-.1 1.2-.1 2.2-.1 2.6-.2 4.9-.4 2.2-.3 3.5-.6 .9-.2 1.2-.2 .3 .1 .6 .6 .3 .4 .6 1.1 .4 .7 .4 1-.1 .5-.7 .9-.5 .5-.8 .5-1.2-.1-2.3-.2-1.1-.1-2.6-.1-1.5-.1-3.8-.1-2.4 0-5.4 .1-3.1 .1-6.1 .2-3 .1-5.4 .3-1.8 0-3.4 .2-1.5 .2-2.8 .5zM392.1 905.5q-.6 0-1.4-.4-.8-.3-1.3-1.2-.6-.8-.6-2.2v-1.9q0-1.6-.1-2.2-.2-.6-1.3-1.2-.8-.4-.3-1.3 .3-.7 .9-.8 .5-.2 1.1-.1 .7 .1 1.6 .4 .8 .3 1.4 .7 .5 .3 .8 .6 .3 .3 .3 .6-.1 .7-.2 1.5-.1 .8-.1 1.6v1.7q0 .9 .2 1.2 .2 .2 .8 .3 1.6 0 3.8 0 2.1 0 4.6-.1 2.6-.2 4.6-.6 2-.4 2.6-.5 .5-.2 .7-.1 .3 .2 .5 .4 .3 .4 .7 1.2 .3 .7 .3 .9 0 .4-.5 .9-.4 .5-.7 .5-.6 0-1.8 0-1.2-.1-2.8-.1-1.5 0-3.1 .1-.3 0-.8 0-.5 0-1 0-1.4 0-3.1 .1-1.8 0-3.3 0-1.6 .1-2.5 0zM396.4 870.2q-.8 0-1.9-.3-1.1-.2-2-.6-.9-.4-1.4-.9-.3-.3 0-1 .3-.7 .8-.7 1.8 .3 3.8 .3 2 .1 3.5 .1 1.3-.1 2.5-.1 1.2-.1 2-.2 .6 0 1 .4 .4 .4 .4 .7 0 .5-.3 1.1-.3 .6-.8 .8-.7 .2-2.1 .4-1.4 .1-2.9 .1-1.6 .1-2.6-.1zM459.2 887.7q-1.3 0-2.1-.9-.8-.8-.8-2.1 0-1.2 .8-2.1 .8-.8 2.1-.8 1.3 0 2.1 .8 .8 .9 .8 2.1 0 1.3-.8 2.1-.8 .9-2.1 .9zM511 900.3q-2 0-3.9-.5-1.9-.5-3.4-1.3-1.6-.7-2.2-1.5l-.4-6.8q.4-.1 .9-.1 .6-.1 .8-.1 .4 0 .5 .2 .2 .2 .2 .5l.9 4q1.3 1.4 3.2 2.3 1.9 .8 3.8 .8 2.7 0 4.3-1.4 1.5-1.5 1.5-4 0-2.2-1.1-3.5-1.1-1.4-2.9-2.2-1.7-.8-3.5-1.5-4.2-1.6-6-3.5-1.8-1.8-1.7-4.5 0-2.6 1.4-4.3 1.4-1.7 3.6-2.5 2.2-.8 4.8-.8 3.3 0 6.2 1.5l1.2 .1q.5 0 .5 .5l.2 6q-.3 .1-.8 .1-.4 .1-.6 .1-.5 0-.6-.5l-.9-2.9q-.6-1.2-2-2-1.4-.8-3.5-.8-1.4 0-2.7 .5-1.4 .4-2.2 1.3-.8 .9-.8 2.5 0 1.7 .8 2.8 .8 1.1 2.2 1.9 1.4 .8 2.9 1.3 1.7 .7 3.4 1.5 1.7 .8 3.1 1.9 1.4 1.1 2.2 2.6 .9 1.5 .9 3.5 0 2.7-1.4 4.7-1.3 1.9-3.7 3-2.3 1.1-5.2 1.1zM552.8 899.7M533.2 899.6q-.4 0-.4-.4 0-.1 .1-.7 .1-.5 .3-.7 1.6-.2 2.2-.9 .6-.8 .6-2.5v-19.1q0-1.4-.2-2-.2-.6-.7-.8-.6-.1-1.8-.1 0-.6 .1-1 0-.5 .1-.7 .1-.5 .5-.5h18.2q.5 0 .7 .2 .1 .2 .2 .7l.3 5.2q-.3 .1-.8 .2-.5 .1-.7 .1-.5 0-.6-.5l-.3-1.7q-.2-1.1-.5-1.3-.4-.3-1.4-.3l-6.5-.1q-1.3-.1-1.8 .1-.5 .2-.6 .8-.2 .5-.2 1.7v7.5h5.6q1.8 0 2.3-.4 .5-.4 .5-1.7 .3-.1 .8-.2 .5-.1 .7-.1 .4 0 .4 .5l-.2 7q0 .3-.4 .4-.2 .1-.7 .2-.4 .1-.9 .1 0-1.5-.1-2.2-.2-.7-.7-1-.5-.2-1.7-.2h-5.6v9.1q0 1.9 .5 2.5 .6 .5 1.6 .4l7.3-.1q1.2-.1 1.8-.4 .7-.3 1-1.3l.7-1.9q.2-.5 .6-.5 .2 0 .7 .2 .4 .1 .7 .2l-1 5.3q-.2 1-1.1 1zM580.9 900.3q-3.1 0-5.7-1.1-2.6-1.1-4.6-3-2-2-3.1-4.7-1.1-2.7-1.1-5.9 0-3.5 1.2-6.4 1.3-2.9 3.5-5.1 2.2-2.1 5.1-3.3 3-1.2 6.3-1.2 3.2 0 5.9 1.1 2.6 1.1 4.6 3.1 1.9 2 3 4.7 1.1 2.6 1.1 5.8 0 3.4-1.2 6.4-1.2 2.9-3.4 5-2.2 2.2-5.1 3.4-3 1.2-6.5 1.2zM582 897.7q3.2 0 5.6-1.5 2.5-1.6 3.8-4.4 1.4-2.7 1.4-6.4 0-3.9-1.4-6.8-1.4-3-4-4.7-2.6-1.7-6-1.7-3 0-5.5 1.5-2.4 1.6-3.8 4.4-1.4 2.8-1.4 6.3 0 4 1.5 7 1.5 2.9 4 4.6 2.6 1.7 5.8 1.7zM608.6 872.4q0-.6 .1-1 0-.5 .1-.7 .1-.5 .4-.5h9q.4 0 .4 .5 0 .1-.1 .6-.1 .5-.3 .8-1.6 .1-2.3 .8-.6 .7-.6 2.4v13.8q0 4.1 2.1 6.4 2 2.3 5.6 2.3 4.1 0 6.3-2.3 2.1-2.3 2.1-6.4v-13.8q0-1.4-.2-2-.2-.5-.9-.7-.7-.2-2.1-.2 0-.6 .1-1 .1-.5 .1-.7 .1-.5 .5-.5h7.8q.4 0 .4 .5 0 .1-.1 .6-.1 .5-.2 .8-1.6 .1-2.2 .8-.6 .7-.6 2.4v13.8q0 3.3-1.3 5.8-1.3 2.6-3.9 4-2.5 1.4-6.3 1.4-5.3 0-8.3-2.7-2.9-2.7-2.9-8.5v-13.8q0-1.4-.2-2-.2-.6-.7-.7-.6-.2-1.8-.2zM668.1 899.7M648.6 899.6q-.4 0-.4-.4 0-.1 .1-.7 .1-.5 .3-.7 1.6-.2 2.2-.9 .6-.8 .6-2.5v-19.1q0-1.4-.2-2-.2-.6-.7-.8-.6-.1-1.8-.1 0-.6 .1-1 .1-.5 .1-.7 .1-.5 .5-.5h9.1q.4 0 .4 .5 0 .1-.1 .6-.1 .5-.2 .8-1.9 .1-2.5 .8-.6 .7-.6 2.4v19.1q0 1.9 .5 2.3 .5 .5 1.5 .5l7.1-.2q1.2 0 1.8-.6 .6-.5 1-1.4l.9-2.1q.2-.4 .6-.4 .2 0 .7 .1 .4 .1 .7 .2l-1.1 5.9q-.2 1-1.1 1z';
const sticker = () => {
  const N = '#1f2a48',
    C = '#f8ecd2',
    S = '#fbfcfd',
    T = '#4b5468',
    W = '#ffd27c',
    B = '#5a3b28',
    roof = 'M88 452Q150 440 214 330L250 262Q500 296 750 262L786 330Q850 440 912 452Q900 486 868 486Q500 446 132 486Q100 486 88 452Z', // prettier-ignore
    ribbon = 'M40 728H960L926 834L960 940H40L74 834Z',
    lamp = x => `<path d="M${x} 452v60" stroke="${N}" stroke-width="7"/><path d="M${x - 40} 522H${x + 40}Q${x + 54} 560 ${x + 52} 594H${x - 52}Q${x - 54} 560 ${x - 40} 522Z" fill="${RED}"/><path d="M${x - 52} 594H${x + 52}Q${x + 52} 630 ${x + 40} 660H${x - 40}Q${x - 52} 630 ${x - 52} 594Z" fill="${BLUE}"/><path d="M${x - 14} 524Q${x - 22} 594 ${x - 14} 658M${x + 14} 524Q${x + 22} 594 ${x + 14} 658" fill="none" stroke="${W}" stroke-width="5" opacity=".7"/><path d="M${x - 32} 508h64v16h-64ZM${x - 32} 658h64v12h-64Z" fill="${N}"/><path d="M${x - 9} 670v34M${x + 9} 670v34" stroke="${RED}" stroke-width="7"/><path d="M${x} 670v42" stroke="${BLUE}" stroke-width="7"/>`; // prettier-ignore
  let rows = '',
    bars = '';
  for (let i = 0; i <= 18; i++) rows += `M${262 + i * 26.4} ${286 + 12 * Math.sin((i / 18) * Math.PI)}Q${222 + i * 30.9} 400 ${140 + i * 40} ${470 - 26 * Math.sin((i / 18) * Math.PI)}`; // prettier-ignore
  for (const x of [392, 512]) for (let i = 1; i < 4; i++) bars += `M${x + i * 24} 520V726M${x} ${520 + i * 44}h96`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<path d="${roof}M230 440H770V740H230ZM140 470H290V730H140ZM710 470H860V730H710Z${ribbon}M420 170H640V290H420Z" fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round"/>
<path d="M250 440H750V734H250Z" fill="${C}"/><path d="M250 640H750V734H250Z" fill="#8a8d99"/><path d="M250 664H750M250 690H750M250 714H750M290 640v24M350 640v24M640 640v24M700 640v24M320 664v26M670 664v26M290 690v24M350 690v24M640 690v24M700 690v24" stroke="${C}" stroke-width="4" opacity=".7"/>
<path d="M250 440h22v294h-22ZM728 440h22v294h-22ZM366 440h22v294h-22ZM612 440h22v294h-22ZM250 632H388v14H250ZM612 632H750v14H612Z" fill="${B}"/>
<path d="M392 520H488V728H392ZM512 520H608V728H512Z" fill="${W}"/><path d="${bars}" stroke="${B}" stroke-width="6"/><path d="M386 508H614V522H386ZM488 520h24V730h-24Z" fill="${B}"/>
<path d="M286 540h66v72h-66ZM648 540h66v72h-66Z" fill="${W}" stroke="${B}" stroke-width="7"/><path d="M319 540v72M286 576h66M681 540v72M648 576h66" stroke="${B}" stroke-width="5"/>
<path d="${roof}" fill="${S}"/><path d="${rows}" fill="none" stroke="#b9c6e2" stroke-width="9" stroke-linecap="round"/>
<path d="M88 452Q100 486 132 486Q500 446 868 486Q900 486 912 452Q880 464 850 460Q500 422 150 460Q120 464 88 452Z" fill="${T}"/><path d="M160 474h1M210 469h1M260 465h1M310 461h1M360 459h1M410 457h1M460 456h1M510 456h1M560 456h1M610 457h1M660 460h1M710 463h1M760 467h1M810 472h1" stroke="${C}" stroke-width="15" stroke-linecap="round"/>
<path d="M232 270Q240 246 262 250Q500 286 738 250Q760 246 768 270Q764 288 744 284Q500 312 256 284Q236 288 232 270Z" fill="${T}"/><path d="M262 250Q500 286 738 250Q730 236 700 242Q500 268 300 242Q270 236 262 250Z" fill="${S}"/>
<path d="M508 240L426 200L434 188L520 212Q532 176 570 178Q584 160 604 166Q616 170 618 182L642 190L616 196Q612 236 560 254Q530 258 508 240Z" fill="${N}"/><path d="M548 250Q596 246 602 206Q572 212 548 250Z" fill="${S}"/><path d="M520 214Q552 206 566 226Q548 246 508 238Z" fill="${BLUE}"/><circle cx="600" cy="182" r="4.5" fill="${S}"/>
${lamp(196)}${lamp(804)}
<path d="${ribbon}" fill="${N}"/><path d="M76 746H924L906 834L924 922H76L94 834Z" fill="none" stroke="${RED}" stroke-width="5"/>
<path d="${NAME}" fill="${C}"/><path d="${REST}" fill="${W}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'bukchon',
  name: 'Bukchon, Seoul',
  picture:
    'A snowy open place at night among low houses with curved tiled roofs, and a gate with two red and blue silk lanterns.', // prettier-ignore
  about: {
    text: 'Bukchon is an old quarter of tiled houses in the middle of Seoul. This is an open place there as it might have looked on a winter night in the 1960s. People still live in its lanes today, and they like their evenings quiet. To see more of it, start here:', // prettier-ignore
    links: [['Photos of Bukchon', 'https://commons.wikimedia.org/wiki/Category:Bukchon_Hanok_Village']]
  },
  sticker,
  stickerSays:
    'A sticker of a snowy tiled roof with a magpie on it, papered doors with light behind them, and a red and blue silk lantern on each side. It says Bukchon, Seoul.', // prettier-ignore
  notices,
  board: { frame: WOOD, wood: '#9a7f5c', pin: BLUE },
  focus: 1050,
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
    at(old, n ? -0.03 : 0.01, -150);
    Object.assign(perch, [old.x + 96 * old.k, 322 * old.k]);
    at(jars, n ? 0.2 : 0.17, n ? 330 : 90, n ? 0.72 : 0.95);
    at(stove, n ? 0.36 : 0.345, n ? 60 : 0, n ? 0.84 : 0.92);
    at(coal, n ? 0.47 : 0.28, n ? 210 : 80, n ? 0.72 : 0.8);
    at(mail, n ? 0.075 : 0.455, n ? 90 : 10, n ? 0.8 : 0.9);
    at(board.legs, n ? 0.61 : 0.66, n ? 90 : 0, n ? 0.84 : 0.95);
    Object.assign(board, { x: board.legs.x - 5 * board.legs.k, z: board.legs.z + 1, k: board.legs.k, up: 74 * board.legs.k }); // prettier-ignore
    at(sign, n ? 0.86 : 0.89, n ? 60 : 90, n ? 0.86 : 1);
    pole.x = n ? 850 : 680;
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    drawStar();
    draw(far, 960, 178, { py: 0, sz: -990, fog: 0.3, em: 1.1 });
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
    m.amb = [0.028, 0.033, 0.066];
    m.moon = [0.055, 0.066, 0.115];
    m.fog = [0.028, 0.034, 0.064];
    m.s0 = [0.005, 0.008, 0.026];
    m.s1 = [0.045, 0.046, 0.09];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses.slice(0, 3), LOOKS, from, { around: [row, houses[3]] }) },
    gifts: { odds: 4, start: unless('seller', giftBox) },
    seller: { odds: 3, start: unless('gifts', seller) },
    sled: { odds: 3, start: sledding },
    magpie: { odds: 2, start: magpie },
    cat: { odds: 2.4, start: () => cat(-190, [0.4, 0.62], GINGER) },
    shed: { odds: 1.6, start: () => slideOff(houses) },
    tree: { odds: 1.6, start: () => sift(things) },
    star: { odds: 1.4, start: shootingStar }
  }
};
