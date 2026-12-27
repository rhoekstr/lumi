// The low shore of the inlet at Reine, in Lofoten, looking across the water to the village. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, clamp, groundY, rnd, scaleAt } from '../engine/stage.js';
import { Lamp, standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { puff } from '../engine/snowfield.js';
import { ring } from '../engine/water.js';
import { world } from '../engine/world.js';
import { api } from '../engine/engine.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { House, endWall, slideOff } from '../kit/house.js';
import { Actor, live, passer, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, shade, standMap } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice, lip } from '../kit/snow.js';
import { cap } from '../kit/solid.js';
import { snowman } from '../kit/snowman.js';
import notices from './reine-notices.js';

let far, feet, cabin, sign, signLamp;
let moonlight = 0, // from 0 to 1, when the clouds part
  houses = [],
  things = [],
  lamps = [];
const parts = {};
const water = { y: 424, to: 573, z: -612 };

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [700, 1150],
    [860, 520],
    [1060, 60],
    [1130, -250]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.7 + drifts(houses, x, z) * 0.8 + mounds(feet, x, z) * 0.8;

/* ---------- Far away ---------- */
// Olstinden, a steep gray horn that stands almost in the sea, and the jagged tops to its left. The moon is on their right
function mountains() {
  const R = dice(11);
  far = new Sheet(2080, 430, { ss: 1.1 });
  const top = (pts, rock, snow) => {
    const base = 430,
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
      // the rock falls in ribs. The moon stands to the right, so the right side of each rib is pale and the left is dark
      for (let x = x0; x < x1; x += R(9, 24)) {
        let y = height(x) + R(-4, 30),
          X = x,
          side = [[X, y]];
        const drift = (x - (x0 + x1) / 2) / (x1 - x0);
        while (y < base) side.push([(X += drift * 26 + R(-9, 9)), (y += R(14, 34))]);
        const wide = R(5, 17);
        far.wash(poly(...side, ...side.map(([a, b]) => [a + wide * (0.5 + (b - side[0][1]) / 260), b]).reverse()), `rgba(${snow},${R(0.12, 0.42)})`); // prettier-ignore
        far.ink(path('M' + side.join('L')), R(2, 6), `rgba(10,14,32,${R(0.18, 0.42)})`);
      }
      // snow held on the ledges, and lying deep near the foot
      for (let i = 0; i < 330; i++) {
        const X = R(x0, x1),
          Y = height(X) + R() ** 0.7 * (base - height(X)),
          w = R(5, 19) * (0.5 + Y / 400),
          tilt = clamp((height(Math.min(x1, X + 9)) - height(Math.max(x0, X - 9))) / 18, -0.9, 0.9) * w * 0.42;
        far.wash(path(`M${X - w} ${Y - tilt + R(-3, 3)}Q${X} ${Y - R(2, 7)} ${X + w} ${Y + tilt + R(-3, 6)}Q${X} ${Y + R(1, 6)} ${X - w} ${Y - tilt}Z`), `rgba(${snow},${R(0.14, 0.5)})`); // prettier-ignore
      }
      for (let i = 0; i < 8; i++) far.wash(box(x0, base - 24 - i * 15, x1 - x0, 24 + i * 15), `rgba(${snow},.07)`);
    });
  };
  top([[-20, 210], [70, 130], [130, 172], [200, 96], [262, 150], [330, 118], [420, 220], [520, 290], [640, 372]], '#56648a', '176,194,232'); // prettier-ignore
  top([[1130, 392], [1330, 300], [1460, 262], [1560, 288], [1700, 226], [1820, 262], [1960, 190], [2100, 240]], '#4f5c80', '166,184,224'); // prettier-ignore
  top([[400, 428], [480, 380], [560, 323], [620, 275], [672, 224], [716, 170], [752, 132], [784, 117], [812, 134], [846, 186], [902, 243], [962, 301], [1050, 344], [1150, 382], [1290, 425]], '#5d6b92', '206,220,250'); // prettier-ignore
}
// The village on its low hill across the inlet: houses in many colors, street lamps, and red cabins on poles in the water
function buildVillage() {
  const R = dice(29),
    s = (parts.village = new Sheet(1500, 170, { ss: 1.8 })),
    hill = x =>
      168 -
      112 * Math.min(1, Math.sin((x / 1500) * Math.PI) * 1.9) ** 0.8 -
      8 * Math.sin(x / 90) * Math.sin((x / 1500) * Math.PI);
  let d = 'M0 170';
  for (let x = 0; x <= 1500; x += 20) d += `L${x} ${Math.min(169, hill(x))}`;
  s.fill(path(d + 'V170Z'), '#aebbd6', -4, 0, 0.6);
  const house = (x, y, w, h, col, roof) => {
    s.fill(box(x, y - h, w, h + 4), col, 0, 0, 0.05);
    s.fill(poly([x - 3, y - h + 1], [x + 4, y - h - h * 0.62], [x + w - 4, y - h - h * 0.62], [x + w + 3, y - h + 1]), R() < 0.75 ? SNOW : roof, 1, 0, 0.6); // prettier-ignore
    for (let u = 5; u < w - 6; u += 9)
      if (R() < 0.62) s.fill(box(x + u, y - h * 0.68, 4.4, 5.6), '#ffd08a', 2, 0, 0, R() < 0.8 ? '#ffb65c' : '#ffe2b8');
      else s.fill(box(x + u, y - h * 0.68, 4.4, 5.6), '#1b2236', 2);
  };
  const COLORS = ['#8d2f28', '#d8d6cc', '#b98a3a', '#6d7a4c', '#8d2f28', '#c9c7be', '#7a2a26'];
  for (const row of [0, 1, 2])
    for (let x = 60 + row * 25; x < 1420; x += R(44, 104)) {
      const y = hill(x) + 16 + row * 24;
      if (y < 158 && (row > 1 || x > 850 || x < 735)) house(x, y, R(26, 46), R(13, 19), COLORS[R(7) | 0], '#33302f');
    }
  for (let x = 90; x < 1430; x += R(52, 96)) {
    // street lamps, each with its own pool on the snow
    const y = hill(x) + R(20, 56);
    if (y > 150) continue; // that would be in the water
    s.ink(path(`M${x} ${y + 12}V${y - 6}`), 1.1, '#20242f');
    s.fill(oval(x, y - 7, 2.6), '#ffd9a0', 4, 0, 0, '#ffb050');
    s.wash(oval(x, y + 12, 17, 4), 'rgba(255,190,110,.34)');
  }
  {
    // the white church. No snowball can reach it
    const x = 798,
      y = hill(x) + 12;
    s.fill(box(x, y - 21, 40, 23), '#e4e6ea', 3, 0, 0.05);
    s.fill(poly([x - 2, y - 20], [x + 5, y - 36], [x + 37, y - 36], [x + 42, y - 20]), SNOW, 4, 0, 0.7);
    s.fill(box(x - 11, y - 34, 13, 36), '#eef0f3', 5, -0.2, 0.05);
    s.fill(poly([x - 12.5, y - 33], [x - 4.5, y - 62], [x + 3.5, y - 33]), '#2b2f3a', 6, -0.2, 0.3);
    for (const u of [7, 18, 29]) s.fill(path(`M${x + u} ${y - 5}v-8q2.500 -5 5 0v8Z`), '#ffd08a', 6, 0, 0, '#ffb65c');
  }
  // red cabins at the water's edge, one end on poles
  for (const [x, w] of [
    [330, 96],
    [520, 84],
    [645, 104],
    [905, 92],
    [1085, 110]
  ]) {
    const y = 146;
    for (let u = 4; u < w; u += 13) s.ink(path(`M${x + u} ${y - 4}V170`), 2.2, '#4a4648');
    for (let u = 4; u < w - 13; u += 26) s.ink(path(`M${x + u} ${y}L${x + u + 13} 168`), 1.4, '#4a4648');
    s.fill(box(x - 9, y - 3, w + 18, 4), '#77706a', 5, 0, 0.6);
    s.fill(box(x, y - 34, w, 32), '#9c2f26', 4, 0, 0.05);
    for (let u = 4; u < w; u += 5) s.ink(path(`M${x + u} ${y - 34}v32`), 0.7, 'rgba(30,6,6,.4)');
    s.fill(poly([x - 6, y - 32], [x + 6, y - 58], [x + w - 6, y - 58], [x + w + 6, y - 32]), SNOW, 6, 0, 0.7);
    for (const u of [0, w - 3]) s.fill(box(x + u, y - 33, 3, 31), '#e6e4dc', 5);
    for (let u = 13; u < w - 12; u += 24) {
      s.fill(box(x + u, y - 26, 11, 13), '#e6e4dc', 5);
      s.fill(box(x + u + 1.6, y - 24.4, 7.8, 9.8), '#ffd08a', 6, 0, 0, '#ffae52');
      s.ink(path(`M${x + u + 5.5} ${y - 25}v11M${x + u + 1} ${y - 20}h9`), 0.9, '#e6e4dc');
    }
  }
  // the red light at the harbor mouth keeps boats safe, so it stands apart from the village and never goes out
  const red = (parts.beacon = new Sheet(16, 52, { ss: 2 }));
  red.ink(path('M8 52V8'), 3, '#5b5f68');
  red.fill(oval(8, 6, 4), '#ff6a5a', 6, 0, 0, '#ff2a1a');
}
/* ---------- The near shore ---------- */
function boards(house, s, R) {
  const { w, side, hh, gable, z, col } = house,
    P = (u, v) => house.pt(u, v);
  endWall(house, s);
  s.fill(poly(P(0, -10), P(w, -10), P(w, hh + 8), P(0, hh + 8)), col.front, z, 0, 0.05);
  for (let u = 5; u < w; u += R(9, 13)) {
    s.ink(poly(P(u, -10), P(u, hh + 6)), 1.2, 'rgba(30,6,8,.5)');
    if (R() < 0.6) s.wash(box(...P(u, hh + 6), 9, hh + 14), R() < 0.5 ? 'rgba(255,190,160,.08)' : 'rgba(40,6,10,.16)');
  }
  for (let t = 0.06; t < 1; t += 0.075) s.ink(poly(P(w + side * t, side * 0.2 * t - 8), P(w + side * t, hh + side * 0.1 * t + (0.5 - Math.abs(t - 0.5)) * 2 * gable * 0.9)), 1, 'rgba(30,6,8,.45)'); // prettier-ignore
  for (const u of [0, w - 8]) s.fill(box(...P(u, hh + 6), 8, hh + 14), col.trim, z + 5, 0, 0.1);
}
// A small fishing boat: white hull, wheelhouse forward, a mast, orange floats. `side` is the color of the light on the side
// we see: green on its right, red on its left. It has no name or number
function fishingBoat(s, side) {
  s.fill(path('M8 62Q11 72 16 78H182Q194 70 206 48L196 50Q176 60 150 60H60Q30 60 12 54Z'), '#dfe3e8', 0, 0, 0.1);
  s.line(path('M10 57Q32 62 60 62H150Q178 62 204 49'), 3.4, '#27508a', 2, 0, 0.4);
  s.ink(path('M12 73.500H190'), 3, 'rgba(20,26,40,.6)'); // the rest of the hull is under water
  s.fill(box(112, 26, 42, 35, 3), '#eceef0', -2, 0, 0.1);
  s.fill(box(108, 21, 50, 6, 2), SNOW, 0, 0, 0.8);
  for (const x of [117, 130, 143]) s.fill(box(x, 32, 9, 11, 1), '#ffd9a0', 1, 0, 0, '#ffb65c');
  s.line(path('M100 60V4M100 10L64 54M100 8L190 48'), 2, '#a9aeb8', 1, 0, 0.2);
  s.fill(oval(100, 5, 3), '#ffffff', 3, 0, 0, '#fff0d0');
  s.fill(oval(158, 37, 2.8), side, 3, 0, 0, side);
  for (const x of [40, 72, 170]) s.fill(oval(x, 66, 6, 7), '#e8722a', 4, 0, 0.2);
  s.line(path('M18 54V42H92V58'), 1.8, '#a9aeb8', 1, 0, 0.3);
}
function gableBoards(house, s, R) {
  const { w, side, hh, gable, z, col } = house,
    P = (u, v) => house.pt(u, v),
    roofAt = u => hh + gable - (Math.abs(u - w / 2) * gable * 2) / w;
  s.fill(poly(P(w, -10), P(w + side, side * 0.2 - 10), P(w + side, hh + side * 0.1), P(w, hh)), col.side, z - 30, 0.72);
  s.fill(poly(P(0, -10), P(0, hh), P(w / 2, hh + gable), P(w, hh), P(w, -10)), col.front, z, 0, 0.05);
  for (let u = 5; u < w; u += R(9, 13)) s.ink(poly(P(u, -10), P(u, roofAt(u))), 1.2, 'rgba(30,6,8,.5)');
  for (let t = 0.05; t < 1; t += 0.08) s.ink(poly(P(w + side * t, side * 0.2 * t - 8), P(w + side * t, hh + side * 0.1 * t)), 1, 'rgba(30,6,8,.45)'); // prettier-ignore
  for (const u of [0, w - 8]) s.fill(box(...P(u, hh + 4), 8, hh + 12), col.trim, z + 4, 0, 0.1);
}
function buildParts() {
  const R = dice(41);
  parts.moored = new Sheet(214, 75, { ss: 2 });
  fishingBoat(parts.moored, '#1c5a3a');
  parts.shade = shade('#3b4a52');
  {
    // stones at the water's edge, black and wet, with snow on their backs. They lie in heaps, with bare snow between
    const s = (parts.stones = new Sheet(1960, 70, { ss: 1.4 })),
      edge = x => 40 + 7 * Math.sin(x / 130) + 4 * Math.sin(x / 47 + 2);
    let d = 'M0 70V40';
    for (let x = 0; x <= 1960; x += 20) d += `L${x} ${edge(x)}`;
    s.fill(path(d + 'V70Z'), '#b4c2de', 0, 0, 0.8);
    for (let x = 0; x < 1960; x += R(5, 26)) {
      if (Math.sin(x / 71) + Math.sin(x / 29 + 1) < -0.35) continue;
      const w = R(5, 19),
        y = edge(x) + R(-3, 8);
      s.fill(path(`M${x - w} ${y + 8}Q${x - w * 0.9} ${y - w * 0.5} ${x - w * 0.1} ${y - w * R(0.4, 0.7)}Q${x + w} ${y - w * 0.4} ${x + w} ${y + 8}Z`), ['#343945', '#40454f', '#2a2e39', '#4b4a4e'][R(4) | 0], 3 + (y - 30) / 4, 0, 0.3); // prettier-ignore
      if (R() < 0.75) s.fill(path(`M${x - w * 0.7} ${y - w * 0.2}Q${x} ${y - w * 0.95} ${x + w * 0.7} ${y - w * 0.18}Q${x} ${y - w * 0.3} ${x - w * 0.7} ${y - w * 0.2}Z`), SNOW, 4 + (y - 30) / 4, 0, 0.8); // prettier-ignore
    }
    // the snow lies over their feet, here more and there less, and runs out into the shore
    const fade = s.a.createLinearGradient(0, 44, 0, 70);
    fade.addColorStop(0, '#f4f7ff');
    fade.addColorStop(0.45, '#f4f7ff');
    fade.addColorStop(1, 'rgba(244,247,255,0)');
    let bank = 'M0 70V50';
    for (let x = 0, y = 50; x < 1960;) {
      const w = R(16, 60),
        next = clamp(edge(x + w) + R(2, 13), 42, 58);
      bank += `Q${x + w / 2} ${Math.min(y, next) - R(0, 6)} ${(x += w)} ${(y = next)}`;
    }
    s.fill(path(bank + 'V70Z'), fade, 26, 0, 0.9);
  }
  {
    // an old wooden rowing boat, upside down for the winter, keel to the sky and both ends sharp
    const s = (parts.boat = new Sheet(340, 128, { ss: 2, snow: 1 })),
      // one plank's edge, from the rim on the snow (0) to the keel (1). They all meet at the two stems
      strake = k => {
        const x = 5 + 44 * k ** 1.5,
          y = 112 - 62 * k,
          top = 122 - 98 * k ** 0.82;
        return `M${x} ${y}C${x + 40 - 20 * k} ${top + 6 - 10 * k} ${110 - 10 * k} ${top} 170 ${top}S${300 - x + 20 * k} ${top + 6 - 10 * k} ${340 - x} ${y}`;
      };
    s.fill(path(`${strake(1)}Q328 82 335 112C295 128 230 124 170 124S45 128 5 112Q12 82 49 50Z`), '#c3b194', 0, 0, 0.5);
    for (const k of [0.2, 0.4, 0.6, 0.8]) {
      s.line(path(strake(k)), 2.4, 'rgba(62,46,42,.85)', 1, 0, 0);
      s.ink(path(strake(k + 0.045)), 1.8, 'rgba(255,240,214,.4)');
    }
    s.line(path('M5 112C45 128 110 124 170 124S295 128 335 112'), 6, '#b0382c', 4, 0, 0.3);
    s.line(path('M5 112Q12 82 49 50M335 112Q328 82 291 50'), 5, '#8d7a62', 3, 0, 0.4);
    lip(s, [{ line: [[44, 58], [80, 36], [125, 30], [170, 29], [215, 30], [260, 36], [296, 58]], z: 6, side: 0, sag: 0.4 }], 15, R); // prettier-ignore
  }
  {
    // racks for drying cod. In December they are bare
    const s = (parts.rack = new Sheet(360, 190, { ss: 1.5, snow: 1 }));
    for (const x of [30, 128, 226, 324]) {
      s.line(path(`M${x - 24} 188L${x + 4} 24`), 5, '#77716c', -6, -0.2, 0.1);
      s.line(path(`M${x + 24} 188L${x - 4} 24`), 5, '#8a837c', 2, 0.2, 0.1);
      s.line(path(`M${x - 13} 122H${x + 13}`), 4, '#77716c', 3, 0, 0.3);
    }
    for (const [y, z] of [[32, 4], [64, 6], [96, 8], [124, 10]]) s.line(path(`M6 ${y}L354 ${y + R(-3, 3)}`), 4, '#8a837c', z, 0, 0.4); // prettier-ignore
    lip(s, [{ line: [[6, 30], [354, 30]], z: 8, side: 0, sag: 0.3 }], 6, R); // prettier-ignore
  }
  {
    // a red post box on a post, with no mark on it
    const s = (parts.post = new Sheet(80, 150, { ss: 2.4, snow: 1 }));
    s.fill(box(36, 70, 8, 80), '#6b5a4c', -3);
    s.fill(path('M16 88V34Q40 24 64 34V88Z'), '#c22a22', 0, 0, 0.1);
    s.fill(box(20, 42, 40, 9, 2), '#a41f1a', 3, 0, 0.5);
    s.ink(box(24, 60, 32, 22, 1.5), 1.3, 'rgba(70,6,6,.6)');
    cap(s, 14, 33, 42, 6, 17, 3, R);
  }
  {
    // a star of paper, for the window
    const s = (parts.star = new Sheet(60, 64, { ss: 3 })),
      at = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 - Math.PI / 2,
        r = i % 2 ? 11 : 25;
      at.push([30 + r * Math.cos(a), 35 + r * Math.sin(a)]);
    }
    s.ink(path('M30 0V12'), 1.2, '#22242c');
    for (let i = 0; i < 14; i++)
      s.fill(
        poly([30, 35], at[i], at[(i + 1) % 14]),
        i % 2 ? '#e2532f' : '#ff8a4a',
        0,
        0,
        0,
        i % 2 ? '#c8341a' : '#ff7a35'
      ); // folded paper, lit from inside
  }
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#e2e0d8', back: '#6d4a33', snow: 9 }, [
    [27, 38, 22, 28, -0.05, '#e9e2cf', 3], [55, 37, 26, 20, 0.04, '#e6d9a8', 2], [87, 39, 20, 28, 0.03, '#eae6da', 3], [113, 38, 22, 22, -0.04, '#d9e2ea', 2],
    [29, 74, 26, 22, 0.03, '#e6d9a8', 2], [60, 70, 20, 30, -0.03, '#eae6da', 4], [86, 76, 26, 20, 0.05, '#e9e2cf', 2], [118, 70, 19, 28, 0.02, '#e9e2cf', 3]
  ]);
  parts.sign = mapBoard({ post: '#5a5350', wood: '#7b6a5a', snow: 11 });
  Object.assign(parts, snowman());
}
function build() {
  mountains();
  buildVillage();
  buildParts();
  cabin = new House({
    x: 935,
    z: -330,
    long: true,
    w: 330,
    side: 150,
    hh: 122,
    gable: 84,
    door: 214,
    win: [
      [62, 40, 54, 48],
      [138, 40, 54, 48]
    ],
    snow: 18,
    sag: 0.4,
    banked: 0.8,
    walls: boards,
    col: { front: '#a0342a', side: '#842a24', trim: '#e6e4dc', door: '#e2e0d8', roof: '#3a3b40' }
  });
  // the boathouse, with its gable toward us and no chimney
  const boathouse = new House({
    x: 118,
    z: -430,
    w: 196,
    side: 130,
    hh: 112,
    gable: 76,
    door: 76,
    win: [],
    snow: 15,
    sag: 0.4,
    banked: 0.8,
    walls: gableBoards,
    chimney() {},
    col: { front: '#8f2f27', side: '#742620', trim: '#e6e4dc', door: '#5b3a30', roof: '#3a3b40' }
  });
  houses = [cabin, boathouse];
  const O = standIn(things);
  O(parts.village, 1010, -920, {
    k: 1,
    up: groundY(-920) - water.y,
    sink: 0,
    fog: 0.15,
    shadow: false,
    clip: 0,
    touch() {
      this.out = this.out ? 0 : 20; // the whole street goes dark, and the water with it
    }
  });
  O(parts.beacon, 1712, -919, { k: 1, up: groundY(-919) - water.y, sink: 0, fog: 0.15, shadow: false, clip: 0 });
  afloat(O(parts.moored, 590, -611.5, { k: 0.72 }), 500);
  O(parts.stones, 960, -611, { k: 1, sink: 16, fog: 0.1, shadow: false });
  const racks = [466, 726].map((x, i) => O(parts.rack, x, -440 - i * 30, { k: 0.8 * scaleAt(-430), sink: 10 })),
    boat = O(parts.boat, 640, -40, { sink: 12, solid: 1 }),
    post = O(parts.post, 868, -200, { sink: 12, solid: 1, touch: () => api.onmail && api.onmail() });
  O(parts.board, cabin.wx(305), cabin.z + 6, { k: 0.72 * cabin.k, up: 30 * cabin.k, sink: 0, solid: 1, fog: 0, shadow: false, touch: () => api.onnotices && api.onnotices() }); // prettier-ignore
  sign = standMap(O, parts.sign, 1660);
  lamps = [
    new Lamp({ sheet: parts.shade, z: cabin.z + 30, k: 0.8, py: 0, len: 44, grab: 34, range: 480, color: [1.05, 0.62, 0.27], cast: 1, at: () => [cabin.wx(cabin.door + 23), 122 * cabin.k] }), // prettier-ignore
    new Lamp({ sheet: parts.shade, z: -400, k: 0.7, py: 0, len: 44, grab: 34, range: 430, color: [1.2, 0.72, 0.32], cast: 1, at: () => [houses[1].wx(98), 148 * houses[1].k] }), // prettier-ignore
    // the paper star hangs in the window
    new Lamp({
      sheet: parts.star,
      z: cabin.z + 8,
      k: 0.8,
      py: 0,
      len: 28,
      grab: 24,
      at: () => [cabin.wx(89), 95 * cabin.k]
    }),
    (signLamp = mapLamp(sign, { sheet: parts.shade, k: 0.8, py: 0, len: 44, color: [1.5, 0.92, 0.42] }))
  ];
  things.push(...houses);
  feet = [...mapFeet(sign), [boat, -100, 0.7], [boat, 0, 0.7], [boat, 100, 0.7], [post, 0], ...racks.flatMap(r => [-120, 0, 120].map(d => [r, d, 0.6]))]; // prettier-ignore
}

// Sets something on the water, with its foot at this height on the stage
function afloat(thing, y) {
  return Object.assign(thing, { afloat: 1, up: groundY(thing.z) - y, sink: 0, clip: 0, fog: 0, shadow: false });
}

/* ---------- Visitors ---------- */
const LOOKS = [
  { coat: '#24405c', coatD: '#1b3046', mitten: '#1c1e22', scarf: '#d8d2c0', hat: '#a83a30', trouser: '#22252b' },
  { coat: '#b8622a', coatD: '#8f4a20', mitten: '#22242a', scarf: '#3a4a5c', hat: '#2b2d33', trouser: '#2a2e38' },
  { coat: '#3c5a48', coatD: '#2d4436', mitten: '#3a2c22', scarf: '#c9b48a', hat: '#6a7480', trouser: '#25272c' }
];
// Everyone here wears something that shines back in the dark
function band(x, y, s) {
  s.line(path(`M${x - 25} ${y - 26}h9`), 5, '#dfe9f2', 12, 0, 0.3, '#8ea4b4');
}
// A small fishing boat comes home. Its wake breaks up every light in the water, and slowly they come back together.
// No snowball reaches it
function boat() {
  const dir = Math.random() < 0.5 ? 1 : -1,
    v = world.view,
    y = 478,
    me = new Actor({ sheet: live('sjark', 214, 75), z: -611.8, k: 0.86, x: dir > 0 ? v.x - 110 : v.x + v.w + 110, flip: dir < 0 ? 1 : 0, tone: 0.9 }); // prettier-ignore
  afloat(me, y);
  me.solidAt = me.snowAt = () => false;
  me.paint = () => {
    me.sheet.clear();
    fishingBoat(me.sheet, dir > 0 ? '#2fe08a' : '#ff3a2a');
  };
  let last = 0;
  return {
    step(t, dt) {
      me.x += dir * 46 * dt;
      me.up = groundY(me.z) - y + Math.sin(t * 1.9) * 1.2;
      me.rot = Math.sin(t * 1.4) * 0.012;
      if (t - last > 0.85) {
        last = t;
        ring(me.x - dir * 74, y + 5, 0.75);
      }
      const now = world.view;
      return dir > 0 ? me.x < now.x + now.w + 130 : me.x > now.x - 130;
    },
    things: () => [me]
  };
}
// An otter along the shore, in long low bounds
function drawOtter(s, still, stride) {
  const up = still ? 0 : Math.abs(Math.sin(stride / 9)) * 7,
    neck = still ? -9 : 0,
    FUR = '#4a3528';
  s.line(path(`M30 ${40 - up * 0.4}Q14 ${40 - up * 0.2} 3 46`), 6, FUR, 0, 0, 0.3);
  s.fill(path(`M24 ${46 - up * 0.3}Q30 ${26 - up} 56 ${27 - up}Q78 ${27 - up * 0.6} 88 ${31 + neck}L92 ${40 + neck * 0.4}Q80 48 60 47Q38 50 24 ${46 - up * 0.3}Z`), FUR, 2, 0, 0.35); // prettier-ignore
  s.fill(path(`M84 ${30 + neck}Q92 ${24 + neck} 101 ${28 + neck}Q109 ${32 + neck} 104 ${37 + neck}Q94 ${42 + neck} 85 ${39 + neck}Z`), FUR, 4, 0.2, 0.3); // prettier-ignore
  s.fill(
    path(`M92 ${36 + neck}Q100 ${35 + neck} 105 ${35 + neck}Q100 ${41 + neck} 90 ${40 + neck}Z`),
    '#a08a72',
    5,
    0.2,
    0.1
  );
  s.wash(oval(97, 30 + neck, 1.4), '#0c0a09');
  s.wash(oval(105.5, 32.5 + neck, 1.7), '#0c0a09');
  for (const [x, p] of [[36, 0], [44, 0.6], [72, 2.4], [80, 3]]) s.line(path(`M${x} ${43 - up * 0.3}l${still ? 0 : Math.sin(stride / 9 + p) * 7} ${8 + up * 0.3}`), 5, FUR, 1, 0, 0.1); // prettier-ignore
}
const otter = () =>
  passer({
    sheet: live('otter', 112, 54),
    paint: drawOtter,
    z: -375,
    k: 0.74,
    tone: 1.1,
    hitW: 50,
    hitH: 40,
    speed: 88
  });
// A gust ruffles the inlet and blows dry snow off the cabin roof
function gust() {
  let last = -1;
  return {
    step(t) {
      if (t - last > 0.35 && t < 4) {
        last = t;
        const v = world.view;
        ring(v.x + rnd(v.w), rnd(440, 560), 0.6);
        puff(cabin.wx(rnd(20, 330)), 190 * cabin.k, cabin.z, 5, 70, 7, 120);
      }
      return t < 5;
    }
  };
}
// The clouds part, and the moon lights the whole face of the mountain
const moon = () => ({ step: t => ((moonlight = Math.sin(clamp(t / 16, 0, 1) * Math.PI) ** 0.7), t < 16) });

/* ---------- The sticker, a luggage label in the shape of a cabin's end, on poles ---------- */
const sticker = () => {
  const C = '#f6ead0',
    N = '#16244a',
    O = '#b0342a',
    G = '#e6e4dc',
    outer = 'M96 880V430L500 130L904 430V880Z',
    inner = 'M136 842V450L500 180L864 450V842Z',
    legs = [150, 296, 442, 558, 704, 850].map(x => `M${x} 870V950`).join('') + 'M150 940L296 880M442 940L296 880M558 940L704 880M850 940L704 880', // prettier-ignore
    R = dice(9),
    // the village, drawn once and then again upside down in the water
    houses = [[214, 34, '#d8d6cc'], [262, 40, O], [318, 32, '#b98a3a'], [604, 40, O], [660, 34, '#d8d6cc'], [712, 40, O], [766, 30, '#6d7a4c']] // prettier-ignore
      .map(([x, w, color]) => `<path d="M${x} 520v-22h${w}v22Z" fill="${color}"/><path d="M${x - 4} 500l8 -15h${w - 8}l8 15Z" fill="#f4f7fb"/><path d="M${x + 7} 505h6v8h-6ZM${x + w - 14} 505h6v8h-6Z" fill="#ffc45e"/>`).join(''), // prettier-ignore
    cabin = `<path d="M418 500V528M438 500V528M458 500V528M478 500V528M498 500V528M518 500V528M538 500V528M558 500V528" stroke="#5b5350" stroke-width="5"/><path d="M404 500H572" stroke="#8d8378" stroke-width="7"/><path d="M414 497V448H562V497Z" fill="${O}"/><path d="M402 452L424 408H552L574 452Z" fill="#f8fafd"/><path d="M414 497V452M562 497V452" stroke="${G}" stroke-width="6"/><path d="M432 460h34v28h-34ZM510 460h34v28h-34Z" fill="#ffc45e" stroke="${G}" stroke-width="4"/><path d="M449 463l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3Z" fill="#d8442a"/>`, // prettier-ignore
    shore = houses + cabin,
    rings = [];
  for (let i = 0; i < 15; i++)
    rings.push(`M${Math.round(R(160, 780))} ${Math.round(R(540, 624))}h${Math.round(R(24, 90))}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><path d="${inner}"/></clipPath><linearGradient id="sts" x2="0" y2="1"><stop offset="0" stop-color="#0e1840"/><stop offset="1" stop-color="#3f5d9c"/></linearGradient></defs>
<path d="${outer}${legs}M60 612H940V752H60ZM150 870H850V945H150Z" fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round" stroke-linecap="round"/>
<path d="${legs}" fill="none" stroke="#6b5f58" stroke-width="17" stroke-linecap="round"/><path d="${outer}" fill="${O}"/><path d="M116 861V440L500 155L884 440V861Z" fill="none" stroke="${G}" stroke-width="6"/><path d="${inner}" fill="${C}"/>
<g clip-path="url(#stk)"><path d="M130 170H870V530H130Z" fill="url(#sts)"/>${[
    [392, 330],
    [610, 312],
    [470, 262],
    [672, 398],
    [300, 408],
    [560, 246],
    [742, 430],
    [236, 440]
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#fff6d8"/>`)
    .join('')}
<path d="M130 522L176 470L214 486L262 440L318 474L392 392L432 330L462 290L486 272L510 300L540 366L596 436L650 478L720 452L790 486L870 462V530H130Z" fill="#6e80ab"/><path d="M486 272L510 300L540 366L596 436L650 478L600 470L560 440L548 470L522 404L512 430L500 340Z" fill="#e3ebf8"/><path d="M262 440L318 474L290 470ZM720 452L790 486L748 480Z" fill="#c8d4ea"/>
<path d="M130 520Q500 478 870 520V530H130Z" fill="#e8eef8"/>${shore}
<path d="M130 527H870V640H130Z" fill="#1c3560"/><g transform="matrix(1 0 0 -1 0 1056)" opacity=".55">${shore}</g><path d="${rings.join('')}" stroke="#8fb0dc" stroke-width="4" stroke-linecap="round" opacity=".6"/></g>
<path d="M60 612H940L908 682L940 752H60L92 682Z" fill="${N}"/><path d="M84 626H918L890 682L918 738H84L110 682Z" fill="none" stroke="${G}" stroke-width="4"/>
<path d="M336.8 696.1 341.5 696.4Q351.6 696.4 358.7 689.3Q365.8 682.2 365.8 671.7Q365.8 657.9 353.7 651.2Q347 647.5 339.4 646.9Q336.1 646.6 333.4 646.6H329.5Q328.2 646.6 327.3 646.7V724H297.9V642.5Q311.4 642.5 319.8 642.5Q328.1 642.5 330.7 642.5Q333.2 642.6 335.2 642.7Q337.2 642.8 338.9 642.9Q341.4 643.1 346.1 644Q350.7 644.8 355.3 647.3Q359.8 649.7 363.1 653.2Q370.2 660.9 370.2 671.3Q370.2 681.7 363.6 689.7Q356.9 697.8 345.6 700.1Q351 716.7 359.3 720Q361.8 720.9 364.4 720.9L368.9 719.9Q371.1 719.9 371.1 722Q371.1 725.1 363.9 725.1Q358.7 725.1 354.4 722.2Q347.7 718.2 342.9 706.5L341.3 702.5Q340.9 701.5 340.6 701.2Q340.2 701 339.5 701Q338.7 701 338.1 701.1L336.7 701.2Q334.4 701.2 333.6 700.3Q332.7 699.5 332.7 698.5Q332.7 696.1 336.8 696.1ZM451 719Q453.9 719 453.9 721.3Q453.9 722.4 452.6 723.2Q451.4 724 448.2 724H399.4V642.5Q422.1 642.5 444.8 642.5L449.6 642.3Q453.9 642.3 453.9 644.8Q453.9 645.8 453.2 646.6Q452.5 647.5 451.5 647.5Q450 647.5 448.4 647.1Q445.9 646.6 441.6 646.6H428.8V664.2H439.3Q439.3 664.2 446.4 663.9Q447.7 663.9 448.6 664.5Q449.5 665.1 449.5 666.2Q449.5 668.6 446.2 668.6L443.8 668.6Q441.9 668.4 440.6 668.4H428.8V719.8H441.6Q445.8 719.8 447.6 719.4Q449.7 719 451 719ZM484.4 642.5H513.7V724H484.4ZM554.3 715.8 554.5 721.5Q554.5 723 553.7 723.8Q552.8 724.6 551.7 724.6Q550.6 724.6 549.9 723.9Q549.1 723.1 549.1 722.2Q549.1 721.3 549.2 720.6Q549.4 719.8 549.5 718.8Q549.8 717.1 549.8 710.5V638.8L612.4 688.5V654.1Q612.4 650.2 612.2 648.5Q611.9 645.8 611.9 644.7Q611.9 641.8 614.4 641.8Q615.4 641.8 616.3 642.5Q617.1 643.2 617.1 644.5V646.6L616.9 654.9V727.2L554.3 678ZM704.1 719Q707 719 707 721.3Q707 722.4 705.7 723.2Q704.5 724 701.4 724H652.6V642.5Q675.3 642.5 698 642.5L702.7 642.3Q707 642.3 707 644.8Q707 645.8 706.3 646.6Q705.6 647.5 704.6 647.5Q703.2 647.5 701.5 647.1Q699 646.6 694.7 646.6H681.9V664.2H692.4Q692.4 664.2 699.5 663.9Q700.8 663.9 701.7 664.5Q702.6 665.1 702.6 666.2Q702.6 668.6 699.3 668.6L696.9 668.6Q695 668.4 693.7 668.4H681.9V719.8H694.7Q698.9 719.8 700.7 719.4Q702.9 719 704.1 719Z" fill="${C}"/><path d="M196.9 769H202.4V791.7H215.5V797H196.9ZM229.5 783.1Q229.5 780.2 230.6 777.6Q231.7 775 233.7 773Q235.6 771 238.2 769.9Q240.8 768.7 243.8 768.7Q246.7 768.7 249.3 769.9Q251.9 771 253.9 773Q255.9 775 257 777.6Q258.1 780.2 258.1 783.1Q258.1 786 257 788.6Q255.9 791.2 253.9 793.1Q251.9 795.1 249.3 796.2Q246.7 797.3 243.8 797.3Q240.8 797.3 238.2 796.2Q235.6 795.1 233.7 793.1Q231.7 791.2 230.6 788.6Q229.5 786 229.5 783.1ZM235.2 783.1Q235.2 784.9 235.9 786.5Q236.6 788.1 237.8 789.4Q239 790.6 240.5 791.3Q242.1 792 244 792Q245.8 792 247.3 791.3Q248.8 790.6 250 789.4Q251.1 788.1 251.8 786.5Q252.4 784.9 252.4 783.1Q252.4 781.2 251.7 779.5Q251.1 777.9 249.9 776.7Q248.8 775.4 247.2 774.7Q245.6 774 243.8 774Q242 774 240.4 774.7Q238.9 775.4 237.7 776.7Q236.5 777.9 235.9 779.5Q235.2 781.2 235.2 783.1ZM273.6 769H291.1V774.4H279.1V780.7H289.5V786H279.1V797H273.6ZM304.7 783.1Q304.7 780.2 305.8 777.6Q306.9 775 308.9 773Q310.8 771 313.4 769.9Q316 768.7 319 768.7Q321.9 768.7 324.5 769.9Q327 771 329 773Q331 775 332.2 777.6Q333.3 780.2 333.3 783.1Q333.3 786 332.2 788.6Q331 791.2 329 793.1Q327 795.1 324.5 796.2Q321.9 797.3 319 797.3Q316 797.3 313.4 796.2Q310.8 795.1 308.9 793.1Q306.9 791.2 305.8 788.6Q304.7 786 304.7 783.1ZM310.4 783.1Q310.4 784.9 311.1 786.5Q311.7 788.1 312.9 789.4Q314.1 790.6 315.7 791.3Q317.3 792 319.1 792Q320.9 792 322.5 791.3Q324 790.6 325.1 789.4Q326.3 788.1 326.9 786.5Q327.6 784.9 327.6 783.1Q327.6 781.2 326.9 779.5Q326.2 777.9 325.1 776.7Q323.9 775.4 322.4 774.7Q320.8 774 319 774Q317.2 774 315.6 774.7Q314.1 775.4 312.9 776.7Q311.7 777.9 311 779.5Q310.4 781.2 310.4 783.1ZM346.9 769H365.7V774.4H358.9V797H353.4V774.4H346.9ZM381.1 769H400.1V774.4H386.6V780.3H398.6V785.6H386.6V791.7H400.7V797H381.1ZM441.4 798.1 420.2 779 421.8 779.9 422 797H416.4V767.9H416.6L437.3 787L436.1 786.5L436 769H441.6V798.1ZM502.9 785.4Q502.9 783.6 503.7 782.2Q504.6 780.7 506 779.9Q507.4 779 509.1 779Q510.9 779 512.3 779.9Q513.7 780.7 514.6 782.2Q515.5 783.6 515.5 785.4Q515.5 787.1 514.6 788.5Q513.7 790 512.3 790.8Q510.9 791.6 509.1 791.6Q507.4 791.6 506 790.8Q504.6 790 503.7 788.5Q502.9 787.1 502.9 785.4ZM601.8 798.1 580.6 779 582.2 779.9 582.3 797H576.7V767.9H577L597.7 787L596.5 786.5L596.4 769H601.9V798.1ZM617.4 783.1Q617.4 780.2 618.5 777.6Q619.6 775 621.6 773Q623.5 771 626.1 769.9Q628.7 768.7 631.7 768.7Q634.6 768.7 637.2 769.9Q639.8 771 641.8 773Q643.8 775 644.9 777.6Q646 780.2 646 783.1Q646 786 644.9 788.6Q643.8 791.2 641.8 793.1Q639.8 795.1 637.2 796.2Q634.6 797.3 631.7 797.3Q628.7 797.3 626.1 796.2Q623.5 795.1 621.6 793.1Q619.6 791.2 618.5 788.6Q617.4 786 617.4 783.1ZM623.1 783.1Q623.1 784.9 623.8 786.5Q624.5 788.1 625.7 789.4Q626.9 790.6 628.4 791.3Q630 792 631.9 792Q633.7 792 635.2 791.3Q636.7 790.6 637.9 789.4Q639 788.1 639.7 786.5Q640.3 784.9 640.3 783.1Q640.3 781.2 639.6 779.5Q639 777.9 637.8 776.7Q636.7 775.4 635.1 774.7Q633.5 774 631.7 774Q629.9 774 628.3 774.7Q626.8 775.4 625.6 776.7Q624.4 777.9 623.8 779.5Q623.1 781.2 623.1 783.1ZM670 769Q672.6 769 674.7 769.7Q676.7 770.4 678.1 771.6Q679.5 772.8 680.2 774.6Q680.9 776.3 680.9 778.5Q680.9 780.2 680.4 781.9Q679.9 783.6 678.7 785Q677.6 786.4 675.7 787.3Q673.8 788.1 671 788.1H667V797H661.5V769ZM670.9 782.8Q672.2 782.8 673 782.4Q673.9 782 674.3 781.3Q674.8 780.7 675 780Q675.2 779.3 675.2 778.6Q675.2 778.2 675.1 777.5Q675 776.8 674.5 776.1Q674.1 775.3 673.3 774.8Q672.4 774.4 671 774.4H667V782.8ZM676.1 786.2 683 797H676.6L669.5 786.4ZM695.2 769.2H701.6L707.6 786.8L706.7 786.4L711.9 773.4L714.5 781L706.4 798.3ZM709.2 769.2H714.7L721.6 786.2L720.6 786.1L725.7 769.2H731.6L720.8 798.2ZM743.3 797 755.9 767.9H756.2L768.8 797H762.5L754.4 776.6L758.4 773.8L748.7 797ZM751.9 786.9H760.3L762.3 791.5H750.2ZM790.2 788.3 779.9 769H786.7L793.9 783.5L792.3 783.7L799.4 769H806.2L795.7 788.3V797H790.2Z" fill="${O}"/><path d="M329.2 812.9H333V828.4H342V832H329.2ZM355.2 824.9Q355.2 825.8 355.8 826.7Q356.3 827.5 357.2 828Q358.1 828.5 359.2 828.5Q360.4 828.5 361.3 828Q362.2 827.5 362.7 826.7Q363.2 825.8 363.2 824.9V812.9H367V825Q367 827.1 365.9 828.7Q364.9 830.4 363.1 831.3Q361.4 832.2 359.2 832.2Q357.1 832.2 355.3 831.3Q353.6 830.4 352.5 828.7Q351.5 827.1 351.5 825V812.9H355.2ZM377.5 832V812.1H377.5L388.2 827.2L386.6 826.8L397.2 812.1H397.2V832H393.5V820.6L393.7 822.5L387.2 831.7H387.2L380.5 822.5L381.2 820.7V832ZM408.2 812.9H411.9V832H408.2ZM451.4 824Q451.4 822.8 452 821.9Q452.5 820.9 453.5 820.3Q454.5 819.7 455.6 819.7Q456.8 819.7 457.8 820.3Q458.8 820.9 459.4 821.9Q460 822.8 460 824Q460 825.2 459.4 826.2Q458.8 827.2 457.8 827.7Q456.8 828.3 455.6 828.3Q454.5 828.3 453.5 827.7Q452.5 827.2 452 826.2Q451.4 825.2 451.4 824ZM504.3 832.2Q502.5 832.2 500.9 831.3Q499.4 830.4 498.6 828.7Q497.7 827 497.7 824.5Q497.7 823 498.3 821.6Q498.8 820.1 499.9 818.8Q500.9 817.5 502.2 816.3Q503.6 815.2 505.1 814.3L507.7 817Q505.6 817.8 504.3 819.1Q502.9 820.4 502.3 821.7Q501.7 823.1 501.7 824.2L500.7 824.1Q501.4 822.5 502.5 821.5Q503.7 820.6 505.6 820.6Q506.9 820.6 508 821.3Q509.2 822 510 823.3Q510.7 824.5 510.7 826.2Q510.7 828.1 509.8 829.5Q508.9 830.8 507.4 831.5Q505.9 832.2 504.3 832.2ZM504.2 828.8Q504.9 828.8 505.5 828.5Q506.1 828.2 506.4 827.6Q506.8 827.1 506.8 826.2Q506.8 825.4 506.4 824.9Q506.1 824.4 505.5 824.1Q504.9 823.8 504.2 823.8Q503.4 823.8 502.9 824.1Q502.3 824.4 501.9 824.8Q501.6 825.3 501.6 825.8V826.4Q501.6 827 501.9 827.6Q502.2 828.1 502.8 828.5Q503.4 828.8 504.2 828.8ZM517.9 826.4Q517.9 825.1 518.4 824.1Q518.9 823.2 519.6 822.6Q520.3 822 520.9 821.6Q520.3 821 519.9 820.4Q519.5 819.7 519.5 818.6Q519.5 817.4 520.2 816.5Q520.8 815.6 522 815.1Q523.1 814.6 524.4 814.6Q525.8 814.6 526.9 815.1Q528 815.6 528.7 816.4Q529.4 817.3 529.4 818.4Q529.4 819.7 529 820.3Q528.6 821 527.9 821.6Q528.6 822 529.2 822.6Q529.9 823.2 530.4 824.2Q530.9 825.1 530.9 826.4Q530.9 827.9 530.1 829.2Q529.2 830.6 527.7 831.4Q526.3 832.2 524.4 832.2Q522.5 832.2 521 831.4Q519.5 830.6 518.7 829.2Q517.9 827.9 517.9 826.4ZM521.7 826.3Q521.7 827 522.1 827.6Q522.5 828.3 523.1 828.7Q523.7 829 524.4 829Q525.1 829 525.8 828.7Q526.4 828.3 526.8 827.6Q527.2 827 527.2 826.3Q527.2 825.5 526.8 824.9Q526.4 824.3 525.9 823.9Q525.3 823.5 524.6 823.5Q523.8 823.4 523.2 823.8Q522.5 824.2 522.1 824.8Q521.7 825.4 521.7 826.3ZM523.2 819Q523.2 819.5 523.6 819.9Q524 820.3 524.5 820.3Q525 820.3 525.4 819.9Q525.8 819.5 525.8 819Q525.8 818.5 525.4 818.1Q525 817.7 524.5 817.7Q524 817.7 523.6 818.1Q523.2 818.5 523.2 819ZM537.9 817.1Q537.9 816.3 538.3 815.6Q538.7 814.9 539.4 814.5Q540.1 814.1 541 814.1Q541.8 814.1 542.5 814.5Q543.2 814.9 543.6 815.6Q544 816.3 544 817.1Q544 818 543.6 818.7Q543.2 819.4 542.5 819.8Q541.8 820.2 541 820.2Q540.1 820.2 539.4 819.8Q538.7 819.4 538.3 818.7Q537.9 818 537.9 817.1ZM541 818.2Q541.4 818.2 541.7 817.9Q542.1 817.6 542.1 817.2Q542.1 816.7 541.7 816.4Q541.4 816.1 541 816.1Q540.5 816.1 540.2 816.4Q539.9 816.7 539.9 817.2Q539.9 817.6 540.2 817.9Q540.5 818.2 541 818.2ZM570.4 832.8 555.9 819.7 557 820.3 557.1 832H553.2V812.1H553.4L567.6 825.2L566.8 824.8L566.7 812.9H570.5V832.8ZM609.2 814.8H614.3V832H610.5V818.4H609.2ZM634.7 814.8 630.8 822.2 628.7 821.1Q629 821 629.3 821Q629.6 820.9 629.8 820.9Q630.7 820.9 631.6 821.1Q632.5 821.4 633.3 822Q634 822.6 634.5 823.6Q634.9 824.6 634.9 826.3Q634.9 828.1 634.1 829.5Q633.2 830.8 631.8 831.5Q630.4 832.2 628.7 832.2Q627.5 832.2 626.1 831.7Q624.7 831.1 623.8 830.3L625.8 827.1Q626.1 827.6 627 828.1Q627.8 828.6 628.6 828.6Q629.2 828.6 629.8 828.3Q630.3 828 630.7 827.4Q631 826.9 631 826Q631 824.9 630.4 824.2Q629.8 823.5 628.6 823.5Q627.8 823.5 627.4 823.6Q627 823.7 626.6 823.8L626.6 823.7L629.6 818L630.7 818.4H625.3V814.8ZM643.1 817.1Q643.1 816.3 643.5 815.6Q643.9 814.9 644.6 814.5Q645.3 814.1 646.2 814.1Q647 814.1 647.7 814.5Q648.3 814.9 648.8 815.6Q649.2 816.3 649.2 817.1Q649.2 818 648.8 818.7Q648.3 819.4 647.7 819.8Q647 820.2 646.2 820.2Q645.3 820.2 644.6 819.8Q643.9 819.4 643.5 818.7Q643.1 818 643.1 817.1ZM646.2 818.2Q646.6 818.2 646.9 817.9Q647.3 817.6 647.3 817.2Q647.3 816.7 646.9 816.4Q646.6 816.1 646.2 816.1Q645.7 816.1 645.4 816.4Q645.1 816.7 645.1 817.2Q645.1 817.6 645.4 817.9Q645.7 818.2 646.2 818.2ZM658.4 812.9H671.5V816.5H662.2V820.6H670.4V824.2H662.2V828.4H671.8V832H658.4Z" fill="${N}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'reine',
  name: 'Reine, Norway',
  picture: 'A quiet shore, a red cabin, and a small village doubled in dark water under a steep mountain.',
  about: {
    text: 'This is the inlet at Reine, on the island of Moskenesøya. Wooden boats like the one asleep under the snow have been built in much the same way for almost 2,000 years:',
    links: [['UNESCO on Nordic clinker boats', 'https://ich.unesco.org/en/RL/nordic-clinker-boat-traditions-01686']]
  },
  sticker,
  notices,
  board: { frame: '#e2e0d8', wood: '#7a4f2a', pin: '#b3261d' },
  focus: 1000,
  water,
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
    draw(far, 960, 0, { py: 0, sz: -1000, fog: 0.05, em: 1 });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    const street = things.find(t => t.sheet === parts.village);
    if (street.out > 0) street.out = Math.max(0, street.out - dt);
    street.em = clamp((street.em ?? 2.4) + (street.out ? -dt * 9 : dt * 2), 0.12, 2.4);
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.028, 0.036, 0.074];
    m.moon = [0.09, 0.105, 0.16].map(c => c * (1 + moonlight * 1.3));
    m.fog = [0.022, 0.03, 0.062];
    m.s0 = [0.003, 0.006, 0.022];
    m.s1 = [0.03, 0.044, 0.096];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { carry: band, glow: 0 }) },
    boat: { odds: 3, start: boat },
    otter: { odds: 2.5, start: otter },
    wind: { odds: 1.6, start: gust },
    moon: { odds: 1.8, start: moon },
    shed: { odds: 1.6, start: () => slideOff(houses) },
    star: { odds: 1.6, start: shootingStar }
  }
};
