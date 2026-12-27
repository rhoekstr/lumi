// Woodstock, Vermont, from the edge of the Green. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, clamp, ease, groundY, mix, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { puff } from '../engine/snowfield.js';
import { api } from '../engine/engine.js';
import { fire } from '../engine/surprises.js';
import { deer } from '../kit/deer.js';
import { Flame } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { ridge } from '../kit/hills.js';
import { House, brick, endWall, slideOff } from '../kit/house.js';
import { Actor, live, passer, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { bank, dice, heap, lip } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { birch, sift, spruce } from '../kit/trees.js';
import notices from './woodstock-notices.js';

let far, feet, bridge, stand, board, mail, sign, signLamp, post, star;
let houses = [],
  things = [],
  lamps = [],
  flames = [];
const parts = {};

/* ---------- The lie of the snow ---------- */
// The road past the houses and into the bridge, and a way trodden across the Green to the covered footpath
const PATHS = [
  [
    [-100, -150],
    [500, -185],
    [900, -190],
    [1120, -200],
    [1165, -290]
  ],
  [
    [1165, -200],
    [1500, -165],
    [2020, -120]
  ],
  [
    [860, 1150],
    [900, 700],
    [870, 380],
    [980, 130],
    [1130, -20],
    [1240, -180],
    [1282, -270]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.8 + drifts(houses, x, z) * 0.5 + mounds(feet, x, z) * 0.7;

/* ---------- Far away ---------- */
// Mount Tom, low and wooded, and a strip of dark river beyond the bridge
function hills() {
  const R = dice(17);
  far = new Sheet(2080, 340, { ss: 1.1 });
  const top = ridge(far, 236, [[300, 190], [620, 120], [860, 92], [1080, 128], [1400, 200], [1800, 176], [2090, 214]], '#5f6f97', 0, R); // prettier-ignore
  for (let i = 0; i < 620; i++) {
    const x = R(2080),
      y = top(x) + 6 + R() ** 1.4 * 130;
    const h = R(12, 26);
    if (R() < 0.45)
      far.fill(poly([x - h * 0.22, y], [x, y - h], [x + h * 0.22, y]), ['#23304f', '#2b3a5c', '#1f2b48'][(R() * 3) | 0], -990, R(-0.3, 0.3), 0.2); // prettier-ignore
    else far.line(path(`M${x} ${y}V${y - h * 0.8}M${x} ${y - h * 0.4}l${R(-6, 6)} ${-h * 0.36}`), 1.1, '#39456a', -990);
  }
  const s = (parts.river = new Sheet(760, 90, { ss: 1.3 }));
  s.fill(path('M0 34Q190 22 380 28T760 24V66Q560 74 380 66T0 70Z'), '#1a2442', 0, 0, 0.9);
  for (let i = 0; i < 26; i++) {
    const x = R(20, 720);
    s.ink(path(`M${x} ${R(34, 62)}h${R(14, 60)}`), 1.4, i % 3 ? 'rgba(120,140,190,.22)' : 'rgba(255,214,150,.16)');
  }
  for (const [y, h] of [
    [26, 12],
    [74, 18]
  ])
    for (let x = -10; x < 780; x += R(24, 50))
      s.fill(oval(x, y, R(30, 60), h * R(0.7, 1.1)), SNOW, 2, R(-0.2, 0.2), 0.7);
}

/* ---------- The bridge ---------- */
const ROAD = { u: 28, w: 190, h: 150 }, // the opening for the road
  WALK = { u: 240, w: 68, h: 104 }; // and the one for people on foot
// It is a house you can see through: a gable toward us, longer on the side with the footpath
class Bridge extends House {
  constructor() {
    super({
      x: 1060,
      z: -290,
      w: 330,
      side: 330,
      hh: 185,
      gable: 105,
      peak: ROAD.u + ROAD.w / 2,
      walls: timbers,
      col: { front: '#74543a', side: '#573f2d', trim: '#664a34', roof: '#4a3b35' },
      win: [],
      door: WALK.u + 11,
      snow: 17,
      sag: 0.45,
      banked: 0.5
    });
  }
  doorway() {}
  chimney() {}
  knock() {
    fire('walk', this) || this.darken(); // it has no door to look out of
  }
  // the long wall runs uphill away from us, so the snow against it does too
  roof() {
    super.roof();
    const { w, side, z } = this,
      foot = [this.pt(w - 4, 16), this.pt(w + side + 16, side * 0.2 + 16)];
    bank(this.sheet, foot, 14, z - 10, dice(9), 0.3);
    this.sheet.fill(poly(...foot, this.pt(w + side + 16, -4), this.pt(w - 4, -4)), SNOW, z - 10, 0.3, 0.6);
  }
  // a snowball leaves no mark in the openings
  hollow(x, y) {
    return this.spots.some(s => this.inBox(s.box, x, y));
  }
  spotsToTouch() {
    const over = ({ u, w, h }, act) => ({ box: [this.ox + u, this.oy - h, w, h], act });
    return [over(ROAD, () => this.darken()), over(WALK, () => this.knock())];
  }
  extra() {}
  lights(add, t, fl) {
    const f = fl(this.x, 0.04) * this.lit,
      at = (u, up, range, color, wide, cast = 0) =>
        add(this.wx(u), up * this.k, this.z + 10, range * this.k, color.map(c => c * f), wide * this.k, cast); // prettier-ignore
    at(ROAD.u + ROAD.w / 2, 66, 470, [1.5, 0.81, 0.31], 84, 1);
    at(WALK.u + WALK.w / 2, 56, 230, [1.5, 0.8, 0.3], 26);
    at(this.w + 190, 60, 300, [0.8, 0.43, 0.17], 80);
  }
}
// The road runs in under the beams, between two walls of crossed planks, with lamps along the middle
function inside(s, P, { u, w, h }, z) {
  const V = [u + w * 0.52, h * 0.44],
    at = (x, y, d) => P(mix(V[0], u + x * w, 1 / (1 + d * 0.62)), mix(V[1], y * h, 1 / (1 + d * 0.62))),
    wall = (x, from, to, color, glow) =>
      s.fill(poly(at(x, 0, from), at(x, 1.06, from), at(x, 1.06, to), at(x, 0, to)), color, z - 6, 0, 0, glow);
  const [x, y] = P(u, h);
  s.fill(box(x - 4, y - 14, w + 8, h + 24), '#1c120b', z - 8, 0, 0, '#1c1008');
  for (const side of [0, 1]) {
    for (let d = 0; d < 7; d++) wall(side, d, d + 1.02, '#4a2f1c', ['#5a3415', '#4a2a11', '#5e3817', '#442610'][d % 4]);
    for (let d = -0.75; d < 6; d += 0.33)
      for (const [a, b] of [
        [0, 1],
        [1, 0]
      ])
        s.line(path(`M${at(side, a, d)}L${at(side, b, d + 1)}`), 5 / (1 + Math.max(0, d) * 0.62), '#2c1a0e', z - 5.5, side ? -0.6 : 0.6, 0.1); // prettier-ignore
  }
  s.fill(poly(at(0, 0, -0.2), at(1, 0, -0.2), at(1, 0, 7), at(0, 0, 7)), '#4e3725', z - 5, 0, 0.4, '#4c2f17');
  for (let i = 1; i < 9; i++) s.ink(poly(at(i / 9, 0, 0), at(i / 9, 0, 7)), 1, 'rgba(30,16,8,.5)');
  s.fill(poly(at(0, 0, 7), at(1, 0, 7), at(1, 1.06, 7), at(0, 1.06, 7)), '#2b3558', z - 5, 0, 0, '#0b1024'); // the night on the far bank
  for (let d = 5; d >= 0; d--) {
    s.line(path(`M${at(0, 0.97, d + 0.35)}L${at(1, 0.97, d + 0.35)}`), 11 / (1 + d * 0.62), '#3a2415', z - 4, 0, -0.2);
    const [a, b] = at(0.5, 0.86, d + 0.35),
      r = 7 / (1 + d * 0.62);
    if (d % 2 === 0) {
      s.fill(oval(a, b, r), '#fff', z - 2, 0, 0, '#fff0c4');
      s.fill(
        path(`M${a - r * 1.7} ${b - r * 0.3}Q${a} ${b - r * 2.6} ${a + r * 1.7} ${b - r * 0.3}Z`),
        '#241a14',
        z - 1
      );
    }
  }
}
const mouth = (P, { u, w, h }) => {
  const [x, y] = P(u, h),
    r = Math.min(30, w * 0.24);
  return path(`M${x} ${y + h + 10}V${y + r}Q${x + 2} ${y + 2} ${x + r} ${y}H${x + w - r}Q${x + w - 2} ${y + 2} ${x + w} ${y + r}V${y + h + 10}Z`); // prettier-ignore
};
function timbers(house, s, R) {
  const { w, side, hh, gable, peak, z, col } = house,
    P = (u, v) => house.pt(u, v),
    low = hh + gable - (w - peak) * (gable / peak), // how high the wall is on the footpath's side
    // a point on the long side: how far along it, and how high as a share of the wall
    Q = (t, f) => P(w + side * t, mix(side * 0.2 * t, low + side * 0.1 * t, f)),
    strip = (a, b, f, g, color, zz, glow) => s.fill(poly(Q(a, f), Q(b, f), Q(b, g), Q(a, g)), color, zz, 0.72, 0, glow);
  // the open side of the footpath, with the lit planks of the bridge behind it
  strip(0, 1, 0, 1, '#4a2f1c', z - 34, '#4f2d13');
  for (let i = -2; i < 17; i++)
    for (const [f, g] of [
      [0.3, 1],
      [1, 0.3]
    ]) {
      const a = clamp(i / 16, 0, 1),
        b = clamp((i + 2) / 16, 0, 1);
      s.line(path(`M${Q(a, f)}L${Q(b, g)}`), 3.4, '#2c1a0e', z - 33, 0.72, 0.1);
    }
  strip(0, 1, -0.06, 0.4, col.side, z - 30);
  for (let i = 1; i < 34; i++) s.ink(poly(Q(i / 34, -0.04), Q(i / 34, 0.4)), 1.1, 'rgba(20,10,6,.42)');
  strip(0, 1, 0.38, 0.44, col.trim, z - 27);
  strip(0, 1, 0.92, 1.02, col.side, z - 27);
  for (let i = 0; i <= 8; i++) strip(i / 8 - 0.012, i / 8 + 0.012, 0, 1, col.trim, z - 26);
  // the front, boarded up and down
  s.fill(poly(P(0, -10), P(0, hh), P(peak, hh + gable), P(w, low), P(w, -10)), col.front, z, 0, 0.05);
  const roofAt = u => hh + gable - (Math.abs(u - peak) * gable) / peak;
  for (let u = 7; u < w; u += R(8, 13)) {
    s.ink(poly(P(u, -10), P(u, roofAt(u))), 1.2, 'rgba(24,12,8,.45)');
    if (R() < 0.6) s.wash(poly(P(u, -10), P(u, roofAt(u)), P(u + 8, roofAt(u + 8)), P(u + 8, -10)), stain(R));
  }
  for (const hole of [ROAD, WALK]) {
    const shape = mouth(P, hole);
    s.within(shape, () => inside(s, P, hole, z));
    s.line(shape, 7, col.trim, z + 4, 0, 0.1);
  }
  // the name board over the road, and the two lamps that light it
  const [x, y] = P(peak, ROAD.h + 38);
  s.fill(box(x - 62, y, 124, 20, 2), '#2f2018', z + 5, 0, 0.1, '#5a3c1e');
  for (const [a, b] of [
    [-50, 26],
    [-18, 40],
    [28, 24]
  ])
    s.line(path(`M${x + a} ${y + 10}h${b}`), 4, '#e2cfa2', z + 6, 0, 0.1);
  for (const d of [-40, 40]) {
    s.ink(path(`M${x + d} ${y - 10}v5`), 2, '#1b1512');
    s.fill(path(`M${x + d - 8} ${y - 1}q8 -10 16 0z`), '#241a14', z + 8);
    s.fill(oval(x + d, y, 3.6, 2.2), '#fff', z + 9, 0, 0, '#ffe7ab');
  }
  // small lights along the edge of the roof
  const edge = [P(-16, hh - 26), P(peak, hh + gable - 14), P(w + 14, low - 26)];
  for (let i = 0; i < 2; i++) {
    const [[ax, ay], [bx, by]] = [edge[i], edge[i + 1]],
      n = Math.round(Math.hypot(bx - ax, by - ay) / 15);
    for (let j = i; j <= n; j++)
      s.fill(
        oval(mix(ax, bx, j / n), mix(ay, by, j / n) + Math.sin(j * 1.9) * 1.6, 1.9),
        '#fff',
        z + 17,
        0,
        0,
        '#ffd487'
      );
  }
}
const stain = R => (R() < 0.5 ? 'rgba(255,214,160,.09)' : 'rgba(30,14,10,.16)');

/* ---------- The houses ---------- */
// The cream house: painted brick, white corner blocks, and a porch
function painted(house, s, R) {
  const { w, hh, z, col } = house,
    P = (u, v) => house.pt(u, v);
  endWall(house, s);
  s.fill(poly(P(0, -10), P(w, -10), P(w, hh + 8), P(0, hh + 8)), col.front, z, 0, 0.05);
  for (let v = 6; v < hh; v += 7) s.ink(poly(P(0, v), P(w, v)), 0.8, 'rgba(120,90,50,.16)');
  for (let i = 0; i < 50; i++) s.wash(box(...P(R(w - 20), R(8, hh)), R(8, 20), 6), 'rgba(255,250,226,.16)');
  for (let v = 0; v < hh; v += 22)
    for (const u of [0, w - (v % 44 ? 12 : 18)])
      s.fill(box(...P(u, v + 20), v % 44 ? 12 : 18, 20, 1), '#f3eee0', z + 2, 0, 0.1);
  s.fill(box(...P(-4, 12), w + 6, 22), col.foot, z + 3, 0, 0.1);
}
// Shutters beside the windows, near-black as they are here
function shutters(s, at, z, windows) {
  for (const [u, v, w, h] of windows)
    for (const x of [u - 18, u + w + 5]) {
      const [a, b] = at(x, v + h + 2);
      s.fill(box(a, b, 13, h + 4), '#1d2226', z + 6, 0, 0.1);
      for (let y = b + 5; y < b + h; y += 5) s.ink(path(`M${a + 2} ${y}h9`), 1, 'rgba(150,165,180,.22)');
    }
}
const TALL = [28, 92, 232, 296],
  CREAM = [...TALL.map(u => [u, 36, 30, 66]), ...[28, 92, 162, 232, 296].map(u => [u, 134, 30, 54, 0])],
  RED = [
    [26, 34, 32, 58],
    [150, 34, 32, 58, 0],
    [206, 34, 32, 58, 0],
    ...[26, 88, 150, 206].map(u => [u, 126, 32, 46, 0])
  ];
function buildHouses() {
  bridge = new Bridge();
  const cream = new House({
    x: 520,
    z: -350,
    long: true,
    walls: painted,
    col: { front: '#e8dfc2', side: '#cfc7ab', foot: '#a9a392', trim: '#f6f2e6', door: '#26343a', roof: '#5f6168' },
    w: 352,
    side: 150,
    hh: 214,
    gable: 74,
    door: 153,
    win: CREAM,
    sideWin: [[0.4, 48, 0.17, 56]],
    snow: 15,
    sag: 0.4,
    banked: 0.5,
    adorn: (s, at, z) => {
      shutters(s, at, z, CREAM);
      for (const [u, v, w, h] of CREAM) s.fill(box(...at(u - 6, v + h + 12), w + 12, 8, 2), '#f6f2e6', z + 8, 0, 0.4); // the hoods
      for (let u = 6; u < 350; u += 23) s.fill(box(...at(u, 212), 6, 15, 1), '#f6f2e6', z + 12, 0, 0.1); // brackets under the eaves
      // the porch
      const [x, y] = at(134, 126);
      s.wash(box(x, y + 12, 84, 112), 'rgba(30,20,50,.22)');
      for (const u of [136, 208]) s.fill(box(...at(u, 112), 8, 112, 2), '#f6f2e6', z + 24, 0, 0.1);
      s.fill(box(x - 6, y, 96, 14, 2), '#f6f2e6', z + 24, 0, 0.2);
      lip(s, [{ line: [[x - 10, y + 2], [x + 94, y + 2]], z: z + 26, side: 0, sag: 0.4 }], 13, dice(41)); // prettier-ignore
    }
  });
  const red = new House({
    x: 70,
    z: -500,
    long: true,
    walls: brick,
    col: { front: '#94503c', side: '#6f3a2c', trim: '#e9e2d2', door: '#e9e2d2', roof: '#4d4a50' },
    w: 262,
    side: 130,
    hh: 194,
    gable: 78,
    door: 90,
    win: RED,
    snow: 15,
    sag: 0.4,
    banked: 0.5,
    adorn: (s, at, z) => {
      shutters(s, at, z, RED);
      // the shallow arches across the front
      for (const u of [14, 76, 138, 196])
        s.ink(path(`M${at(u, 96)}Q${at(u + 28, 116)} ${at(u + 56, 96)}`), 4, 'rgba(60,26,18,.5)');
    }
  });
  houses = [cream, bridge, red];
}

/* ---------- Things on the Green ---------- */
// A four-sided lamp, wider at the top, with rippled glass in a dark frame. (x, y) is the middle of its foot
function glass(s, x, y) {
  const INK = '#1c2024',
    g = s.e.createRadialGradient(x, y - 30, 2, x, y - 30, 38);
  g.addColorStop(0, '#fff4d4');
  g.addColorStop(0.45, '#eab970');
  g.addColorStop(1, '#8f6636');
  s.fill(poly([x - 23, y - 56], [x + 23, y - 56], [x + 14, y - 6], [x - 14, y - 6]), '#efe2c4', 2, 0, 0.1, g);
  for (let i = -3; i < 4; i++)
    s.ink(path(`M${x + i * 6} ${y - 54}q3 12 ${-i * 0.7} 24t${-i * 0.7} 22`), 1, 'rgba(255,252,236,.3)');
  for (const [a, b] of [
    [-23, -14],
    [7, 4],
    [23, 14]
  ])
    s.line(path(`M${x + a} ${y - 56}L${x + b} ${y - 6}`), 2.8, INK, 5, 0, 0.1);
  s.line(path(`M${x - 23} ${y - 56}H${x + 23}M${x - 15} ${y - 6}H${x + 15}`), 4.4, INK, 6, 0, 0.3);
  s.fill(poly([x - 28, y - 57], [x - 8, y - 72], [x + 8, y - 72], [x + 28, y - 57]), INK, 7, 0, 0.5);
  s.fill(path(`M${x - 24} ${y - 61}Q${x} ${y - 88} ${x + 24} ${y - 61}Q${x} ${y - 68} ${x - 24} ${y - 61}Z`), SNOW, 8, 0, 0.8); // prettier-ignore
}
function buildParts() {
  const R = dice(37),
    GREEN = '#22362f',
    WHITE = '#e9e5da';
  {
    const s = (parts.lamp = new Sheet(72, 100, { ss: 2.4, snow: 1 }));
    glass(s, 36, 96);
    s.line(path('M36 90V99'), 6, '#1c2024', 4);
  }
  {
    // a smaller one that hangs over the map
    const s = (parts.hung = new Sheet(72, 108, { ss: 2.4 }));
    glass(s, 36, 104);
    s.line(path('M36 4V34'), 3, '#1c2024', 1);
  }
  {
    const s = (parts.post = new Sheet(60, 270, { ss: 1.8, snow: 1 }));
    s.fill(path('M25 4H35L38 214H22Z'), '#20252a', 0, 0, 0.05);
    for (const [y, w] of [
      [4, 20],
      [40, 14],
      [196, 22]
    ])
      s.fill(box(30 - w / 2, y, w, 6, 2), '#2a3036', 3, 0, 0.5);
    s.fill(path('M18 204H42L46 268H14Z'), '#1a1e22', 2, 0, 0.05);
    s.ink(path('M28 12V194M32 12V194'), 1.1, 'rgba(255,236,200,.14)');
  }
  {
    // Mount Tom's star, five points in warm bulbs
    const s = (parts.star = new Sheet(90, 90, { ss: 2.4 })),
      at = i => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          r = i % 2 ? 13 : 33;
        return [45 + Math.cos(a) * r, 47 + Math.sin(a) * r];
      };
    for (let i = 0; i < 10; i++) {
      const [ax, ay] = at(i),
        [bx, by] = at(i + 1);
      for (let j = 0; j < 4; j++) s.fill(oval(mix(ax, bx, j / 4), mix(ay, by, j / 4), 2.1), '#fff', 0, 0, 0, '#ffd27e');
    }
  }
  {
    // The mailbox beside the road: a metal tunnel on a post, its door open and its flag up
    const s = (parts.mail = new Sheet(150, 200, { ss: 2.2, snow: 1 }));
    s.fill(box(66, 92, 14, 106), '#6d5744', 0, 0, 0.05);
    s.fill(box(48, 90, 62, 9, 1), '#7b634e', 3, 0, 0.3);
    s.fill(path('M44 90V56Q44 34 66 34H112Q92 36 92 56V90Z'), '#9aa4ab', 2, 0, 0.55); // the body, running back to the right
    s.fill(path('M112 34Q132 36 132 56V88H92V56Q92 36 112 34Z'), '#7d878f', 1, 0.5, 0.2);
    s.wash(path('M92 90V58Q92 36 112 34Q132 36 132 56V88Z'), 'rgba(20,20,46,.3)');
    s.fill(path('M44 90V56Q44 34 66 34Q88 34 88 56V90Z'), '#8b959c', 6, 0, 0.1);
    s.fill(path('M49 88V57Q49 40 66 40Q83 40 83 57V88Z'), '#191c22', 7);
    s.fill(poly([53, 60], [80, 54], [82, 82], [56, 86]), '#f1e6cb', 8, 0, 0.1); // the sticker's envelope
    s.wash(poly([58, 66], [66, 64], [67, 73], [59, 75]), '#b5231a');
    s.fill(path('M42 90H90L96 104H48Z'), '#a5afb6', 9, 0, 0.6); // the little door, let down
    for (const [r, up] of [
      [1, 0.35],
      [0.8, 0.62],
      [0.5, 0.85]
    ])
      s.fill(path(`M${40 + 6 * (1 - r)} ${44 - 8 * (1 - r)}Q${50} ${26 - 4 * r} 72 ${24}H112Q134 ${26} ${137 - 6 * (1 - r)} ${46 - 8 * (1 - r)}Q112 ${36 - 4 * (1 - r)} 92 ${40 - 5 * (1 - r)}T${40 + 6 * (1 - r)} ${44 - 8 * (1 - r)}Z`), SNOW, 11, 0, up); // prettier-ignore
    s.line(path('M122 76V14'), 4, '#b3261d', 13, 0.3, 0.1); // the flag: there is something to collect
    s.fill(box(100, 10, 24, 15, 1), '#c22a20', 13, 0.2, 0.2);
  }
  {
    // The notice board's legs and little shingled roof. The slips hang on a sheet of their own
    const s = (parts.stand = new Sheet(196, 236, { ss: 1.8, snow: 1 }));
    for (const x of [26, 154]) s.fill(box(x, 40, 11, 194, 1), GREEN, 0, 0, 0.05);
    s.fill(poly([6, 56], [30, 24], [166, 24], [190, 56]), '#5d4f48', 12, 0, 0.6);
    lip(s, [{ line: [[4, 56], [192, 56]], z: 14, side: 0, sag: 0.4 }], 15, R); // prettier-ignore
    s.fill(poly([6, 46], [30, 14], [166, 14], [190, 46]), SNOW, 13, 0, 0.74);
    s.line(path('M30 16H166'), 8, SNOW, 13, 0, 0.8);
  }
  // prettier-ignore
  parts.board = noticeBoard({ wood: WHITE, back: '#26332c', snow: 0.1 }, [
    [27, 38, 28, 22, 0.04, '#f6f0e2', 3], [60, 36, 22, 32, -0.05, '#e8eef0', 4], [88, 39, 26, 20, 0.05, '#ecd591', 2],
    [119, 37, 20, 28, -0.04, '#f0dfb4', 4], [26, 67, 22, 36, -0.04, '#f0dfb4', 5], [54, 75, 32, 26, 0.04, '#f6f0e2', 3],
    [92, 66, 22, 38, -0.02, '#f6f0e2', 5], [119, 73, 20, 26, 0.06, '#e8eef0', 2]
  ]);
  {
    // The rail fence around the Green, dark pointed posts with small lights along the rail
    const s = (parts.fence = new Sheet(330, 92, { ss: 1.7, snow: 1 }));
    for (const y of [44, 66]) s.fill(box(6, y, 318, 6, 1), '#2c2a2c', 1, 0, 0.4);
    for (let x = 14; x < 330; x += 60) {
      s.fill(path(`M${x - 5} 92V28L${x} 20L${x + 5} 28V92Z`), '#242326', 3, 0, 0.1);
      heap(s, x, 25, 15, 4);
    }
    lip(s, [{ line: [[4, 46], [326, 46]], z: 4, side: 0, sag: 0.3 }], 6, R); // prettier-ignore
    for (let x = 8; x < 326; x += 12)
      s.fill(oval(x, 55 + Math.sin((x / 60) * Math.PI) ** 2 * 6, 1.7), '#fff', 6, 0, 0, '#ffcf80');
  }
  {
    // The white picket fence in front of the cream house, with a ball on each post
    const s = (parts.picket = new Sheet(360, 80, { ss: 1.7, snow: 1 }));
    for (const y of [40, 62]) s.fill(box(6, y, 348, 5, 1), '#e8e4da', 1, 0, 0.4);
    for (let x = 10; x < 356; x += 9.6)
      s.fill(path(`M${x - 2.6} 80V30L${x} 25L${x + 2.6} 30V80Z`), '#f4f1e8', 3, 0, 0.1);
    for (const x of [12, 124, 236, 348]) {
      s.fill(box(x - 6, 22, 12, 58, 1), '#f8f5ec', 5, 0, 0.1);
      s.fill(oval(x, 17, 6.5), '#f8f5ec', 5, 0, 0.3);
      heap(s, x, 11, 13, 6);
    }
    lip(s, [{ line: [[6, 31], [354, 31]], z: 6, side: 0, sag: 0.5 }], 5, R); // prettier-ignore
  }
  parts.sign = mapBoard({ post: '#2a2f2c', wood: '#3a4a42', snow: 15 });
  Object.assign(parts, snowman());
}
function build() {
  hills();
  buildHouses();
  buildParts();
  const O = standIn(things);
  for (const x of [880, 1760]) O(parts.river, x, -440, { k: 0.78, sink: 16, fog: 0.3, shadow: false }); // it runs under the bridge
  const MAPLE = { bark: '#544a44', twig: '#443b38' },
    big = birch(760, 900, 11, { ...MAPLE, thick: 20, tall: 760 }),
    small = birch(380, 420, 23, { ...MAPLE, thick: 9 }),
    firs = [spruce(260, 520, 31, 0.95), spruce(230, 460, 67, 0.95), spruce(210, 400, 19, 0.95)];
  const tree = (s, x, z, k = 1, o) => O(s, x, z, { k: k * scaleAt(z), sink: 12, sway: 0.0015, bend: 0.03, ...o });
  const trees = [
    tree(big, 330, -260, 1),
    tree(small, 965, -545),
    tree(small, 10, -380, 1.1, { flip: 1 }),
    tree(firs[0], 1690, -400, 1.05),
    tree(firs[1], 1815, -330),
    tree(firs[2], 1600, -560, 1.1),
    tree(firs[0], 1925, -240, 1.1, { flip: 1 }),
    tree(firs[2], 470, -640, 1.1)
  ];
  O(parts.picket, 832, -262, { k: 0.76 * scaleAt(-262), sink: 10 }); // clear of the door, and of the way to the brick house
  const rails = [-185, 90, 365, 640, 915, 1500, 1775, 2050].map(x => O(parts.fence, x, -112, { sink: 12, em: 1.7 }));
  mail = O(parts.mail, 420, 40, { sink: 14, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  stand = O(parts.stand, 700, 0, { sink: 16, solid: 1, fog: 0 });
  board = O(parts.board, 700, 1, {
    sink: 0,
    solid: 1,
    fog: 0,
    shadow: false,
    touch: () => api.onnotices && api.onnotices()
  });
  sign = standMap(O, parts.sign, 1660);
  post = O(parts.post, 960, -30, { sink: 18, solid: 1, fog: 0 });
  const second = O(parts.post, 180, -140, { sink: 18, solid: 1 });
  const lamp = (on, o) =>
    new Flame({
      sheet: parts.lamp,
      x: on.x,
      z: on.z + 1,
      k: on.k,
      up: 250 * on.k - 18,
      high: 52,
      range: 430,
      color: [1.6, 0.98, 0.44],
      solid: 1,
      shadow: false,
      ...o
    });
  star = new Flame({ sheet: parts.star, x: 860, z: -900, up: 184, k: 0.62, bright: 2, shadow: false, clip: 0 }); // prettier-ignore
  star.solidAt = (x, y) => star.inBox(star.outline(), x, y); // all of it, not only its bulbs
  flames = [lamp(post, { cast: 1 }), lamp(second, { range: 340, color: [1.1, 0.68, 0.3] })];
  lamps = [
    (signLamp = mapLamp(sign, {
      sheet: parts.hung,
      k: 0.66,
      py: 6 / 108,
      color: [1.3, 0.8, 0.36]
    }))
  ];
  things.push(star, ...flames, ...houses);
  feet = [
    [post, 0],
    [second, 0],
    [mail, 0],
    [stand, -64],
    [stand, 64],
    ...mapFeet(sign),
    ...trees.map(t => [t, 0]),
    ...rails.flatMap(r => [-120, 0, 120].map(d => [r, d, 0.4]))
  ];
}

/* ---------- Visitors ---------- */
// Padded jackets, canvas work coats and knit hats
const LOOKS = [
  { coat: '#9a6b3c', coatD: '#7c5530', mitten: '#23262b', scarf: '#8c2f2a', hat: '#2f4a5e', trouser: '#2b3850' },
  { coat: '#2f4f6b', coatD: '#253f56', mitten: '#7a2a26', scarf: '#d7cdb8', hat: '#a33a30', trouser: '#23262e' },
  {
    long: 1,
    coat: '#3f5145',
    coatD: '#314037',
    mitten: '#26262a',
    scarf: '#c9a14c',
    hat: '#d9d2c2',
    trouser: '#26282e'
  },
  { coat: '#7d2f33', coatD: '#632529', mitten: '#1f2226', scarf: '#5f7787', hat: '#2a2f3a', trouser: '#303a4c' }
];
// A white-tailed doe, gray-brown for the winter
const whitetail = () =>
  passer({
    sheet: live('doe', 130, 122),
    paint: (s, still, stride) => deer(s, still, stride, { coat: '#a39280', near: '#8b7a69', far: '#5f5248', rump: 12 }),
    z: -190,
    k: 0.76,
    tone: 0.52,
    hitW: 60,
    hitH: 96,
    speed: 66
  });
// A barred owl glides in, sits on the bridge for a while, and goes on. The snow it lands on slips off
function owl() {
  const s = live('owl', 150, 110),
    dir = Math.random() < 0.5 ? 1 : -1,
    perch = [bridge.wx(bridge.peak), (bridge.hh + bridge.gable - 6) * bridge.k],
    IN = 5,
    me = new Actor({ sheet: s, x: perch[0] - dir * 900, z: bridge.z + 14, k: 0.5, hitW: 30, hitH: 60, flip: dir < 0 ? 1 : 0 }); // prettier-ignore
  let sat = 0,
    gone = 0,
    landed = false;
  const leave = () => {
    if (landed) sat = 99;
  };
  me.touch = me.onhit = leave;
  me.paint = t => {
    s.clear();
    landed && !gone ? perched(s, t) : gliding(s, t);
  };
  return {
    step(t, dt) {
      if (!landed) {
        const q = ease(clamp(t / IN, 0, 1));
        me.x = perch[0] - dir * 900 * (1 - q);
        me.up = perch[1] + Math.sin(q * Math.PI) * -26 + 150 * (1 - q) ** 2;
        if (t < IN) return true;
        landed = true;
        bridge.carve(perch[0], bridge.y - perch[1] + 6, 15);
        puff(perch[0], perch[1], bridge.z + 20, 12, 40, 7);
        return true;
      }
      sat += dt;
      if (sat < 6) return true;
      gone += dt;
      me.x = perch[0] + dir * (40 * gone + 90 * gone * gone);
      me.up = perch[1] + 26 * gone * gone;
      return gone < 4;
    },
    things: () => [me]
  };
}
const BARRED = '#c4b3a0';
function perched(s, t) {
  const x = 75,
    turn = Math.sin(t * 0.8) * 5;
  s.fill(path(`M${x - 17} 62Q${x - 21} 98 ${x - 4} 108H${x + 5}Q${x + 21} 96 ${x + 17} 62Q${x} 50 ${x - 17} 62Z`), BARRED, 0, 0, 0.2); // prettier-ignore
  for (let i = 0; i < 5; i++) s.ink(path(`M${x - 9 + i * 4.5} 72v28`), 2, 'rgba(70,50,36,.6)');
  s.fill(oval(x, 52, 18, 16), '#b7a693', 2, 0, 0.3);
  for (const d of [-7, 7]) {
    s.fill(oval(x + d + turn, 53, 7.6, 8.4), '#d8cbb8', 3, 0, 0.1);
    s.wash(oval(x + d + turn, 53, 3.1), '#17110d');
  }
  s.fill(path(`M${x - 2.4 + turn} 57h4.8l-2.4 7z`), '#d9a93f', 4);
}
function gliding(s, t) {
  const beat = Math.sin(t * 5) * (Math.sin(t * 0.9) > 0 ? 1 : 0.25),
    // long, broad and round at the tip, one to each side of the body. (x, y) is the middle of the tip
    wing = (x, y, z, c) => {
      const d = y < 60 ? -1 : 1;
      s.fill(path(`M58 62Q${x - 14} ${mix(62, y, 0.5)} ${x - 14} ${y - d * 6}Q${x - 10} ${y + d * 5} ${x + 4} ${y + d * 3}Q${x + 17} ${y - d * 2} ${x + 18} ${y - d * 12}Q${x + 22} ${mix(62, y, 0.4)} 92 62Z`), c, z, 0, 0.4); // prettier-ignore
      for (const q of [0.45, 0.68]) s.ink(path(`M${mix(58, x - 14, q)} ${mix(62, y, q)}L${mix(92, x + 18, q)} ${mix(62, y - d * 6, q)}`), 2.4, 'rgba(70,50,36,.45)'); // prettier-ignore
    };
  wing(62, 26 - beat * 12, 0, '#8d7c6c');
  s.fill(path('M44 64Q70 50 100 58Q104 66 92 70Q68 78 44 68Z'), BARRED, 1, 0, 0.2);
  s.fill(oval(102, 60, 12, 11), '#b7a693', 2, 0, 0.3);
  s.wash(oval(107, 59, 2), '#17110d');
  wing(52, 88 - beat * 12, 3, '#9d8b7a');
}

/* ---------- The sticker, a luggage label in the shape of the bridge's front ---------- */
const sticker = () => {
  const C = '#f6ead0',
    R = '#8f2f22',
    G = '#d9a441',
    outer = 'M90 940V372L400 112L910 540V940Z',
    inner = 'M134 900V392L400 169L866 560V900Z',
    road = 'M212 660V452Q216 404 264 400H536Q584 404 588 452V660Z',
    walk = 'M672 660V560Q674 528 704 526H752Q782 528 784 560V660Z',
    planks = [];
  for (let x = 150; x < 866; x += 24) planks.push(`M${x} 160V660`);
  // crossed planks along both walls, smaller further in
  const cross = [];
  for (const [x, inX] of [
    [212, 352],
    [588, 448]
  ])
    for (let i = -1; i < 5; i++) {
      const at = (f, t) => {
        const q = 1 - (1 - clamp(t, 0, 1)) ** 1.6;
        return `${Math.round(mix(x, inX, q))} ${Math.round(mix(mix(660, 604, q), mix(404, 486, q), f))}`;
      };
      cross.push(`M${at(0, i / 5)}L${at(1, (i + 2) / 5)}M${at(1, i / 5)}L${at(0, (i + 2) / 5)}`);
    }
  const five = (x, y, r) =>
    'M' +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map(i => {
        const a = (i * Math.PI) / 5 - Math.PI / 2,
          q = i % 2 ? r * 0.42 : r;
        return `${Math.round(x + Math.cos(a) * q)} ${Math.round(y + Math.sin(a) * q)}`;
      })
      .join('L') +
    'Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><path d="${inner}"/></clipPath><clipPath id="str"><path d="${road}"/></clipPath><linearGradient id="stw" x2="0" y2="1"><stop offset="0" stop-color="#5d3524"/><stop offset="1" stop-color="#9a5a35"/></linearGradient><radialGradient id="stg" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#b5662b"/></radialGradient></defs>
<path d="${outer}M60 646H940V800H60Z" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/>
<path d="${outer}" fill="${R}"/><path d="M112 920V382L400 140L888 550V920Z" fill="none" stroke="${G}" stroke-width="5"/><path d="${inner}" fill="${C}"/>
<g clip-path="url(#stk)"><path d="M130 160H870V700H130Z" fill="url(#stw)"/><path d="${planks.join('')}" stroke="#3a1f14" stroke-width="4" opacity=".55"/>
<path d="${road}" fill="url(#stg)" stroke="#3a1f14" stroke-width="16"/><path d="${walk}" fill="url(#stg)" stroke="#3a1f14" stroke-width="12"/>
<g clip-path="url(#str)"><path d="M212 660L352 604H448L588 660Z" fill="#7d4a26"/><path d="${cross.join('')}" stroke="#4a2714" stroke-width="9"/><path d="M212 404H588L448 486H352Z" fill="#3a1f14"/><path d="M236 424H564M280 446H520M316 464H484" stroke="#70431f" stroke-width="9"/>
<path d="M352 486H448V604H352Z" fill="#17234a"/><path d="M352 572Q400 538 448 566V604H352Z" fill="#33456f"/><path d="M352 592Q400 580 448 590V604H352Z" fill="#dfe7f4"/><path d="${five(400, 520, 17)}" fill="#ffe08f"/></g>
<path d="M400 420V446" stroke="#1b1512" stroke-width="5"/><path d="M372 462Q400 426 428 462Z" fill="#1b1512"/><circle cx="400" cy="466" r="13" fill="#fff6d8"/>
<path d="M728 530V550" stroke="#1b1512" stroke-width="4"/><path d="M710 562Q728 538 746 562Z" fill="#1b1512"/><circle cx="728" cy="565" r="9" fill="#fff6d8"/><path d="M704 660L718 612H738L752 660Z" fill="#7d4a26"/>
<path d="${five(400, 300, 58)}" fill="none" stroke="#ffe08f" stroke-width="9" pathLength="20" stroke-dasharray="0 1" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M120 404L400 169L880 572V596L400 193L120 428Z" fill="#fbfcfd"/><path d="M120 428L400 193L880 596V606L400 203L120 438Z" fill="#c8d5e8"/>
<path d="M130 652Q300 622 420 644T870 636V720H130Z" fill="#f4f7fb"/></g>
<path d="M60 646H940L908 723L940 800H60L92 723Z" fill="#17234a"/><path d="M84 660H918L890 723L918 786H84L110 723Z" fill="none" stroke="${G}" stroke-width="4"/>
<path d="M224.8 691.5Q224.8 692.2 224.4 693.4Q223.2 696.8 222.2 699.2L194.8 765.8L175.3 722.3L155 765.8L124.4 689.8H152.8L167.3 728.5L187 686.5L205.4 728.4L218.3 698Q219 696.3 219.5 694.7L220.3 691.5Q220.9 689.2 222.9 689.2Q224.8 689.2 224.8 691.5ZM246.9 699.3Q257.8 688.8 274.2 688.8Q290.5 688.8 300.9 699.1Q311.5 709.6 311.5 726.3Q311.5 742.9 300.6 753.6Q293.9 760.2 284 762.7Q279.1 764 272.6 764Q266.1 764 259.2 761.3Q252.4 758.7 247.3 753.7Q242.2 748.7 239.1 741.5Q236.1 734.4 236.1 726Q236.1 717.6 239 710.9Q241.8 704.2 246.9 699.3ZM274.1 692.6Q271.3 692.6 268.8 693V759.8Q271.2 760.2 274.1 760.2Q288 760.2 297.4 751Q307.3 741.4 307.3 726.3Q307.3 711.8 298 702.2Q288.7 692.6 274.1 692.6ZM337.5 699.3Q348.4 688.8 364.8 688.8Q381.1 688.8 391.5 699.1Q402 709.6 402 726.3Q402 742.9 391.2 753.6Q384.4 760.2 374.6 762.7Q369.6 764 363.1 764Q356.7 764 349.8 761.3Q343 758.7 337.9 753.7Q332.7 748.7 329.7 741.5Q326.7 734.4 326.7 726Q326.7 717.6 329.6 710.9Q332.4 704.2 337.5 699.3ZM364.7 692.6Q361.9 692.6 359.4 693V759.8Q361.8 760.2 364.7 760.2Q378.5 760.2 388 751Q397.9 741.4 397.9 726.3Q397.9 711.8 388.6 702.2Q379.3 692.6 364.7 692.6ZM420.8 689.8H442.3Q457.4 689.8 464.4 691.9Q472.5 694.4 476.8 698.3Q481.2 702.1 483.7 706.3Q488.8 714.7 488.8 725.4Q488.8 742.3 476.6 752.8Q468.1 760.3 456.4 762Q449.9 763 438.3 763H420.8ZM447.2 758.7Q448 758.8 448.7 758.8H449.9Q463.9 758.8 473.8 750Q484.4 740.8 484.4 725.5Q484.4 715.9 479.7 708.2Q473.1 697 458.6 694.6Q453.9 693.8 447.2 693.7ZM506.5 759.3Q504.7 758.2 503.3 757.1Q502 756 502 754.7Q502 752.2 504.1 752.2Q505.5 752.2 507.2 753.7Q509 755.3 511.1 756.5Q513.2 757.6 515.7 758.4Q520.8 760.2 525.2 760.2Q529.5 760.2 531.9 759.6Q534.2 759 535.8 758Q539.2 755.9 539.2 752.6Q539.2 749.5 536.3 746.4Q533.8 743.8 529.2 740.1L520.4 733.2Q507.1 722.9 504.7 714.5Q503.9 711.5 503.9 707.9Q503.9 704.3 505.5 700.7Q507.1 697.2 510.4 694.6Q517.2 688.8 529.1 688.8Q535.1 688.8 540 690.6Q544.8 692.4 546.5 693.8Q548.3 695.2 548.3 696.3Q548.3 698.7 546.3 698.7Q545.2 698.7 543.9 697.6Q542.6 696.4 541 695.6Q539.4 694.7 537.4 694.1Q533.1 692.6 528.9 692.6Q521.2 692.6 521.2 697.7Q521.2 699.8 522.6 701.6Q525.1 704.8 532.3 710.6Q539.5 716.5 543.9 720.9Q548.2 725.3 550.5 728.8Q554.1 734.4 554.1 740.4Q554.1 746.3 552 750.5Q549.9 754.7 546.2 757.7Q538.2 764 526.4 764Q514.6 764 506.5 759.3ZM625.2 691.1Q625.2 693.5 620.2 693.5H608.2V763H581.7V693.5H573.9Q569.9 693.5 568.4 693.9Q566.5 694.3 565.6 694.3Q563 694.3 563 692.2Q563 689.8 568.1 689.8H614.2Q617.8 689.8 619.5 689.5Q621.6 689.1 622.6 689.1Q625.2 689.1 625.2 691.1ZM647.5 699.3Q658.4 688.8 674.8 688.8Q691.1 688.8 701.5 699.1Q712 709.6 712 726.3Q712 742.9 701.2 753.6Q694.4 760.2 684.5 762.7Q679.6 764 673.1 764Q666.6 764 659.8 761.3Q653 758.7 647.8 753.7Q642.7 748.7 639.7 741.5Q636.7 734.4 636.7 726Q636.7 717.6 639.5 710.9Q642.4 704.2 647.5 699.3ZM674.7 692.6Q671.9 692.6 669.4 693V759.8Q671.8 760.2 674.7 760.2Q688.5 760.2 698 751Q707.9 741.4 707.9 726.3Q707.9 711.8 698.6 702.2Q689.3 692.6 674.7 692.6ZM790.1 750.7Q792.3 750.7 792.3 753.1Q792.3 755.1 789.3 757Q783.7 760.7 779.8 761.9Q772.7 764 764.7 764Q756.8 764 749.5 761.2Q742.2 758.3 737 753.3Q726.2 742.6 726.2 725.7Q726.2 717.6 729.2 710.8Q732.3 704 737.7 699.1Q749.1 688.8 766.3 688.8Q776 688.8 783.3 692.1Q791.1 695.6 791.1 698Q791.1 699 790.5 699.8Q789.8 700.5 789 700.5Q787.4 700.5 786 699Q784.7 697.5 782.4 696.3Q780.1 695.1 777.3 694.3Q771.7 692.6 767.1 692.6Q762.6 692.6 759.6 693.2V759.5Q763.2 760.2 766 760.2Q768.8 760.2 771.7 759.8Q774.6 759.4 777.4 758.6Q783.6 756.7 786.8 753.1Q787.9 751.8 788.6 751.3Q789.3 750.7 790.1 750.7ZM809.1 689.8H835.5V711.2L853.9 697.3Q857.8 694.3 859.6 692.5Q861.3 690.6 861.8 690.2Q862.2 689.8 862.6 689.6Q863.2 689.2 864.1 689.2Q865.1 689.2 865.7 689.7Q866.2 690.3 866.2 690.9Q866.2 691.6 866.1 692Q865.9 692.5 865.5 693Q864.4 694.3 861.5 696.5L849.9 705.3L869.4 752.8Q869.9 754.1 870.4 755.1L871.3 757L872.2 758.8Q872.6 759.5 872.8 760.2Q873.1 760.8 873 761.4Q873 762.1 872.7 762.6Q871.9 763.7 870.9 763.7Q869.5 763.7 868.7 762.9Q867.8 761.8 867.3 760.4L866.4 757.5Q865.9 756 865.2 754L846.4 708L835.5 716.2V763H809.1Z" fill="${C}"/><path d="M342.8 819.1 351.8 841.3 348.3 840.6 356.5 819.1H363.7L349.6 851.4L335.5 819.1ZM387 819.1H408.1V825H393.1V831.6H406.4V837.4H393.1V844.1H408.7V850H387ZM442.4 819.1Q445.3 819.1 447.5 819.8Q449.8 820.6 451.3 821.9Q452.9 823.3 453.7 825.2Q454.5 827.1 454.5 829.5Q454.5 831.4 453.9 833.3Q453.3 835.2 452.1 836.7Q450.8 838.3 448.7 839.2Q446.6 840.2 443.5 840.2H439.1V850H433V819.1ZM443.4 834.3Q444.8 834.3 445.7 833.8Q446.7 833.4 447.2 832.7Q447.7 831.9 447.9 831.2Q448.2 830.4 448.2 829.7Q448.2 829.2 448 828.4Q447.9 827.7 447.4 826.9Q447 826.1 446 825.5Q445.1 825 443.5 825H439.1V834.3ZM449.1 838.1 456.8 850H449.7L441.9 838.2ZM479.8 850V817.8H479.9L497 842.2L494.4 841.6L511.6 817.8H511.7V850H505.6V831.6L505.9 834.7L495.5 849.6H495.4L484.6 834.7L485.7 831.8V850ZM535.7 834.6Q535.7 831.4 537 828.5Q538.2 825.7 540.3 823.5Q542.5 821.3 545.4 820Q548.2 818.8 551.5 818.8Q554.7 818.8 557.6 820Q560.4 821.3 562.6 823.5Q564.9 825.7 566.1 828.5Q567.3 831.4 567.3 834.6Q567.3 837.9 566.1 840.7Q564.9 843.6 562.6 845.7Q560.4 847.9 557.6 849.1Q554.7 850.3 551.5 850.3Q548.2 850.3 545.4 849.1Q542.5 847.9 540.3 845.7Q538.2 843.6 537 840.7Q535.7 837.9 535.7 834.6ZM542 834.6Q542 836.6 542.8 838.4Q543.5 840.2 544.8 841.6Q546.2 842.9 547.9 843.7Q549.6 844.5 551.7 844.5Q553.7 844.5 555.4 843.7Q557.1 842.9 558.3 841.6Q559.6 840.2 560.3 838.4Q561 836.6 561 834.6Q561 832.5 560.3 830.7Q559.6 828.9 558.3 827.5Q557 826.1 555.3 825.4Q553.6 824.6 551.5 824.6Q549.5 824.6 547.8 825.4Q546.1 826.1 544.8 827.5Q543.5 828.9 542.8 830.7Q542 832.5 542 834.6ZM619.1 851.3 595.7 830.1 597.5 831.1 597.6 850H591.4V817.9H591.7L614.6 839L613.3 838.4L613.1 819.1H619.3V851.3ZM643.1 819.1H664V825H656.5V850H650.4V825H643.1Z" fill="${R}"/><path d="M312.8 869.4H316.9V886.1H326.6V890H312.8ZM340.4 882.4Q340.4 883.4 341 884.3Q341.6 885.2 342.5 885.7Q343.5 886.3 344.6 886.3Q345.9 886.3 346.9 885.7Q347.9 885.2 348.4 884.3Q349 883.4 349 882.4V869.4H353V882.5Q353 884.7 351.9 886.5Q350.8 888.2 348.9 889.2Q347 890.2 344.6 890.2Q342.4 890.2 340.5 889.2Q338.6 888.2 337.5 886.5Q336.3 884.7 336.3 882.5V869.4H340.4ZM363.9 890V868.6H363.9L375.4 884.8L373.7 884.4L385.1 868.6H385.1V890H381.1V877.7L381.3 879.8L374.4 889.7H374.3L367.1 879.8L367.8 877.9V890ZM396.5 869.4H400.5V890H396.5ZM441.6 881.4Q441.6 880.1 442.2 879.1Q442.9 878 443.9 877.4Q445 876.8 446.2 876.8Q447.5 876.8 448.6 877.4Q449.6 878 450.2 879.1Q450.9 880.1 450.9 881.4Q450.9 882.7 450.2 883.8Q449.6 884.8 448.6 885.4Q447.5 886 446.2 886Q445 886 443.9 885.4Q442.9 884.8 442.2 883.8Q441.6 882.7 441.6 881.4ZM489.5 885.9V885.9L501.4 871.2H501.4V882.9H503.6V885.9H501.4V890H497.3V885.9ZM497.5 880.1 495.4 883 495 882.9H497.3V879.9ZM511 885.9V885.9L522.9 871.2H522.9V882.9H525.1V885.9H522.9V890H518.8V885.9ZM519 880.1 516.8 883 516.4 882.9H518.8V879.9ZM532.8 874Q532.8 873.1 533.3 872.4Q533.7 871.6 534.5 871.2Q535.2 870.8 536.2 870.8Q537.1 870.8 537.8 871.2Q538.5 871.6 539 872.4Q539.4 873.1 539.4 874Q539.4 874.9 539 875.6Q538.5 876.4 537.8 876.8Q537.1 877.3 536.2 877.3Q535.2 877.3 534.5 876.8Q533.7 876.4 533.3 875.6Q532.8 874.9 532.8 874ZM536.2 875.2Q536.6 875.2 537 874.9Q537.3 874.5 537.3 874Q537.3 873.6 537 873.2Q536.6 872.9 536.2 872.9Q535.7 872.9 535.4 873.2Q535 873.6 535 874Q535 874.5 535.4 874.9Q535.7 875.2 536.2 875.2ZM567.4 890.8 551.7 876.7 552.9 877.4 553 890H548.9V868.6H549.1L564.4 882.6L563.5 882.2L563.4 869.4H567.5V890.8ZM620 871.4 613.1 890H608.5L614.3 874.9L615.6 875.4H607.5V871.4ZM639.2 871.4 635 879.5 632.8 878.3Q633.1 878.2 633.4 878.1Q633.7 878.1 634 878.1Q635 878 635.9 878.3Q636.9 878.5 637.7 879.2Q638.5 879.8 639 881Q639.5 882.1 639.5 883.8Q639.5 885.8 638.6 887.3Q637.6 888.7 636.1 889.5Q634.6 890.2 632.8 890.2Q631.5 890.2 629.9 889.7Q628.4 889.1 627.5 888.1L629.6 884.8Q630 885.3 630.9 885.8Q631.8 886.3 632.7 886.3Q633.3 886.3 633.9 886Q634.5 885.7 634.9 885.1Q635.3 884.5 635.3 883.6Q635.3 882.3 634.6 881.6Q633.9 880.9 632.7 880.9Q631.9 880.9 631.4 880.9Q631 881 630.6 881.1L630.5 881L633.8 874.9L634.9 875.4H629.1V871.4ZM647.8 874Q647.8 873.1 648.2 872.4Q648.7 871.6 649.4 871.2Q650.2 870.8 651.1 870.8Q652 870.8 652.7 871.2Q653.5 871.6 653.9 872.4Q654.3 873.1 654.3 874Q654.3 874.9 653.9 875.6Q653.5 876.4 652.7 876.8Q652 877.3 651.1 877.3Q650.2 877.3 649.4 876.8Q648.7 876.4 648.2 875.6Q647.8 874.9 647.8 874ZM651.1 875.2Q651.6 875.2 652 874.9Q652.3 874.5 652.3 874Q652.3 873.6 652 873.2Q651.6 872.9 651.1 872.9Q650.6 872.9 650.3 873.2Q650 873.6 650 874Q650 874.5 650.3 874.9Q650.6 875.2 651.1 875.2ZM662.1 869.5H666.9L671.3 882.5L670.6 882.2L674.5 872.6L676.3 878.2L670.4 891ZM672.4 869.5H676.5L681.5 882L680.8 881.9L684.6 869.5H689L681 890.9Z" fill="#17234a"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'woodstock',
  name: 'Woodstock, Vermont',
  picture: 'A snowy village green in Vermont at night, with a lit covered bridge and a star on the hill.',
  about: {
    text: 'This is the Middle Covered Bridge, seen from the Green. To see more of it, start here:',
    links: [['Woodstock History Center', 'https://www.woodstockhistorycenter.org/middlebridgeexploration']]
  },
  sticker,
  notices,
  board: { frame: '#e4dfd2', wood: '#26332c', pin: '#b3261d' },
  focus: 1110,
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
    const n = v.w < 1000,
      at = (t, x, z, k = 1) => Object.assign(t, { x: v.x + v.w * x, z, k: k * scaleAt(z) });
    at(post, n ? 0.4 : 0.475, -30, n ? 0.9 : 1);
    Object.assign(flames[0], { x: post.x, z: post.z + 1, k: post.k, up: 250 * post.k - 18 });
    at(mail, n ? 0.105 : 0.225, n ? 90 : 60, n ? 0.9 : 1);
    at(stand, n ? 0.25 : 0.12, n ? -40 : -10, n ? 0.9 : 1);
    Object.assign(board, { x: stand.x + 4 * stand.k, z: stand.z + 1, k: stand.k, up: 60 * stand.k });
    at(sign, 0.86, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
    star.up = clamp(groundY(star.z) - v.y - v.h * 0.165 - 28, 48, 184); // under the buttons in a low, wide view, but over the roof
  },
  backdrop() {
    drawStar();
    draw(far, 960, 180, { py: 0, sz: -1000, fog: 0.4 });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
    for (const f of flames) f.lights(add, fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    for (const f of [star, ...flames]) f.tick(dt);
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.026, 0.031, 0.064];
    m.moon = [0.034, 0.041, 0.074];
    m.fog = [0.028, 0.034, 0.064];
    m.s0 = [0.005, 0.008, 0.028];
    m.s1 = [0.032, 0.042, 0.092];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { carry: () => {}, glow: 0 }) },
    deer: { odds: 2.5, start: whitetail },
    owl: { odds: 2, start: owl },
    shed: { odds: 2, start: () => slideOff(houses) },
    tree: { odds: 1.6, start: () => sift(things) },
    star: { odds: 1.2, start: shootingStar }
  }
};
