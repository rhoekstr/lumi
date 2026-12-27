// Hills far behind a place
import { oval, path } from '../engine/sheet.js';

// A range of hills on the horizon, through the points given. `side` is how far it faces right.
export function ridge(far, y0, pts, col, side, R) {
  let p = `M-10 340L-10 ${y0}`;
  pts.forEach(([x, y], i) => {
    const [px, py] = i ? pts[i - 1] : [-10, y0],
      mx = (px + x) / 2;
    p += `C${mx} ${py} ${mx} ${y} ${x} ${y}`;
  });
  p = path(p + 'L2090 340Z');
  far.fill(p, col, -1000, side, 0.6);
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
}
