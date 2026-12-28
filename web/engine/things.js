import { calm, clamp, groundY, mix, rnd, scaleAt } from './stage.js';
import { dent, puff } from './snowfield.js';
import { draw, flick, light } from './draw.js';
import { world } from './world.js';
import { ptr } from './balls.js';
import { later } from './later.js';

/* ---------- Things: a sheet standing in the scene. The snow on it can be scooped and grows back ---------- */
export class Thing {
  constructor(o) {
    Object.assign(this, { k: 1, px: 0.5, py: 1, sink: 6, fog: 0.6, em: 2.4, shadow: true, sway: 0, up: 0 }, o);
    const s = this.sheet;
    if (s.over) {
      const [w, h] = s.over.small;
      this.mask = { w, h, d: new Uint8Array(w * h).fill(255), dirty: true, full: true, t: null };
    }
  }
  get y() {
    return groundY(this.z) + this.sink - this.up;
  }
  local(x, y) {
    const s = this.sheet;
    let u = (x - this.x) / (s.w * this.k);
    if (this.rot) {
      const a = -this.rot,
        dx = x - this.x,
        dy = y - this.y;
      u = (dx * Math.cos(a) - dy * Math.sin(a)) / (s.w * this.k);
      y = this.y + dx * Math.sin(a) + dy * Math.cos(a);
    }
    if (this.flip) u = -u;
    return [u + this.px, (y - this.y) / (s.h * this.k) + this.py];
  }
  at(c, u, v) {
    return u < 0 || v < 0 || u >= 1 || v >= 1 ? 0 : c.a[((v * c.h) | 0) * c.w + ((u * c.w) | 0)];
  }
  solidAt(x, y) {
    const [u, v] = this.local(x, y);
    return this.at(this.sheet.cover(), u, v) > 110;
  }
  snowAt(x, y) {
    if (!this.mask) return false;
    const [u, v] = this.local(x, y),
      m = this.mask;
    return this.at(this.sheet.over.cover(), u, v) > 90 && m.d[((v * m.h) | 0) * m.w + ((u * m.w) | 0)] > 120;
  }
  // What a tap here does. `spots` are parts of the sheet with a trick of their own, each { box: [x, y, wide, high], act },
  // and `air: 1` lets one answer where nothing solid is drawn, such as smoke.
  // `touch` is a trick for the whole thing. Anything else that bends, holds snow or is `solid` gets shaken, so nothing is dead.
  // `mild` gives way to a small thing with a trick of its own under the same fingertip.
  trickAt(x, y) {
    const spot = this.spots && this.spots.find(s => this.inBox(s.box, x, y));
    if (spot) return { trick: spot.act, spot };
    if (this.touch) return { trick: () => this.touch() };
    const trick = () => this.shake(x, y);
    return this.bend ? { trick } : this.solid || this.mask ? { trick, mild: 1 } : null;
  }
  // Whether a point is in a box on the sheet, once the box is at least `least` to each side of its middle
  inBox([a, b, w, h], x, y, least = 0) {
    const [u, v] = this.local(x, y),
      { w: W, h: H } = this.sheet,
      by = least / this.k;
    return Math.abs(u * W - a - w / 2) < Math.max(w / 2, by) && Math.abs(v * H - b - h / 2) < Math.max(h / 2, by);
  }
  // The trick a fingertip reaches from just outside a small thing
  trickNear(x, y, least) {
    if (this.spots) {
      const spot = this.spots.find(s => this.inBox(s.box, x, y, least));
      return spot && { trick: spot.act, spot };
    }
    if (!this.touch && !this.tray) return null;
    const box = this.outline();
    if (Math.min(box[2], box[3]) * this.k > least * 2) return null; // large enough to hit as it is drawn
    return this.inBox(box, x, y, least) && { trick: () => this.touch() };
  }
  // The box around the drawn part of the sheet. A moving figure is drawn afresh, so it says its own size.
  outline() {
    if (this.hitW) {
      const { w, h } = this.sheet;
      return [this.px * w - this.hitW, this.py * h - this.hitH, this.hitW * 2, this.hitH];
    }
    if (this.edges) return this.edges;
    const c = this.sheet.cover(),
      { w, h } = this.sheet;
    let [l, t, r, b] = [1, 1, 0, 0];
    for (let j = 0; j < c.h; j++)
      for (let i = 0; i < c.w; i++)
        if (c.a[j * c.w + i] > 110) {
          l = Math.min(l, i / c.w);
          r = Math.max(r, (i + 1) / c.w);
          t = Math.min(t, j / c.h);
          b = Math.max(b, (j + 1) / c.h);
        }
    return (this.edges = [l * w, t * h, (r - l) * w, (b - t) * h]);
  }
  carve(x, y, r, add, floor = 0) {
    // take snow off (or put it back); returns how much moved. A `floor` above 0 presses it down and leaves some
    const m = this.mask;
    if (!m) return 0;
    const c = this.sheet.over.cover(),
      [u, v] = this.local(x, y),
      cx = u * m.w,
      cy = v * m.h,
      R = r / this.k / 3,
      w = rnd(9);
    let n = 0;
    for (let j = Math.max(0, (cy - R) | 0); j <= Math.min(m.h - 1, cy + R); j++)
      for (let i = Math.max(0, (cx - R) | 0); i <= Math.min(m.w - 1, cx + R); i++) {
        const A = Math.atan2(j - cy, i - cx),
          q =
            (Math.hypot(i - cx, (j - cy) * 1.35) / R) *
            (1.18 + 0.16 * Math.sin(A * 3 + w) + 0.1 * Math.sin(A * 5 + w * 2));
        if (q >= 1) continue;
        const k = j * m.w + i,
          o = m.d[k],
          t = add ? Math.min(255, o + 255 * (1 - q * q)) : Math.min(o, Math.max(floor, 255 * q * q * q));
        if (c.a[k] > 90) n += Math.abs(o - t) / 255;
        m.d[k] = t;
      }
    m.dirty = true;
    m.full = false;
    return n * 9 * this.k * this.k;
  }
  shake(x, y, f = 1) {
    // snow lets go in clumps, and a thing that bends sways. Anything else has only the puff to answer with
    puff(x, groundY(this.z) - y, this.z + 14, ...(this.mask || this.bend ? [6, 40, 7] : [14, 110, 13]));
    if (this.bend) this.bv = (this.bv || 0) + (Math.random() < 0.5 ? -1 : 1) * this.bend * f * 9;
    const s = this.sheet,
      m = this.mask;
    if (!m) return;
    const c = s.over.cover(),
      n = Math.round(9 * f),
      snowy = q => c.a[q] >= 90 && m.d[q] >= 120,
      left = [...c.a.keys()].filter(snowy);
    for (let i = 0, tries = 0; i < n && left.length && tries < 60; tries++) {
      const here = i < 2 && tries < 30, // by the finger first, then wherever there is snow
        q = left[(Math.random() * left.length) | 0],
        u = here ? this.local(x, y)[0] + rnd(-0.09, 0.09) : ((q % c.w) + 0.5) / c.w,
        v = here ? this.local(x, y)[1] + rnd(-0.06, 0.06) : (((q / c.w) | 0) + 0.5) / c.h;
      if (u < 0 || v < 0 || u >= 1 || v >= 1 || !snowy(((v * c.h) | 0) * c.w + ((u * c.w) | 0))) continue;
      i++;
      const X = this.x + ((this.flip ? 1 - u : u) - (this.flip ? 1 - this.px : this.px)) * s.w * this.k,
        Y = this.y + (v - this.py) * s.h * this.k;
      this.carve(X, Y, rnd(0.05, 0.1) * s.w * this.k);
      later(i * 0.045, () => puff(X, groundY(this.z) - Y, this.z + 14, 9, 34, 9));
      if (groundY(this.z) - Y < 900) later(0.5 + i * 0.045, () => dent(X, this.z + 26, 26 * scaleAt(this.z), -4, 0));
    }
  }
  spring(dt) {
    if (!this.bend || calm) return;
    this.br = this.br || 0;
    this.bv = (this.bv || 0) + (-this.br * 46 - this.bv * 2.1) * dt;
    this.br += this.bv * dt;
    this.rot = this.br;
  }
  heal() {
    const m = this.mask;
    if (!m || m.full) return;
    let low = 255;
    for (let i = 0; i < m.d.length; i++) {
      const q = m.d[i];
      if (q < 255) {
        m.d[i] = Math.min(255, q + 2);
        low = Math.min(low, m.d[i]);
      }
    }
    m.full = low === 255;
    m.dirty = true;
  }
  draw() {
    const w = world.warm,
      mine = w && w.trick && w.thing && (w.thing === this || (this.kin && this.kin === w.thing.kin)); // a tree and the bough in front of it are kin
    this.heat = mix(this.heat || 0, mine || this.hover ? 1 : 0, 0.25);
    if (w && w.thing === this) this.hot = w.spot;
    const o = {
      heat: this.heat * (this.hot ? 2.4 : 1), // a window or a door is small, and lit already
      tone: this.tone,
      hot: this.hot && this.hot.box,
      px: this.px,
      py: this.py,
      k: this.k,
      sz: this.z,
      z: this.flat ? (this.far ?? this.z) : undefined, // `far` puts it out of reach of the lights near where it is drawn
      flip: this.flip,
      em: this.em,
      fog: this.fog,
      sway: this.sway,
      rot: this.rot || 0,
      clip: this.clip ?? 1
    };
    if (this.afloat) draw(this.sheet, this.x, this.y, { ...o, under: 1, rot: -o.rot, al: 0.66, sway: 0.004 }); // its own reflection, upside down
    draw(this.sheet, this.x, this.y, o);
    if (this.sheet.over) draw(this.sheet.over, this.x, this.y, { ...o, mask: this.mask });
    this.extra && this.extra();
  }
}

// Stands sheets in a place at the size their distance gives them, and keeps them in its list
export const standIn = things => (sheet, x, z, o) => {
  const t = new Thing({ sheet, x, z, k: scaleAt(z), flat: 1, ...o });
  things.push(t);
  return t;
};
// Stands something there that is only to be looked at, and drawn its own way: no shadow, and nothing to touch or to hit
export const scenery = (O, sheet, z, draw) => O(sheet, 0, z, { shadow: false, missed: 1, hollow: () => true, draw });

// What flies up from a light as it goes out
export function sparks(x, y, z) {
  for (let i = 0; i < 9; i++)
    world.bits.push({ x, y, z, vx: rnd(-8, 8), vy: rnd(18, 60), vz: 0, s: rnd(5, 10), l: rnd(0.9, 1.8), t: 0, up: 1 });
}

export class Lamp {
  // a hanging light: it swings when touched, and some kinds go out for a while
  constructor(o) {
    Object.assign(this, { a: 0, v: 0, lit: 1, out: 0, len: 40, k: 1, tap: 'douse', range: 300, seed: rnd(9) }, o);
    this.t = new Thing({
      sheet: this.sheet,
      x: 0,
      z: this.z,
      k: this.k,
      px: 0.5,
      py: this.py ?? 0,
      sink: 0,
      clip: 0,
      flat: 1,
      fog: 0
    });
  }
  place() {
    const [x, y] = this.at();
    // a new layout may move the lamp nearer or farther, so its picture asks each time
    Object.assign(this.t, { x, up: y, z: this.z, k: this.k });
    this.t.rot = this.a;
    const warm = world.warm && world.warm.lamp === this;
    this.t.em = 3.4 * this.lit + (warm ? 1.8 : 0);
    this.t.hover = warm;
  }
  step(dt) {
    if (world.held === this) {
      const [x, y] = this.at(),
        T = clamp(Math.atan2(-(ptr.x - x), Math.max(12, ptr.y - (groundY(this.z) - y))), -1.1, 1.1);
      this.v = (T - this.a) * 14;
      this.a += this.v * dt;
    } else {
      const w = 1500 / this.len;
      this.v +=
        (-w * Math.sin(this.a) -
          this.v * 0.55 +
          (calm || world.still ? 0 : Math.sin(world.time * 0.7 + this.seed) * 0.22)) *
        dt;
      this.a += this.v * dt;
    }
    if (this.out > 0) {
      this.out -= dt;
      this.lit = Math.max(0, this.lit - dt * 7);
      if (this.out <= 0) this.lit = 0.05;
    } else this.lit = Math.min(1, this.lit + dt * (this.lit < 0.5 ? 0.5 : 0.9));
    this.place();
  }
  poke(f = (Math.random() < 0.5 ? -1 : 1) * 2.6) {
    this.v += f;
    if (this.next) later(0.12, () => this.next.poke(f * 0.8)); // the one hanging below follows
    if (this.tap === 'douse' && this.out <= 0) {
      this.out = 20;
      sparks(...this.pos(), this.z + 4);
    }
  }
  // a point on the lamp, this far below what it hangs from
  along(d) {
    const [x, y] = this.at();
    return [x - Math.sin(this.a) * d, y - Math.cos(this.a) * d];
  }
  pos() {
    return this.along(this.len);
  }
  hit(x, y, least = 0) {
    const [a, b] = this.pos();
    return Math.hypot(x - a, y - (groundY(this.z) - b)) < Math.max(this.grab, least);
  }
  light() {
    if (!this.color) return; // it glows, and leaves lighting the snow to its neighbors
    const [x, y] = this.pos(),
      f = this.lit * flick(this.seed, this.lit < 0.9 ? 0.5 : 0.06);
    if (f > 0.02)
      light(
        x,
        y,
        this.z + 6,
        this.range,
        this.color.map(c => c * f),
        0,
        this.cast ?? 1
      );
  }
}
