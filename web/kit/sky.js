// A shooting star any place's sky can have. Draw it before the hills.
import { Sheet, box } from '../engine/sheet.js';
import { rnd } from '../engine/stage.js';
import { draw } from '../engine/draw.js';
import { world } from '../engine/world.js';

const streak = new Sheet(200, 6, { ss: 1 });
let star = null;
export function shootingStar() {
  const v = world.view;
  star = {
    t: 0,
    x: v.x + v.w * rnd(0.2, 0.8),
    y: Math.max(v.y + 30, rnd(40, 150)),
    d: Math.random() < 0.5 ? 1 : -1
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
