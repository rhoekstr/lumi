// Pitched roofs, worked out from a few measurements so that the slope, the ridge and the walls always agree.
// A roof shows us either its gable or its long side.
import { SNOW, mix } from '../engine/stage.js';
import { oval, path, poly } from '../engine/sheet.js';
import { gable, lip } from './snow.js';

// The gable toward us. at(across, up) turns wall measurements into sheet positions.
//   width, side   the front wall, and how far the side wall runs off to the right
//   wall, gable   height of the walls, and of the gable above them
//   overhang      how far the roof reaches past the walls
//   peak          how far along the front the ridge is. Off the middle, both slopes stay as steep and one reaches lower
export function roofShape(at, { width, side, wall, gable, overhang = 24, peak = width / 2 }) {
  const steep = gable / peak,
    low = wall + gable - (width - peak + overhang) * steep;
  const left = at(-overhang, wall - overhang * steep),
    top = at(peak, wall + gable),
    right = at(width + overhang, low),
    backTop = at(peak + side * 0.92, wall + gable + 2),
    backRight = at(width + overhang + side, low + side * 0.13);
  return {
    slope: [top, backTop, right, backRight],
    edges: [
      [right, backRight],
      [left, top, right]
    ]
  };
}

// The long side toward us, with the slope coming down over the door and a gable on the right
export function longShape(at, { width, side, wall, gable, overhang = 24 }) {
  const low = wall - overhang * (gable / (side / 2)) * 0.6,
    eave = [at(-overhang, low), at(width + overhang, low)],
    ridge = [at(-overhang + side * 0.5, wall + gable), at(width + overhang + side * 0.5, wall + gable)],
    back = at(width + overhang + side, low + side * 0.13);
  // the underside of the far slope, where it reaches past the gable
  const under = [at(width + side * 0.5, wall + gable), ridge[1], back, at(width + side, wall + side * 0.1)];
  return { long: true, slope: [...ridge, ...eave], edges: [eave, [eave[1], ridge[1], back]], under };
}

// The shadow the roof casts on the walls below it. Draw it after the walls and before the roof.
export function roofShade(sheet, { long, edges: [eave, gable] }) {
  const under = (line, by) => path(line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y + by}`).join(''));
  for (const [by, wide, deep] of [
    [2, 60, 0.12],
    [2, 44, 0.16],
    [2, 28, 0.22]
  ]) {
    sheet.shade(under(eave, long ? by : by + 8), wide, `rgba(9,10,30,${deep})`);
    sheet.shade(under(gable, by), wide * 0.7, `rgba(9,10,30,${deep})`);
  }
}

// `snow` is how thick the blanket lies, `sag` how far it hangs over the eave, and `boards` the color of what it lies on
export function roof(
  sheet,
  { long, slope, edges: [eave, front], under },
  { z, snow, sag = 0.5, trim = '#4a372c', boards = '#5b4640' },
  roll
) {
  const [top, backTop, right, backRight] = slope,
    between = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)],
    up = ([x, y], by) => [x, y - by],
    side = long ? 0 : 0.5; // how far the slope faces right
  // the boards reach a little way up into the snow, so a scoop along the ridge shows wood and not sky.
  // On a long roof the ridge ends at the peak of the gable, and they have to meet it there
  const tall = long ? 4 : snow * 0.45;
  if (under) sheet.fill(poly(...under), '#33262a', z - 34, 0.6, -0.4);
  sheet.fill(poly(top, up(top, tall), up(backTop, tall), up(backRight, 3), up(right, 3), right), boards, z - 30, side, 0.3); // prettier-ignore
  for (let i = 1; i < 12; i++)
    sheet.ink(
      poly(between(top, right, i / 12), between(backTop, backRight, i / 12)),
      i % 2 ? 2 : 1.4,
      i % 2 ? 'rgba(10,6,10,.55)' : 'rgba(170,130,105,.3)'
    );
  sheet.line(path(`M${front.join('L')}`), 9, trim, long ? z - 20 : z + 14, long ? 0.6 : 0, 0.1);
  if (long) sheet.line(path(`M${eave.join('L')}`), 9, trim, z + 14, 0, 0.1);
  for (let i = 0; i < 9; i++) {
    const [x, y] = between(right, backRight, roll(0.03, 0.97));
    sheet.fill(poly([x - 1.8, y], [x + 1.8, y], [x, y + roll(8, 22)]), '#cfe4f4', long ? z + 12 : z - 10, 0, 0.1);
  }
  // one blanket: the rolled edges first, then the slope running into the top of them
  const [a, b, c] = front;
  lip(
    sheet,
    long
      ? [
          { line: [b, c], from: b[0], z: z - 60, side: 0.8, sag: 0.3 },
          { line: [a, b], to: b[0], z: z - 20, side: 0.6, sag: 0.3 },
          { line: eave, z: z + 16, side: 0, sag, gap: 64 }
        ]
      : [{ line: eave, z: z - 12, side: 0.5, sag }, ...gable(a, b, c, z + 16)],
    snow,
    roll
  );
  const deep = snow * 0.86,
    blanket = poly(up(top, deep), up(backTop, deep), up(backRight, deep), up(right, deep));
  sheet.fill(blanket, SNOW, z - 24, side, 0.74);
  sheet.line(blanket, snow * 0.28, SNOW, z - 24, side, 0.74);
  for (let i = 0; i < 14; i++) {
    const along = roll(0.1, 0.9),
      [x, y] = between(between(top, backTop, along), between(right, backRight, along), roll(0.15, 0.85));
    sheet.tint(
      oval(x, y - deep, roll(16, 46), roll(3, 8), 0.12),
      i % 2 ? 'rgba(120,146,200,.12)' : 'rgba(255,252,244,.16)'
    );
  }
}
