// The shore of an enclosed bay in Ushuaia, on a night in July, looking over the water to the town. Everything
// special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, clamp, ease, groundY, rnd, scaleAt } from '../engine/stage.js';
import { standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { puff } from '../engine/snowfield.js';
import { api } from '../engine/engine.js';
import { did } from '../engine/did.js';
import { ruffle } from '../kit/afloat.js';
import { Flame, putOut, relight } from '../kit/flame.js';
import { brighter } from '../kit/glow.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { crag } from '../kit/hills.js';
import { House, boarded, slideOff, smoke } from '../kit/house.js';
import { lands } from '../kit/owl.js';
import { crossing, live, person, visit } from '../kit/people.js';
import { mapBoard, mapFeet, mapLamp, noticeBoard, shade, standMap } from '../kit/props.js';
import { stones } from '../kit/shore.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice, lip } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { spruce } from '../kit/trees.js';
import notices from './ushuaia-notices.js';

let far, scorpion, feet, red, yellow, sign, signLamp, lamp, bench, pillar, tower;
let houses = [],
  things = [],
  lamps = [],
  town = [];
const parts = {};
const water = { y: 424, to: 573, z: -612 };

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [860, 1150],
    [900, 520],
    [830, 60],
    [790, -270]
  ],
  [
    [820, 40],
    [560, -170],
    [330, -340]
  ]
];
const ground = (x, z) => open(PATHS, x, z) * 0.7 + drifts(houses, x, z) * 0.7 + mounds(feet, x, z) * 0.8;

/* ---------- Far away ---------- */
// The hill the town climbs, highest on the left. It comes down to the water before the port
const HILL = [[-20, 300], [150, 296], [330, 306], [520, 318], [700, 334], [880, 354], [1040, 378], [1180, 402], [1290, 424]]; // prettier-ignore
const hill = x => {
  const i = Math.max(1, HILL.findIndex(p => p[0] >= x)), // prettier-ignore
    [[ax, ay], [bx, by]] = [HILL[i - 1], HILL[i]];
  return ay + ((by - ay) * (x - ax)) / (bx - ax);
};
function mountains() {
  const R = dice(29),
    s = (far = new Sheet(2080, 430, { ss: 1.1 }));
  // a long wall of peaks, and one sharp horn that stands out from it
  crag(far, [[-20, 214], [70, 168], [140, 196], [210, 142], [290, 176], [370, 128], [450, 170], [540, 150], [620, 196], [700, 214], [800, 260], [900, 300]], '#5a6a9a', '206,218,246', R); // prettier-ignore
  crag(far, [[1180, 320], [1290, 262], [1370, 226], [1430, 246], [1510, 204], [1580, 232], [1660, 214], [1750, 252], [1850, 236], [1960, 268], [2100, 250]], '#52628f', '198,212,244', R); // prettier-ignore
  crag(far, [[700, 330], [780, 264], [824, 232], [850, 240], [884, 216], [912, 224], [940, 204], [964, 210], [996, 182], [1024, 156], [1046, 118], [1064, 92], [1076, 108], [1094, 142], [1124, 176], [1160, 198], [1200, 230], [1260, 268], [1340, 316], [1420, 350]], '#6c7cab', '226,234,252', R); // prettier-ignore
  // deep snow softens the rock, most of all high up
  s.a.save();
  s.a.globalCompositeOperation = 'source-atop';
  const deep = s.a.createLinearGradient(0, 90, 0, 340);
  deep.addColorStop(0, 'rgba(232,238,255,.62)');
  deep.addColorStop(1, 'rgba(170,186,226,.34)');
  s.a.fillStyle = deep;
  s.a.fillRect(0, 0, 2080, 430);
  s.a.restore();
  // and starlight on it, since no lamp reaches this far: the same picture, faint
  s.e.save();
  s.e.setTransform(1, 0, 0, 1, 0, 0);
  s.e.drawImage(s.a.canvas, 0, 0);
  s.e.globalCompositeOperation = 'source-atop';
  s.e.fillStyle = 'rgba(4,5,12,.8)';
  s.e.fillRect(0, 0, s.e.canvas.width, s.e.canvas.height);
  s.e.restore();
  // bare beech woods at their feet
  let d = 'M-20 430V320';
  for (let x = -20; x <= 2100; x += 7) d += `L${x} ${344 + 26 * Math.sin(x / 260 + 1) - R(0, 9)}`;
  const woods = s.a.createLinearGradient(0, 310, 0, 424);
  woods.addColorStop(0, '#46527e');
  woods.addColorStop(1, '#55628f');
  s.fill(path(d + 'V430Z'), woods, -996, 0, 0.1);
  s.wash(box(-20, 419, 2120, 6), 'rgba(14,20,44,.6)'); // the shore
}
// Fades the left end of a sheet in, over the end of the one it lies on
function fadeIn(s, wide) {
  for (const c of [s.a, s.g, s.e]) {
    const fade = c.createLinearGradient(0, 0, wide, 0);
    fade.addColorStop(0, '#000');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = fade;
    c.fillRect(0, 0, wide, s.h);
    c.restore();
  }
}
// The town on its hill, in four parts. A tap puts a part of it to sleep for a while, so its lights are painted dark
// and only glow
const TOWN = [[-10, 330], [330, 640], [640, 930], [930, 1250]]; // prettier-ignore
const FOOT = 424;
function townOnTheHill() {
  const R = dice(31),
    DARK = '#2a2a48',
    slope = poly([-30, FOOT], ...HILL, [1290, FOOT]),
    near = y => 0.7 + ((y - 300) / 124) * 0.8, // the streets by the water are nearer, so all in them is bigger
    homes = [],
    streetLamps = [];
  // Streets run along the hill, a little crooked, with gaps where nothing is built
  for (let row = 0; row < 11; row++) {
    const at = x => 415 - row * 11.5 + 3.2 * Math.sin(x / 73 + row * 2.1) + 2 * Math.sin(x / 29 + row),
      built = x => Math.sin(x / 61 + row * 3.7) + Math.sin(x / 23 + row * 1.3) > -1.05;
    for (let x = R(-20, 0); x < 1280;) {
      const y = at(x),
        k = near(y),
        w = R(8, 17) * k;
      if (y - 9 * k > hill(x) && built(x)) {
        const lit = []; // its windows
        for (let u = 0.2; u < 0.9; u += 0.3) if (R() < 0.42) lit.push([u, R() < 0.8 ? '#ffc070' : '#dfe8ff']);
        homes.push({ x, y: y + R(-1, 1), w, h: R(4.5, 8) * k, up: R(2.5, 5) * k, wall: ['#4a4668', '#5a4a52', '#40566a', '#6a5a50', '#4d3f58'][R(5) | 0], roof: R() < 0.72 ? '#c4d1ee' : ['#7a4050', '#4a6a66'][R(2) | 0], lit }); // prettier-ignore
      }
      x += w + R(1, 14);
    }
    for (let x = R(-10, 10); x < 1262; x += R(14, 34)) if (at(x) - 6 > hill(x) && built(x + 9)) streetLamps.push([x, at(x) + 1]); // prettier-ignore
  }
  // and a few climb straight up between them
  for (let x = 60; x < 1200; x += R(120, 210)) for (let y = 412; y > hill(x) + 8; y -= R(9, 15)) streetLamps.push([x + (412 - y) * 0.2, y]); // prettier-ignore
  for (let x = 4; x < 1284; x += R(17, 27)) streetLamps.push([x, 419]); // the road along the shore
  parts.town = TOWN.map(([from, to], i) => {
    const H = 134,
      s = new Sheet(to - from + 40, H, { ss: 1.6 }),
      snow = s.a.createLinearGradient(0, 296, 0, FOOT);
    snow.addColorStop(0, '#39466f');
    snow.addColorStop(1, '#6475a4');
    s.through([1, 0, 0, 1, 20 - from, H - FOOT], () => {
      s.fill(slope, snow, -2, 0, 0.4);
      for (const h of homes) {
        if (h.x + h.w < from - 20 || h.x > to + 20) continue; // each part reaches a little way into the next
        const top = h.y - h.h;
        s.fill(box(h.x, top, h.w, h.h), h.wall, 0, 0, 0.1);
        s.fill(poly([h.x - 1.5, top], [h.x + h.w * 0.25, top - h.up], [h.x + h.w * 0.75, top - h.up], [h.x + h.w + 1.5, top]), h.roof, 1, 0, 0.5); // prettier-ignore
        for (const [u, glow] of h.lit) s.fill(box(h.x + h.w * u, top + h.h * 0.3, h.w * 0.13, h.h * 0.36), DARK, 2, 0, 0, glow); // prettier-ignore
      }
      for (const [x, y] of streetLamps) {
        if (x < from - 40 || x > to + 40) continue;
        const k = near(y),
          pool = s.e.createRadialGradient(x, y - 2, 0, x, y - 2, 17 * k);
        pool.addColorStop(0, 'rgba(255,140,48,.13)');
        pool.addColorStop(1, 'rgba(255,120,40,0)');
        s.e.save();
        s.e.clip(slope);
        s.e.globalCompositeOperation = 'lighter';
        s.e.fillStyle = pool;
        s.e.fillRect(x - 17 * k, y - 2 - 17 * k, 34 * k, 34 * k);
        s.e.restore();
        s.fill(oval(x, y - 5 * k, 1.4 * k), DARK, 3, 0, 0, '#ff9836');
      }
    });
    if (i) fadeIn(s, 40);
    return s;
  });
}
// The low causeway across the mouth of the bay, and the port behind it. Ships steer by those lights, so no tap puts
// them out
function port() {
  const R = dice(43),
    s = (parts.port = new Sheet(1000, 124, { ss: 1.6 })),
    WHITE = '#eaf2ff',
    y0 = 124;
  s.fill(path(`M0 ${y0}L70 ${y0 - 6}Q300 ${y0 - 9} 620 ${y0 - 7}T1000 ${y0 - 8}V${y0}Z`), '#1c2440', 0, 0, 0.3);
  s.line(path(`M66 ${y0 - 7}Q300 ${y0 - 10} 620 ${y0 - 8}T1000 ${y0 - 9}`), 1.6, '#8fa2cc', 1, 0, 0.6);
  // sheds, stacked containers and a cargo ship
  for (const [x, w, h, c] of [[250, 90, 17, '#262e4c'], [352, 60, 13, '#2b3452'], [640, 110, 18, '#262e4c'], [770, 70, 14, '#2e3552']]) { s.fill(box(x, y0 - 8 - h, w, h), c, 2, 0, 0.1, '#141a30'); s.fill(poly([x - 2, y0 - 8 - h], [x + 8, y0 - 14 - h], [x + w - 8, y0 - 14 - h], [x + w + 2, y0 - 8 - h]), '#93a5cd', 3, 0, 0.6); } // prettier-ignore
  for (let i = 0; i < 26; i++) s.fill(box(420 + (i % 13) * 13, y0 - 16 - ((i / 13) | 0) * 7 - (R() < 0.3 ? 7 : 0), 12, 6.4), ['#54303a', '#2f4a62', '#5a4a34', '#3b4152'][R(4) | 0], 3, 0, 0.1, ['#20141a', '#141f2c', '#241e16'][i % 3]); // prettier-ignore
  s.fill(path(`M404 ${y0 - 22}H612L604 ${y0 - 7}H418Z`), '#1a2038', 5, 0, 0.2);
  s.fill(box(566, y0 - 52, 26, 31), '#8d9abc', 5, 0, 0.1);
  s.line(path(`M430 ${y0 - 22}V${y0 - 50}M500 ${y0 - 22}V${y0 - 54}M430 ${y0 - 46}L462 ${y0 - 30}M500 ${y0 - 50}L470 ${y0 - 32}`), 1.8, '#8a98c0', 6, 0, 0.1); // prettier-ignore
  for (let i = 0; i < 8; i++)
    s.fill(box(569 + (i % 4) * 6, y0 - 47 + ((i / 4) | 0) * 9, 3, 3), '#39415e', 7, 0, 0, '#ffdca0');
  // two cranes
  for (const [x, dir] of [
    [350, 1],
    [690, -1]
  ]) {
    s.line(path(`M${x} ${y0 - 8}V${y0 - 74}M${x + 11} ${y0 - 8}V${y0 - 74}`), 2.4, '#8c9ac4', 4, 0, 0.1, '#232c48');
    for (let y = y0 - 16; y > y0 - 72; y -= 11) s.line(path(`M${x} ${y}l11 -11`), 1, '#8c9ac4', 4);
    s.line(path(`M${x - dir * 22 + 5} ${y0 - 74}L${x + dir * 66 + 5} ${y0 - 96}M${x + 5} ${y0 - 74}V${y0 - 94}`), 2.4, '#8c9ac4', 4, 0, 0.2, '#232c48'); // prettier-ignore
  }
  // tall floodlights, in rows of three
  for (const x of [262, 330, 412, 540, 628, 742, 838]) {
    const h = R(36, 50);
    s.line(path(`M${x} ${y0 - 8}v${-h}`), 1.8, '#7f8cb8', 6, 0, 0.2, '#28324e');
    for (const u of [-5, 0, 5]) s.fill(oval(x + u, y0 - 9 - h, 2.6), WHITE, 7, 0, 0, u ? WHITE : '#fff1cf');
  }
  // the lamps along the causeway
  for (let x = 72; x < 1000; x += 29) {
    s.line(path(`M${x} ${y0 - 7}v-13`), 1, '#59648a', 8);
    s.fill(oval(x, y0 - 21, 1.8), WHITE, 9, 0, 0, '#fff0d2');
  }
  s.fill(oval(722, y0 - 30, 2.6), '#ff8070', 9, 0, 0, '#ff3a2a'); // the red harbor light
  s.line(path(`M722 ${y0 - 8}v-20`), 1.6, '#7f8cb8', 8, 0, 0.2, '#28324e');
}
// Scorpius as it stands there at nine in the evening in early July, over the mountains to the northeast. The red
// star is Antares
function scorpius() {
  scorpion = new Sheet(298, 156, { ss: 1.6 });
  // prettier-ignore
  const stars = [[10, 144, 2.2], [15, 116, 2.5], [31, 87, 2], [67, 116, 2], [86, 118, 3.5], [105, 110, 2.1], [158, 75, 2.5], [178, 45, 2], [201, 10, 1.5], [235, 15, 1.7], [276, 34, 2.8], [284, 67, 2], [270, 74, 2.4], [246, 86, 3], [242, 82, 2.2]];
  for (const [x, y, r] of stars) scorpion.fill(oval(x, y, r), '#fff', -990, 0, 0, r === 3.5 ? '#ff9a6a' : '#eef3ff');
}

/* ---------- Things that stand here ---------- */
function buildParts() {
  const R = dice(53);
  parts.shade = shade('#4b5560');
  parts.stones = stones(R);
  parts.tree = spruce(180, 320, 14, 0.55);
  {
    // the little tower on the red roof, with a balcony and a pointed cap
    const s = (parts.tower = new Sheet(120, 250, { ss: 2, snow: 1 }));
    s.fill(box(24, 96, 72, 150), '#d8cfba', 0, 0, 0.05);
    for (let x = 31; x < 96; x += 8) s.ink(path(`M${x} 96V246`), 1, 'rgba(70,50,30,.35)');
    for (const y of [100, 168, 238]) s.fill(box(22, y, 76, 6), '#54382c', 3, 0, 0.4);
    for (const x of [22, 91]) s.fill(box(x, 96, 7, 150), '#54382c', 3);
    s.fill(box(42, 114, 36, 46), '#54382c', 4);
    s.fill(box(46, 118, 28, 38), '#241c1c', 5, 0, 0, '#c9742a');
    s.ink(path('M60 118V156M46 134H74'), 2, '#54382c');
    s.fill(box(14, 172, 92, 6), '#54382c', 12, 0, 0.6);
    for (let x = 17; x < 106; x += 8) s.fill(box(x, 150, 2.6, 24), '#e6dfcd', 12);
    s.fill(box(13, 147, 94, 5), '#e6dfcd', 13, 0, 0.6);
    s.fill(poly([10, 100], [60, 18], [110, 100]), '#a3293a', 8, 0, 0.4);
    for (let i = -5; i < 6; i++) s.ink(path(`M60 20L${60 + i * 9} 99`), 1.2, 'rgba(50,6,16,.45)');
    s.line(path('M60 20V6'), 3, '#54382c', 8);
    s.over.fill(
      path('M60 20Q66 26 78 46Q72 52 70 44Q66 60 60 50Q54 64 49 48Q46 54 42 47Q54 26 60 20Z'),
      SNOW,
      14,
      0,
      0.8
    );
    s.over.fill(
      path('M8 101Q20 82 36 90T66 89T96 88Q108 94 112 101Q100 108 86 103T52 105T22 104Q12 106 8 101Z'),
      SNOW,
      15,
      0,
      0.8
    );
    lip(s, [{ line: [[13, 147], [60, 146], [107, 147]], z: 16, side: 0, sag: 0.2 }], 8, R); // prettier-ignore
  }
  {
    // an iron pillar for letters, with a round cap
    const s = (parts.pillar = new Sheet(70, 130, { ss: 3, snow: 1 }));
    s.fill(box(16, 104, 38, 20, 3), '#1d2027', 0, 0, 0.1);
    s.fill(box(18, 34, 34, 74), '#b3261f', 2, 0, 0.1);
    s.wash(box(18, 34, 8, 74), 'rgba(255,190,170,.16)');
    s.wash(box(42, 34, 10, 74), 'rgba(40,0,10,.28)');
    for (const y of [40, 98]) s.fill(box(16, y, 38, 5, 2), '#8f1d18', 4, 0, 0.4);
    s.fill(path('M10 34Q12 18 35 14Q58 18 60 34Z'), '#8f1d18', 5, 0, 0.5);
    s.fill(box(24, 50, 22, 5, 1), '#2b0807', 6);
    s.fill(box(26, 62, 18, 13, 1), '#d9d2c2', 5);
    s.ink(path('M29 66h12M29 70h8'), 1.2, '#5b4a44');
    s.over.fill(path('M9 34Q8 12 35 5Q62 12 61 34Q54 38 48 33T35 34T21 33Q14 38 9 34Z'), SNOW, 8, 0, 0.8);
  }
  {
    const s = (parts.bench = new Sheet(190, 100, { ss: 2, snow: 1 }));
    for (const x of [22, 156]) {
      s.line(path(`M${x} 96V54L${x - 6} 14`), 6, '#2b303c', 0, 0, 0.1);
      s.line(path(`M${x + 14} 96V58H${x}`), 6, '#2b303c', 6, 0, 0.2);
    }
    for (const y of [18, 31, 44]) s.fill(box(8, y, 166, 9, 2), '#7a5a40', 2, 0, 0.2);
    s.fill(poly([14, 58], [176, 58], [184, 68], [20, 68]), '#8b6849', 8, 0, 0.8);
    lip(s, [{ line: [[9, 18], [90, 16], [173, 18]], z: 6, side: 0, sag: 0.2 }], 8, R); // prettier-ignore
    lip(s, [{ line: [[15, 62], [70, 57], [130, 58], [184, 62]], z: 12, side: 0, sag: 0.4 }], 15, R); // prettier-ignore
  }
  {
    // the lamp by the path: a slim post with a flat round hood
    const s = (parts.lamp = new Sheet(80, 250, { ss: 2 }));
    s.fill(box(36, 40, 8, 206), '#2f3542', 0, 0, 0.1);
    s.fill(box(31, 226, 18, 20, 2), '#2f3542', 1, 0, 0.1);
    s.fill(path('M22 34H58L52 50H28Z'), '#8b8f98', 4, 0, 0, '#ffd9a0');
    s.fill(path('M12 34Q18 20 40 18Q62 20 68 34Z'), '#2f3542', 6, 0, 0.5);
    s.fill(path('M13 31Q14 12 40 10T67 31Q56 24 40 27T13 31Z'), SNOW, 8, 0, 0.8);
  }
  {
    const s = (parts.legs = new Sheet(120, 170, { ss: 1.6 }));
    for (const x of [14, 98]) s.fill(box(x, 6, 9, 164), '#5a5f6b', 0, 0, 0.1);
  }
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#6f5a4a', back: '#4a4038', snow: 9 }, [
    [27, 38, 20, 28, -0.04, '#eae6da', 4], [53, 37, 26, 20, 0.04, '#e6d9a8', 2], [86, 39, 22, 26, 0.03, '#e9e2cf', 3], [115, 38, 22, 24, -0.05, '#d9e2ea', 3],
    [28, 74, 26, 22, 0.05, '#e9e2cf', 2], [60, 66, 20, 30, -0.02, '#d9e2ea', 4], [87, 73, 24, 22, 0.04, '#eae6da', 2], [117, 70, 19, 27, -0.03, '#e6d9a8', 3]
  ]);
  parts.sign = mapBoard({ post: '#4f5663', wood: '#6f5a4a', snow: 9 });
  Object.assign(parts, snowman());
}

/* ---------- The houses ---------- */
// Smooth metal roofs hold snow badly: it has slid down from the ridge, and the bare metal shows above it
function thin(house, R) {
  const c = house.sheet.over.a,
    [top, backTop, right, backRight] = house.shape.slope,
    on = (along, down) => {
      const [ax, ay] = [top[0] + (backTop[0] - top[0]) * along, top[1] + (backTop[1] - top[1]) * along],
        [bx, by] = [right[0] + (backRight[0] - right[0]) * along, right[1] + (backRight[1] - right[1]) * along];
      return [ax + (bx - ax) * down, ay + (by - ay) * down - house.snow * 0.86];
    },
    edge = [];
  for (let u = 0.03, deep = 0.3; u < 0.98; u += R(0.012, 0.045)) {
    if (R() < 0.3) deep = R(0.14, 0.44); // whole sheets of it have gone, so the edge jumps
    edge.push(on(u, deep + R(-0.03, 0.03)));
  }
  c.save();
  c.globalCompositeOperation = 'destination-out';
  edge.reverse();
  const halfway = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; // snow breaks off in round corners
  let d = `M${on(0.02, -0.12)}L${on(0.98, -0.12)}L${edge[0]}`;
  edge.slice(1).forEach((p, i) => (d += `Q${p} ${halfway(p, edge[i + 2] || p)}`));
  c.fill(path(d + 'Z'));
  c.restore();
}
// A tap on the window of the ochre house: a tall glass of hot milk is set on the sill, and a bar of chocolate dives in
const SERVED = 13; // seconds until somebody drinks it
class Kitchen extends House {
  served = 0; // seconds the glass goes on standing there
  constructor(o) {
    super(o);
    const [u, v, w, h] = this.win[0],
      [x, y] = this.pt(u, v + h);
    this.spots.unshift({ box: [x - 5, y - 5, w + 10, h + 14], act: () => this.serve() });
  }
  serve() {
    this.dark = 0;
    this.served ||= SERVED;
    did('submarino');
  }
  // from 0 to 1: how far the glass is out on the sill
  get out() {
    return ease(clamp(Math.min((SERVED - this.served) * 1.6, this.served * 1.6), 0, 1));
  }
  tick(dt) {
    super.tick(dt);
    this.served = Math.max(0, this.served - dt);
  }
  extra() {
    super.extra();
    if (!this.served) return;
    const s = live('glass', 44, 64),
      [u, v, w] = this.win[0],
      t = SERVED - this.served,
      dive = clamp((t - 1.6) / 0.7, 0, 1) ** 2, // the bar falls
      sunk = clamp((t - 2.3) / 1.8, 0, 1), // then goes slowly down
      melted = clamp((t - 4) / 5, 0, 1),
      bar = -18 + dive * 24 + sunk * 22;
    s.clear();
    if (t > 1.4 && sunk < 1) s.fill(box(15, 16 + bar, 10, 17, 1), '#3a1a0c', 2, 0, 0.1);
    const milk = path('M10 20H30L28 57H12Z');
    s.fill(milk, '#f1dfc2', 3, 0, 0.2, 'rgba(255,214,160,.35)');
    s.within(milk, () => {
      if (dive === 1) s.wash(box(15, 16 + bar, 10, 17, 1), `rgba(58,26,12,${0.85 * (1 - melted)})`); // seen through the milk
      for (const [up, a] of [[0, 0.5], [9, 0.45], [19, 0.4]]) s.wash(box(8, 58 - (38 - up) * melted, 24, 40), `rgba(112,58,26,${a * melted})`); // darkest at the bottom
    });
    s.line(path('M8 12L11 58H29L32 12'), 2.2, '#56607c', 4, 0, 0.5);
    s.line(path('M31 24Q41 25 39 36T29 47'), 3, '#56607c', 4, 0, 0.5); // the handle
    draw(s, this.wx(u + w * 0.5), this.y - (v - 6) * this.k + (1 - this.out) * 10 * this.k, { k: this.k * 0.95, px: 20 / 44, py: 60 / 64, sz: this.z + 14, em: 1, al: this.out, fog: 0 }); // prettier-ignore
    if (sunk > 0) smoke(this.wx(u + w * 0.5), this.y - (v + 40) * this.k, this.k * 0.24 * this.out * sunk, 8, 0.7); // once the bar is in
  }
  lights(add, t, fl) {
    super.lights(brighter(add, 0.2 * this.out, 0.6 * this.out), t, fl);
  }
}
function buildHouses() {
  const R = dice(61),
    wood = { walls: boarded, sag: 0.4, banked: 0.7 };
  red = new House({
    ...wood,
    long: true,
    x: 118,
    z: -410,
    w: 396,
    side: 70,
    hh: 122,
    gable: 92,
    door: 176,
    win: [
      [34, 40, 34, 60],
      [92, 40, 34, 60],
      [252, 40, 34, 60],
      [318, 40, 34, 60, 0]
    ],
    snow: 12,
    col: {
      front: '#d8cfba',
      side: '#a49a86',
      trim: '#54382c',
      door: '#5c3426',
      roof: '#9c2738',
      gap: 'rgba(70,50,30,.35)'
    },
    adorn(s, P, z) {
      for (const v of [8, 112]) s.fill(box(...P(0, v), 396, 6), '#54382c', z + 4, 0, 0.3); // dark boards across it
    }
  });
  yellow = new Kitchen({
    ...wood,
    x: 676,
    z: -330,
    w: 214,
    side: 118,
    hh: 106,
    gable: 84,
    door: 128,
    win: [[34, 38, 44, 50]],
    sideWin: [[0.32, 40, 0.34, 42]],
    snow: 11,
    col: {
      front: '#d39a2e',
      side: '#94692a',
      trim: '#ece6d8',
      door: '#ece6d8',
      roof: '#2f6a4c',
      gap: 'rgba(80,44,4,.4)'
    },
    adorn(s, P, z) {
      // a round ornament high in its gable
      const [x, y] = P(107, 142);
      s.fill(oval(x, y, 17), '#ece6d8', z + 5, 0, 0.1);
      s.fill(oval(x, y, 12), '#b9822a', z + 6);
      for (let a = 0; a < Math.PI; a += Math.PI / 4) s.ink(path(`M${x - 12 * Math.cos(a)} ${y - 12 * Math.sin(a)}L${x + 12 * Math.cos(a)} ${y + 12 * Math.sin(a)}`), 2, '#ece6d8'); // prettier-ignore
    }
  });
  houses = [red, yellow];
  for (const h of houses) thin(h, R);
}
function build() {
  mountains();
  townOnTheHill();
  port();
  scorpius();
  buildParts();
  buildHouses();
  const O = standIn(things),
    onShore = { k: 1, up: groundY(-920) - water.y, sink: 0, fog: 0.05, shadow: false, clip: 0 };
  town = parts.town.map((s, i) => {
    const t = O(s, TOWN[i][0] - 20 + s.w / 2, -920, { ...onShore, touch: () => putOut(t) });
    t.solidAt = (x, y) => t.inBox(t.outline(), x, y) && y > hill(x) && x < TOWN[i][1]; // all of it, up to where the next part shows
    return t;
  });
  O(parts.port, 1540, -919, { ...onShore, up: groundY(-919) - water.y });
  O(parts.stones, 960, -611, { k: 1, sink: 28, fog: 0.1, shadow: false, clip: 0 });
  tower = O(parts.tower, red.wx(94), red.z + 4, {
    k: red.k,
    up: 96 * red.k,
    sink: 0,
    solid: 1,
    fog: 0.2,
    shadow: false
  });
  tower.touch = () => red.darken(); // one switch for the whole house
  for (const [x, z, k, flip] of [[66, -500, 0.86, 0], [560, -480, 0.7, 1], [1520, -470, 0.86, 1], [1640, -400, 1, 0]]) O(parts.tree, x, z, { k: k * scaleAt(z), flip, bend: 0.03, sink: 12 }); // prettier-ignore
  lamp = new Flame({ sheet: parts.lamp, x: 1030, z: -210, k: 0.94 * scaleAt(-210), sink: 10, fog: 0.1, high: 176, range: 460, bright: 2.2, color: [1.15, 0.72, 0.36], cast: 1 }); // prettier-ignore
  things.push(lamp);
  bench = O(parts.bench, 1106, -232, { k: 0.86 * scaleAt(-232), sink: 9, solid: 1, fog: 0 });
  pillar = O(parts.pillar, 966, -262, { k: 0.92 * scaleAt(-262), sink: 8, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() }); // prettier-ignore
  const k = 0.86 * scaleAt(-250),
    legs = O(parts.legs, 592, -254, { k, sink: 10, fog: 0, py: 1, solid: 1 });
  O(parts.board, 596, -250, { k, up: 48 * k, sink: 0, solid: 1, fog: 0, shadow: false, touch: () => api.onnotices && api.onnotices() }); // prettier-ignore
  sign = standMap(O, parts.sign, 1660);
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.shade, k: 0.8, py: 0, len: 44, color: [1.5, 0.92, 0.42] }))];
  things.push(...houses);
  feet = [...mapFeet(sign), [lamp, 0], [pillar, 0, 0.7], [bench, -50, 0.6], [bench, 50, 0.6], [legs, -44, 0.5], [legs, 44, 0.5]]; // prettier-ignore
}

/* ---------- Visitors ---------- */
const LOOKS = [
  { coat: '#24506a', coatD: '#1a3a4e', mitten: '#1c1e22', scarf: '#d9a13c', hat: '#a8322a', trouser: '#1f232c' },
  { coat: '#7a2a3c', coatD: '#5a1e2c', mitten: '#22242a', scarf: '#d8d2c0', hat: '#2b3340', trouser: '#22262f' },
  { coat: '#3f5a3a', coatD: '#2d422a', mitten: '#2c2622', scarf: '#c8452e', hat: '#d8d2c0', trouser: '#20232a' }
];
// Ice skates on their laces, on the way home from the rink
function skates(x, y, s) {
  for (const [dx, dy, z] of [
    [-3, 0, 7],
    [6, 3, 9]
  ]) {
    // prettier-ignore
    const [u, v] = [x + dx, y + dy];
    s.ink(path(`M${x} ${y - 30}L${u} ${v - 14}`), 1.4, '#c9ced8');
    s.fill(path(`M${u - 4} ${v - 15}H${u + 3}V${v - 6}L${u + 10} ${v - 4}V${v + 1}H${u - 4}Z`), '#e8e6e0', z, 0, 0.3);
    s.line(path(`M${u - 6} ${v + 5}H${u + 12}`), 1.8, '#b9c6da', z + 1, 0, 0.6);
    s.ink(path(`M${u - 2} ${v + 1}v4M${u + 7} ${v + 1}v4`), 1.4, '#b9c6da');
  }
}
// A night heron: short, thick in the neck, with a black cap and back
const HERON = { back: '#1e2435', wing: '#93a0bc', belly: '#dfe5ef', leg: '#b98a3c' };
function perched(s, t) {
  const x = 72,
    turn = Math.sin(t * 0.9) > 0.8 ? 3 : 0;
  s.fill(path(`M${x - 14} 84L${x - 36} 98L${x - 10} 96Z`), HERON.wing, 0, 0, 0.2, '#1b2338');
  s.fill(
    path(`M${x - 20} 90Q${x - 26} 60 ${x - 2} 48Q${x + 18} 50 ${x + 17} 74Q${x + 10} 96 ${x - 8} 97Z`),
    HERON.belly,
    1,
    0,
    0.3,
    '#232a3c'
  );
  s.fill(
    path(`M${x - 22} 92Q${x - 28} 62 ${x - 6} 52Q${x + 6} 60 ${x - 1} 78Q${x - 8} 94 ${x - 22} 92Z`),
    HERON.wing,
    2,
    0,
    0.3,
    '#1b2338'
  );
  s.fill(
    path(`M${x - 18} 70Q${x - 16} 50 ${x} 44Q${x + 10} 48 ${x + 3} 58Q${x - 6} 64 ${x - 18} 70Z`),
    HERON.back,
    3,
    0,
    0.3
  );
  s.fill(oval(x + 10, 44 + turn, 13, 10), HERON.belly, 3, 0, 0.3, '#232a3c');
  s.fill(path(`M${x - 2} ${44 + turn}Q${x + 2} ${32 + turn} ${x + 14} ${34 + turn}Q${x + 22} ${36 + turn} ${x + 23} ${42 + turn}Q${x + 10} ${40 + turn} ${x - 2} ${44 + turn}Z`), HERON.back, 4, 0, 0.4); // prettier-ignore
  s.fill(path(`M${x + 21} ${40 + turn}L${x + 44} ${47 + turn}L${x + 21} ${48 + turn}Z`), '#15181f', 4, 0, 0.2);
  s.fill(oval(x + 17, 42 + turn, 2.2), '#c23a2a', 5);
  s.ink(path(`M${x - 1} ${40 + turn}Q${x - 16} ${46 + turn} ${x - 22} 58`), 1.6, '#eef2f8'); // the long white feathers of its nape
  for (const d of [-6, 2]) s.ink(path(`M${x + d} 95v13`), 2.6, HERON.leg);
}
function flying(s, t) {
  const beat = Math.sin(t * 6) * 16,
    wing = (y, z, c) => s.fill(path(`M58 58Q44 ${(58 + y) / 2} 46 ${y}Q66 ${y + (y < 58 ? 2 : -2)} 78 ${(y + 58) / 2}L92 60Z`), c, z, 0, 0.2); // prettier-ignore
  wing(22 - beat, 0, '#5d6984');
  s.line(path('M40 62L16 66'), 2.6, HERON.leg, 0); // its feet trail behind
  s.fill(path('M34 60Q52 48 86 51Q104 52 106 58Q100 68 76 69Q50 70 34 60Z'), HERON.belly, 1, 0, 0.3, '#232a3c');
  s.fill(path('M36 59Q56 47 92 51Q98 55 84 57Q58 57 36 59Z'), HERON.back, 2, 0, 0.3);
  s.fill(path('M104 54L128 59L105 62Z'), '#15181f', 2, 0, 0.2);
  wing(94 - beat, 3, '#93a0bc');
}
const heron = () => lands(yellow, [yellow.wx(yellow.w / 2 + 36), (yellow.hh + yellow.gable - 2) * yellow.k], 'heron', perched, flying); // prettier-ignore
// People here have moved whole houses across town, one of them on sledges. This small one has its lamp lit and
// the cat in the window
function movingHouse() {
  const s = live('moving', 470, 200),
    FLOOR = 182;
  const paint = t => {
    const j = Math.sin(t * 5) * 0.6,
      y = v => FLOOR - v + j;
    // two long runners under it, and the beams between
    s.line(path('M14 196H222Q240 195 246 184'), 7, '#8a6a48', 3, 0, 0.4);
    s.line(path('M26 188H226'), 5, '#4a3626', 0, 0, 0.2);
    for (const x of [40, 88, 136, 184]) s.fill(box(x, FLOOR - 1, 13, 13, 2), '#5b432f', 2, 0, 0.2);
    // boards, a door, and a window with its curtains drawn back
    s.fill(box(28, y(84), 184, 84), '#4f7f86', 3, 0, 0.05);
    for (let v = 10; v < 84; v += 9) s.ink(path(`M28 ${y(v)}H212`), 1.1, 'rgba(12,34,40,.45)');
    for (const x of [28, 206]) s.fill(box(x, y(84), 6, 84), '#e6e4dc', 4, 0, 0.1);
    s.fill(box(52, y(62), 32, 62), '#e6e4dc', 4);
    s.fill(box(56, y(58), 24, 58), '#8a3a2c', 5, 0, 0.05);
    s.fill(oval(75, y(28), 2), '#d9b45a', 6);
    s.fill(box(112, y(66), 72, 46, 2), '#e6e4dc', 4);
    s.fill(box(117, y(61), 62, 36), '#ffd58f', 5, 0, 0, '#ffb65c');
    s.fill(path(`M117 ${y(61)}H134Q130 ${y(44)} 117 ${y(36)}ZM179 ${y(61)}H162Q166 ${y(44)} 179 ${y(36)}Z`), '#f1e3c4', 6, 0, 0, '#c98a44'); // prettier-ignore
    s.ink(path(`M148 ${y(61)}V${y(25)}`), 2.6, '#e6e4dc');
    // the cat, which has not been asked about any of this
    s.wash(path(`M154 ${y(25)}Q152 ${y(38)} 158 ${y(41)}L157 ${y(48)}L161 ${y(45)}H165L169 ${y(48)}L168 ${y(41)}Q175 ${y(36)} 173 ${y(25)}Z`), '#1d1a20'); // prettier-ignore
    // a steep tin roof with the snow still on it, and a chimney that has not gone out
    s.fill(box(166, y(142), 15, 32), '#7a4a3a', 2, 0, 0.1);
    s.fill(box(163, y(146), 21, 7, 2), SNOW, 3, 0, 0.8);
    s.fill(poly([12, y(80)], [48, y(130)], [192, y(130)], [228, y(80)]), '#a3293a', 7, 0, 0.4);
    for (let q = 1; q < 14; q++) s.ink(path(`M${12 + q * 15.4} ${y(80)}L${48 + q * 10.3} ${y(130)}`), 1.2, 'rgba(60,8,20,.5)'); // prettier-ignore
    s.fill(path(`M44 ${y(126)}Q52 ${y(139)} 84 ${y(135)}T150 ${y(136)}Q190 ${y(140)} 197 ${y(126)}L207 ${y(112)}Q186 ${y(100)} 170 ${y(110)}T128 ${y(104)}T86 ${y(110)}Q58 ${y(98)} 34 ${y(112)}Z`), SNOW, 9, 0, 0.7); // prettier-ignore
    // the rope, and the neighbors who lean into it. The one in front lights the way
    s.line(path('M242 188Q300 172 424 146'), 3, '#c9b48a', 5, 0, 0.3);
    LOOKS.forEach((look, i) =>
      s.through([0.86, 0, -0.2, 0.86, 262 + i * 62, 79], () =>
        person(s, t * 0.72 + i * 0.6, look, i === 2 ? undefined : () => {})
      )
    );
  };
  const trip = crossing({ sheet: s, paint, z: -548, k: 0.64, speed: 34, hitW: 200, hitH: 130, lamp: [440, 60], glow: [1.25, 0.72, 0.3], reach: 380, tracks: [18, 10, 2, -6, -14], every: 5, tone: 0.8 }); // prettier-ignore
  const [me] = trip.things();
  me.extra = () => smoke(me.x + (me.flip ? 62 : -62) * me.k, me.y - 164 * me.k, me.k, 1);
  return trip;
}
// A gust breaks the mirror in the bay, and it mends itself
const gust = () => ruffle(0.6, () => houses.forEach(h => puff(h.wx(rnd(20, h.w)), (h.hh + h.gable * 0.6) * h.k, h.z, 4, 70, 7, 120))); // prettier-ignore

/* ---------- The sticker, a little tower with the town in its window ---------- */
const sticker = () => {
  const W = '#f4efe3',
    N = '#14224a',
    D = '#54382c',
    R = dice(5),
    lit = [];
  for (const [y, from] of [[520, 250], [500, 250], [480, 250], [460, 262], [440, 290]]) for (let x = from + R(0, 16); x < 250 + (y - 420) * 5.2; x += R(15, 27)) if (x < 748) { lit.push(`<circle cx="${x | 0}" cy="${y}" r="4.2" fill="#ffab4a"/><path d="M${x | 0} ${1068 - y}v${R(12, 30) | 0}" stroke="#ff9836" stroke-width="5" stroke-linecap="round" opacity=".5"/>`); } // prettier-ignore
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><path d="M250 330H750V712H250Z"/></clipPath><linearGradient id="sts" x2="0" y2="1"><stop offset="0" stop-color="#0c1536"/><stop offset="1" stop-color="#3a5796"/></linearGradient></defs>
<path d="M500 52L838 306V340H806V742H880V936H120V742H194V340H162V306Z" fill="#fff" stroke="#fff" stroke-width="46" stroke-linejoin="round"/>
<path d="M206 300H794V752H206Z" fill="${W}"/><path d="M206 300H250V752H206ZM750 300H794V752H750ZM206 712H794V752H206Z" fill="${W}" stroke="${D}" stroke-width="8"/>
<g clip-path="url(#stk)"><path d="M250 330H750V712H250Z" fill="url(#sts)"/>${[
    [290, 356],
    [338, 392],
    [410, 352],
    [560, 350],
    [690, 362],
    [724, 410],
    [650, 398],
    [300, 430]
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#fff6d8"/>`)
    .join('')}<circle cx="612" cy="372" r="5" fill="#ff9a6a"/>
<path d="M250 470L300 428L340 452L392 410L440 444L486 420L524 382L540 356L556 390L590 432L640 462L700 480L750 470V540H250Z" fill="#8ea3d0"/><path d="M540 356L556 390L590 432L640 462L600 476L560 450L548 410ZM392 410L440 444L486 420L470 470L420 466ZM300 428L340 452L330 480L290 470Z" fill="#5d74a8"/><path d="M524 382L540 356L548 410L530 440L500 446ZM300 428L290 470L262 480L250 470ZM392 410L420 466L372 470L352 442Z" fill="#e4ecfa"/>
<path d="M250 430L330 440L450 462L590 496L750 534H250Z" fill="#31406e"/><path d="M250 534H750V712H250Z" fill="#14264f"/><path d="M250 638L330 628L450 606L590 572L750 534H250Z" fill="#22335f"/>${lit.join('')}<path d="M250 531H750V537H250Z" fill="#0d1836"/></g>
<path d="M500 330V712M250 520H750" stroke="${W}" stroke-width="14"/><path d="M250 330H750V712H250Z" fill="none" stroke="${D}" stroke-width="12"/>
<path d="M500 74L822 316H178Z" fill="#a3293a"/>${[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => `<path d="M500 90L${500 + i * 68} 312" stroke="#7d1b2b" stroke-width="5"/>`).join('')}
<path d="M500 60Q540 88 596 140Q574 158 560 138Q544 176 520 146Q498 190 474 150Q452 174 440 142Q420 156 404 140Q458 88 500 60ZM156 318Q190 262 262 282T408 276T560 282T708 274T844 318Q800 346 752 326T620 334T470 328T330 336T214 326T156 318Z" fill="#fff" stroke="#cfdaea" stroke-width="4"/>
<path d="M140 742H860V936H140Z" fill="${N}"/><path d="M160 762H840V916H160Z" fill="none" stroke="#ffab4a" stroke-width="4"/><path d="M206 742Q290 712 380 732T560 726T794 742Z" fill="#fff" stroke="#cfdaea" stroke-width="3"/>
<path d="M196.6 869.8l-5.5-14.1-.6-11.8-2.2-3.2-.3-29.4-3-5.2-5.3-2.8-5.3-4-.2-1.4 .6-1.1 1.8-1 5.2-1.1 11.3 1.2 20-1.2 2.8 .2 3.5 2-.1 3.8-8.7 3.4-6.4 5-1 22.9 1.4 8.6-.4 3.1 1 .7 .1 6.5 4.6 10.3 5.6 8.2 4.1 1.5 1.5 1.7 2.6 1.2 8.3 .4 6-1 5.4-2.2 6.7-4.8 5.2-13.9 1.8-10.2-.7-7.1 1.4-2.4-1-1.9 .8-11.3-.8-8.1-3-5.2-7.6-3.6-6.4-1.6-.9-.9-.1-1.5 4.7-1.7 6.6-.6 2-.8 14.8 .4 4.2-1.7 5.4-.7 3.8 1.1 .4 4.6-2.2 1-9.1 1.6-3 4-2.7 11.7-.9 29.5-4.9 16-1.5 2.9-5.4 6.7-9.7 7.5-2.5 .1-4 1.7-17.3 .4-11.6-3.7-2-2.7-5-3.1zM308 883.4l-11.7-2.5-3.7-3-.9-2.2-.2-3.9 1.7-12.8 1.5-.1 1 .7 9 14.5 5.8 2.5 8.7 1.9 2.4-.1 3.8-2.6 4.2-1.4 4.9-8.3 .3-7-.9-3.3-4.9-5.7-5.2-2.3-5.5-1-2.7-2.4-3.6-.8-3.2-3.4-6.2-3.7-6.8-12.6-.2-7.1 1.9-7.5 3.9-6.7 5-4.3 5.1-.8 5.8-2.3 8.3 .9 8 2 5.9-4 2.8-.4 1.2 3.2-1.2 4 .4 11.9-1.2 3.6-.7 .2-1.1-1.1-8.6-11.3-5.5-2.3-6.8-.6-4.5 .7-3.4 2.6-3.7 7.3-.4 4.4 1.5 5.5 3.9 4.5 18.7 9.3 8.2 5.4 1.7 4.2 3.1 3.9 1.8 5 0 9.9-3.4 7.7-3.1 3-.9 2.6-9.4 5.5-4.1 1.2zM364.4 883.6l-1.9-.9 .7-2.9 9.9-3.2 2.9-3.4 1.1-3.3 .7-14.9-.7-3.6 .5-2-.5-10 .5-9.3-1.8-14.7 .1-8.2-.9-1.8-1.7-1.2-8.6-2.5-.4-1.9 1.5-.7 9.4-.6 9.1 .7 18.8-.4 .5 1-.9 1-7.1 .9-8.2 5.4 1.3 4.4-1.3 6.6 1.6 7 .5 11.3 1.6 1.7 9-.7 16.4 .4 3.2 1 4.7-.7 6.1 .7 2.8-.2 2.4-1.5 1.1-9-.7-5.7 2.2-7.3-.3-4.6-1.8-3-3.7-3.1-10.7-1.7-1.3-1.1 .3-2 3.6-2.1 28 1.7 3.7-.7 6.8 .5 .5 1.3-.6 1.3-2.2 1.1-5.9 1.1-3.8 4-1.1 7.7-1.6 5.9 .4 15.7-.9 6 1.3 4.3-1.5 5.5 .7 2.7-.7 3.8 1.1 4-1 3.3 0 3.3 1 3.8 2.1 2.8 2.3 1.3 8.7 1.2 .8 2.7-.7 1.1-2.9 1.1-7.1 .5-7.7 .1-7.7-1-9.3 1-5.7-.4-1.3-1.5 1.1-2.6 5.5-1.1 1.2-1.3 5.3-2.9 1.5-1.8-.2-8.3 1.6-8.4-.8-11.6-2.9-2-3.6-.9-4.5 1.3-5.4-.9-5.3 2.1-7-1.3-8.4 .8-3.9-.7-1.7-1.3-3.7 2.5-1 2.5 .3 5.9 1.1 5.2-0 6.6-.6 1.7 .9 8.5 1.5 1.9 4 1.2 9.6 .2 1.6 1.9-.4 2.9-1.8 1.3-2.9 .5-5.9-1.5-4.2 .5-11.1-.4-3.7 .3-1.5 1.1zM498.5 869.8l-5.5-14.1-.6-11.8-2.2-3.2-.3-29.4-3-5.2-5.3-2.8-5.3-4-.2-1.4 .9-1.3 6.7-1.9 11.3 1.2 20.1-1.2 2.8 .2 3.4 2 .2 3.2-.5 .8-8.4 3.2-6.4 5-1 22.9 1.3 7.4-.3 4.3 .9 .7 .1 6.5 4.6 10.3 5.7 8.2 4 1.5 1.6 1.7 2.6 1.2 8.2 .4 6-1 5.2-2.1 6.9-4.9 5-13.2 2.1-10.9-.7-7.1 1.3-2.4-1-1.9 .9-11.3-.9-8.1-3-5.2-7.8-3.7-6.2-1.5-.8-.9-.1-1.5 4.7-1.7 6.1-.5 2.5-.9 14.8 .4 4.1-1.7 5.5-.7 3.7 1.1 .4 4.6-2.1 1-9.1 1.6-2 2.1-1.2 2.6-2.6 11 0 14.6-.8 2.4-.4 9.6 .4 2.9-4.7 15.5-1.9 3.6-5.3 6.5-9.7 7.5-2.4 .1-4 1.7-17.4 .4-11.5-3.7-2.4-3-4.6-2.8zM586.2 881.6l1.4-2.2 4.7-1.5 6.3-4.1 3.5-5.3 2.6-6.3 2.2-3.2 4.9-19 4.8-13.6 1.5-9 5.3-9.8 1-4.9 7.1-7.2 1.9-1.2 1.5 .1 1.7 2.1 1.7 4.4 .1 2.7 4.4 16.5 2.1 2.7 3 6.6 2.7 9.8 0 2.6 1.9 5.1 2.4 2.5 .4 3.1 3.9 10.1 .5 4.1 6.2 8.5 3.8 2 6.6 1.7 .9 1.9-.2 2.1-2.8 1.4-10.2-1.1-7.4 0-1.9-.8-10.4 1.3-5.9-.6 .1-3.4 7.4-2.1 1.2-1.9-1.5-14.5-3.1-6.7-1.9-2.2-1.5-.6-6.8 1.4-5.4-1.2-7.7 .2-3.9 2.1-2.7 3.1-1.4 3.3-1.2 9.6 3.5 5.5 8 3.7 .3 2.7-1.7 2.4-3.9 .8-5.4-1.4-4.6 0-5.4 1.1-9.4 .3-3.9-1.5zM618.4 839.2l0 4.1 2.1 1.4 3.3-.6 13.1 .2 2.4-1.6 .2-3.3-3-7-3.2-4.6-2.7-9.4-2.5-3.9-1.5 .6-3.1 6.7-3.3 9.6zM707.3 882.4l-6.8 1.4-12.4 0-2.2-.8-.9-1.6 0-2.1 1.2-1.1 11.7-2.2 2.8-5-.6-5.8 1.4-3-1.4-2.6 1.4-14.4-.7-8.8 1-3.8-1-5.8 .7-6.5-1.4-5-.2-5.7-4.1-3.8-4.4-.8-5.1-2-1.2-1.2-.1-1.7 1-1.3 2-.6 13.9 1 27.7-3 2.1 1.4 0 2.1-6.2 4.7-7.5 1.8-2.4 1.5-.9 1.4 0 9.6 1.3 4.3-1.9 6.2 .3 10.6 1.4 6.4-1.4 6.9 .6 2.8-.2 11.9 1.8 6 4.2 2.8 4.3-.6 4.3 1 1.5 1.7-.1 2.5-1.7 1.8-6.1 1-9.9-.4zM739.8 881.6l1.3-2.2 4.7-1.5 6.4-4.1 3.5-5.3 2-3.6 .5-2.7 2.2-3.1 5-19.1 4.8-13.6 1.4-9 5.3-9.8 1-4.9 7.1-7.2 2-1.2 1.5 .1 1.3 1.5 1.9 4.6 .4 3.4 4.1 14 .1 2.2 2.2 2.7 2.9 6.6 2.8 9.9 .1 2.7 1.8 5 2.3 2.4 .5 3.3 4 10.4 .3 3.6 6.5 8.6 4 2.1 6.3 1.5 .8 1.9-.2 2.1-2.8 1.4-10.2-1.1-7.5 0-1.8-.8-10.5 1.3-5.9-.6 .1-3.4 7.5-2.1 1.2-1.9-1.8-15.5-3.2-6.2-3-2.3-6.8 1.4-5.4-1.2-7.7 .2-3.9 2.1-2.7 3.1-1.4 3.3-1.2 9.6 3.5 5.5 8 3.7 .3 2.7-1.7 2.4-3.9 .8-5.4-1.4-4.6 0-5.5 1.1-9.3 .3-4-1.5zM771.9 839.2l.1 4.1 2.1 1.4 3.3-.6 13 .2 2.5-1.6 .2-3.3-3.1-7.1-3.7-5.7-2.1-8.2-2.5-3.9-1.5 .6-2.5 5z" fill="${W}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'ushuaia',
  name: 'Ushuaia, Argentina',
  picture: 'A yellow house and a long house with a red roof by a dark bay, and the orange lights of a town doubled in the water under sharp white mountains.', // prettier-ignore
  arrival: 'It is July here, the middle of winter.',
  about: {
    text: 'This is the shore of an enclosed bay in Ushuaia, in the south of Argentina. It is a night in July, which is the middle of winter there: south of the equator, summer and winter trade places. This is the home of the Yagán people, who live there now. About the bay:',
    links: [['Photos of Bahía Encerrada', 'https://commons.wikimedia.org/wiki/Category:Bahía_Encerrada']]
  },
  sticker,
  stickerSays: 'A sticker like a little tower with a red roof that says Ushuaia: the orange lights of a town, doubled in a bay under white mountains.', // prettier-ignore
  notices,
  board: { frame: '#6f5a4a', wood: '#4a4038', pin: '#d9822f' },
  focus: 960,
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
    draw(far, 960, 0, { py: 0, sz: -4000, fog: 0.05, em: 1 }); // too far for the lamps on this shore to reach
    draw(scorpion, 1330, 34, { py: 0, sz: -990, fog: 0, em: 1.2 });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
    lamp.lights(add, fl);
  },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    lamp.tick(dt);
    tower.em = 2.4 * red.lit;
    relight(
      dt,
      town.map(part => [part, 2.6])
    );
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.03, 0.036, 0.07];
    m.moon = [0.07, 0.088, 0.15];
    m.fog = [0.026, 0.032, 0.064];
    m.s0 = [0.003, 0.005, 0.02];
    m.s1 = [0.034, 0.04, 0.088];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { carry: skates, glow: 0 }) },
    house: { odds: 3, start: movingHouse },
    heron: { odds: 2.6, start: heron },
    wind: { odds: 1.6, start: gust },
    shed: { odds: 2, start: () => slideOff(houses) },
    star: { odds: 1.6, start: at => shootingStar({ low: 90, ...at }) }
  }
};
