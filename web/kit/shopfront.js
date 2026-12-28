// A small shop with a tall flat front, which hides a lower iron roof behind it. We see its right side, or its left when flipped.
import { oval, path, poly } from '../engine/sheet.js';
import { SNOW } from '../engine/stage.js';
import { House } from './house.js';
import { dice, lip } from './snow.js';

// As for `House`, and:
//   top       the outline of the front above `hh`, as points [along, up] from its left end to its right
//   eave      how high the side wall is, and `ridge` how high the roof behind the front
//   face(sheet, at, z, roll)   draws the boards or the iron on the front
export class Shop extends House {
  constructor(o) {
    super({ gable: Math.max(...o.top.map(p => p[1])) + 26, eave: o.hh * 0.72, ridge: o.hh * 1.04, ...o });
  }
  body() {
    const { w, side, hh, eave, ridge, z, col } = this,
      s = this.sheet,
      P = (u, v) => this.pt(u, v),
      R = dice(41 + (this.w | 0));
    s.fill(poly(P(w, -10), P(w + side, side * 0.2 - 10), P(w + side, eave + side * 0.1), P(w, eave)), col.side, z - 30, 0.72);
    // upright sheets of iron, or boards
    for (let t = 0.03; t < 1; t += 0.045) s.ink(poly(P(w + side * t, side * 0.2 * t - 8), P(w + side * t, eave + side * 0.1 * t)), 1, 'rgba(10,12,26,.34)'); // prettier-ignore
    for (const q of this.sideWin) this.sideWindow(s, q);
    s.fill(poly(P(w - 4, eave - 4), P(w + side + 8, eave + side * 0.1 - 5), P(w + side - 6, ridge + side * 0.12), P(w - 4, ridge)), '#4c5468', z - 24, 0.3, 0.7); // prettier-ignore
    const front = poly(P(0, -10), P(0, hh), ...this.top.map(([u, v]) => P(u, hh + v)), P(w, hh), P(w, -10));
    s.fill(front, col.front, z, 0, 0.05);
    s.within(front, () => this.face(s, P, z, R));
    for (const q of this.win) this.window(s, q, z);
    this.doorway(s);
    this.adorn?.(s, P, z);
    this.shape = {
      slope: [P(w, ridge), P(w + side - 6, ridge + side * 0.12), P(w, eave - 4), P(w + side + 8, eave + side * 0.1 - 5)]
    };
  }
  onSide(t, up) {
    const { side, eave } = this,
      low = side * 0.2 * t;
    return this.pt(this.w + side * t, low + ((eave - side * 0.1 * t) * up) / eave);
  }
  roof() {
    const { w, side, hh, top, eave, ridge, z, snow } = this,
      s = this.sheet,
      P = (u, v) => this.pt(u, v),
      roll = dice(77 + (w | 0));
    // the roof behind, thick and rounded over its eave
    const [a, b, c, d] = [P(w + 2, ridge + snow * 0.5), P(w + side - 4, ridge + side * 0.12 + snow * 0.5), P(w + side + 12, eave + side * 0.1 - 8), P(w + 2, eave - 8)]; // prettier-ignore
    s.fill(path(`M${a}L${b}Q${c[0] + 3} ${c[1] - 14} ${c}Q${(c[0] + d[0]) / 2} ${(c[1] + d[1]) / 2 + 7} ${d}Z`), SNOW, z - 16, 0.3, 0.8);
    // and a line of snow along the top of the front
    const points = [[0, 0], ...top, [w, 0]].map(([u, v]) => P(u, hh + v)),
      edges = points.slice(1).map((to, i) => [points[i], to]);
    lip(
      s,
      edges.filter(([p, q]) => q[0] - p[0] > 6).map(line => ({ line, z: z + 5, side: 0, sag: 0.15 })),
      snow * 0.55,
      roll
    );
    this.drift(roll);
  }
  chimney() {}
}

// A round clock that keeps the time of whoever is looking. `spin` turns its hands once around while it strikes
export function clockFace(s, x, y, r, spin, glow) {
  const now = new Date(),
    turn = (now.getHours() * 60 + now.getMinutes()) / 720 + spin,
    hand = (part, long, wide) => {
      const a = part * Math.PI * 2;
      s.line(path(`M${x} ${y}L${x + Math.sin(a) * long} ${y - Math.cos(a) * long}`), wide, '#1c1a20', 9, 0, 0.1);
    };
  s.fill(oval(x, y, r * 1.2), '#c09a52', 6, 0, 0.1);
  s.fill(oval(x, y, r), '#efe6cf', 7, 0, 0.1, glow);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    s.ink(path(`M${x + Math.sin(a) * r * 0.76} ${y - Math.cos(a) * r * 0.76}L${x + Math.sin(a) * r * 0.92} ${y - Math.cos(a) * r * 0.92}`), i % 3 ? 1 : 2, '#2a2520'); // prettier-ignore
  }
  hand(turn, r * 0.5, 2.4);
  hand(turn * 12, r * 0.74, 1.6);
}
