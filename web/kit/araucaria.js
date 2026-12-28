// An old monkey puzzle tree: a bare trunk, and a crown in level tiers like an open umbrella. A tap brings its snow down one tier
// at a time, from the top
import { Sheet, path } from '../engine/sheet.js';
import { SNOW, mix, rnd, scaleAt } from '../engine/stage.js';
import { dent, puff } from '../engine/snowfield.js';
import { Thing } from '../engine/things.js';
import { dice } from './snow.js';

const GREEN = ['#1c3a30', '#234638', '#17302b', '#2b5040', '#1f3d3a'],
  TIERS = 5,
  FALL = 0.45; // seconds between one tier and the next

// Where tier `i` is on a sheet that wide and high, counted from the bottom: its height, and how far it reaches
const tier = (i, w, h) => {
  const t = i / (TIERS - 1);
  return [h * mix(0.36, 0.1, t), w * 0.41 * [0.72, 1, 0.97, 0.78, 0.45][i]];
};

export function araucaria(w, h, seed) {
  const s = new Sheet(w, h, { ss: 1.4, snow: 1 }),
    R = dice(seed),
    x = w / 2,
    thick = w * 0.05,
    leaf = () => GREEN[(R() * GREEN.length) | 0];
  s.fill(path(`M${x - thick * 0.8} ${h}Q${x - thick * 0.4} ${h * 0.6} ${x - thick * 0.3} ${h * 0.1}H${x + thick * 0.3}Q${x + thick * 0.4} ${h * 0.6} ${x + thick * 0.8} ${h}Z`), '#75655d', 0, 0.1, 0.05); // prettier-ignore
  // the scars of branches it has dropped run around the trunk in rings
  for (let y = h * 0.36; y < h; y += R(6, 11)) {
    const half = thick * mix(0.32, 0.72, y / h);
    s.ink(path(`M${x - half} ${y}q${half} ${R(3, 7)} ${half * 2} 0`), R(1, 2.2), 'rgba(24,16,22,.45)');
  }
  for (let i = 0; i < TIERS; i++) {
    const [y, far] = tier(i, w, h),
      n = 9,
      arms = Array.from({ length: n }, (_, j) => ((j + R(0.25, 0.75)) / n) * Math.PI * 2).sort((a, b) => Math.sin(a) - Math.sin(b)); // the far side first
    for (const a of arms) {
      const reach = far * R(0.84, 1.04),
        [ex, ey] = [x + Math.cos(a) * reach, y + Math.sin(a) * reach * 0.17 + w * 0.012],
        side = Math.cos(a) * 0.6,
        size = w * R(0.062, 0.08) * (i === TIERS - 1 ? 0.85 : 1);
      // a bare arm that sinks and turns up again, with a round bunch of leafy ropes at its end
      s.line(path(`M${x} ${y - w * 0.015}Q${mix(x, ex, 0.55)} ${mix(y, ey, 0.5) + w * 0.035} ${ex} ${ey}`), w * 0.013, '#4d4a42', 0, side, 0.1);
      for (let j = 0; j < 15; j++) {
        const b = R(0, Math.PI * 2),
          long = size * R(0.7, 1.15),
          [p, q] = [ex + Math.cos(b) * long * 1.25, ey + Math.sin(b) * long * 0.55];
        s.line(path(`M${mix(ex, x, 0.05)} ${ey}Q${mix(ex, p, 0.7)} ${mix(ey, q, 0.4) + size * 0.16} ${p} ${q - size * 0.16}`), w * R(0.013, 0.02), leaf(), 0, side * 0.6 + Math.cos(b) * 0.4, 0.2 - Math.sin(b) * 0.3); // prettier-ignore
      }
      if (R() < 0.92) {
        // snow lies on top of the bunch, with the tips of the leaves sticking out of it
        const c = `M${ex - size * 1.1} ${ey - size * 0.16}Q${ex - size * 0.8} ${ey - size * R(0.7, 0.9)} ${ex} ${ey - size * 0.76}T${ex + size * 1.1} ${ey - size * 0.12}`;
        s.fill(path(`${c}Q${ex + size * 0.5} ${ey + size * 0.12} ${ex} ${ey - size * 0.06}T${ex - size * 1.1} ${ey - size * 0.16}Z`), SNOW, 3, side * 0.5, 0.75);
        for (let j = 0; j < 5; j++) s.line(path(`M${ex + size * R(-0.9, 0.9)} ${ey - size * 0.05}l${R(-3, 3)} ${size * R(0.2, 0.42)}`), w * 0.013, leaf(), 4, side, 0);
      }
    }
  }
  return s;
}

export class Araucaria extends Thing {
  constructor(o) {
    super({ flat: 1, sink: 12, bend: 0.012, solid: 1, left: 0, ...o });
    this.touch = () => {
      if (!this.left) Object.assign(this, { left: TIERS, wait: 0 });
    };
  }
  tick(dt) {
    if (!this.left || (this.wait -= dt) > 0) return;
    this.wait = FALL;
    const { w, h } = this.sheet,
      [y, far] = tier(--this.left, w, h),
      high = (this.py * h - y) * this.k;
    this.bv = (this.bv || 0) + rnd(-0.05, 0.05);
    let fell = 0;
    for (let i = 0; i < 9; i++) {
      const x = this.x + mix(-far, far, (i + rnd()) / 9) * this.k,
        n = this.carve(x, this.y - high, far * 0.2 * this.k);
      if (n > 16) puff(x, high, this.z + rnd(-10, 24), 5, 40, 9);
      fell += n;
    }
    // it lies in a ring under the tree. A bare tree drops nothing
    if (fell > 150) for (let i = 0; i < 4; i++) dent(this.x + rnd(-far, far) * this.k, this.z + rnd(8, 40), 30 * scaleAt(this.z), -2.4, 0);
  }
}

// The outline of one far off, for a ridge
export function farAraucaria(x, foot, high, roll) {
  const w = high * roll(0.32, 0.46),
    y = foot - high;
  return path(
    `M${x - 0.9} ${foot}L${x - 0.6} ${y + high * 0.42}Q${x - w * 0.8} ${y + high * 0.46} ${x - w * 0.86} ${y + high * 0.32}` +
      `Q${x - w * 1.05} ${y + high * 0.2} ${x - w * 0.6} ${y + high * 0.1}Q${x} ${y - high * 0.06} ${x + w * 0.62} ${y + high * 0.1}` +
      `Q${x + w * 1.05} ${y + high * 0.22} ${x + w * 0.84} ${y + high * 0.33}Q${x + w * 0.7} ${y + high * 0.46} ${x + 0.6} ${y + high * 0.42}L${x + 0.9} ${foot}Z`
  );
}
