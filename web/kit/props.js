// Things to use: the board that opens the map, the notice board, a mailbox to knock on, and a box of candles.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { did } from '../engine/did.js';
import { api } from '../engine/engine.js';
import { later } from '../engine/later.js';
import { dent, puff } from '../engine/snowfield.js';
import { SNOW, groundY, scaleAt } from '../engine/stage.js';
import { Lamp } from '../engine/things.js';
import { Flame } from './flame.js';
import { roof, roofShade, roofShape } from './roof.js';
import { dice, lip } from './snow.js';
import { block, cap } from './solid.js';

// The map board: a little roofed shelter. It is flipped to show its left side, so the map is drawn mirrored.
export function mapBoard({ post, wood, snow, sag = 0.5 }) {
  const more = Math.max(0, snow - 17) * 1.2, // headroom for thick snow
    s = new Sheet(326, 290 + more, { ss: 1.8, snow: 1 }),
    roll = dice(47);
  s.through([1, 0, 0, 1, 0, more], () => {
    for (const x of [72, 204]) block(s, x, 84, 17, 202, 17, post);
    block(s, 60, 84, 174, 122, 20, wood, 6);
    s.fill(box(70, 94, 154, 102, 2), '#4b382b', 4, 0, 0.05); // the map sits in a shallow frame
    s.through([-1, 0, 0, 1, 268, 21], () => {
      s.fill(path('M50 78L190 74L194 170L122 173L48 171Z'), '#e6d2a4', 7, 0, 0.05);
      s.ink(path('M56 84L184 80L188 164L54 166Z'), 1, '#8a6436');
      const ink = '#7a5a34';
      for (const d of [
        'M66 98q12 -8 22 -2q8 6 2 14q-8 4 -8 12q-8 -4 -8 -12q-10 -4 -8 -12z',
        'M84 126q10 -2 12 6q-2 14 -9 22q-6 -8 -5 -16z',
        'M112 94q10 -7 16 0l-4 10q-10 2 -12 -10z',
        'M112 112q14 -4 20 4q0 14 -10 26q-6 -10 -6 -16q-8 -4 -4 -14z',
        'M132 92q26 -9 44 2q4 12 -8 16q-2 8 -8 12q-6 -8 -12 -8q-12 -2 -16 -22z',
        'M160 136q12 -5 16 4q-6 8 -14 5z'
      ])
        s.wash(path(d), 'rgba(122,90,52,.62)');
      s.ink(oval(74, 152, 8), 1, ink);
      s.ink(path('M74 141V163M63 152H85'), 1, ink);
      s.wash(oval(140, 95, 3.6), '#b0342a');
      s.ink(path('M140 95Q118 118 98 104'), 1.2, 'rgba(176,52,42,.8)');
      for (const p of [
        [54, 81],
        [186, 78],
        [190, 167],
        [52, 168]
      ])
        s.fill(oval(...p, 2.4), '#c9b27c', 9);
    });
    const shape = roofShape((u, v) => [52 + u, 284 - v], { width: 180, side: 46, wall: 206, gable: 48, overhang: 15 });
    s.fill(poly([52, 82], [142, 32], [232, 82], [232, 92], [52, 92]), '#5d4636', 10, 0, 0.05);
    for (const y of [50, 64, 78])
      s.ink(path(`M${142 - (y - 32) * 1.8} ${y}H${142 + (y - 32) * 1.8}`), 1.4, 'rgba(20,10,5,.5)');
    roofShade(s, shape);
    roof(s, shape, { z: 14, snow, sag, trim: '#54402f' }, roll);
    cap(s, 60, 207, 170, 10, 5, 8, roll);
    s.line(path('M246 113H262Q268 113 268 123'), 3.4, '#3b3a3d', 0); // the lantern's arm
  });
  return s;
}

// Stands the map board in a place. `O` is the place's own way to stand things (see standIn)
export const standMap = (O, sheet, x, o) =>
  O(sheet, x, 80, {
    sink: 30,
    solid: 1,
    fog: 0,
    flip: 1,
    px: 150 / 326, // the middle of the board. The sheet runs on to the right for the eave
    touch: () => api.onmap && api.onmap(),
    ...o
  });
// Where its two feet are, for the mounds
export const mapFeet = sign => [
  [sign, -61],
  [sign, 63]
];
// The lantern on its arm. It hangs a little in front of the board, to light the map
export const mapLamp = (sign, o) =>
  new Lamp({
    cast: 0,
    len: 50,
    grab: 34,
    range: 210,
    ...o,
    at() {
      return [sign.x - 118 * sign.k, 169 * sign.k - 32 + groundY(this.z) - groundY(sign.z)];
    }
  });

// A bulb under an enamel shade, on a short cord. It hangs from the top of its sheet
export function shade(color) {
  const s = new Sheet(70, 78, { ss: 2.2 });
  s.line(path('M35 0V26'), 2, '#2c2a2e', 0);
  s.fill(oval(35, 50, 9, 11), '#8a5a20', 2, 0, 0, '#fff0c4');
  s.fill(path('M10 48Q12 28 28 25H42Q58 28 60 48Z'), color, 4, 0, 0.4);
  s.line(path('M10 48H60'), 3, '#d7d2c2', 5, 0, 0.2, '#ffb45a');
  s.fill(path('M17 32Q35 12 53 32Q35 26 17 32Z'), SNOW, 6, 0, 0.8);
  return s;
}

// An open box of candles to take from
export function candleBox() {
  const s = new Sheet(130, 92, { ss: 1.8, snow: 1 });
  block(s, 14, 50, 84, 42, 32, '#7d5f47', 0, 2.6);
  s.fill(poly([21, 48.5], [39, 38.5], [114, 38.5], [96, 48.5]), '#2a1c16', -8); // open at the top
  for (const row of [0, 1])
    for (let i = 0; i < 4; i++) {
      const x = (row ? 27 : 42) + i * 17,
        y = 8 + ((i * 3 + row) % 4) * 3 + row * 7,
        foot = row ? 48 : 43;
      s.fill(box(x, y, 8.4, foot - y, 2), '#f1e6cd', row * 6 - 14, 0, 0.1);
      s.wash(box(x + 5.4, y, 3, foot - y, 1), 'rgba(60,40,30,.22)');
      s.ink(path(`M${x + 4.2} ${y}v-5`), 1.4, '#4a3a2c');
    }
  s.ink(path('M14 64H98M14 78H98'), 1.6, 'rgba(20,10,5,.55)');
  s.ink(path('M98 64L122 49.5M98 78L122 62'), 1.6, 'rgba(20,10,5,.55)');
  for (const x of [14, 90]) s.fill(box(x, 50, 8, 42), '#664b38', 2);
  // a little snow on the rim
  s.line(path('M16 48L38 36.5M112 36.5H122'), 3, SNOW, -14, -0.2, 0.8);
  const rim = (from, to, z, side) => ({ line: [from, to], z, side, sag: 0.2 });
  lip(s, [rim([98, 50], [122, 37], -4, 0.5), rim([12, 51], [98, 51], 4, 0)], 4.5, dice(61));
  s.ink(path('M56 59c5 6 5 10 0 12c-5 -2 -5 -6 0 -12z'), 1.8, '#e6c48a');
  return s;
}

// The slips on a notice board, unless a place brings its own
// prettier-ignore
const FEW = [
  [28, 38, 32, 26, -0.04, '#f2e7cf', 3], [66, 37, 28, 34, 0.03, '#e6d2a4', 5], [101, 38, 34, 24, -0.03, '#f4ecda', 3],
  [27, 71, 30, 32, 0.04, '#eadcc0', 4], [63, 77, 36, 24, -0.05, '#f0dfb4', 3], [105, 69, 28, 34, 0.04, '#f2e7cf', 5]
];
// A plank board of notices, to nail to a post by its right edge. Each slip is
// [x, y, wide, high, how far it is turned, color, lines of writing]
export function noticeBoard({ wood, back, snow = 11 }, slips = FEW) {
  const s = new Sheet(176, 130, { ss: 2.4, snow: 1, side: 10 }),
    roll = dice(29);
  block(s, 14, 26, 136, 92, 9, wood);
  s.fill(box(21, 33, 122, 78, 1), back, -1, 0, 0.05);
  for (const y of [52, 72, 92]) s.ink(path(`M21 ${y}H143`), 1.3, 'rgba(20,10,5,.6)');
  for (const [x, y, w, h, turn, color, lines] of slips)
    s.through([Math.cos(turn), Math.sin(turn), -Math.sin(turn), Math.cos(turn), x, y], () => {
      s.wash(box(1.5, 2.5, w, h), 'rgba(12,6,2,.5)');
      s.fill(box(0, 0, w, h), color, 1, 0, 0.08);
      for (let i = 0; i < lines; i++)
        s.ink(path(`M4 ${9 + i * 6}H${w - 4 - roll(0, 7)}`), i ? 1.1 : 2, 'rgba(60,40,25,.75)');
      s.fill(oval(w / 2, 2.6, 1.9), '#b5382a', 2);
    });
  cap(s, 14, 26, 136, 9, snow, 3, roll);
  return s;
}
// Two posts for it to hang between
export function boardLegs(color, roll) {
  const s = new Sheet(190, 190, { ss: 1.7, snow: 1 });
  for (const x of [16, 150]) block(s, x, 12, 12, 176, 10, color);
  for (const x of [16, 150]) cap(s, x, 12, 12, 10, 8, 2, roll);
  return s;
}
// Stands the board and its legs in a place. The place says where `board.legs` go, and then `board.hang()` puts the board on
// them, `up` from their foot and `right` to the side
export const standBoard = (O, { board, legs }, up = 62, right = 0) =>
  O(board, 0, -59, {
    sink: 0,
    solid: 1,
    fog: 0,
    shadow: false,
    legs: O(legs, 0, -60, { sink: 16, solid: 1, fog: 0 }),
    hang() {
      const { x, z, k } = this.legs;
      Object.assign(this, { x: x + right * k, z: z + 1, k, up: up * k });
    },
    touch: () => api.onnotices && api.onnotices()
  });

// What a mailbox does, where the notice board has a slip about it: a knock rattles it, and the slip goes to the top
export const mailbox = {
  bend: 0.012,
  touch() {
    did('mailbox');
    this.shake();
  },
  // All its snow slides off at once, since so small a cap would break into crumbs
  shake() {
    const up = this.sheet.h * this.k * 0.85,
      fell = this.carve(this.x, this.y - up, this.sheet.w * this.k * 3) > 40;
    this.bv = (Math.random() < 0.5 ? -9 : 9) * this.bend;
    puff(this.x, groundY(this.z) - this.y + up, this.z + 14, fell ? 26 : 6, 50, 8);
    if (fell) later(0.5, () => dent(this.x, this.z + 26, 26 * scaleAt(this.z), -6));
  }
};

// A wooden pole with a bulb under a tin shade, at (88, 69) on its sheet. `R` is a dice
export function lampPole(R) {
  const s = new Sheet(130, 330, { ss: 1.8, snow: 1 });
  s.fill(poly([30, 326], [33, 10], [42, 10], [46, 326]), '#5b4738', 0, 0.1, 0.1);
  s.wash(poly([38, 326], [38, 10], [42, 10], [46, 326]), 'rgba(16,12,34,.35)');
  for (let i = 0; i < 12; i++) s.ink(path(`M${35 + R(0, 7)} ${R(20, 200)}v${R(30, 90)}`), 1, 'rgba(20,12,16,.4)');
  s.line(path('M38 52Q66 36 88 50'), 4, '#2c2a2e', 3, 0, 0.3);
  s.fill(path('M66 66Q70 50 88 49Q106 50 110 66Z'), '#54606a', 6, 0, 0.4);
  s.fill(oval(88, 69, 8, 9), '#8f8a80', 5, 0, 0, '#ffe2a0');
  s.fill(path('M68 60Q70 44 88 43T108 60Q88 50 68 60Z'), SNOW, 8, 0, 0.8);
  s.fill(path('M31 12Q30 2 38 2T45 12Z'), SNOW, 4, 0, 0.8);
  s.fill(box(20, 24, 36, 5, 1), '#4a3a2e', 4, 0, 0.3);
  for (const x of [24, 52]) s.fill(box(x - 3, 16, 6, 9, 2), '#d8d2c4', 5, 0, 0.3);
  s.line(path('M20 23H56'), 4, SNOW, 6, 0, 0.8);
  return s;
}
// Makes a light of it. It throws no shadow, since its bulb hangs right against its own shade
export function poleLight(sheet, o) {
  const light = new Flame({ sheet, x: 0, z: 0, px: 38 / 130, sink: 12, solid: 1, shadow: false, high: 252, right: 50, range: 430, cast: 1, ...o }); // prettier-ignore
  light.spots = [{ box: [80, 60, 16, 18], act: () => light.touch() }]; // a fingertip may land a little beside the light
  return light;
}

// Split wood in rows under the snow, `long` logs wide and `rows` high
export function woodpile(long, rows, R) {
  const s = new Sheet(long * 16 + 26, rows * 15 + 40, { ss: 2, snow: 1 }),
    foot = rows * 15 + 28;
  s.fill(box(12, foot - rows * 15 + 12, long * 16 - 8, rows * 15 - 8), '#1d1412', 0, 0, 0); // the dark between the logs
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < long - (j % 2); i++) {
      const [x, y] = [16 + i * 16 + (j % 2) * 8, foot - j * 15];
      s.fill(j + (i % 3) ? path(`M${x - 8} ${y + 6}Q${x - 6} ${y - 9} ${x + 7} ${y - 6}L${x + 8} ${y + 6}Z`) : oval(x, y, 8, 7), ['#b08a62', '#9c7854', '#c09a6e'][(R() * 3) | 0], 2, 0, 0.1); // prettier-ignore
      s.ink(path(`M${x - 4} ${y + 3}q4 -7 9 -5`), 1, 'rgba(60,34,20,.5)');
    }
  cap(s, 6, 30, long * 16 + 2, 14, 15, 8, R);
  return s;
}
