// An animal asleep in the snow. A tap wakes it, and it shakes off what has fallen on it
import { puff } from '../engine/snowfield.js';
import { Actor, handsUp } from './people.js';

//   paint(sheet, up, jolt, snow)   draws it. `up` goes from 0 to 1 as it wakes, `jolt` is how far it shakes to one side, and
//                                  `snow` how much lies on it, from 0 to 1
//   high                           how high its back is, where the snow flies off
export class Sleeper extends Actor {
  constructor({ paint, ...o }) {
    super({ sink: 3, snowy: 1, high: 40, ...o });
    this.awake = handsUp();
    this.draws = paint;
    this.touch = this.onhit = () => {
      this.awake.raise();
      this.shaking = 1;
    };
  }
  tick(dt) {
    this.awake.tick(dt);
    this.shaking = Math.max(0, (this.shaking || 0) - dt);
    if (this.shaking > 0.2 && this.snowy > 0.05) for (let i = 0; i < 2; i++) puff(this.x + (Math.random() - 0.5) * 1.6 * this.hitW * this.k, this.high * this.k, this.z + 6, 2, 80, 7); // prettier-ignore
    this.snowy = this.shaking ? Math.max(0, this.snowy - dt * 2.4) : Math.min(1, this.snowy + dt / 60);
  }
  paint(t) {
    // drawn again only while something about it changes
    const { up } = this.awake,
      now = [up.toFixed(2), this.snowy.toFixed(2), this.shaking ? t : 0].join();
    if (now === this.was) return;
    this.was = now;
    this.sheet.clear();
    this.draws(this.sheet, up, this.shaking ? Math.sin(t * 42) * 3 * this.shaking : 0, this.snowy > 0.03 ? this.snowy : 0);
  }
}
