// Snow that settles on built things: a rolled lip along an edge, and a bank against a wall.
import { box, oval } from '../engine/sheet.js';
import { SNOW } from '../engine/stage.js';

// A row of random numbers that comes out the same every time
export const dice =
  seed =>
  (a = 1, b) => {
    // dice() is 0 to 1, dice(a) is 0 to a, dice(a, b) is a to b
    seed = (seed * 16807) % 2147483647;
    const v = seed / 2147483647;
    return b === undefined ? v * a : a + v * (b - a);
  };
// Points along a line of corners, evenly spaced
function walk(corners, gap) {
  const steps = [];
  for (let i = 1; i < corners.length; i++) {
    const [ax, ay] = corners[i - 1],
      [bx, by] = corners[i],
      n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / gap));
    for (let j = i > 1 ? 1 : 0; j <= n; j++) steps.push([ax + ((bx - ax) * j) / n, ay + ((by - ay) * j) / n]);
  }
  return steps;
}
function curve(steps) {
  const line = new Path2D();
  line.moveTo(...steps[0]);
  for (let i = 1; i < steps.length - 1; i++)
    line.quadraticCurveTo(...steps[i], (steps[i][0] + steps[i + 1][0]) / 2, (steps[i][1] + steps[i + 1][1]) / 2);
  line.lineTo(...steps[steps.length - 1]);
  return line;
}

// The rounded edge of a snow blanket. Each edge is { line: corners, z, side: how far it faces right, sag, gap: how long its waves are }.
// `to` and `from` cut it off straight at a ridge, where two of them meet.
// It rolls from its underside up to a top that faces the way the blanket does, so the two meet without a seam.
export function lip(sheet, edges, thick, roll) {
  const rows = edges.map(e => ({ ...e, steps: walk(e.line, e.gap ?? 24).map(p => [...p, roll(0, 1)]) })),
    LAYERS = 8;
  for (let i = 0; i < LAYERS; i++) {
    const q = i / (LAYERS - 1), // 0 under the lip, 1 on top of it
      low = -0.12 + 0.8 * q * q;
    for (const { steps, z, side, sag, from = -999, to = 9999 } of rows)
      sheet.within(box(from, 0, to - from, sheet.h), () =>
        sheet.line(
          curve(
            steps.map(([x, y, drop], n) => {
              const end = n === 0 || n === steps.length - 1;
              return [x, y - (thick * (1 + low)) / 2 + (end ? 0 : drop * sag * thick * (1 - q))];
            })
          ),
          thick * (1 - low),
          SNOW,
          z,
          side * (0.3 + 0.7 * q),
          -0.3 + 1.04 * q
        )
      );
  }
}

// The two sloping edges at the front of a gable, for `lip`
export const gable = (left, top, right, z) => [
  { line: [left, top], to: top[0], z, side: -0.5, sag: 0.3 },
  { line: [top, right], from: top[0], z, side: 0.5, sag: 0.3 }
];

// Smaller and smaller layers, each facing further up, so a flat shape catches light like a round one
const ROUNDED = [
  [1, 0.45],
  [0.72, 0.68],
  [0.45, 0.85]
];

// Snow drifted against the foot of a wall. The corners run along the foot, and `high` is how far it climbs.
export function bank(sheet, corners, high, z, roll, side = 0) {
  const steps = walk(corners, 20),
    tops = steps.map(([x, y], i) => [x, y - high * (i === 0 || i === steps.length - 1 ? 0.1 : roll(0.45, 1))]);
  for (const [k, up] of ROUNDED) {
    const mound = curve(tops.map(([x, y], i) => [x, steps[i][1] + (y - steps[i][1]) * k]));
    mound.lineTo(steps.at(-1)[0], steps.at(-1)[1] + 30);
    mound.lineTo(steps[0][0], steps[0][1] + 30);
    sheet.fill(mound, SNOW, z, side, up);
  }
}

// A little snow gathered around the foot of a post
export const heap = (sheet, x, y, wide, high) => pile(sheet, x, y, wide / 2, high, ROUNDED, 6);
// Rounds of snow laid on each other, each [its size as a share of the first, how far it faces up].
// `lift` is how much higher the smallest ones sit
export function pile(sheet, x, y, wide, high, rounds, z, lift = 0) {
  for (const [k, up] of rounds) sheet.fill(oval(x, y - (1 - k) * lift, wide * k, high * k), SNOW, z, 0, up);
}
