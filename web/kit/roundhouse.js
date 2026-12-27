// Round houses: a wall that curves away from us on both sides, under a roof that comes to a point
import { SNOW, clamp, mix } from '../engine/stage.js';
import { oval, path, poly } from '../engine/sheet.js';
import { House } from './house.js';
import { dice, lip } from './snow.js';

const FLAT = 0.0875; // how far a level ring bends toward us, as a share of its width

// Stone walls under thatch. As for `House`, with `w` across the whole of it, and:
//   over    how far the thatch reaches past the wall
//   stones  their colors. `straw` is the same for the thatch
export class RoundHouse extends House {
  constructor(o) {
    super({
      w: 250,
      side: 0,
      hh: 126,
      gable: 128,
      over: 20,
      door: 98,
      win: [],
      snow: 11,
      stones: ['#86705f', '#75604f', '#978069', '#6a564a'],
      straw: ['#a08a62', '#8a7450', '#b49d74', '#76623f'],
      ...o
    });
  }
  // a point on a level ring: its radius, its height, and how far around to the right it is
  ring(r, v, a) {
    return this.pt(this.w / 2 + r * Math.sin(a), v - r * FLAT * Math.cos(a));
  }
  // a band around it, from one ring to another
  band(s, [r1, v1], [r2, v2], color, z, up, glow) {
    const N = 44;
    for (let i = 0; i < N; i++) {
      const a = ((i - 0.3) / N - 0.5) * Math.PI,
        b = ((i + 1.3) / N - 0.5) * Math.PI;
      s.fill(poly(this.ring(r1, v1, a), this.ring(r1, v1, b), this.ring(r2, v2, b), this.ring(r2, v2, a)), color, z, Math.sin((a + b) / 2) * 0.85, up, glow); // prettier-ignore
    }
  }
  // a point on the thatch, from 0 at its edge to 1 at its tip
  thatch(t, a) {
    const { w, hh, gable, over } = this;
    return this.ring(mix(w / 2 + over, 5, t), mix(hh - 12, hh + gable, t), a);
  }
  body() {
    const { w, hh, z, stones, straw } = this,
      s = this.sheet,
      R = dice((3 + this.x) | 0),
      half = w / 2;
    this.band(s, [half, -8], [half, hh], stones[1], z - 8, 0.02);
    for (let v = 0, row = 0; v < hh; v += 13, row++)
      for (let a = -1.5 + (row % 2) * 0.06; a < 1.5; ) {
        const b = a + R(16, 32) / half,
          [p, q, r, o] = [[a, v + 11], [b - 0.02, v + 11], [b - 0.02, v], [a, v]].map(([to, up]) => this.ring(half, up, to)); // prettier-ignore
        s.line(poly(p, q, r, o), 3, stones[(R() * 4) | 0], z - 7, Math.sin(a) * 0.85, R(0, 0.2));
        s.fill(poly(p, q, r, o), stones[(R() * 4) | 0], z - 7, Math.sin(a) * 0.85, R(0, 0.2));
        a = b;
      }
    for (const q of this.win) this.window(s, q, z);
    this.doorway(s);
    this.adorn?.(s, (u, v) => this.pt(u, v), z);
    // the shade under the thatch, and the thatch itself in long straws
    const edge = Array.from({ length: 25 }, (_, i) => (i / 24 - 0.5) * Math.PI);
    s.wash(poly(...edge.map(a => this.ring(half, hh, a)), ...edge.map(a => this.ring(half, hh - 34, a)).reverse()), 'rgba(16,10,26,.34)'); // prettier-ignore
    this.band(s, [half + this.over, hh - 12], [5, hh + this.gable], straw[1], z + 8, 0.5);
    for (let i = 0; i < 520; i++) {
      const a = R(-1.52, 1.52),
        t = R() ** 1.5 * 0.9;
      s.line(path(`M${this.thatch(t, a)}L${this.thatch(t + R(0.08, 0.2), a + R(-0.02, 0.02))}`), R(1.4, 3), straw[(R() * 4) | 0], z + 9, Math.sin(a) * 0.85, R(0.2, 0.6)); // prettier-ignore
    }
    for (let i = 0; i < 90; i++) {
      const [x, y] = this.thatch(0, R(-1.5, 1.5));
      s.line(path(`M${x} ${y - 5}l${R(-2, 2)} ${R(7, 13)}`), 2.6, straw[(R() * 4) | 0], z + 10, 0, R(0, 0.3));
    }
    // it is bound tight at the tip
    const [x, y] = this.thatch(1, 0);
    s.fill(path(`M${x - 13} ${y + 16}Q${x - 8} ${y - 8} ${x} ${y - 12}Q${x + 8} ${y - 8} ${x + 13} ${y + 16}Z`), straw[3], z - 2, 0, 0.3); // prettier-ignore
    this.shape = {
      slope: [this.pt(half - 8, hh + this.gable), this.pt(half + 8, hh + this.gable), this.thatch(0, -1.5), this.thatch(0, 1.5)]
    }; // prettier-ignore
  }
  chimney() {}
  roof() {
    const { sheet: s, z, snow } = this,
      R = dice(7 + (this.x | 0)),
      edge = Array.from({ length: 27 }, (_, i) => this.thatch(0.02, (i / 26 - 0.5) * Math.PI * 0.98)),
      up = ([x, y], by) => [x, y - by];
    lip(s, [{ line: edge, z: z + 12, side: 0, sag: 0.4 }], snow, R);
    const top = [up(this.thatch(0.97, 1.2), 4), up(this.thatch(1, 0), 14), up(this.thatch(0.97, -1.2), 4)];
    s.within(poly(...edge.map(p => up(p, snow * 0.6)), ...top), () => {
      const { w, hh, gable, over } = this;
      this.band(s, [w / 2 + over + 6, hh - 18], [2, hh + gable + 12], SNOW, z + 11, 0.62);
    });
    // drifted against the wall, with the door left clear
    const door = Math.asin(clamp((this.door + 23 - this.w / 2) / (this.w / 2), -1, 1)),
      clear = 46 / this.w;
    for (const [a, b] of [[-1.45, door - clear * 1.3], [door + clear * 1.3, 1.45]]) // prettier-ignore
      for (let i = 0; i < 9; i++) {
        const to = mix(a, b, i / 8),
          [x, y] = this.ring(this.w / 2 + 3, 2, to);
        s.fill(oval(x, y + 9, 26, R(12, 19)), SNOW, z + 13, to * 0.6, 0.6);
      }
  }
}
