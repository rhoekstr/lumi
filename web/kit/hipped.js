// Houses whose roof comes down on all four sides, with the long side toward us
import { box, oval, poly } from '../engine/sheet.js';
import { SNOW, mix } from '../engine/stage.js';
import { House, endLine, gableWall } from './house.js';
import { dice, lip } from './snow.js';

export class HippedHouse extends House {
  constructor(o) {
    super({ long: 1, ...o });
  }
  roofLine(at) {
    const { w, side, hh, gable } = this,
      over = 20,
      run = side * 0.8, // how far the ridge stops short of each end
      ridge = [at(run + side * 0.5, hh + gable), at(w - run + side * 0.5, hh + gable)],
      eave = [at(-over, hh - 5), at(w + over, hh - 5)],
      back = at(w + side + over * 0.7, hh + side * 0.1 - 3),
      row = t => [eave[1], back].map(p => p.map((v, i) => mix(v, ridge[1][i], t)));
    return {
      long: true,
      slope: [...ridge, ...eave],
      edges: [eave, [eave[1], row(0)[0].map((v, i) => (v + back[i]) / 2), back]],
      aside: [0, 0.25, 0.5, 0.75].map(row) // rows across the slope at its end
    };
  }
  roof() {
    const { sheet: s, z, snow, shape, col } = this,
      [a, b, left, right] = shape.slope,
      back = shape.edges[1][2],
      roll = dice(99 + (this.x | 0)),
      up = ([x, y], by) => [x, y - by],
      deep = snow * 0.86;
    // the iron under the snow, in ribs
    s.fill(poly(up(a, 4), up(b, 4), up(right, 3), right, left, up(left, 3)), col.roof, z - 24, 0, 0.3);
    s.fill(poly(up(b, 4), up(back, 3), back, right, up(right, 3)), col.roof, z - 34, 0.6, 0.2);
    for (let t = 0.03; t < 1; t += 0.045) {
      s.ink(poly([mix(a[0], b[0], t), mix(a[1], b[1], t)], [mix(left[0], right[0], t), mix(left[1], right[1], t)]), 1.6, 'rgba(10,6,14,.4)'); // prettier-ignore
      s.ink(poly(b, [mix(right[0], back[0], t), mix(right[1], back[1], t)]), 1.4, 'rgba(10,6,14,.4)');
    }
    s.line(poly(left, right, back), 7, col.trim, z + 12, 0, 0.1);
    for (let i = 0; i < 8; i++) {
      const x = mix(left[0], right[0], roll(0.03, 0.97));
      s.fill(poly([x - 1.8, left[1]], [x + 1.8, left[1]], [x, left[1] + roll(8, 20)]), '#cfe4f4', z + 12, 0, 0.1);
    }
    // the snow: its rolled edges, the slope at the end, the slope toward us, and a round shoulder where those two meet
    lip(
      s,
      [
        { line: [right, back], z: z - 14, side: 0.7, sag: this.sag * 0.7, gap: 40 },
        { line: [left, a], z: z - 20, side: -0.4, sag: 0.1 },
        { line: [left, right], z: z + 16, side: 0, sag: this.sag, gap: 60 }
      ],
      snow,
      roll
    );
    s.fill(poly(up(b, deep), up(back, deep), up(right, deep)), SNOW, z - 30, 0.62, 0.6);
    const near = poly(up(a, deep), up(b, deep), up(right, deep), up(left, deep));
    s.fill(near, SNOW, z - 24, 0, 0.74);
    s.line(near, snow * 0.28, SNOW, z - 24, 0, 0.74);
    s.line(poly(up(b, deep), up(right, deep)), snow * 0.5, SNOW, z - 24, 0.3, 0.7);
    s.line(poly(up(a, deep), up(b, deep)), snow * 0.6, SNOW, z - 24, 0, 0.9);
    for (let i = 0; i < 12; i++) {
      const [t, d] = [roll(0.1, 0.9), roll(0.15, 0.85)];
      s.tint(oval(mix(mix(a[0], b[0], t), mix(left[0], right[0], t), d), mix(a[1], left[1], d) - deep, roll(16, 46), roll(3, 8), 0.05), i % 2 ? 'rgba(120,146,200,.12)' : 'rgba(255,252,244,.16)'); // prettier-ignore
    }
    this.drift(roll);
  }
}

// Plain walls, the front and one end, under a roof on all four sides
export function squareWalls(house, s) {
  const { w, side, hh, z, col } = house,
    P = (u, v) => house.pt(u, v);
  s.fill(poly(P(w, -10), P(w + side, side * 0.2 - 10), P(w + side, hh + side * 0.1), P(w, hh)), col.side, z - 30, 0.72, 0, col.glow);
  s.fill(poly(P(0, -10), P(w, -10), P(w, hh + 4), P(0, hh + 4)), col.front, z, 0, 0.05, col.glow);
}
// Boards laid level, with the paint worn off in places, for a hipped house or one with its gable toward us. `bare` is the
// color of the wood. Lamplight turns blue paint gray, so a color can have a `glow` of its own, very faint
export function levelBoards(house, s, R) {
  const { w, side, hh, gable, long, z, col } = house,
    P = (u, v) => house.pt(u, v),
    top = long ? hh : hh + gable,
    ends = v => (v > hh ? ((v - hh) / gable) * (w / 2) : 0);
  if (long) squareWalls(house, s);
  else gableWall(house, s);
  for (let v = 0; v < top; v += 9) {
    const e = ends(v);
    s.ink(poly(P(e, v), P(w - e, v)), 1.2, col.gap);
    if (v < hh) s.ink(endLine(house, v), 1.1, col.gap);
  }
  for (let i = 0; i < 70; i++) {
    const v = 9 * Math.floor(R(0, top / 9 - 1)),
      e = ends(v + 9),
      u = R(e, w - e - 24);
    s.wash(box(...P(u, v + 8), Math.min(R(12, 60), w - e - u), 7), i % 3 ? `rgba(${col.bare},${R(0.12, 0.4)})` : 'rgba(20,16,40,.12)');
  }
  for (let i = 0; i < 24; i++) {
    const t = R(0, 0.8),
      v = R(4, hh - 14);
    s.ink(poly(house.onSide(t, v), house.onSide(t + R(0.06, 0.2), v)), 5, `rgba(${col.bare},${R(0.1, 0.3)})`);
  }
  for (const u of [0, w - 8]) s.fill(box(...P(u, hh + 4), 8, hh + 12), col.trim, z + 4, 0, 0.1);
}
