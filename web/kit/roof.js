// A pitched roof with its gable toward us, worked out from a few measurements so that the slope,
// the ridge and the walls always agree.
import { SNOW, mix } from '../engine/stage.js';
import { oval, path, poly } from '../engine/sheet.js';
import { lip } from './snow.js';

// at(across, up) turns wall measurements into sheet positions.
//   width, side   the front wall, and how far the side wall runs off to the right
//   wall, gable   height of the walls, and of the gable above them
//   overhang      how far the roof reaches past the walls
export function roofShape(at, { width, side, wall, gable, overhang = 24 }) {
  const drop = overhang * (gable / (width / 2)),
    low = wall - drop;
  return {
    left: at(-overhang, low),
    top: at(width / 2, wall + gable),
    right: at(width + overhang, low),
    backTop: at(width / 2 + side * 0.92, wall + gable + 2),
    backRight: at(width + overhang + side, low + side * 0.13)
  };
}

// The shadow the roof casts on the walls below it. Draw it after the walls and before the roof.
export function roofShade(sheet, { left, top, right, backRight }) {
  const under = (line, by) => path(line.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y + by}`).join(''));
  for (const [by, wide, deep] of [
    [2, 60, 0.12],
    [2, 44, 0.16],
    [2, 28, 0.22]
  ]) {
    sheet.shade(under([right, backRight], by + 8), wide, `rgba(9,10,30,${deep})`);
    sheet.shade(under([left, top, right], by), wide * 0.7, `rgba(9,10,30,${deep})`);
  }
}

export function roof(sheet, shape, { z, snow, trim = '#4a372c' }, roll) {
  const { left, top, right, backTop, backRight } = shape,
    between = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)],
    up = ([x, y], by) => [x, y - by];
  // the boards reach a little way up into the snow, so a scoop along the ridge shows wood and not sky
  sheet.fill(
    poly(up(top, snow * 0.45), up(backTop, snow * 0.45), up(backRight, 3), up(right, 3)),
    '#5b4640',
    z - 30,
    0.5,
    0.3
  );
  for (let i = 1; i < 12; i++)
    sheet.ink(
      poly(between(top, right, i / 12), between(backTop, backRight, i / 12)),
      i % 2 ? 2 : 1.4,
      i % 2 ? 'rgba(10,6,10,.55)' : 'rgba(170,130,105,.3)'
    );
  sheet.line(path(`M${left}L${top}L${right}`), 9, trim, z + 14, 0, 0.1);
  for (let i = 0; i < 9; i++) {
    const [x, y] = between(right, backRight, roll(0.03, 0.97));
    sheet.fill(poly([x - 1.8, y], [x + 1.8, y], [x, y + roll(8, 22)]), '#cfe4f4', z - 10, 0, 0.1);
  }
  // one blanket: the rolled edges first, then the slope running into the top of them
  lip(
    sheet,
    [
      { line: [right, backRight], z: z - 12, side: 0.5, sag: 0.5 },
      { line: [left, top], z: z + 16, side: -0.5, sag: 0.3 },
      { line: [top, right], z: z + 16, side: 0.5, sag: 0.3 }
    ],
    snow,
    roll
  );
  const deep = snow * 0.86,
    slope = poly(up(top, deep), up(backTop, deep), up(backRight, deep), up(right, deep));
  sheet.fill(slope, SNOW, z - 24, 0.5, 0.74);
  sheet.line(slope, snow * 0.28, SNOW, z - 24, 0.5, 0.74);
  for (let i = 0; i < 14; i++) {
    const along = roll(0.1, 0.9),
      [x, y] = between(between(top, backTop, along), between(right, backRight, along), roll(0.15, 0.85));
    sheet.tint(
      oval(x, y - deep, roll(16, 46), roll(3, 8), 0.12),
      i % 2 ? 'rgba(120,146,200,.12)' : 'rgba(255,252,244,.16)'
    );
  }
}
