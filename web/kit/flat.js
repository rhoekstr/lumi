// Houses with a flat roof of packed earth, seen from a little above, so the top of the roof shows
import { SNOW } from '../engine/stage.js';
import { box, poly } from '../engine/sheet.js';
import { House } from './house.js';
import { block, cap } from './solid.js';
import { dice, lip } from './snow.js';

const RISE = 0.2; // how far the back of the roof stands above its front, as a share of its depth

// As for `House`, and:
//   upper     { u, w, high } a second floor, set back `back` from the front, with the roof below as its terrace
//   edge      the color of the stone lip around the roof
//   masonry(sheet, at, wide, high, z, roll)   draws the stones or the plaster on each front. `at(along, up)` is a point on it
//   onRoof(sheet, at, z)   draws what is kept up there. `at(along, back)` is a point on the roof
export class FlatHouse extends House {
  constructor(o) {
    super({ gable: o.upper ? o.upper.high + 20 : 20, back: 46, snow: 13, sag: 0.35, edge: '#a8977f', roll: dice(9 + (o.x | 0)), ...o });
  }
  // a point that far along the front, that high, and that far back from it
  set(u, v, back = 0) {
    return this.pt(u + back, v + back * RISE);
  }
  onSide(t, up) {
    const { side, hh } = this,
      low = side * 0.26 * t,
      high = hh + side * RISE * t;
    return this.pt(this.w + side * t, low + ((high - low) * up) / hh);
  }
  body() {
    const { w, hh, upper, z } = this,
      s = this.sheet;
    if (upper) {
      // drawn first, because the wall in front hides its foot
      const { u, w: W, high } = upper,
        deep = this.side - this.back,
        at = (a, v, b = 0) => this.set(u + a, hh + v, this.back + b);
      s.fill(poly(at(W, -14), at(W, -14, deep), at(W, high, deep), at(W, high)), this.col.side, z - 60, 0.72);
      s.fill(poly(at(0, -14), at(W, -14), at(W, high), at(0, high)), this.col.front, z - 44, 0, 0.05);
      this.masonry?.(s, at, W, high, z - 42, this.roll);
      this.top(s, at, W, high, deep, z - 40);
    }
    s.fill(poly(this.pt(w, -10), this.onSide(1, -10), this.onSide(1, hh), this.pt(w, hh)), this.col.side, z - 30, 0.72);
    s.fill(poly(this.pt(0, -10), this.pt(w, -10), this.pt(w, hh), this.pt(0, hh)), this.col.front, z, 0, 0.05);
    this.masonry?.(s, (a, v) => this.pt(a, v), w, hh, z + 1, this.roll);
    for (const q of this.sideWin) this.sideWindow(s, q);
    for (const q of this.win) this.window(s, q, z);
    this.doorway(s);
    this.adorn?.(s, (u, v) => this.pt(u, v), z);
    this.shape = {
      slope: [this.set(0, hh, this.side), this.set(w, hh, this.side), this.pt(-3, hh - 6), this.pt(w + 3, hh - 6)]
    };
  }
  // the snow on the upper floor stays when the terrace below is cleared, and a tap only shakes it
  trickAt(x, y) {
    const above = this.upper && y < this.y - (this.hh + 50) * this.k && this.snowAt(x, y);
    return above ? { trick: () => this.shake(x, y), mild: 1 } : super.trickAt(x, y);
  }
  // one level of roof: snow from edge to edge, over a thin lip of stone
  top(s, at, w, v, deep, z) {
    const { snow, edge } = this;
    s.fill(poly(at(-3, v), at(w, v), at(w, v, deep), at(-3, v, deep)), edge, z - 20, 0, 0.8);
    s.line(poly(at(w, v - 2), at(w, v - 2, deep)), 7, edge, z - 16, 0.6, 0.2);
    s.line(poly(at(-5, v - 2), at(w + 2, v - 2)), 8, edge, z + 4, 0, 0.3);
    const up = ([x, y]) => [x, y - snow * 0.75];
    lip(
      s,
      [
        { line: [at(w + 2, v), at(w + 2, v, deep)], z: z - 12, side: 0.5, sag: this.sag },
        { line: [at(-6, v), at(w + 3, v)], z: z + 8, side: 0, sag: this.sag }
      ],
      snow,
      this.roll
    );
    s.fill(poly(up(at(-5, v)), up(at(w + 2, v)), up(at(w + 2, v, deep)), up(at(-3, v, deep))), SNOW, z - 10, 0, 0.8);
  }
  chimney(s) {
    // short and square
    const { w, hh, z, side } = this,
      [x, y] = this.set(w * 0.8, hh + 34, side * 0.5);
    block(s, x, y, 24, 34, 18, this.edge, z - 30);
    cap(s, x, y, 24, 18, 7, z - 28, this.roll);
    this.ch0 = [w * 0.8 + side * 0.5 + 16, hh + side * RISE * 0.5 + 46];
  }
  roof() {
    const { w, hh, side, upper, back, z } = this,
      past = upper && upper.u + upper.w; // the roof goes on beside the upper floor
    if (upper) this.top(this.sheet, (a, v, b = 0) => this.set(past + a, v, back + b), w - past, hh, side - back, z - 2);
    this.top(this.sheet, (a, v, b) => this.set(a, v, b), w, hh, upper ? back : side, z);
    if (!upper) this.chimney(this.sheet);
    this.onRoof?.(this.sheet, (u, back = 0) => this.set(u, hh, back), z);
    this.drift(this.roll);
  }
}

// One of them far away, by itself: `foot` is where it stands, `d` how deep it looks
export function farFlat(far, x, foot, [w, h, d], color, side, z) {
  const [left, right, top] = [x - w / 2, x + w / 2, foot - h];
  far.fill(box(left, top, w, h), color, z, 0, 0.05);
  far.fill(poly([right, top], [right + d, top - 3], [right + d, foot - 3], [right, foot]), side, z, 0.7, 0);
  far.fill(poly([left - 2, top + 2], [left + d, top - 5], [right + d + 1, top - 5], [right + 1, top + 2]), '#c3cfea', z + 0.1, 0, 0.8); // prettier-ignore
}
