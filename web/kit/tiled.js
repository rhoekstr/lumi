// Low houses with a roof of gray tiles, whose eaves curve up at the corners. The long side faces us
import { SNOW, mix } from '../engine/stage.js';
import { box, oval, path, poly } from '../engine/sheet.js';
import { House, endWall } from './house.js';
import { dice, lip } from './snow.js';

const TILE = '#59606f',
  GAP = '#3a3f4d',
  RIDGE = '#4a505f';

// The roof alone, for a house, a gate or the top of a wall.
//   at(along, up)       a point on the front, as for `House`
//   w, side, low, high  how wide and deep what is under it is, how high the eave hangs, and how high the ridge is
//   over, lift          how far the roof reaches past the walls, and how far its corners turn up
export function tileRoof(s, at, { w, side, low, high, over, lift, z, snow, roll }) {
  const eave = t => at(mix(-over, w + over, t), low + lift * Math.abs(2 * t - 1) ** 2.6),
    ridge = t => at(mix(-over * 0.2, w + over * 0.2, t) + side * 0.5, high + lift * 0.7 * Math.abs(2 * t - 1) ** 2.4),
    // down the slope, which is hollow like a hammock
    on = (t, v) => {
      const [a, b] = [ridge(t), eave(t)];
      return [mix(a[0], b[0], v), mix(a[1], b[1], v) + 9 * Math.sin(v * Math.PI)];
    },
    line = (f, n = 24) => Array.from({ length: n + 1 }, (_, i) => f(i / n)),
    along = (f, n) => path(`M${line(f, n).join('L')}`),
    back = at(w + over + side * 0.9, low + lift + side * 0.13),
    neck = on(1, 0.42), // where the gable ends and the side of the roof begins
    behind = [mix(ridge(1)[0], back[0], 0.42), mix(ridge(1)[1], back[1], 0.42)];
  // under the eave: the ends of the rafters
  s.fill(poly(...line(eave), at(w + 4, low - 16), at(-4, low - 16)), '#2b2228', z + 6, 0, -0.5);
  for (let u = -over + 12; u < w + over - 6; u += 15) {
    const [x, y] = eave((u + over) / (w + 2 * over));
    s.fill(oval(x, y + 7, 4), '#8a6a4c', z + 8, 0, 0);
  }
  // the same under the side, down to the top of the wall
  const under = [at(w + side + 6, low - 16 + side * 0.12), at(w - 2, low - 16)];
  s.fill(poly(eave(1), back, ...under), '#2b2228', z - 25, 0.4, -0.5);
  // the side, with a small gable above it
  s.fill(poly(ridge(1), neck, behind), '#b9a98e', z - 26, 0.75, 0);
  s.fill(poly(neck, eave(1), back, behind), GAP, z - 24, 0.7, 0.35);
  for (let i = 1; i < 9; i++) s.line(poly([mix(neck[0], behind[0], i / 9), mix(neck[1], behind[1], i / 9)], [mix(eave(1)[0], back[0], i / 9), mix(eave(1)[1], back[1], i / 9)]), 4, TILE, z - 23, 0.6, 0.4); // prettier-ignore
  // the front, in rows from the ridge to the eave
  s.fill(poly(...line(ridge), ...line(eave).reverse()), GAP, z - 20, 0, 0.35);
  const rows = Math.round((w + 2 * over) / 15);
  for (let i = 0; i <= rows; i++) {
    const t = i / rows,
      down = along(v => on(t, v), 8);
    s.line(down, 7.5, TILE, z - 18, 0.35, 0.35);
    s.ink(down, 1.2, 'rgba(200,214,240,.16)');
    s.fill(oval(...eave(t), 4.6), RIDGE, z + 12, 0, 0.1);
    s.ink(oval(...eave(t), 2.2), 1, 'rgba(190,200,220,.35)');
  }
  // snow: a blanket that lets the rows show faintly, and a rolled edge along the eave
  const up = ([x, y], by) => [x, y - by],
    deep = snow * 0.7;
  lip(
    s,
    [
      { line: [neck, eave(1), back], z: z - 16, side: 0.5, sag: 0.3 },
      { line: line(eave, 12).map(p => up(p, 5)), z: z + 14, side: 0, sag: 0.45 }
    ],
    snow,
    roll
  );
  s.fill(poly(...[neck, eave(1), back, behind].map(p => up(p, deep))), SNOW, z - 14, 0.5, 0.7);
  s.fill(poly(...line(t => up(on(t, 0.03), deep * 0.4)), ...line(t => up(eave(t), deep + 4)).reverse()), SNOW, z - 8, 0, 0.72); // prettier-ignore
  for (let i = 0; i <= rows; i++) s.tint(poly(...line(v => up(on(i / rows, 0.08 + v * 0.84), deep), 6), ...line(v => up(on((i + 0.42) / rows, 0.92 - v * 0.84), deep), 6)), 'rgba(112,134,190,.13)'); // prettier-ignore
  // the ridge is built up in layers, and stands clear of the snow
  const top = along(ridge);
  s.line(top, 15, RIDGE, z - 4, 0, 0.1);
  for (const by of [-3, 2]) s.ink(along(t => up(ridge(t), by)), 1.4, 'rgba(214,220,232,.34)');
  s.line(along(v => on(1, v), 8), 10, RIDGE, z - 3, 0.3, 0.2);
  s.line(along(t => up(ridge(t), 8)), snow * 0.5, SNOW, z - 2, 0, 0.8);
  const to = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)];
  return {
    slope: [ridge(0), ridge(1), eave(0), eave(1)],
    edges: [[eave(0), eave(1)], [eave(1), ridge(1), back]],
    aside: [0, 0.25, 0.5, 0.75, 1].map(t => [to(neck, eave(1), t), to(behind, back, t)]) // rows across the side of the roof
  };
}

// Plaster between dark posts, over a skirt of gray brick
export function posts(house, s, R) {
  const { w, hh, z, col } = house,
    P = (u, v) => house.pt(u, v);
  endWall({ ...house, gable: 0, pt: P }, s);
  s.fill(poly(P(0, -10), P(w, -10), P(w, hh + 6), P(0, hh + 6)), col.front, z, 0, 0.05);
  for (let i = 0; i < 40; i++) s.wash(oval(...P(R(10, w - 10), R(34, hh)), R(8, 30), R(3, 8), R(-0.3, 0.3)), i % 2 ? 'rgba(255,240,200,.09)' : 'rgba(80,60,60,.08)'); // prettier-ignore
  s.fill(box(...P(-2, 34), w + 4, 46), col.foot, z + 2, 0, 0.1);
  for (let v = 0, row = 0; v < 32; v += 9, row++)
    for (let u = row % 2 ? -10 : 0; u < w; u += 22) s.fill(box(P(Math.max(0, u + 1), 0)[0], P(0, v + 8)[1], Math.min(w, u + 21) - Math.max(0, u + 1), 7.4, 1), ['#7d7f88', '#6c6e79', '#8a8a90'][(R() * 3) | 0], z + 3, 0, 0.1); // prettier-ignore
  const bays = Math.round(w / 82);
  for (let i = 0; i <= bays; i++) s.fill(box(...P((i * (w - 9)) / bays, hh + 6), 9, hh + 16), col.post, z + 5, 0, 0.1);
  for (const v of [38, hh + 2]) s.fill(box(...P(-2, v), w + 4, 7), col.post, z + 5, 0, 0.2);
}

export class TileHouse extends House {
  constructor(o) {
    super({ long: 1, side: 110, hh: 104, gable: 74, snow: 13, over: 30, lift: 14, walls: posts, lattice: 1, glass: ['#e2a14e', '#ffd48c', '#fff0c4'], ...o }); // prettier-ignore
  }
  roof() {
    const { w, side, hh, gable, over, lift, z, snow } = this,
      roll = dice(99 + (this.x | 0));
    this.shape = tileRoof(this.sheet, (u, v) => this.pt(u, v), { w, side, low: hh - 6, high: hh + gable, over, lift, z, snow, roll }); // prettier-ignore
    this.drift(roll);
  }
}
