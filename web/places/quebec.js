// The long wooden terrace high over the St. Lawrence in Québec City, looking at the toboggan slide. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, calm, clamp, groundY, mix, rnd, scaleAt } from '../engine/stage.js';
import { Lamp, standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { puff } from '../engine/snowfield.js';
import { world } from '../engine/world.js';
import { api } from '../engine/engine.js';
import { did } from '../engine/did.js';
import { fire } from '../engine/surprises.js';
import { later } from '../engine/later.js';
import { Flame, putOut, relight } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { House, boarded, slideOff } from '../kit/house.js';
import { owl } from '../kit/owl.js';
import { Actor, crossing, live, person, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, shade, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice, lip, ragged } from '../kit/snow.js';
import { cap } from '../kit/solid.js';
import { snowman } from '../kit/snowman.js';
import { sift, spruce } from '../kit/trees.js';
import notices from './quebec-notices.js';

let far, feet, hut, kiosk, row, sign, signLamp;
let houses = [],
  things = [],
  lamps = [],
  posts = [], // the globe lamps
  floes = [], // the ice, twice over, so it can go by without an end
  hoops = []; // the lights over the slide, in three parts
const parts = {};

/* ---------- The slide ---------- */
// It comes down the side of the hill and runs out on the terrace, toward us. `t` is from 0 at its foot to 1 at the top,
// and `u` from 0 where the flat part begins to 1 where it ends
const FOOT = -628,
  END = -300;
const rampAt = t => ({ x: 1010 + 84 * t ** 1.3, y: 582 - 396 * t ** 0.93, half: mix(50, 15, t ** 0.7) });
const laneAt = u => ({ x: mix(1010, 950, u), z: mix(FOOT, END, u), half: mix(50, 84, u) });

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [1290, -290],
    [1130, -215],
    [800, -110],
    [470, 180],
    [330, 1150]
  ]
];
function ground(x, z) {
  const h = open(PATHS, x, z) * 0.72 + drifts(houses, x, z) * 0.9 + mounds(feet, x, z) * 0.8;
  const u = (z - FOOT) / (END - FOOT);
  if (u < 0 || u > 1.1) return h;
  const { x: mid, half } = laneAt(Math.min(1, u)),
    off = Math.abs(x - mid) / half;
  // flat where the toboggans run, with the snow they throw out heaped along the boards
  if (off < 1) return h * 0.1;
  return h + 9 * scaleAt(z) * Math.exp(-((off - 1.2) ** 2) * 14);
}

/* ---------- Far away ---------- */
// The other shore, low and full of windows, and the river below us. The ice goes by on it in broken plates
function river() {
  const R = dice(17);
  far = new Sheet(2080, 600, { ss: 1.1 });
  const top = x => 362 + 12 * Math.sin(x / 190) + 7 * Math.sin(x / 61 + 2);
  let d = 'M0 600';
  for (let x = 0; x <= 2080; x += 20) d += `L${x} ${top(x) - 16 - 10 * Math.sin(x / 330)}`;
  far.fill(path(d + 'V600Z'), '#2a3558', -1000, 0, 0.3);
  d = 'M0 600';
  for (let x = 0; x <= 2080; x += 16) d += `L${x} ${top(x) + R(-3, 3)}`;
  far.fill(path(d + 'V600Z'), '#3a4770', -995, 0, 0.35);
  // snow on the bluff, and the woods that break it up
  for (let i = 0; i < 420; i++) {
    const x = R(2080),
      y = top(x) + R(2, 46);
    far.wash(oval(x, y, R(5, 26), R(1.5, 5), R(-0.2, 0.2)), i % 3 ? 'rgba(20,26,52,.34)' : 'rgba(205,216,244,.26)');
  }
  const water = (parts.water = new Sheet(2080, 156, { ss: 1 }));
  water.fill(box(0, 0, 2080, 156), '#141c3a', -990, 0, 0.8);
  // windows and street lamps over there, and their light on the water
  for (let i = 0; i < 210; i++) {
    const x = R(2080),
      y = Math.min(406, top(x) + R(4, 50)),
      warm = R() < 0.8 ? '#ffb765' : '#dbe6ff',
      big = R() < 0.18;
    far.fill(oval(x, y, big ? 1.9 : 1.2), warm, -985, 0, 0, warm);
    if (!big) continue;
    far.wash(oval(x, y, 6), 'rgba(255,196,120,.16)');
    for (let k = 0; k < 9; k++) {
      water.e.fillStyle = `rgba(255,176,92,${0.3 * (1 - k / 9) ** 1.5})`;
      water.e.fill(oval(x + R(-2, 2), 4 + k * R(4, 6), R(1.5, 4.5), 0.8));
    }
  }
  // a sheet of ice whose two ends fit together
  const ice = (parts.ice = new Sheet(2080, 156, { ss: 1 }));
  for (let i = 0; i < 520; i++) {
    const q = (i / 520) ** 1.25, // the nearest last
      y = 4 + q * 150,
      w = mix(9, 74, q) * R(0.5, 1.5),
      h = w * R(0.13, 0.22),
      x = R(2080),
      n = 7,
      turn = R(6);
    if (Math.sin(x / 130 + q * 9) + Math.sin(x / 57 - q * 4) < -0.9) continue; // open water
    const at = [...Array(n)].map((_, k) => {
      const a = turn + (k * 6.283) / n,
        r = R(0.72, 1.06);
      return [Math.cos(a) * w * r, Math.sin(a) * h * r];
    });
    for (const by of x < 100 ? [0, 2080] : x > 1980 ? [0, -2080] : [0]) {
      ice.fill(poly(...at.map(([a, b]) => [x + by + a, y + b + h * 0.22])), '#5f7098', -970, 0, 0.1);
      ice.fill(poly(...at.map(([a, b]) => [x + by + a, y + b])), i % 4 ? '#b4c1de' : '#98a8cc', -970, 0, 0.8);
    }
  }
}

/* ---------- The hill, the wall and the houses on it ---------- */
const crest = x => 172 + 330 * Math.exp(-(((x - 880) / 175) ** 2)) + 7 * Math.sin(x / 60) - (x - 900) * 0.012;
const wallTop = x => 480 - (x - 1130) * 0.1;
// A bare tree, small and far
function bare(s, x, y, len, angle, thick, R) {
  const X = x + Math.cos(angle) * len,
    Y = y + Math.sin(angle) * len;
  s.ink(path(`M${x} ${y}L${X} ${Y}`), thick, '#211d2c');
  if (thick < 0.5) return;
  for (let i = 0; i < 3; i++) bare(s, X, Y, len * R(0.55, 0.82), angle + R(-0.6, 0.6), thick * 0.6, R);
}
function hill() {
  const R = dice(23),
    s = (parts.hill = new Sheet(1222, 440, { ss: 1.3 }));
  s.through([1, 0, 0, 1, -838, -130], () => {
    let d = 'M838 575';
    for (let x = 884; x <= 2060; x += 16) d += `L${x} ${crest(x)}`;
    const all = path(d + 'V575Z');
    s.fill(all, '#aebad6', 0, -0.15, 0.7);
    s.within(all, () => {
      for (let i = 0; i < 90; i++) {
        const x = R(960, 2060);
        s.wash(oval(x, crest(x) + R(16, 260), R(20, 90), R(3, 10), -0.1), i % 2 ? 'rgba(70,86,136,.14)' : 'rgba(234,240,255,.16)'); // prettier-ignore
      }
    });
    // the wood on the steep side, where the slide comes down
    for (let i = 0; i < 46; i++) {
      const x = 930 + 330 * R() ** 1.2,
        y = crest(x) + 6 + R(0, 150) * clamp((x - 930) / 160, 0, 1);
      bare(s, x, Math.min(y, 560), R(13, 24), -1.57 + R(-0.12, 0.12), R(1.7, 2.8), R);
    }
  });
}
// The wall at its foot, of gray stone, with an iron fence and snow along the top
function wall() {
  const R = dice(29),
    s = (parts.wall = new Sheet(960, 206, { ss: 1.3 }));
  s.through([1, 0, 0, 1, -1110, -360], () => {
    s.fill(poly([1118, 575], [1118, wallTop(1118)], [2060, wallTop(2060)], [2060, 575]), '#77788a', 0, 0, 0.05);
    for (let k = 0, y = 0; y < 170; k++, y += 13) {
      s.ink(path(`M1118 ${wallTop(1118) + y}L2060 ${wallTop(2060) + y * 1.05}`), 1, 'rgba(34,34,52,.42)');
      for (let x = 1118 + (k % 2) * 13; x < 2060; x += R(20, 34)) {
        s.ink(path(`M${x} ${wallTop(x) + y}v13`), 1, 'rgba(34,34,52,.4)');
        if (R() < 0.3) s.wash(box(x, wallTop(x) + y, 22, 12), R() < 0.5 ? 'rgba(200,200,220,.14)' : 'rgba(30,28,48,.16)'); // prettier-ignore
      }
    }
    for (let x = 1124; x < 2060; x += 9) s.ink(path(`M${x} ${wallTop(x)}v-15`), 1.1, '#1d2230');
    s.ink(path(`M1118 ${wallTop(1118) - 13}L2060 ${wallTop(2060) - 13}`), 1.6, '#1d2230');
    s.line(path(`M1116 ${wallTop(1116) - 1}L2060 ${wallTop(2060) - 1}`), 6, SNOW, 8, 0, 0.8);
  });
}
// A row of tall old houses behind the wall: steep roofs, dormers, and chimneys built into the walls between them
function town() {
  const R = dice(31),
    s = (parts.row = new Sheet(680, 330, { ss: 1.4 }));
  s.through([1, 0, 0, 1, -1390, -130], () => {
    const HOUSES = [
      [1408, 116, 132, '#5d3f34', '#454a5c'],
      [1526, 108, 146, '#b9ab8c', '#6d2b2b'],
      [1636, 158, 140, '#7d4030', '#3a6152'],
      [1796, 120, 152, '#6f727e', '#454a5c'],
      [1918, 140, 138, '#74463a', '#3a6152']
    ];
    for (const [x, w, h, wall, roof] of HOUSES) {
      const foot = wallTop(x) + 14,
        eave = foot - h,
        lit = () => (R() < 0.5 ? '#ffb861' : null);
      s.fill(box(x + w - 11, eave - 62, 15, 60), '#6a4a40', -2, 0, 0.1); // the chimney
      s.fill(box(x + w - 13, eave - 66, 19, 6, 3), SNOW, -1, 0, 0.8);
      s.fill(box(x, eave, w, h), wall, 0, 0, 0.05);
      s.fill(
        poly([x - 3, eave + 1], [x + 13, eave - 42], [x + w - 13, eave - 42], [x + w + 3, eave + 1]),
        roof,
        1,
        0,
        0.45
      );
      s.fill(poly([x + 8, eave - 40], [x + 16, eave - 49], [x + w - 16, eave - 49], [x + w - 8, eave - 40]), SNOW, 2, 0, 0.8); // prettier-ignore
      s.wash(poly([x + 4, eave - 16], [x + 9, eave - 31], [x + w * 0.6, eave - 27], [x + w * 0.4, eave - 17]), 'rgba(232,238,255,.42)'); // prettier-ignore
      s.fill(box(x - 4, eave - 3, w + 8, 5), SNOW, 3, 0, 0.8);
      const n = Math.round(w / 34),
        gap = w / n;
      for (let i = 0; i < n; i++) {
        const mid = x + gap * (i + 0.5);
        s.fill(path(`M${mid - 8} ${eave - 8}V${eave - 27}L${mid} ${eave - 35}L${mid + 8} ${eave - 27}V${eave - 8}Z`), wall, 3, 0, 0.1); // prettier-ignore
        s.line(path(`M${mid - 9} ${eave - 27}L${mid} ${eave - 36}L${mid + 9} ${eave - 27}`), 3, SNOW, 4, 0, 0.8);
        s.fill(box(mid - 4.5, eave - 25, 9, 14), '#1a2036', 4, 0, 0, lit());
        for (let y = eave + 13; y < foot - 24; y += 38) {
          s.fill(box(mid - 8, y - 2, 16, 26), '#cfc8b8', 1, 0, 0.05);
          s.fill(box(mid - 6, y, 12, 22), '#1a2036', 2, 0, 0, lit());
          s.ink(path(`M${mid} ${y}v22M${mid - 6} ${y + 9}h12`), 1, 'rgba(30,24,30,.8)');
        }
      }
    }
  });
}
function slide() {
  const s = (parts.ramp = new Sheet(240, 450, { ss: 1.7 })),
    R = dice(5),
    edge = by => {
      const left = [],
        right = [];
      for (let i = 0; i <= 24; i++) {
        const { x, y, half } = rampAt(i / 24);
        left.push([x - half * by, y]);
        right.unshift([x + half * by, y]);
      }
      return [left, right];
    },
    STAGE = [1, 0, 0, 1, -920, -150];
  s.through(STAGE, () => {
    // the timber it stands on
    for (let i = 1; i < 11; i++) {
      const { x, y, half } = rampAt(i / 11);
      for (const side of [-1, 1]) s.line(path(`M${x + side * half * 1.2} ${y}L${x + side * half * 1.34} ${Math.min(y + 62 - i * 4, 578)}`), 4.4 - i * 0.24, '#4d3a31', -4, 0, 0.1); // prettier-ignore
    }
    const [l, r] = edge(1.3);
    s.fill(poly(...l, ...r), '#7a5538', 0, 0, 0.3);
    const [a, b] = edge(1.06);
    s.fill(poly(...a, ...b), '#c3d2ec', 2, 0, 0.75);
    // three lanes of ice, with a ridge between each two
    for (const at of [-0.35, 0.35]) {
      const q = edge(at)[0];
      s.ink(path('M' + q.map(p => p.join(' ')).join('L')), 3, 'rgba(236,243,255,.9)');
      s.ink(path('M' + q.map(([x, y]) => `${x + 2.4} ${y}`).join('L')), 1.4, 'rgba(66,84,134,.5)');
    }
    for (let i = 0; i < 60; i++) {
      const t = R(),
        { x, y, half } = rampAt(t),
        at = x + half * R(-0.9, 0.9);
      s.ink(path(`M${at} ${y}l${-1.4 * (1 - t)} ${R(8, 26)}`), 0.8, 'rgba(90,112,164,.3)');
    }
    // rails along both sides
    for (const side of [0, 1]) {
      const q = edge(1.24)[side];
      s.line(path('M' + q.map(([x, y]) => `${x} ${y - 6}`).join('L')), 3, '#a5774a', 5, 0, 0.3);
      s.line(path('M' + q.map(([x, y]) => `${x} ${y - 8}`).join('L')), 1.6, SNOW, 6, 0, 0.8);
    }
  });
  // hoops over it, each with a row of small lamps. From below they look like a golden ladder
  parts.hoops = [0, 1, 2].map(third => {
    const h = new Sheet(240, 450, { ss: 1.7 });
    h.through(STAGE, () => {
      for (let i = third * 5; i < third * 5 + 5; i++) {
        const { x, y, half } = rampAt(0.05 + 0.94 * (1 - (1 - i / 14) ** 1.4)),
          w = half * 1.28,
          high = half * 1.15;
        h.ink(
          path(`M${x - w} ${y}C${x - w} ${y - high * 1.3} ${x + w} ${y - high * 1.3} ${x + w} ${y}`),
          1.8,
          '#596074'
        );
        const n = Math.max(7, Math.round(half / 3.4));
        for (let k = 0; k <= n; k++) {
          const t = k / n,
            m = 1 - t,
            u = x + w * (-(m ** 3) - 3 * m * m * t + 3 * m * t * t + t ** 3),
            v = y - high * 1.3 * 3 * m * t;
          h.wash(oval(u, v, half * 0.12 + 2.4), 'rgba(120,84,60,.16)');
          h.fill(oval(u, v, 1.2 + half * 0.026), '#6e6470', 8, 0, 0, '#ffc97a');
        }
      }
    });
    return h;
  });
  // the flat run of ice at its foot
  const lane = (parts.lane = new Sheet(240, 130, { ss: 1.6 }));
  lane.through([1, 0, 0, 1, -840, -565], () => {
    const at = (u, off) => {
      const { x, z, half } = laneAt(u);
      return [x + half * off, groundY(z) + 2];
    };
    lane.within(poly(at(0, -0.96), at(0, 0.96), at(1, 0.96), at(1, -0.96)), () => {
      // thin paint, so that whatever is pressed into the ground still shows. It starts where the slide ends
      const ice = lane.a.createLinearGradient(0, 574, 0, 612);
      ice.addColorStop(0, 'rgba(128,170,240,0)');
      ice.addColorStop(1, 'rgba(128,170,240,.5)');
      for (const [from, to] of [[-0.96, -0.36], [-0.3, 0.3], [0.36, 0.96]]) lane.fill(poly(at(0, from), at(0, to), at(1, to), at(1, from)), ice, -620, 0, 0.9); // prettier-ignore
      for (let i = 0; i < 44; i++) {
        const u = R(0.08, 0.8),
          off = R(-0.9, 0.9);
        lane.ink(poly(at(u, off), at(u + 0.2, off)), R(0.7, 2), i % 2 ? 'rgba(240,246,255,.5)' : 'rgba(84,118,196,.2)');
      }
    });
  });
  ragged(lane, 124, R);
  // a wooden fence on both sides of it
  // The left one stands in more light, so its wood is darker. The right one is seen nearly end on, so it needs fewer posts
  parts.fence = [-1, 1].map(side => {
    const f = new Sheet(120, 190, { ss: 1.8 }),
      left = side < 0 ? 850 : 980,
      [board, stake, top, n, wide, snow] = side < 0 ? ['#8d6238', '#74502f', '#9a7046', 7, 8, 3] : ['#c08a55', '#a87545', '#cf9c62', 4, 5, 1.8]; // prettier-ignore
    f.through([1, 0, 0, 1, -left, -500], () => {
      const at = (u, up) => {
        const { x, z, half } = laneAt(u);
        return [x + side * half * 1.12, groundY(z) + 4 - up * scaleAt(z)];
      };
      for (const up of [18, 36]) f.fill(poly(at(0, up), at(0, up + 9), at(1, up + 9), at(1, up)), board, 0, side * -0.5, 0.1); // prettier-ignore
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          [x, y] = at(u, 0),
          k = scaleAt(laneAt(u).z);
        f.fill(box(x - (wide / 2) * k, y - 60 * k, wide * k, 64 * k), stake, 2, 0, 0.1);
      }
      f.fill(poly(at(0, 56), at(0, 62), at(1, 62), at(1, 56)), top, 3, 0, 0.6);
      f.line(poly(at(0, 61), at(1, 61)), snow, SNOW, 5, 0, 0.8);
    });
    return f;
  });
}

/* ---------- What stands on the terrace ---------- */
const GREEN = '#2f6352';
// An open pavilion of thin iron posts under a striped roof like a tent
function pavilion() {
  const s = (parts.kiosk = new Sheet(440, 430, { ss: 1.7, snow: 1 })),
    R = dice(41),
    X = 220,
    [EAVE, WIDE] = [196, 196],
    rim = (a, out = 1) => [X - Math.cos(a) * WIDE * out, EAVE + Math.sin(a) * 24 * out];
  // a low round floor
  s.fill(path(`M${X - 178} 394V408A178 25 0 0 0 ${X + 178} 408V394Z`), '#3d4a46', -34, 0, 0.1);
  s.fill(oval(X, 394, 178, 25), '#c6d0e8', -34, 0, 0.8);
  // the posts behind, the lit ceiling, and the railing
  const post = (a, z, color) => {
    const [x, y] = [X - Math.cos(a) * 158, EAVE + 6 + Math.sin(a) * 20],
      foot = 392 + Math.sin(a) * 20;
    s.line(path(`M${x} ${y}V${foot}`), 5, color, z, 0, 0.1);
    s.fill(box(x - 5, foot - 26, 10, 26, 2), color, z, 0, 0.1);
    for (const d of [-1, 1]) {
      s.ink(path(`M${x} ${y + 44}Q${x + d * 3} ${y + 14} ${x + d * 30} ${y + 6}`), 2.4, color);
      s.ink(path(`M${x + d * 4} ${y + 24}a6 6 0 1 0 ${d * 10} -6`), 1.5, color);
    }
  };
  for (const a of [-0.55, -1.2, -1.95, -2.6]) post(a, -30, '#1d3d35');
  s.fill(oval(X, EAVE + 4, WIDE * 0.96, 26), '#4a3a2c', -10, 0, 0, '#b8742e');
  const fence = (from, to, z, color) => {
    const at = (t, up) => {
      const a = mix(from, to, t);
      return [X - Math.cos(a) * 158, 390 + Math.sin(a) * 20 - up];
    };
    for (const up of [4, 38]) s.ink(path('M' + [0, 0.25, 0.5, 0.75, 1].map(t => at(t, up).join(' ')).join('L')), 3, color); // prettier-ignore
    for (let t = 0.04; t < 1; t += 0.055) s.ink(path(`M${at(t, 4).join(' ')}L${at(t, 38).join(' ')}`), 1.4, color);
  };
  fence(-0.1, -3.04, -28, '#1d3d35');
  fence(0.06, 1.3, 10, GREEN);
  fence(1.85, 3.08, 10, GREEN);
  // the roof: broad stripes that run up to a point
  const N = 9,
    top = [X, 66];
  for (let i = 0; i < N; i++) {
    const [a, b] = [(i * Math.PI) / N, ((i + 1) * Math.PI) / N],
      [p, q] = [rim(a), rim(b)],
      hang = ([x, y]) => `${mix(x, X, 0.56)} ${mix(y, top[1], 0.3)}`,
      mid = rim((a + b) / 2);
    s.fill(
      path(
        `M${top.join(' ')}Q${hang(p)} ${p.join(' ')}Q${mid[0]} ${mid[1] + 3} ${q.join(' ')}Q${hang(q)} ${top.join(' ')}Z`
      ),
      i % 2 ? '#ddd9cc' : GREEN,
      6,
      -Math.cos((a + b) / 2) * 0.6,
      0.55
    );
  }
  // a scalloped edge hangs from it
  for (let i = 0; i < 46; i++) {
    const [x, y] = rim(((i + 0.5) * Math.PI) / 46),
      w = 7.4 * Math.sin(((i + 0.5) * Math.PI) / 46) + 1.6;
    s.fill(path(`M${x - w} ${y - 2}V${y + 8}Q${x} ${y + 17} ${x + w} ${y + 8}V${y - 2}Z`), i % 2 ? '#d6d1c2' : '#e8e3d4', 9, 0, 0.05, '#4a2c10'); // prettier-ignore
  }
  for (const a of [0.06, 0.75, 1.3, 1.85, 2.4, 3.08]) post(a, 8, GREEN);
  s.line(path(`M${X} 66V14`), 3.4, '#cfcabb', 6, 0, 0.2);
  s.fill(oval(X, 12, 5), '#cfcabb', 7, 0, 0.4);
  // snow: a cap at the top, and what has slid down to the edge
  s.fill(path(`M${X - 46} 118Q${X - 16} 96 ${X - 7} 58Q${X} 50 ${X + 7} 58Q${X + 18} 98 ${X + 54} 122Q${X + 30} 112 ${X + 18} 128Q${X + 4} 112 ${X - 12} 126Q${X - 26} 110 ${X - 46} 118Z`), SNOW, 12, 0, 0.8); // prettier-ignore
  const line = [];
  for (let i = 0; i <= 10; i++) line.push(rim((i * Math.PI) / 10, 1.01));
  let d = `M${line[0].join(' ')}`;
  for (const [x, y] of line.slice(1)) d += `L${x} ${y}`;
  d += `q8 -8 -10 -16`;
  for (let i = 9; i >= 0; i--) {
    const [x, y] = line[i];
    d += `Q${mix(x, X, 0.12)} ${y - R(26, 48)} ${mix(x, X, 0.05)} ${y - R(10, 26)}`;
  }
  s.fill(path(d + 'Z'), SNOW, 13, 0, 0.8);
}
function buildParts() {
  const R = dice(47);
  parts.shade = shade('#2f4a42');
  parts.tree = spruce(210, 380, 5, 0.75);
  pavilion();
  {
    // the iron railing at the edge of the terrace, with a bank of snow against it
    const s = (parts.rail = new Sheet(1080, 110, { ss: 1.6, snow: 1 }));
    let d = 'M0 110V70';
    const iron = '#2b5648';
    for (let x = 8; x < 1062; x += 11.5) {
      s.ink(path(`M${x} ${x > 1000 ? 66 : 90}V34`), 1.5, iron); // the last ones stand clear of the snow
      s.ink(oval(x + 5.7, 42, 4.2), 1.2, iron);
      s.ink(path(`M${x} 62q5.700 -9 11.500 0`), 1.1, iron);
    }
    for (const [y, w] of [[33, 4], [50, 1.8], [66, 1.8]]) s.line(path(`M0 ${y}H1072`), w, iron, 2, 0, 0.3); // prettier-ignore
    for (const x of [...Array(12).keys()].map(i => 8 + i * 92).concat(1070)) {
      s.fill(box(x - 4, 26, 8, 70, 1), iron, 3, 0, 0.1);
      s.fill(oval(x, 20, 4.6, 6), iron, 3, 0, 0.3);
      s.line(path(`M${x - 4} 25h8`), 3, SNOW, 5, 0, 0.8);
    }
    s.line(path('M0 30H1072'), 3.4, SNOW, 5, 0, 0.8);
    // the bank dies away before the hill
    const low = x => 44 * clamp((x - 1010) / 60, 0, 1);
    for (let x = 0; x < 1080; x += 46)
      d += `Q${x + 23} ${58 + R(-13, 9) + low(x)} ${x + 46} ${70 + R(-7, 7) + low(x + 46)}`;
    s.fill(path(d + 'V110Z'), SNOW, 9, 0, 0.9);
    ragged(s, 104, R);
  }
  {
    // snow against the foot of the wall
    const s = (parts.bank = new Sheet(900, 90, { ss: 1.3 }));
    let d = 'M0 90V62';
    for (let x = 0; x < 900; x += 60) d += `Q${x + 30} ${38 + R(-12, 10)} ${x + 60} ${52 + R(-8, 8)}`;
    s.fill(path(d + 'V90Z'), SNOW, 2, 0, 0.9);
    ragged(s, 84, R);
  }
  {
    // an iron lamp post with three white globes, one above two
    const s = (parts.lamp = new Sheet(96, 280, { ss: 2 }));
    s.fill(path('M36 278L39 246Q41 238 44 234H52Q55 238 57 246L60 278Z'), GREEN, 0, 0, 0.1);
    s.line(path('M48 238V62'), 7, GREEN, 0, 0, 0.1);
    s.ink(path('M46.500 236V66'), 1.2, 'rgba(190,226,206,.35)');
    for (const y of [214, 118, 64]) s.fill(box(42, y, 12, 5, 2), GREEN, 2, 0, 0.3);
    s.ink(path('M48 112Q22 116 24 98M48 112Q74 116 72 98'), 3.4, GREEN);
    for (const [x, y, r] of [
      [24, 86, 13],
      [72, 86, 13],
      [48, 44, 16]
    ]) {
      s.wash(oval(x, y, r + 7), 'rgba(255,222,170,.2)');
      s.fill(oval(x, y, r), '#fff6e2', 5, 0, 0, '#ffdfa6');
      s.fill(path(`M${x - r * 0.72} ${y - r * 0.7}Q${x} ${y - r * 1.75} ${x + r * 0.72} ${y - r * 0.7}Q${x} ${y - r * 1.1} ${x - r * 0.72} ${y - r * 0.7}Z`), SNOW, 7, 0, 0.8); // prettier-ignore
    }
  }
  {
    // an iron bench, deep in snow
    const s = (parts.bench = new Sheet(150, 80, { ss: 2, snow: 1 }));
    for (const x of [18, 124])
      s.line(path(`M${x} 80V48Q${x} 38 ${x - 4} 14M${x} 50H${x + 14}V80`), 4, '#23493d', 0, 0, 0.1);
    for (const y of [18, 27, 36]) s.fill(box(10, y, 122, 6, 1), '#35614f', 1, 0, 0.1);
    s.fill(box(12, 48, 130, 6, 1), '#35614f', 4, 0, 0.5);
    lip(s, [{ line: [[10, 19], [132, 19]], z: 3, side: 0, sag: 0.3 }], 9, R); // prettier-ignore
    lip(s, [{ line: [[11, 49], [143, 49]], z: 8, side: 0, sag: 0.4 }], 16, R); // prettier-ignore
  }
  {
    // a round column, thick with old paper, under a small domed roof
    const s = (parts.board = new Sheet(120, 230, { ss: 2.2, snow: 1 }));
    s.fill(box(18, 48, 84, 180, 3), '#5b5348', 0, 0, 0.05);
    s.within(box(18, 48, 84, 180), () => {
      for (let i = 0; i < 34; i++) {
        const u = R(-1, 1),
          w = 26 * Math.sqrt(1 - u * u * 0.8),
          x = 60 + u * 40 - w / 2,
          y = R(54, 176),
          h = R(22, 34);
        s.fill(box(x, y, w, h), ['#e9e2cf', '#e2d3a2', '#cfd9e0', '#dcb7a0', '#c9d3b6'][R(5) | 0], 2, u * 0.7, 0.05);
        s.ink(path(`M${x + 3} ${y + 6}h${w - 6}M${x + 3} ${y + 12}h${w * 0.6}M${x + 3} ${y + 17}h${w - 8}`), 1.2, 'rgba(60,44,34,.6)'); // prettier-ignore
      }
      const round = s.a.createLinearGradient(18, 0, 102, 0);
      for (const [at, dark] of [[0, 0.5], [0.3, 0], [0.6, 0], [1, 0.62]]) round.addColorStop(at, `rgba(14,10,26,${dark})`); // prettier-ignore
      s.a.fillStyle = round;
      s.a.fillRect(18, 48, 84, 180);
    });
    s.fill(box(14, 204, 92, 26, 3), GREEN, 5, 0, 0.1);
    s.fill(box(12, 40, 96, 12, 3), GREEN, 5, 0, 0.1);
    s.fill(path('M16 41Q60 8 104 41Z'), GREEN, 4, 0, 0.5);
    s.fill(path('M12 41Q14 30 28 27Q58 4 92 27Q106 30 108 41Q100 47 90 42Q76 48 62 42Q46 48 32 42Q20 47 12 41Z'), SNOW, 8, 0, 0.8); // prettier-ignore
    s.fill(oval(60, 12, 5, 6), GREEN, 9, 0, 0.3);
  }
  {
    // a tall red box on gray feet
    const s = (parts.post = new Sheet(100, 160, { ss: 2.4, snow: 1 }));
    for (const x of [22, 62]) s.fill(box(x, 136, 12, 24), '#5b5f6b', -2, 0, 0.1);
    s.fill(poly([76, 30], [88, 26], [88, 134], [76, 140]), '#7e1c18', -1, 0.8, 0);
    s.fill(box(18, 30, 58, 110, 3), '#b8281f', 0, 0, 0.05);
    s.fill(box(23, 42, 48, 24, 2), '#8f1d17', 2, 0, 0.5);
    s.fill(box(27, 47, 40, 6, 2), '#2a1512', 3);
    s.fill(box(27, 80, 40, 30, 1.5), '#ded8c8', 2, 0, 0.05);
    s.ink(path('M31 87h32M31 94h24M31 101h28'), 1.2, 'rgba(70,60,50,.5)');
    cap(s, 16, 30, 62, 8, 14, 3, R);
  }
  parts.sign = mapBoard({ post: '#2c4a40', wood: '#3c5f52', snow: 14 });
  Object.assign(parts, snowman());
}

/* ---------- Putting it together ---------- */
function build() {
  things = [];
  river();
  hill();
  wall();
  town();
  slide();
  buildParts();
  // two small wooden huts at the foot of the slide. In one of them there is hot chocolate
  const wood = { front: '#6d4c34', side: '#4a3426', trim: GREEN, door: '#355f51', roof: '#3f6b5b' };
  const cafe = new House({
    x: 1214,
    z: -390,
    w: 208,
    side: 96,
    hh: 106,
    gable: 52,
    door: 128,
    win: [[24, 40, 74, 40]],
    snow: 22,
    sag: 0.5,
    flue: 24,
    walls: boarded,
    adorn(s, P, z) {
      s.fill(box(...P(14, 38), 94, 7, 2), '#8a6240', z + 12, 0, 0.7); // a shelf under the hatch
      // a wooden cup over it, for everyone who cannot read the menu
      s.fill(path(`M${P(94, 132).join(' ')}h26q0 24 -13 24t-13 -24z`), '#e7dcc2', z + 6, 0, 0.1);
      s.ink(path(`M${P(120, 128).join(' ')}q9 1 6 9q-3 5 -9 4`), 2.6, '#e7dcc2');
      s.ink(path(`M${P(101, 138).join(' ')}q-4 -5 0 -9M${P(110, 138).join(' ')}q-4 -5 0 -9`), 1.8, '#e7dcc2');
    },
    col: wood
  });
  hut = new House({
    x: 1096,
    z: -560,
    w: 128,
    side: 70,
    hh: 100,
    gable: 46,
    door: 40,
    win: [],
    snow: 20,
    sag: 0.5,
    walls: boarded,
    chimney() {},
    col: wood
  });
  houses = [cafe, hut];
  const O = standIn(things),
    // something drawn where it is seen, far off: its left edge and its foot on the stage
    set = (sheet, left, foot, z, o) =>
      O(sheet, left + sheet.w / 2, z, {
        k: 1,
        up: groundY(z) - foot,
        sink: 0,
        fog: 0.15,
        shadow: false,
        clip: 0,
        ...o
      });
  set(parts.water, -80, 566, -664);
  floes = [-80, 2000].map(left => set(parts.ice, left, 566, -663));
  set(parts.hill, 838, 570, -659);
  row = set(parts.row, 1390, 460, -657, { touch: () => putOut(row) });
  set(parts.wall, 1110, 566, -655);
  const ramp = set(parts.ramp, 920, 600, -646, { fog: 0.05 });
  hoops = parts.hoops.map((sheet, i) => set(sheet, 920, 600, -640 + i, { fog: 0 }));
  for (const t of [ramp, ...hoops]) t.touch = send;
  set(parts.lane, 840, 695, FOOT, { fog: 0.05 });
  O(parts.rail, 384, -612, { k: 1, sink: 16, fog: 0.15, shadow: false, solid: 1 });
  O(parts.bank, 1600, -618, { k: 1, sink: 16, fog: 0.15, shadow: false });
  // the riders pass in front of one fence and behind the other
  set(parts.fence[0], 850, 690, FOOT - 11, { fog: 0.2, solid: 1, touch: send });
  set(parts.fence[1], 980, 690, END, { fog: 0.2, solid: 1, touch: send });
  kiosk = O(parts.kiosk, 632, -470, { k: 0.95 * scaleAt(-470), sink: 6, solid: 1 });
  kiosk.touch = () => {
    putOut(kiosk);
    kiosk.shake(kiosk.x, kiosk.y - 300 * kiosk.k); // and the snow on its roof comes loose
  };
  const benches = [[196, -540], [352, -545]].map(([x, z]) => O(parts.bench, x, z, { sink: 12, solid: 1 })), // prettier-ignore
    trees = [[1500, -470, 0.9], [1610, -520, 0.75], [1716, -440, 1.05, 1]].map(([x, z, k, flip = 0]) => O(parts.tree, x, z, { k: k * scaleAt(z), flip, bend: 0.03, sink: 12 })), // prettier-ignore
    post = O(parts.post, 742, -205, { k: 0.9 * scaleAt(-205), sink: 14, solid: 1, touch: () => api.onmail && api.onmail() }), // prettier-ignore
    board = O(parts.board, 560, -280, { sink: 14, solid: 1, touch: () => api.onnotices && api.onnotices() });
  sign = standMap(O, parts.sign, 1660);
  posts = [
    [408, -190],
    [274, -575],
    [846, -545],
    [1452, -330],
    [60, -560]
  ].map(([x, z], i) => {
    const k = 0.92 * scaleAt(z);
    return new Flame({ sheet: parts.lamp, x, z, k, sink: 10, fog: 0.4, high: 226, range: 340 / k, bright: 2.2, color: [0.62, 0.44, 0.25], cast: i ? 0 : 1 }); // prettier-ignore
  });
  lamps = [
    new Lamp({ sheet: parts.shade, z: cafe.z + 30, k: 0.62, py: 0, len: 26, grab: 34, range: 380, color: [1.1, 0.66, 0.3], cast: 1, at: () => [cafe.wx(196), 112 * cafe.k] }), // prettier-ignore
    (signLamp = mapLamp(sign, { sheet: parts.shade, k: 0.8, py: 0, len: 44, color: [1.5, 0.92, 0.42] }))
  ];
  things.push(...posts, ...houses);
  feet = [...mapFeet(sign), [post, 0], [board, -30], [board, 30], ...[-130, 0, 130].map(d => [kiosk, d]), ...benches.flatMap(b => [[b, -50], [b, 50]]), ...trees.map(t => [t, 0]), ...posts.map(p => [p, 0, 0.7])]; // prettier-ignore
}

/* ---------- Visitors ---------- */
// Long quilted coats, and hats with a pompom
const LOOKS = [
  {
    long: 1,
    coat: '#7a2436',
    coatD: '#5c1b29',
    mitten: '#e2ddd0',
    scarf: '#d8d2c2',
    hat: '#e2ddd0',
    trouser: '#22252e'
  },
  {
    long: 1,
    coat: '#23304f',
    coatD: '#1a243d',
    mitten: '#7c2a26',
    scarf: '#b23a30',
    hat: '#b23a30',
    trouser: '#2b2c36'
  },
  { coat: '#3c6a62', coatD: '#2c514b', mitten: '#22252c', scarf: '#dfb65a', hat: '#28304a', trouser: '#2a2c36' },
  { coat: '#c4632c', coatD: '#9a4b20', mitten: '#23304f', scarf: '#efe6d2', hat: '#3c6a62', trouser: '#23304f' }
];
// Something hot, in both senses of careful
function cup(x, y, s) {
  s.fill(path(`M${x - 6} ${y - 38}h12l-2 14h-8z`), '#efe6d2', 12, 0, 0.1);
  s.ink(path(`M${x - 2} ${y - 42}q-4 -5 0 -10M${x + 3} ${y - 42}q-4 -5 0 -10`), 1.6, 'rgba(236,240,255,.5)');
}
// Two people out for a walk, with their hands around something warm
function stroll() {
  const s = live('stroll', 220, 146),
    [a, b] = Math.random() < 0.5 ? [LOOKS[0], LOOKS[2]] : [LOOKS[1], LOOKS[3]],
    paint = t => {
      s.through([1, 0, 0, 1, 62, 0], () => person(s, t * 0.8 + 0.2, b, cup));
      person(s, t * 0.8, a, cup);
    };
  return crossing({ sheet: s, paint, z: -170, k: 0.86, speed: 50, hitW: 100, hitH: 128, tracks: [], steps: [[-40, 0.9], [22, 0.9]], tone: 0.85 }); // prettier-ignore
}
// The riders pull their toboggan away. `from` is where they set out
function climb(from) {
  const s = live('climb', 320, 146),
    none = () => {},
    paint = t => {
      // flat boards, and a front that curls over
      s.line(path('M96 139H188Q212 139 212 122Q211 110 199 112'), 5.5, '#c08a50', 2, 0, 0.5);
      s.ink(path('M96 135H188'), 1.6, '#f0d09a');
      for (const x of [112, 144, 176]) s.line(path(`M${x} 136v-4`), 3, '#8a5c30', 3, 0, 0.4);
      s.ink(path(`M206 118Q226 120 ${243 + Math.sin(t * 5.6) * 14} 97`), 1.6, '#cbbd9c');
      s.through([1, 0, 0, 1, 185, 6], () => person(s, t * 0.8, LOOKS[1], none));
      s.through([0.72, 0, 0, 0.72, 10, 41], () => person(s, t + 1, LOOKS[3], none));
    };
  return crossing({ from, sheet: s, paint, z: -262, k: 0.8, speed: 48, hitW: 180, hitH: 120, tracks: [5, -5], steps: [[80, 0.9], [-96, 0.65]], tone: 0.85 }); // prettier-ignore
}
// A toboggan rushes down under the hoops, runs out over the ice and stops. Then they climb off and pull it away
function ride() {
  const s = live('ride', 130, 150),
    [front, behind] = [LOOKS[3], LOOKS[1]],
    side = [-0.62, 0, 0.62][(Math.random() * 3) | 0],
    me = new Actor({ sheet: s, x: 0, z: FOOT - 10, k: 0.2, sink: 0, clip: 0, shadow: false, hitW: 70, hitH: 90, tone: 0.95, fog: 0.05 }); // prettier-ignore
  let after = null,
    now = 0, // since they set off
    hop = 0,
    spray = 0;
  const DOWN = 2.7,
    RUN = 3.1;
  me.touch = me.onhit = () => {
    hop = 1;
  };
  me.paint = t => {
    s.clear();
    const up = now < DOWN + 1.6,
      j = Math.sin(t * 31) * (now < DOWN + RUN ? 0.8 : 0),
      rider = (look, x, y, k, arms) =>
        s.through([k, 0, 0, k, x, y + j], () => {
          if (arms) for (const d of [-1, 1]) (s.line(path(`M${d * 15} 34Q${d * 30} 22 ${d * 34} ${2 + Math.sin(t * 9 + d) * 4}`), 10, look.coatD, 0, d * 0.3), s.fill(oval(d * 34, 0 + Math.sin(t * 9 + d) * 4, 6), look.mitten, 1)); // prettier-ignore
          s.fill(path('M-23 72Q-26 30 0 24Q26 30 23 72Z'), look.coat, 0, 0, 0.1);
          s.fill(path('M-16 32Q0 40 16 32V40Q0 48 -16 40Z'), look.scarf, 3, 0, 0.1);
          s.fill(oval(0, 16, 13, 14), '#d9a17c', 2, 0, 0, '#2a180e');
          s.fill(path('M-14 14C-15 -8 15 -8 14 14Q0 7 -14 14Z'), look.hat, 4, 0, 0.4);
          s.fill(oval(0, -7, 5.5), look.scarf, 5, 0, 0.5);
          for (const d of [-1, 1]) s.wash(oval(d * 5, 17, 1.6), '#20150f');
          s.ink(path('M-5 23Q0 28 5 23'), 1.7, '#5a2418');
        });
    rider(behind, 66, 12, 0.95, up);
    // legs, on both sides of the child, and the coat between them
    s.fill(box(54, 70 + j, 24, 44), behind.coat, 0, 0, 0.1);
    for (const d of [-1, 1]) s.fill(path(`M${66 + d * 8} ${74 + j}Q${66 + d * 30} ${76 + j} ${66 + d * 31} ${116 + j}H${66 + d * 10}Z`), '#454c6e', 0, d * 0.4, 0.2); // prettier-ignore
    rider(front, 65, 66, 0.78, up && !side);
    // knees, and the curl of the boards in front of them
    for (const d of [-1, 1]) s.fill(oval(64 + d * 17, 116 + j, 13, 11), front.trouser, 6, d * 0.3, 0.3);
    s.fill(path('M30 147Q26 118 34 113H94Q102 118 98 147Q64 152 30 147Z'), '#c08a50', 8, 0, 0.3);
    for (const x of [46, 64, 82]) s.ink(path(`M${x} 114V148`), 1.6, 'rgba(90,52,24,.7)');
    s.fill(box(30, 119, 68, 5, 2), '#8a5c30', 9, 0, 0.4);
  };
  return {
    step(t, dt) {
      if (after) return after.step(t, dt);
      now = t;
      hop = Math.max(0, hop - dt * 1.8);
      const lift = Math.sin(hop * Math.PI) * 14;
      if (t < DOWN) {
        const { x, y, half } = rampAt(1 - ((t / DOWN) ** 2 * 0.8 + (t / DOWN) * 0.2));
        me.x = x + half * side;
        me.up = groundY(me.z) - y - 3 + lift;
        me.k = half * 0.0098;
        return true;
      }
      const q = clamp((t - DOWN) / RUN, 0, 1),
        run = 1 - (1 - q) ** 2,
        { x, z, half } = laneAt(run * 0.97);
      me.x = x + half * side * (1 - run * 0.4);
      me.z = z;
      me.k = mix(0.49, 0.78, run);
      me.up = lift - 15 * (1 - run) ** 3; // from the slide's foot, which is a little lower
      spray += dt;
      if (q < 0.9 && spray > 0.05) {
        spray = 0;
        for (const d of [-1, 1]) puff(me.x + d * 34 * me.k, 4, z + 6, 2, 80 * (1 - run) + 20, 6);
      }
      if (t > DOWN + RUN + 1.3) after = climb({ x: me.x, dir: Math.random() < 0.5 ? 1 : -1 });
      return true;
    },
    things: () => (after ? after.things() : [me])
  };
}
// A tap on the slide sends a toboggan down, and the lights go out and on again as it passes under them.
// While riders are still in view, only the lights answer, all at once
function send() {
  const sent = fire('ride');
  did('ride');
  hoops.forEach((h, i) => later(sent ? 0.2 + (2 - i) * 0.7 : 0, () => (h.out = 0.9))); // long enough for the glow to go
}
// The wind lifts the snow that has already fallen
function poudrerie() {
  let last = -1;
  return {
    step(t) {
      if (t - last > 0.06 && t < 5) {
        last = t;
        const v = world.view,
          strong = Math.sin((t / 5) * Math.PI);
        for (let i = 0; i < 2; i++) puff(v.x + rnd(-80, v.w), rnd(2, 16), rnd(-560, 40), (3 * strong + 0.6) | 0, 26, 6, 260 * strong); // prettier-ignore
        if (Math.random() < 0.3) puff(kiosk.x + rnd(-120, 120), 190 * kiosk.k, kiosk.z, 2, 40, 6, 190);
      }
      return t < 6;
    }
  };
}

/* ---------- The sticker, a luggage label under the pavilion's roof ---------- */
const WORD =
  'M218.2 741.6l2.2-9.9 4.9-9.8 5.6-6.4 9.2-6.9 3.2-.7 6.6-3.2 2.8 .4 1.7-1.1 3.6-.5 7.5 0 8.9 1.6 3.3 2.8 4.9 .5 5 3.7 4.6 2 4.8 5.4 4.7 7 2.1 5 1.5 6 .7 6.9-.6 4.6-3.3 11.7-8.7 10.1-9.3 7.7-5.6 2.5-.2 1.2 .6 .9 2.7 2 2.7 .5 6.1 2.9 10.8 3.2 6.8 1.2 11.7 3.9 4.2 2.2 17.3 4.1 10.9 1.3 1.5 .7 9.6-1.1 8.3 0 4.1-2 6.4-1.8 5.1-3.2 1.9-.4 2.6 1.4 .2 4.2-2.6 3.7-4.8 3.6-7.2 3.5-5.7 1.5-3.9 2.2-21.7 1.1-6.5-1.7-4.3-.1-9.8-2.7-4.4-0-2.8-2.2-9.2-1.6-1.3-1.2-4.8-1.2-11.3-4.9-3.4-0-2.9-2.4-4.2-1.1-5-3-5.4-1.1-1.3-1.8-7.2-1.6-8.8-5-6.2-1.1-7.7-3.9-4.3-4.4-8.1-6.1-1.4-2.4-5.8-13.2 0-3.9zM230.3 743.6l3.2 13.3 4.1 9.1 5.1 7.4 6.8 5.1 2.7 .4 3.6 1.8 10.3 1 1.5-1.1 3.6-.9 3.1-3 3.4-.6 4.9-4.4 2.3-.5 1.7-1.6 .8-3.4 1.4-2.2 .5-4.6 1.3-3.3 .3-8.9 1.3-6.7-1.3-2.2-2.8-10.5-3-4-2.7-7.3-.8-.9-2.3-.5-1.6-1.8-4.3-2.6-10.8-2.3-8.8 .5-11 6-6.8 7.1-.5 3.1-1.7 3.2zM343.2 771.9l-5-13-.6-10.9-2-2.9-.3-27.1-2.7-4.8-5.3-2.8-4.6-3.6 .7-2.4 6.2-1.7 10.4 1.1 8.9-1 3.9 .6 5.7-.7 2.6 .1 3.2 1.9-.4 3.7-7.7 3-5.9 4.5-.9 21.2 1.2 6.8-.3 4 .9 .6 .1 6 4.2 9.5 4.9 7.3 4 1.7 3.2 2.4 8.3 .6 5.9-1 4.4-1.9 6.4-4.5 4.8-12.8 1.7-9.5-.7-6.5 1.2-2.2-.9-1.7 .8-10.4-.8-7.5-2.7-4.8-7.4-3.5-5.5-1.3-.8-.9-.1-1.3 4-1.5 8.3-1.3 13.6 .2 3.8-1.4 5-.7 3.6 1.1 .3 4.2-10.4 2.3-2.8 3.7-2.5 10.8-.8 27.2-4.3 14.3-1.6 3.1-5 6.2-8.9 6.9-2.3 .1-4.3 1.6-15.4 .3-10.7-3.5-2-2.5-3.9-2.3zM433.4 781.6l.8-1.8 2.4-1.2 9.3-.9 4-3.9 .4-6 .8-1.2-1.4-12.4 .9-5.5 1.3-3-1.2-1.1 .3-9-.8-18.8-1.9-2.5-2.8-1.9-4.3-.1-5.6-1.8-1.1-1.7 .3-2.7 2-.8 4.8 .1 2.4 .8 6 .1 10.7 1.4 5.9-1.6 7.9 .5 5.7-.8 2.1 .8 11.3 .6 4.6 1.1 1 3.8 1.1 13.4-2.4-.9-6.8-10.9-3.9-1-2.2-1.8-17-.4-2 .6-2.2 2.6-1.5 21 .5 4.8 1.2 2.8 1.6 1.9 9.3 .4 6.9-.9 4.9-3.1 2.9-7.8 .9-1.3 1.3-.2 .9 1-.1 6-1.3 3.1 .7 14.1 .7 2.4-1 3.2-2.7 .3-2.7-6.8-.1-2.1-.9-.9-7.7-2.6-9.4-1.4-2.8 .2-1.9 2-1.2 3.9 .8 18.5 .7 2.2 1.8 2 5 3.1 6.5 1 13.7-.4 4.6-1.8 1.8-1.4 6.1-6.5 3.2-5.5 1.4-.3 .8 1.4-4.2 16.6-2.6 1.6-7.4 .8-2.9-.7-14.5 .7-17.1-.7-7.4 .7-6.2-.2-6.3 1.4-4.6-1.3-1.6-1.6zM475.1 693.6l1.9-3.3 2.8-2.7 13.5-8.2 4.2-1.2 4.6 1.1 .5 3.1-1.4 2.8-14.8 8.2-2.5 2.1-5.8 2.6-2.8-2.2zM527.1 783.1l9.6-3.6 1.4-2.4 2.4-14-.8-5.2 .9-5-.4-3.8 1-2.7-1.5-5.9 .9-3-.4-5.5-.8-2.1 .3-14.2-4.9-4.2-7.2-2.3-.8-1.3 .4-1.6 4.7-1.6 11.2 .7 25.7-.7 12.1 4.7 3.3 3.9 3.2 5.6 .7 5-.5 5.1-2.4 4.7-4.8 3.1-1.2 1.7-5 1.6-.8 1.8 1.3 .9 6.6 1.8 7.7 4.8 6.1 11.2 0 7.2-1.2 3.4-5.7 6.2-4.7 4-18.1 4.2-2.7-.6-4 .6-13.3-.8-11.9 1.1-4.8-1.2zM551.2 767.5l1.3 8 1.6 1.8 7.3 3.6 7.4-.3 2.4-1 6.8-6 2.7-5.5-.5-9.4-2.7-6.9-2.8-3.1-5.5-2.9-11.8-1.5-4.7 .3-1.5 3zM552.4 741.2l.7 .9 3.3-1.1 10.7-.5 3.1-3.1 2.8-4.3 3.1-8.2-3.6-8.2-4.4-4.5-6.8-1.6-4.8-1.9-2.5 1.2-2.2 2.2 .2 8-1.2 8.2zM613.2 781.6l.8-1.8 2.5-1.2 9.5-1 3.7-3.8 .4-6 .9-1.2-1-4.9-.3-8.8 2.1-7.2-1.2-1.1 .2-11.5-.7-6 .5-3.4-.6-6.9-1.9-2.5-2.6-1.8-4.5-.2-5.6-1.8-1.1-1.7 .4-2.7 1.9-.8 4.8 .1 2.5 .8 5.9 .1 10.7 1.4 5.9-1.6 7.9 .5 5.5-.8 2.3 .8 11.3 .6 4.6 1 1.2 5.2 .9 12.1-2.4-.9-6.8-10.9-3.9-1-2.2-1.8-16.6-.5-2.2 .6-2.2 2.4-1.7 21.3 .5 4.4 1.6 3.6 1.3 1.5 9.3 .4 7-1 4.7-3 2.9-7.8 .9-1.3 1.3-.2 .9 1-.1 6.6-1.3 2.5 .7 13.8 .7 2.7-1 3.2-2.6 .3-.9-.8-.3-3.2-2.5-5.8-7.8-2.6-8.9-1.4-3.2 .2-2.1 2.3-1.1 3.6 .8 18.5 .7 2.2 1.8 2 5.1 3.1 6.4 1 13.7-.4 4.6-1.8 2.3-1.8 5.7-6.1 3-5.3 1.6-.5 .8 1.4-4.2 16.6-2.7 1.6-7.4 .8-2.7-.7-14.7 .7-17.1-.7-7.3 .7-6.2-.2-6.4 1.4-4.6-1.3-1.6-1.6zM708.2 754.5l-.6-2.9 .5-2.2-.7-11.5 2.9-12.8 6.9-11.4 7-6 7.7-4.1 8.6-1.9 21.5 .7 2.8 1.6 4.9-.5 4-2.1 2.7 .7 .5 11.5 2.2 11.9-.3 1.7-1.6 1.7-2.4-.5-1.8-1.9-1.2-6.1-3.5-5.8-6.3-5.1-6.3-2.2-10-.9-3.4 .7-7.8 3.5-6.4 5.5-4 7.8-.9 3.6-1.5 1.6-.3 3.1 1 10.5-.6 5 2.3 9 7.8 11.6 3 .8 6.1 4.1 8.3 2.4 4.4-.9 3.9 1.2 4.8-2.3 3.2-.6 1.6-1.7 4.3-2.5 5.1-5.4 .8-1.8 1.8-1.1 2 .2 .8 3.8-3.6 6.3-7.6 6.9-.9 1.6-13.2 5.6-5.6 .8-3.4-.6-3.6 1.2-9.7-1.8-7.4-2.7-1.8-2.1-1.9-.5-2.2-3.2-2-.5-1.6-3.4-2.2-1.6-3.1-4.2-1-5.5-1.9-1.1z';
const sticker = () => {
  const C = '#f6ead0',
    N = '#16244a',
    G = '#2f6a58',
    B = '#c4632c',
    N1 = 8,
    eave = i => 70 + (860 * i) / N1,
    wedge = i => `<path d="M500 92Q${500 + (eave(i) - 500) * 0.4} 300 ${eave(i)} 392H${eave(i + 1)}Q${500 + (eave(i + 1) - 500) * 0.4} 300 500 92Z" fill="${i % 2 ? C : G}"/>`, // prettier-ignore
    roof = [...Array(N1).keys()].map(wedge).join(''),
    frill = [...Array(16).keys()].map(i => `<path d="M${70 + i * 53.75} 388h53.75v22a26.900 26.900 0 0 1 -53.750 0z" fill="${i % 2 ? G : C}"/>`).join(''), // prettier-ignore
    outer =
      'M500 60Q470 60 478 104Q400 300 52 372Q40 420 70 446H124V880H876V446H930Q960 420 948 372Q600 300 522 104Q530 60 500 60Z',
    ramp = t => ({ x: 560 + 90 * t ** 1.2, y: 660 - 236 * t ** 0.9, w: 74 - 52 * t ** 0.7 }),
    side = d => [...Array(13).keys()].map(i => ramp(i / 12)).map(({ x, y, w }) => `${(x + d * w).toFixed(1)} ${y.toFixed(1)}`), // prettier-ignore
    hoop = i => {
      const { x, y, w } = ramp(0.06 + 0.92 * (1 - (1 - i / 9) ** 1.4));
      return `<path d="M${x - w * 1.15} ${y}C${x - w * 1.15} ${y - w * 1.4} ${x + w * 1.15} ${y - w * 1.4} ${x + w * 1.15} ${y}" fill="none" stroke="#ffc45e" stroke-width="${3 + w * 0.05}" stroke-dasharray="1 ${5 + w * 0.09}" stroke-linecap="round"/>`; // prettier-ignore
    };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><path d="M150 410H850V660H150Z"/></clipPath><linearGradient id="sts" x2="0" y2="1"><stop offset="0" stop-color="#0f1a44"/><stop offset="1" stop-color="#4a5f9c"/></linearGradient></defs>
<path d="${outer}" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/>
<path d="M124 400H876V880H124Z" fill="${G}"/><path d="M138 400H862V866H138Z" fill="${C}"/>
<g clip-path="url(#stk)"><path d="M150 400H850V664H150Z" fill="url(#sts)"/>
<path d="M150 548Q230 532 320 544T600 536V600H150Z" fill="#2c3a68"/><path d="M150 572H600V664H150Z" fill="#1b2750"/>
${[[190, 552], [226, 560], [262, 548], [300, 562], [344, 554], [390, 560], [430, 552]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#ffc45e"/>`).join('')}
${[[170, 590, 44], [250, 602, 60], [340, 588, 40], [400, 606, 52], [190, 624, 70], [310, 630, 64]].map(([x, y, w]) => `<path d="M${x} ${y}l${w * 0.3} -7h${w * 0.5}l${w * 0.24} 8l-${w * 0.4} 7h-${w * 0.46}Z" fill="#c9d5ee"/>`).join('')}
<path d="M440 664Q520 640 560 540T690 430Q770 404 850 410V664Z" fill="#dfe7f6"/><path d="M440 664Q520 640 560 540T690 430L664 520Q640 620 600 664Z" fill="#aebbdc"/>
<path d="M150 646Q320 628 500 644T850 636V670H150Z" fill="#f7f9fd"/>
<path d="M${side(-1.16).join('L')}L${side(1.16).reverse().join('L')}Z" fill="#8a6040"/><path d="M${side(-0.95).join('L')}L${side(0.95).reverse().join('L')}Z" fill="#cfdcf2"/>
${[...Array(10).keys()].map(hoop).join('')}
<path d="M518 650V622q0 -18 20 -20h36q20 2 20 20v28Z" fill="${B}"/><circle cx="556" cy="584" r="17" fill="#e3ab86"/><path d="M538 582C536 556 576 556 574 582Q556 574 538 582Z" fill="${G}"/><circle cx="556" cy="560" r="7" fill="${C}"/><path d="M510 662Q506 628 516 624H596Q606 628 602 662Z" fill="#c08a50"/><path d="M534 626v34M556 626v34M578 626v34" stroke="#7a4f28" stroke-width="3"/></g>
<path d="M138 660H862V828H138Z" fill="${N}"/><path d="M150 672H850V816H150Z" fill="none" stroke="#c99a5e" stroke-width="4"/>
<path d="${WORD}" fill="${C}" transform="translate(0 -4)"/>
${roof}${frill}<path d="M484 110Q440 236 330 312Q392 292 420 318Q452 280 482 316Q512 276 546 314Q576 284 604 312Q640 292 676 314Q560 236 516 110Q500 88 484 110Z" fill="#fbfcfd"/><path d="M66 392Q58 360 92 358Q180 330 260 344Q330 330 400 350Q480 332 560 350Q640 330 720 346Q820 330 908 358Q942 360 934 392Q880 398 830 386Q760 402 690 386Q600 402 520 386Q430 402 350 386Q260 402 180 386Q120 398 66 392Z" fill="#fbfcfd"/>
<path d="M500 92V66" stroke="${G}" stroke-width="10"/><circle cx="500" cy="62" r="12" fill="${G}"/></svg>`; // prettier-ignore
};

/* ---------- The place ---------- */
export default {
  id: 'quebec',
  name: 'Québec City, Canada',
  picture:
    'A snowy terrace over an icy river, with a striped pavilion, globe lamps, and a toboggan slide under hoops of golden lights.',
  about: {
    text: 'This is the long wooden terrace high over the St. Lawrence River. People have come down its toboggan slide since 1884. The city tells the story, in French:',
    links: [
      [
        'Ça glisse sur la terrasse Dufferin!',
        'https://www.ville.quebec.qc.ca/citoyens/patrimoine/espace/2017/billet_glissade.aspx'
      ]
    ]
  },
  sticker,
  stickerSays:
    'A sticker like a striped pavilion that says Québec: a toboggan coming down a lit slide beside an icy river.',
  notices,
  board: { frame: '#2f6352', wood: '#5b5348', pin: '#b3261d' },
  focus: 884,
  parts,
  build,
  ground,
  get things() {
    return things;
  },
  get lamps() {
    return lamps;
  },
  layout(v) {
    const n = v.w < 1000;
    Object.assign(sign, {
      x: v.x + v.w * (n ? 0.87 : 0.885),
      z: n ? 60 : 90,
      k: (n ? 0.86 : 1) * scaleAt(n ? 60 : 90)
    });
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    drawStar();
    draw(far, 960, 0, { py: 0, sz: -4000, fog: 0.05, em: 1.3 }); // so far off that no lamp here lights it
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
    for (const p of posts) p.lights(add, fl);
    add(kiosk.x, 130 * kiosk.k, kiosk.z + 20, 330, [0.6, 0.38, 0.19].map(c => c * kiosk.lit)); // prettier-ignore
    const [low, mid, high] = hoops.map(h => h.lit);
    add(1012, 70, FOOT + 30, 380, [0.6, 0.37, 0.16].map(c => c * low)); // prettier-ignore
    add(1060, 250, -650, 380, [0.5, 0.31, 0.14].map(c => c * (mid + high) * 0.5)); // prettier-ignore
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    for (const p of posts) p.tick(dt);
    const gone = calm ? 0 : (t * 3.2) % 2080;
    floes.forEach((f, i) => (f.x = 960 + i * 2080 - gone));
    relight(dt, [[row, 2.2], [kiosk, 2], ...hoops.map(h => [h, 6])]); // prettier-ignore
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.03, 0.036, 0.072];
    m.moon = [0.08, 0.094, 0.15];
    m.fog = [0.026, 0.032, 0.062];
    m.s0 = [0.004, 0.007, 0.026];
    m.s1 = [0.045, 0.05, 0.1];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 4, start: from => visit(houses, LOOKS, from, { carry: cup, glow: 0 }) },
    ride: { odds: 7.6, start: ride },
    stroll: { odds: 2.4, start: stroll },
    owl: { odds: 1.4, start: () => owl(hut, [hut.wx(hut.w / 2), (hut.hh + hut.gable - 6) * hut.k]) },
    wind: { odds: 1.8, start: poudrerie },
    shed: { odds: 1.6, start: () => (Math.random() < 0.6 ? slideOff(houses) : sift(things)) },
    star: { odds: 1, start: shootingStar }
  }
};
