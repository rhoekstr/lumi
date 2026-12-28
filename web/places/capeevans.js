// The hut at Cape Evans in Antarctica, on Midwinter night of 1911. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, calm, clamp, ease, groundY, mix, rnd, scaleAt } from '../engine/stage.js';
import { standIn, Thing } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { footprint, puff, surf } from '../engine/snowfield.js';
import { api } from '../engine/engine.js';
import { fire } from '../engine/surprises.js';
import { world } from '../engine/world.js';
import { Flame } from '../kit/flame.js';
import { blot } from '../kit/glow.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { House, endLine, gableWall, slideOff } from '../kit/house.js';
import { hungLantern, lantern } from '../kit/lantern.js';
import { Actor, crossing, follow, handsUp, live, pausing, person, visit } from '../kit/people.js';
import { boardLegs, mapBoard, mapFeet, mapLamp, noticeBoard, standBoard, standMap } from '../kit/props.js';
import { comeAndGo, drawStar, milkyWay, northernLights, shootingStar } from '../kit/sky.js';
import { Sleeper } from '../kit/sleeper.js';
import { block, cap } from '../kit/solid.js';
import { meltAway } from '../kit/shore.js';
import { dice } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import notices from './capeevans-notices.js';

const lights = northernLights(1);
let far, sky, plume, feet, hut, stable, hill, flare, lamp, mail, board, sign, signLamp, sled;
let dogs = [],
  things = [],
  lamps = [],
  steam = 0, // how much more than usual rises from the mountain, from 0 to 1
  turned = 0, // how far round the wind cups are
  blown = 0; // how strongly dry snow blows over the ice, from 0 to 1
const parts = {};

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [1265, -285],
    [1210, -120],
    [1090, 200],
    [1120, 1150]
  ],
  [
    [1210, -120],
    [980, -210],
    [560, -330],
    [470, -700]
  ],
  [
    [1050, -285],
    [1040, -210],
    [1130, -60]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.75 + drifts([hut], x, z) * 0.5 + mounds(feet, x, z) * 0.7;

/* ---------- Far away ---------- */
// A broad white mountain, a cliff of ice across the bay, the frozen sea, and a dark bank of rubble behind the hut
function horizon() {
  const R = dice(61),
    s = (far = new Sheet(2080, 575, { ss: 1.1 })),
    mountain = path('M250 440C600 404 850 318 1010 236Q1092 190 1136 170Q1168 158 1206 172Q1262 196 1322 248Q1392 284 1478 274Q1570 276 1700 336Q1900 398 2080 418V470H250Z'); // prettier-ignore
  s.fill(mountain, '#7080ae', -1000, 0, 0.2);
  s.within(mountain, () => {
    // long smooth slopes, a little paler to the left
    const slope = s.a.createLinearGradient(760, 0, 1620, 0);
    for (const [at, color] of [[0, 'rgba(160,178,222,.34)'], [0.42, 'rgba(160,178,222,.4)'], [0.56, 'rgba(24,32,70,.3)'], [0.74, 'rgba(24,32,70,.16)'], [0.84, 'rgba(160,178,222,.16)'], [1, 'rgba(24,32,70,.2)']]) slope.addColorStop(at, color); // prettier-ignore
    s.wash(box(250, 150, 1830, 320), slope);
    for (let i = 0; i < 90; i++) {
      const t = R(-1, 1),
        x = 1168 + t * R(60, 760),
        y = 190 + Math.abs(x - 1168) * R(0.24, 0.5);
      s.wash(oval(x, y, R(20, 90), R(3, 9), Math.sign(t) * 0.36), i % 3 ? 'rgba(178,194,234,.13)' : 'rgba(18,26,60,.18)'); // prettier-ignore
    }
  });
  // the glacier comes down to the sea on the left, and ends in a cliff
  const top = [[0, 364], [60, 358], [130, 366], [210, 360], [290, 370], [380, 366], [460, 378], [540, 384], [620, 400], [690, 420]], // prettier-ignore
    cliff = poly([0, 432], ...top, [700, 432]);
  s.fill(poly([0, 372], [0, 318], [220, 330], [480, 356], [700, 420]), '#8492bd', -999, 0, 0.4);
  s.fill(cliff, '#4d6f8c', -998, 0, 0.1);
  s.within(cliff, () => {
    for (let x = 0; x < 700; x += R(5, 17)) {
      const y = 356 + x * 0.05;
      s.wash(poly([x, y], [x + R(3, 12), y], [x + R(0, 14), 434], [x - R(0, 6), 434]), R() < 0.5 ? 'rgba(150,204,214,.22)' : 'rgba(12,30,62,.3)'); // prettier-ignore
    }
  });
  s.ink(path('M' + top.join('L')), 5, 'rgba(206,220,248,.75)');
  // the frozen sea, swept by the wind into low ridges
  const ice = s.e.createLinearGradient(0, 430, 0, 478);
  ice.addColorStop(0, '#060b18');
  ice.addColorStop(1, '#1c2b42');
  s.fill(box(0, 430, 2080, 145), '#8f9ecb', -996, 0, 0.7, ice);
  for (let i = 0; i < 150; i++) {
    const v = R() ** 1.4,
      y = 434 + v * 50;
    s.wash(oval(R(0, 1300), y, R(20, 70) * (0.5 + v), R(1, 2.4) * (0.6 + v * 1.6), R(-0.03, 0.03)), i % 3 ? 'rgba(218,228,252,.24)' : 'rgba(48,62,112,.24)'); // prettier-ignore
  }
  s.ink(path('M0 468Q180 463 330 470T640 466T900 472'), 2.4, 'rgba(38,52,98,.5)'); // where the tide lifts the ice
  // a dark bank, with snow caught between its stones
  const bank = path('M860 575V520Q980 470 1100 452T1420 424T1760 398T2080 384V575Z');
  s.fill(bank, '#4a5272', -995, 0, 0.3);
  s.within(bank, () => {
    for (let i = 0; i < 1500; i++) {
      const x = R(860, 2080),
        y = 575 - R() * (575 - (520 - (x - 860) * 0.11)),
        r = R(1, 4.5) * mix(0.7, 1.4, (y - 390) / 185);
      s.wash(oval(x, y, r * 1.6, r * 0.8, R(-0.3, 0.3)), i % 3 ? 'rgba(206,216,244,.42)' : 'rgba(18,22,42,.45)');
    }
    // the snow lies deeper toward its foot
    const deep = s.a.createLinearGradient(0, 400, 0, 478),
      shine = s.e.createLinearGradient(0, 430, 0, 478);
    deep.addColorStop(0, 'rgba(150,164,208,0)');
    deep.addColorStop(1, 'rgba(150,164,208,.95)');
    shine.addColorStop(0, 'rgba(28,43,66,0)');
    shine.addColorStop(1, 'rgba(28,43,66,1)');
    s.wash(box(860, 380, 1220, 195), deep);
    s.e.fillStyle = shine;
    s.e.fill(box(860, 440, 1220, 135));
  });
  // steam lies along the wind from the top. It is on a sheet of its own, so that it can swell
  plume = new Sheet(520, 150, { ss: 1 });
  for (let i = 0; i < 46; i++) {
    const t = i / 46,
      [x, y, wide] = [20 + t * 440, 110 - t * 50 + R(-7, 7), 12 + t * 38];
    for (const layer of [plume.a, plume.e]) blot(layer, x, y, wide, '196,210,240', 0.42 * (1 - t * 0.85), 0);
  }
  // the bright middle of the Milky Way stands over the bay
  sky = milkyWay(1300, 1100, [[60, 1080], [230, 820], [430, 560], [660, 330], [860, 60], [900, -80]], 250, R); // prettier-ignore
}

/* ---------- The hut and the stable ---------- */
const WOOD = { front: '#a98a62', side: '#8a7152', trim: '#8f7350', door: '#6f5538', roof: '#22242c', end: '#a98a62' };
// Overlapping boards, laid level on both walls, and a flat box of a porch around the door
function boards(house, s, R) {
  const { w, hh, gable, z } = house,
    P = (u, v) => house.pt(u, v);
  gableWall(house, s);
  for (let v = 4; v < hh + gable - 6; v += 11) {
    const inset = v > hh ? ((v - hh) / gable) * (w / 2) : 0;
    s.ink(poly(P(inset, v), P(w - inset, v)), 1.4, 'rgba(34,22,12,.5)');
    s.wash(poly(P(inset, v), P(w - inset, v), P(w - inset, v + 3), P(inset, v + 3)), 'rgba(255,226,170,.13)');
    for (let i = 0; i < 3; i++) {
      const u = R(inset, w - inset - 30);
      s.wash(poly(P(u, v), P(u + R(30, 80), v), P(u + R(30, 80), v + 10), P(u, v + 10)), i % 2 ? 'rgba(60,40,24,.13)' : 'rgba(240,214,166,.12)'); // prettier-ignore
    }
    if (v < hh) s.ink(endLine(house, v), 1.2, 'rgba(24,16,10,.5)');
  }
  s.fill(box(...P(18, 118), 130, 130), '#94784f', z + 2, 0, 0.1);
  for (let v = 6; v < 116; v += 11) s.ink(poly(P(18, v), P(148, v)), 1.3, 'rgba(34,22,12,.5)');
  s.fill(box(...P(12, 124), 142, 9), '#2a2c34', z + 14, 0, 0.6);
  s.fill(path(`M${P(10, 122)}q4 -13 24 -12t52 -1t46 1t24 12q-70 5 -146 0z`), SNOW, z + 18, 0, 0.8);
  // a bracket for a lamp, two pairs of ski and their sticks
  for (const [u, long, c] of [[182, 148, '#8a5a34'], [192, 152, '#7c4f2c'], [222, 140, '#96683c']]) s.line(poly(P(u, 4), P(u + 7, long)), 5, c, z + 16, 0, 0.4); // prettier-ignore
  for (const u of [206, 238]) {
    s.line(poly(P(u, 4), P(u + 4, 104)), 2.6, '#c0a070', z + 17, 0, 0.3);
    s.ink(oval(...P(u + 0.5, 14), 7, 3), 1.6, '#c0a070');
  }
}
class Hut extends House {
  guest = 0; // how far the door is open for someone who comes in from the ice, beside whoever else is using it
  tick(dt) {
    const own = this.ajar;
    this.ajar = Math.max(own || 0, this.guest);
    super.tick(dt);
    this.ajar = own;
  }
  // an iron stovepipe, a squat ventilator beside it, and a thin pole with a vane
  chimney(s) {
    const { w, side, hh, gable, z } = this,
      P = (u, v) => this.pt(u, v),
      at = w * 0.5 + side * 0.42,
      top = hh + gable;
    s.fill(box(...P(at, top + 58), 13, 66), '#23252e', z - 40, 0.3, 0.1);
    s.fill(box(...P(at - 4, top + 62), 21, 7), '#2f323d', z - 39, 0, 0.6);
    s.fill(box(...P(at + 44, top + 34), 26, 38), '#3a3d48', z - 40, 0.2, 0.1);
    s.fill(oval(...P(at + 57, top + 36), 19, 6), '#d9e2f4', z - 39, 0, 0.8);
    const [x, y] = P(w / 2 - 4, top + 72);
    s.line(path(`M${x} ${y}V${y + 78}`), 2.6, '#6d5a42', z - 1, 0, 0.1);
    s.line(path(`M${x - 13} ${y + 4}h24l-6 -5m6 5l-6 5`), 2.4, '#4a4d58', z, 0, 0.3);
    this.ch0 = [at + 6, top + 62];
  }
}
// The lean-to on the bay side. A lantern hangs inside, and a pony looks out when the hatch opens. People walk to it as they
// would to a house, so it says where its door is
const [WIDE, LONG] = [132, 330];
class Stable extends Thing {
  constructor(o) {
    super({ sheet: new Sheet(530, 250, { ss: 1.6, snow: 1 }), px: 500 / 530, py: 236 / 250, sink: 9, fog: 0.45, flat: 1, block: 1, door: 40, ajar: 0, look: 0, ...o }); // prettier-ignore
    this.hatch = new Sheet(110, 104, { ss: 1.8, live: 1 });
    this.touch = () => (this.look = this.look > 0.6 ? 0.6 : 7.6);
    this.build();
  }
  get ends() {
    return [this.x - (WIDE + LONG) * this.k, this.x];
  }
  get open() {
    return Math.max(this.ajar, ease(clamp(Math.min(this.look, 7.6 - this.look) * 1.6, 0, 1)) * +(this.look > 0));
  }
  // `u` is measured to the left, from the corner of the hut
  wx(u) {
    return this.x - u * this.k;
  }
  tick(dt) {
    this.look = Math.max(0, this.look - dt);
    if (this.open > 0.7 && Math.random() < dt * 2.4) puff(this.wx(this.door + 48), 46 * this.k, this.z + 14, 2, 26, 7, 24);
  }
  build() {
    const R = dice(27),
      s = this.sheet,
      P = (u, v) => [500 - u, 236 - v],
      back = (t, u, v) => P(u * (1 - t * 0.3) + LONG * t * 0.98, 0.2 * LONG * t + v * (1 - t * 0.28)); // a point farther along the lean-to
    const side = poly(P(WIDE, -8), back(1, WIDE, -8), back(1, WIDE, 56), P(WIDE, 56));
    s.fill(side, '#4a4550', -30, -0.72);
    s.within(side, () => {
      // bales of fodder, and blocks of pressed coal between them
      for (let row = 0; row < 3; row++)
        for (let t = -0.03 * row; t < 1; t += 0.085) {
          const c = R() < 0.62 ? ['#8b774e', '#7d6a45', '#96825a'][R(3) | 0] : '#2c2c36',
            [a, b] = [row * 19 - 4, row * 19 + 13];
          s.wash(poly(back(t, WIDE, a), back(t + 0.078, WIDE, a), back(t + 0.078, WIDE, b), back(t, WIDE, b)), c);
        }
    });
    const front = poly(P(0, -8), P(0, 84), P(WIDE, 58), P(WIDE, -8));
    s.fill(front, '#7d6a4c', 0, 0, 0.05);
    s.within(front, () => {
      for (let v = -6; v < 90; v += 16)
        for (let u = R(-20, 0); u < WIDE; u += 34) {
          s.fill(box(...P(u + 31, v + 14), 30, 14, 2), ['#96805a', '#85714b', '#a08a62', '#34343e'][(R() * 4) | 0], 1, R(-0.1, 0.1), 0.15); // prettier-ignore
          s.ink(poly(P(u + 20, v), P(u + 20, v + 14)), 1, 'rgba(40,28,14,.45)');
        }
    });
    s.fill(box(...P(this.door + 50, 78), 54, 82), '#5a4630', 4, 0, 0.1);
    this.leaf(s, ...P(this.door + 46, 74), 0);
    const roof = [P(-2, 88), back(1, -6, 88), back(1, WIDE + 12, 60), P(WIDE + 10, 60)];
    s.fill(poly(...roof), '#2b2d37', 8, -0.3, 0.7);
    // the snow on it, rounded at the edges and sagging over the front
    const [a, b, c, d] = roof;
    const lid = path(`M${a[0]} ${a[1] - 11}L${b[0]} ${b[1] - 10}Q${c[0] - 12} ${c[1] - 16} ${c[0] - 6} ${c[1] + 8}Q${mix(c[0], d[0], 0.5)} ${mix(c[1], d[1], 0.5) + 13} ${d[0] - 8} ${d[1] + 10}Q${d[0] + 34} ${d[1] + 6} ${mix(d[0], a[0], 0.5)} ${mix(d[1], a[1], 0.5) + 9}T${a[0]} ${a[1] + 5}Z`); // prettier-ignore
    s.fill(lid, SNOW, 12, -0.1, 0.85);
    s.fill(path(`M${P(WIDE + 14, -8)}Q${back(0.3, WIDE + 6, 30)} ${back(0.6, WIDE + 4, 20)}T${back(1, WIDE + 14, 24)}L${back(1, WIDE + 24, -10)}Z`), SNOW, 14, -0.3, 0.8); // prettier-ignore
  }
  leaf(s, x, y, open) {
    const w = 46 * Math.cos(open * 1.3),
      drop = Math.sin(open * 1.3) * 8;
    s.fill(poly([x, y], [x + w, y - drop * 0.3], [x + w, y + 78 + drop], [x, y + 78]), '#6b5236', 6, open * 0.5);
    for (const i of [1, 2, 3]) s.ink(poly([x + (w * i) / 4, y], [x + (w * i) / 4, y + 78 + drop * (i / 4)]), 1.2, 'rgba(0,0,0,.4)'); // prettier-ignore
    s.line(poly([x + 3, y + 16], [x + w - 3, y + 15]), 4, '#54402a', 7, 0, 0.2);
  }
  extra() {
    const { open } = this;
    if (open <= 0.02) return;
    const s = this.hatch,
      nod = Math.sin(world.time * 1.6) * 2;
    s.clear();
    const g = s.e.createRadialGradient(40, 24, 2, 40, 40, 60);
    g.addColorStop(0, '#c07a34');
    g.addColorStop(1, '#3e1e08');
    s.fill(box(30, 14, 46, 78), '#6a4420', 0, 0, 0, g);
    this.leaf(s, 30, 14, open);
    if (open > 0.5) {
      // a white pony with a long mane, looking out to the left
      const y = 30 + nod;
      s.fill(path(`M78 92Q58 84 58 ${y + 34}L52 ${y + 14}Q62 ${y - 6} 78 ${y + 2}Z`), '#bdb4a6', 6, -0.2, 0.3);
      s.fill(path(`M70 ${y}Q56 ${y - 6} 48 ${y + 4}L22 ${y + 28}Q16 ${y + 38} 24 ${y + 42}Q34 ${y + 44} 44 ${y + 34}L62 ${y + 26}Z`), '#efe9de', 9, -0.2, 0.3); // prettier-ignore
      s.fill(path(`M56 ${y - 1}l-2 -15l11 12z`), '#cfc8bd', 9, 0, 0.3);
      s.fill(path(`M50 ${y + 1}Q66 ${y - 10} 78 ${y + 2}V${y + 40}Q66 ${y + 34} 64 ${y + 14}Q54 ${y + 16} 46 ${y + 10}Z`), '#776c60', 10, 0, 0.3); // prettier-ignore
      s.wash(oval(45, y + 14, 2.4), '#17120f');
      s.wash(oval(23, y + 34, 1.8), '#5a4a42');
    }
    draw(s, this.wx(this.door + 23), this.y, { k: this.k, px: 53 / 110, py: 92 / 104, sz: this.z + 1, clip: 1, em: 2 * open }); // prettier-ignore
  }
  lights(add) {
    if (this.open > 0.02) add(this.wx(this.door + 23), 40 * this.k, this.z + 10, 190 * this.k, [2.2, 1.05, 0.36].map(c => c * this.open), 20 * this.k); // prettier-ignore
  }
}
function buildHouses() {
  hut = new Hut({
    x: 1330,
    z: -300,
    flip: 1,
    w: 290,
    side: LONG,
    hh: 138,
    gable: 84,
    door: 60,
    win: [],
    sideWin: [[0.42, 106, 0.13, 21]],
    walls: boards,
    snow: 15,
    sag: 0.4,
    col: WOOD
  });
  stable = new Stable({ x: hut.wx(hut.w) + 2, z: hut.z + 8, k: hut.k });
}

/* ---------- Everything else ---------- */
function crate(s, x, y, w, h, z, R) {
  const c = ['#b0966c', '#a48a60', '#bda47a'][R(3) | 0];
  block(s, x, y - h, w, h, 10, c, z);
  s.ink(poly([x + 2, y - h * 0.5], [x + w - 2, y - h * 0.5]), 1.2, 'rgba(50,34,18,.45)');
  for (const u of [5, w - 5]) s.ink(poly([x + u, y - 2], [x + u, y - h + 2]), 1.4, 'rgba(50,34,18,.35)');
}
function buildParts() {
  const R = dice(71);
  {
    // a low hill of black stones, with instruments on top: a slatted box for thermometers, and cups that turn in the wind
    const s = (parts.hill = new Sheet(620, 260, { ss: 1.4, snow: 1 })),
      shape = path('M0 260Q70 222 130 160T250 96Q320 62 400 74T520 156Q570 226 620 260Z');
    s.fill(shape, '#3b4058', -4, 0, 0.3);
    s.within(shape, () => {
      for (let i = 0; i < 260; i++) {
        const [x, y, r] = [R(0, 620), R(76, 260), R(3, 14)];
        s.wash(oval(x, y, r * 1.5, r * 0.8, R(-0.4, 0.4)), i % 5 < 3 ? 'rgba(210,220,246,.42)' : 'rgba(14,16,32,.5)');
      }
    });
    s.fill(path('M100 172Q190 116 262 90Q330 60 404 74Q470 100 520 148Q470 124 420 112Q360 96 300 112Q190 146 100 172Z'), SNOW, 3, 0, 0.8); // prettier-ignore
    for (const u of [402, 438]) s.line(path(`M${u} 88V52`), 3, '#8f887c', 4, 0, 0.1);
    s.fill(box(394, 16, 52, 40), '#d6d8dc', 5, 0, 0.1);
    for (let y = 21; y < 54; y += 5) s.ink(path(`M396 ${y}H444`), 1.6, 'rgba(70,76,100,.6)');
    s.fill(path('M388 17L420 4L452 17Z'), SNOW, 6, 0, 0.8);
    s.line(path('M322 84V10'), 3.4, '#8a7a60', 5, 0, 0.1);
    // snow has drifted against its foot
    s.fill(path('M20 252Q90 200 150 214T290 206T430 214T540 200T606 252L620 260H0Z'), SNOW, 8, 0, 0.9);
    meltAway(s, 222, 254);
  }
  parts.tools = new Sheet(180, 80, { ss: 2, live: 1 });
  {
    // tow in a tin, on a pole that is held up by stones
    const s = (parts.flare = new Sheet(60, 120, { ss: 2.4 }));
    s.line(path('M30 116V40'), 4.5, '#8a7050', 0, 0, 0.1);
    s.fill(box(18, 24, 24, 18, 3), '#7d8494', 3, 0, 0.2);
    s.fill(path('M16 26Q20 10 30 12T44 26Q30 32 16 26Z'), '#b8a27a', 5, 0, 0.5);
    for (const [x, r] of [[20, 9], [40, 10], [30, 8]]) s.fill(oval(x, 114, r, 6), '#343850', 6, 0, 0.4);
  }
  {
    // the last low rise of snow before the ice, uneven along its top, which hides where the two meet
    const s = (parts.edge = new Sheet(2080, 100, { ss: 1.1 }));
    let line = 'M0 98V16';
    for (let x = 0; x < 2080; ) {
      const w = R(60, 230);
      line += `Q${x + w / 2} ${R(0, 18)} ${(x += w)} ${R(13, 22)}`;
    }
    s.fill(path(line + 'V98Z'), SNOW, 6, 0, 0.9);
    meltAway(s, 22, 92);
  }
  {
    // dry snow in the wind, low over the ice
    const s = (parts.blown = new Sheet(1500, 70, { ss: 0.7 }));
    for (const layer of [s.a, s.e]) layer.scale(24, 1); // long, thin wisps
    for (let i = 0; i < 90; i++) {
      const [x, y, r, a] = [R(130, 1370) / 24, 36 + (R() + R() - 1) * 24, R(3, 7), R(0.25, 0.6)];
      for (const layer of [s.a, s.e]) blot(layer, x, y, r, '190,206,240', a, 0);
    }
  }
  parts.fire = new Sheet(120, 150, { ss: 1.4, live: 1 });
  {
    // cases of stores, stacked by the door as they came off the ship
    const s = (parts.cases = new Sheet(230, 150, { ss: 1.8, snow: 1 }));
    for (const [x, y, w, h] of [[12, 140, 58, 30], [74, 140, 54, 30], [132, 140, 62, 32], [30, 108, 56, 28], [92, 108, 58, 28], [58, 78, 54, 26]]) crate(s, x, y, w, h, 200 - y, R); // prettier-ignore
    cap(s, 58, 52, 54, 10, 7, 160, R);
    cap(s, 114, 80, 36, 10, 6, 130, R);
    cap(s, 158, 108, 36, 10, 6, 100, R);
  }
  {
    // a long low sledge, with nothing on it
    const s = (parts.sled = new Sheet(330, 74, { ss: 2, snow: 1 }));
    for (const [d, z] of [[-9, -4], [0, 6]]) {
      s.line(path(`M22 ${50 + d}Q34 ${62 + d} 56 ${62 + d}H286Q306 ${62 + d} 314 ${46 + d}`), 5, '#a5865a', z, 0, 0.3);
      s.line(path(`M40 ${42 + d}H296`), 4, '#b09266', z, 0, 0.5);
      for (let x = 62; x < 290; x += 37) s.line(path(`M${x} ${42 + d}V${60 + d}`), 4, '#94764c', z, 0, 0.1);
    }
    for (let x = 48; x < 290; x += 17) s.line(path(`M${x} 41L${x + 5} 33`), 5, '#b79a6e', 7, 0, 0.7);
    cap(s, 44, 38, 246, 9, 7, 9, R);
  }
  {
    // the box for unsigned pieces: a small case on a post
    const s = (parts.mail = new Sheet(90, 150, { ss: 2.4, snow: 1 }));
    s.fill(box(39, 66, 11, 82), '#8f7350', 0, 0, 0.1);
    block(s, 14, 30, 58, 42, 12, '#b89c70', 3);
    for (const y of [44, 58]) s.ink(path(`M15 ${y}H71`), 1.3, 'rgba(50,34,18,.4)');
    s.fill(box(28, 37, 30, 5, 1), '#1d1712', 9);
    cap(s, 14, 30, 58, 12, 10, 12, R);
  }
  {
    // a lantern on an empty case
    const s = (parts.lamp = new Sheet(110, 130, { ss: 2, snow: 1 }));
    crate(s, 18, 124, 66, 46, 0, R);
    cap(s, 18, 78, 66, 10, 6, 4, R);
    lantern(s, 52, 74, 0.95, 12);
  }
  parts.hung = hungLantern();
  parts.legs = boardLegs('#8f7350', dice(5));
  parts.board = noticeBoard({ wood: '#a3865c', back: '#6b5236' });
  parts.sign = mapBoard({ post: '#8f7350', wood: '#a3865c', snow: 12 });
  Object.assign(parts, snowman());
}
// A sledge dog asleep in the hollow it has dug, curled up with its tail around it. Its head comes up as it wakes
function curled([coat, pale, dark], s, up, jolt, snow) {
  s.line(path('M2 78Q10 82 18 77T34 79'), 2, '#4d515e', 0, 0, 0.3); // its chain
  s.through([1, 0, 0, 1, jolt, 0], () => {
    s.fill(path('M30 80Q24 52 50 42Q84 32 108 46Q126 60 116 80Q76 88 30 80Z'), coat, 2, 0, 0.4); // prettier-ignore
    s.fill(path('M52 43Q84 34 106 47Q112 54 108 60Q84 46 52 52Z'), dark, 3, 0, 0.4); // prettier-ignore
    s.ink(path('M98 80Q84 62 104 54'), 2.2, 'rgba(16,16,30,.35)'); // the bent hind leg
    s.fill(path('M118 66Q126 84 92 86Q62 88 46 79Q60 72 76 74Q100 76 118 66Z'), pale, 5, 0, 0.35); // prettier-ignore
    // the head lies on its paws, with the nose to the left
    const y = 64 - up * 24;
    if (up > 0.1) s.fill(path(`M40 ${y}Q60 ${y - 8} 64 60L58 80H36Z`), pale, 5, -0.2, 0.3);
    s.through([1, 0, 0, 1, 38, y], () => {
      s.fill(path('M-10 -7Q-2 -18 12 -14Q24 -6 18 8Q6 16 -8 10Z'), dark, 7, -0.1, 0.35); // prettier-ignore
      s.fill(path('M-4 -3Q-16 -3 -21 4Q-22 11 -14 12Q-4 15 8 9Q6 0 -4 -3Z'), pale, 8, -0.2, 0.3); // prettier-ignore
      for (const [u, v] of [[-2, 0], [11, 1]]) s.fill(path(`M${u - 4} ${v - 11}L${u + 1} ${v - 27}Q${u + 9} ${v - 18} ${u + 8} ${v - 9}Z`), dark, 9, 0, 0.35); // prettier-ignore
      s.fill(oval(-20, 5, 3, 2.6), '#101018', 10, 0, 0.3);
      if (up > 0.4) s.wash(oval(-7, -3, 2), '#0c0c14');
      else s.ink(path('M-11 -3q4 3 7 0'), 1.7, '#14141e');
    });
    if (snow) s.line(path('M58 42Q84 34 108 50'), 9 * snow, SNOW, 10, 0, 0.8);
  });
}
const COATS = [
  ['#8d8a88', '#d6d1c8', '#4e4d55'],
  ['#c4bcae', '#e6e1d6', '#a3988a']
];

// The cups turn, and the slatted box opens on its thermometer
function instruments() {
  const s = parts.tools;
  s.clear();
  for (let i = 0; i < 4; i++) {
    const a = turned + (i * Math.PI) / 2,
      [x, y] = [30 + Math.cos(a) * 24, 14 + Math.sin(a) * 5];
    s.line(path(`M30 14L${x} ${y}`), 1.8, '#9aa0b0', 1);
    s.fill(oval(x, y, 5, 5.6), '#cfd6e4', 2 + Math.sin(a), 0, 0.4);
  }
  if (this.told > 0) {
    s.fill(box(106, 18, 44, 34), '#2a2620', 3, 0, 0, '#6a4214');
    s.line(path('M128 24V42'), 5, '#eef2f8', 4, 0, 0, '#c8b48a');
    s.fill(oval(128, 45, 5), '#c03a2c', 5, 0, 0, '#a02818');
    s.line(path('M128 44V38'), 2.6, '#c03a2c', 5, 0, 0, '#a02818');
    s.fill(poly([150, 16], [168, 22], [168, 58], [150, 54]), '#c3c6cc', 5, 0.4);
  }
  draw(s, this.x + (292 - 310) * this.k, this.y - 260 * this.k, { k: this.k, px: 0, py: 0, sz: this.z + 2, em: 1.4, fog: 0.2 }); // prettier-ignore
}
// The burning flare. It is out most of the time
const burning = () => clamp(flare.burn * 0.8, 0, 1);
function flames() {
  const q = burning();
  if (!q) return;
  const s = parts.fire,
    t = calm ? 0 : world.time;
  s.clear();
  blot(s.a, 60, 92, 58, '255,150,60', 0.4 * q, 0);
  // soft and layered, wide and red below, thin and pale above
  for (let i = 0; i < 15; i++) {
    const v = i / 14, // how far up
      x = 60 + Math.sin(t * 7 - v * 5) * 13 * v + Math.sin(t * 17 + i) * 3 * v,
      y = 112 - v * (74 + Math.sin(t * 11) * 9) * q,
      wide = (24 * (1 - v) ** 0.7 + 4) * q;
    for (const layer of [s.a, s.e]) {
      blot(layer, x, y, wide, '255,122,34', 0.75, 0.45, 0);
      if (v < 0.75) blot(layer, x, y + 5, wide * 0.55, '255,226,150', 0.8, 0);
    }
  }
  draw(s, this.x, this.y - 90 * this.k, { k: this.k * 1.1, px: 0.5, py: 0.82, sz: this.z + 3, em: 2.6 * q, fog: 0 });
}

function build() {
  things = [];
  horizon();
  buildHouses();
  buildParts();
  const O = standIn(things);
  O(parts.edge, 960, -719, { k: 1, sink: 10, fog: 0.1, shadow: false, clip: 0 });
  // `spin` is how fast its wind cups turn, and `told` how long its thermometer box stays open, in seconds
  hill = O(parts.hill, 0, -440, { sink: 16, solid: 1, fog: 0.35, spin: 0, told: 0 });
  hill.spots = [
    { box: [290, 0, 64, 90], act: () => (hill.spin = 1) },
    { box: [384, 0, 76, 92], act: () => (hill.told = hill.told > 0 ? 0 : 6) }
  ];
  hill.extra = instruments;
  // the cups are thin, so their whole box answers a mouse
  hill.solidAt = function (x, y) {
    return Thing.prototype.solidAt.call(this, x, y) || this.spots.some(at => this.inBox(at.box, x, y));
  };
  const cases = O(parts.cases, 1424, -330, { sink: 9, solid: 1 });
  flare = O(parts.flare, 0, -426, { k: 0.8, sink: 0, up: 44, solid: 1, fog: 0.1, burn: 0, touch: light }); // prettier-ignore
  flare.onhit = light;
  flare.extra = flames;
  sled = O(parts.sled, 0, -190, { sink: 9, solid: 1 });
  mail = O(parts.mail, 0, 0, { sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  board = standBoard(O, parts);
  sign = standMap(O, parts.sign, 1660);
  lamp = new Flame({ sheet: parts.lamp, x: 0, z: 0, high: 62, range: 380, color: [1.4, 0.72, 0.26], solid: 1, sink: 9 });
  dogs = COATS.map(coat => new Sleeper({ sheet: new Sheet(130, 92, { ss: 2, live: 1 }), x: 0, z: 0, hitW: 52, hitH: 64, tone: 0.8, high: 46, paint: (...now) => curled(coat, ...now) })); // prettier-ignore
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.3, 0.72, 0.28] }))];
  things.push(hut, stable, lamp, ...dogs);
  feet = [[mail, 0], [lamp, 0], [cases, -60, 0.6], [cases, 50, 0.6], [sled, -90, 0.5], [sled, 90, 0.5], ...mapFeet(sign), ...[-67, 67].map(d => [board.legs, d])]; // prettier-ignore
}

/* ---------- Visitors ---------- */
// Pale windproof smocks over wool, dark balaclavas, and big fur mitts. The hat is green because Bowers had a green one
const SMOCK = { coat: '#b3a07a', coatD: '#8c7c5c', mitten: '#5f4730', scarf: '#6f7480', trouser: '#4b4a4c' },
  LOOKS = [
    { ...SMOCK, hat: '#26304a' },
    { ...SMOCK, coat: '#a3967c', coatD: '#7d735e', hat: '#4a3526' },
    { ...SMOCK, coat: '#74777e', coatD: '#585b63', scarf: '#8a8478', hat: '#2c2f3a' }
  ],
  BOWERS = { ...SMOCK, coat: '#bdaa84', hat: '#3c7a48' },
  empty = () => {};
// Someone on ski, with a lantern
function onSki(s, t, look) {
  s.line(path('M22 139H106Q116 139 119 131'), 3.4, '#8a5a34', 9, 0, 0.4);
  s.line(path('M14 142H98Q108 142 111 134'), 3.4, '#7c4f2c', 11, 0, 0.4);
  person(s, t * 0.55, look);
  const swing = Math.sin(t * 3.9) * 12;
  s.line(path(`M${58 - swing * 0.5} 92L${42 - swing} 138`), 2.4, '#c0a070', 12, 0, 0.2);
}
// The flare burns, and a small light far out on the ice answers it. It comes in, turns out to be someone on ski, and goes in
// at the door
function answer() {
  const v = world.view,
    left = Math.max(v.x + 50, 420),
    sheet = live('skier', 150, 146),
    door = hut.wx(hut.door + 23),
    // as for `follow`, with a height while still on the sea ice
    way = [
      [2.5, left, -716, 0.12, 440],
      [10, left + 90, -716, 0.17, 456],
      [16, left + 50, -716, 0.34, 512],
      [18, left + 30, -690, 0.42, groundY(-690)],
      [26, 620, -262, 0.65], // around the end of the stable, even where that is off the screen
      [28.5, 720, -204, 0.7],
      [35, door - 60, -192, 0.71],
      [38, door, hut.z + 6, 0.64]
    ],
    hands = handsUp(),
    me = new Actor({ sheet, x: left, z: -716, k: 0.12, px: 66 / 150, py: 140 / 146, em: 3, hitW: 40, hitH: 128 });
  let now = 0,
    shown = 0,
    last = 0,
    waited = 0;
  me.paint = t => {
    sheet.clear();
    onSki(sheet, hands.up > 0.3 || now < 2.5 ? 0 : t, LOOKS[0]);
    const away = clamp((0.45 - me.k) * 4, 0, 1); // from far off, only the light can be seen
    if (away) for (const layer of [sheet.a, sheet.e]) blot(layer, 99, 100, 14 + 32 * away, '255,196,104', 1, 0.5, 0);
  };
  me.touch = me.onhit = hands.raise;
  flare.burn = 18;
  return {
    step(t, dt) {
      hands.tick(dt);
      if (hands.up > 0.3) waited += dt;
      now = t - waited;
      const end = way.at(-1)[0],
        far = follow(me, way, now);
      if (!far) me.up = Math.max(0, surf(me.x, me.z)) + 3;
      shown = clamp((now - 2.5) / 1.5, 0, 1) * clamp((end - now) * 3, 0, 1);
      me.em = 3 * shown;
      if (!far && now - last > 0.3) {
        last = now;
        footprint(me.x, me.z, 3);
      }
      hut.guest = ease(clamp(Math.min((now - end + 2) / 0.8, (end + 1.4 - now) / 0.8), 0, 1));
      return now < end + 1.5;
    },
    lights(add) {
      const near = shown * clamp((me.k - 0.3) * 6, 0, 1); // out on the ice there is no snow close enough to light
      if (near) add(me.x + (me.flip ? -20 : 20) * me.k, me.up + 40 * me.k, me.z + 6, 230 * me.k, [1.4, 0.7, 0.25].map(c => c * near)); // prettier-ignore
    },
    things: () => (shown > 0.02 ? [me] : [])
  };
}
// Four people carry a tree past: a ski stick, with bamboo for branches, feathers for leaves, and real candles
function tree(s, x, y, t) {
  s.line(path(`M${x} ${y}V${y - 128}`), 5, '#a5865a', 6, 0, 0.2);
  s.ink(oval(x, y - 10, 12, 4), 2.4, '#c0a070');
  const tips = [];
  for (let i = 0; i < 5; i++) {
    const v = y - 34 - i * 21,
      long = 62 - i * 10;
    for (const d of [-1, 1]) {
      s.line(path(`M${x} ${v}Q${x + d * long * 0.5} ${v - 4} ${x + d * long} ${v - 14}`), 2.4, '#b39a62', 5, 0, 0.3);
      s.fill(path(`M${x + d * long} ${v - 14}q${d * 13} -13 ${d * 21} -9q${-d * 3} 10 ${-d * 21} 9z`), i % 2 ? '#d9dce4' : '#9a9ca8', 7, 0, 0.4); // prettier-ignore
      s.fill(path(`M${x + d * long * 0.42} ${v - 3}l${d * 3} 12l${d * 6} -2l${-d * 4} -11z`), ['#b8342a', '#d9a23c', '#4f7f9a'][(i + (d > 0)) % 3], 8, 0, 0.2); // prettier-ignore
      tips.push([x + d * long * 0.74, v - 9]);
    }
  }
  tips.push([x, y - 128]);
  tips.forEach(([a, b], i) => {
    const f = Math.sin(t * 9 + i * 2) * 0.9;
    s.line(path(`M${a} ${b}v-9`), 3.4, '#ece4d0', 9);
    s.fill(path(`M${a - 2.6} ${b - 9}Q${a - 3} ${b - 15} ${a + f} ${b - 20}Q${a + 3.4} ${b - 14} ${a + 2.6} ${b - 9}Z`), '#ffd98a', 10, 0, 0, '#ffc766'); // prettier-ignore
  });
  const glow = s.a.createRadialGradient(x, y - 74, 6, x, y - 74, 92);
  glow.addColorStop(0, 'rgba(255,186,96,.2)');
  glow.addColorStop(1, 'rgba(255,186,96,0)');
  s.wash(oval(x, y - 74, 92), glow);
}
function party() {
  const s = live('party', 440, 260),
    hands = handsUp(),
    folk = [[8, LOOKS[1]], [70, LOOKS[2]], [226, LOOKS[0]], [292, BOWERS]],
    paint = t => {
      const step = hands.up > 0.3 ? 0 : t;
      folk.forEach(([x, look], i) => s.through([1, 0, 0, 1, x, 112], () => person(s, step && step + i * 0.4, look, empty)));
      const y = 204 - Math.abs(Math.cos(step * 7)) * 2 - hands.up * 12;
      for (const d of [0, 7]) s.line(path(`M70 ${y + d}H376`), 4, '#a5865a', 14, 0, 0.3); // two poles to carry it by
      s.fill(box(190, y - 12, 62, 20, 1), '#a48a60', 15, 0, 0.2);
      tree(s, 221, y - 12, t);
    };
  return pausing(crossing({ sheet: s, paint, z: -84, k: 0.9, speed: 44, hitW: 150, hitH: 190, lamp: [221, 130], glow: [2, 1.02, 0.4], reach: 330, tracks: [], steps: [[-140, 4], [-80, 4], [80, 4], [140, 4]], tone: 0.5 }), hands); // prettier-ignore
}
// A pony out for a walk, on a halter
function shaggy(s, t) {
  const p = t * 5,
    y = 100 - Math.abs(Math.sin(p)) * 1.6,
    [coat, dark, mane] = ['#d8d2c6', '#a59d92', '#9a9084'],
    leg = (u, phase, near) => {
      const a = Math.sin(p + phase) * 12;
      s.line(path(`M${u} ${y + 8}L${u + a * 0.5} ${y + 36}L${u + a} ${158 - Math.max(0, Math.cos(p + phase)) * 7}`), 11, near ? coat : dark, near ? 5 : 0, 0, 0.2); // prettier-ignore
    };
  leg(24, 0, 0);
  leg(96, Math.PI, 0);
  s.fill(path(`M8 ${y - 14}Q-10 ${y} ${-4 + Math.sin(p) * 3} ${y + 48}Q10 ${y + 34} 14 ${y}Z`), mane, 1, 0, 0.2); // prettier-ignore
  s.fill(path(`M4 ${y - 12}Q26 ${y - 28} 60 ${y - 19}T110 ${y - 14}Q116 ${y + 16} 92 ${y + 22}Q54 ${y + 34} 18 ${y + 21}Q-2 ${y + 8} 4 ${y - 12}Z`), coat, 3, 0, 0.35); // prettier-ignore
  leg(15, Math.PI, 1);
  leg(88, 0, 1);
  const n = Math.sin(p * 2) * 2;
  s.fill(path(`M90 ${y - 12}Q106 ${y - 40} 124 ${y - 50 + n}L138 ${y - 34 + n}Q124 ${y - 10} 108 ${y + 12}Z`), coat, 6, 0, 0.3); // prettier-ignore
  s.fill(path(`M120 ${y - 52 + n}Q136 ${y - 58 + n} 146 ${y - 42 + n}L160 ${y - 24 + n}Q160 ${y - 14 + n} 148 ${y - 16 + n}Q132 ${y - 24 + n} 124 ${y - 36 + n}Z`), coat, 7, 0.2, 0.3); // prettier-ignore
  s.fill(path(`M122 ${y - 50 + n}l1 -14l8 12z`), coat, 8, 0, 0.3);
  s.fill(path(`M86 ${y - 14}Q98 ${y - 46} 124 ${y - 58 + n}L136 ${y - 44 + n}Q114 ${y - 32} 108 ${y - 2}Q94 ${y + 4} 86 ${y - 14}Z`), mane, 8, 0, 0.3); // prettier-ignore
  s.wash(oval(141, y - 40 + n, 2.1), '#15110f');
  return [154, y - 20 + n];
}
function pony() {
  const s = live('icepony', 340, 170),
    paint = t => {
      s.through([1, 0, 0, 1, 14, 0], () => {
        const [x, y] = shaggy(s, t);
        s.ink(path(`M${x} ${y}Q${(x + 224) / 2} ${y + 20} 224 112`), 2, '#6b5236');
      });
      s.through([1, 0, 0, 1, 176, 22], () => person(s, t, LOOKS[1]));
    };
  return crossing({ sheet: s, paint, z: -248, k: scaleAt(-248) * 0.88, speed: 46, hitW: 130, hitH: 120, lamp: [278, 44], tracks: [], steps: [[-110, 5], [-50, 5], [70, 4]], tone: 0.5 }); // prettier-ignore
}
// Two people step out, stand still and look up, and the lights grow brighter
function lookers() {
  const s = live('lookers', 230, 160),
    hands = handsUp();
  let spot = 0;
  lights.swells.start();
  const trip = crossing({
    sheet: s,
    paint(t) {
      const still = spot || hands.up > 0.3;
      s.through([1, 0, 0, 1, 0, 14], () => person(s, still ? 0 : t, LOOKS[2], empty));
      s.through([1, 0, 0, 1, 74, 14], () => person(s, still ? 0 : t + 0.3, BOWERS));
    },
    z: -62,
    k: 0.88,
    speed: 50,
    hitW: 80,
    hitH: 130,
    lamp: [176, 44],
    tracks: [],
    steps: [
      [-40, 4],
      [40, 4]
    ],
    stop: { at: dir => world.view.x + world.view.w * (0.5 - dir * 0.08), busy: n => (spot = n < 9) }
  });
  return pausing(trip, hands);
}
// Lighting the flare is only answered once at a time
function light() {
  if (flare.burn > 0) return;
  flare.burn = 9; // it burns whether or not somebody is out there
  fire('answer');
}
// A gust drives dry snow over the ice, and the cups on the hill spin
const gust = () => {
  hill.spin = 1;
  return comeAndGo(4, n => (blown = n));
};

/* ---------- The sticker ---------- */
// The words on it, as an outline of their letters
// prettier-ignore
const NAME = 'M181.5 831.7q-1.3 1-4.6 2.8-3.4 1.7-8.3 3.1-4.9 1.3-10.8 1.2-9.1-.2-16.2-3.2-7.1-3.1-12.1-8.4-4.9-5.3-7.5-12.2-2.6-6.8-2.6-14.6 0-8.8 2.6-16.1 2.7-7.2 7.6-12.5 5-5.4 11.8-8.3 6.9-2.9 15.2-2.9 7.7 0 13.6 2.1 6 2.1 9.7 4.5l-5.9 14.2q-2.6-2-6.9-4.1-4.3-2.1-10-2.1-4.3 0-8.3 1.8-4 1.8-7.1 5.2-3.1 3.3-4.8 7.7-1.8 4.4-1.8 9.6 0 5.5 1.6 10.1 1.6 4.6 4.6 7.9 3.1 3.2 7.3 5 4.2 1.8 9.5 1.8 6.1 0 10.5-2 4.4-2 6.6-4.2zM197.9 838l34.6-79.6h.8l34.5 79.6h-17.5l-22-56 10.9-7.4-26.4 63.4zM221.5 810.3h23l5.3 12.7h-32.9zM312.1 761.5q9.5 0 16.1 3.1 6.5 3.2 9.9 9 3.5 5.7 3.5 13.6 0 4.7-1.4 9.5-1.4 4.7-4.5 8.5-3.1 3.9-8.2 6.2-5.2 2.4-12.7 2.4h-10.8v24.2h-15.1v-76.5zM314.7 799.1q3.5 0 5.8-1.2 2.2-1.2 3.5-3 1.3-1.8 1.9-3.8 .6-2 .6-3.4 0-1.2-.4-3.1-.3-1.9-1.5-3.9-1.1-2-3.5-3.3-2.3-1.4-6.3-1.4h-10.8v23.1zM365.1 761.5h52.2v14.5h-37.1v16.3h32.8v14.6h-32.8v16.5h38.6v14.6h-53.7zM488.2 761.5h52.2v14.5h-37.2v16.3h32.9v14.6h-32.9v16.5h38.6v14.6h-53.6zM579 761.5l22.3 55.1-8.7-1.8 20.3-53.3h17.9l-35 80-34.9-80zM645.3 838l34.6-79.6h.8l34.5 79.6h-17.5l-22-56 10.9-7.4-26.4 63.4zM668.9 810.3h23l5.3 12.7h-32.9zM804.9 841.1l-58.1-52.4 4.5 2.5 .3 46.8h-15.3v-79.6h.7l56.8 52.2-3.4-1.4-.3-47.7h15.2v79.6zM875.9 780q-4.3-2.4-8.9-4-4.5-1.5-8.4-1.5-4.9 0-7.7 1.9-2.8 2-2.8 6 0 2.7 2.1 4.8 2.1 2.1 5.5 3.8 3.4 1.7 7 3 3.3 1.3 6.6 3 3.3 1.7 5.9 4.2 2.6 2.6 4.2 6.4 1.5 3.8 1.5 9.3 0 5.8-3 10.8-3 5-8.8 8.1-5.9 3-14.4 3-4.4 0-8.9-.9-4.5-.8-8.9-2.7-4.3-1.8-8.4-4.6l6.7-11.7q2.7 1.9 5.8 3.4 3.2 1.6 6.4 2.4 3.3 .8 6 .8 2.7 0 5.4-.8 2.8-.7 4.6-2.6 1.8-1.9 1.8-5.2 0-2.3-1.5-4.2-1.5-1.8-4-3.4-2.6-1.6-5.6-2.7-3.5-1.4-7.3-3.1-3.7-1.8-7-4.3-3.3-2.6-5.3-6.4-2-3.8-2-9.3 0-6.7 2.9-11.5 3-4.9 8.4-7.8 5.4-2.8 12.5-3.2 9.2 0 15 2.2 5.8 2.2 10.3 5.2z';
// prettier-ignore
const WHERE = 'M286.4 902l14.2-33.4h.3l14.2 33.4h-5.9l-10-25.3 3.7-2.5-11.5 27.8zM295.3 890.1h11l1.7 4.4h-14.2zM364.7 903.1l-24.6-23.8 1.5 .6 .1 22.1h-5.2v-33.1h.3l24.2 23.8-1.2-.3-.1-22.4h5.1v33.1zM387.4 870h21.4v4.9h-8.3v27.1h-5.1v-27.1h-8zM428 902l14.1-33.4h.3l14.2 33.4h-5.9l-9.9-25.3 3.6-2.5-11.4 27.8zM436.8 890.1h11l1.8 4.4h-14.3zM487.1 870q2.6 0 4.8 .6 2.2 .7 3.8 2.1 1.5 1.3 2.4 3.2 .8 1.9 .8 4.4 0 1.9-.6 3.7-.5 1.9-1.8 3.5-1.3 1.5-3.4 2.4-2.2 1-5.3 1h-4.6v11.1h-5.1v-32zM487.8 885.9q1.7 0 2.8-.5 1.2-.6 1.8-1.4 .7-.8 .9-1.8 .3-.9 .3-1.8 0-.8-.2-1.7-.3-.9-.9-1.8-.7-.9-1.8-1.4-1.1-.6-2.7-.6h-4.8v11zM493.3 889l8.2 13h-5.9l-8.4-12.9zM547.3 899.5q-.7 .5-2.1 1.2-1.4 .7-3.3 1.2-1.9 .5-4.2 .5-3.8-.1-6.8-1.4-3-1.3-5-3.5-2.1-2.2-3.2-5.1-1.1-2.9-1.1-6.2 0-3.6 1.1-6.6 1.1-3.1 3.3-5.3 2.1-2.2 5-3.5 2.9-1.2 6.3-1.2 3 0 5.4 .8 2.4 .8 4.1 1.9l-2.1 4.8q-1.2-.9-3-1.7-1.9-.9-4.2-.9-2.1 0-4.1 .9-1.9 .9-3.4 2.4-1.4 1.6-2.3 3.7-.8 2-.8 4.4 0 2.5 .7 4.7 .8 2.1 2.2 3.6 1.5 1.5 3.5 2.4 2 .8 4.5 .8 2.5 0 4.3-.7 1.9-.8 3-1.8zM567.8 870h21.5v4.9h-8.3v27.1h-5.1v-27.1h-8.1zM611.8 870h5.1v32h-5.1zM665.5 899.5q-.7 .5-2.1 1.2-1.4 .7-3.3 1.2-1.9 .5-4.3 .5-3.7-.1-6.7-1.4-3-1.3-5.1-3.5-2-2.2-3.1-5.1-1.2-2.9-1.2-6.2 0-3.6 1.2-6.6 1.1-3.1 3.2-5.3 2.1-2.2 5-3.5 3-1.2 6.4-1.2 3 0 5.4 .8 2.4 .8 4 1.9l-2 4.8q-1.2-.9-3.1-1.7-1.8-.9-4.1-.9-2.2 0-4.1 .9-1.9 .9-3.4 2.4-1.4 1.6-2.3 3.7-.8 2-.8 4.4 0 2.5 .7 4.7 .8 2.1 2.2 3.6 1.5 1.5 3.5 2.4 2 .8 4.5 .8 2.4 0 4.3-.7 1.9-.8 3-1.8zM684.9 902l14.2-33.4h.3l14.2 33.4h-5.9l-9.9-25.3 3.6-2.5-11.4 27.8zM693.8 890.1h11l1.8 4.4h-14.3z';
const sticker = () => {
  const N = '#111b38',
    S = '#eef3fb',
    G = '#6fd6a4',
    C = '#ffcf7a',
    WOOD = '#a5865a',
    round = 'M500 60A400 400 0 0 1 900 460V910Q900 944 866 944H134Q100 944 100 910V460A400 400 0 0 1 500 60Z',
    R = dice(12),
    stars = Array.from({ length: 34 }, () => `<circle cx="${R(150, 850).toFixed()}" cy="${R(110, 420).toFixed()}" r="${R(1.6, 3.6).toFixed(1)}"/>`).join(''); // prettier-ignore
  let boughs = '',
    hung = '';
  const tops = [[500, 256]]; // of the branches that hold a candle
  for (let i = 0; i < 5; i++) {
    const y = 626 - i * 76,
      long = 232 - i * 38;
    for (const d of [-1, 1]) {
      const [x, top] = [500 + d * long, y - 52];
      boughs += `M500 ${y}Q${500 + d * long * 0.5} ${y - 8} ${x} ${top}`;
      hung += `<path d="M${x} ${top}q${d * 6} -36 ${d * 52} -44q${d * 2} 34 ${-d * 52} 44z" fill="${i % 2 ? S : '#aab4c8'}"/><path d="M${x} ${top}l${d * 40} -34" stroke="#6b7690" stroke-width="3"/>`; // prettier-ignore
      hung += `<path d="M${500 + d * long * 0.4} ${y - 6}l${d * 7} 38l${d * 17} -5l${-d * 9} -38z" fill="${['#d2453a', C, '#5f9ab8'][(i + (d > 0)) % 3]}"/>`;
      tops.push([500 + d * long * 0.72, y - 26]);
    }
  }
  const candles = tops.map(([x, y]) => `M${x} ${y}v-28`).join(''),
    flames = tops.map(([x, y]) => `<circle cx="${x}" cy="${y - 42}" r="25" fill="${C}" opacity=".22"/><path d="M${x - 8} ${y - 30}q-3 -14 8 -28q11 14 8 28q-8 7 -16 0z" fill="${C}"/>`).join(''); // prettier-ignore
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<clipPath id="stk"><path d="${round}"/></clipPath><linearGradient id="sts" x1="0" y1="1" x2="0" y2="0"><stop stop-color="${G}" stop-opacity=".9"/><stop offset="1" stop-color="#7a5cc0" stop-opacity="0"/></linearGradient>
<path d="${round}" fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round"/><path d="${round}" fill="${N}"/>
<g clip-path="url(#stk)"><g fill="${S}">${stars}</g><path d="M80 430Q210 330 350 400T620 380T920 300V60H760Q620 200 500 150T80 250Z" fill="url(#sts)"/>
<path d="M90 620Q300 560 420 470Q480 420 520 440Q600 500 700 500T920 590V700H90Z" fill="#33426f"/><path d="M420 470Q480 420 520 440Q560 470 590 484L520 510L470 490L400 540L350 540Z" fill="#8c9ccc"/>
<path d="M560 640V600L776 566L834 612V690H560Z" fill="#8a6a44"/><path d="M536 606L580 548H770L846 606L830 618L770 572L560 616Z" fill="${S}"/><path d="M668 622h50v26h-50z" fill="${C}"/><path d="M716 548v-44h14v44z" fill="#20253a"/>
<path d="M80 690Q240 650 420 676T920 664V960H80Z" fill="${S}"/><path d="M80 748H920V960H80Z" fill="${N}"/><path d="M80 748H920" stroke="${G}" stroke-width="7"/></g>
<path d="M500 712V252" stroke="${WOOD}" stroke-width="15" stroke-linecap="round"/><ellipse cx="500" cy="688" rx="42" ry="13" fill="none" stroke="${WOOD}" stroke-width="7"/><path d="${boughs}" fill="none" stroke="#c4a566" stroke-width="8" stroke-linecap="round"/>
${hung}<path d="${candles}" stroke="#f6eedb" stroke-width="13"/>${flames}
<path d="${round}" fill="none" stroke="${G}" stroke-width="7"/><path d="${NAME}" fill="${C}"/><path d="${WHERE}" fill="${G}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'capeevans',
  name: 'Cape Evans, Antarctica',
  picture:
    'A long wooden hut deep in snow under green southern lights, with a broad, steaming mountain dark against them, a frozen bay on the left and two sledge dogs asleep.',
  about: {
    text: 'This is Cape Evans, on Ross Island, on Midwinter night of 1911. The hut is still there, and still full of the things people left in it:',
    links: [['The Antarctic Heritage Trust on the hut', 'https://nzaht.org/conserve/explorer-bases/scotts-hut-cape-evans/']]
  },
  sticker,
  stickerSays:
    'A sticker from Cape Evans: a small tree made of a ski stick, with feathers for leaves and lit candles, in front of a low hut and green southern lights. It says Cape Evans, Antarctica.',
  notices,
  board: { frame: '#8f7350', wood: '#6b5236', pin: '#b8342a' },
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
    at(lamp, n ? 0.12 : 0.37, n ? 150 : 40, n ? 0.8 : 0.9);
    at(mail, n ? 0.33 : 0.445, n ? 60 : -30, n ? 0.8 : 0.9);
    at(board.legs, n ? 0.57 : 0.12, n ? 90 : 0, n ? 0.84 : 0.95);
    board.hang();
    at(sign, n ? 0.87 : 0.9, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
    hill.x = n ? 1622 : 1690;
    flare.x = hill.x - 128;
    sled.x = n ? 300 : 1520; // there is no room for it on a narrow screen
    at(dogs[0], n ? 0.09 : 0.215, n ? -150 : -104, 1);
    at(dogs[1], n ? 0.245 : 0.295, n ? -108 : -150, 1);
  },
  backdrop() {
    const v = world.view;
    drawStar();
    draw(sky, Math.max(v.x - 150, 0), v.y < -300 ? -560 : -420, { px: 0, py: 0, sz: -4000, z: -4000, fog: 0, em: 1.3, al: 0.8 });
    draw(plume, 1090, 176, { px: 20 / 520, py: 112 / 150, k: 1 + steam * 0.6, sz: -4000, z: -4000, fog: 0, em: 1 + steam, al: 0.8 + steam * 0.2 }); // prettier-ignore
    draw(far, 960, 0, { py: 0, sz: -4000, z: -4000, fog: 0.05, em: 1 });
    if (blown > 0.01) draw(parts.blown, v.x + v.w * 0.5 + 500 * (blown * 0.5 - 0.5), 440, { py: 0.5, sz: -4000, z: -4000, fog: 0, em: 1, al: blown * 0.7 }); // prettier-ignore
  },
  lights(add, t, fl) {
    hut.lights(add, t, fl);
    stable.lights(add);
    lamp.lights(add, fl);
    if (flare.burn > 0) {
      const f = burning() * (calm ? 0.86 : 0.86 + 0.14 * Math.sin(t * 17) * Math.sin(t * 7.3));
      add(flare.x, flare.up + 130 * flare.k, flare.z + 30, 900, [2.7, 1.2, 0.34].map(c => c * f), 0, 1);
    }
    // the side window lights the drift on the stable
    add(hut.wx(hut.w + 180), 96 * hut.k, hut.z + 4, 130, [1.5, 0.8, 0.3].map(c => c * hut.lit));
  },
  mood(m, t, dt) {
    hut.tick(dt);
    stable.tick(dt);
    lamp.tick(dt);
    for (const d of dogs) d.tick(dt);
    flare.burn = Math.max(0, flare.burn - dt);
    hill.told = Math.max(0, hill.told - dt);
    hill.spin = Math.max(0, hill.spin - dt / 6);
    turned += dt * (calm ? 2 * hill.spin : 0.5 + 11 * hill.spin);
    lights.shine(m, t, dt);
    m.amb = [0.026, 0.038, 0.074];
    m.moon = [0.062, 0.09, 0.142];
    m.fog = [0.018, 0.028, 0.056];
    m.s0 = [0.002, 0.005, 0.018];
    m.s1 = [0.016, 0.032, 0.07];
  },
  sky: (x, y) => (y > 424 && x < 1000 ? 'gust' : y > 440 ? '' : y > 150 + Math.abs(x - 1090) * 0.36 ? 'steam' : y < 120 ? 'aurora' : 'star'), // prettier-ignore
  events: {
    walk: { odds: 5, start: from => visit([hut, stable], LOOKS, from) },
    answer: { odds: 2.4, start: answer },
    party: { odds: 2.6, start: party },
    lookers: { odds: 2.6, start: lookers },
    pony: { odds: 2.6, start: pony },
    aurora: lights.swells,
    steam: { odds: 1.6, start: () => comeAndGo(14, n => (steam = n)) },
    gust: { odds: 1.6, start: gust },
    star: { odds: 1.2, start: at => shootingStar({ low: 130, ...at }) },
    shed: { odds: 1.6, start: () => slideOff([hut]) }
  }
};
