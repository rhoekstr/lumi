// The sky: the northern lights, the Milky Way, cloud over a mountain, and a shooting star any place can have. Draw the star
// before the hills.
//   x, y        where it passes, if someone touched the sky
//   low, left   the lowest it may start, and how far along the view at the least, from 0 to 1. For places with high
//               mountains
import { Sheet, box, oval } from '../engine/sheet.js';
import { clamp, ease, mix, rnd } from '../engine/stage.js';
import { draw } from '../engine/draw.js';
import { world } from '../engine/world.js';

const streak = new Sheet(200, 6, { ss: 1 });
let star = null;
export function shootingStar({ low = 150, left = 0.2, x, y } = {}) {
  const v = world.view,
    d = Math.random() < 0.5 ? 1 : -1,
    lowest = Math.max(v.y + 40, low);
  star = {
    t: 0,
    // half a second in, when it is brightest, it is at the finger, or above it where that is behind a hill
    x: x === undefined ? v.x + v.w * rnd(left, 0.8) : x - d * 310,
    y: y === undefined ? rnd(v.y + 14, lowest) : Math.min(y, lowest) - 100,
    d
  };
  return { step: t => ((star.t = t), t < 1.1 || ((star = null), false)) };
}
export function drawStar() {
  if (!star) return;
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
// Northern lights that breathe slowly, and now and then swell for a while. `strength` is 1 where they fill the sky
export function northernLights(strength = 1) {
  let swell = 0;
  return {
    // For the place's mood: sets how bright they are and the green they lend to the snow, and says how bright
    shine(mood, t, dt) {
      swell = Math.max(0, swell - dt / 14);
      const a = strength * (0.62 + 0.28 * Math.sin(t * 0.11) + 0.12 * Math.sin(t * 0.37 + 1) + ease(Math.sin(swell * Math.PI)) * 1.5); // prettier-ignore
      mood.aurora = a;
      mood.aur = [0.004 * a, 0.03 * a, 0.022 * a];
      return a;
    },
    swells: { odds: 1.6, start: () => ((swell = 1), { step: t => t < 14 }) }
  };
}
// The Milky Way, as a sheet for the backdrop: a pale band of light through the points of `line`, with a dark cleft along it
// and more stars in it than beside it. `wide` is how far it spreads
export function milkyWay(w, h, line, wide, R) {
  const s = new Sheet(w, h, { ss: 0.8 }),
    // a point that far along the band, from 0 to 1, moved off to the side by `off`
    at = (t, off) => {
      const f = t * (line.length - 1),
        i = Math.min(line.length - 2, f | 0),
        [[ax, ay], [bx, by]] = [line[i], line[i + 1]],
        long = Math.hypot(bx - ax, by - ay);
      return [mix(ax, bx, f - i) - ((by - ay) / long) * off, mix(ay, by, f - i) + ((bx - ax) / long) * off];
    },
    side = spread => (R(-1, 1) + R(-1, 1)) * spread,
    // a soft round patch, bright or dark. The band fades out before the edge of the sheet, so no cut shows
    patch = ([x, y], r, [color, glow], strength) => {
      if (Math.min(x, y, w - x, h - y) < r) return;
      for (const [q, rgb] of [[s.a, color], [s.e, glow]]) {
        const g = q.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${rgb},${strength})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        q.fillStyle = g;
        q.fill(oval(x, y, r, r));
      }
    }; // prettier-ignore
  const N = 760;
  for (let i = 0; i < N; i++) patch(at(i / N, side(wide * 0.36)), R(30, 100), ['190,200,240', '128,146,214'], R(0.02, 0.055)); // prettier-ignore
  for (let i = 0; i < 140; i++) patch(at(i / 140, side(wide * 0.1) + wide * 0.05 * Math.sin(i / 9)), R(8, 34), ['12,15,40', '6,8,24'], R(0.12, 0.34)); // prettier-ignore
  for (let i = 0; i < 3000; i++) s.fill(oval(...at(R(), side(wide * (i % 2 ? 0.55 : 0.3))), R() ** 5 * 1.6 + 0.5), '#fff', -990, 0, 0, R() < 0.2 ? '#ffe2c0' : '#dfe8ff'); // prettier-ignore
  return s;
}

// Cloud that comes up out of the valley, hides the mountain, and clears again. It is drawn in soft billows, with the moon on
// them. `drift()` sets it off, and `draw(x, y)` goes in the backdrop, with the point where its foot rests when it is highest
export function cloudBank(R) {
  const s = new Sheet(1000, 420, { ss: 0.6, side: 220 }); // room for the billows at its ends
  // three heaps of unlike height, and smaller billows toward the top so that its outline is ragged
  const heaps = [[320, 250, 150], [480, 250, 240], [640, 250, 180]]; // prettier-ignore
  for (let i = 0; i < 260; i++) {
    const [mid, wide, high] = heaps[i % 3],
      along = R(-1, 1),
      rise = R() * (1 - along ** 2),
      y = 336 - rise * high,
      x = mid + along * wide + rise * 60, // it leans to the right
      r = R(26, 100) * (1.15 - rise * 0.6),
      pale = R(0.8, 1.35) * (1.2 - y / 700);
    for (const [c, color] of [[s.a, [196, 208, 240]], [s.e, [92, 104, 142]]]) {
      const soft = c.createRadialGradient(0, 0, 0, 0, 0, r),
        tint = color.map(n => (n * pale) | 0);
      soft.addColorStop(0, `rgba(${tint},.4)`);
      soft.addColorStop(0.5, `rgba(${tint},.16)`);
      soft.addColorStop(1, `rgba(${tint},0)`);
      c.save();
      c.translate(x, y);
      c.scale(1.5, 0.75); // drawn out sideways, as cloud lies
      c.fillStyle = soft;
      c.fill(oval(0, 0, r));
      c.restore();
    }
  }
  let up = 0; // from 0 to 1
  return {
    drift: () => ({ step: t => ((up = Math.sin(clamp(t / 20, 0, 1) * Math.PI) ** 0.6), t < 20) }),
    draw(x, y) {
      if (up > 0.01) draw(s, x - 60 * (1 - up), y - 60 * up, { py: 1, sz: -4000, al: up, k: 1.15, fog: 0.05, em: 0.5 });
    }
  };
}
