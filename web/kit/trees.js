// Trees any place can plant. Each gives back a sheet with its snow on a layer of its own.
import { Sheet, box, oval, path } from '../engine/sheet.js';
import { SNOW, clamp, mix } from '../engine/stage.js';
import { world } from '../engine/world.js';
import { dice } from './snow.js';

const NEEDLES = ['#1b3a36', '#22463c', '#16302f', '#2c5344', '#1e3d42', '#38604a'];

// A tuft of long needles with snow lying on it. `side` is how far it faces right.
function tuft(sheet, x, y, wide, side, load, roll) {
  const high = wide * 0.56,
    color = () => NEEDLES[Math.floor(roll(0, NEEDLES.length))];
  const spray = (count, from, to, long) => {
    for (let i = 0; i < count; i++) {
      const a = roll(from, to),
        reach = roll(0.45, 0.95),
        ax = x + Math.cos(a) * wide * 0.5 * reach,
        ay = y + Math.sin(a) * high * 0.5 * reach,
        l = long * roll(0.7, 1.2);
      sheet.line(
        path(
          `M${ax} ${ay}q${Math.cos(a) * l * 0.5} ${Math.sin(a) * l * 0.4} ${Math.cos(a) * l} ${Math.sin(a) * l * 0.8 + 2}`
        ),
        roll(1.6, 2.8),
        color(),
        0,
        side * 0.6 + Math.cos(a) * 0.25,
        0.15 - Math.sin(a) * 0.3
      );
    }
  };
  for (let i = 0; i < 6; i++)
    sheet.fill(
      oval(x + roll(-0.3, 0.3) * wide, y + roll(-0.18, 0.2) * high, wide * roll(0.2, 0.32), high * roll(0.3, 0.44)),
      color(),
      0,
      side * 0.6,
      0.1
    );
  const long = Math.min(17, 6 + wide * 0.12);
  spray(Math.round(18 + wide * 0.3), 0, Math.PI * 2, long);
  if (roll(0, 1) < load) {
    const lumps = 4;
    for (let i = 0; i < lumps; i++) {
      const t = (i + 0.5) / lumps - 0.5;
      sheet.fill(
        oval(
          x + t * wide * 0.82 + roll(-2, 2),
          y - high * (0.36 - 0.5 * t * t) + roll(-2, 1),
          wide * roll(0.13, 0.21),
          high * roll(0.13, 0.22)
        ),
        SNOW,
        0,
        side * 0.5 + t * 0.5,
        0.68
      );
    }
    sheet.tint(oval(x, y + high * 0.12, wide * 0.6, high * 0.3), 'rgba(92,118,172,.3)');
  }
  // needles in front of the snow break up its lower edge
  spray(Math.round(8 + wide * 0.16), 0.15, Math.PI - 0.15, long);
}

// A Scots pine: a bare trunk that turns orange higher up, and an open crown of snowy tufts.
// `bare` is how much of the height is trunk alone.
export function pine(wide, high, seed, { bare = 0.42 } = {}) {
  const sheet = new Sheet(wide, high, { ss: 1.3, snow: 1 }),
    roll = dice(seed),
    thick = 5 + high * 0.018,
    bend = roll(-0.05, 0.05) * wide;
  // u is 0 at the foot and 1 at the top
  const at = u => [
    wide / 2 + (0.04 * u + Math.sin(u * 3) * 0.02) * wide + Math.sin(u * 5) * bend,
    high * (1 - 0.94 * u)
  ];
  for (let i = 0; i < 9; i++) {
    const t = i / 9,
      [ax, ay] = at(0.94 * t),
      [bx, by] = at((0.94 * (i + 1.15)) / 9);
    sheet.line(
      path(`M${ax} ${ay}L${bx} ${by}`),
      thick * (1 - 0.68 * t),
      t < 0.35 ? '#5a4640' : t < 0.6 ? '#84533a' : '#a5653d',
      0,
      0.1,
      0.05
    );
  }
  for (let i = 0; i < high / 9; i++) {
    const u = roll(0, 0.8),
      [x, y] = at(u),
      w = thick * (1 - 0.72 * u) * 0.4;
    sheet.ink(path(`M${x + roll(-w, w)} ${y}q${roll(-1, 1)} 5 0 ${roll(6, 14)}`), 1.2, 'rgba(24,12,14,.4)');
  }
  // dead stubs on the bare part, then boughs from the bottom of the crown up
  for (let i = 0; i < 3; i++) {
    const [x, y] = at(roll(bare * 0.55, bare * 0.95)),
      d = roll(0, 1) < 0.5 ? -1 : 1;
    sheet.line(path(`M${x} ${y}l${d * roll(8, 20)} ${roll(-5, 4)}`), 2, '#4a3a36');
  }
  const tufts = [],
    boughs = Math.round(7 + high / 60),
    room = wide * 0.5 - 28; // keep every needle on the sheet
  for (let i = 0; i < boughs; i++) {
    const c = (i + roll(0, 0.7)) / boughs, // 0 at the bottom of the crown, 1 at the top
      [x, y] = at(mix(bare, 0.92, c)),
      d = i % 2 ? 1 : -1,
      size = wide * roll(0.17, 0.25) * (1 - 0.25 * c),
      round = Math.sqrt(Math.max(0.05, 1 - (c * 1.25 - 0.35) ** 2)), // widest a third of the way up
      reach = Math.min(wide * 0.36 * round * roll(0.7, 1.1), room - size * 0.6),
      ex = x + d * reach,
      ey = y - reach * roll(0.15, 0.55);
    sheet.line(
      path(`M${x} ${y}Q${mix(x, ex, 0.6)} ${mix(y, ey, 0.25)} ${ex} ${ey}`),
      2 + thick * 0.24 * (1 - c),
      '#7a4d38'
    );
    // each bough splits into a loose cloud of tufts
    const cloud = Math.round(roll(2.5, 4.4));
    for (let k = 0; k < cloud; k++) {
      const t = 1 - k * roll(0.2, 0.3);
      tufts.push([
        mix(x, ex, t) + roll(-0.1, 0.1) * size,
        mix(y, ey, t ** 1.5) + roll(-0.45, 0.3) * size,
        size * roll(0.7, 1.05),
        d * t * 0.8
      ]);
    }
  }
  const [tx, ty] = at(0.95);
  for (let i = -1; i < 2; i++) tufts.push([tx + i * wide * 0.08, ty + Math.abs(i) * wide * 0.07, wide * 0.17, i * 0.6]);
  tufts.sort((a, b) => a[1] - b[1]);
  for (const [x, y, size, side] of tufts) tuft(sheet, x, y, size, side, 0.85, roll);
  return sheet;
}

// A spruce, laid in bough by bough. `load` is how many boughs carry snow.
export function spruce(w, h, seed, load) {
  const R = dice(seed),
    s = new Sheet(w, h, { ss: 1.3, snow: 1 }),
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

// A bare tree in winter. It is a birch, white with frost, unless it gets another `bark`. `thick` is its trunk,
// and `tall` its size when the sheet has room to spare above it
export function birch(w, h, seed, { bark = '#b9b2ab', twig = '#5d4c49', thick = 9, tall = h } = {}) {
  const R = dice(seed),
    s = new Sheet(w, h, { ss: 1.4, snow: 1 });
  const go = (x, y, a, l, t) => {
    const x1 = x + Math.cos(a) * l,
      y1 = y + Math.sin(a) * l,
      bx = R(-6, 6);
    s.line(path(`M${x} ${y}q${bx} ${-l * 0.5} ${x1 - x} ${y1 - y}`), t, t > 3.4 ? bark : twig, 0, 0.1, 0.1);
    if (t > 3.4)
      for (let i = 0; i < 4; i++) {
        const u = R(),
          bend = 2 * u * (1 - u); // the branch curves, and its marks stay on it
        s.ink(path(`M${x + bend * bx + u * u * (x1 - x) - t * 0.4} ${y - bend * l * 0.5 + u * u * (y1 - y)}h${t * 0.7}`), 1.6, 'rgba(30,24,30,.75)'); // prettier-ignore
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
  go(w / 2, h, -1.5708, tall * 0.24, thick);
  return s;
}

// A row of bare poplars, tall and thin like brooms standing on their handles
export function poplars(w, h, n, seed) {
  const s = new Sheet(w, h, { ss: 1.3, snow: 1 }),
    R = dice(seed);
  for (let i = 0; i < n; i++) {
    const x = (w * (i + 0.5)) / n + R(-4, 4),
      top = h * R(0.02, 0.2),
      half = (w / n) * R(0.32, 0.46),
      tall = h - top;
    s.line(path(`M${x} ${h}L${x + R(-2, 2)} ${top + tall * 0.2}`), 6, '#5d5152', 0, 0.1, 0.1);
    for (let j = 0; j < 46; j++) {
      const t = R(0.08, 0.86), // how far up it leaves the trunk
        y = h - tall * t,
        long = Math.min(tall * R(0.14, 0.34), y - top),
        out = half * R(-1, 1) * Math.sin(Math.PI * Math.min(0.96, t + 0.12)) ** 0.6;
      s.line(path(`M${x} ${y}Q${x + out} ${y - long * 0.3} ${x + out} ${y - long}`), R(1, 2.6), j % 3 ? '#6d5f5e' : '#85746c', 0, out / half / 2, 0.1);
      if (j % 4 === 0) s.line(path(`M${x + out * 0.8} ${y - long * 0.3}Q${x + out} ${y - long * 0.5} ${x + out} ${y - long * 0.8}`), 2.4, SNOW, 1, 0, 0.7);
    }
  }
  return s;
}

// Boughs reaching into the picture from its edge. Each branch is [x, y, tip x, tip y, thickness].
export function boughs() {
  const branches = [
      [-10, 60, 235, 235, 12],
      [-10, 10, 285, 104, 14],
      [60, -20, 330, 30, 12]
    ],
    sheet = new Sheet(560, 380, { ss: 1.2, snow: 1 }),
    roll = dice(31),
    tufts = [];
  for (const [x0, y0, x1, y1, thick] of branches) {
    const at = t => [mix(x0, x1, t), mix(y0, y1, t) - 48 * t * (1 - t)];
    for (let i = 0; i < 12; i++) {
      const [ax, ay] = at(i / 12),
        [bx, by] = at((i + 1.1) / 12);
      sheet.line(path(`M${ax} ${ay}L${bx} ${by}`), thick * (1 - (0.7 * i) / 12), i < 5 ? '#4a332c' : '#6b4636');
    }
    for (let i = 0; i < 9; i++) {
      const t = (i + roll(0.3, 0.9)) / 9,
        [x, y] = at(t),
        a = Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? 1 : -1) * roll(0.4, 0.9),
        reach = roll(24, 62) * (1.15 - 0.6 * t),
        ex = x + Math.cos(a) * reach,
        ey = y + Math.sin(a) * reach;
      sheet.line(path(`M${x} ${y}L${ex} ${ey}`), 3, '#4a332c');
      tufts.push([ex, ey, roll(58, 84) * (1.1 - 0.35 * t)]);
    }
    tufts.push([x1, y1, 62]);
  }
  tufts.sort((a, b) => a[1] - b[1]);
  for (const [x, y, size] of tufts) tuft(sheet, x, y, size, 0.1, 0.8, roll);
  return sheet;
}

// The outline of a far-off pine, for a tree line on the horizon
export function farPine(x, foot, high, roll) {
  const top = foot - high,
    w = high * roll(0.2, 0.3);
  return path(
    `M${x - 0.8} ${foot}V${foot - high * 0.45}Q${x - w * 1.2} ${foot - high * 0.42} ${x - w} ${foot - high * 0.66}` +
      `Q${x - w * 0.9} ${top + high * 0.08} ${x} ${top}Q${x + w * 0.8} ${top + high * 0.06} ${x + w * 0.9} ${foot - high * 0.6}` +
      `Q${x + w * 1.1} ${foot - high * 0.42} ${x + 0.8} ${foot - high * 0.45}V${foot}Z`
  );
}

// The outline of a far-off spruce: a narrow spire with ragged edges
export function farSpruce(x, foot, high, roll) {
  const w = high * roll(0.15, 0.22);
  let left = '',
    right = '';
  for (const t of [0.3, 0.52, 0.74, 0.95]) {
    left = `L${x - w * t * 0.62} ${foot - high * (1 - t)}L${x - w * t} ${foot - high * (0.96 - t) + 1}` + left;
    right += `L${x + w * t} ${foot - high * (0.96 - t) + 1}L${x + w * t * 0.62} ${foot - high * (1 - t)}`;
  }
  return path(`M${x} ${foot - high}${right}L${x} ${foot}${left}Z`);
}

// Snow comes down off one of the trees
export function sift(things) {
  const { x, w } = world.view,
    all = things.filter(t => t.bend && !t.solid && t.z < 0), // a mailbox bends too, but it is solid
    seen = all.filter(t => t.x > x && t.x < x + w),
    trees = seen.length ? seen : all,
    t = trees[(Math.random() * trees.length) | 0];
  t.shake(t.x, t.y - t.sheet.h * t.k * 0.6, 0.7);
  return { step: t => t < 1 };
}
