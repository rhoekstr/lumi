// The top end of Ginzan Onsen, looking down the river between the old wooden inns. Everything special to this place
// lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, calm, groundY, mix, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { puff } from '../engine/snowfield.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { world } from '../engine/world.js';
import { Flame, putOut, relight } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { House, slideOff } from '../kit/house.js';
import { crossing, live, passer, person, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { bank, dice, lip, ragged } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { block, cap } from '../kit/solid.js';
import { farSpruce, sift, spruce } from '../kit/trees.js';
import notices from './ginzan-notices.js';

let far, feet, mail, board, sign, signLamp, bath;
let houses = [],
  things = [],
  lamps = [],
  flames = [],
  row = [],
  glints = [],
  stir = 0;
const parts = {};
const TIMBER = '#33241f',
  IRON = '#1d2326',
  RED = '#a83a28';

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [380, -400],
    [700, -330],
    [960, -300],
    [1240, -330],
    [1540, -400]
  ],
  [
    [960, -300],
    [930, -60],
    [1010, 300],
    [900, 1150]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.7 + drifts(houses, x, z) * 0.5 + mounds(feet, x, z) * 0.8;

/* ---------- The street, in perspective ---------- */
// Everything beyond the railing is drawn as it is seen from here, and stands just behind it. `k` is how large things
// are at some distance down the street, `side` is -1 for the left bank and 1 for the right, `h` is how high above the
// path, and `x` how far from the middle of the river
const MIDDLE = 960,
  WALL = 560, // from the middle of the river to the inns
  BANK = 262, // and to the edge of the path
  NEAR = 0.664,
  at = (side, k, h, x = WALL) => [MIDDLE + side * x * k, 300 + (490 - h) * k],
  // some way along a wall that runs from size a to size b
  along = (a, b, u) => 1 / mix(1 / a, 1 / b, u),
  // a sheet in the same measurements as the stage
  onStage = (x0, y0, x1, y1, ss, paint, o) => {
    const s = new Sheet(x1 - x0, y1 - y0, { ss, ...o });
    s.through([1, 0, 0, 1, -x0, -y0], () => paint(s));
    return Object.assign(s, { x0, y1 });
  };

const FLOOR = 150;
// One inn on the river, from size k0 where it is nearest to k1 at its far end
function inn(side, k0, k1, { floors, bays, plaster = '#e2d5b8', balcony = 1, porch, seed }) {
  const R = dice(seed),
    top = floors * FLOOR,
    face = -side * 0.7,
    size = u => along(k0, k1, u),
    P = (u, h, out = 0) => at(side, size(u), h, WALL - out),
    strip = (u0, u1, h0, h1, o0 = 0, o1 = o0) => poly(P(u0, h0, o0), P(u1, h0, o0), P(u1, h1, o1), P(u0, h1, o1)),
    xs = [at(side, k1, 0, WALL - 110)[0], at(side, k0, 0, WALL + 360)[0]],
    [, y0] = at(side, k0, top + 190),
    [, y1] = at(side, k0, -16);
  return onStage(Math.min(...xs) - 8, Math.min(y0, at(side, k1, top + 190)[1]), Math.max(...xs) + 8, y1, 1.7, s => {
    // the end that faces us, dark timber over plaster, up to its gable
    const E = (x, h) => at(side, k0, h, WALL + x);
    s.fill(poly(E(0, -16), E(300, -16), E(300, top), E(150, top + 105), E(0, top)), '#8d8170', -2, 0, 0.05);
    for (let f = 0; f <= floors; f++) s.line(path(`M${E(0, f * FLOOR)}L${E(300, f * FLOOR)}`), 9 * k0, TIMBER, -1);
    for (const x of [0, 75, 150, 225, 300]) s.line(path(`M${E(x, -10)}L${E(x, top + (105 * (150 - Math.abs(x - 150))) / 150)}`), 7 * k0, TIMBER, -1); // prettier-ignore
    s.line(path(`M${E(0, top + 4)}L${E(150, top + 112)}L${E(330, top - 24)}`), 14 * k0, '#251b1a', 0, 0, 0.2);
    s.line(path(`M${E(-46, top - 2)}Q${E(60, top + 80)} ${E(150, top + 142)}Q${E(250, top + 74)} ${E(334, top - 2)}`), 40 * k0, SNOW, 1, 0, 0.7); // prettier-ignore

    s.fill(strip(0, 1, -16, top), plaster, 1, face, 0.02);
    for (let i = 0; i < 40; i++) s.wash(oval(...P(R(), R(8, top)), R(5, 20), R(2, 6)), R() < 0.5 ? 'rgba(110,70,40,.10)' : 'rgba(60,60,100,.10)'); // prettier-ignore
    for (let f = 0; f < floors; f++) {
      const h = f * FLOOR,
        deep = f && balcony ? 46 : 0;
      s.fill(strip(0, 1, h - 4, h + 14), TIMBER, 2, face, 0.05);
      s.fill(strip(0, 1, h + 118, h + 128), TIMBER, 2, face, 0.05);
      for (let i = 0; i <= bays; i++) s.line(path(`M${P(i / bays, h)}L${P(i / bays, h + FLOOR)}`), 9 * size(i / bays), TIMBER, 2, face); // prettier-ignore
      for (let i = 0; i < bays; i++) {
        const [a, b] = [(i + 0.12) / bays, (i + 0.88) / bays],
          door = !f && i === porch,
          lit = door || R() < 0.72,
          low = door ? h : h + (f ? 22 : 40);
        s.fill(strip(a, b, low, h + 116), lit ? '#6b431f' : '#20222f', 3, face, 0, lit ? ['#ffb45c', '#ffc473', '#ff9f48'][R(3) | 0] : undefined); // prettier-ignore
        // paper windows in thin wooden squares
        for (let j = 1; j < 6; j++) s.line(path(`M${P(mix(a, b, j / 6), low)}L${P(mix(a, b, j / 6), h + 116)}`), (j === 3 ? 4 : 1.7) * size(a), '#3d2a20', 4, face); // prettier-ignore
        for (let v = low + 24; v < h + 112; v += 24) s.line(path(`M${P(a, v)}L${P(b, v)}`), 1.7 * size(a), '#3d2a20', 4, face); // prettier-ignore
        if (door) s.fill(strip(a, b, h + 78, h + 118, 8), '#35584a', 6, face, 0.05); // a short cloth over the door
      }
      if (deep) {
        // the balcony, its rail with snow on it
        s.fill(strip(0, 1, h + 2, h + 2, 0, deep), '#1d1514', 6, face);
        s.fill(strip(0, 1, h - 8, h + 4, deep), '#2b1e1b', 7, face, 0.1);
        for (const v of [16, 30, 46]) s.line(path(`M${P(0, h + v, deep)}L${P(1, h + v, deep)}`), 3.6 * size(0.4), TIMBER, 8, face, 0.2); // prettier-ignore
        for (let j = 0; j <= bays * 3; j++) s.line(path(`M${P(j / bays / 3, h, deep)}L${P(j / bays / 3, h + 47, deep)}`), (j % 3 ? 2.4 : 6) * size(j / bays / 3), TIMBER, 8, face); // prettier-ignore
        s.line(path(`M${P(0, h + 51, deep)}L${P(1, h + 51, deep)}`), 8 * size(0.3), SNOW, 9, face * 0.4, 0.8);
      }
      // a small roof over every floor, with the white ends of its rafters in a row
      const last = f === floors - 1,
        eave = last ? 92 : 62,
        up = h + FLOOR;
      s.fill(strip(0.015, 1, up + 6, up - 14, 0, eave), '#211817', 9, face * 0.5, -0.3);
      for (let d = 0; d < 1; d += 0.021 / (k0 / k1 - 0.6)) s.fill(oval(...P(d, up - 17, eave - 5), 3.6 * size(d), 3.4 * size(d)), '#efe6d4', 10, face, 0.1); // prettier-ignore
      s.line(path(`M${P(0.015, up - 8, eave)}L${P(1, up - 8, eave)}`), 8 * size(0.4), '#3a2b28', 10, face, 0.2);
      const thick = (last ? 34 : 22) * size(0.4),
        [n0, n1] = [P(0, up - 4, eave), P(1, up - 4, eave)];
      // the snow on it, and on the top floor the whole slope up to the ridge
      s.fill(last ? strip(-0.01, 1.01, up, up + 142, eave, -150) : strip(0, 1, up, up + 30, eave, 0), SNOW, 11, face * 0.45, 0.8); // prettier-ignore
      if (last) for (let i = 0; i < 26; i++) s.wash(oval(...P(R(), up + R(20, 130), R(-130, 20)), R(8, 26), R(2, 5), side * 0.3), 'rgba(110,122,170,.12)'); // prettier-ignore
      lip(s, [{ line: [n0, n1], z: 12, side: face * 0.4, sag: 0.25 }], thick, R); // prettier-ignore
    }
    // the porch, with a roof that curves like a wave, and a lamp beside it
    const [a, m, b] = [porch - 0.15, porch + 0.5, porch + 1.15].map(u => u / bays),
      [A, M, B] = [P(a, 126, 84), P(m, 158, 84), P(b, 126, 84)];
    for (const u of [a, b]) s.line(path(`M${P(u, 0, 78)}L${P(u, 128, 78)}`), 9 * size(u), '#4a2f22', 13, face);
    const wave = `M${A}Q${M[0]} ${2 * M[1] - (A[1] + B[1]) / 2} ${B}`;
    s.fill(path(`${wave}Z`), '#4a2f22', 13, face, 0.1);
    s.fill(path(`${wave}L${P(b, 172, 0)}L${P(a, 172, 0)}Z`), SNOW, 14, face * 0.4, 0.8);
    s.line(path(wave), 12 * size(m), TIMBER, 14, face, 0.2);
    s.through([1, 0, 0, 1, 0, -9 * size(m)], () => s.line(path(wave), 13 * size(m), SNOW, 15, face * 0.4, 0.75));
    const [lx, ly] = P(b + 0.13 / bays, 84, 20),
      r = 13 * size(b);
    s.fill(oval(lx, ly, r, r * 1.35), '#d9b27c', 14, face * 0.5, 0, '#ffc77e');
    s.line(path(`M${lx - r * 0.6} ${ly - r * 1.35}h${r * 1.2}M${lx - r * 0.6} ${ly + r * 1.35}h${r * 1.2}`), 2.4 * size(b) + 0.6, TIMBER, 15); // prettier-ignore
  });
}
// The river in its walls of dark stone, with a path on each side
function river() {
  const R = dice(53),
    DEEP = 104, // how far down the water is
    end = 0.13,
    W = (side, k) => at(side, k, -DEEP, BANK);
  const sheet = onStage(560, 352, 1360, 633, 1.6, s => {
    const all = poly(at(-1, NEAR + 0.04, 0, WALL + 20), at(-1, end, 0), at(1, end, 0), at(1, NEAR + 0.04, 0, WALL + 20)); // prettier-ignore
    s.fill(all, SNOW, 0, 0, 0.86);
    for (let i = 0; i < 90; i++) {
      const k = along(NEAR, end, R()),
        side = R() < 0.5 ? -1 : 1;
      s.wash(oval(...at(side, k, 0, R(BANK + 60, WALL - 40)), 46 * k, 8 * k), 'rgba(96,104,146,.10)'); // trodden
    }
    for (const side of [-1, 1]) {
      s.fill(poly(at(side, NEAR + 0.04, 0, BANK), at(side, end, 0, BANK), W(side, end), W(side, NEAR + 0.04)), '#4b4a54', 1, -side * 0.7, 0.05); // prettier-ignore
      for (let i = 0; i < 260; i++) {
        const k = along(NEAR, 0.2, R() ** 1.3),
          h = -R(8, DEEP),
          p = [at(side, k, h, BANK), at(side, k * 0.975, h, BANK), at(side, k * 0.975, h - 13, BANK), at(side, k, h - 13, BANK)]; // prettier-ignore
        s.wash(poly(...p), ['rgba(150,146,150,.20)', 'rgba(16,14,26,.34)', 'rgba(110,96,96,.18)'][i % 3]);
      }
    }
    s.fill(poly(W(-1, NEAR + 0.04), W(-1, end), W(1, end), W(1, NEAR + 0.04)), '#141c30', 1, 0, 0.7);
    // snow along the foot of the walls and on the stones in the stream
    for (const side of [-1, 1]) {
      const inner = [];
      for (let u = 0; u <= 1; u += 0.04) inner.push(at(side, along(NEAR, end, u), -DEEP, BANK - R(8, 30)));
      s.fill(poly(W(side, NEAR), ...inner, W(side, end)), SNOW, 2, 0, 0.7);
    }
    for (const [k, x, w] of [[0.52, -120, 30], [0.5, 90, 24], [0.46, 40, 34], [0.38, -70, 32], [0.36, 110, 26], [0.31, -20, 30], [0.24, 60, 34]]) { // prettier-ignore
      const [X, y] = at(1, k, -DEEP, x);
      s.fill(oval(X, y, w * k, 10 * k), '#2c3040', 2, 0, 0.5);
      s.fill(oval(X, y - 6 * k, w * 0.9 * k, 8 * k), SNOW, 3, 0, 0.8);
    } // prettier-ignore
    // low steps the water falls over
    for (const k of [0.42, 0.265]) {
      const [l, y] = W(-1, k),
        [r] = W(1, k);
      s.fill(path(`M${l} ${y}Q${MIDDLE} ${y + 5 * k} ${r} ${y}V${y + 13 * k}Q${MIDDLE} ${y + 20 * k} ${l} ${y + 13 * k}Z`), '#7f8fb4', 3, 0, 0.4); // prettier-ignore
      for (let i = 0; i < 26; i++) s.ink(path(`M${mix(l, r, R())} ${y + R(0, 6) * k}v${R(5, 12) * k}`), 1, R() < 0.6 ? 'rgba(236,243,255,.6)' : 'rgba(20,28,56,.5)'); // prettier-ignore
    }
    // posts with a chain between them along both edges, each with its cap of snow
    for (const side of [-1, 1]) {
      const posts = [...Array(12).keys()].map(i => along(0.63, end, i / 11));
      posts.forEach((k, i) => {
        const [x, y] = at(side, k, 0, BANK + 14),
          next = posts[i + 1];
        s.line(path(`M${at(side, k, 0, BANK + 4)}L${at(side, next || k, 0, BANK + 4)}`), 20 * k, SNOW, 4, 0, 0.8);
        s.fill(box(x - 6 * k, y - 62 * k, 12 * k, 64 * k), '#2a2224', 5, -side * 0.3, 0.05);
        s.fill(oval(x, y - 64 * k, 10 * k, 7 * k), SNOW, 6, 0, 0.7);
        if (next) {
          const [X, Y] = at(side, next, 44, BANK + 14);
          s.ink(path(`M${x} ${y - 44 * k}Q${(x + X) / 2} ${(y - 44 * k + Y) / 2 + 12 * k} ${X} ${Y}`), 2.6 * k, '#1c181b'); // prettier-ignore
        }
      });
    }
    // the bank under the railing hides where the water comes from
    bank(s, [[720, 626], [1200, 626]], 34, 6, R); // prettier-ignore
  });
  ragged(sheet, sheet.h, R); // so that it does not meet the open snow in a straight line
  return sheet;
}
// Light from the windows, broken up on the moving water. Two of these take turns
const glint = seed =>
  onStage(780, 380, 1140, 633, 1.4, s => {
    const R = dice(seed);
    for (let i = 0; i < 230; i++) {
      const k = along(0.49, 0.15, R()),
        x = (R() < 0.8 ? (R() < 0.5 ? -1 : 1) * R(110, 244) : R(-110, 110)) * k,
        [, y] = at(1, k, -104);
      s.fill(oval(MIDDLE + x, y + R(-4, 4) * k, R(6, 17) * k, R(1.6, 3.6) * k + 0.3), 'rgba(176,122,64,.75)', 5, 0, 0.6, `rgba(255,${R(150, 196) | 0},96,${R(0.3, 0.85)})`); // prettier-ignore
    }
  });
// A bridge from one bank to the other. `rise` is how far it arches
const bridge = (k, rise, color) => {
  const [l, y] = at(-1, k, 0, BANK + 34),
    [r] = at(1, k, 0, BANK + 34),
    top = rise * k,
    arc = up => `M${l} ${y - up * k}Q${MIDDLE} ${y - up * k - top * 2} ${r} ${y - up * k}`,
    level = u => y - 4 * top * u * (1 - u); // the deck, from one end to the other
  return onStage(l - 12, y - 118 * k - top, r + 12, y + 36 * k, 2.2, s => {
    s.line(path(arc(-8)), 30 * k, '#241a19', 0, 0, 0.05);
    s.line(path(arc(8)), 9 * k, color, 1, 0, 0.3);
    for (const up of [34, 58, 84]) s.line(path(arc(up)), 7 * k, color, 3, 0, 0.25);
    for (let i = 0; i <= 12; i++) {
      const u = i / 12,
        x = mix(l, r, u),
        big = i % 4 === 0;
      s.fill(box(x - (big ? 6 : 3) * k, level(u) - (big ? 104 : 84) * k, (big ? 12 : 6) * k, (big ? 104 : 80) * k), color, 4, 0, 0.05); // prettier-ignore
      if (big) s.fill(oval(x, level(u) - 106 * k, 10 * k, 7 * k), SNOW, 6, 0, 0.8);
    }
    s.line(path(arc(93)), 14 * k, SNOW, 5, 0, 0.8);
  });
};

/* ---------- Far away ---------- */
// Steep hills close on both sides, with cedars deep in snow
function hills() {
  const R = dice(41);
  far = new Sheet(2080, 420, { ss: 1.1 });
  const slope = (y0, dip, wide, color) => {
    const y = x => y0 + dip * Math.exp(-(((x - 1040) / wide) ** 2)) + 9 * Math.sin(x / 90 + dip) + 5 * Math.sin(x / 31);
    let d = 'M0 420';
    for (let x = 0; x <= 2080; x += 16) d += `L${x} ${y(x)}`;
    far.fill(path(d + 'V420Z'), color, -1000, 0, 0.35);
    return y;
  };
  const back = slope(60, 60, 330, '#5a6894');
  for (let i = 0; i < 150; i++) {
    const x = R(2080);
    far.fill(farSpruce(x, back(x) + R(0, 130), R(24, 44), R), i % 3 ? '#3a466e' : '#7785b0', -998, 0, 0.3);
  }
  const front = slope(120, 150, 300, '#7482ab');
  for (let i = 0; i < 260; i++) {
    const x = R(2080),
      y = front(x) + 14 + (i / 260) * 200,
      h = R(44, 74);
    far.fill(farSpruce(x, y, h, R), '#2c3758', -990 + i / 40, 0, 0.2);
    far.wash(farSpruce(x - 3, y - 8, h * 0.8, R), 'rgba(205,217,246,.42)');
  }
  // paler toward the foot, where the snow lies open
  const low = far.a.createLinearGradient(0, 290, 0, 420);
  low.addColorStop(0, 'rgba(150,164,206,0)');
  low.addColorStop(1, 'rgba(150,164,206,.75)');
  far.wash(box(0, 290, 2080, 130), low);
}

// Young firs where the open snow ends, to each side of the houses
const woods = x0 =>
  onStage(x0, 400, x0 + 380, 500, 1.2, s => {
    const R = dice(31 + x0);
    for (let i = 0; i < 34; i++) {
      const [x, y, h] = [x0 + R(12, 368), 474 + i * 0.7, R(24, 62)];
      s.fill(farSpruce(x, y, h, R), '#26304f', 1 + i, 0, 0.2);
      s.wash(farSpruce(x - 2, y - 5, h * 0.8, R), 'rgba(205,217,246,.42)');
    }
  });

/* ---------- The two inns that face us ---------- */
function gabled(house, s, R) {
  const { w, side, hh, gable, z, col } = house,
    P = (u, v) => house.pt(u, v);
  s.fill(poly(P(w, -10), P(w + side, -5), P(w + side, hh), P(w, hh)), col.side, z - 30, 0.72, 0);
  s.fill(poly(P(0, -10), P(w, -10), P(w, hh), P(w / 2, hh + gable), P(0, hh)), col.front, z, 0, 0.05);
  for (let i = 0; i < 70; i++) s.wash(oval(...P(R(8, w - 8), R(8, hh)), R(8, 30), R(3, 8)), i % 2 ? 'rgba(110,70,40,.09)' : 'rgba(60,60,110,.08)'); // prettier-ignore
  // dark boards at the foot, and dark posts and beams over the plaster
  s.fill(poly(P(0, -10), P(w, -10), P(w, 30), P(0, 30)), '#4a352b', z + 2, 0, 0.05);
  for (let u = 9; u < w; u += 13) s.ink(path(`M${P(u, 30)}L${P(u, -8)}`), 1.2, 'rgba(14,8,10,.6)');
  const n = Math.round(w / 88);
  for (let i = 0; i <= n; i++) s.fill(box(...P((w * i) / n - 5, hh + 4), 10, hh + 14), TIMBER, z + 3, 0, 0.05);
  for (let v = FLOOR; v < hh; v += FLOOR) {
    s.fill(box(...P(0, v - 20), w, 9), TIMBER, z + 3, 0, 0.1);
    // a small roof between the floors
    s.fill(poly(P(-6, v + 12), P(w + 6, v + 12), P(w + 16, v - 14), P(-16, v - 14)), '#2a201f', z + 16, 0, 0.4);
    for (let u = -10; u < w + 14; u += 15) s.fill(oval(...P(u, v - 17), 3.2), '#efe6d4', z + 17, 0, 0.1);
    lip(s, [{ line: [P(-18, v - 10), P(w + 18, v - 10)], z: z + 18, side: 0, sag: 0.2 }], 17, R);
  }
  // the gable: a fan of dark laths
  s.fill(poly(P(-6, hh - 4), P(w / 2, hh + gable + 4), P(w + 6, hh - 4)), '#d8cbb0', z + 3, 0, 0.05);
  s.fill(box(...P(-6, hh + 6), w + 12, 12), TIMBER, z + 4, 0, 0.1);
  for (let u = w * 0.14; u < w * 0.87; u += w * 0.09) s.line(path(`M${P(u, hh)}L${P(u, hh + gable * (1 - Math.abs(u - w / 2) / (w / 2)))}`), 5, TIMBER, z + 4); // prettier-ignore
  s.line(path(`M${P(w * 0.27, hh + gable * 0.46)}L${P(w * 0.73, hh + gable * 0.46)}`), 7, TIMBER, z + 5, 0, 0.1);
}
function buildHouses() {
  const col = { front: '#e2d5b8', side: '#a3967c', trim: TIMBER, frame: '#3d2a20', door: '#8a5a34', roof: '#3a2f33' },
    both = {
      z: -462,
      walls: gabled,
      glass: ['#d98a3c', '#ffb65e', '#ffd590'],
      lattice: true,
      side: 20,
      snow: 34,
      sag: 0.5,
      banked: 0.7,
      chimney() {}
    },
    k = scaleAt(both.z),
    paned = (us, ...at) => us.map(u => [u, ...at]),
    // a short green cloth over the door, a round lamp and a plain board
    front = (u, lamp) => (s, P, z) => {
      s.fill(box(...P(u - 12, 112), 72, 12, 2), '#5b3a28', z + 8, 0, 0.3);
      for (let i = 0; i < 3; i++) s.fill(path(`M${P(u - 3 + i * 18, 100).join(' ')}h16v30q-8 4 -16 0z`), '#2c4f40', z + 10, 0, 0.1); // prettier-ignore
      const [x, y] = P(u + lamp, 74);
      s.ink(path(`M${x} ${y - 24}v-14`), 2, TIMBER);
      s.fill(oval(x, y, 13, 18), '#e6c08a', z + 9, 0, 0.1, '#ffc67c');
      for (const v of [-9, 0, 9]) s.ink(path(`M${x - 12} ${y + v}q12 4 24 0`), 1, 'rgba(120,70,30,.5)');
      s.fill(box(x - 7, y - 21, 14, 5, 1), TIMBER, z + 10, 0, 0.2);
      s.fill(box(x - 7, y + 16, 14, 5, 1), TIMBER, z + 10, 0, 0.2);
    };
  const left = new House({
      ...both,
      x: at(-1, NEAR, 0)[0] - 428 * k,
      col,
      w: 428,
      hh: FLOOR * 3,
      gable: 118,
      door: 300,
      win: [
        ...paned([24, 112, 200], 44, 58, 62),
        ...paned([24, 112, 200, 288, 358], FLOOR + 40, 52, 70, 0),
        ...paned([24, 112, 200, 288, 358], FLOOR * 2 + 40, 52, 70, 0)
      ],
      adorn: front(300, 78)
    }),
    right = new House({
      ...both,
      x: at(1, NEAR, 0)[0] + 400 * k,
      flip: 1,
      col: { ...col, front: '#cdbb98', door: '#6d4630' },
      w: 400,
      hh: FLOOR * 2,
      gable: 116,
      door: 250,
      win: [
        ...paned([22, 128], 44, 62, 62),
        ...paned([24, 104, 190, 262, 336], FLOOR + 40, 46, 70, 0)
      ],
      adorn: front(250, -30)
    });
  houses = [left, right];
}

/* ---------- Things on the open place ---------- */
// One four-sided glass lantern, wide at the top, with a small crown
function lantern4(s, x, y) {
  const g = s.e.createRadialGradient(x, y - 26, 1, x, y - 26, 30);
  g.addColorStop(0, '#fff3cf');
  g.addColorStop(0.35, '#e9ae62');
  g.addColorStop(1, '#8a5c2a');
  s.fill(poly([x - 18, y - 46], [x + 18, y - 46], [x + 11, y - 6], [x - 11, y - 6]), '#dccba4', 2, 0, 0.1, g);
  s.fill(oval(x, y - 26, 3, 7), '#fff', 3, 0, 0, '#fff6da');
  for (const d of [-1, -0.34, 0.34, 1]) s.line(path(`M${x + d * 18} ${y - 46}L${x + d * 11} ${y - 6}`), Math.abs(d) < 1 ? 1.6 : 3, IRON, 5, d * 0.4, 0.1); // prettier-ignore
  s.line(path(`M${x - 19} ${y - 46}h38M${x - 12} ${y - 5}h24`), 4, IRON, 6, 0, 0.3);
  s.fill(path(`M${x - 22} ${y - 47}L${x - 9} ${y - 60}H${x + 9}L${x + 22} ${y - 47}Z`), IRON, 7, 0, 0.4);
  s.fill(path(`M${x - 8} ${y - 60}l2 -9l4 5l2 -8l2 8l4 -5l2 9z`), IRON, 7, 0, 0.3);
  s.fill(path(`M${x - 21} ${y - 50}Q${x - 14} ${y - 66} ${x} ${y - 67}T${x + 21} ${y - 50}Q${x} ${y - 57} ${x - 21} ${y - 50}Z`), SNOW, 8, 0, 0.8); // prettier-ignore
}
const lampPost = heads => {
  const s = new Sheet(150, 330, { ss: 1.9, snow: 1 });
  s.fill(path('M70 84H80L83 316H67Z'), IRON, 0, 0, 0.05);
  for (const [y, w] of [[92, 18], [170, 16], [250, 22], [312, 36]]) s.fill(box(75 - w / 2, y, w, 8, 2), '#2b3336', 3, 0, 0.5); // prettier-ignore
  s.fill(path('M64 254H86L92 318H58Z'), '#242b2e', 2, 0, 0.1);
  s.ink(path('M73 96V250'), 1.6, 'rgba(220,230,240,.22)');
  if (heads > 1) {
    s.line(path('M34 84Q34 100 52 98H98Q116 100 116 84'), 5, IRON, 3, 0, 0.3);
    s.ink(path('M52 98Q66 104 74 120M98 98Q84 104 76 120'), 3, IRON);
    s.line(path('M50 95H100'), 4, SNOW, 6, 0, 0.8);
    for (const x of [34, 116]) lantern4(s, x, 84);
  } else lantern4(s, 75, 88);
  return s;
};
function buildParts() {
  const R = dice(67);
  parts.double = lampPost(2);
  parts.single = lampPost(1);
  {
    // the railing at the edge, where the river comes out from under our feet
    const s = (parts.rail = new Sheet(520, 128, { ss: 2, snow: 1, side: 10 }));
    for (let x = 14; x <= 500; x += 80) block(s, x, 16, 13, 86, 9, '#3a2822');
    for (const y of [30, 56]) s.fill(box(8, y, 504, 10, 1), '#4a332a', 3, 0, 0.15);
    lip(s, [{ line: [[4, 28], [516, 28]], z: 8, side: 0, sag: 0.35 }], 15, R); // prettier-ignore
    for (let x = 14; x <= 500; x += 80) cap(s, x, 16, 13, 9, 9, 3, R);
    bank(s, [[-20, 124], [540, 124]], 36, 12, R); // prettier-ignore
    // somebody has been here before you
    for (const [x, k] of [[142, 1], [170, 0.8]]) {
      s.fill(oval(x, 10, 9 * k, 8 * k), SNOW, 9, 0, 0.4);
      s.fill(oval(x, 10 - 12 * k, 6 * k), SNOW, 9, 0, 0.5);
    }
  }
  {
    // a round red pillar box with a domed cap. No mark on it and no words
    const s = (parts.mail = new Sheet(92, 170, { ss: 2.4, snow: 1 })),
      round = (x, y, w, h, color, z) => {
        for (let i = 0; i < 10; i++) s.fill(box(x + (w * i) / 10, y, w / 10 + 0.7, h), color, z, ((i + 0.5) / 5 - 1) * 0.9, 0.05); // prettier-ignore
      };
    round(20, 38, 52, 110, '#b32a20', 0);
    round(15, 146, 62, 20, '#8f2019', 2);
    s.fill(path('M12 40Q12 18 46 12Q80 18 80 40Q46 50 12 40Z'), '#c23327', 5, 0, 0.6);
    s.fill(path('M14 38Q46 49 78 38V45Q46 56 14 45Z'), '#8f2019', 6, 0, 0.1);
    s.fill(box(30, 58, 32, 7, 3), '#2a1212', 6, 0, 0.1);
    s.line(path('M29 56H63'), 3, '#d24a3a', 7, 0, 0.5);
    s.fill(box(30, 78, 32, 34, 2), '#a3251c', 5, 0, 0.1);
    s.fill(box(35, 83, 22, 14, 1), '#e9dfca', 6, 0, 0.1);
    s.fill(oval(46, 105, 2.4), '#d9b45a', 7);
    s.fill(path('M10 38Q8 12 46 3Q84 12 82 38Q72 44 62 36Q46 46 32 37Q20 45 10 38Z'), SNOW, 9, 0, 0.7);
  }
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#2f2320', back: '#7a5b41', snow: 3 }, [
    [27, 38, 34, 26, -0.03, '#f4ecda', 3], [66, 36, 26, 34, 0.04, '#ead9ae', 5], [99, 38, 36, 24, -0.04, '#f4ecda', 3],
    [28, 72, 28, 32, 0.05, '#e6dac2', 4], [62, 77, 38, 24, -0.04, '#f0dfb4', 3], [106, 70, 28, 34, 0.03, '#f4ecda', 5]
  ]);
  {
    // it stands under a small tiled roof of its own
    const s = (parts.shelter = new Sheet(230, 250, { ss: 1.8, snow: 1, side: 8 }));
    for (const x of [30, 184]) block(s, x, 54, 14, 194, 10, '#2f2320');
    s.fill(box(26, 60, 178, 9), '#2f2320', 4, 0, 0.1);
    s.fill(poly([4, 60], [30, 26], [204, 26], [226, 60]), '#3b3f4a', 8, 0, 0.5);
    for (let x = 12; x < 226; x += 9) s.ink(path(`M${x} 59L${30 + ((x - 4) * 174) / 222} 28`), 1.6, 'rgba(10,12,22,.5)'); // prettier-ignore
    for (let x = 9; x < 226; x += 9) s.fill(oval(x, 60, 4), '#4a4f5c', 9, 0, 0.2);
    s.fill(poly([10, 50], [34, 20], [200, 20], [220, 50]), SNOW, 9, 0, 0.75);
    lip(s, [{ line: [[2, 58], [228, 58]], z: 11, side: 0, sag: 0.5 }], 20, R); // prettier-ignore
    s.line(path('M34 20H200'), 13, SNOW, 9, 0, 0.8);
  }
  {
    // a foot bath of dark wood, with hot water from a spout
    const s = (parts.bath = new Sheet(330, 126, { ss: 1.9, snow: 1, side: 8 }));
    block(s, 10, 62, 256, 56, 46, '#a37c5e', 0);
    s.fill(poly([24, 58], [58, 34], [298, 34], [264, 58]), '#5b7186', 2, 0, 0.9);
    for (let i = 0; i < 26; i++) s.wash(oval(R(56, 270), R(38, 55), R(6, 18), 1.4), 'rgba(190,206,220,.14)');
    for (let x = 10; x < 266; x += 32) s.ink(path(`M${x} 64V116`), 1.6, 'rgba(14,8,8,.6)');
    s.fill(box(272, 8, 12, 46), '#3a2822', -2, 0, 0.1);
    s.line(path('M286 14L238 22'), 9, '#6d5138', 1, 0, 0.4);
    s.line(path('M238 24Q232 30 232 46'), 4, '#b9d6e2', 3, -0.2, 0.3);
    lip(s, [{ line: [[266, 60], [312, 30]], z: -4, side: 0.5, sag: 0.2 }, { line: [[8, 62], [268, 62]], z: 4, side: 0, sag: 0.3 }], 9, R); // prettier-ignore
    s.line(path('M280 7h8'), 9, SNOW, 2, 0, 0.8);
  }
  {
    const s = (parts.steam = new Sheet(150, 110, { ss: 1 })),
      wisp = (x, y, r) => {
        // it is as white as the snow behind it, so it has to catch the light to show
        const soft = (c, color) => {
          const g = c.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, `rgba(${color},.6)`);
          g.addColorStop(1, `rgba(${color},0)`);
          return g;
        };
        s.fill(oval(x, y, r, r * 0.8), soft(s.a, '236,240,250'), 0, 0, 0.6, soft(s.e, '196,190,200'));
      };
    for (const [x, y, r] of [[60, 70, 36], [88, 52, 40], [66, 40, 30], [100, 74, 28]]) wisp(x, y, r); // prettier-ignore
  }
  parts.sign = mapBoard({ post: '#2f2320', wood: '#5b3a2a', snow: 20 });
  {
    const s = (parts.hung = new Sheet(60, 92, { ss: 2.4 }));
    s.ink(path('M30 0V16'), 2, IRON);
    s.fill(oval(30, 48, 21, 27), '#e6c08a', 2, 0, 0.1, '#ffc67c');
    for (let y = 26; y < 72; y += 7) s.ink(path(`M10 ${y}q20 5 40 0`), 1, 'rgba(120,70,30,.45)');
    s.fill(box(20, 16, 20, 7, 2), TIMBER, 4, 0, 0.3);
    s.fill(box(20, 72, 20, 7, 2), TIMBER, 4, 0, 0.2);
    s.line(path('M22 15H38'), 5, SNOW, 6, 0, 0.8);
  }
  parts.tree = [spruce(300, 560, 7, 0.9), spruce(260, 470, 12, 0.9)];
  Object.assign(parts, snowman());
}

/* ---------- Putting it together ---------- */
function build() {
  things = [];
  hills();
  buildHouses();
  buildParts();
  const O = standIn(things),
    // something drawn as it is seen, on a flat beyond the railing
    flat = (s, z, o) => O(s, s.x0 + s.w / 2, z, { k: 1, up: groundY(z) - s.y1, sink: 0, fog: 0.12, shadow: false, clip: 0, ...o }), // prettier-ignore
    LEFT = [
      [0.655, 0.45, { floors: 3, bays: 5, porch: 3, seed: 3 }],
      [0.45, 0.33, { floors: 4, bays: 5, porch: 1, seed: 8, plaster: '#d3c19c' }],
      [0.33, 0.25, { floors: 3, bays: 5, porch: 2, seed: 15, balcony: 0 }],
      [0.25, 0.175, { floors: 4, bays: 6, porch: 2, seed: 21 }],
      [0.175, 0.13, { floors: 3, bays: 5, porch: 2, seed: 4 }]
    ],
    RIGHT = [
      [0.655, 0.49, { floors: 3, bays: 4, porch: 2, seed: 31, balcony: 0, plaster: '#d3c19c' }],
      [0.49, 0.345, { floors: 4, bays: 6, porch: 3, seed: 37 }],
      [0.345, 0.27, { floors: 3, bays: 4, porch: 1, seed: 44 }],
      [0.27, 0.19, { floors: 4, bays: 6, porch: 3, seed: 52, plaster: '#d3c19c' }],
      [0.19, 0.13, { floors: 3, bays: 5, porch: 2, seed: 58 }]
    ];
  flat(river(), -499, { solid: 1 });
  glints = [5, 11].map(seed => flat(glint(seed), -498, { missed: 1 }));
  row = [LEFT, RIGHT].flatMap((bank, i) =>
    bank.map(([a, b, how]) => {
      const t = flat(inn(i ? 1 : -1, a, b, how), -499 + a * 10, { touch: () => putOut(t) });
      return t;
    })
  );
  for (const [k, ...how] of [[0.2, 10, '#3a2822'], [0.31, 46, RED], [0.49, 14, '#3f2b24']]) flat(bridge(k, ...how), -499 + k * 10 + 1, { solid: 1 }); // prettier-ignore
  for (const x of [-20, 1560]) flat(woods(x), -700);
  const LIGHT = [1.35, 0.86, 0.4],
    [, deck] = at(1, 0.31, 46);
  const gas = { high: 262, bright: 2, color: LIGHT, solid: 1 };
  flames = [
    new Flame({ ...gas, sheet: parts.double, x: MIDDLE, z: -490, k: 0.27, up: groundY(-490) - deck, sink: 0, range: 620, shadow: false }), // prettier-ignore
    new Flame({ ...gas, sheet: parts.double, x: 772, z: -420, k: 0.86 * scaleAt(-420), sink: 10, range: 520, cast: 1 }), // prettier-ignore
    new Flame({ ...gas, sheet: parts.double, x: 1158, z: -430, k: 0.86 * scaleAt(-430), sink: 10, range: 460, color: LIGHT.map(c => c * 0.8) }), // prettier-ignore
    // one lantern on a plain post, near us
    new Flame({ ...gas, sheet: parts.single, x: 0, z: 110, sink: 12, range: 560, cast: 1, fog: 0 }) // prettier-ignore
  ];
  const rail = O(parts.rail, MIDDLE, -452, { k: 0.84, sink: 2, solid: 1, fog: 0.1 });
  mail = O(parts.mail, 0, -80, { sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  const shelter = O(parts.shelter, 0, -60, { sink: 14, solid: 1, fog: 0 });
  board = O(parts.board, 0, -59, { sink: 0, solid: 1, fog: 0, shadow: false, shelter, touch: () => api.onnotices && api.onnotices() }); // prettier-ignore
  bath = O(parts.bath, 0, 60, { sink: 10, solid: 1, fog: 0 });
  // steam, a few soft wisps at different heights. A touch stirs it up
  bath.extra = () => {
    for (let i = 0; i < 5; i++) {
      const up = calm ? (i + 0.5) / 5 : (world.time * 0.16 + i / 5) % 1,
        x = bath.x + (((i * 0.37) % 1) * 190 - 110 + 14 * Math.sin(up * 5 + i)) * bath.k;
      draw(parts.steam, x, bath.y - (44 + up * 96) * bath.k, { k: bath.k * (0.7 + up * 0.7), z: bath.z, sz: bath.z, flip: i % 2, fog: 0, al: Math.sin(up * Math.PI) * (0.6 + 0.3 * stir) }); // prettier-ignore
    }
  };
  bath.touch = () => (puff(bath.x, 60 * bath.k, bath.z, 16, 70, 9), (stir = 1));
  sign = standMap(O, parts.sign, 1660);
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 0, len: 6, color: [1.25, 0.76, 0.34] }))];
  const trees = [[150, -440, 0], [262, -505, 1], [1716, -500, 1], [1826, -430, 0]].map(([x, z, i], n) => O(parts.tree[i], x, z, { k: scaleAt(z), flip: n % 2, sink: 16, sway: 0.001, bend: 0.02 })); // prettier-ignore
  things.push(...flames, ...houses);
  feet = [...mapFeet(sign), ...flames.slice(1).map(f => [f, 0]), [mail, 0], ...[-70, 84].map(d => [shelter, d]), ...[-120, 0, 120].map(d => [bath, d]), ...trees.map(t => [t, 0]), ...[-150, 0, 150].map(d => [rail, d])]; // prettier-ignore
}

/* ---------- Visitors ---------- */
// Long padded coats that the inns lend, and boots
const LOOKS = [
  { long: 1, coat: '#b5463c', coatD: '#8c332c', mitten: '#d8cfba', scarf: '#d8cfba', hat: '#2f3a4e', trouser: '#2b3350' }, // prettier-ignore
  { long: 1, coat: '#4d6a92', coatD: '#3a5172', mitten: '#7c2f2c', scarf: '#b9803e', hat: '#d8cfba', trouser: '#26292f' }, // prettier-ignore
  { long: 1, coat: '#94804f', coatD: '#73633c', mitten: '#2b2a30', scarf: '#7c2f2c', hat: '#3f4f43', trouser: '#2a2d3a' }
];
// A cloth bundle, on the way back from the bath
function bundle(x, y, s) {
  y -= 19;
  s.fill(path(`M${x - 12} ${y + 8}Q${x} ${y - 4} ${x + 12} ${y + 8}Q${x + 13} ${y + 22} ${x} ${y + 23}T${x - 12} ${y + 8}Z`), '#4b6a94', 7, 0, 0.3); // prettier-ignore
  s.fill(path(`M${x} ${y + 5}L${x - 9} ${y - 5}L${x - 2} ${y + 1}L${x + 8} ${y - 6}L${x + 2} ${y + 6}Z`), '#5d7da8', 8, 0, 0.4); // prettier-ignore
  for (const [a, b] of [[-5, 13], [4, 11], [0, 18]]) s.fill(oval(x + a, y + b, 1.8), '#e8edf5', 8, 0, 0.2);
}
// A guest under an umbrella with a great many ribs. A tap, and it spins the snow off
function umbrella() {
  const s = live('umbrella', 230, 232),
    look = LOOKS[0];
  let spin = 0;
  const paint = t => {
    const y = -Math.abs(Math.cos(t * 7)) * 2.4;
    s.through([1, 0, 0, 1, 46, 88], () => {
      person(s, t, look, () => {});
      s.fill(path(`M48 ${117 + y}Q66 ${124 + y} 85 ${117 + y}L86 ${127 + y}Q66 ${134 + y} 46 ${127 + y}Z`), '#dfe6f0', 3, 0, 0.2); // a robe under the coat
      for (const x of [52, 60, 68, 76]) s.ink(path(`M${x} ${120 + y}v9`), 2.2, '#3c5686');
      s.line(path(`M98 ${84 + y}L82 ${-34 + y}`), 3.4, '#6d4a30', 5, 0, 0.2);
      s.fill(oval(97, 78 + y, 5), look.mitten, 7);
    });
    const [cx, cy] = [126, 48 + y],
      rim = [...Array(15).keys()].map(i => {
        const u = i / 7 - 1;
        return [cx + u * 84, cy + 30 + 7 * (1 - u * u)];
      });
    s.fill(path(`M${rim[0]}Q${cx - 58} ${cy - 22} ${cx} ${cy - 30}Q${cx + 58} ${cy - 22} ${rim[14]}${rim.slice(0, 14).reverse().map(([x, v]) => `Q${x + 6} ${v - 4} ${x} ${v}`).join('')}Z`), '#a33a2a', 9, 0, 0.5, '#3a1008'); // prettier-ignore
    const turn = (spin * 5) % 1;
    for (let i = 0; i <= 14; i++) {
      const u = (i + turn) / 7 - 1;
      if (u > 1) continue;
      s.ink(path(`M${cx} ${cy - 29}Q${cx + u * 62} ${cy - 20 + 5 * (1 - u * u)} ${cx + u * 84} ${cy + 30 + 7 * (1 - u * u)}`), 1.4, 'rgba(50,12,10,.7)'); // prettier-ignore
    }
    s.ink(path(`M${cx - 66} ${cy + 6}Q${cx} ${cy + 18} ${cx + 66} ${cy + 6}`), 5, 'rgba(240,226,196,.7)');
    s.line(path(`M${cx} ${cy - 29}v-9`), 5, '#2b1d18', 10);
    if (spin < 0.1) s.fill(path(`M${cx - 40} ${cy - 15}Q${cx - 24} ${cy - 34} ${cx} ${cy - 35}T${cx + 42} ${cy - 14}Q${cx + 26} ${cy - 20} ${cx + 12} ${cy - 13}T${cx - 14} ${cy - 15}T${cx - 40} ${cy - 15}Z`), SNOW, 11, 0, 0.7); // prettier-ignore
  };
  const trip = crossing({ sheet: s, paint, z: -175, k: 0.84, speed: 40, hitW: 60, hitH: 200, tracks: [], steps: [[-3, 4]], tone: 0.5 }), // prettier-ignore
    [me] = trip.things();
  me.touch = me.onhit = () => {
    if (spin < 0.1) puff(me.x, 170 * me.k, me.z + 4, 26, 120, 9);
    spin = 6;
  };
  return {
    ...trip,
    step(t, dt) {
      spin = Math.max(0, spin - dt);
      return trip.step(t, dt);
    }
  };
}
// Someone from an inn pushes the snow off the path, and the snow keeps falling
function clearing() {
  const s = live('clearing', 236, 156),
    look = { ...LOOKS[1], long: 0, coat: '#4a5f80', coatD: '#38496a', hat: '#e2dccb', scarf: '#e2dccb' };
  const paint = t => {
    const push = Math.sin(t * 3.5) * 5;
    s.through([0.98, 0, -0.16, 0.98, 34, 12], () => person(s, t * 0.9, look, () => {}));
    s.line(path(`M${104 + push} 88L${172 + push} 140`), 4.5, '#8a6240', 8, 0, 0.3);
    s.line(path(`M${88 + push} 84L${112 + push} 94`), 8, '#38496a', 9, 0, 0.1);
    s.fill(path(`M${166 + push} 118L${184 + push} 122L${190 + push} 150L${166 + push} 152Z`), '#a8462f', 9, 0.4, 0.3);
    s.fill(path(`M${176 + push} 152Q${180 + push} 118 ${202 + push} 124Q${224 + push} 130 ${230 + push} 152Z`), SNOW, 10, 0.2, 0.6); // prettier-ignore
  };
  return crossing({ sheet: s, paint, z: -38, k: 0.94, speed: 34, hitW: 70, hitH: 140, tracks: [9, 3, -3, -9], every: 6, steps: [[-26, 4]], tone: 0.4 }); // prettier-ignore
}
// A raccoon dog, round with its winter coat, along the edge of the light
function tanuki() {
  const FUR = '#7a6650',
    DARK = '#2f2622',
    paint = (s, still, ph) => {
      const y = 62,
        leg = (x, p, z) => s.line(path(`M${x} ${y - 14}L${x + (still ? 0 : Math.sin(ph * 0.8 + p) * 6)} ${y - 1}`), 6, DARK, z, 0, 0.1), // prettier-ignore
        hy = y - (still ? 31 : 26);
      leg(38, 0, 0);
      leg(68, 3.1, 0);
      s.fill(path(`M34 ${y - 20}Q14 ${y - 30} 8 ${y - 14}Q12 ${y - 6} 34 ${y - 14}Z`), FUR, 0, -0.2, 0.3);
      s.fill(path(`M8 ${y - 14}Q9 ${y - 24} 18 ${y - 22}Q14 ${y - 14} 16 ${y - 9}Q10 ${y - 9} 8 ${y - 14}Z`), DARK, 1, -0.2, 0.2); // prettier-ignore
      s.fill(path(`M28 ${y - 16}Q26 ${y - 38} 52 ${y - 39}Q78 ${y - 38} 78 ${y - 20}Q74 ${y - 8} 52 ${y - 8}Q32 ${y - 7} 28 ${y - 16}Z`), FUR, 2, 0, 0.4); // prettier-ignore
      s.fill(path(`M60 ${y - 38}Q70 ${y - 30} 66 ${y - 10}Q76 ${y - 10} 78 ${y - 22}Q76 ${y - 34} 60 ${y - 38}Z`), DARK, 3, 0.2, 0.3); // prettier-ignore
      for (const x of [74, 87]) s.fill(oval(x, hy - 10, 4.4), DARK, 3, 0, 0.3);
      s.fill(oval(82, hy, 13, 11), '#b7a488', 4, 0.2, 0.3);
      s.fill(path(`M76 ${hy - 4}Q86 ${hy - 6} 93 ${hy - 1}Q88 ${hy + 6} 78 ${hy + 5}Z`), DARK, 5, 0.3, 0.2); // the mask
      s.fill(path(`M90 ${hy}L101 ${hy + 5}L89 ${hy + 9}Z`), '#b7a488', 5, 0.5, 0.2);
      s.fill(oval(100, hy + 5, 2.4), '#15100f', 6);
      s.fill(oval(86, hy - 1, 1.8), '#ffe0a0', 6, 0, 0, '#ffe0a0');
      leg(44, 3.1, 4);
      leg(72, 0, 4);
    };
  return passer({ sheet: live('tanuki', 110, 68), paint, z: -372, k: 0.74, hitW: 50, hitH: 48, speed: 40, tone: 0.6, stops: [0.42, 0.6] }); // prettier-ignore
}

/* ---------- The sticker, a tall inn behind a red bridge ---------- */
// The name in Kaisei Tokumin, and under it the name as it is written there: silver, mountain, warm, spring
const NAME =
    'M206.7 806.4q0 .8-.4 1.5-.4 .8-1.4 .8h-5.3v21.5q-3.6 1.2-7.2 2.8-3.5 1.5-7.1 3.1-3.5 1.7-7.6 2.1-4.1 .4-8.1 .4-3.4 0-7.3-.7-4-.7-7.7-2.1-3.8-1.4-6.6-3.4-7.6-5.5-11.1-14.1-3.5-8.5-3.5-17.5 0-8.2 2.6-15.4 2.5-7.2 7.4-12.6 4.8-5.4 11.6-8.5 6.8-3.1 15.4-3.1 6.7 0 13.3 2.1 .9 .3 2.8 1.1 2 .7 3.9 1.4 1.9 .6 2.5 .6 1.6 0 2.2-1.1 .6-1.1 1.2-2.3 .6-1.1 1.7-1.1 .7 0 1.2 .3 .6 .3 .6 1 0 4.8 .2 9.5 .1 4.7 .1 9.5 0 1.4-1 2.3-1 1-2.4 1-1.8 0-2.5-.8-.6-.8-1.2-2.3-2.6-8-8-12.9-5.5-4.9-14.2-4.9-4.2 0-7.6 2-3.4 1.9-6 5.1-2.5 3.2-4.3 6.9-1.8 3.8-2.7 7.3-.9 3.5-1.4 7.3-.4 3.7-.4 7.5 0 3.6 .4 7.2 .5 3.7 1.5 7.2 1.3 4.8 4.1 9.2 2.7 4.3 6.8 7.1 4.1 2.9 9.5 2.9 2 0 4.5-.6 2.6-.5 4.9-1.5 2.3-1.1 3.9-2.8 1.6-1.7 1.6-4.2v-13.7q0-.9-.5-1.7-.5-.8-1.4-.8-1.5 0-3 .1-1.5 .2-2.9 .2-.9 0-1.5-1-.5-1-.5-1.7 0-.7 .6-1.3 .6-.5 1.4-.5 1.4 0 2.9 .1 1.5 0 3 0 3.5 0 7 0 3.5-.1 7-.2 1.9-.1 3.8-.2 1.8-.2 3.7-.2 .8 0 1.2 .7 .3 .7 .3 1.4zM245.5 836.8q0 1.6-1.7 1.6-3 0-6.1-.2-3.1-.3-6.2-.3-3.2 0-6.3 .3-3.2 .2-6.3 .2-.7 0-1.1-.6-.3-.5-.3-1 0-1.7 1.6-1.7 1 0 2 .1 .9 .1 1.8 .1 1.3 0 1.6-.8 .4-.9 .4-1.9v-41.3q0-1-.2-2.3-.2-1.3-1.7-1.3-1.3 0-2.8 .2-1.4 .2-2.9 .2-.6 0-1.2-.3-.5-.3-.5-1.1 0-1.3 1.3-1.7 1.1-.2 2.4-.4 1.3-.2 2.5-.3 3.6-.5 7.1-1.3 3.5-.7 7-1.6 .3 0 .7 0 .3-.1 .5-.1 1.5 0 1.5 1.3 0 12.4-.1 25-.1 12.5-.1 25 0 1.9 .9 2.3 .8 .5 2.1 .4 1.3-.1 2.6-.1 1.5 0 1.5 1.6zM239 765.3q0 3.2-2.4 5.6-2.3 2.4-5.7 2.4-3.2 0-5.6-2.4-2.4-2.4-2.4-5.6 0-3.3 2.4-5.7 2.4-2.3 5.6-2.3 3.4 0 5.7 2.3 2.4 2.4 2.4 5.7zM316 836.5q0 1.7-1.7 1.7-3 0-6.1-.1-3.1-.2-6.1-.2-2.9 0-5.9 .2-3 .1-6 .1-.8 0-1.1-.6-.3-.5-.3-1.2 0-1.5 1.7-1.5 .9 0 1.9 0 .9 .1 1.8 .1 1.6 0 1.6-1.4 0-8.7 0-17.4 .1-8.8 .1-17.5 0-2.8-.5-5.8-.4-3.1-2.1-5.1-1.6-2.1-5.2-2.1-2.3 0-4.7 1.7-2.5 1.6-4.4 3.9-1.9 2.3-2.8 4.3v36.8q0 .9 .3 1.8 .3 .8 1.4 .8 .8 0 1.7-.1 .9 0 1.7 0 .5 0 1.1 .4 .5 .4 .5 .9 0 2-1.7 2-2.9 0-5.7-.3-2.9-.2-5.9-.2-3.1 0-6.3 .2-3.2 .3-6.4 .3-.7 0-1.1-.6-.3-.5-.3-1.2 0-1.5 1.7-1.5 .9 0 1.9 0 .9 .1 1.9 .1 1.5 0 1.7-.6 .2-.7 .2-2v-15.1q0-6.3 0-12.7 0-6.3 0-12.7 0-1.1-.3-2.5-.3-1.4-1.9-1.4-1 0-2 .1-1 .1-2 .1-.6 0-1.4-.3-.8-.2-.8-1.1 0-.6 .4-.9 .4-.3 .9-.4 1.1-.3 2.2-.4 1.2-.1 2.2-.3 2.7-.6 5.4-1.2 2.6-.7 5.2-1.4 .4-.3 .9-.4 .4-.2 .8-.2 .8 0 1.5 1.6 .7 1.6 1.1 3.3 .5 1.8 .6 2.5 3-2.7 7.3-4.8 4.3-2.2 8.4-2.2 7 0 10.9 1.8 3.9 1.8 5.5 5.9 1.7 4.1 1.7 11 0 8.1-.1 16.2-.1 8.1-.1 16.2 0 1.1 .7 1.5 .7 .5 1.7 .5 .7 0 1.4-.1 .7-.1 1.4-.1 1.5 0 1.5 1.6zM372 820.2q0 2.1-.5 4.3-.5 2.2-.7 4.2-.1 1.7-.3 4-.2 2.3-.5 3.8-.1 1.3-1.4 1.3-6.4 0-12.9-.1-6.5-.1-13-.1-4.4 0-9 .1-4.6 .2-9.2 .2-.7 0-1.2-.5-.5-.5-.5-1.3 0-.3 .8-1.5 .8-1.2 2-2.6 1.1-1.5 2.1-2.7 1-1.3 1.3-1.8 2-3 4.1-5.9 2.1-2.9 4.1-6 4.1-6.2 8.1-12.6 4-6.5 7.5-13 .4-.7 .8-1.3 .3-.7 .3-1.5 0-1.4-1.7-1.6-1-.2-2.3-.2-1.2 0-2.4 0-2.1 0-4.3 .1-2.3 .1-4.4 .4-2.9 .4-4.5 1.8-1.5 1.4-2.8 3.9-.6 1.4-1.1 2.8-.5 1.4-1 2.8-.2 .8-.5 1.4-.4 .6-1.2 .6-1.6 0-1.6-1.9v-.3q.1-2.4 .3-4.7 .1-2.3 .2-4.6 .1-1.2 .2-2.3 0-1.2 .1-2.2 .1-1 1.2-1 .7 0 1.4 .2 .8 .3 1.5 .3 3.7 0 7.6 0 3.9 .1 7.6 .1 4.2 0 8.5-.1 4.3 0 8.5-.1 1.8-.1 3.6-.2 1.8-.1 3.6-.1 1 0 1 1.3 0 .7-.4 1.3-1.5 2.5-3.3 4.9-1.8 2.5-3.5 5-3.2 4.5-6.4 9.1-3.2 4.6-6.1 9.2-.7 1.2-2.5 3.8-1.8 2.7-3.8 5.8-2 3.1-3.5 5.7-1.5 2.5-1.5 3.5 0 1.9 .8 2.4 .7 .4 2.5 .4h3.7q3.8 .1 8.1-.5 4.4-.7 7.3-3.4 2.1-2.1 3.6-4.8 1.6-2.7 2.4-5.3 .2-.5 .5-1.1 .3-.5 .9-.5 .5 0 1.1 .2 .7 .2 .7 .9zM411 827q-.3-4.9-.4-9.9-.1-4.9 0-9.9-4.3 .7-8.3 2.7-4 1.9-6.6 5.1-2.6 3.2-2.6 8.2 0 2.1 .6 4.5 .6 2.4 2.1 4 1.5 1.6 4.1 1.6 1.9 0 3.9-1.1 2.1-1.1 4-2.5 2-1.5 3.2-2.7zM432.4 833.1q0 .4-.3 .9-.4 .6-.7 .9-3.2 3.7-8.3 3.7-4.5 0-7.2-2-2.7-1.9-4.2-6.1-3.3 3.5-7.1 5.6-3.8 2.1-8.9 2.1-3.6 0-7.3-1.6-3.7-1.6-6.1-4.6-2.5-3-2.5-7 0-4 2-7 2.1-3.1 5.2-5.3 3.1-2.3 6.3-3.7 4.2-1.8 8.6-2.8 4.3-1 8.7-2v-.4q0-1.9-.1-5.1 0-3.1-.6-6.3-.7-3.2-2.1-5.4-1.5-2.2-4.3-2.2-3.2 0-5.8 1.8-2.5 1.9-3.5 5-.2 1-.4 1.8-.1 .9-.3 1.9-.2 1.6-1.9 2.2-1.7 .6-3.2 .6-1.7 0-3.4-.8-1.7-.8-1.7-3 0-.8 .3-1.5 .3-.7 .6-1.4 1.6-3.9 5-5.8 3.3-1.9 7.3-2.5 4-.6 7.6-.6 8.6 0 14.1 4.5 5.5 4.6 5.5 13.6v15.7q-.1 2.9-.1 5.9 .1 3.1 .3 6.1 .2 1.8 .8 3.4 .7 1.6 2.8 1.6 1.5 0 2.5-.6 1-.6 1.8-.6 .4 0 .5 .4 .1 .4 .1 .6zM500.2 836.5q0 1.7-1.7 1.7-3 0-6.1-.1-3-.2-6-.2-3 0-6 .2-3 .1-6 .1-.7 0-1-.6-.4-.5-.4-1.2 0-1.5 1.7-1.5 .9 0 1.9 0 .9 .1 1.8 .1 1.6 0 1.6-1.4 0-8.7 .1-17.4 0-8.8 0-17.5 0-2.8-.5-5.8-.4-3.1-2-5.1-1.6-2.1-5.3-2.1-2.3 0-4.7 1.7-2.5 1.6-4.4 3.9-1.9 2.3-2.7 4.3v36.8q0 .9 .2 1.8 .3 .8 1.4 .8 .9 0 1.7-.1 .9 0 1.8 0 .5 0 1 .4 .5 .4 .5 .9 0 2-1.7 2-2.9 0-5.7-.3-2.9-.2-5.9-.2-3.1 0-6.3 .2-3.2 .3-6.4 .3-.7 0-1-.6-.3-.5-.3-1.2 0-1.5 1.6-1.5 1 0 1.9 0 .9 .1 2 .1 1.4 0 1.6-.6 .2-.7 .2-2v-15.1q0-6.3 0-12.7 0-6.3 0-12.7 0-1.1-.3-2.5-.3-1.4-1.8-1.4-1.1 0-2.1 .1-1 .1-2 .1-.6 0-1.4-.3-.8-.2-.8-1.1 0-.6 .4-.9 .5-.3 1-.4 1-.3 2.2-.4 1.1-.1 2.1-.3 2.7-.6 5.4-1.2 2.6-.7 5.2-1.4 .5-.3 .9-.4 .4-.2 .8-.2 .8 0 1.5 1.6 .7 1.6 1.2 3.3 .4 1.8 .5 2.5 3.1-2.7 7.3-4.8 4.3-2.2 8.4-2.2 7 0 10.9 1.8 3.9 1.8 5.6 5.9 1.6 4.1 1.6 11 0 8.1-.1 16.2-.1 8.1-.1 16.2 0 1.1 .7 1.5 .7 .5 1.7 .5 .7 0 1.4-.1 .7-.1 1.4-.1 1.5 0 1.5 1.6zM600.7 800.2q0-3.9-.6-8.7-.6-4.9-2.1-9.7-1.4-4.7-3.9-8.7-2.5-4.1-6.2-6.5-3.7-2.4-8.8-2.4-5.1 0-8.8 2.4-3.8 2.4-6.3 6.5-2.6 4-4.1 8.7-1.6 4.8-2.3 9.7-.6 4.8-.6 8.7 0 4 .7 8.7 .7 4.8 2.3 9.5 1.5 4.7 4.1 8.6 2.5 3.9 6.3 6.3 3.7 2.3 8.7 2.3 5.2 0 8.9-2.3 3.7-2.4 6.1-6.2 2.5-3.9 3.9-8.5 1.5-4.7 2.1-9.5 .6-4.8 .6-8.9zM615.8 800q0 11.8-4.1 20.5-4.2 8.8-12.4 13.5-8.1 4.8-20.2 4.8-11.8 0-20.1-4.8-8.2-4.8-12.4-13.5-4.3-8.7-4.3-20.3 0-8.1 2.5-15.2 2.6-7.1 7.4-12.5 4.9-5.4 11.7-8.4 6.8-3.1 15.2-3.1 11.9 0 20.1 5 8.2 4.9 12.4 13.7 4.2 8.8 4.2 20.3zM689.2 836.5q0 1.7-1.7 1.7-3 0-6.1-.1-3-.2-6-.2-3 0-6 .2-3 .1-6 .1-.7 0-1-.6-.4-.5-.4-1.2 0-1.5 1.7-1.5 .9 0 1.9 0 .9 .1 1.9 .1 1.5 0 1.5-1.4 0-8.7 .1-17.4 0-8.8 0-17.5 0-2.8-.4-5.8-.5-3.1-2.1-5.1-1.6-2.1-5.3-2.1-2.3 0-4.7 1.7-2.5 1.6-4.4 3.9-1.9 2.3-2.7 4.3v36.8q0 .9 .2 1.8 .3 .8 1.4 .8 .9 0 1.7-.1 .9 0 1.8 0 .5 0 1 .4 .5 .4 .5 .9 0 2-1.6 2-3 0-5.8-.3-2.9-.2-5.9-.2-3.1 0-6.3 .2-3.2 .3-6.4 .3-.7 0-1-.6-.3-.5-.3-1.2 0-1.5 1.6-1.5 1 0 1.9 0 .9 .1 2 .1 1.4 0 1.6-.6 .3-.7 .3-2v-15.1q0-6.3 0-12.7 0-6.3 0-12.7 0-1.1-.4-2.5-.3-1.4-1.8-1.4-1.1 0-2.1 .1-.9 .1-2 .1-.6 0-1.4-.3-.8-.2-.8-1.1 0-.6 .4-.9 .5-.3 1-.4 1-.3 2.2-.4 1.1-.1 2.1-.3 2.8-.6 5.4-1.2 2.7-.7 5.3-1.4 .4-.3 .8-.4 .4-.2 .8-.2 .9 0 1.5 1.6 .7 1.6 1.2 3.3 .4 1.8 .5 2.5 3.1-2.7 7.3-4.8 4.3-2.2 8.4-2.2 7 0 10.9 1.8 3.9 1.8 5.6 5.9 1.6 4.1 1.6 11 0 8.1-.1 16.2-.1 8.1-.1 16.2 0 1.1 .7 1.5 .7 .5 1.7 .5 .8 0 1.4-.1 .7-.1 1.4-.1 1.5 0 1.5 1.6zM739.5 822.7q0 4.9-2.1 8-2.1 3-5.5 4.7-3.5 1.7-7.5 2.3-4 .6-7.9 .6-2.6 0-5.1-.5-2.5-.5-5-1.2-1-.2-2.2-.4-1.1-.3-2.3-.3-.4-1.4-1.2-4.3-.7-2.9-1.4-5.6-.7-2.8-.7-3.9 0-1.2 .7-1.5 .8-.3 1.6-.3 1.2 0 1.9 1 1.5 2.1 2.5 4.5 .9 2.4 2.9 4.5 1.4 1.6 4.2 3.2 2.7 1.6 4.9 1.6 4.7 0 7-2.2 2.4-2.2 2.4-7 0-3.2-2-5.4-2-2.2-5-3.9-3.1-1.8-6.5-3.5-3.5-1.7-6.5-3.8-3.1-2.1-5.1-5-2-3-2-7.3 0-5.3 3-8.6 2.9-3.3 7.4-4.9 4.5-1.6 9.1-1.6 2.1 0 4 .4 2 .3 4 1.1 .9 .3 2.5 .8 1.7 .4 2.6 .4 1.3 0 2.6-.3 .2 2.9 .7 5.9 .4 2.9 .5 5.8v.3q.1 1-.5 1.7-.7 .7-1.6 .7-1.1 0-1.6-.4-.4-.4-.8-1.3-1.4-3-2.7-5.7-1.3-2.8-3.4-4.6-2.2-1.7-6.1-1.7-4.2 0-6.1 3.2-2 3.2-2 6.8 0 3 2.2 5 2.2 2.1 4.4 3.4 2.8 1.4 6.5 3.2 3.7 1.8 7.2 4 3.4 2.3 5.7 5.3 2.3 3 2.3 6.8zM785.3 801.5q0-2.1-.2-5-.2-2.9-1-5.7-.8-2.7-2.5-4.6-1.6-1.9-4.5-1.9-2.8 0-5 1.9-2.1 1.8-3.6 4.5-1.4 2.8-2.3 5.8-.8 2.9-1.2 5.2 1.8 0 3.5 .1 1.7 0 3.4 0 6.7 0 13.4-.3zM800.3 824.5q0 .3-.2 .9-.2 .5-.4 .8-.7 1.7-2.7 3.8-1.9 2.2-3.5 3.3-7 5.3-16.1 5.3-8.2 0-14.3-3.5-6-3.4-9.2-9.7-3.3-6.2-3.3-14.3 0-8.1 3.2-14.8 3.2-6.6 9.2-10.5 6-3.9 14.4-3.9 9.6 0 15.5 5.3 5.8 5.4 5.8 15.2 0 2.7-2.5 2.7-4.6 0-9.2-.1-4.5-.1-9.1-.1-3.3 0-6.7 0-3.3 0-6.6 .1-.3 3.2-.3 6.4 0 2.9 .8 6.8 .7 4 2.3 7.7 1.7 3.8 4.3 6.2 2.6 2.5 6.3 2.5 4.7 0 7.9-1.4 3.1-1.3 5.6-3.8 2.5-2.5 5.1-6 .3-.4 .7-.6 .4-.3 .9-.3 .7 0 1.4 .6 .7 .5 .7 1.4zM870 836.5q0 1.7-1.7 1.7-3 0-6.1-.1-3-.2-6-.2-3 0-6 .2-3 .1-6 .1-.7 0-1-.6-.4-.5-.4-1.2 0-1.5 1.7-1.5 .9 0 1.9 0 .9 .1 1.8 .1 1.6 0 1.6-1.4 0-8.7 .1-17.4 0-8.8 0-17.5 0-2.8-.5-5.8-.4-3.1-2-5.1-1.6-2.1-5.3-2.1-2.3 0-4.7 1.7-2.5 1.6-4.4 3.9-1.9 2.3-2.7 4.3v36.8q0 .9 .2 1.8 .3 .8 1.4 .8 .9 0 1.7-.1 .9 0 1.8 0 .5 0 1 .4 .5 .4 .5 .9 0 2-1.7 2-2.9 0-5.7-.3-2.9-.2-5.9-.2-3.1 0-6.3 .2-3.2 .3-6.4 .3-.7 0-1-.6-.3-.5-.3-1.2 0-1.5 1.6-1.5 1 0 1.9 0 .9 .1 2 .1 1.4 0 1.6-.6 .2-.7 .2-2v-15.1q0-6.3 0-12.7 0-6.3 0-12.7 0-1.1-.3-2.5-.3-1.4-1.8-1.4-1.1 0-2.1 .1-1 .1-2 .1-.6 0-1.4-.3-.8-.2-.8-1.1 0-.6 .4-.9 .5-.3 1-.4 1-.3 2.2-.4 1.1-.1 2.1-.3 2.7-.6 5.4-1.2 2.6-.7 5.2-1.4 .5-.3 .9-.4 .4-.2 .8-.2 .8 0 1.5 1.6 .7 1.6 1.2 3.3 .4 1.8 .5 2.5 3.1-2.7 7.3-4.8 4.3-2.2 8.4-2.2 7 0 10.9 1.8 3.9 1.8 5.6 5.9 1.6 4.1 1.6 11 0 8.1-.1 16.2-.1 8.1-.1 16.2 0 1.1 .7 1.5 .7 .5 1.7 .5 .7 0 1.4-.1 .7-.1 1.4-.1 1.5 0 1.5 1.6z', // prettier-ignore
  WRITTEN =
    'M394.9 872.7h-10.4v7.2h4.1q0-.9 .8-1.5 .8-.6 1.7-.6 .9 0 1.6 .7 .7 .7 .7 1.6 0 .9-.6 1.6-.7 .7-1.6 .7h-6.7v7l6 0q1.9 0 3.2-1.2 1.2-1.1 1.2-3zM363.2 904.7q0 .4-.2 .7-.2 .4-.7 .4-.6 0-1.2-.6-1.5-1.7-3-3.3-1.5-1.6-2.7-3 .3-.2 1.2-.5 .8-.4 1.9-.8 1-.5 1.9-.7 .8-.3 1-.3 .4 0 .6 .2 .1 .2 .2 .5 .1 .4 .3 1.4 .2 1 .3 2.2 .2 1.2 .3 2.2 .1 1.1 .1 1.6zM377.4 899.2q0 .3-.4 .8-.5 .6-1.4 1.6-.9 1-1.9 1.8-.6 .5-1.1 .9-.5 .4-1 .6-.6 .3-.8 .2-.3-.2-.1-.8 .2-.3 .5-1.6 .3-1.2 .7-2.8 .3-1.6 .6-3 .3 .1 1 .4 .7 .3 1.6 .7 .8 .3 1.4 .7 .9 .4 .9 .5zM377.9 880.4q0 .2-.2 .4-.2 .3-.5 .3-.9 0-2-.8-1-.8-2.1-1.8-1-1.1-1.9-2.2-.8-1.1-1.2-1.8-.4 .2-1.2 .8-.8 .7-1.3 1.1-.5 .8-1.5 2.2-1.1 1.5-2.3 3.1-1.3 1.6-2.5 2.8h10.5q.1-1 .8-1.6 .7-.7 1.7-.7 .8 0 1.6 .7 .8 .6 .8 1.5 0 1.5-.7 1.9-.8 .3-1.6 .4-.5 0-1.5 0-.9 0-1.7 0-.8 0-.9 0v5.4h2.1q0-1.1 .8-1.8 .9-.7 1.8-.7 1 0 1.7 .8 .8 .8 .8 1.8 0 1-.8 1.6-.8 .5-1.8 .5h-4.6v12.9q1.3-.2 2.2-.4 1-.3 2.3-.5 .5-.1 .9-.2 .4-.1 .6-.1 .5 0 .5 .4 0 .1-.2 .3-1.6 1.7-4 3-2.4 1.3-5.1 2.3-2.7 1-5.4 1.7-2.7 .7-4.9 1.2l-2.7-5.3q2.5-.4 5-.7 2.5-.4 5-.8v-13.8h-8.2v-2.2h8.2v-5.4h-4.4v-1.1q-.6 .4-1.8 1.3-1.2 .9-2.4 1.6-1.3 .8-2 .8-.4 0-.4-.4 0-.4 .2-.7 .3-.3 .5-.6 2.3-2.6 4.2-6.1 1.9-3.6 3.4-7.3 1.5-3.8 2.4-7.1l6.7 2.4q-.4 .9-.9 1.8-.6 1-1 1.9 .5-.3 1.5-.9 1.1-.7 2.1-1.2 1.1-.6 1.5-.6 .4 0 .7 .3 .2 .3 .3 .7 .1 .7 .7 2.4 .5 1.6 1.1 3.4 .4 1.2 .8 2.1 .3 .8 .3 1zM406.6 913.3q0 1-.8 1.8-.9 .7-1.9 .7-1.8 0-3.8-1-2-1.1-3.7-2.6-1.8-1.6-2.9-3.1-.5 .9-1.8 2-1.2 1-2 1.6-2.8 1.8-5.6 2.6-2.9 .9-5.7 .9v-45.9h22.9v13.4q0 2.9-1.1 4.5-1.1 1.7-2.9 2.5-1.9 .8-4.1 1-2.2 .2-4.5 .2-2.2-.1-4.2-.1v18.7q1.1-.2 2.6-.6 1.5-.4 2.9-1 1.4-.6 2.5-1.1-4.1-5.1-6.5-11.1 3.6-1.2 7-2.8 3.4-1.5 6.5-3.3 .4 .3 1.4 1.4 1 1.2 1.7 2 .8 .8 .8 1.3 0 .3-.4 .6-.3 .2-2.5 .5-1.2 .2-2.7 .4-1.5 .2-2.8 .3-1.2 .2-1.6 .2 .6 2.3 1.8 5.1 1.2 2.8 2.8 5.4 1.5 2.5 3.4 4 .4-.6 1.1-.9 .7-.4 1.4-.4 1.1 0 1.9 .9 .8 .8 .8 1.9zM481 902.8q0 6.1-3 8.6-2.9 2.4-8.8 2.4h-29.6v-33.9h6.8v31h10v-41.6h6.8v41.6h5.2q2.2 0 3.4-1.2 1.2-1.2 1.6-2.9 .5-1.8 .5-3.6v-23.3h7.1zM538.3 911.5v-16.2h-2.5v16.2zM546.2 911.5v-16.2h-2.6v16.2zM554.4 895.3h-2.8v16.2h2q.6-.7 .7-1.9 .1-1.2 .1-2.1zM551.6 883.2q0-2.7 0-5.4 0-2.8 0-5.5h-13.2v6.4h5.7q0-.1 0-.2-.1-.1-.1-.2 0-1.1 .9-1.9 .8-.8 2-.8 1 0 1.9 .8 .8 .8 .8 1.9 0 1-.8 1.9-.8 .9-1.9 .9h-8.5v5.7h10.7q1.4 0 1.9-1.2 .6-1.2 .6-2.4zM526.6 895.5q0 .6-.2 1.6-.2 1-.5 2-.3 1.1-.5 1.6-.5 1.7-1.1 3.8-.7 2.1-1.5 4.1-.8 1.9-1.7 3.5-.2 .4-.7 .9-.4 .6-.9 .6-.5 0-1.3-.6-.8-.6-1.8-1.5-1-.9-1.8-1.6-.8-.8-1.1-1.1 2.7-2.5 5.2-5.3 2.5-2.8 4.7-5.8 .5-.6 .9-1.4 .4-.7 .9-1.3 .3-.4 .7-.4 .4 0 .6 .3 .1 .3 .1 .6zM526.8 889.5q0 .9-.9 .9-.3 0-.4-.1-2.8-.8-5.6-1.4-2.7-.6-5.5-1.2l3.2-5q.3-.4 .7-.8 .4-.4 1-.4 .5 0 1.1 .6 .6 .5 1 .8 .3 .4 1.2 1.3 .9 .9 1.9 1.9 1 1.1 1.6 2 .7 .9 .7 1.4zM566.9 911.3q0 .9-.7 1.8-.8 .8-1.8 .8h-39.8v-2.4h5.2v-18.6h30.9q0 3.3 .1 6.7 0 3.4 0 6.8 0 1.2-.3 2.6-.4 1.4-1.1 2.5h2.1q-.1-.1-.1-.3 0-1 .8-1.9 .9-.8 1.9-.8 1.1 0 2 .9 .8 .8 .8 1.9zM528.2 877.5q0 .8-.8 .8-.3 0-1.7-.4-1.4-.5-3.1-1.1-1.7-.5-3.3-1.1-1.5-.5-2.1-.6 .3-.7 1-1.8 .7-1.2 1.4-2.3 .6-1.1 1.1-1.6 .2-.2 .4-.3 .2-.2 .5-.2 .7 0 1.8 1.1 1.2 1 2.2 2.5 1.1 1.5 1.8 2.9 .8 1.4 .8 2.1zM558 881.8q0 2.9-1 4.5-1.1 1.6-3 2.2-1.9 .7-4.6 .7h-17v-19.4h25.6zM630.5 876.2h-21.1v5.3h13.7q.1-.9 .9-1.6 .9-.7 1.9-.7 .9 0 1.8 .7 .8 .8 .8 1.8 0 1-.8 1.7-.7 .6-1.8 .6h-16.5v5h16.4q2.4 0 3.6-1.3 1.1-1.3 1.1-3.6zM615.8 896.4q0 .4-.2 1-.2 .6-.4 1-1.5 4-4.4 7-2.8 3-6.3 5.3-1.3 .9-2.7 1.5-1.5 .6-2.9 1.2-1.1 .3-2.5 .7-1.4 .4-2.5 .4-.1 0-.4-.1-.2 0-.2-.2 0-.4 .3-.6 .9-.5 1.8-.9 .8-.5 1.6-1 2.2-1.4 4.3-3.7 2.2-2.2 4-4.8 1.8-2.6 2.7-4.9h-11.5v-2.5h18.4q.3 0 .6 .1 .3 .1 .3 .5zM637.3 884q0 2.5-.9 3.9-1 1.5-2.5 2.2-1.5 .7-3.4 1-1.9 .2-3.8 .2-1.9 0-3.7 0v18q0 2.3-.3 4-.4 1.8-1.6 2.9-1.3 1-4 1-1.5 0-3.2-.9-1.6-.8-3.1-2.1-1.5-1.2-2.5-2.2-.1-.1-.2-.2-.1-.1-.1-.3 0-.3 .4-.3 .2 0 .5 .1 1.4 .5 2.8 .9 1.4 .3 2.8 .3 1.3 0 1.7-1 .3-1 .3-2v-18.2h-13.3v-17.6h9.4q.8-1.9 1.4-3.8 .5-2 1.1-3.9 1.2 .1 2.5 .3 1.2 .3 2.5 .5 .7 .1 1.5 .2 .9 .1 1.6 .3 .3 .1 .5 .2 .2 .1 .2 .4 0 .3-.8 1.1-.8 .9-2 1.8-1.2 1-2.2 1.8-1.1 .8-1.4 1.1h19.8zM646.8 912.5q0 1.2-.9 1.9-1 .7-2 .7-.9 0-2.1-.3-1.2-.3-2-.6-5.8-2.4-9.7-6.7-4-4.4-6.8-9.9 3.7-1.4 7.2-3.3 3.4-1.9 6.8-3.9 .2 .2 .9 .9 .7 .7 1.5 1.5 .8 .8 1.3 1.5 .6 .6 .6 .9 0 .3-.2 .5-.3 .2-.6 .3-1.3 .5-3.1 .9-1.8 .4-3.7 .7-1.9 .3-3.4 .6 .6 1.5 1.8 3.5 1.3 2 2.8 4 1.5 2 3.2 3.7 1.6 1.6 3 2.5 .3-.9 1.1-1.4 .8-.5 1.6-.5 1.3 0 2 .6 .7 .7 .7 1.9z'; // prettier-ignore
const sticker = () => {
  const C = '#f3e8cd',
    N = '#1b2440',
    T = '#3a2620',
    D = '#cdb994',
    S = '#fbfcfd',
    W = '#ffd27c',
    RAIL = '#c23c2a',
    ribbon = 'M50 744H950L920 844L950 944H50L80 844Z',
    gable = 'M214 262L470 84L726 262Z',
    walls = 'M250 250H690V740H250Z',
    lit = (x, y, w, h) => `<path d="M${x} ${y}h${w}v${h}h-${w}Z" fill="${W}"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 3}h${w}M${x} ${y + (h * 2) / 3}h${w}" stroke="#8a5a2c" stroke-width="4"/><path d="M${x} ${y}h${w}v${h}h-${w}Z" fill="none" stroke="${T}" stroke-width="7"/>`, // prettier-ignore
    floors = [286, 430, 574],
    eave = y => {
      let dots = '';
      for (let x = 226; x <= 716; x += 27) dots += `<circle cx="${x}" cy="${y + 4}" r="6.500" fill="${C}"/>`;
      return `<path d="M206 ${y + 14}L234 ${y - 16}H706L734 ${y + 14}Z" fill="${T}"/>${dots}<path d="M200 ${y - 6}Q214 ${y - 42} 262 ${y - 38}Q340 ${y - 50} 420 ${y - 40}T580 ${y - 42}T690 ${y - 38}Q730 ${y - 38} 740 ${y - 6}Q716 ${y + 8} 690 ${y - 6}Q640 ${y + 8} 590 ${y - 5}Q520 ${y + 9} 450 ${y - 5}Q380 ${y + 9} 320 ${y - 5}Q250 ${y + 9} 200 ${y - 6}Z" fill="${S}"/>`; // prettier-ignore
    },
    head = x => `<path d="M${x - 30} 372H${x + 30}L${x + 19} 446H${x - 19}Z" fill="${W}" stroke="${N}" stroke-width="8" stroke-linejoin="round"/><path d="M${x} 374V444" stroke="${N}" stroke-width="5"/><path d="M${x - 38} 372Q${x - 26} 336 ${x} 334T${x + 38} 372Z" fill="${S}"/>`, // prettier-ignore
    arch = up => `M70 ${734 - up}Q500 ${612 - up} 930 ${734 - up}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<path d="${gable}${walls}${ribbon}M196 240H744V600H196ZM784 352V430M900 352V430M842 470V720M784 470H900M70 640Q500 520 930 640V760H70ZM150 410L232 736H68Z" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"/>
<path d="M150 410L200 524H176L216 624H190L232 736H68L110 624H84L124 524H100Z" fill="#2d5650"/><path d="M150 410L178 474Q164 466 150 476Q138 466 122 474ZM128 526H172L194 580Q176 568 162 582Q148 568 134 580Q120 568 106 580ZM114 626H186L208 684Q186 670 170 686Q150 670 132 686Q114 670 92 684Z" fill="${S}"/>
<path d="${walls}" fill="${C}"/><path d="M600 250H690V740H600Z" fill="${D}"/>
<path d="${gable}" fill="${D}"/><path d="M470 100V250M400 150V250M540 150V250M330 200V250M610 200V250M300 214H640" stroke="${T}" stroke-width="12"/>
<path d="M250 250V740M396 250V740M544 250V740M690 250V740" stroke="${T}" stroke-width="16"/>
${floors.map(y => [266, 412, 560].map(x => lit(x, y + 26, 114, 78)).join('')).join('')}
${eave(430)}${eave(574)}
<path d="M182 274Q190 236 230 218L446 62Q470 46 494 62L710 218Q752 238 758 274Q734 290 708 268L470 112L232 268Q206 290 182 274Z" fill="${S}"/>
<path d="M842 720V470M784 470Q786 500 820 498H864Q898 500 900 470" fill="none" stroke="${N}" stroke-width="13" stroke-linecap="round"/>${head(784)}${head(900)}
<path d="M70 760V734Q500 612 930 734V760Z" fill="${N}"/><path d="${arch(-6)}" fill="none" stroke="${RAIL}" stroke-width="22"/>
<path d="${arch(46)}" fill="none" stroke="${RAIL}" stroke-width="13"/><path d="M96 726V648M200 702V622M320 684V602M440 674V592M560 674V592M680 684V602M800 702V622M904 726V648" stroke="${RAIL}" stroke-width="16"/>
<path d="${arch(84)}" fill="none" stroke="${RAIL}" stroke-width="16"/><path d="${arch(98)}" fill="none" stroke="${S}" stroke-width="20" stroke-linecap="round"/>
<path d="${ribbon}" fill="${N}"/><path d="M78 760H922L902 844L922 928H78L98 844Z" fill="none" stroke="#d9a441" stroke-width="5"/>
<path d="${NAME}" fill="${C}"/><path d="${WRITTEN}" fill="#d9a441"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'ginzan',
  name: 'Ginzan Onsen, Japan',
  picture: 'A narrow river at night between tall wooden inns, all lit and deep in snow, with small bridges and lamps.',
  about: {
    text: 'Ginzan Onsen is a village of hot springs in the mountains of Yamagata. The street and its river are real, though we have opened up a bend in it. To see more of it, start here:', // prettier-ignore
    links: [['Photos of Ginzan Onsen', 'https://commons.wikimedia.org/wiki/Category:Ginzan_Onsen']]
  },
  sticker,
  stickerSays:
    'A sticker in the shape of a tall wooden inn deep in snow, with a double lamp and a red bridge in front. It says Ginzan Onsen, in English and in Japanese.', // prettier-ignore
  notices,
  board: { frame: '#2f2320', wood: '#6b4c38', pin: '#a83a28' },
  focus: MIDDLE,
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
      put = (t, x, z, k = 1) => Object.assign(t, { x: v.x + v.w * x, z, k: k * scaleAt(z) });
    put(mail, n ? 0.13 : 0.335, n ? -90 : -120);
    put(board.shelter, n ? 0.4 : 0.665, n ? -60 : -110, n ? 0.84 : 0.96);
    Object.assign(board, { x: board.shelter.x + 3, z: board.shelter.z + 1, k: board.shelter.k, up: 66 * board.shelter.k }); // prettier-ignore
    put(bath, n ? 0.27 : 0.17, n ? 330 : 60, n ? 0.72 : 0.92);
    put(flames[3], n ? 0.05 : 0.3, n ? 60 : 110, 0.92);
    put(sign, n ? 0.86 : 0.88, n ? 60 : 90, n ? 0.86 : 1);
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    drawStar();
    draw(far, 960, 60, { py: 0, sz: -990, fog: 0.12, em: 1 });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
    for (const f of flames) f.lights(add, fl);
    // the two nearest inns on each bank light the street. Only the strongest 16 lights are drawn, and visitors bring some
    row.forEach((r, i) => {
      if (i % 5 > 1) return;
      const k = [0.55, 0.39][i % 5],
        [x, y] = at(i < 5 ? -1 : 1, k, 90, 420);
      add(x, groundY(-488) - y, -488, 420 * k, [0.5 * r.lit, 0.3 * r.lit, 0.13 * r.lit], 0, 0);
    });
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    for (const f of flames) f.tick(dt);
    stir = Math.max(0, stir - dt * 0.4);
    relight(dt, row.map(r => [r, 1.9]));
    // the water never holds still
    const bright = 0.4 + 0.6 * (row.reduce((sum, r) => sum + r.lit, 0) / row.length);
    glints.forEach((g, i) => (g.em = bright * (1.5 + 1.1 * Math.sin(t * 2.3 + i * Math.PI))));
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.026, 0.031, 0.06];
    m.moon = [0.045, 0.055, 0.095];
    m.fog = [0.03, 0.035, 0.062];
    m.s0 = [0.005, 0.008, 0.024];
    m.s1 = [0.04, 0.045, 0.085];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { carry: bundle, glow: 0 }) },
    umbrella: { odds: 4, start: umbrella },
    clearing: { odds: 2.6, start: clearing },
    tanuki: { odds: 2.4, start: tanuki },
    shed: { odds: 2, start: () => slideOff(houses) },
    tree: { odds: 1.6, start: () => sift(things) },
    star: { odds: 1, start: shootingStar }
  }
};
