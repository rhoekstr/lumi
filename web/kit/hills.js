// Hills far behind a place
import { box, oval, path, poly } from '../engine/sheet.js';
import { clamp, mix } from '../engine/stage.js';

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

// A bare rocky mountain through the points given, down to the foot of the sheet, with snow on its ledges.
// The moon stands to the left. `snow` is the color of the snow, as three numbers. Gives back how high it is at any x
export function crag(far, pts, rock, snow, R) {
  const base = far.h,
    [x0] = pts[0],
    [x1] = pts.at(-1),
    height = x => {
      const i = Math.max(
          1,
          pts.findIndex(p => p[0] >= x)
        ),
        [[ax, ay], [bx, by]] = [pts[i - 1], pts[i]];
      return ay + ((by - ay) * (x - ax)) / (bx - ax);
    },
    line = [];
  for (let x = x0; x <= x1; x += 7) line.push([x, height(x) + R(-5, 5)]);
  const all = poly([x0, base], ...line, [x1, base]);
  far.fill(all, rock, -1000, 0.1, 0.4);
  far.ink(poly(...line), 5, `rgba(${snow},.17)`); // the ridge stays clear of a dark sky
  far.within(all, () => {
    // the rock falls in ribs, pale on the left and dark on the right
    for (let x = x0; x < x1; x += R(9, 24)) {
      let y = height(x) + R(-4, 30),
        X = x,
        side = [[X, y]];
      const drift = (x - (x0 + x1) / 2) / (x1 - x0);
      while (y < base) side.push([(X += drift * 26 + R(-9, 9)), (y += R(14, 34))]);
      const wide = R(5, 17);
      far.wash(poly(...side, ...side.map(([a, b]) => [a - wide * (0.5 + (b - side[0][1]) / 260), b]).reverse()), `rgba(${snow},${R(0.12, 0.42)})`); // prettier-ignore
      far.ink(path('M' + side.join('L')), R(2, 6), `rgba(10,14,32,${R(0.18, 0.42)})`);
    }
    // snow held on the ledges, and lying deep near the foot
    for (let i = 0; i < 330; i++) {
      const X = R(x0, x1),
        Y = height(X) + R() ** 0.7 * (base - height(X)),
        w = R(5, 19) * (0.5 + Y / 400),
        tilt = clamp((height(Math.min(x1, X + 9)) - height(Math.max(x0, X - 9))) / 18, -0.9, 0.9) * w * 0.42; // ledges follow the slope
      far.wash(path(`M${X - w} ${Y - tilt + R(-3, 3)}Q${X} ${Y - R(2, 7)} ${X + w} ${Y + tilt + R(-3, 6)}Q${X} ${Y + R(1, 6)} ${X - w} ${Y - tilt}Z`), `rgba(${snow},${R(0.14, 0.5)})`); // prettier-ignore
    }
    for (let i = 0; i < 8; i++) far.wash(box(x0, base - 24 - i * 15, x1 - x0, 24 + i * 15), `rgba(${snow},.07)`);
  });
  return height;
}

// Paler toward the foot, where the snow lies open. It starts at `y`
export function haze(far, y, strong = 0.8) {
  const low = far.a.createLinearGradient(0, y, 0, far.h);
  low.addColorStop(0, 'rgba(150,164,206,0)');
  low.addColorStop(1, `rgba(150,164,206,${strong})`);
  far.wash(box(0, y, far.w, far.h - y), low);
}

// High snowy mountains with a broken ridge, through the points given. Every summit, large or small, has a lit side and a side
// in shadow, with a spur coming down between them. The moon stands to the left
export function peaks(far, pts, R, { lit = '#c6d1f2', shade = '#8d9ac8', rock = 'rgba(70,78,122,.45)' } = {}) {
  let line = pts;
  for (let rough = 0.2, i = 0; i < 4; i++, rough *= 0.86)
    line = line.flatMap(([x, y], n) => {
      if (!n) return [[x, y]];
      const [px, py] = line[n - 1],
        t = R(0.35, 0.65);
      return [[mix(px, x, t), mix(py, y, t) + R(-1, 1) * rough * (x - px)], [x, y]]; // prettier-ignore
    });
  const all = path(`M${line[0][0]} ${far.h}L${line.join('L')}V${far.h}Z`);
  far.fill(all, lit, -1000, -0.2, 0.6);
  // a zigzag down from a point, leaning one way
  const down = ([x, y], deep, lean) => {
    const way = [];
    for (let t = 0.14, side = 1; t < 1; t += R(0.1, 0.18), side = -side) way.push([x + lean * deep * t + side * deep * R(0.02, 0.07), y + deep * t]); // prettier-ignore
    return way;
  };
  far.a.save();
  far.a.clip(all);
  line.forEach((top, n) => {
    if (!n || top[1] > line[n - 1][1] || top[1] >= (line[n + 1]?.[1] ?? 0)) return;
    // to the right, as far as the ridge goes on falling
    let to = n + 1;
    while (line[to + 1]?.[1] > line[to][1] || line[to + 2]?.[1] > line[to][1] + 3) to++;
    const [x, y] = line[to] || top,
      deep = 34 + (y - top[1]) * R(2.2, 3.4),
      spur = down(top, deep, R(-0.12, 0.2));
    far.wash(poly(top, ...line.slice(n + 1, to + 1), [x + deep * 0.1, y + deep * 0.3], ...spur.reverse()), shade);
    // bare rock below the summit, where it is too steep for snow
    for (let i = 0; i < deep / 22; i++) {
      const t = R(0.1, 0.7),
        [u, v] = [top[0] + deep * R(-0.3, 0.3) * t, top[1] + deep * t],
        w = R(3, 9);
      far.wash(poly([u, v], [u + w, v + w * 1.1], [u + w * 0.7, v + w * 2.6], [u - w * 0.3, v + w * 1.2]), rock);
    }
  });
  far.a.restore();
}
