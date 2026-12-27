// Boxes with a front, a side and a top, seen from a little above, for things that stand close to us.
// The side runs off to the right, as a cabin's does. Flip the thing to see its left side.
import { SNOW } from '../engine/stage.js';
import { path, poly } from '../engine/sheet.js';
import { lip } from './snow.js';

// How far the back of a box is from its front on the sheet: across, up along the top, and up along the foot.
// The foot rises more, because we look down on it from higher. A low box shows more of its top: `above` is how much more.
const back = (deep, above = 1) => [deep * 0.75, deep * 0.16 * above, deep * (0.14 + 0.16 * above)];

// x and y are the front's top left corner
export function block(sheet, x, y, wide, high, deep, color, z = 0, above = 1) {
  const [across, top, foot] = back(deep, above),
    X = x + wide,
    side = poly([X, y], [X + across, y - top], [X + across, y + high - foot], [X, y + high]);
  sheet.fill(poly([x, y], [x + across, y - top], [X + across, y - top], [X, y]), color, z - deep / 2, 0, 0.8);
  sheet.fill(side, color, z - deep / 2, 0.8, 0.05);
  sheet.wash(side, 'rgba(12,10,34,.42)');
  sheet.fill(poly([x, y], [X, y], [X, y + high], [x, y + high]), color, z, 0, 0.05);
  sheet.ink(path(`M${X} ${y}V${y + high}`), 1.4, 'rgba(255,226,180,.28)'); // the worn corner catches light
}

// Snow lying on a box, hanging a little over its front and side
export function cap(sheet, x, y, wide, deep, thick, z, roll) {
  const [across, top] = back(deep),
    over = thick * 0.35,
    left = [x - over, y + over * 0.4],
    right = [x + wide + over, y + over * 0.4],
    far = [right[0] + across, right[1] - top],
    lift = ([a, b]) => [a, b - thick * 0.8];
  lip(
    sheet,
    [
      { line: [right, far], z: z - deep / 2, side: 0.5, sag: 0.3 },
      { line: [left, right], z, side: 0, sag: 0.3 }
    ],
    thick,
    roll
  );
  const blanket = poly(lift(left), lift([left[0] + across, left[1] - top]), lift(far), lift(right));
  sheet.fill(blanket, SNOW, z - deep / 2, 0, 0.8);
  sheet.line(blanket, thick * 0.4, SNOW, z - deep / 2, 0, 0.8);
}

// Something round, as `n` upright strips that turn away to each side. `strip(a, b, side)` draws one of them, from a to b
// where -1 is its left edge and 1 its right, and `side` is how far it faces right
export function round(n, strip) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1.15].map(u => Math.sin((Math.min(n, u) / n - 0.5) * Math.PI));
    strip(a, b, (a + b) * 0.45);
  }
}

// Rough stones from the fields, for the face of a wall. `at(along, up)` is a point on it
export function fieldstone(s, at, wide, high, z, R, colors = ['#8f7a68', '#7d6b5f', '#a08a72', '#86705f']) {
  for (let v = 2; v < high - 5; v += 13)
    for (let u = -R(16); u < wide; ) {
      const long = R(14, 34),
        [a, b] = [Math.max(1, u), Math.min(wide - 1, u + long - 2.4)];
      if (b > a + 4) {
        const [[x0, y1], [x1, y0]] = [at(a, v), at(b, Math.min(high - 1, v + 11))];
        s.fill(path(`M${x0 + 3} ${y0}H${x1 - 2}Q${x1 + 1} ${(y0 + y1) / 2} ${x1 - 3} ${y1}H${x0 + 2}Q${x0 - 1} ${(y0 + y1) / 2} ${x0 + 3} ${y0}Z`), colors[(R() * 4) | 0], z, R(-0.2, 0.2), R(0, 0.2)); // prettier-ignore
      }
      u += long;
    }
}
