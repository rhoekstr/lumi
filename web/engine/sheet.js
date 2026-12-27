import { SNOWS, clamp, gl } from './stage.js';

/* ---------- Sheets: painted colour + shape (depth, facing) + glow, with the snow kept on a layer of its own ---------- */
export class Sheet {
  // `side` is spare room to the left and right, for snow that hangs over. Drawing still starts from 0
  constructor(w, h, o = {}) {
    const side = o.side || 0;
    this.w = w + side * 2;
    this.h = h;
    this.ss = o.ss || 1;
    this.mip = !o.live;
    this.dirty = true;
    this.t = null;
    [this.a, this.g, this.e] = [0, 1, 2].map(() => {
      const c = document.createElement('canvas');
      c.width = Math.ceil(this.w * this.ss);
      c.height = Math.ceil(h * this.ss);
      const x = c.getContext('2d');
      x.scale(this.ss, this.ss);
      x.translate(side, 0);
      x.lineCap = x.lineJoin = 'round';
      return x;
    });
    if (o.snow) this.over = new Sheet(w, h, { ss: o.ss, side });
  }
  clear() {
    for (const c of [this.a, this.g, this.e]) {
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, c.canvas.width, c.canvas.height);
      c.restore();
    }
    this.dirty = true;
    return this;
  }
  geo(z, nx = 0, ny = 0) {
    return `rgb(${clamp(((z + 1000) / 1060) * 255, 0, 255) | 0},${((nx * 0.5 + 0.5) * 255) | 0},${((ny * 0.5 + 0.5) * 255) | 0})`;
  }
  cut(p, w) {
    for (const c of [this.a, this.g, this.e]) {
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = c.strokeStyle = '#000';
      if (w) {
        c.lineWidth = w;
        c.stroke(p);
      } else c.fill(p);
      c.globalCompositeOperation = 'source-over';
    }
    this.dirty = true;
  }
  put(p, w, col, z, nx, ny, glow) {
    if (this.over) {
      if (SNOWS.has(col)) return (this.over.put(p, w, col, z, nx, ny), this);
      this.over.cut(p, w);
    }
    const go = (c, s) => {
      if (w) {
        c.lineWidth = w;
        c.strokeStyle = s;
        c.stroke(p);
      } else {
        c.fillStyle = s;
        c.fill(p);
      }
    };
    go(this.a, col);
    go(this.g, this.geo(z, nx, ny));
    if (glow) go(this.e, glow);
    else {
      this.e.globalCompositeOperation = 'destination-out';
      go(this.e, '#000');
      this.e.globalCompositeOperation = 'source-over';
    }
    this.dirty = true;
    return this;
  }
  fill(p, col, z = 0, nx = 0, ny = 0, glow) {
    return this.put(p, 0, col, z, nx, ny, glow);
  }
  line(p, w, col, z = 0, nx = 0, ny = 0, glow) {
    return this.put(p, w, col, z, nx, ny, glow);
  }
  ink(p, w, col) {
    this.a.lineWidth = w;
    this.a.strokeStyle = col;
    this.a.stroke(p);
    return this;
  }
  wash(p, col) {
    this.a.fillStyle = col;
    this.a.fill(p);
    return this;
  }
  shade(p, w, col) {
    // darkens what is already painted, and only that
    const c = this.a;
    c.globalCompositeOperation = 'source-atop';
    this.ink(p, w, col);
    c.globalCompositeOperation = 'source-over';
    return this;
  }
  tint(p, col) {
    const c = (this.over || this).a;
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = col;
    c.fill(p);
    c.globalCompositeOperation = 'source-over';
    return this;
  }
  through(matrix, draw) {
    // everything drawn inside is moved, turned or mirrored by the matrix. Facing left or right is not
    this.wrap(c => c.transform(...matrix), draw);
  }
  within(shape, draw) {
    // nothing drawn inside shows beyond the shape
    this.wrap(c => c.clip(shape), draw);
  }
  wrap(set, draw) {
    const layers = [this, this.over].filter(Boolean).flatMap(s => [s.a, s.g, s.e]);
    for (const c of layers) (c.save(), set(c));
    draw();
    for (const c of layers) c.restore();
  }
  get small() {
    return [this.w, this.h].map(n => Math.max(4, Math.ceil(n / 3)));
  }
  cover() {
    // small copy of the outline, for touch
    if (this.cov) return this.cov;
    const [w, h] = this.small,
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(this.a.canvas, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data,
      a = new Uint8Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
    return (this.cov = { w, h, a });
  }
  up() {
    if (!this.dirty) return;
    this.dirty = false;
    this.t ||= [0, 1, 2].map(() => gl.createTexture());
    [this.a, this.g, this.e].forEach((c, i) => {
      gl.bindTexture(gl.TEXTURE_2D, this.t[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c.canvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, this.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (this.mip) gl.generateMipmap(gl.TEXTURE_2D);
    });
  }
}
export const poly = (...p) => {
  const q = new Path2D();
  p.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
  q.closePath();
  return q;
};
export const path = s => new Path2D(s),
  oval = (x, y, a, b = a, r = 0) => {
    const q = new Path2D();
    q.ellipse(x, y, a, b, r, 0, 7);
    return q;
  },
  box = (x, y, w, h, r = 0) => {
    const q = new Path2D();
    q.roundRect(x, y, w, h, r);
    return q;
  };
