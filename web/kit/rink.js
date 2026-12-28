// A lane of ice under the snow. Wherever its snow is swept off, the dark ice shows, and a stone slides as far as it is clear.
import { Sheet, oval, path, poly } from '../engine/sheet.js';
import { Z0, clamp, ease, groundY, mix, scaleAt } from '../engine/stage.js';
import { CX, CZ, NX, NZ, dent, h, puff, surf } from '../engine/snowfield.js';
import { Thing } from '../engine/things.js';
import { world } from '../engine/world.js';
import { blot } from './glow.js';

const STRIPS = 10, // the ice is drawn in strips, each at its own distance, so what stands on it is drawn in front of it
  ACROSS = 13, // how many spots across a strip are looked at for snow
  BROOM = 34, // how far a broom reaches to each side of where it is, up close
  LEVEL = -3, // the ice lies a little lower than the snow around it
  DEEP = 7; // snow this deep hides the ice, and stops a stone

// `near` and `far` are where the lane ends, `x` is its middle, `wide` half its width up close, and `tee` the middle of its rings.
// The rings are scratched into the ice, `ring` across. `shine` is the light of lamps on it: [how far across, from -1 to 1,
// width, color, strength, and a way to ask how brightly that lamp burns, from 0 to 1]
export class Rink {
  constructor({ x, near, far, wide, tee, ring, shine = [] }) {
    Object.assign(this, { x, near, far, wide, tee, ring, shine, next: 0 });
    const long = (near - far) / STRIPS;
    this.strips = Array.from({ length: STRIPS }, (_, i) => {
      const z = far + i * long,
        half = wide * scaleAt(z + long) + 12;
      return { z, long, half, was: -1, sheet: new Sheet(half * 2, (long + 6) * 0.35, { ss: 1.4, live: 1 }) };
    });
  }
  half(z) {
    return this.wide * scaleAt(z);
  }
  // The ground of a place, with the lane let into it. `cover` says how much snow lies on the ice at (across, z)
  under(x, z, snow, cover) {
    const past = Math.max((Math.abs(x - this.x) / this.half(z) - 1) * 0.9, (this.far - z) / 200, (z - this.near) / 160);
    if (past > 1) return snow;
    const ice = LEVEL + cover((x - this.x) / this.half(z), z);
    return past < 0 ? ice : mix(ice, snow, ease(past));
  }
  // How clear the ice is at a point, from 0 to 1
  clear(x, z) {
    return 1 - clamp((surf(x, z) - LEVEL - 0.5) / DEEP, 0, 1);
  }
  // One stroke of the broom, down to the ice and no farther, fading out just past the lane's edge. For a place's `sweep`
  sweep(x, z) {
    const across = Math.abs(x - this.x) / this.half(z);
    if (across > 1.1 || z < this.far - 20 || z > this.near + 20) return false;
    const r = BROOM * scaleAt(z),
      cell = (at, size, most) => clamp(Math.round(at / size - 0.5), 0, most - 1);
    for (let j = cell(z - Z0 - r * 1.5, CZ, NZ); j <= cell(z - Z0 + r * 1.5, CZ, NZ); j++)
      for (let i = cell(x - r, CX, NX); i <= cell(x + r, CX, NX); i++) {
        const X = (i + 0.5) * CX,
          Z = (j + 0.5) * CZ + Z0,
          q = Math.hypot(X - x, (Z - z) / 1.5) / r,
          k = j * NX + i;
        if (q >= 1 || Z < this.far || Z > this.near) continue;
        // less and less toward the edge of the lane, so that no steps show along it
        const inside = clamp((1.16 - Math.abs(X - this.x) / this.half(Z)) * 4, 0, 1);
        h[k] = Math.min(h[k], mix(h[k], LEVEL, Math.min(1, (1 - q * q) * 1.7) * inside));
      }
    return (world.hDirty = true);
  }
  // Lays the ice in a place. `O` is the place's own way to stand things (see standIn)
  layOn(O) {
    for (const { sheet, z } of this.strips) O(sheet, this.x, z, { k: 1, py: 0, sink: 0, em: 0.9, fog: 0.05, clip: 0, shadow: false, missed: 1, hollow: () => true }); // prettier-ignore
  }
  // Draws a few strips again where the snow has changed. All of them at once would be slow
  tick() {
    for (let n = 0; n < 3; n++) {
      const strip = this.strips[(this.next = (this.next + 1) % STRIPS)],
        { z, long } = strip,
        spots = [];
      let sum = this.x + this.shine.reduce((n, [, , , , lit = () => 1], i) => n + Math.round(lit() * 12) * (i + 0.7), 0);
      for (let j = -1; j < 3; j++)
        for (let i = -1; i <= ACROSS; i++) {
          const Z = z + ((j + 0.5) * long) / 2,
            X = this.x + this.half(Z) * (((i + 0.5) / ACROSS) * 2 - 1),
            snow = 1 - this.clear(X, Z);
          sum += snow * (i + 1 + j * 0.37);
          spots.push([X, Z, snow]);
        }
      if (Math.abs(sum - strip.was) < 0.02) continue;
      strip.was = sum;
      this.paint(strip, spots);
    }
  }
  paint({ sheet: s, z, long, half }, spots) {
    const top = groundY(z),
      X = x => x - this.x + half,
      Y = z => groundY(z) - top,
      a = this.half(z),
      b = this.half(z + long),
      lean = (b - a) / Y(z + long),
      up = a - lean, // it runs on a little above and below, so no line shows between two strips
      down = b + lean,
      ice = poly([half - up, -1], [half + up, -1], [half + down, Y(z + long) + 1], [half - down, Y(z + long) + 1]);
    s.clear();
    // it gives back more of the sky the farther off it is
    const far = clamp((this.near - z) / (this.near - this.far), 0, 1);
    s.fill(ice, '#141d33', 0, 0, 0.9, `rgb(${[10, 17, 34].map((c, i) => Math.round(c + [20, 28, 48][i] * far)).join()})`);
    s.within(ice, () => {
      // the lamps lie on it as long soft streaks
      for (const [u, wide, color, strength, lit = () => 1] of this.shine)
        for (const layer of [s.a, s.e]) {
          const from = half + u * a,
            g = layer.createLinearGradient(from - wide, 0, from + wide, 0);
          for (const at of [0, 1]) g.addColorStop(at, `rgba(${color},0)`);
          g.addColorStop(0.5, `rgba(${color},${strength * lit()})`);
          layer.save();
          layer.transform(1, 0, u * lean, 1, 0, 0); // so a streak runs on from one strip to the next
          layer.fillStyle = g;
          layer.fillRect(from - wide, -2, wide * 2, 60);
          layer.restore();
        }
      // it lies in long pale streaks, as the brooms left it
      for (let i = 0; i < 9; i++) {
        const u = Math.sin(i * 7.3) * 0.94;
        s.ink(poly([half + u * a, 0], [half + u * b, Y(z + long)]), 1 + (i % 3), i % 2 ? 'rgba(168,196,238,.16)' : 'rgba(8,14,34,.3)');
      }
      const across = at => s.ink(path(`M0 ${Y(at)}H${half * 2}`), 1.6, 'rgba(206,222,250,.6)');
      across(this.tee);
      across(this.tee + this.ring * 3.4); // a stone that stops short of this line comes off
      s.ink(path(`M${half} 0V60`), 1.2, 'rgba(206,222,250,.4)');
      for (const r of [1, 0.62, 0.28]) s.ink(oval(half, Y(this.tee), this.ring * r * scaleAt(this.tee), this.ring * r * 0.42), 1.5, 'rgba(214,228,252,.75)'); // prettier-ignore
    });
    // the snow that lies on it, and a soft edge all around
    const end = Y(z + long),
      fade = (layer, x0, y0, x1, y1) => {
        const g = layer.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        layer.fillStyle = g;
        layer.fillRect(-60, -60, half * 2 + 120, 180);
      };
    for (const layer of [s.a, s.e]) {
      layer.save();
      layer.globalCompositeOperation = 'destination-out';
      for (const [x, Z, snow] of spots)
        if (snow > 0.03) {
          const r = ((this.half(Z) * 2) / ACROSS) * 1.4;
          layer.save();
          layer.translate(X(x), Y(Z));
          layer.scale(1, 0.72);
          blot(layer, 0, 0, r, '0,0,0', snow, snow * 0.9, 0);
          layer.restore();
        }
      for (const side of [-1, 1]) {
        layer.save();
        layer.transform(1, 0, side * lean, 1, 0, 0);
        fade(layer, half + side * a, 0, half + side * (a - 15), 0);
        layer.restore();
      }
      if (z <= this.far) fade(layer, 0, 0, 0, 7);
      if (z + long >= this.near - 1) fade(layer, 0, end, 0, end - 9);
      layer.restore();
    }
  }
}

// A curling stone, its handle to the front, with its foot at the foot of the sheet
export function stone(color, band) {
  const s = new Sheet(70, 62, { ss: 2 });
  s.fill(path('M5 42Q5 27 18 25H52Q65 27 65 42Q65 56 50 59H20Q5 56 5 42Z'), color, 4, 0, 0.1);
  s.fill(oval(35, 28, 25, 7), color, 3, 0, 0.8);
  s.fill(path('M5 39Q35 47 65 39V45Q35 53 5 45Z'), band, 6, 0, 0.1);
  s.ink(path('M12 32Q8 36 9 42'), 2.4, 'rgba(255,255,255,.3)');
  s.wash(path('M20 59Q8 57 6 47Q35 56 64 47Q62 57 50 59Z'), 'rgba(10,12,30,.4)');
  s.line(path('M35 28V19Q35 13 41 12'), 4, '#d8a748', 8, 0, 0.4);
  s.line(path('M40 12H57'), 6, '#4a2f22', 9, 0, 0.4);
  return s;
}

const FAST = 212, // how fast a stone sets off, and how soon it slows, on ice and in snow
  ON_ICE = 41,
  IN_SNOW = 900;
// A stone that waits at `home` { x, z }. A tap or a snowball sends it up the lane, and after a while it slides back by itself.
// `reached(stone)` is called when it comes to rest in the rings
export class Stone extends Thing {
  constructor({ rink, home, reached, ...o }) {
    super({ rink, home, reached, ...home, py: 58 / 62, sink: 4, solid: 1, flat: 1, fog: 0, speed: 0, wait: 0, clip: 0, ...o });
    this.touch = this.onhit = () => {
      if (this.speed || this.wait) return; // it is on its way
      this.speed = FAST * (0.97 + Math.random() * 0.05);
      puff(this.x, 8, this.z + 10, 5, 40);
    };
  }
  tick(dt) {
    const { rink, home } = this;
    if (this.speed > 0) {
      // the lane narrows with distance, and the stone keeps to the middle of it
      const snow = 1 - rink.clear(this.x, this.z - 16),
        off = ease((home.z - this.z) / 130);
      this.z -= this.speed * dt;
      this.x = mix(home.x, rink.x + (home.x - rink.x) * 0.66, off);
      this.speed = Math.max(0, this.speed - (ON_ICE + IN_SNOW * snow * snow) * dt);
      if (snow > 0.3) {
        dent(this.x, this.z - 6, 26 * scaleAt(this.z), 60 * dt, 0.4, 12);
        if (Math.random() < dt * 40) puff(this.x, 8, this.z - 10, 3, 50);
      }
      // a snowball in the way is knocked aside
      for (const b of world.balls) {
        const dx = b.x - this.x,
          reach = b.r * scaleAt(b.z) + 34 * this.k;
        if (b !== world.held && !b.lan && b.y < 90 && Math.abs(dx) < reach && Math.abs(b.z - this.z) < reach) {
          b.vx = (Math.sign(dx) || 1) * this.speed * 1.4;
          b.vz = -this.speed * 0.5;
        }
      }
      if (this.z < rink.far + 14) this.speed = 0;
      if (!this.speed) {
        this.wait = 7;
        if (Math.abs(this.z - rink.tee) < rink.ring * 1.25) this.reached?.(this);
      }
    } else if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait <= 0) this.wait = -1;
    } else if (this.wait < 0) {
      // back along the edge of the lane, out of the way
      const left = home.z - this.z;
      this.z += Math.min(left, 150 * dt);
      const near = clamp(left / 90, 0, 1),
        side = Math.sign(home.x - rink.x) || 1;
      this.x = mix(home.x, mix(rink.x + side * rink.half(this.z) * 0.8, this.x, 0.9), near);
      if (left < 1) Object.assign(this, { ...home, wait: 0 });
    }
    this.k = scaleAt(this.z) * 0.8;
  }
}
