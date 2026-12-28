// A light that stands still. A tap or a snowball puts it out for a while, and then it comes back by itself.
//   high    where its light is, measured up from its foot, and `right` how far to the right of it
//   range   how far the light reaches, and `color` how strong it is
//   bright  how bright the drawing of it glows
import { clamp } from '../engine/stage.js';
import { Thing, sparks } from '../engine/things.js';

// Puts a light out for a while, or lights it again. Says how long it stays out
export const putOut = t => (t.out = t.out > 0 ? 0 : 20);

export class Flame extends Thing {
  constructor(o) {
    super({ flat: 1, fog: 0, lit: 1, out: 0, bright: 1.5, cast: 0, right: 0, ...o });
    this.touch = () => {
      if (!putOut(this)) return;
      sparks(this.x + this.right * this.k, (this.up || 0) + this.high * this.k, this.z + 4);
    };
    this.onhit = () => (this.out = 20);
  }
  tick(dt) {
    this.out = Math.max(0, this.out - dt);
    this.lit = clamp(this.lit + (this.out > 0 ? -7 : 0.9) * dt, 0, 1);
    this.em = this.bright * this.lit;
  }
  lights(add, fl) {
    const x = this.x + this.right * this.k,
      f = fl(x, 0.05) * this.lit;
    add(
      x,
      (this.up || 0) + this.high * this.k,
      this.z + 16,
      this.range * this.k,
      this.color.map(c => c * f),
      0,
      this.cast
    );
  }
}
// Drawings with their own light, such as windows far off. Put out, they come back after a while
export function relight(dt, all) {
  for (const [t, em] of all) {
    if (t.out > 0) t.out = Math.max(0, t.out - dt);
    t.em = clamp((t.em ?? em) + (t.out ? -dt * 9 : dt * 2), 0, em);
    t.lit = t.em / em;
  }
}
