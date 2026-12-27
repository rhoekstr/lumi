// Hills far behind a place
import { oval, path } from '../engine/sheet.js';
import { mix } from '../engine/stage.js';

// A range of hills on the horizon, through the points given. `side` is how far it faces right.
// Gives back how high it is at any x, for the trees on it.
export function ridge(far, y0, pts, col, side, R) {
  const line = [[-10, y0], ...pts];
  let p = `M-10 340L-10 ${y0}`;
  pts.forEach(([x, y], i) => {
    const [px, py] = line[i],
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
  return x => {
    const i = line.findIndex(q => q[0] >= x),
      [[x0, from], [x1, to]] = [line[i - 1], line[i]];
    let lo = 0,
      hi = 1;
    // x does not run evenly along the curve, so look for the place where it is this far across
    for (let n = 0; n < 12; n++) {
      const t = (lo + hi) / 2,
        at = mix(x0, x1, 1.5 * t * (1 - t) + t ** 3);
      if (at < x) lo = t;
      else hi = t;
    }
    return mix(from, to, lo * lo * (3 - 2 * lo));
  };
}
