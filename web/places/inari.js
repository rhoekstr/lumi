// A village in Finnish Lapland. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, clamp, ease, gl, groundY, mix, rnd, scaleAt } from '../engine/stage.js';
import { Lamp, Thing } from '../engine/things.js';
import { dent, footprint, puff, surf } from '../engine/snowfield.js';
import { draw, quad } from '../engine/draw.js';
import { roof, roofShade, roofShape } from '../kit/roof.js';
import { block, cap } from '../kit/solid.js';
import { boughs, farPine, pine } from '../kit/trees.js';
import { bank, dice, gable, heap, lip } from '../kit/snow.js';
import { fire } from '../engine/surprises.js';
import { api } from '../engine/engine.js';
import { world } from '../engine/world.js';
import notices from './inari-notices.js';

let R = dice(7); // same scenery every time
let far,
  feet,
  rails,
  store,
  fence,
  cabins = [],
  things = [],
  lamps = [],
  post,
  board,
  sign,
  crate,
  mail,
  bigL,
  bigR,
  bouL,
  bouR;
const parts = {};

/* ---------- Trees, laid in bough by bough ---------- */
function spruce(w, h, seed, load) {
  R = dice(seed);
  const s = new Sheet(w, h, { ss: 1.3, snow: 1 }),
    cx = w / 2,
    n = Math.round(h / 15),
    G = ['#16302c', '#1d3b34', '#12262a', '#274a3d', '#1a2f36', '#30533f'];
  s.fill(box(cx - w * 0.03, h * 0.86, w * 0.06, h * 0.14), '#2b211c', 0);
  for (let i = n; i >= 0; i--) {
    const t = i / n,
      y = h * 0.035 + t * h * 0.87,
      half = (3 + w * 0.47 * t ** 0.82) * R(0.7, 1.06),
      droop = half * R(0.3, 0.46),
      m = 3 + Math.round(t * 5),
      fs = [];
    for (let j = 0; j < m; j++) fs.push(clamp(((j + 0.5) / m) * 2 - 1 + R(-0.18, 0.18), -1, 1));
    fs.sort((a, b) => Math.abs(b) - Math.abs(a));
    for (const f of fs) {
      const d = f < 0 ? -1 : 1,
        ex = cx + f * half,
        ey = y + droop * (0.45 + 0.55 * Math.abs(f)) + R(-5, 5),
        th = 5 + t * 8 + (1 - Math.abs(f)) * 5,
        mx = mix(cx, ex, 0.5),
        my = mix(y, ey, 0.42) - 3,
        c = G[R(6) | 0];
      s.fill(
        path(
          `M${cx} ${y - 7}Q${mx} ${my - 4} ${ex} ${ey}Q${mix(cx, ex, 0.72)} ${ey + th * 0.9} ${mx} ${my + th * 1.7}T${cx} ${y + th}Z`
        ),
        c,
        0,
        f * 0.55,
        0.12
      );
      for (let q = 0; q < 6; q++) {
        const u = R(0.15, 1),
          x0 = mix(cx, ex, u),
          y0 = mix(y, ey, u ** 1.15) + 3;
        s.line(
          path(`M${x0} ${y0}q${d * R(2, 6)} ${R(5, 9)} ${d * R(3, 10)} ${R(9, 17) * (0.6 + t * 0.6)}`),
          R(2, 4.2),
          G[R(6) | 0],
          0,
          f * 0.5,
          0.1
        );
      }
      if (R() < load) {
        const a = R(0.05, 0.4),
          b = R(0.82, 1.03),
          P = u => [mix(cx, ex, u), mix(y, ey, u ** 1.15)],
          [ax, ay] = P(a),
          [bx, by] = P(b),
          [qx, qy] = P((a + b) / 2),
          T = (4 + t * 9) * R(0.7, 1.35);
        s.fill(
          path(
            `M${ax} ${ay + 2}Q${mix(ax, qx, 0.5)} ${mix(ay, qy, 0.5) - T * 1.1} ${qx} ${qy - T}T${bx} ${by - T * 0.15}Q${bx + d * 5} ${by + T * 0.5} ${bx - d * 3} ${by + T * 0.6}Q${mix(bx, qx, 0.5)} ${mix(by, qy, 0.5) + T * R(0.3, 0.9)} ${qx} ${qy + T * R(0.2, 0.6)}T${ax} ${ay + 2}Z`
          ),
          SNOW,
          0,
          f * 0.5,
          0.68
        );
        s.tint(
          path(`M${ax} ${ay + 3}Q${qx} ${qy + T * 0.1} ${bx} ${by + T * 0.1}L${bx} ${by + T}L${qx} ${qy + T}Z`),
          'rgba(92,118,172,.34)'
        );
      }
    }
  }
  s.fill(
    path(`M${cx - 4} ${h * 0.05}Q${cx} -4 ${cx + 4} ${h * 0.05}Q${cx} ${h * 0.062} ${cx - 4} ${h * 0.05}Z`),
    SNOW,
    0,
    0,
    0.8
  );
  return s;
}
function birch(w, h, seed) {
  // bare and frosted
  R = dice(seed);
  const s = new Sheet(w, h, { ss: 1.4, snow: 1 });
  const go = (x, y, a, l, t) => {
    const x1 = x + Math.cos(a) * l,
      y1 = y + Math.sin(a) * l,
      bx = R(-6, 6);
    s.line(path(`M${x} ${y}q${bx} ${-l * 0.5} ${x1 - x} ${y1 - y}`), t, t > 3.4 ? '#b9b2ab' : '#5d4c49', 0, 0.1, 0.1);
    if (t > 3.4)
      for (let i = 0; i < 4; i++) {
        const u = R();
        s.ink(path(`M${mix(x, x1, u) - t * 0.4} ${mix(y, y1, u)}h${t * 0.7}`), 1.6, 'rgba(30,24,30,.75)');
      }
    if (Math.abs(Math.cos(a)) > 0.35 && l > 16)
      s.line(
        path(`M${mix(x, x1, 0.15)} ${mix(y, y1, 0.15) - t * 0.6}L${mix(x, x1, 0.9)} ${mix(y, y1, 0.9) - t * 0.6}`),
        2.6,
        SNOW,
        0,
        0,
        0.8
      );
    if (t < 1.1) return;
    const n = t > 5 ? 3 : 2;
    for (let i = 0; i < n; i++) go(x1, y1, a + R(-0.62, 0.62), l * R(0.62, 0.86), t * 0.66);
    if (t > 3) go(mix(x, x1, 0.6), mix(y, y1, 0.6), a + (R() < 0.5 ? -1 : 1) * R(0.6, 1), l * 0.6, t * 0.5);
  };
  go(w / 2, h, -1.5708, h * 0.24, 9);
  return s;
}

/* ---------- Cabins ---------- */
class Cabin extends Thing {
  constructor(o) {
    const c = { w: 210, side: 170, hh: 122, gable: 92, snow: 20, ...o },
      cw = c.w + c.side + 90,
      ch = c.hh + c.gable + 90;
    super({
      ...c,
      sheet: new Sheet(cw, ch, { ss: 1.6, snow: 1 }),
      k: scaleAt(c.z),
      px: 42 / cw,
      py: (ch - 14) / ch,
      sink: 9,
      fog: 0.45,
      block: 1
    });
    Object.assign(this, {
      cw,
      ch,
      ox: 42,
      oy: ch - 14,
      open: 0,
      lit: 1,
      dark: 0,
      slide: 0,
      doorDrawn: -1,
      doorS: new Sheet(60, 116, { ss: 1.4, live: 1 })
    });
    this.spots = this.spotsToTouch();
    this.body();
    this.roof();
    const a = this.wx(-10),
      b = this.wx(this.w + this.side + 10);
    this.x0 = Math.min(a, b);
    this.x1 = Math.max(a, b);
  }
  wx(u) {
    return this.x + (this.flip ? -1 : 1) * u * this.k;
  }
  pt(u, v) {
    return [this.ox + u, this.oy - v];
  }
  body() {
    const { w, side: sd, hh, gable: g, z } = this,
      s = this.sheet,
      P = (u, v) => this.pt(u, v),
      fz = z,
      C = this.col,
      eb = hh + sd * 0.1;
    R = dice((5 + this.x) | 0);
    s.fill(poly(P(w, -10), P(w + sd, sd * 0.2 - 10), P(w + sd, eb), P(w, hh)), C.side, fz - 30, 0.72, 0);
    for (let v = 8; v < hh; v += 12)
      s.ink(poly(P(w, v), P(w + sd, sd * 0.2 + (v * (eb - sd * 0.2)) / hh)), 2, 'rgba(8,8,16,.45)');
    s.fill(poly(P(0, -10), P(w, -10), P(w, hh), P(w / 2, hh + g), P(0, hh)), C.front, fz, 0, 0);
    for (let v = 0; v < hh + g - 12; v += 12) {
      const e = v > hh ? (((v - hh) / g) * w) / 2 : 0,
        y1 = P(0, v);
      s.fill(box(P(e, 0)[0], y1[1] - 12, w - 2 * e, 11, 4), R() < 0.5 ? C.front : C.log, fz, 0, 0.22);
      s.ink(poly(P(e, v), P(w - e, v)), 1.2, 'rgba(8,6,12,.42)');
    }
    for (let i = 0; i < 130; i++) {
      const v = R(0, hh + g * 0.7),
        e = v > hh ? (((v - hh) / g) * w) / 2 : 0,
        u = R(e, w - e - 20),
        l = R(14, 50);
      s.ink(
        poly(P(u, v), P(Math.min(w - e, u + l), v + R(-1, 1))),
        R(2, 6),
        ['rgba(255,190,130,.13)', 'rgba(20,10,40,.20)', 'rgba(70,90,150,.10)', 'rgba(230,120,70,.12)'][i % 4]
      );
    }
    for (let i = 0; i < 60; i++) {
      const t = R(),
        v = R(4, hh - 4),
        y0 = mix(0, sd * 0.2, t) + v;
      s.ink(
        poly(P(w + sd * t, y0), P(Math.min(w + sd, w + sd * t + R(10, 34)), y0 + 5)),
        R(2, 5),
        i % 2 ? 'rgba(10,8,34,.22)' : 'rgba(210,140,90,.12)'
      );
    }
    if (C.trim) {
      s.fill(box(...P(-3, hh), 9, hh + 10), C.trim, fz + 3, -0.1);
      s.fill(box(...P(w - 6, hh), 9, hh + 10), C.trim, fz + 3, 0.1);
    } else
      for (let v = 6; v < hh; v += 12)
        for (const u of [0, w]) {
          s.fill(oval(...P(u, v), 6.4), C.end, fz + 4, 0, 0.1);
          s.ink(oval(...P(u, v), 3.4), 0.8, 'rgba(20,10,5,.5)');
        }
    for (const q of this.sideWin || []) this.sideWindow(s, q);
    for (const q of this.win) this.window(s, q, fz);
    this.shape = roofShape(P, { width: w, side: sd, wall: hh, gable: g });
    const d = this.door;
    s.fill(box(...P(d - 5, 101), 56, 111, 2), C.trim || '#5a4636', fz + 3);
    this.leaf(s, ...P(d, 96), 46, 104, 0);
    if (this.bough) {
      const [x, y] = P(d + 23, 70);
      s.ink(oval(x, y, 8), 5, '#24443a');
      s.wash(oval(x, y + 8, 2.6), '#a8312a');
    }
    s.fill(
      poly(
        P(w * 0.72 + sd * 0.3, hh + g * 0.62),
        P(w * 0.72 + sd * 0.3 + 26, hh + g * 0.62),
        P(w * 0.72 + sd * 0.3 + 26, hh + g + 30),
        P(w * 0.72 + sd * 0.3, hh + g + 30)
      ),
      '#6b5a55',
      fz - 40,
      0.2
    );
    roofShade(s, this.shape);
    this.ch0 = [w * 0.72 + sd * 0.3 + 13, hh + g + 34];
    if (this.skis) {
      const [x, y] = P(this.skis, 0);
      for (const e of [0, 9]) s.ink(path(`M${x + e} ${y}L${x + e + 9} ${y - 104}q1 -7 5 -8`), 3.6, '#c08a4a');
    }
  }
  window(s, [u, v, ww, wh], z) {
    const [x, y] = this.pt(u, v + wh),
      T = this.col.trim || '#8a6a4c';
    s.fill(box(x - 5, y - 5, ww + 10, wh + 10, 2), T, z + 3);
    const g = s.e.createLinearGradient(0, y, 0, y + wh);
    g.addColorStop(0, '#d9822f');
    g.addColorStop(0.55, '#ffc163');
    g.addColorStop(1, '#ffdf98');
    s.fill(box(x, y, ww, wh, 1), '#5a3a1c', z + 2, 0, 0, g);
    const cu = (c, d) => {
      for (const q of [s.a, s.e]) {
        q.fillStyle = c;
        q.fill(d);
      }
    };
    cu('#a04a2a', path(`M${x} ${y}h${ww * 0.3}q-1 ${wh * 0.5} -${ww * 0.3} ${wh * 0.75}z`));
    cu('#a04a2a', path(`M${x + ww} ${y}h-${ww * 0.3}q1 ${wh * 0.5} ${ww * 0.3} ${wh * 0.75}z`));
    if (ww > 30) {
      cu('#5c2f18', path(`M${x + ww * 0.3} ${y + wh}v-9h${ww * 0.4}v9z`));
      for (let i = -3; i < 4; i++)
        cu('#fff6d8', oval(x + ww * (0.5 + i * 0.07), y + wh - 18 + Math.abs(i) * 2.4, 1.3, 2.8));
    }
    s.fill(box(x + ww / 2 - 1.5, y, 3, wh), T, z + 4);
    s.fill(box(x, y + wh * 0.42, ww, 3), T, z + 4);
    s.fill(
      path(`M${x - 8} ${y + wh + 5}q${ww / 2 + 8} -13 ${ww + 16} 0q2 5 -5 5h-${ww + 6}q-7 0 -5 -5z`),
      SNOW,
      z + 10,
      0,
      0.8
    );
  }
  onSide(t, up) {
    // a point on the side wall: how far along it, and how high
    const { side, hh } = this,
      low = side * 0.2 * t,
      high = hh + side * 0.1 * t;
    return this.pt(this.w + side * t, low + ((high - low) * up) / hh);
  }
  spotsToTouch() {
    const [x, y] = this.pt(this.door - 5, 101),
      around = (...points) => {
        const xs = points.map(p => p[0]),
          ys = points.map(p => p[1]),
          left = Math.min(...xs) - 5,
          top = Math.min(...ys) - 5;
        return [left, top, Math.max(...xs) + 5 - left, Math.max(...ys) + 5 - top];
      },
      dark = () => (this.dark = this.dark > 0 ? 0 : 20);
    return [
      { box: [x, y, 56, 111], act: () => this.knock() },
      ...this.win.map(([u, v, w, h]) => ({ box: around(this.pt(u, v), this.pt(u + w, v + h)), act: dark })),
      ...(this.sideWin || []).map(([a, v, len, h]) => ({
        box: around(this.onSide(a, v), this.onSide(a + len, v), this.onSide(a, v + h), this.onSide(a + len, v + h)),
        act: dark
      }))
    ];
  }
  knock() {
    // someone comes out, or looks out if a neighbor is already on the way
    if (!fire('walk', cabins.indexOf(this)) && !this.open) this.peek = 1.6;
  }
  sideWindow(s, [a, v, len, wh]) {
    const Q = (t, up) => this.onSide(t, up),
      b = a + len;
    s.fill(
      poly(Q(a - 0.03, v - 5), Q(b + 0.03, v - 5), Q(b + 0.03, v + wh + 5), Q(a - 0.03, v + wh + 5)),
      this.col.trim || '#8a6a4c',
      this.z - 20,
      0.72
    );
    s.fill(poly(Q(a, v), Q(b, v), Q(b, v + wh), Q(a, v + wh)), '#5a3a1c', this.z - 20, 0.72, 0, '#f3a54a');
    s.fill(
      poly(
        Q((a + b) / 2 - 0.008, v),
        Q((a + b) / 2 + 0.008, v),
        Q((a + b) / 2 + 0.008, v + wh),
        Q((a + b) / 2 - 0.008, v + wh)
      ),
      this.col.trim || '#8a6a4c',
      this.z - 18,
      0.72
    );
  }
  leaf(s, x, y, w, h, open) {
    // the door, swinging toward us
    const q = Math.cos(open * 1.35),
      ww = Math.max(5, w * q),
      dy = Math.sin(open * 1.35) * 9;
    const p = poly([x, y], [x + ww, y - dy * 0.3], [x + ww, y + h + dy], [x, y + h]);
    s.fill(p, this.col.door, this.z + 5, open * 0.6, 0);
    for (let i = 1; i < 4; i++)
      s.ink(poly([x + (ww * i) / 4, y], [x + (ww * i) / 4, y + h + (dy * i) / 4]), 1.2, 'rgba(0,0,0,.4)');
    s.fill(oval(x + ww * 0.84, y + h * 0.55, 2.2), '#d9b36a', this.z + 8);
  }
  roof() {
    const { sheet, z, snow, w, side } = this,
      roll = dice(99 + (this.x | 0));
    roof(sheet, this.shape, { z, snow, trim: this.col.trim }, roll);
    const [x, y] = this.pt(this.ch0[0], this.ch0[1] - 4);
    const cap = 7 + snow * 0.3;
    sheet.fill(
      path(`M${x - 16} ${y + 1}q-3 -${cap * 0.8} 6 -${cap}q10 -5 20 0q9 ${cap * 0.2} 6 ${cap}q-16 5 -32 0z`),
      SNOW,
      z - 38,
      0,
      0.7
    );
    // drifts against the walls, with the door left clear
    const foot = 13 + 4 / this.k; // farther cabins stand deeper
    const drift = (a, b, high, z, side) => bank(sheet, [this.pt(a, foot), this.pt(b, foot)], high, z, roll, side);
    if (this.door > 50) drift(-16, this.door - 12, 20, z + 12);
    if (this.door + 60 < w) drift(this.door + 62, w + 8, 24, z + 12);
    drift(w - 4, w + side + 16, 24, z - 10, 0.3);
  }
  tick(dt) {
    this.peek = Math.max(0, (this.peek || 0) - dt);
    this.open = Math.max(this.ajar || 0, ease(Math.min(1, 1.6 - this.peek, this.peek) * 1.4) * 0.6); // ajar: a neighbor is at the door
    if (this.dark > 0) {
      this.dark -= dt;
      this.lit = Math.max(0.03, this.lit - dt * 5);
    } else this.lit = Math.min(1, this.lit + dt * 0.8);
    this.em = 2.3 * this.lit;
    if (this.slide > 0) {
      this.slide -= dt;
      const { right: c, backRight: er, top: b, backTop: br } = this.shape,
        k = 1 - this.slide / 1.1;
      for (let i = 0; i < 4; i++) {
        const q = Math.random(),
          v = clamp(1 - k + rnd(-0.25, 0.1), 0, 1),
          X = mix(mix(b[0], br[0], q), mix(c[0], er[0], q), v) - this.ox,
          Y = this.oy - mix(b[1], er[1], v),
          x = this.wx(X),
          ex = this.wx(mix(c[0], er[0], q) - this.ox),
          ey = (this.oy - mix(c[1], er[1], q)) * this.k;
        this.carve(x, this.y - Y * this.k, 36 * this.k);
        puff(ex, ey, this.z + 24, 3, 46, 11);
        if (Math.random() < 0.5) dent(ex, this.z + 34, 34 * this.k, -2.6);
      }
      // the last of it goes with the rest, so no crumbs hang along that slope's edges
      if (this.slide <= 0)
        for (const [p, q, up] of [
          [c, er, 0.4],
          [c, er, -0.8], // the icicles
          [b, br, 0.3],
          [b, br, 1.2],
          [br, er, 0.3],
          [b, c, 0.3]
        ])
          for (let t = 0; t <= 1; t += 0.07)
            this.carve(
              this.wx(mix(p[0], q[0], t) - this.ox),
              this.y - (this.oy - mix(p[1], q[1], t) + this.snow * up) * this.k,
              this.snow * 1.9 * this.k
            );
    }
  }
  shed() {
    if (this.slide > 0 || !this.mask.full) return false;
    this.slide = 1.1;
    return true;
  }
  onhit() {
    Math.random() < 0.35 && this.shed();
  }
  extra() {
    if (this.open > 0) {
      const s = this.doorS;
      if (this.doorDrawn !== this.open) {
        this.doorDrawn = this.open;
        s.clear();
        const g = s.e.createLinearGradient(0, 10, 0, 110);
        g.addColorStop(0, '#e08a35');
        g.addColorStop(1, '#ffd58a');
        s.fill(box(6, 10, 46, 104), '#7a4a20', this.z + 4, 0, 0, g);
        this.leaf(s, 6, 10, 46, 104, this.open);
      }
      draw(s, this.wx(this.door + 23), this.y, {
        k: this.k,
        px: 29 / 60,
        py: 106 / 116,
        flip: this.flip,
        sz: this.z,
        clip: 1,
        em: 2.2 * Math.min(1, this.open * 2)
      });
    }
    const [u, v] = this.ch0,
      k = this.k;
    quad('smoke', this.wx(u) - 70 * k, this.y - v * k - 270 * k, 140 * k, 274 * k, q =>
      gl.uniform4f(q.uC, this.x, 0, this.z, 0)
    );
  }
  lights(add, t, fl) {
    for (const q of this.win) {
      const f = fl(q[0] + this.x, 0.05) * this.lit;
      if (f > 0.05)
        add(
          this.wx(q[0] + q[2] / 2),
          (q[1] + q[3] * 0.45) * this.k,
          this.z + 6,
          165 * this.k,
          [2.9 * f, 1.4 * f, 0.5 * f],
          q[2] * 0.5 * this.k,
          q === this.win[0] && this.z > -400 ? 1 : 0
        );
    }
    if (this.open > 0.02)
      add(
        this.wx(this.door + 23),
        44 * this.k,
        this.z + 8,
        230 * this.k,
        [3 * this.open, 1.5 * this.open, 0.55 * this.open],
        24 * this.k
      );
  }
}

/* ---------- The lie of the snow ---------- */
const DICE = new Float64Array(65536).fill(-1); // each corner's number, worked out once: the ground asks for them a million times
const vn = (x, y) => {
  const h = (a, b) => {
      const k = ((b & 255) << 8) | (a & 255);
      if (DICE[k] < 0) {
        const q = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
        DICE[k] = q - Math.floor(q);
      }
      return DICE[k];
    },
    i = Math.floor(x),
    j = Math.floor(y);
  let f = x - i,
    g = y - j;
  f = f * f * (3 - 2 * f);
  g = g * g * (3 - 2 * g);
  return mix(mix(h(i, j), h(i + 1, j), f), mix(h(i, j + 1), h(i + 1, j + 1), f), g) - 0.5;
};
const PATHS = [
  [
    [586, -230],
    [600, -120],
    [760, -70],
    [980, -90],
    [1180, -130],
    [1300, -200],
    [1290, -310]
  ],
  [
    [928, -640],
    [930, -520],
    [900, -300],
    [840, -90]
  ],
  [
    [1560, -540],
    [1540, -420],
    [1420, -250],
    [1290, -150]
  ],
  [
    [700, -90],
    [740, 60],
    [860, 260],
    [900, 560],
    [820, 900],
    [800, 1150]
  ]
];
const near = (x, z) => {
  let m = 1e9;
  for (const p of PATHS)
    for (let i = 1; i < p.length; i++) {
      const [a, b] = p[i - 1],
        [c, d] = p[i],
        u = c - a,
        v = d - b,
        t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1);
      m = Math.min(m, (x - a - u * t) ** 2 + ((z - b - v * t) * 0.8) ** 2);
    }
  return Math.sqrt(m) / scaleAt(z);
};
function ground(x, z) {
  const s = scaleAt(z),
    f = ease((z + 700) / 900);
  let h =
    vn(x / 330, z / 420) * (14 + 34 * f) + vn(x / 120 + 9, z / 170) * (6 + 12 * f) + vn(x / 44, z / 60 + 4) * 3 * s;
  h *= z < -200 ? 0.55 : 1;
  const d = near(x, z) + vn(x / 40, z / 40) * 9;
  h += d < 13 ? -6.5 * s : d < 46 ? mix(-6.5, 3.5, ease((d - 13) / 33)) * s : 3.5 * s * Math.exp(-(d - 46) / 30);
  for (const r of [-124, -96]) h -= 5 * Math.exp(-(((z - r - 6 * Math.sin(x / 210)) / 7) ** 2));
  for (const c of cabins) {
    const X = x < c.x0 ? c.x0 - x : x > c.x1 ? x - c.x1 : 0,
      Z = z > c.z ? z - c.z : z < c.z - 90 ? c.z - 90 - z : 0,
      q = Math.hypot(X, Z),
      k = Math.abs(x - c.wx(c.door + 23)) < 42 * c.k && z > c.z - 20 ? 0.1 : 1;
    h += 19 * c.k * Math.exp(-q / 24) * k;
  }
  // snow gathers around the feet of whatever stands in the open
  for (const [t, side, much = 1] of feet) {
    const X = (x - t.x) / t.k - side,
      Z = (z - t.z) / t.k;
    if (X * X < 4000 && Z * Z < 8000) h += 19 * much * t.k * Math.exp(-(X * X) / 700 - (Z * Z) / 1300);
  }
  for (const t of rails) {
    const X = (x - t.x) / t.k + 242, // from the first post. They stand 61 apart
      Z = (z - t.z) / t.k;
    if (X > -30 && X < 518 && Z * Z < 2500) h += (3 + 7 * Math.cos((X / 61) * Math.PI) ** 2) * Math.exp(-(Z * Z) / 400);
  }
  // and lies level around the candle box, wherever the box ends up
  return mix(h, 17, Math.exp(-(((x - crate.x) / 80) ** 4) - ((z - crate.z) / 45) ** 2));
}

/* ---------- Build ---------- */
function build() {
  R = dice(7);
  far = new Sheet(2080, 340);
  const fell = (y0, pts, col, nx) => {
    let p = `M-10 340L-10 ${y0}`;
    pts.forEach(([x, y], i) => {
      const [px, py] = i ? pts[i - 1] : [-10, y0],
        mx = (px + x) / 2;
      p += `C${mx} ${py} ${mx} ${y} ${x} ${y}`;
    });
    p = path(p + 'L2090 340Z');
    far.fill(p, col, -1000, nx, 0.6);
    far.a.save();
    far.a.clip(p);
    for (let i = 0; i < 260; i++) {
      const x = R(2080),
        y = R(60, 300);
      far.wash(
        oval(x, y, R(16, 80), R(3, 11), R(-0.5, 0.5)),
        ['rgba(40,58,110,.20)', 'rgba(236,240,255,.20)', 'rgba(110,96,160,.14)', 'rgba(60,92,140,.18)'][i % 4]
      );
    }
    far.a.restore();
  };
  fell(
    210,
    [
      [180, 164],
      [330, 178],
      [520, 126],
      [690, 170],
      [860, 84],
      [980, 112],
      [1130, 172],
      [1390, 112],
      [1560, 150],
      [1760, 122],
      [2090, 168]
    ],
    '#a9bad4',
    -0.35
  );
  fell(
    262,
    [
      [330, 226],
      [560, 246],
      [780, 214],
      [1000, 256],
      [1500, 212],
      [1800, 246],
      [2090, 226]
    ],
    '#7f94b6',
    -0.2
  );
  for (let q = 0; q < 3; q++)
    for (let x = -5; x < 2090; x += R(4, 10)) {
      if (q > 1 && x > 860 && x < 1190) continue;
      const hh = R(12, 32) + q * 11 + 8 * Math.sin(x * 0.013 + q),
        y = 291 + q * 5;
      far.fill(
        R() < 0.12
          ? path(`M${x - hh * 0.16} ${y}L${x} ${y - hh * 1.15}L${x + hh * 0.16} ${y}Z`)
          : farPine(x, y + 2, hh, R),
        ['#31465c', '#22384a', '#182b38'][q],
        -960 + q * 30,
        0,
        0.2
      );
      if (R() < 0.6) far.fill(oval(x - hh * 0.05, y - hh * 0.84, hh * 0.13, hh * 0.07), '#93a6c4', -960, -0.3, 0.7);
    }
  const ochre = { front: '#8c3426', log: '#7d2d22', side: '#6d271e', end: '#7a4030', trim: '#d9d0c0', door: '#2f5560' },
    tar = { front: '#6b4a35', log: '#5d3f2d', side: '#4f3526', end: '#a07850', door: '#4d6b46' },
    old = { front: '#7a6450', log: '#6c5746', side: '#594737', end: '#ab8d6b', door: '#8c3426' };
  cabins = [
    new Cabin({
      x: 512,
      z: -250,
      col: ochre,
      door: 36,
      win: [
        [122, 42, 52, 46],
        [92, 134, 26, 28]
      ],
      sideWin: [
        [0.2, 40, 0.22, 44],
        [0.6, 40, 0.22, 44]
      ],
      bough: 1,
      skis: 100,
      snow: 21
    }),
    new Cabin({
      x: 1424,
      z: -330,
      flip: 1,
      col: tar,
      w: 230,
      side: 190,
      gable: 68,
      door: 142,
      win: [[34, 42, 62, 44]],
      sideWin: [[0.3, 40, 0.3, 42]],
      snow: 25
    }),
    new Cabin({
      x: 900,
      z: -650,
      col: old,
      w: 190,
      side: 130,
      gable: 56,
      door: 34,
      win: [[108, 42, 48, 42]],
      snow: 18
    }),
    new Cabin({
      x: 1650,
      z: -560,
      flip: 1,
      col: ochre,
      w: 170,
      side: 120,
      hh: 104,
      gable: 74,
      door: 104,
      win: [[34, 40, 40, 36]],
      snow: 19
    })
  ];
  const sp = [
      pine(210, 430, 11),
      pine(200, 400, 47, { bare: 0.5 }),
      pine(300, 560, 83),
      spruce(210, 460, 29, 0.95),
      pine(360, 800, 57, { bare: 0.6 }),
      pine(320, 760, 83, { bare: 0.6 })
    ],
    bi = [birch(260, 380, 9), birch(240, 360, 77)];
  const T = (x, z, s, k = 1, o = {}) => {
    const t = new Thing({
      sheet: s,
      x,
      z,
      k: k * scaleAt(z),
      flat: 1,
      sink: 12,
      sway: 0.002,
      bend: 0.03,
      flip: ((x * 7) | 0) % 2,
      ...o
    });
    things.push(t);
    return t;
  };
  for (const [x, z, i, k] of [
    [60, -420, 0, 1],
    [200, -520, 1, 1.05],
    [128, -215, 2, 0.92],
    [780, -800, 1, 0.8],
    [700, -700, 0, 0.95],
    [850, -860, 3, 0.8],
    [1120, -760, 1, 1],
    [1200, -700, 3, 1.1],
    [1250, -840, 1, 0.8],
    [1490, -760, 0, 1],
    [1560, -880, 1, 0.9],
    [1790, -600, 2, 0.9],
    [1860, -330, 3, 1.12],
    [1740, -760, 1, 1],
    [20, -700, 0, 1],
    [470, -820, 1, 0.8],
    [560, -760, 3, 0.8],
    [1800, -240, 1, 0.92]
  ])
    T(x, z, sp[i], k);
  T(1095, -520, bi[0], 0.72, { bend: 0.045 });
  T(250, -400, bi[1], 0.8, { bend: 0.045 });
  bigL = T(0, 300, sp[4], 1.12, { bend: 0.02, flip: 0, kin: 'left' });
  bigR = T(1900, 210, sp[5], 1.2, { bend: 0.02, flip: 1, kin: 'right' });
  const trees = things.filter(t => t.z > -450); // only trees so far. The ones farther back are too small for a mound
  store = new Sheet(210, 270, { ss: 1.5, snow: 1 });
  {
    const s = store;
    for (const x of [52, 146]) {
      s.fill(poly([x, 262], [x + 3, 176], [x + 13, 176], [x + 18, 262]), '#6d5642', 0, 0.1);
      s.fill(path(`M${x - 10} 178q18 -10 38 0z`), '#54402f', 0);
    }
    s.fill(box(30, 164, 150, 11, 3), '#5d4937', 0, 0, 0.2);
    s.fill(poly([42, 166], [42, 82], [105, 26], [168, 82], [168, 166]), '#4b392c', 0); // the wall behind the logs
    for (let y = 84; y < 164; y += 11) s.fill(box(40, y, 130, 10, 4), y % 2 ? '#7b624b' : '#6b543f', 0, 0, 0.2);
    s.fill(poly([40, 86], [105, 34], [170, 86]), '#6b543f', 0);
    s.fill(box(86, 104, 38, 58, 2), '#3f3026', 2);
    for (let y = 90; y < 164; y += 11) for (const x of [40, 170]) s.fill(oval(x, y, 5.6), '#a98a68', 4);
    for (let i = 0; i < 9; i++) s.ink(poly([60 + i * 2, 264 - i * 11], [78 + i * 2, 262 - i * 11]), 2.6, '#8f7355');
    s.ink(poly([60, 266], [80, 162]), 3, '#8f7355');
    s.ink(poly([78, 266], [98, 162]), 3, '#8f7355');
    lip(s, gable([18, 96], [105, 25], [192, 96], 6), 15, dice(31));
    s.fill(path('M26 164q80 -12 158 0q0 6 -10 5h-140q-10 0 -8 -5z'), SNOW, 8, 0, 0.8);
    for (const x of [60, 154]) heap(s, x, 262, 46, 13);
  }
  fence = new Sheet(520, 108, { ss: 1.5, snow: 1 });
  {
    R = dice(5);
    const s = fence;
    for (let i = 0; i < 9; i++) {
      const x = 14 + i * 61;
      s.fill(poly([x, 106], [x + R(-3, 3), 26], [x + 8, 26], [x + 8, 106]), '#66503d', 0, 0, 0.1);
      s.fill(oval(x + 4, 26, 8, 6), SNOW, 0, 0, 0.8);
    }
    for (const y of [42, 62]) {
      s.line(path(`M4 ${y + 4}Q260 ${y - 6} 516 ${y + 3}`), 5, '#76604b', 3, 0, 0.2);
      s.line(path(`M8 ${y}Q260 ${y - 10} 512 ${y - 1}`), 3.4, SNOW, 3, 0, 0.8);
    }
  }
  buildParts();
  const O = (sheet, x, z, o) => {
    const t = new Thing({ sheet, x, z, k: scaleAt(z), flat: 1, ...o });
    things.push(t);
    return t;
  };
  O(store, 385, -370, { k: 0.82, sink: 8 });
  rails = [O(fence, 1300, -186, { k: 0.9, sink: 32 }), O(fence, 320, -160, { k: 0.92, sink: 32 })];
  post = O(parts.post, 230, -64, { k: 1.02, sink: 22, solid: 1, fog: 0 });
  board = O(parts.board, 0, -63, {
    k: 1.02,
    px: 153 / 176, // its right edge
    sink: 0,
    solid: 1,
    fog: 0,
    touch: () => api.onnotices && api.onnotices()
  });
  sign = O(parts.sign, 1660, 80, {
    k: 1.08,
    sink: 30,
    solid: 1,
    fog: 0,
    flip: 1,
    px: 150 / 326, // the middle of the board. The sheet runs on to the right for the eave
    touch: () => api.onmap && api.onmap()
  });
  crate = O(parts.crate, 350, 170, { k: 1.1, sink: 12, solid: 1, fog: 0, tray: 1 });
  mail = O(parts.mail, 1380, 170, {
    k: 1.15,
    sink: 16,
    solid: 1,
    fog: 0,
    flip: 1,
    touch: () => api.onmail && api.onmail()
  });
  bouL = O(parts.bough, 0, 420, {
    k: 1,
    px: 0,
    py: 0,
    clip: 0,
    sway: 0.003,
    bend: 0.035,
    fog: 0,
    shadow: false,
    kin: 'left'
  });
  bouR = O(parts.bough, 0, 430, {
    k: 0.9,
    px: 0,
    py: 0,
    clip: 0,
    sway: 0.003,
    bend: 0.035,
    fog: 0,
    flip: 1,
    shadow: false,
    kin: 'right'
  });
  things.push(...cabins);
  // [thing, how far to the side its foot is, how much snow gathers]. The two big pines stand in a thin drift
  feet = [[post, -19], [sign, -61], [sign, 63], [mail, 8], ...trees.map(t => [t, 0, t.z > 0 ? 0.4 : 1])];
  lamps = [
    new Lamp({
      sheet: parts.lamp,
      z: -62,
      k: 1.2,
      py: 12 / 104,
      len: 58,
      grab: 46,
      range: 370,
      color: [3.1, 1.5, 0.48],
      at: () => [post.x + 41 * post.k, 310 * post.k - 22]
    }),
    new Lamp({
      sheet: parts.lamp,
      cast: 0,
      z: 84,
      k: 0.86,
      py: 12 / 104,
      len: 41,
      grab: 34,
      range: 190,
      color: [2.3, 1.1, 0.36],
      at: () => [sign.x - 118 * sign.k, 169 * sign.k - 30]
    })
  ];
}
const lantern = (s, x, y, k = 1, z = 0) => {
  // an old kerosene lantern
  s.through([k, 0, 0, k, x, y], () => {
    s.line(path('M-13 -30C-20 -58 20 -58 13 -30'), 2.2, '#3b3a3d', z);
    s.fill(path('M-10 -34h20l5 10h-30z'), '#4a4344', z, 0, 0.4);
    s.fill(path('M-6 -42h12l2 8h-16z'), '#39363a', z);
    const g = s.e.createRadialGradient(0, -2, 1, 0, -4, 22);
    g.addColorStop(0, '#fff3c8');
    g.addColorStop(0.35, '#ffc766');
    g.addColorStop(1, '#b85c1c');
    s.fill(path('M-13 -24C-19 -8 -17 6 -12 14H12C17 6 19 -8 13 -24Z'), '#7a5526', z, 0, 0, g);
    for (const q of [-15, 15]) s.line(path(`M${q * 0.85} -26Q${q * 1.5} -4 ${q} 16`), 1.8, '#3b3a3d', z);
    s.line(path('M-17 -5H17'), 1.3, '#3b3a3d', z);
    s.fill(path('M-15 14h30l3 14h-36z'), '#4a4344', z, 0, 0.2);
    s.fill(path('M-11 -42q11 -11 22 0q4 5 -2 5h-18q-6 0 -2 -5z'), SNOW, z, 0, 0.8);
  });
};
function buildParts() {
  const post = (parts.post = new Sheet(150, 420, { ss: 1.6, snow: 1 }));
  {
    const s = post;
    s.fill(path('M42 418L48 62L64 60L66 418Z'), '#6a4c36', 0, 0, 0.05);
    for (let i = 0; i < 16; i++) {
      const y = R(80, 400);
      s.ink(path(`M${R(46, 60)} ${y}q2 14 0 ${R(16, 46)}`), 1.1, 'rgba(20,10,5,.4)');
    }
    s.line(path('M56 96H104Q116 96 116 108'), 4.5, '#3b3a3d', 4);
    s.line(path('M58 136L94 98'), 3.4, '#3b3a3d', 3);
    s.fill(path('M38 66Q38 40 56 38Q74 40 73 66Q64 60 56 65Q46 60 38 66Z'), SNOW, 4, 0, 0.8);
    s.fill(path('M66 94q22 -9 42 0q2 4 -4 4h-36q-6 0 -2 -4z'), SNOW, 6, 0, 0.8);
  }
  // The notice board
  const slips = (parts.board = new Sheet(176, 130, { ss: 2.4, snow: 1 }));
  {
    const s = slips,
      roll = dice(29);
    block(s, 14, 26, 136, 92, 9, '#5d4330');
    s.fill(box(21, 33, 122, 78, 1), '#4a3425', -1, 0, 0.05);
    for (const y of [52, 72, 92]) s.ink(path(`M21 ${y}H143`), 1.3, 'rgba(20,10,5,.6)');
    // [x, y, wide, high, how far it is turned, color, lines of writing]
    for (const [x, y, w, h, turn, color, lines] of [
      [26, 38, 30, 36, -0.04, '#ecd9a6', 4],
      [62, 36, 25, 27, 0.06, '#f4efe2', 3],
      [94, 38, 21, 20, -0.07, '#e9d08a', 1],
      [119, 37, 20, 32, 0.05, '#dfe6e6', 4],
      [29, 80, 25, 25, 0.07, '#f4efe2', 3],
      [61, 69, 29, 36, -0.03, '#f6f0de', 5],
      [95, 64, 20, 41, 0.04, '#ecd9a6', 4],
      [120, 77, 19, 25, -0.08, '#e9d08a', 2]
    ])
      s.through([Math.cos(turn), Math.sin(turn), -Math.sin(turn), Math.cos(turn), x, y], () => {
        s.wash(box(1.5, 2.5, w, h), 'rgba(12,6,2,.5)');
        s.fill(box(0, 0, w, h), color, 1, 0, 0.08);
        for (let i = 0; i < lines; i++)
          s.ink(path(`M4 ${9 + i * 6}H${w - 4 - roll(0, 7)}`), i ? 1.1 : 2, 'rgba(60,40,25,.75)');
        s.fill(oval(w / 2, 2.6, 1.9), '#b5382a', 2);
      });
    cap(s, 14, 26, 136, 9, 11, 3, roll);
  }
  // The map board: a little roofed shelter. It is flipped to show its left side, so the map is drawn mirrored.
  const sign = (parts.sign = new Sheet(326, 290, { ss: 1.8, snow: 1 }));
  {
    const s = sign,
      roll = dice(47);
    for (const x of [72, 204]) block(s, x, 84, 17, 202, 17, '#64493a');
    block(s, 60, 84, 174, 122, 20, '#7d5f47', 6);
    s.fill(box(70, 94, 154, 102, 2), '#4b382b', 4, 0, 0.05); // the map sits in a shallow frame
    s.through([-1, 0, 0, 1, 268, 21], () => {
      s.fill(path('M50 78L190 74L194 170L122 173L48 171Z'), '#e6d2a4', 7, 0, 0.05);
      s.ink(path('M56 84L184 80L188 164L54 166Z'), 1, '#8a6436');
      const ink = '#7a5a34';
      for (const d of [
        'M66 98q12 -8 22 -2q8 6 2 14q-8 4 -8 12q-8 -4 -8 -12q-10 -4 -8 -12z',
        'M84 126q10 -2 12 6q-2 14 -9 22q-6 -8 -5 -16z',
        'M112 94q10 -7 16 0l-4 10q-10 2 -12 -10z',
        'M112 112q14 -4 20 4q0 14 -10 26q-6 -10 -6 -16q-8 -4 -4 -14z',
        'M132 92q26 -9 44 2q4 12 -8 16q-2 8 -8 12q-6 -8 -12 -8q-12 -2 -16 -22z',
        'M160 136q12 -5 16 4q-6 8 -14 5z'
      ])
        s.wash(path(d), 'rgba(122,90,52,.62)');
      s.ink(oval(74, 152, 8), 1, ink);
      s.ink(path('M74 141V163M63 152H85'), 1, ink);
      s.wash(oval(140, 95, 3.6), '#b0342a');
      s.ink(path('M140 95Q118 118 98 104'), 1.2, 'rgba(176,52,42,.8)');
      for (const p of [
        [54, 81],
        [186, 78],
        [190, 167],
        [52, 168]
      ])
        s.fill(oval(...p, 2.4), '#c9b27c', 9);
    });
    const shape = roofShape((u, v) => [52 + u, 284 - v], { width: 180, side: 46, wall: 206, gable: 48, overhang: 15 });
    s.fill(poly([52, 82], [142, 32], [232, 82], [232, 92], [52, 92]), '#5d4636', 10, 0, 0.05);
    for (const y of [50, 64, 78])
      s.ink(path(`M${142 - (y - 32) * 1.8} ${y}H${142 + (y - 32) * 1.8}`), 1.4, 'rgba(20,10,5,.5)');
    roofShade(s, shape);
    roof(s, shape, { z: 14, snow: 17, trim: '#54402f' }, roll);
    cap(s, 60, 207, 170, 10, 5, 8, roll);
    s.line(path('M246 113H262Q268 113 268 123'), 3.4, '#3b3a3d', 0); // the lantern's arm
  }
  const crate = (parts.crate = new Sheet(130, 92, { ss: 1.8, snow: 1 }));
  {
    const s = crate;
    block(s, 14, 50, 84, 42, 32, '#7d5f47', 0, 2.6);
    s.fill(poly([21, 48.5], [39, 38.5], [114, 38.5], [96, 48.5]), '#2a1c16', -8); // open at the top
    for (const row of [0, 1])
      for (let i = 0; i < 4; i++) {
        const x = (row ? 27 : 42) + i * 17,
          y = 8 + ((i * 3 + row) % 4) * 3 + row * 7,
          foot = row ? 48 : 43;
        s.fill(box(x, y, 8.4, foot - y, 2), '#f1e6cd', row * 6 - 14, 0, 0.1);
        s.wash(box(x + 5.4, y, 3, foot - y, 1), 'rgba(60,40,30,.22)');
        s.ink(path(`M${x + 4.2} ${y}v-5`), 1.4, '#4a3a2c');
      }
    s.ink(path('M14 64H98M14 78H98'), 1.6, 'rgba(20,10,5,.55)');
    s.ink(path('M98 64L122 49.5M98 78L122 62'), 1.6, 'rgba(20,10,5,.55)');
    for (const x of [14, 90]) s.fill(box(x, 50, 8, 42), '#664b38', 2);
    // a little snow on the rim
    s.line(path('M16 48L38 36.5M112 36.5H122'), 3, SNOW, -14, -0.2, 0.8);
    const rim = (from, to, z, side) => ({ line: [from, to], z, side, sag: 0.2 });
    lip(s, [rim([98, 50], [122, 37], -4, 0.5), rim([12, 51], [98, 51], 4, 0)], 4.5, dice(61));
    s.ink(path('M56 59c5 6 5 10 0 12c-5 -2 -5 -6 0 -12z'), 1.8, '#e6c48a');
  }
  {
    // The village mailbox, with the sticker waiting in the slot. Flipped, like the board.
    const s = (parts.mail = new Sheet(150, 226, { ss: 2.2, snow: 1 }));
    block(s, 54, 100, 17, 122, 17, '#6a4c36');
    for (let i = 0; i < 9; i++) {
      const y = R(124, 210);
      s.ink(path(`M${R(57, 68)} ${y}q2 8 0 ${R(8, 22)}`), 1, 'rgba(20,10,5,.4)');
    }
    block(s, 32, 26, 62, 90, 42, '#d9741c');
    s.ink(box(38, 58, 50, 52, 3), 1.4, 'rgba(70,24,4,.55)'); // the door the postman opens
    s.ink(path('M39.5 109V59.5H87'), 1, 'rgba(255,214,150,.4)');
    s.fill(box(39, 47, 48, 7, 1), '#2a1b12', 0);
    s.fill(path('M50 48L52 73L77 71L75 48Z'), '#f1e6cb', 5, 0, 0.1);
    s.wash(oval(64, 61, 8), '#b5382a');
    s.wash(oval(64, 61, 5.2), '#1f4a63');
    s.fill(poly([38, 38], [88, 38], [90, 49], [36, 49]), '#8e9499', 6, 0, 0.45); // the metal flap over the slot, tilted out
    s.ink(path('M36 50.5H90'), 2, 'rgba(20,8,4,.6)');
    s.ink(path('M48 82h30v20h-30zM48 82l15 11l15 -11'), 2.4, '#4a2a12');
    cap(s, 32, 26, 62, 42, 14, 6, dice(53));
  }
  parts.candle = new Sheet(40, 66, { ss: 2 });
  {
    const s = parts.candle;
    s.fill(box(12, 24, 16, 40, 3), '#f3e4c4', 0, 0, 0.1, '#8a3f12');
    s.fill(path('M12 27q4 5 5 14q2 -8 4 -12q3 3 7 -2v-2h-16z'), '#fff4d8', 0, 0, 0.1, '#c06a24');
    s.ink(path('M20 25v-6'), 1.6, '#2a1a10');
    const g = s.e.createLinearGradient(0, 2, 0, 24);
    g.addColorStop(0, '#ffb347');
    g.addColorStop(0.6, '#fff1c0');
    g.addColorStop(1, '#ff9a30');
    s.fill(path('M20 1C28 11 27 22 20 23C13 22 12 11 20 1Z'), '#ffd98a', 4, 0, 0, g);
  }
  parts.ghost = new Sheet(44, 44, { ss: 1.5 });
  {
    const s = parts.ghost;
    s.a.setLineDash([5, 5]);
    s.line(oval(22, 22, 19), 2.2, '#ffe2b0', 0, 0, 0, '#a06a30');
    s.a.setLineDash([]);
  }
  parts.face = new Sheet(120, 120, { ss: 2 });
  {
    const s = parts.face,
      c = '#17181c';
    for (const x of [40, 80]) {
      s.fill(oval(x, 48, 6.6, 7.6), c, 0, 0, 0.3);
      s.wash(oval(x - 2, 45, 1.9), 'rgba(255,255,255,.8)');
    }
    for (const [x, y] of [
      [34, 76],
      [42, 84],
      [53, 88.5],
      [65, 89],
      [77, 85],
      [85, 77]
    ])
      s.fill(oval(x, y, 3.5), c, 0, 0, 0.3);
    s.wash(oval(30, 66, 8, 5), 'rgba(226,120,100,.22)');
    s.wash(oval(90, 66, 8, 5), 'rgba(226,120,100,.22)');
  }
  parts.nose = new Sheet(64, 28, { ss: 2 });
  {
    const s = parts.nose;
    s.fill(path('M4 5Q14 0 26 6L62 17Q40 24 12 24Q0 22 4 5Z'), '#d9702b', 0, 0, 0.25);
    s.wash(path('M6 16Q22 24 50 18Q30 25 12 24Q4 22 6 16Z'), 'rgba(110,40,10,.35)');
    for (const [x, a] of [
      [14, 6],
      [24, 9],
      [34, 11]
    ])
      s.ink(path(`M${x} ${a}q3 3 2 6`), 1, 'rgba(120,45,12,.6)');
  }
  parts.lamp = new Sheet(64, 104, { ss: 2.4 });
  lantern(parts.lamp, 32, 66, 1, 0);
  parts.arm = new Sheet(96, 80, { ss: 2 });
  {
    const s = parts.arm;
    for (const [d, w] of [
      ['M94 64Q60 56 36 34Q24 24 8 20', 5],
      ['M36 34Q30 18 32 4', 3.4],
      ['M24 26Q12 30 4 38', 3],
      ['M58 49Q50 60 40 64', 2.6]
    ])
      s.line(path(d), w, '#4a3426', 0, 0, 0.2);
    s.line(path('M88 60Q58 51 38 32'), 2.2, SNOW, 2, 0, 0.85);
  }
  parts.buttons = new Sheet(24, 90, { ss: 2 });
  for (const y of [14, 42, 70]) parts.buttons.fill(oval(12, y, 5.4), '#17181c', 0, 0, 0.3);
  parts.scarf = new Sheet(140, 110, { ss: 2 });
  {
    const s = parts.scarf;
    s.fill(path('M88 26L104 100L78 104L72 30Z'), '#96301f', 0, 0, 0.1);
    for (let i = 0; i < 4; i++)
      s.ink(path(`M${77 + i * 1.4} ${46 + i * 15}l${20} -3`), 4, i % 2 ? '#e8d9b8' : '#2f5560');
    for (let i = 0; i < 6; i++) s.ink(path(`M${80 + i * 4.4} ${103 - i * 0.7}v7`), 2, '#96301f');
    s.fill(path('M18 14Q70 40 122 14Q130 24 124 36Q70 60 16 36Q10 24 18 14Z'), '#ab3a26', 2, 0, 0.25);
    for (const x of [34, 58, 84, 108])
      s.ink(path(`M${x} ${x < 60 ? 22 + (x - 34) * 0.25 : 28 - (x - 84) * 0.2}q2 10 0 20`), 4, '#e8d9b8');
  }
  const knit = new Sheet(130, 100, { ss: 2 });
  {
    const s = knit;
    s.fill(path('M20 72C16 24 44 14 65 14C86 14 114 24 110 72Z'), '#2f5f6e', 0, 0, 0.35);
    for (let x = 28; x < 106; x += 11)
      s.ink(path(`M${x} 70Q${65 + (x - 65) * 0.85} 38 ${65 + (x - 65) * 0.4} 17`), 1.4, 'rgba(0,20,30,.35)');
    s.ink(path('M21 54Q65 40 109 54'), 5, '#e8d9b8');
    s.fill(box(14, 64, 102, 20, 9), '#e2d5b8', 4, 0, 0.25);
    for (let x = 22; x < 112; x += 8) s.ink(path(`M${x} 67v14`), 1.4, 'rgba(90,60,30,.35)');
    s.fill(oval(65, 12, 13), '#e2d5b8', 4, 0, 0.4);
  }
  const felt = new Sheet(150, 100, { ss: 2 });
  {
    const s = felt;
    s.fill(path('M38 74L42 18Q75 8 108 18L112 74Z'), '#2b2a30', 0, 0, 0.1);
    s.fill(path('M39 60L38 76H112L111 60Q75 70 39 60Z'), '#96301f', 2);
    s.fill(path('M10 76Q75 58 140 76Q144 88 130 87Q75 80 20 87Q6 88 10 76Z'), '#34333a', 6, 0, 0.5);
    s.fill(path('M44 18Q75 2 106 18Q76 22 44 18Z'), SNOW, 4, 0, 0.85);
  }
  const rider = new Sheet(150, 110, { ss: 2 });
  {
    const s = rider;
    s.fill(path('M28 66C24 26 50 12 75 12C100 12 126 26 122 66Z'), '#6f4a33', 0, 0, 0.3);
    for (const d of [-1, 1])
      s.fill(
        path(`M${75 + d * 42} 56Q${75 + d * 66} 66 ${75 + d * 58} 98Q${75 + d * 44} 110 ${75 + d * 38} 78Z`),
        '#8a6a50',
        4,
        d * 0.4,
        0.1
      );
    s.fill(
      path('M22 62Q24 46 40 48Q75 40 110 48Q126 46 128 62Q126 80 110 76Q75 70 40 76Q24 80 22 62Z'),
      '#a58467',
      6,
      0,
      0.3
    );
    for (let i = 0; i < 46; i++) {
      const x = R(28, 122),
        y = R(50, 74);
      s.ink(path(`M${x} ${y}l${R(-3, 3)} ${R(4, 8)}`), 1.1, i % 2 ? 'rgba(60,35,20,.4)' : 'rgba(255,235,205,.35)');
    }
  }
  parts.hats = [knit, felt, rider];
  parts.bough = boughs(560, 380, 31, [
    [-10, 60, 235, 235, 12],
    [-10, 10, 285, 104, 14],
    [60, -20, 330, 30, 12]
  ]);
}

/* ---------- Visitors ---------- */
const tmp = {},
  sheet = (n, w, h) => (tmp[n] ||= new Sheet(w, h, { ss: 1.6, live: 1 }));
class Actor extends Thing {
  constructor(o) {
    super({ flat: 1, clip: 1, sink: 2, fog: 0.5, hop: 0, tone: 0.14, ...o }); // dark enough to stand out against a lit window
  }
  solidAt(x, y) {
    const w = this.hitW * this.k,
      h = this.hitH * this.k;
    return Math.abs(x - this.x) < w && y > this.y - h && y < this.y;
  }
  draw() {
    this.paint(world.time);
    super.draw();
  }
}
function person(s, t, look) {
  // walks to the right; feet at (70,140)
  s.clear();
  const st = Math.sin(t * 7),
    bob = Math.abs(Math.cos(t * 7)) * 2.4,
    y = -bob,
    leg = (a, c) => {
      const kx = 66 + a * 9,
        fx = 66 + a * 19,
        fy = 136 - Math.max(0, a * (c ? 1 : -1)) * 5;
      s.line(path(`M66 ${96 + y}Q${kx + 3} ${114 + y} ${fx} ${fy}`), 10, look.trouser, 0, 0.1);
      s.fill(path(`M${fx - 6} ${fy - 6}h11q8 3 9 9h-21z`), '#4a3426', 2, 0, 0.2);
    };
  leg(-st, 0);
  s.line(path(`M64 ${64 + y}Q${58 + st * 8} ${78 + y} ${58 + st * 14} ${90 + y}`), 9, look.coatD, 0, -0.2);
  s.fill(oval(58 + st * 14, 91 + y, 5), look.mitten, 0);
  leg(st, 1);
  s.fill(
    path(`M52 ${60 + y}Q66 ${48 + y} 79 ${60 + y}L83 ${101 + y}Q66 ${107 + y} 48 ${101 + y}Z`),
    look.coat,
    2,
    0.15,
    0.1
  );
  s.ink(path(`M71 ${58 + y}Q74 ${80 + y} 75 ${102 + y}M54 ${84 + y}l12 2`), 1.6, 'rgba(0,0,0,.35)');
  s.fill(oval(57, 53 + y, 10, 8), look.coatD, 1, -0.3, 0.2); // the hood, down
  s.fill(oval(68, 40 + y, 12, 13), '#d9a17c', 2, 0.2, 0, '#3a2012'); // a face catches its own lantern
  s.fill(path(`M79 ${39 + y}q5 3 0 6z`), '#d9a17c', 2, 0.5, 0, '#3a2012');
  s.wash(oval(75, 38 + y, 1.6), '#20150f');
  s.fill(
    path(`M54 ${54 + y}Q68 ${62 + y} 82 ${53 + y}L82 ${60 + y}Q68 ${68 + y} 54 ${61 + y}Z`),
    look.scarf,
    4,
    0,
    0.1
  );
  s.fill(
    path(
      `M58 ${58 + y}Q${40 - st * 3} ${62 + y} ${32} ${70 + y + st * 3}L${34} ${77 + y + st * 3}Q48 ${70 + y} 60 ${66 + y}Z`
    ),
    look.scarf,
    1,
    -0.3
  );
  s.fill(path(`M54 ${36 + y}C54 ${18 + y} 80 ${16 + y} 82 ${35 + y}Q68 ${30 + y} 54 ${36 + y}Z`), look.hat, 4, 0, 0.4);
  s.ink(path(`M54 ${35 + y}Q68 ${29 + y} 82 ${34 + y}`), 5, 'rgba(0,0,0,.22)');
  s.line(path(`M72 ${64 + y}Q84 ${76 + y} 96 ${78 + y}`), 9, look.coatD, 5, 0.3);
  s.fill(oval(97, 78 + y, 5), look.mitten, 6);
  lantern(s, 99, 104 + y + st * 1.4, 0.5, 6);
  return s;
}
// Plain modern winter clothes. No banded hems or trims: next to a reindeer they would imitate Sámi dress.
const LOOKS = [
  { coat: '#4f5f49', coatD: '#3e4c3a', mitten: '#2e2b2c', scarf: '#8f8a80', hat: '#a8762f', trouser: '#2c2a30' },
  { coat: '#8a6a34', coatD: '#6f5428', mitten: '#3a3330', scarf: '#4c5358', hat: '#3f4a50', trouser: '#34302c' },
  { coat: '#5a5560', coatD: '#47434d', mitten: '#6d4a32', scarf: '#7c8a72', hat: '#6f7a5c', trouser: '#2a2a33' }
];
function walker(from) {
  const D = cabins;
  let a = from ?? (Math.random() * D.length) | 0,
    b;
  do b = (Math.random() * D.length) | 0;
  while (b === a);
  const A = D[a],
    B = D[b];
  if (A.open || B.open) return;
  const look = LOOKS[(Math.random() * 3) | 0];
  const p = c => ({ x: c.wx(c.door + 23), z: c.z + 6 }),
    s0 = p(A),
    s3 = p(B),
    out = 110,
    P = [s0, { x: s0.x, z: s0.z + out }, { x: s3.x, z: s3.z + out }, s3],
    len = i => Math.hypot(P[i + 1].x - P[i].x, (P[i + 1].z - P[i].z) * 0.7),
    T = [len(0), len(1), len(2)],
    sp = 62,
    tot = (T[0] + T[1] + T[2]) / sp;
  let last = 0,
    al = 0,
    foot = 1,
    w = -0.8,
    stop = 0,
    dir = 1;
  const me = new Actor({
    sheet: sheet('person', 150, 146),
    x: s0.x,
    z: s0.z,
    px: 66 / 150,
    py: 140 / 146,
    hitW: 26,
    hitH: 128
  });
  me.paint = t => person(me.sheet, stop > 0 ? 0 : t, look);
  me.touch = () => {
    stop = 1.4;
    me.hop = 1;
  };
  me.onhit = () => {
    stop = 2;
    me.hop = 1;
  };
  return {
    step(t, dt) {
      if (stop > 0) stop -= dt;
      else w += dt;
      me.hop = Math.max(0, me.hop - dt * 1.6);
      const d = clamp(w * sp, 0, tot * sp),
        t0 = w + 0.8;
      A.ajar = t0 < 0.8 ? ease(t0 / 0.8) : ease(1 - (w - 1.5) / 0.8);
      B.ajar = w > tot - 2.1 ? (w < tot + 0.3 ? ease((w - tot + 2.1) / 0.8) : ease(1 - (w - tot - 0.3) / 0.8)) : 0;
      let q = d,
        i = 0;
      while (i < 2 && q > T[i]) q -= T[i++];
      const u = clamp(q / T[i], 0, 1),
        ox = me.x,
        m = P[i],
        n = P[i + 1];
      let nx = mix(m.x, n.x, u),
        nz = mix(m.z, n.z, u);
      if (i === 1) nz += Math.sin(u * Math.PI) * 50;
      const e = w < 0.1 ? 1 : Math.min(1, dt * 7);
      me.x = mix(me.x, nx, e);
      me.z = mix(me.z, nz, e);
      if (Math.abs(me.x - ox) > 0.05) dir = me.x > ox ? 1 : -1;
      al = clamp(w * 4, 0, 1) * clamp((tot + 0.35 - w) * 4, 0, 1);
      me.flip = dir < 0 ? 1 : 0;
      me.k = scaleAt(me.z) * 0.82;
      me.em = 3 * al;
      me.up = Math.max(0, surf(me.x, me.z)) + Math.sin(me.hop * Math.PI) * 16;
      if (w > 0 && w < tot && d - last > 15) {
        last = d;
        foot = -foot;
        footprint(me.x + (i === 1 ? 0 : foot * 4), me.z + (i === 1 ? foot * 7 : 0), 4);
      }
      if (w > tot + 1.2) {
        A.ajar = B.ajar = 0;
        return false;
      }
    },
    lights(add) {
      if (al > 0.1)
        add(me.x + dir * 26 * me.k, 36 * me.k + me.up, me.z + 4, 150 * me.k, [1.2 * al, 0.6 * al, 0.21 * al]);
    },
    things: () => (al > 0.05 ? [me] : [])
  };
}
function deer(s, x, y, t, k) {
  // trotting reindeer, hooves on y
  s.through([k, 0, 0, k, x, y], () => {
    const bob = Math.sin(t * 2) * 2,
      B = -66 + bob;
    const leg = (hx, ph, c, z) => {
      const a = Math.sin(t + ph),
        l = Math.max(0, Math.cos(t + ph));
      const kx = hx + a * 10 + l * 5,
        ky = B + 36 - l * 5,
        fx = hx + a * 23 - l * 6,
        fy = -l * 13;
      s.line(path(`M${hx} ${B + 10}L${kx} ${ky}L${fx} ${fy}`), 6.4, c, z);
      s.line(path(`M${fx - 1} ${fy - 1}h5`), 5, '#1e1712', z);
    };
    leg(-34, 0, '#4b3b30', -4);
    leg(26, Math.PI, '#4b3b30', -4);
    s.fill(
      path(
        `M-48 ${B - 8}Q-46 ${B - 24} -20 ${B - 22}Q8 ${B - 18} 28 ${B - 24}Q44 ${B - 34} 52 ${B - 44}L66 ${B - 38}Q58 ${B - 12} 42 ${B + 8}Q18 ${B + 18} -14 ${B + 14}Q-42 ${B + 14} -48 ${B - 8}Z`
      ),
      '#7d6552',
      0,
      0,
      0.3
    );
    s.fill(
      path(`M40 ${B - 30}Q50 ${B - 42} 56 ${B - 42}L68 ${B - 36}Q64 ${B - 14} 46 ${B + 6}Q36 ${B - 6} 40 ${B - 30}Z`),
      '#d8cbb8',
      2,
      0.3,
      0.1
    );
    s.fill(path(`M-50 ${B - 12}q-7 4 -4 14q6 -2 8 -8z`), '#e6dccb', 1);
    s.wash(path(`M-30 ${B + 10}Q0 ${B + 18} 24 ${B + 10}Q0 ${B + 14} -30 ${B + 10}Z`), 'rgba(230,220,200,.5)');
    s.fill(
      path(`M52 ${B - 46}Q60 ${B - 56} 70 ${B - 50}L88 ${B - 38}Q92 ${B - 32} 86 ${B - 29}Q72 ${B - 28} 60 ${B - 32}Z`),
      '#6b5443',
      3,
      0.2,
      0.2
    );
    s.fill(oval(88, B - 34, 3), '#241a15', 4);
    s.wash(oval(70, B - 44, 1.7), '#120c08');
    s.fill(path(`M56 ${B - 50}q-10 -4 -12 -2q3 7 12 6z`), '#6b5443', 3);
    for (const [o, c] of [
      [-3, '#9c8468'],
      [3, '#cdb692']
    ]) {
      s.line(
        path(`M${60 + o} ${B - 52}C${46 + o} ${B - 72} ${40 + o} ${B - 92} ${58 + o} ${B - 112}`),
        3.4,
        c,
        2 + o,
        0,
        0.2
      );
      for (const e of [
        `M${47 + o} ${B - 78}q-8 -8 -8 -18`,
        `M${46 + o} ${B - 90}q12 -4 18 -14`,
        `M${60 + o} ${B - 56}q12 -6 20 -16M${72 + o} ${B - 64}q6 0 10 -2`,
        `M${51 + o} ${B - 102}q-6 -6 -4 -14`
      ])
        s.line(path(e), 2.5, c, 2 + o, 0, 0.2);
    }
    leg(-26, Math.PI, '#5d4a3c', 4);
    leg(34, 0, '#5d4a3c', 4);
    s.line(path(`M36 ${B - 27}Q45 ${B - 6} 36 ${B + 13}`), 7.5, '#4a3c33', 5);
    s.line(path(`M-2 ${B - 22}Q4 ${B - 4} -2 ${B + 15}`), 3, '#4a3c33', 5);
    s.line(path(`M56 ${B - 34}Q68 ${B - 38} 74 ${B - 30}`), 2.6, '#4a3c33', 5);
    s.line(path(`M66 ${B - 50}L70 ${B - 32}`), 2.2, '#4a3c33', 5);
  });
}
function sleigh() {
  const s = sheet('sleigh', 470, 190),
    dir = Math.random() < 0.5 ? 1 : -1,
    v = world.view,
    z = -108;
  let last = 0;
  const rider = LOOKS[(Math.random() * 3) | 0],
    me = new Actor({
      sheet: s,
      x: dir > 0 ? v.x - 260 : v.x + v.w + 260,
      z,
      k: 0.92,
      sink: 6,
      py: 1,
      hitW: 200,
      hitH: 120,
      flip: dir < 0 ? 1 : 0,
      em: 3
    });
  const paint = t => {
    s.clear();
    const y = 182,
      j = Math.sin(t * 11) * 0.8;
    deer(s, 352, y, t * 7.2, 0.98);
    s.line(path(`M384 ${y - 72}L186 ${y - 27}`), 4.4, '#77634e', -2);
    s.line(path(`M390 ${y - 60}L180 ${y - 20}`), 5, '#978066', 6);
    s.line(path(`M416 ${y - 98}Q270 ${y - 84} 148 ${y - 78}`), 1.7, '#5a4a3c', 2);
    s.line(path(`M22 ${y - 3}H170Q198 ${y - 3} 200 ${y - 30}`), 5, '#8d7862', 0, 0, 0.2);
    for (const q of [48, 100, 150]) s.line(path(`M${q} ${y - 4}V${y - 26 + j}`), 4, '#6b5846', 0);
    s.fill(
      path(
        `M14 ${y - 84 + j}L24 ${y - 87 + j}L46 ${y - 40 + j}H176L192 ${y - 50 + j}L197 ${y - 45 + j}L180 ${y - 23 + j}H36Z`
      ),
      '#8a7560',
      3,
      0,
      0.15
    );
    s.ink(path(`M42 ${y - 32 + j}H186M24 ${y - 70 + j}l9 -3M30 ${y - 54 + j}l9 -3`), 1.6, 'rgba(30,20,14,.55)');
    s.fill(
      path(`M92 ${y - 92 + j}Q110 ${y - 108 + j} 126 ${y - 92 + j}L134 ${y - 46 + j}H86Z`),
      rider.coat,
      3,
      0.1,
      0.1
    );
    s.line(path(`M116 ${y - 86 + j}Q130 ${y - 72 + j} 146 ${y - 78 + j}`), 9, rider.coatD, 5, 0.2);
    s.fill(oval(148, y - 78 + j, 5), rider.mitten, 6);
    s.fill(oval(112, y - 108 + j, 11, 12), '#d9a17c', 3, 0.2, 0, '#3a2012');
    s.wash(oval(118, y - 110 + j, 1.5), '#20150f');
    s.fill(
      path(
        `M96 ${y - 112 + j}C96 ${y - 130 + j} 124 ${y - 132 + j} 125 ${y - 113 + j}Q110 ${y - 118 + j} 96 ${y - 112 + j}Z`
      ),
      rider.hat,
      5,
      0,
      0.4
    );
    s.ink(path(`M97 ${y - 113 + j}Q111 ${y - 119 + j} 125 ${y - 114 + j}`), 5, 'rgba(0,0,0,.22)');
    s.fill(
      path(
        `M97 ${y - 99 + j}Q112 ${y - 91 + j} 125 ${y - 99 + j}L126 ${y - 91 + j}Q112 ${y - 83 + j} 97 ${y - 91 + j}Z`
      ),
      rider.scarf,
      5
    );
    s.fill(
      path(`M44 ${y - 50 + j}Q46 ${y - 74 + j} 64 ${y - 74 + j}Q86 ${y - 72 + j} 88 ${y - 48 + j}Z`),
      '#a98a5c',
      2,
      0,
      0.3
    );
    s.ink(path(`M62 ${y - 74 + j}Q60 ${y - 60 + j} 64 ${y - 48 + j}`), 2, '#6d5230');
    s.fill(
      path(
        `M84 ${y - 58 + j}Q120 ${y - 66 + j} 160 ${y - 54 + j}L158 ${y - 42 + j}Q120 ${y - 40 + j} 84 ${y - 44 + j}Z`
      ),
      '#cbbba2',
      6,
      0,
      0.4
    );
    s.line(path(`M184 ${y - 60 + j}V${y - 106 + j}H196`), 3, '#3b3a3d', 3);
    lantern(s, 198, y - 74 + j + Math.sin(t * 6) * 1.5, 0.62, 6);
  };
  me.paint = paint;
  let boost = 0;
  me.touch = () => {
    boost = 1;
  };
  me.onhit = () => {
    boost = 1;
  };
  return {
    step(t, dt) {
      boost = Math.max(0, boost - dt * 0.35);
      me.x += dir * (112 + 130 * boost) * dt;
      me.up = surf(me.x, z) * 0.6 + 3;
      if (Math.abs(me.x - last) > 14) {
        last = me.x;
        const X = me.x - dir * 130;
        dent(X, z + 12, 8, 4, 0.4, 14);
        dent(X, z - 16, 8, 4, 0.4, 14);
        puff(me.x + dir * 90, 6, z, (1 + boost * 4) | 0, 50, 5);
      }
      if (dir > 0 ? me.x > world.view.x + world.view.w + 280 : me.x < world.view.x - 280) return false;
    },
    lights(add) {
      add(me.x + dir * (-235 + 198) * 0.92, 74 * 0.92, z + 4, 250, [1.5, 0.75, 0.26]);
    },
    things: () => [me]
  };
}
function fox() {
  const s = sheet('fox', 120, 64),
    dir = Math.random() < 0.5 ? 1 : -1,
    z = -410,
    v = world.view;
  let stop = rnd(0.3, 0.7) * v.w + v.x,
    wait = 0,
    waited = 0,
    ph = 0,
    run = 0;
  const me = new Actor({
      sheet: s,
      x: dir > 0 ? v.x - 50 : v.x + v.w + 50,
      z,
      k: 0.78,
      hitW: 50,
      hitH: 52,
      flip: dir < 0 ? 1 : 0
    }),
    x = 0;
  const bolt = () => {
    run = 1;
    wait = 0;
    waited = 1;
  };
  me.touch = bolt;
  me.onhit = bolt;
  me.paint = () => {
    s.clear();
    const y = 58,
      c = '#b8572a',
      still = wait > 0,
      up = still ? -9 : 0,
      leg = (a, p, d) => {
        const q = still ? 0 : Math.sin(ph + p) * 8;
        s.line(path(`M${a} ${y - 18}L${a + q} ${y - 1}`), 3.6, d ? '#4d2415' : '#35190f', 0);
      };
    leg(42, 0);
    leg(70, 3.1);
    s.fill(
      path(`M36 ${y - 22}Q14 ${y - 34 + (still ? 14 : Math.sin(ph * 0.5) * 3)} 3 ${y - 16}Q18 ${y - 6} 38 ${y - 16}Z`),
      c,
      0,
      -0.2,
      0.3
    );
    s.fill(oval(6, y - 16, 5, 4), '#efe6d8', 1);
    s.fill(
      path(
        `M34 ${y - 22}Q54 ${y - 32} 76 ${y - 27}L84 ${y - 34 + up}L88 ${y - 24}Q80 ${y - 12} 66 ${y - 13}Q46 ${y - 10} 34 ${y - 14}Z`
      ),
      c,
      1,
      0,
      0.35
    );
    s.fill(
      path(
        `M78 ${y - 36 + up}L80 ${y - 47 + up}L86 ${y - 39 + up}L92 ${y - 47 + up}L94 ${y - 36 + up}L108 ${y - 28 + up}Q98 ${y - 22 + up} 84 ${y - 24 + up}Z`
      ),
      c,
      2,
      0.1,
      0.3
    );
    s.wash(path(`M92 ${y - 27 + up}L107 ${y - 28 + up}Q98 ${y - 22 + up} 86 ${y - 24 + up}Z`), '#efe6d8');
    s.wash(oval(107, y - 28 + up, 1.8), '#1a0f0a');
    s.wash(oval(94, y - 32 + up, 1.3), '#1a0f0a');
    leg(48, 3.1, 1);
    leg(76, 0, 1);
  };
  return {
    step(t, dt) {
      const go = wait <= 0;
      if (!waited && (me.x - stop) * dir > 0) {
        waited = 1;
        wait = 2.6;
      }
      if (wait > 0) wait -= dt;
      me.up = Math.max(0, surf(me.x, z));
      if (go) {
        me.x += dir * (74 + run * 130) * dt;
        ph += dt * (13 + run * 10);
        if (Math.random() < dt * 7) footprint(me.x, z, 3);
      }
      if (dir > 0 ? me.x > v.x + v.w + 60 : me.x < v.x - 60) return false;
    },
    things: () => [me]
  };
}
let swell = 0,
  star = null;

/* ---------- The sticker, in the style of an old luggage label ---------- */
const sticker = () => {
  const C = '#f6e9cb',
    N = '#14304f',
    B = '#b5382a',
    // a pine: orange trunk, three clouds of needles, snow on each
    tr = (x, y, h, c = '#173b45') =>
      `<path d="M${x} ${y}V${y - h * 0.8}" stroke="#8a4f33" stroke-width="${h * 0.055}"/>` +
      [
        [0.13, 0.52, 0.2],
        [-0.12, 0.66, 0.21],
        [0.02, 0.86, 0.19]
      ]
        .map(([dx, up, r]) => {
          const [X, Y, w] = [x + dx * h, y - up * h, r * h];
          return `<ellipse cx="${X}" cy="${Y}" rx="${w}" ry="${w * 0.62}" fill="${c}"/><path d="M${X - w * 0.86} ${Y - w * 0.2}Q${X - w * 0.6} ${Y - w * 0.7} ${X} ${Y - w * 0.7}T${X + w * 0.86} ${Y - w * 0.2}Q${X + w * 0.4} ${Y - w * 0.36} ${X} ${Y - w * 0.18}T${X - w * 0.86} ${Y - w * 0.2}Z" fill="#eaf2f7"/>`;
        })
        .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><circle cx="500" cy="500" r="352"/></clipPath><linearGradient id="stn" x2="0" y2="1"><stop offset="0" stop-color="#0d2140"/><stop offset=".75" stop-color="#1c5166"/></linearGradient></defs>
<g fill="#fff"><circle cx="500" cy="500" r="488"/><path d="M8 676H992L940 777L992 878H8L60 777Z" stroke="#fff" stroke-width="30" stroke-linejoin="round"/></g>
<circle cx="500" cy="500" r="466" fill="${B}"/><circle cx="500" cy="500" r="456" fill="none" stroke="${C}" stroke-width="4"/><circle cx="500" cy="500" r="366" fill="${C}"/>
<g clip-path="url(#stk)"><path d="M140 140H860V860H140Z" fill="url(#stn)"/>
<path d="M120 330C220 210 300 330 410 270S610 150 720 230S850 250 900 190V60C820 130 740 90 640 90S430 190 330 170S190 130 120 210Z" fill="#1f8f7c"/><path d="M120 300C220 190 310 300 410 245S610 125 720 200S850 215 900 160V110C810 165 730 130 640 130S430 215 330 205S200 170 120 250Z" fill="#5cc79a"/><path d="M120 280C220 180 310 275 410 225S610 112 720 182S850 190 900 142V126C810 178 730 150 640 142S430 220 330 222S200 190 120 264Z" fill="#c6efc4"/>
<g fill="${C}"><circle cx="230" cy="380" r="4"/><circle cx="330" cy="350" r="3"/><circle cx="470" cy="330" r="4"/><circle cx="590" cy="290" r="3"/><circle cx="690" cy="330" r="4"/><circle cx="780" cy="300" r="3"/><circle cx="400" cy="400" r="3"/><circle cx="640" cy="390" r="3"/><circle cx="540" cy="370" r="3"/></g>
<path d="M120 520L250 410L340 470L480 380L600 460L740 390L900 510V640H120Z" fill="#7fa3bd"/><path d="M250 410L340 470L310 480L270 455L235 475L200 452ZM480 380L600 460L560 466L510 430L470 455L425 415ZM740 390L830 454L790 470L745 432L700 450L680 421Z" fill="#eef5f9"/>
<path d="M120 556Q300 520 500 552T900 540V900H120Z" fill="#cfe0ec"/>${tr(196, 610, 150)}${tr(262, 590, 104, '#1f4a55')}${tr(806, 596, 128)}${tr(742, 578, 90, '#1f4a55')}
<g><path d="M330 628V528L425 440L520 528V628Z" fill="#a3301f"/><path d="M520 628V528L425 440H560L640 516V604Z" fill="#7d2318"/><path d="M425 418L304 530Q300 548 318 546L425 452L532 546Q550 548 546 530Z" fill="#f4f8fb"/><path d="M425 418H566Q580 418 588 428L668 514Q672 530 654 530H540Z" fill="#dbe8f1"/><path d="M330 546h190M330 574h190M330 602h190" stroke="#7d2318" stroke-width="4"/><rect x="352" y="550" width="44" height="78" fill="#1f4a55" stroke="${C}" stroke-width="6"/><rect x="430" y="552" width="58" height="46" fill="#ffc95c" stroke="${C}" stroke-width="7"/><path d="M459 552v46M430 575h58" stroke="${C}" stroke-width="5"/><path d="M556 548l56 -8v40l-56 10z" fill="#ffc95c" stroke="${C}" stroke-width="6"/><path d="M584 544v41" stroke="${C}" stroke-width="5"/><path d="M546 426v-40h26v40" fill="#6b4a3f"/><path d="M540 388q20 -16 38 0" stroke="#f4f8fb" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M560 372q-16 -20 0 -40t-2 -44" stroke="#dbe8f1" stroke-width="10" fill="none" stroke-linecap="round" opacity=".75"/></g>
<path d="M430 628L372 760H560L488 628Z" fill="#ffd98a" opacity=".65"/><path d="M120 660Q330 618 520 650T900 632V900H120Z" fill="#f4f8fb"/><path d="M430 640L350 780H590L488 644Z" fill="#ffd98a" opacity=".5"/>
<g transform="translate(-30 -26)" fill="#4a2f22"><path d="M636 560Q650 536 700 540Q742 548 770 528L782 500Q798 480 822 494L850 512Q856 524 840 528L812 530Q806 560 786 582L780 700H764L758 612Q716 622 676 608L664 700H648L642 612Q622 590 636 560Z"/><path d="M668 604L690 700H676L652 616ZM752 606L744 700H730L734 610Z" fill="#35201a"/><path d="M786 584Q764 576 772 530L786 506Q804 520 812 532Q806 562 786 584Z" fill="#ead9bd"/><path d="M634 562q-12 4 -8 22q12 0 16 -14z" fill="#ead9bd"/><circle cx="812" cy="506" r="4" fill="${C}"/><g fill="none" stroke="${C}" stroke-width="9" stroke-linecap="round"><path d="M796 488C770 452 760 420 790 378M776 440C756 432 746 418 746 398M770 418C784 408 796 396 800 380M802 486C808 460 842 452 852 408M838 440C852 440 864 432 870 420M848 424C840 410 836 402 838 390"/></g><path d="M770 566Q790 572 806 552" stroke="#8a7560" stroke-width="10" fill="none"/></g>
<g transform="translate(4 -18)"><circle cx="262" cy="640" r="66" fill="#ffd98a" opacity=".45"/><g fill="#fff3d2" stroke="#e9a743" stroke-width="3"><circle cx="249" cy="600" r="14"/><circle cx="276" cy="600" r="14"/><circle cx="212" cy="670" r="15"/><circle cx="313" cy="670" r="15"/><circle cx="220" cy="644" r="15"/><circle cx="305" cy="644" r="15"/><circle cx="236" cy="619" r="15"/><circle cx="289" cy="619" r="15"/></g><path d="M254 684V656H271V684Z" fill="#fff"/><path d="M262.500 626Q275 644 262.500 654Q250 644 262.500 626Z" fill="#ff9a30"/></g></g>
<path d="M8 676H992L940 777L992 878H8L60 777Z" fill="${N}"/><path d="M34 692H966L922 777L966 862H34L78 777Z" fill="none" stroke="#eab04c" stroke-width="5"/>
<g fill="${C}"><path d="M153.8 252 170 230.7 176.5 235.6 165.4 250.2 173.1 256 182.7 243.4 189.2 248.3 179.6 260.9 192.9 271.1 187.8 277.8ZM186.9 211.5 192.7 205.4 223.8 234.6 218 240.8ZM271.2 194.4 227.6 192.6 230.4 192.1 247.2 212 240.7 217.5 212.4 183.3 212.6 183.1 255.6 185.3 253.6 185.9 236.5 165.5 243 160.1 271.4 194.3ZM323.9 161.3 281.2 152.4 284 152.4 297.4 174.8 290 179.1 267.6 140.8 267.9 140.7 309.9 149.8 307.9 150 294.3 127.1 301.6 122.9 324.1 161.2ZM328.2 110.5 336 107.2 352.8 146.4 345.1 149.7ZM387.3 100Q384.6 99.5 381.9 99.4Q379.3 99.3 377.2 100Q374.6 100.8 373.4 102.3Q372.2 103.8 372.9 105.9Q373.3 107.4 374.8 108.2Q376.3 108.9 378.4 109.3Q380.5 109.6 382.6 109.7Q384.6 109.8 386.6 110.2Q388.7 110.6 390.5 111.5Q392.3 112.4 393.7 114.2Q395.2 115.9 396.1 118.9Q397.1 122 396.3 125.1Q395.5 128.3 392.9 130.9Q390.3 133.5 385.8 134.9Q383.5 135.6 380.9 135.9Q378.4 136.2 375.7 135.9Q373.1 135.7 370.5 134.9L372.1 127.5Q373.8 128.1 375.8 128.4Q377.7 128.7 379.6 128.6Q381.4 128.5 382.9 128Q384.3 127.6 385.7 126.7Q387 125.8 387.7 124.6Q388.3 123.3 387.8 121.5Q387.4 120.3 386.3 119.5Q385.2 118.8 383.5 118.4Q381.9 118 380.1 117.8Q378 117.7 375.7 117.4Q373.4 117.1 371.3 116.3Q369.1 115.4 367.4 113.8Q365.7 112.1 364.8 109.1Q363.7 105.6 364.4 102.5Q365.2 99.4 367.6 97Q370 94.6 373.7 93.2Q378.7 91.7 382.1 91.9Q385.5 92.1 388.5 92.9ZM448.8 77 455.7 119.1 447.4 120.5 444.6 103.4 425.8 106.5 428.6 123.6 420.3 125 413.3 82.8 421.6 81.5 424.4 98.5 443.3 95.4 440.5 78.4ZM514.3 74.4 522.7 74.9 520.4 109.4 540.5 110.7 540 118.8 511.5 117ZM556.8 120.7 584.4 81.1 584.9 81.1 595 128.4 585.4 126.5 579.5 93.5 586.3 90.6 564.9 122.4ZM572.7 108.2 585.3 110.8 586.8 118.3 568.8 114.6ZM639.6 97.9Q644.6 99.6 647.5 102.5Q650.4 105.3 651.1 109Q651.9 112.7 650.4 116.8Q649.6 119.3 648 121.5Q646.4 123.8 644 125.2Q641.7 126.7 638.6 127Q635.4 127.3 631.5 125.9L625.8 123.9L621.4 136.7L613.4 133.9L627.4 93.6ZM634.1 118.2Q635.9 118.8 637.3 118.6Q638.8 118.4 639.8 117.7Q640.8 116.9 641.5 116Q642.1 115.1 642.4 114.3Q642.6 113.7 642.8 112.6Q642.9 111.5 642.7 110.3Q642.4 109 641.5 107.9Q640.5 106.8 638.4 106L632.7 104.1L628.5 116.2ZM679.1 113.6 686.7 117.4 671.2 148.3 689.1 157.3 685.5 164.5 660 151.8ZM700.2 172.9 741.1 147.1 741.5 147.4 732.3 194.9 724.3 189.4 731.8 156.7 739.2 156.7 707 177.6ZM719.8 167.6 730.3 174.8 728.8 182.3 713.6 172ZM774.1 234.3 770.4 190.9 771.3 193.6 753.6 212.8 747.4 207 777.7 174.5 777.9 174.8 781.2 217.7 780.4 215.8 798.4 196.2 804.6 202 774.3 234.5ZM791.6 251.1 825.2 224.8 833.1 234.9Q837 240 838.3 244.7Q839.6 249.5 838.8 253.6Q838 257.7 835.6 261.2Q833.3 264.6 830.1 267.1Q826.4 270 822.4 271Q818.3 272 814.4 271.3Q810.4 270.6 806.9 268.4Q803.4 266.2 800.7 262.8ZM803.2 252.7 806.2 256.7Q808.2 259.2 810.5 260.7Q812.7 262.3 815.2 262.7Q817.6 263.2 820.2 262.5Q822.7 261.8 825.3 259.8Q828.5 257.3 829.8 254.6Q831 251.9 830.9 249.4Q830.9 246.9 830 244.9Q829.2 243 828.3 241.8L824.1 236.4Z"/><path transform="matrix(.9 0 0 .9 50 108)" d="M301.3 857.6 305.7 859.9 296.2 877.8 306.6 883.3 304.3 887.5 289.6 879.7ZM323 886.1Q322.5 887.2 322.7 888.5Q322.9 889.8 323.7 890.9Q324.5 892 325.8 892.6Q327.2 893.2 328.6 893Q329.9 892.9 331 892.2Q332.1 891.5 332.6 890.4L339 876L343.4 877.9L337 892.5Q335.9 895 333.7 896.4Q331.6 897.8 329 897.9Q326.4 898.1 323.9 896.9Q321.3 895.8 319.7 893.8Q318.1 891.7 317.7 889.3Q317.3 886.8 318.4 884.2L324.9 869.7L329.4 871.7ZM345.3 905.7 353.8 881.1 353.9 881.1 360.5 904.3 358.7 903.1 378.1 889.5 378.2 889.6 369.6 914.2 365 912.5 369.9 898.4 369.3 900.9 357.4 909.5 357.3 909.5 353 895.3 354.6 893.3 349.8 907.2ZM389.2 893.7 394 895 387.3 919.1 382.6 917.8ZM436.7 918.9Q436.9 917.3 437.9 916.2Q438.8 915 440.1 914.4Q441.5 913.8 443 914Q444.6 914.2 445.7 915.2Q446.9 916.1 447.5 917.5Q448.1 918.9 447.8 920.4Q447.6 922 446.7 923.1Q445.8 924.3 444.4 924.8Q443 925.4 441.5 925.2Q440 925 438.8 924.1Q437.6 923.2 437.1 921.8Q436.5 920.4 436.7 918.9ZM501.8 934.3Q499.3 934.3 497.3 933.1Q495.4 932 494.2 929.7Q493 927.5 493 924.3Q493 922.3 493.8 920.4Q494.5 918.5 495.9 916.8Q497.2 915 499 913.5Q500.7 912 502.7 910.8L506 914.4Q503.3 915.5 501.6 917.1Q499.9 918.8 499.1 920.5Q498.3 922.3 498.3 923.8L497 923.7Q497.9 921.5 499.4 920.3Q500.8 919.1 503.4 919.1Q505 919.1 506.6 920Q508.1 921 509.1 922.6Q510.1 924.2 510.1 926.4Q510.1 928.9 508.9 930.7Q507.7 932.4 505.8 933.3Q503.9 934.3 501.8 934.3ZM501.5 929.8Q502.5 929.8 503.3 929.5Q504.1 929.1 504.5 928.3Q504.9 927.5 504.9 926.4Q504.9 925.4 504.5 924.7Q504 924 503.2 923.6Q502.5 923.3 501.5 923.3Q500.6 923.3 499.8 923.7Q499 924 498.6 924.6Q498.1 925.2 498.1 925.9L498.1 926.7Q498.1 927.5 498.6 928.2Q499 928.9 499.8 929.4Q500.6 929.9 501.5 929.8ZM525.3 926.2Q523.7 926.3 522.1 925.5Q520.5 924.7 519.5 923.1Q518.4 921.5 518.2 919.4Q518.1 916.7 519.1 914.7Q520.2 912.7 522.1 911.6Q523.9 910.5 526 910.4Q528.5 910.2 530.5 911.2Q532.5 912.2 533.8 914Q535.1 915.9 535.2 918.3Q535.4 921 534.6 923.3Q533.8 925.6 532.3 927.5Q530.8 929.3 528.9 930.9Q527 932.5 525.1 933.9L521.6 930.5Q524.2 929.2 526.2 927.6Q528.2 926.1 529.2 924.4Q530.3 922.8 530.2 921.2L531.4 921.3Q530.6 923.5 529.3 924.8Q527.9 926 525.3 926.2ZM526.9 922Q528.4 921.9 529.3 920.9Q530.2 919.9 530.2 918.8L530.1 918Q530 917.1 529.6 916.3Q529.1 915.6 528.3 915.1Q527.5 914.7 526.5 914.8Q525.5 914.8 524.8 915.3Q524 915.8 523.6 916.6Q523.3 917.5 523.3 918.6Q523.4 919.8 523.9 920.6Q524.4 921.3 525.2 921.7Q526 922 526.9 922ZM542.2 912.4Q542.1 911.3 542.5 910.4Q542.9 909.5 543.8 908.8Q544.7 908.2 545.8 908.1Q546.8 908 547.8 908.4Q548.7 908.8 549.3 909.6Q550 910.5 550.1 911.5Q550.2 912.6 549.8 913.6Q549.4 914.6 548.5 915.2Q547.7 915.8 546.6 915.9Q545.5 916 544.6 915.6Q543.6 915.2 542.9 914.4Q542.3 913.5 542.2 912.4ZM546.4 913.4Q546.9 913.4 547.3 912.9Q547.7 912.5 547.6 911.9Q547.6 911.3 547.1 910.9Q546.6 910.6 546.1 910.6Q545.5 910.7 545.1 911.2Q544.8 911.6 544.8 912.2Q544.9 912.8 545.3 913.1Q545.8 913.5 546.4 913.4ZM585.7 926.6 564.1 913 565.7 913.6 568.4 928.6 563.5 929.5 559 903.9 559.2 903.8 580.4 917.4 579.3 917.2 576.5 901.8 581.4 901 585.8 926.6ZM632.3 913.4Q633.6 910.7 634.8 908.2Q636 905.7 636.8 903.5Q637.7 901.2 638 899.3Q638.3 897.3 637.8 895.8Q637.5 895.1 637.1 894.7Q636.7 894.2 636.1 894Q635.5 893.7 634.9 893.7Q634.2 893.7 633.5 894Q632.7 894.2 632.2 894.6Q631.7 895 631.4 895.5Q631.2 896 631.1 896.5Q631 897 631.2 897.4Q631.5 898.4 632.2 899.1Q632.8 899.8 633.5 900.2L631.6 903.8Q630.5 903.7 629.5 902.8Q628.4 902 627.7 900.9Q627 899.9 626.7 899.1Q626.1 897.3 626.5 895.4Q627 893.4 628.5 891.8Q630 890.1 632.7 889.2Q635 888.4 636.9 888.9Q638.9 889.3 640.4 890.6Q641.9 891.9 642.5 893.8Q643 895.2 643 896.7Q643 898.2 642.6 899.8Q642.3 901.4 641.7 903Q641.2 904.6 640.6 906.3L638.2 906.4L646.1 903.7L647.7 908.2ZM662.7 878 663.4 902.1 658.3 904.1 657.9 884.5 659.6 884.4 650.4 888.2 648.6 883.8ZM670.6 877.9Q670.1 876.9 670.2 875.8Q670.3 874.8 671 873.9Q671.6 873.1 672.6 872.6Q673.6 872.2 674.6 872.3Q675.6 872.4 676.5 872.9Q677.3 873.5 677.8 874.5Q678.2 875.5 678.1 876.6Q678.1 877.6 677.5 878.5Q676.9 879.3 675.9 879.8Q674.9 880.2 673.8 880.1Q672.8 880.1 671.9 879.5Q671 878.8 670.6 877.9ZM674.8 877.5Q675.4 877.2 675.6 876.7Q675.8 876.1 675.6 875.6Q675.3 875.1 674.8 874.9Q674.2 874.7 673.7 874.9Q673.1 875.2 672.9 875.7Q672.8 876.3 673 876.8Q673.2 877.3 673.8 877.5Q674.3 877.7 674.8 877.5ZM684.4 865.1 699.5 857.1 701.7 861.3 691 867 693.5 871.7 703 866.7 705.2 870.9 695.7 876 698.2 880.7 709.4 874.8 711.6 879 696.1 887.2Z"/></g><path d="M227.4 719.2H270.3V838H227.4ZM322 826 322.3 834.4Q322.3 836.6 321.1 837.7Q319.9 838.9 318.3 838.9Q316.7 838.9 315.6 837.8Q314.5 836.7 314.5 835.4Q314.5 834.1 314.7 833Q314.9 831.9 315.1 830.4Q315.5 828 315.5 818.3V713.8L406.8 786.2V736.1Q406.8 730.4 406.4 728Q406 724 406 722.4Q406 718.2 409.6 718.2Q411.1 718.2 412.4 719.2Q413.7 720.3 413.7 722.2V725.1L413.3 737.3V842.6L322 771ZM480.4 823.1Q465 823.1 459.4 822.8L457 828.6Q455.9 831 454.9 833.7Q453 838.9 449.6 838.9Q448 838.9 447 837.9Q446 836.9 446 835.8Q446 834 447.6 831.7Q450.1 828.2 452.5 822.5Q445.3 821.8 445.3 818.3Q445.3 814.7 449.4 814.7Q451.9 814.7 455.3 815.6L497.2 713.8L554.6 838H510.9L503.9 823.1ZM462.1 816.2Q470.1 816.9 476.5 816.9H501.1L480.1 771.7ZM645.8 797.3 652.7 797.8Q667.5 797.8 677.8 787.4Q688.1 777.1 688.1 761.7Q688.1 741.6 670.4 731.8Q660.7 726.5 649.6 725.6Q644.9 725.2 640.8 725.2H635.1Q633.4 725.2 632 725.3V838H589.2V719.2Q608.8 719.2 621 719.2Q633.2 719.2 636.9 719.2Q640.6 719.3 643.5 719.5Q646.4 719.6 648.9 719.8Q652.6 720.1 659.4 721.3Q666.1 722.6 672.8 726.1Q679.4 729.7 684.2 734.9Q694.5 746 694.5 761.2Q694.5 776.4 684.9 787.9Q675.1 799.8 658.7 803.2Q666.5 827.4 678.6 832.1Q682.3 833.5 686 833.5L692.7 832Q695.8 832 695.8 835.1Q695.8 839.6 685.4 839.6Q677.8 839.6 671.5 835.4Q661.7 829.5 654.8 812.6L652.3 806.6Q651.8 805.2 651.3 804.8Q650.8 804.5 649.7 804.5Q648.6 804.5 647.7 804.7L645.7 804.7Q642.4 804.7 641.1 803.5Q639.9 802.2 639.9 800.9Q639.9 797.3 645.8 797.3ZM729.8 719.2H772.7V838H729.8Z" fill="${C}"/><g fill="#eab04c"><path d="M140 777l16 -22l16 22l-16 22zM828 777l16 -22l16 22l-16 22z"/></g></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'inari',
  name: 'Inari, Finnish Lapland',
  about: {
    text: 'Inari village is the center of Sámi culture in Finland. To learn more, start here:',
    links: [
      ['Siida, the Sámi museum', 'https://siida.fi/'],
      ['The Sámi Parliament in Finland', 'https://samediggi.fi/']
    ]
  },
  sticker,
  notices,
  focus: 905,
  parts,
  build,
  ground,
  get things() {
    return things;
  },
  get lamps() {
    return lamps;
  },
  lanternAt: v => [v.x + v.w * (v.w < 1000 ? 0.6 : 0.565), v.w < 1000 ? 470 : 350],
  layout(v) {
    const n = v.w < 1000;
    post.x = v.x + v.w * (n ? 0.16 : 0.145);
    // Nailed to the lamp post, or low on the big pine where the picture is narrow
    Object.assign(board, n ? { x: v.x + 150, z: 302, up: 66 } : { x: post.x - 2, z: -63, up: 166 });
    board.shadow = !n; // with the lights far behind it, a hard slab on the snow
    crate.x = post.x + (n ? 118 : 128);
    sign.x = v.x + v.w * (n ? 0.82 : 0.85);
    mail.x = v.x + v.w * (n ? 0.53 : 0.71);
    mail.z = n ? 30 : 46;
    mail.k = 0.98 * scaleAt(mail.z);
    bigL.x = v.x + (n ? 14 : 6);
    bigR.x = v.x + v.w - (n ? 10 : 2);
    // No overhead boughs where they would hang apart from their tree: above its top in a tall view,
    // beside its bare trunk in a very wide one
    const away = n || v.w > v.h * 1.9 ? 3000 : 40;
    bouL.x = v.x - away;
    bouR.x = v.x + v.w + away;
    bouL.up = groundY(420) + 6 - v.y + 26;
    bouR.up = groundY(430) + 6 - v.y + 52;
  },
  backdrop() {
    if (star) shoot();
    draw(far, 960, 180, { py: 0, sz: -1000, fog: 0.5 });
  },
  lights: (add, t, fl) => cabins.forEach(c => c.lights(add, t, fl)),
  mood(m, t, dt) {
    cabins.forEach(c => c.tick(dt));
    swell = Math.max(0, swell - dt / 14);
    const b = 0.62 + 0.28 * Math.sin(t * 0.11) + 0.12 * Math.sin(t * 0.37 + 1),
      a = b + ease(Math.sin(swell * Math.PI)) * 1.5;
    m.aurora = a;
    m.aur = [0.004 * a, 0.03 * a, 0.022 * a];
    m.amb = [0.0165, 0.0225, 0.056];
    m.moon = [0.026, 0.036, 0.078];
    m.fog = [0.01, 0.02 + 0.016 * a, 0.048 + 0.01 * a];
    m.s0 = [0.0022, 0.004, 0.018];
    m.s1 = [0.008, 0.02 + 0.012 * a, 0.048 + 0.005 * a];
    if (star && (star.t += dt) > 1.1) star = null;
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: walker },
    sleigh: { odds: 3, start: sleigh },
    fox: { odds: 2.4, start: fox },
    shed: {
      odds: 2,
      start: () => {
        const c = cabins.filter(c => c.mask.full);
        return c.length && c[(Math.random() * c.length) | 0].shed() ? { step: t => t < 1.2 } : null;
      }
    },
    tree: {
      odds: 1.6,
      start: () => {
        const c = things.filter(t => t.bend && t.z < 0),
          t = c[(Math.random() * c.length) | 0];
        t.shake(t.x, t.y - t.sheet.h * t.k * 0.6, 0.7);
        return { step: t => t < 1 };
      }
    },
    aurora: {
      odds: 1.6,
      start: () => {
        swell = 1;
        return { step: t => t < 14 };
      }
    },
    star: {
      odds: 1.4,
      start: () => {
        const v = world.view;
        star = {
          t: 0,
          x: v.x + v.w * rnd(0.2, 0.8),
          y: Math.max(v.y + 30, rnd(40, 150)),
          d: Math.random() < 0.5 ? 1 : -1
        };
        return { step: t => t < 1.2 };
      }
    }
  }
};
const streak = new Sheet(200, 6, { ss: 1 });
function shoot() {
  if (!streak.done) {
    streak.done = 1;
    const g = streak.a.createLinearGradient(0, 0, 200, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(255,255,255,1)');
    const q = streak.e.createLinearGradient(0, 0, 200, 0);
    q.addColorStop(0, '#000');
    q.addColorStop(1, '#eaf6ff');
    streak.fill(box(0, 1, 200, 3, 2), g, -900, 0, 0, q);
  }
  const t = star.t,
    v = 620 * t;
  draw(streak, star.x + star.d * v, star.y + v * 0.32, {
    px: star.d > 0 ? 1 : 0,
    py: 0.5,
    flip: star.d < 0 ? 1 : 0,
    rot: star.d * 0.31,
    em: 3,
    fog: 0,
    z: -900,
    al: Math.sin(Math.min(1, t / 1.1) * Math.PI)
  });
}
