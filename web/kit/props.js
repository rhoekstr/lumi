// Things to use: the board that opens the map, the notice board, and a box of candles.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { api } from '../engine/engine.js';
import { SNOW, groundY } from '../engine/stage.js';
import { Lamp } from '../engine/things.js';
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

// A plank board of notices, to nail to a post by its right edge. Each slip is
// [x, y, wide, high, how far it is turned, color, lines of writing]
export function noticeBoard({ wood, back, snow = 11 }, slips) {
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
