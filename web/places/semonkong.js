// A highland town in Lesotho on a July night, which is the middle of winter there. Its lights can all go out at once, and
// then the Milky Way takes over. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, mix, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { puff } from '../engine/snowfield.js';
import { world } from '../engine/world.js';
import { dog } from '../kit/dog.js';
import { FlatHouse } from '../kit/flat.js';
import { Flame, putOut, relight } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { haze, ridge } from '../kit/hills.js';
import { sitter } from '../kit/horse.js';
import { House, plaster, slideOff } from '../kit/house.js';
import { hungLantern, oilLamp } from '../kit/lantern.js';
import { Actor, crossing, handsUp, live, person, visit } from '../kit/people.js';
import { boardLegs, lampPole, mapBoard, mapFeet, mapLamp, noticeBoard, standMap } from '../kit/props.js';
import { RoundHouse } from '../kit/roundhouse.js';
import { drawStar, milkyWay, shootingStar } from '../kit/sky.js';
import { block, cap, fieldstone, round } from '../kit/solid.js';
import { dice } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { sift, spruce } from '../kit/trees.js';
import notices from './semonkong-notices.js';

let far, town, sky, feet, pole, bulb, mail, board, pot, sign, signLamp, wallLamp, sleeper;
let houses = [],
  electric = [],
  things = [],
  lamps = [],
  flames = [];
const parts = {};
const WOOD = '#5a463a',
  ORANGE = '#c9632c',
  BULBS = ['#eac07a', '#ffe6b0', '#fff8e2'], // electric light, paler than a flame
  STONES = ['#6e5546', '#7d5a45', '#5c4a42', '#8a6248'];

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [2020, -260],
    [1560, -230],
    [1180, -250],
    [780, -330],
    [-100, -180]
  ],
  [
    [1180, -250],
    [1010, -40],
    [960, 260],
    [1040, 1150]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.6 + drifts(houses, x, z) * 0.4 + mounds(feet, x, z) * 0.7;

/* ---------- Far away ---------- */
// Smooth hills with one pointed top, and the town scattered over the plain below them. Its windows are on a sheet of their
// own, so that they can all go out
function plain() {
  const R = dice(53);
  far = new Sheet(2080, 440, { ss: 1.1 });
  town = new Sheet(2080, 440, { ss: 1.1 });
  ridge(far, 236, [[180, 214], [430, 196], [700, 224], [960, 236], [1240, 232], [1500, 186], [1760, 168], [2090, 206]], '#7f8cba', -0.1, R); // prettier-ignore
  ridge(far, 290, [[240, 272], [520, 262], [700, 236], [812, 170], [838, 160], [866, 172], [980, 240], [1200, 276], [1500, 262], [1800, 240], [2090, 256]], '#6b78a8', 0, R); // prettier-ignore
  const slope = ridge(far, 316, [[300, 322], [700, 332], [1100, 330], [1500, 318], [2090, 300]], '#8490bd', 0, R);
  const homes = Array.from({ length: 58 }, () => {
    const x = R(20, 2070);
    return [x, slope(x) + 6 + R() ** 1.4 * 62];
  }).sort((a, b) => a[1] - b[1]);
  homes.forEach(([x, foot], i) => {
    const near = 0.6 + ((foot - 310) / 80) * 0.6,
      z = -960 + i / 4;
    if (i % 5 === 2) {
      // a round one, thatched
      const r = 17 * near;
      far.fill(box(x - r, foot - 17 * near, r * 2, 17 * near), '#5f5668', z, 0, 0.05);
      far.fill(poly([x - r - 4, foot - 14 * near], [x, foot - 42 * near], [x + r + 4, foot - 14 * near]), '#c3cdea', z + 0.1, 0, 0.6); // prettier-ignore
      return;
    }
    const [w, h] = [R(34, 78) * near, R(20, 27) * near];
    far.fill(box(x - w / 2, foot - h, w, h), ['#6a6076', '#756674', '#5e5a72'][i % 3], z, 0, 0.05);
    far.fill(poly([x - w / 2 - 3, foot - h + 2], [x - w / 2 + 7, foot - h - 7 * near], [x + w / 2 + 9, foot - h - 7 * near], [x + w / 2 + 3, foot - h + 2]), '#c3cdea', z + 0.1, 0, 0.8); // prettier-ignore
    for (let u = x - w / 2 + 8; u < x + w / 2 - 8; u += 17) {
      const q = box(u, foot - h * 0.72, 6 * near, 7 * near, 0.5);
      far.wash(q, '#2c2c46');
      if (R() < 0.42) town.fill(q, '#2c2c46', z + 0.2, 0, 0, '#ffdf9c');
    }
  });
  haze(far, 330, 0.7);
  // a band of stars from low on the left to overhead, as it stands here on a July evening
  sky = milkyWay(1500, 1040, [[-60, 960], [260, 740], [600, 540], [900, 330], [1130, 90], [1240, -120]], 230, R); // prettier-ignore
}

/* ---------- The houses ---------- */
// A plain block of rough plaster under a flat tin roof, held down with stones
class Tin extends FlatHouse {
  constructor(o) {
    super({
      edge: '#7d8791',
      glass: BULBS,
      onRoof(s, at, z) {
        const R = dice(5 + (this.x | 0));
        for (let u = R(8, 30); u < this.w - 6; u += R(34, 60)) {
          const [x, y] = at(u, 5);
          s.fill(oval(x, y - this.snow * 0.8, R(6, 9), R(4, 6)), STONES[(R() * 4) | 0], z + 12, 0, 0.5);
        }
      },
      ...o
    });
  }
  chimney() {}
}
function rough(s, at, wide, high, z, R) {
  for (let i = 0; i < (wide * high) / 700; i++) {
    const [x, y] = at(R(10, wide - 10), R(8, high - 8));
    s.wash(oval(x, y, R(4, 12), R(2, 6), R(-0.4, 0.4)), i % 2 ? 'rgba(255,240,220,.10)' : 'rgba(20,16,40,.12)');
  }
  for (let v = 16; v < high; v += 16) s.ink(poly(at(0, v), at(wide, v)), 1, 'rgba(18,14,34,.16)');
}
function buildHouses() {
  const stone = new Tin({
      x: 132, z: -340, w: 330, side: 130, hh: 142,
      door: 216,
      col: { front: '#4e4038', side: '#4a3c38', frame: '#d8d4c8', trim: '#8c4a26', door: ORANGE },
      masonry: (s, at, w, h, z, R) => fieldstone(s, at, w, h, z, R, STONES),
      win: [[44, 58, 44, 44], [132, 58, 44, 44]],
      sideWin: [[0.36, 58, 0.26, 40]]
    }), // prettier-ignore
    // one long row of rooms, each with its own door and window
    rooms = ['#6d4a34', '#8c3f2e', '#4f6672', '#6d4a34'].map((door, i) => new Tin({ x: 548 + i * 86, z: -610 + i, w: 152, side: 96, hh: 128, door: 86, col: { front: ['#93887f', '#9a8d80', '#8a8280', '#948678'][i], side: '#6f6870', frame: '#e6e2d8', trim: '#5d5560', door }, masonry: rough, win: [[24, 54, 38, 40, ...(i % 2 ? [0] : [])]] })), // prettier-ignore
    big = new House({
      x: 1800, z: -400, flip: 1, long: 1, w: 330, side: 130, hh: 130, gable: 66, snow: 15,
      walls: plaster,
      door: 150,
      col: { front: '#a3968c', side: '#7a7078', frame: '#e6e2d8', trim: '#66707a', roof: '#5c6670', door: '#8c3f2e', foot: '#6a5f60', post: '#8c8078' },
      glass: BULBS,
      win: [[44, 52, 46, 44], [236, 52, 46, 44]]
    }), // prettier-ignore
    hut = new RoundHouse({ x: 1136, z: -400, w: 262, col: { frame: WOOD, trim: '#7a4a2c', door: ORANGE } }),
    hut2 = new RoundHouse({ x: 936, z: -540, w: 216, hh: 116, gable: 112, door: 62, glass: BULBS, win: [[136, 52, 30, 32]], col: { frame: '#d8d4c8', trim: WOOD, door: '#4f6672' } }); // prettier-ignore
  houses = [stone, ...rooms, big, hut, hut2];
  electric = houses.filter(h => h !== hut);
  // no window comes back by itself while the line is down, so somebody looks out instead
  for (const h of electric) h.darken = () => (bulb.out ? h.knock() : House.prototype.darken.call(h));
}

/* ---------- Things on the open ground ---------- */
function buildParts() {
  const R = dice(43);
  parts.hung = hungLantern();
  {
    // a paraffin lamp on a small shelf by the door, with a round of tin behind it to throw the light forward
    const s = (parts.shelf = new Sheet(76, 104, { ss: 2.6, snow: 1 }));
    s.fill(oval(37, 46, 19), '#8d9298', 0, 0, 0.2);
    s.ink(oval(37, 46, 19), 2, '#5b5f66');
    oilLamp(s, 36, 86);
    s.fill(box(10, 86, 56, 7, 1), WOOD, 6, 0, 0.5);
    s.fill(path('M18 93h8v9zM50 93h8l-8 9z'), WOOD, 5);
  }
  parts.pole = lampPole(R);
  {
    // a pot on three legs, over embers in a ring of stones
    const s = (parts.pot = new Sheet(170, 150, { ss: 2, snow: 1 }));
    const g = s.e.createRadialGradient(84, 130, 2, 84, 130, 40);
    g.addColorStop(0, '#fff0b8');
    g.addColorStop(0.4, '#ff8a34');
    g.addColorStop(1, '#4a150a');
    s.fill(oval(84, 131, 44, 11), '#6b2a18', 0, 0, 0.4, g);
    for (let i = 0; i < 12; i++) s.fill(path(`M${R(54, 104)} ${R(126, 136)}l${R(9, 18)} ${R(-3, 3)}l1 5l-18 1z`), '#2a1a18', 1, 0, 0.3, i % 2 ? '#c2401a' : '#3a0f08'); // prettier-ignore
    for (const [x, y] of [[36, 126], [52, 119], [116, 119], [132, 126]]) s.fill(oval(x, y, 11, 8), STONES[(R() * 4) | 0], 0, 0, 0.3); // prettier-ignore
    for (const [a, b] of [[54, 48], [114, 120]]) s.line(path(`M${a} 100L${b} 134`), 6, '#1f1d24', 3, 0, 0.1);
    s.line(path('M84 106V139'), 6, '#2a272e', 6, 0, 0.1);
    round(12, (a, b, side) => s.fill(path(`M${84 + a * 34} 62Q${84 + a * 52} 92 ${84 + a * 22} 114H${84 + b * 22}Q${84 + b * 52} 92 ${84 + b * 34} 62Z`), '#34313a', 4, side, 0.1)); // prettier-ignore
    s.line(path('M47 62H121'), 8, '#46424c', 7, 0, 0.5);
    s.fill(path('M50 58Q84 40 118 58Z'), '#3d3942', 6, 0, 0.6);
    s.fill(oval(84, 47, 6, 4), '#56515c', 7, 0, 0.5);
    s.ink(path('M46 66Q40 26 84 22T122 66'), 2.6, '#26242a');
    for (const [x, y] of [[26, 138], [50, 144], [84, 146], [118, 144], [142, 138]]) {
      s.fill(oval(x, y, 14, 10), STONES[(R() * 4) | 0], 9, R(-0.2, 0.2), 0.3);
      s.fill(path(`M${x - 12} ${y - 4}Q${x} ${y - 16} ${x + 12} ${y - 4}Q${x} ${y - 1} ${x - 12} ${y - 4}Z`), SNOW, 10, 0, 0.8);
    }
  }
  {
    // a tin mailbox on a post, with no mark on it
    const s = (parts.mail = new Sheet(92, 160, { ss: 2.4, snow: 1 }));
    s.fill(box(35, 92, 14, 66), WOOD, -1, 0, 0.1);
    block(s, 14, 42, 54, 52, 14, '#9aa4ae', 0);
    s.fill(box(20, 49, 42, 38, 2), '#aab4bd', 2, 0, 0.15);
    s.ink(box(20, 49, 42, 38, 2), 1.8, 'rgba(30,34,52,.6)');
    s.fill(box(28, 57, 26, 4, 1), '#22222e', 3);
    s.fill(oval(57, 72, 2.6), '#5b4632', 4, 0, 0.3);
    cap(s, 14, 42, 54, 14, 12, 4, R);
  }
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#58453a', back: '#8d7a62', snow: 9 });
  parts.legs = boardLegs('#4b3a31', R);
  parts.sign = mapBoard({ post: '#4b3a31', wood: '#76604e', snow: 13 });
  parts.fir = spruce(230, 400, 15, 0.5);
  Object.assign(parts, snowman());
}

/* ---------- The lights of the town ---------- */
// They all hang on one line, so the bulb on the pole takes every window with it
const cut = () => {
  putOut(bulb);
  for (const h of electric) h.dark = bulb.out;
  town.out = bulb.out;
};
const dark = () => 1 - bulb.lit;

/* ---------- The pony ---------- */
const BAY = { coat: '#6e4a35', shag: '#53372a', mane: '#241a18' };
// A small, sturdy one, seen from the side, with its tail at `x0` and its hooves at `Y`
//   step   how far along its walk it is, or nothing where it stands and rests a hind foot
//   low    how far its head hangs, from 0 to 1. Its eyes close with it
function pony(s, x0, Y, step, low = 0, { coat, shag, mane } = BAY) {
  const rest = step === undefined,
    p = rest ? 0 : step,
    y = Y - 66 - (rest ? 0 : Math.abs(Math.sin(p)) * 1.8),
    X = u => x0 + u,
    leg = (u, phase, near) => {
      const a = rest ? 0 : Math.sin(p + phase),
        lift = rest ? 0 : Math.max(0, Math.cos(p + phase)) * 8,
        tipped = rest && near && u < 40,
        foot = X(u) + a * 14 + (tipped ? 7 : 0);
      const knee = X(u) + a * 7 + (tipped ? -5 : 1);
      s.line(path(`M${X(u)} ${y + 8}L${knee} ${y + 38}`), 12, near ? coat : mane, near ? 5 : 0, 0, 0.2);
      s.line(path(`M${knee} ${y + 36}L${foot} ${Y - 6 - lift}`), 8, near ? shag : mane, near ? 5 : 0, 0, 0.2);
      s.line(path(`M${foot} ${Y - 5 - lift}l${tipped ? 1 : 4} ${tipped ? 4 : 2}`), 8.5, '#191417', near ? 6 : 0, 0, 0.2);
    };
  leg(24, 0, 0);
  leg(100, Math.PI, 0);
  s.fill(path(`M${X(9)} ${y - 15}Q${X(-6)} ${y - 4} ${X(-5)} ${y + 22}Q${X(-6)} ${y + 40} ${X(-1 + Math.sin(p) * 3)} ${y + 50}Q${X(9)} ${y + 36} ${X(13)} ${y - 2}Z`), mane, 1, -0.2, 0.2); // prettier-ignore
  s.fill(path(`M${X(4)} ${y - 13}Q${X(24)} ${y - 29} ${X(56)} ${y - 20}Q${X(86)} ${y - 27} ${X(110)} ${y - 13}Q${X(116)} ${y + 13} ${X(93)} ${y + 21}Q${X(56)} ${y + 32} ${X(20)} ${y + 20}Q${X(-2)} ${y + 6} ${X(4)} ${y - 13}Z`), coat, 3, 0, 0.35); // prettier-ignore
  leg(16, Math.PI, 1);
  leg(93, 0, 1);
  // neck and head turn together, from alert to dozing
  const a = low * 0.75 + (rest ? 0 : 0.16 + Math.sin(p * 2) * 0.035),
    [c, d] = [Math.cos(a), Math.sin(a)],
    [px, py] = [X(100), y - 6];
  s.through([c, d, -d, c, px, py], () => {
    s.fill(path('M-14 -8Q4 -40 24 -52L40 -38Q26 -14 11 14Q-6 18 -14 -8Z'), coat, 6, 0.2, 0.3);
    s.fill(path('M20 -55Q36 -61 47 -44L62 -25Q62 -14 50 -16Q34 -23 25 -37Z'), coat, 7, 0.3, 0.2);
    s.fill(path('M54 -34L62 -25Q62 -14 50 -16L44 -19Q53 -23 54 -34Z'), shag, 8, 0.3, 0.2);
    s.fill(poly([24, -53], [24, -69], [33, -56]), shag, 8, 0, 0.3);
    s.fill(path('M-13 -9Q0 -44 24 -61L32 -50Q12 -40 4 -6Q-5 2 -13 -9Z'), mane, 8, 0, 0.3);
    s.fill(path('M26 -60Q38 -56 38 -43Q31 -47 27 -51Z'), mane, 9, 0.1, 0.3);
    if (low > 0.5) s.ink(path('M39 -42q4 3 6 0'), 1.8, '#120d0c');
    else s.wash(oval(42, -43, 2.1), '#0c0908');
    s.wash(oval(58, -20, 1.4), '#1a1113');
    s.ink(path('M48 -47Q43 -34 40 -26M57 -31L46 -20M48 -46L30 -44'), 2.2, '#a8763c');
  });
  const at = (u, v) => [px + u * c - v * d, py + u * d + v * c];
  return at(50, -24); // where the reins are tied
}
// One that dozes in the snow. A tap wakes it, and it shakes off what has fallen on it
class Sleeper extends Actor {
  constructor(o) {
    super({ sheet: new Sheet(210, 160, { ss: 1.7, live: 1 }), hitW: 70, hitH: 100, tone: 0.8, sink: 3, snowy: 1, ...o });
    this.awake = handsUp();
    this.touch = this.onhit = () => {
      this.awake.raise();
      this.shaking = 1;
    };
  }
  tick(dt) {
    this.awake.tick(dt);
    this.shaking = Math.max(0, (this.shaking || 0) - dt);
    if (this.shaking > 0.2 && this.snowy > 0.05) for (let i = 0; i < 2; i++) puff(this.x + (Math.random() - 0.5) * 110 * this.k, 78 * this.k, this.z + 6, 2, 80, 7); // prettier-ignore
    this.snowy = this.shaking ? Math.max(0, this.snowy - dt * 2.4) : Math.min(1, this.snowy + dt / 60);
  }
  paint(t) {
    // drawn again only while something about it changes
    const now = [this.awake.up.toFixed(2), this.snowy.toFixed(2), this.shaking ? t : 0].join();
    if (now === this.was) return;
    this.was = now;
    const s = this.sheet,
      up = this.awake.up,
      jolt = this.shaking ? Math.sin(t * 42) * 3 * this.shaking : 0;
    s.clear();
    pony(s, 24 + jolt, 156, undefined, 1 - up + jolt * 0.03);
    if (this.snowy > 0.03) s.line(path(`M34 ${74 + jolt}Q52 ${62 + jolt} 80 ${69 + jolt}Q104 ${62 + jolt} 122 ${70 + jolt}`), 9 * this.snowy, SNOW, 7, 0, 0.8); // prettier-ignore
  }
}

/* ---------- Putting it together ---------- */
function build() {
  things = [];
  plain();
  buildHouses();
  buildParts();
  const O = standIn(things),
    hut = houses[6],
    firs = [[1858, -250, 1.05], [70, -520, 0.8], [1470, -640, 0.62]].map(([x, z, k]) => O(parts.fir, x, z, { k: k * scaleAt(z), sink: 14, sway: 0.001, bend: 0.02 })); // prettier-ignore
  pole = O(parts.pole, 0, -40, { px: 38 / 130, sink: 12, solid: 1, fog: 0, touch: cut });
  mail = O(parts.mail, 0, -39, { tone: 1.1, sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  const legs = O(parts.legs, 0, -60, { sink: 16, solid: 1, fog: 0 });
  board = O(parts.board, 0, -59, { sink: 0, solid: 1, fog: 0, shadow: false, legs, touch: () => api.onnotices && api.onnotices() }); // prettier-ignore
  sign = standMap(O, parts.sign, 1660);
  // the bulb is drawn on the pole. This is only its light, and the glow that goes out with it
  parts.glow = new Sheet(40, 40, { ss: 2 });
  parts.glow.fill(oval(20, 20, 8, 9), '#8f8a80', 0, 0, 0, '#ffe9b8');
  bulb = new Flame({ sheet: parts.glow, x: 0, z: 0, py: 0.5, high: -4, range: 430, color: [1.5, 1.02, 0.58], cast: 1, shadow: false }); // prettier-ignore
  bulb.touch = cut;
  bulb.onhit = () => bulb.out || cut(); // a snowball only ever puts it out
  wallLamp = new Flame({ sheet: parts.shelf, x: hut.wx(186), z: hut.z + 13, k: hut.k * 0.94, up: 34 * hut.k, high: 54, range: 400, color: [1.35, 0.66, 0.22], solid: 1, shadow: false }); // prettier-ignore
  pot = new Flame({ sheet: parts.pot, x: 0, z: 0, high: 22, range: 330, color: [1.35, 0.44, 0.12], solid: 1, sink: 10 }); // prettier-ignore
  flames = [bulb, wallLamp, pot];
  sleeper = new Sleeper({ x: 0, z: -190 });
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.15, 0.64, 0.25] }))];
  things.push(...flames, ...houses, sleeper);
  feet = [
    [pole, 0],
    [mail, 0],
    [pot, 0],
    ...mapFeet(sign),
    ...[-67, 67].map(d => [legs, d]),
    ...firs.map(f => [f, 0])
  ];
}

/* ---------- Visitors ---------- */
// Padded jackets and wool caps, in plain colors
const LOOKS = [
  { coat: '#3f5a4e', coatD: '#30463d', mitten: '#c8a878', scarf: '#c9a24a', hat: '#7a3f34', trouser: '#2a2a30', skin: '#7a4c33' }, // prettier-ignore
  { long: 1, coat: '#7a4a3c', coatD: '#5e382e', mitten: '#3a3430', scarf: '#d8cfba', hat: '#4a5a72', trouser: '#2c2624', skin: '#87563a' }, // prettier-ignore
  { coat: '#5a5f6e', coatD: '#454a57', mitten: '#a8763c', scarf: '#a8503a', hat: '#c9b48c', trouser: '#2f2a28', skin: '#6f4530' } // prettier-ignore
];
// A plain gray blanket around someone who stands at (x, y), pinned at the shoulder
function wrapped(s, x, y, long) {
  s.fill(path(`M${x - 13} ${y}Q${x} ${y - 9} ${x + 13} ${y}Q${x + 24} ${y + long * 0.5} ${x + 21} ${y + long}Q${x} ${y + long + 7} ${x - 22} ${y + long - 1}Q${x - 24} ${y + long * 0.5} ${x - 13} ${y}Z`), '#8a8c94', 9, 0, 0.15); // prettier-ignore
  for (const [u, v] of [[-8, -15], [0, -3], [7, 11]]) s.ink(path(`M${x + 5 + u * 0.3} ${y + 6}Q${x + u} ${y + long * 0.5} ${x + v} ${y + long + 2}`), 1.8, 'rgba(34,34,54,.34)'); // prettier-ignore
  s.fill(oval(x + 6, y + 3, 2.6), '#d8d4c8', 11, 0, 0.5);
}
// A torch in the hand, and the path it shows
function torchlight(x, y, s) {
  const beam = s.a.createLinearGradient(x + 14, 0, x + 96, 0);
  beam.addColorStop(0, 'rgba(255,246,214,.34)');
  beam.addColorStop(1, 'rgba(255,246,214,0)');
  s.wash(poly([x + 12, y - 29], [x + 96, y - 24], [x + 96, y + 24], [x + 12, y - 23]), beam);
  s.line(path(`M${x - 4} ${y - 28}L${x + 10} ${y - 26}`), 6, '#3a3c46', 10, 0, 0.3);
  s.fill(oval(x + 13, y - 26, 3.6, 5), '#fffbe8', 11, 0, 0, '#fff6d8');
}
// Two grown-ups on their way home from night school, with their books, a torch and a dog
function students() {
  const s = live('students', 430, 170),
    [first, second] = Math.random() < 0.5 ? [LOOKS[0], LOOKS[2]] : [LOOKS[2], LOOKS[0]],
    paint = t => {
      dog(s, 164, t * 0.9, '#8a6a48');
      s.through([1, 0, 0, 1, 170, 26], () => {
        person(s, t + 0.7, { ...second, oneArm: 1 });
        wrapped(s, 66, 58 - Math.abs(Math.cos((t + 0.7) * 7)) * 2.4, 56);
      });
      s.through([1, 0, 0, 1, 252, 26], () => {
        const y = -Math.abs(Math.cos(t * 7)) * 2.4;
        person(s, t, first, torchlight);
        // a book bag, on a strap across the back
        s.line(path(`M74 ${57 + y}Q60 ${72 + y} 50 ${88 + y}`), 3.4, '#3a2a22', 8, 0, 0.2);
        s.fill(path(`M36 ${84 + y}h24l2 22h-27z`), '#a8763c', 9, 0, 0.1);
        s.fill(path(`M35 ${83 + y}h26v10h-26z`), '#8a5c2e', 10, 0, 0.3);
      });
    };
  return crossing({ sheet: s, paint, z: -130, k: 0.92, speed: 44, hitW: 130, hitH: 130, tracks: [], steps: [[24, 4], [104, 4], [-46, 2.2]], lamp: [372, 62], glow: [0.9, 0.84, 0.66], reach: 280, tone: 0.55 }); // prettier-ignore
}
// Someone who rides home late, wrapped up. A tap, and they raise a hand
function rider() {
  const s = live('rider', 260, 230),
    hand = handsUp(),
    look = { ...LOOKS[1], coat: '#8a8c94', coatD: '#74767f' },
    paint = t => {
      const p = t * 5.4,
        bob = Math.abs(Math.sin(p)) * 1.8,
        bit = pony(s, 48, 226, p, 0, { coat: '#8f887f', shag: '#6e6862', mane: '#35323a' });
      s.fill(path(`M86 ${134 - bob}Q106 ${128 - bob} 126 ${135 - bob}L124 ${146 - bob}H88Z`), '#5a3420', 8, 0, 0.3);
      s.line(path(`M106 ${138 - bob}Q122 ${152 - bob} 116 ${184 - bob}`), 12, look.trouser, 9, 0.2, 0.1);
      s.fill(path(`M110 ${182 - bob}h12q9 4 9 9h-21z`), '#2b2422', 10, 0, 0.2);
      const reins = [mix(32, 24, hand.up), mix(10, -34, hand.up)];
      sitter(s, 104, 104 - bob, look, 0, reins);
      wrapped(s, 104, 98 - bob, 54);
      s.line(path(`M108 ${112 - bob}L${104 + reins[0]} ${104 - bob + reins[1]}`), 8, look.coatD, 12, 0.2, 0.2);
      s.fill(oval(104 + reins[0], 104 - bob + reins[1], 5), look.mitten, 13, 0, 0.2);
      s.ink(path(`M${bit}Q160 ${124 - bob} 134 ${116 - bob}L${mix(134, 116, hand.up)} ${mix(116, 124, hand.up) - bob}`), 2, '#5a3420'); // the other hand holds them while one is up
    },
    trip = crossing({ sheet: s, paint, z: -210, k: 0.84, speed: 58, hitW: 90, hitH: 180, tracks: [], steps: [[-40, 3.4], [40, 3.4]], tone: 0.7 }), // prettier-ignore
    [me] = trip.things();
  me.touch = me.onhit = hand.raise;
  return {
    ...trip,
    step(t, dt) {
      hand.tick(dt);
      return trip.step(t, dt);
    }
  };
}

/* ---------- The sticker, a thatched hut and a pony under the Milky Way ---------- */
// The outlines of its lettering, in Marcellus
const NAME =
  'M170.7 800.8h-1.1q-.4-1.2-1.3-2.7-.9-1.5-2.4-2.8-1.4-1.2-3.5-2.1-2-.9-4.8-.9-2.5 0-4.4 .8-2 .8-3.3 2.1-1.3 1.4-1.9 3.3-.7 1.9-.7 4.1 0 3.7 2.1 7 2 3.3 5.1 6.6 3.1 3.2 6.7 6.5 3.6 3.2 6.7 6.7 3.1 3.6 5.2 7.4 2 3.8 2 8.2 0 3.3-1.1 6.7-1.1 3.3-3.5 5.9-2.4 2.7-6.2 4.3-3.7 1.7-8.9 1.7-2.9 0-5.5-.6-2.6-.5-4.8-1.3-2.3-.8-4-1.7-1.8-.9-2.9-1.7l1.2-11.2h1.3q.5 2.4 1.8 4.6 1.3 2.1 3.1 3.8 1.9 1.6 4.3 2.6 2.3 1 5.2 1 2.6 0 4.6-.8 2.1-.8 3.6-2.2 1.4-1.4 2.2-3.3 .8-1.9 .8-4.2 0-3.2-1.2-5.9-1.1-2.7-3-5.2-1.9-2.4-4.3-4.7-2.5-2.3-5-4.6-2.5-2.3-5-4.7-2.4-2.5-4.3-5.2-1.9-2.8-3-6-1.2-3.2-1.2-7 0-4 1.5-7.2 1.6-3.2 4.2-5.5 2.5-2.3 5.8-3.5 3.2-1.2 6.7-1.2 2.5 0 4.6 .4 2.2 .4 3.9 .9 1.7 .6 2.9 1.1 1.3 .6 2.1 1zM195.6 789.2q6.4 0 12.7-.1 6.2 0 11.5-.1 5.2-.1 8.9-.2 3.7-.2 5-.4l-2.5 6.7q-1.6-.4-3.9-.8-1.9-.3-4.7-.6-2.7-.3-6.3-.3-1.3 0-3 .1-1.7 .1-3.2 .2-1.9 .1-3.7 .2v27.7q5.2 0 9.4-.3 4.2-.2 7.2-.5 3.4-.3 6.1-.7l-1.6 7.4q-3.5-.5-7.2-.9-3.1-.4-6.8-.6-3.7-.3-7.1-.3v31.8q5.9 0 11-.5 5-.5 8.8-1.1 4.3-.8 7.9-1.7l-1.4 8.2q-.7 0-1.9-.1-1.2 0-2.7-.1-1.5 0-3.1-.1-1.7 0-3.2 0-1.4 0-2.6-.1-1.1 0-1.6 0h-22v-.2q.3-1.1 .6-2.6 .3-1.6 .5-4 .2-2.3 .3-5.5 .1-3.2 .1-7.6v-33q0-4.3-.1-7.6-.1-3.2-.3-5.5-.2-2.4-.5-4-.3-1.6-.6-2.6v-.2zM251 861.8q.6-.8 1.3-2.4 .7-1.6 1.1-4.1 .6-3.5 1.2-8 .7-4.4 1.5-9.3 .7-4.8 1.4-9.9 .8-5.2 1.5-10.1 .6-5 1.3-9.5 .6-4.6 1.1-8.5 .5-3.8 .9-6.6 .3-2.8 .4-4.2h6.5l31.9 59.7 31.7-59.7h4.8l8.4 60.3q.3 2.9 .7 4.9 .4 2 .9 3.5 .4 1.4 .7 2.3 .4 1 .8 1.6v.2h-12.8v-.2q.2-.6 .5-1.8 .2-1.3 .2-3.1 0-.6-.1-1.3 0-.7-.1-1.5l-6.5-48.7-29.9 56.4-3.5-.4-30.2-56.5q-1.8 12.1-3.1 22.3-.5 4.3-1.1 8.7-.6 4.3-1 8.1-.4 3.7-.7 6.6-.2 2.9-.2 4.2 0 1.8 .1 3.1 .1 1.3 .2 2.2 .1 1.1 .3 1.9h-10.2zM401.7 788q8.5 0 15.7 2.7 7.2 2.8 12.4 7.8 5.2 5 8.2 12 2.9 7 2.9 15.5 0 4.8-1.1 9.5-1.1 4.7-3.3 8.8-2.1 4.2-5.3 7.7-3.1 3.6-7.2 6.1-4 2.6-8.9 4-4.9 1.5-10.5 1.5-8.5 0-15.7-2.7-7.1-2.8-12.4-7.7-5.2-5-8.2-12-2.9-7-2.9-15.5 0-4.8 1.1-9.5 1.1-4.7 3.3-8.9 2.2-4.2 5.3-7.7 3.1-3.6 7.1-6.2 4.1-2.5 9-4 4.9-1.4 10.5-1.4zM404.6 859q5.6 0 10.3-2 4.7-2.1 8.1-5.9 3.3-3.9 5.2-9.4 1.9-5.6 1.9-12.7 0-7.8-1.8-14.5-1.8-6.6-5.4-11.5-3.5-4.9-8.8-7.7-5.3-2.8-12.4-2.8-5.6 0-10.3 2-4.7 2-8 5.9-3.4 3.8-5.3 9.3-1.9 5.5-1.9 12.6 0 7.8 1.8 14.5 1.8 6.7 5.3 11.6 3.6 5 8.9 7.8 5.3 2.8 12.4 2.8zM463.2 789.2M515.5 844.8v-35.7q0-4.3-.1-7.6-.1-3.2-.3-5.5-.2-2.4-.5-4-.3-1.6-.6-2.6v-.2h9.1v.2q-.3 1-.6 2.6-.3 1.6-.5 4-.2 2.3-.3 5.5-.1 3.3-.1 7.6v53.9h-1.7l-52.3-55.6v34.7q0 4.4 .1 7.6 .1 3.2 .3 5.5 .2 2.4 .4 4 .3 1.5 .6 2.6v.2h-9.1v-.2q.3-1.1 .6-2.6 .3-1.6 .5-4 .2-2.3 .3-5.5 .1-3.2 .1-7.6v-33q0-4.3-.1-7.6-.1-3.2-.3-5.5-.2-2.4-.5-4-.3-1.6-.6-2.6v-.2zM545.2 861.8q.3-1.1 .6-2.6 .2-1.6 .4-4 .2-2.3 .3-5.5 .1-3.2 .1-7.6v-33q0-4.3-.1-7.6-.1-3.2-.3-5.5-.2-2.4-.4-4-.3-1.6-.6-2.6v-.2h12.2v.2q-.3 1-.6 2.6-.3 1.6-.5 4-.2 2.3-.3 5.5-.1 3.3-.1 7.6v11.3l29.6-24.2q5-4.1 5-7h14.3v.2q-3 .7-6.1 2.7-3.1 2-6.5 4.9l-26.2 21.9 31.5 34.7q2 2 3.4 3.3 1.4 1.4 2.5 2.3 1 .9 1.9 1.5 .9 .5 1.9 1.1v.2h-14.9q-.2-.5-.7-1.2-.5-.7-1.1-1.4-.6-.8-1.4-1.6-.7-.8-1.4-1.5l-31.8-35v20.8q0 4.4 .1 7.6 .1 3.2 .3 5.5 .2 2.4 .5 4 .3 1.5 .6 2.6v.2h-12.2zM653.6 788q8.4 0 15.6 2.7 7.2 2.8 12.4 7.8 5.3 5 8.2 12 3 7 3 15.5 0 4.8-1.1 9.5-1.2 4.7-3.3 8.8-2.2 4.2-5.3 7.7-3.2 3.6-7.2 6.1-4.1 2.6-8.9 4-4.9 1.5-10.5 1.5-8.5 0-15.7-2.7-7.2-2.8-12.4-7.7-5.3-5-8.2-12-2.9-7-2.9-15.5 0-4.8 1.1-9.5 1.1-4.7 3.3-8.9 2.1-4.2 5.2-7.7 3.2-3.6 7.2-6.2 4-2.5 8.9-4 4.9-1.4 10.6-1.4zM656.5 859q5.6 0 10.3-2 4.6-2.1 8-5.9 3.4-3.9 5.3-9.4 1.9-5.6 1.9-12.7 0-7.8-1.8-14.5-1.9-6.6-5.4-11.5-3.6-4.9-8.9-7.7-5.3-2.8-12.3-2.8-5.7 0-10.3 2-4.7 2-8.1 5.9-3.4 3.8-5.2 9.3-1.9 5.5-1.9 12.6 0 7.8 1.8 14.5 1.7 6.7 5.3 11.6 3.5 5 8.9 7.8 5.3 2.8 12.4 2.8zM715 789.2M767.3 844.8v-35.7q0-4.3-.1-7.6-.1-3.2-.3-5.5-.2-2.4-.4-4-.3-1.6-.6-2.6v-.2h9v.2q-.3 1-.5 2.6-.3 1.6-.5 4-.2 2.3-.3 5.5-.1 3.3-.1 7.6v53.9h-1.8l-52.3-55.6v34.7q0 4.4 .1 7.6 .1 3.2 .3 5.5 .2 2.4 .5 4 .2 1.5 .5 2.6v.2h-9v-.2q.3-1.1 .6-2.6 .3-1.6 .5-4 .2-2.3 .3-5.5 .1-3.2 .1-7.6v-33q0-4.3-.1-7.6-.1-3.2-.3-5.5-.2-2.4-.5-4-.3-1.6-.6-2.6v-.2zM861.1 853.5q0 .5-.1 1.1-.1 .6-.6 1.1-2.3 1.7-4.9 3.1-2.7 1.5-5.8 2.5-3.1 1.1-6.7 1.7-3.6 .6-7.7 .6-9.2 0-16.8-2.7-7.7-2.8-13.1-7.7-5.5-5-8.5-12-3-7-3-15.5 0-4.8 1.3-9.5 1.2-4.7 3.6-8.9 2.4-4.2 5.9-7.7 3.5-3.6 8-6.2 4.5-2.5 9.9-4 5.4-1.4 11.7-1.4 2.4 0 5 .2 2.5 .2 5 .6 2.5 .5 4.8 1.1 2.3 .6 4.4 1.4l3.4 9.4-.4 .2q-1.9-1.8-4.5-3.3-2.6-1.6-5.6-2.7-2.9-1.1-6.1-1.7-3.3-.7-6.6-.7-6.4 0-11.7 2-5.3 2-9.2 5.9-3.8 3.8-5.9 9.3-2.2 5.5-2.2 12.6 0 7.8 2.1 14.4 2 6.7 6 11.5 4 4.9 10 7.7 6.1 2.7 14.1 2.7 3.5 0 6.3-.5 2.8-.6 4.8-1.4 1.9-.8 2.9-1.8 1-1 1-1.8v-2q0-3.6-.1-6.2-.1-2.6-.3-4.5-.2-1.9-.5-3.2-.2-1.4-.6-2.6v-.2h12.2v.2q-.3 1.1-.6 2.5-.3 1.5-.5 3.5-.2 2-.3 4.6-.1 2.7-.1 6.2z';
const REST =
  'M382.1 912.4q2.2 0 4-.2 1.8-.2 3.2-.4 1.6-.3 2.9-.7l-.5 3q-.2 0-.7 0-.4 0-1 0-.5 0-1.1-.1-.6 0-1.2 0-.5 0-.9 0-.4 0-.6 0h-8v-.1q.1-.4 .2-.9 .1-.6 .1-1.5 .1-.8 .2-2 0-1.2 0-2.8v-12q0-1.6 0-2.8-.1-1.2-.2-2 0-.9-.1-1.5-.1-.5-.2-.9v-.1h4.4v.1q-.1 .4-.2 .9-.1 .6-.2 1.5 0 .8-.1 2 0 1.2 0 2.8zM409.6 887.4q2.4 0 4.6 0 2.3 0 4.3-.1 1.9 0 3.2-.1 1.4 0 1.9-.1l-1 2.5q-.6-.2-1.4-.3-.7-.1-1.7-.2-1-.1-2.3-.1-.5 0-1.1 0-.6 0-1.2 0-.7 .1-1.3 .1v10.1q1.9 0 3.4-.1 1.5-.1 2.6-.1 1.3-.2 2.2-.3l-.5 2.7q-1.3-.2-2.6-.3-1.2-.2-2.5-.3-1.4-.1-2.6-.1v11.7q2.1 0 4-.2 1.8-.2 3.2-.4 1.6-.3 2.9-.7l-.5 3q-.3 0-.7 0-.4 0-1 0-.5 0-1.1-.1-.6 0-1.2 0-.5 0-.9 0-.5 0-.6 0h-8.1v-.1q.1-.4 .3-.9 .1-.6 .1-1.5 .1-.8 .1-2 .1-1.2 .1-2.8v-12q0-1.6-.1-2.8 0-1.2-.1-2 0-.9-.1-1.5-.2-.5-.3-.9v-.1zM453.4 891.6h-.4q-.2-.4-.5-.9-.3-.6-.9-1.1-.5-.4-1.3-.7-.7-.4-1.7-.4-.9 0-1.6 .3-.7 .3-1.2 .8-.5 .5-.7 1.2-.3 .7-.3 1.5 0 1.3 .8 2.6 .7 1.2 1.9 2.4 1.1 1.2 2.4 2.3 1.3 1.2 2.5 2.5 1.1 1.3 1.8 2.7 .8 1.4 .8 3 0 1.2-.4 2.4-.4 1.2-1.3 2.2-.9 1-2.3 1.6-1.3 .6-3.2 .6-1.1 0-2-.2-1-.2-1.8-.5-.8-.3-1.4-.6-.7-.4-1.1-.6l.4-4.1h.5q.2 .8 .7 1.6 .4 .8 1.1 1.4 .7 .6 1.6 1 .8 .3 1.9 .3 .9 0 1.7-.2 .7-.3 1.3-.8 .5-.6 .8-1.3 .3-.7 .3-1.5 0-1.2-.5-2.2-.4-1-1.1-1.8-.7-.9-1.6-1.8-.8-.8-1.8-1.6-.9-.9-1.8-1.8-.9-.9-1.6-1.9-.7-1-1.1-2.2-.4-1.1-.4-2.5 0-1.5 .6-2.7 .5-1.1 1.5-2 .9-.8 2.1-1.2 1.2-.5 2.4-.5 1 0 1.7 .2 .8 .1 1.4 .3 .7 .2 1.1 .4 .5 .2 .8 .4zM485.7 886.9q3.1 0 5.7 1.1 2.6 1 4.6 2.8 1.9 1.8 2.9 4.4 1.1 2.5 1.1 5.6 0 1.8-.4 3.5-.4 1.7-1.2 3.2-.8 1.6-1.9 2.9-1.2 1.2-2.7 2.2-1.4 .9-3.2 1.4-1.8 .6-3.8 .6-3.1 0-5.8-1-2.6-1-4.5-2.8-1.9-1.8-3-4.4-1.1-2.5-1.1-5.7 0-1.7 .4-3.4 .4-1.7 1.2-3.3 .8-1.5 2-2.8 1.1-1.3 2.6-2.2 1.5-1 3.2-1.5 1.8-.6 3.9-.6zM486.8 912.9q2 0 3.7-.7 1.7-.8 3-2.2 1.2-1.4 1.9-3.4 .7-2.1 .7-4.6 0-2.9-.7-5.3-.7-2.5-1.9-4.3-1.3-1.8-3.3-2.8-1.9-1-4.5-1-2.1 0-3.8 .8-1.7 .7-2.9 2.1-1.2 1.4-1.9 3.4-.7 2-.7 4.6 0 2.8 .6 5.3 .7 2.4 2 4.2 1.3 1.8 3.2 2.9 2 1 4.6 1zM525.2 889q-2.2 0-4 .2-1.7 .2-3 .4-1.5 .3-2.7 .6l.6-3q.2 .1 .6 .1 .5 0 1 0 .6 0 1.2 0 .6 .1 1.1 .1 .6 0 1 0 .4 0 .6 0h10.6q.2 0 .6 0 .4 0 .9 0 .6 0 1.2-.1 .6 0 1.1 0 .6 0 1 0 .5 0 .7-.1l.5 3q-1.2-.3-2.6-.6-1.3-.2-3.1-.4-1.7-.2-3.9-.2v17.7q0 1.6 0 2.8 .1 1.2 .1 2 .1 .9 .2 1.5 .1 .5 .2 .9v.1h-4.4v-.1q.1-.4 .2-.9 .1-.6 .1-1.5 .1-.8 .2-2 0-1.2 0-2.8zM573.3 901.3q-.8 0-1.9-.1-1.1 0-2.4 0-1.3 0-2.7 0-1.4 0-2.8 0-1.3 0-2.6 0-1.2 0-2.1 0v5.5q0 1.6 0 2.8 .1 1.2 .2 2 0 .9 .1 1.5 .1 .5 .2 .9v.1h-4.4v-.1q.1-.4 .2-.9 .1-.6 .2-1.5 0-.8 .1-2 0-1.2 0-2.8v-12q0-1.6 0-2.8-.1-1.2-.1-2-.1-.9-.2-1.5-.1-.5-.2-.9v-.1h4.4v.1q-.1 .4-.2 .9-.1 .6-.1 1.5-.1 .8-.2 2 0 1.2 0 2.8v4.7q1 .1 2.2 .1 1.2 0 2.6 0 1.3 0 2.7-.1 1.4 0 2.6 0 1.3 0 2.5-.1 1.1 0 1.9-.1v-4.5q0-1.6-.1-2.8 0-1.2-.1-2 0-.9-.1-1.5-.1-.5-.2-.9v-.1h4.4v.1q-.1 .4-.2 .9-.1 .6-.2 1.5-.1 .8-.1 2 0 1.2 0 2.8v12q0 1.6 0 2.8 0 1.2 .1 2 .1 .9 .2 1.5 .1 .5 .2 .9v.1h-4.4v-.1q.1-.4 .2-.9 .1-.6 .1-1.5 .1-.8 .1-2 .1-1.2 .1-2.8zM608.6 886.9q3.1 0 5.8 1.1 2.6 1 4.5 2.8 1.9 1.8 3 4.4 1.1 2.5 1.1 5.6 0 1.8-.4 3.5-.4 1.7-1.2 3.2-.8 1.6-2 2.9-1.1 1.2-2.6 2.2-1.5 .9-3.3 1.4-1.7 .6-3.8 .6-3.1 0-5.7-1-2.6-1-4.6-2.8-1.9-1.8-2.9-4.4-1.1-2.5-1.1-5.7 0-1.7 .4-3.4 .4-1.7 1.2-3.3 .8-1.5 1.9-2.8 1.2-1.3 2.6-2.2 1.5-1 3.3-1.5 1.8-.6 3.8-.6zM609.7 912.9q2.1 0 3.8-.7 1.7-.8 2.9-2.2 1.2-1.4 1.9-3.4 .7-2.1 .7-4.6 0-2.9-.6-5.3-.7-2.5-2-4.3-1.3-1.8-3.2-2.8-2-1-4.6-1-2 0-3.7 .8-1.7 .7-3 2.1-1.2 1.4-1.9 3.4-.7 2-.7 4.6 0 2.8 .7 5.3 .6 2.4 1.9 4.2 1.3 1.8 3.3 2.9 1.9 1 4.5 1z';
const sticker = () => {
  const N = '#141c49',
    S = '#fbfcfd',
    C = '#f8ecd2',
    O = '#c9632c',
    W = '#ffd884',
    R = dice(21),
    pts = [[90, 590], [300, 430], [520, 320], [760, 150], [930, 40]], // prettier-ignore
    // the Milky Way again, in dots
    dots = Array.from({ length: 170 }, (_, i) => {
      const f = R(0, 3.99),
        [[ax, ay], [bx, by]] = [pts[f | 0], pts[(f | 0) + 1]],
        off = (R(-1, 1) + R(-1, 1)) * 62;
      return `<circle cx="${(mix(ax, bx, f % 1) + off * 0.6).toFixed()}" cy="${(mix(ay, by, f % 1) + off).toFixed()}" r="${(1.6 + R() ** 4 * 5).toFixed(1)}"${i % 6 ? '' : ` fill="${W}"`}/>`;
    }).join(''), // prettier-ignore
    round = '<circle cx="500" cy="446" r="404"/>',
    ribbon = 'M50 742H950L918 842L950 942H50L82 842Z',
    home = (x, y, w) => `<path d="M${x} ${y}h${w}v42h-${w}Z" fill="#5a4a52"/><path d="M${x - 8} ${y + 4}l16 -14h${w + 6}l-4 14Z" fill="${S}"/><path d="M${x + 14} ${y + 14}h13v15h-13ZM${x + w - 28} ${y + 14}h13v15h-13Z" fill="${W}"/>`; // prettier-ignore
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<clipPath id="a">${round}</clipPath><g fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round">${round}<path d="${ribbon}"/></g>
<g clip-path="url(#a)"><path d="M90 30H910V860H90Z" fill="${N}"/>
<path d="M60 640Q200 440 330 410T560 270T760 100L880 20" fill="none" stroke="#3c4b95" stroke-width="130" stroke-linecap="round" opacity=".6"/><path d="M60 620Q200 450 330 410T560 280T760 110L880 20" fill="none" stroke="#7d8dd0" stroke-width="58" opacity=".5"/><path d="M200 500Q280 440 350 404T560 290" fill="none" stroke="${N}" stroke-width="17" stroke-linecap="round" opacity=".7"/>
<g fill="${C}">${dots}</g>
<path d="M60 600Q190 560 300 566Q352 470 384 466Q418 468 470 566Q700 520 940 560V800H60Z" fill="#46528f"/><path d="M60 624Q300 594 520 606T940 596V860H60Z" fill="#dbe4f5"/>
${home(140, 588, 96)}${home(256, 584, 116)}${home(792, 590, 100)}
<path d="M60 660Q320 628 520 646T940 640V860H60Z" fill="${S}"/>
<path d="M452 552V668Q560 702 668 668V552Z" fill="#7a5a48"/><path d="M462 580h34v18h-34ZM612 574h44v20h-44ZM470 624h30v20h-30ZM622 622h38v18h-38ZM590 648h32v16h-32Z" fill="#5f4437"/><path d="M526 580H588V684Q556 688 526 684Z" fill="${O}"/>
<path d="M560 350Q572 350 580 366L706 554Q560 604 414 554L540 366Q548 350 560 350Z" fill="${S}"/><path d="M572 354L706 554Q650 574 596 580Z" fill="#c6d2ea"/><path d="M414 554Q560 604 706 554L700 570Q560 620 420 570Z" fill="#a08a62"/>
<circle cx="622" cy="612" r="30" fill="${W}" opacity=".35"/><path d="M616 628h12l3 -14q-2 -12 -6 -18h-6q-4 6 -6 18Z" fill="${W}"/>
<g transform="translate(66 64) scale(.86)"><path d="M752 740L754 680Q738 676 742 650Q748 632 780 636Q826 640 846 626L872 592L876 578L884 590L908 616Q908 628 896 626L880 620Q874 654 858 670L862 740H848L840 684Q806 692 776 684L768 740Z" fill="#5f3f2e"/><path d="M748 646Q730 664 736 706Q746 694 750 668ZM846 628Q848 604 874 586L880 596Q862 612 862 640Z" fill="#241a18"/><path d="M750 642Q780 626 842 636Q800 648 750 642Z" fill="${S}"/></g>
<path d="M60 740Q300 716 520 730T940 726V860H60Z" fill="#e8eefa"/></g>
<path d="${ribbon}" fill="${O}"/><path d="M82 760H918L892 842L918 924H82L108 842Z" fill="none" stroke="${W}" stroke-width="5"/>
<path d="${NAME}" fill="${C}"/><path d="${REST}" fill="${C}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'semonkong',
  name: 'Semonkong, Lesotho',
  picture:
    'A snowy highland town at night, with round thatched huts, a pony asleep on its feet, and the Milky Way above the hills.',
  about: {
    text: 'Semonkong is a small town about 2,200 meters up in the highlands of Lesotho, in southern Africa. It is July, the middle of winter there. The buildings are of kinds that stand in the town, set closer together. Snow falls a few times each winter, but seldom this deep. To see more of it, start here:', // prettier-ignore
    links: [['The town from the hill to the south', 'https://commons.wikimedia.org/wiki/File:Semonkong_Panorama_of_the_village_taken_from_the_south.jpg']] // prettier-ignore
  },
  sticker,
  stickerSays:
    'A round sticker of a thatched stone hut with an orange door and a pony in the snow, under the Milky Way. It says Semonkong, Lesotho.', // prettier-ignore
  notices,
  board: { frame: '#4b3a31', wood: '#8d7a62', pin: ORANGE },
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
    at(pole, n ? 0.1 : 0.3, n ? 20 : -30, n ? 0.8 : 0.92);
    Object.assign(bulb, { x: pole.x + 50 * pole.k, z: pole.z + 1, k: pole.k, up: 256 * pole.k });
    at(mail, n ? 0.38 : 0.45, n ? 130 : 10, n ? 0.8 : 0.9);
    at(pot, n ? 0.2 : 0.57, n ? 330 : 30, n ? 0.78 : 0.86);
    at(sleeper, n ? 0.4 : 0.735, n ? -190 : -170, n ? 0.92 : 1);
    at(board.legs, n ? 0.57 : 0.155, n ? 90 : 0, n ? 0.84 : 0.95);
    Object.assign(board, { x: board.legs.x, z: board.legs.z + 1, k: board.legs.k, up: 62 * board.legs.k });
    at(sign, n ? 0.87 : 0.9, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    // unless the view is tall, it shows only a low strip of the sky, so there the band leans over to stay in it
    const v = world.view,
      tall = v.y < -200;
    draw(sky, v.x + v.w * (tall ? 0.32 : 0.5), tall ? -80 : 215, { py: 0.5, k: 1.15, rot: tall ? 0 : 0.42, sz: -999, fog: 0, em: 0.9 + 2 * dark(), al: 0.4 + 0.6 * dark() }); // prettier-ignore
    drawStar();
    draw(far, 960, 130, { py: 0, sz: -990, fog: 0.3, em: 1.1 });
    draw(town, 960, 130, { py: 0, sz: -989, fog: 0.1, em: town.em });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
    for (const f of flames) f.lights(add, f === bulb ? () => 1 : fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    for (const f of flames) f.tick(dt);
    pole.em = 2.4 * bulb.lit; // the glass of the bulb is part of the pole
    relight(dt, [[town, 1.7]]);
    sleeper.tick(dt);
    // with the town dark, the sky itself lights the snow a little
    const d = dark() * 0.4;
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.026 + 0.01 * d, 0.032 + 0.014 * d, 0.066 + 0.03 * d];
    m.moon = [0.036, 0.046, 0.086];
    m.fog = [0.022, 0.029, 0.058];
    m.s0 = [0.003, 0.006, 0.022];
    m.s1 = [0.028, 0.036, 0.082];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from) },
    students: { odds: 4, start: students },
    rider: { odds: 2.6, start: rider },
    out: { odds: 1.8, start: () => (bulb.out ? null : (cut(), { step: t => t < 20 })) },
    shed: { odds: 1.6, start: () => slideOff(houses) },
    tree: { odds: 1.2, start: () => sift(things) },
    star: { odds: 1.6, start: shootingStar }
  }
};
