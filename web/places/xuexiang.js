// A forest village in northeast China. Everything special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, clamp, ease, groundY, mix, scaleAt } from '../engine/stage.js';
import { Lamp, Thing, standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { api } from '../engine/engine.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { ridge } from '../kit/hills.js';
import { House, plaster, slideOff } from '../kit/house.js';
import { crossing, live, passer, person, visit } from '../kit/people.js';
import { boardLamp, mapBoard, noticeBoard } from '../kit/props.js';
import { drawStar, shootingStar } from '../kit/sky.js';
import { dice, heap, lip, pile } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { block, cap } from '../kit/solid.js';
import { birch, boughs, sift, spruce } from '../kit/trees.js';
import notices from './xuexiang-notices.js';

let far, feet, home, stall, stallLamp, stumps, pole, board, sign, mail, bough;
let houses = [],
  things = [],
  lamps = [],
  ice = [];
const parts = {};

/* ---------- The lie of the snow ---------- */
const PATHS = [
  [
    [860, 1150],
    [900, 700],
    [890, 420],
    [930, 120],
    [970, -90],
    [945, -300],
    [930, -480],
    [965, -660]
  ],
  [
    [514, -215],
    [560, -110],
    [740, -50],
    [950, -70]
  ],
  [
    [980, -90],
    [1220, -80],
    [1460, -150],
    [1520, -290]
  ]
];
const ground = (x, z) => open(PATHS, x, z) + drifts(houses, x, z) * 1.25 + mounds(feet, x, z);

/* ---------- Lanterns ---------- */
// A plain red globe, slightly flattened, hanging from (x, y)
function globe(s, x, y, k = 1, z = 0) {
  s.through([k, 0, 0, k, x, y], () => {
    s.line(path('M0 0V18'), 2, '#3a2a22', z);
    s.fill(box(-15, 17, 30, 7, 2), '#b98a34', z, 0, 0.4);
    const g = s.e.createRadialGradient(0, 52, 2, 0, 52, 40);
    g.addColorStop(0, '#e0a868');
    g.addColorStop(0.28, '#c8452a');
    g.addColorStop(0.75, '#96180f');
    g.addColorStop(1, '#560906');
    s.fill(oval(0, 52, 39, 30), '#7d150e', z, 0, 0, g);
    for (const w of [8, 22, 33])
      for (const c of [s.a, s.e]) {
        c.strokeStyle = 'rgba(70,4,4,.5)';
        c.lineWidth = 1.5;
        c.stroke(oval(0, 52, w, 30));
      }
    s.fill(box(-15, 80, 30, 7, 2), '#b98a34', z, 0, -0.2);
    for (let i = -5; i <= 5; i++)
      s.ink(path(`M${i * 2.2} 87Q${i * 2.6} 98 ${i * 2.4} 108`), 1.7, i % 2 ? '#d8a63e' : '#a97a24');
    pile(
      s,
      0,
      21,
      25,
      9,
      [
        [1, 0.4],
        [0.7, 0.8]
      ],
      z
    );
  });
}
// A block of ice from a bucket, hollow, with a candle in it
class Ice extends Thing {
  constructor(x, z, k) {
    super({ sheet: parts.ice, x, z, k: scaleAt(z) * k, sink: 9, flat: 1, solid: 1, fog: 0, lit: 1, out: 0 });
    this.touch = () => (this.out = this.out > 0 ? 0 : 20);
  }
  tick(dt) {
    this.out = Math.max(0, this.out - dt);
    this.lit = clamp(this.lit + (this.out > 0 ? -7 : 0.9) * dt, 0.02, 1);
    this.em = 0.8 * this.lit;
  }
  lights(add, fl) {
    const f = fl(this.x, 0.08) * this.lit;
    add(this.x, 40 * this.k, this.z + 16, 210 * this.k, [0.95 * f, 0.5 * f, 0.2 * f]);
  }
}

/* ---------- Build ---------- */
function hills() {
  const R = dice(17);
  far = new Sheet(2080, 340);
  // Rounded hills, wooded to the top
  for (const [y0, pts, color, side, trees, z] of [
    [
      150,
      [
        [240, 96],
        [560, 150],
        [900, 58],
        [1220, 140],
        [1560, 70],
        [2090, 130]
      ],
      '#5f739c',
      -0.3,
      '#41557c',
      -1000
    ],
    [
      226,
      [
        [300, 176],
        [640, 232],
        [1010, 190],
        [1330, 236],
        [1700, 170],
        [2090, 210]
      ],
      '#41557c',
      -0.2,
      '#2b3d5e',
      -980
    ]
  ]) {
    ridge(far, y0, pts, color, side, R);
    const top = x => {
      let [px, py] = [-10, y0];
      for (const [qx, qy] of pts) {
        if (x < qx) return mix(py, qy, ease((x - px) / (qx - px)));
        [px, py] = [qx, qy];
      }
      return y0;
    };
    for (let i = 0; i < 1500; i++) {
      const x = R(2080),
        t = i / 1500,
        y = top(x) + 6 + t * 150,
        h = R(9, 17) + t * 8;
      far.fill(path(`M${x - h * 0.2} ${y}L${x} ${y - h}L${x + h * 0.2} ${y}Z`), trees, z, R(-0.4, 0.4), 0.2);
      if (R() < 0.3) far.fill(oval(x - h * 0.05, y - h * 0.6, h * 0.12, h * 0.1), '#93a6c4', z, -0.2, 0.7);
    }
  }
  for (let x = -5; x < 2090; x += R(5, 11)) {
    const h = R(26, 58) + 10 * Math.sin(x * 0.011);
    far.fill(
      path(
        `M${x - h * 0.2} 312Q${x - h * 0.06} ${312 - h * 0.6} ${x} ${312 - h}Q${x + h * 0.06} ${312 - h * 0.6} ${x + h * 0.2} 312Z`
      ),
      '#182a40',
      -950,
      R(-0.3, 0.3),
      0.2
    );
    for (const up of [0.3, 0.55])
      if (R() < 0.5) far.fill(oval(x + R(-2, 2), 312 - h * up, h * 0.12, h * 0.06), '#93a6c4', -950, 0, 0.7);
  }
}
function buildHouses() {
  const yellow = {
      front: '#c8942c',
      side: '#a27426',
      foot: '#5b5a63',
      post: '#7a4a2c',
      trim: '#74432a',
      door: '#8c3426'
    },
    log = { front: '#85603f', log: '#74523a', side: '#5f442f', end: '#b48a5c', trim: '', door: '#8c3426' };
  // corn drying by the door
  const corn = (s, at, z, u, v, n = 9) => {
    const roll = dice(u + 3);
    for (let i = 0; i < n; i++) {
      const [x, y] = at(u + roll(-7, 7), v - i * 5.4);
      s.line(path(`M${x} ${y}l${roll(-3, 3)} 13`), 6.4, i % 3 ? '#e2a52c' : '#cf8a20', z + 8, roll(-0.4, 0.4), 0.2);
    }
  };
  home = new House({
    x: 250,
    z: -230,
    long: true,
    walls: plaster,
    lattice: true,
    col: yellow,
    w: 400,
    side: 170,
    hh: 152,
    gable: 84,
    door: 288,
    win: [
      [46, 42, 76, 56],
      [166, 42, 76, 56],
      [360, 46, 32, 50]
    ],
    sideWin: [[0.34, 42, 0.3, 46]],
    snow: 38,
    sag: 0.5,
    adorn: (s, at, z) => {
      corn(s, at, z, 347, 96);
      corn(s, at, z, 28, 98, 7);
      const [x, y] = at(276, 92); // dried chilies on a string
      for (let i = 0; i < 9; i++) s.line(path(`M${x} ${y + i * 5}l${i % 2 ? 5 : -5} 8`), 3, '#a8231a', z + 7, 0, 0.3);
    }
  });
  const small = o =>
      new House({
        long: true,
        walls: plaster,
        lattice: true,
        col: yellow,
        hh: 108,
        gable: 58,
        snow: 34,
        sag: 0.6,
        ...o
      }),
    lit = u => (s, at, z) => globe(s, ...at(u, 92), 0.5, z + 10);
  houses = [
    home,
    small({ x: 716, z: -600, w: 210, side: 110, door: 120, win: [[36, 38, 56, 42]], adorn: lit(104) }),
    new House({
      x: 1010,
      z: -700,
      col: log,
      lattice: true,
      w: 180,
      side: 130,
      gable: 54,
      door: 32,
      win: [[104, 42, 50, 42]],
      snow: 32,
      adorn: lit(92)
    }),
    small({ x: 1190, z: -520, w: 230, side: 110, door: 34, win: [[108, 38, 60, 42]], adorn: lit(94) }),
    new House({
      x: 1668,
      z: -310,
      flip: 1,
      col: log,
      lattice: true,
      w: 236,
      side: 180,
      gable: 72,
      door: 152,
      win: [[42, 42, 66, 46]],
      sideWin: [[0.3, 40, 0.3, 42]],
      snow: 38,
      sag: 0.7,
      adorn: (s, at, z) => corn(s, at, z, 134, 96)
    })
  ];
}
// Dark red haws in hard sugar on a bamboo stick, from its foot
function haws(s, x, y, a, z) {
  const c = Math.sin(a),
    d = -Math.cos(a);
  s.line(path(`M${x} ${y}L${x + c * 58} ${y + d * 58}`), 1.8, '#d9b77a', z);
  for (let i = 0; i < 6; i++) {
    const X = x + c * (20 + i * 6.6),
      Y = y + d * (20 + i * 6.6);
    s.fill(oval(X, Y, 4.3), i % 2 ? '#b01c16' : '#98130f', z, 0, 0.3);
    s.wash(oval(X - 1.4, Y - 1.5, 1.1), 'rgba(255,236,220,.85)');
  }
}
// The bundle of straw they stand in
function bundle(s, x, y, z) {
  s.fill(box(x - 13, y - 44, 26, 44, 6), '#c9a35a', z, 0, 0.1);
  for (let i = -5; i <= 5; i++)
    s.ink(path(`M${x + i * 2.3} ${y - 43}V${y - 1}`), 1, i % 2 ? 'rgba(90,60,20,.5)' : 'rgba(255,230,160,.4)');
  s.ink(path(`M${x - 13} ${y - 30}H${x + 13}M${x - 13} ${y - 13}H${x + 13}`), 2.4, '#7a5426');
  for (const [dx, a] of [
    [-9, -0.62],
    [9, 0.62],
    [-6, -0.36],
    [6, 0.36],
    [-3, -0.13],
    [3, 0.13]
  ])
    haws(s, x + dx, y - 36, a, z + 3);
}
function basket(s, x, y, wide, z, fruit) {
  const roll = dice((x + 9) | 0);
  s.fill(
    path(`M${x - wide} ${y - 15}L${x - wide * 0.8} ${y}H${x + wide * 0.8}L${x + wide} ${y - 15}Z`),
    '#8a6238',
    z,
    0,
    0.1
  );
  for (const v of [4, 8, 12]) s.ink(path(`M${x - wide * 0.86} ${y - v}H${x + wide * 0.86}`), 1.3, 'rgba(30,16,6,.55)');
  for (let i = 0; i < 9; i++)
    s.fill(
      oval(
        x + ((i % 5) - 2) * wide * 0.38 + (i > 4 ? wide * 0.19 : 0),
        y - 17 - (i > 4 ? 6 : 0),
        wide * 0.24,
        wide * 0.21
      ),
      fruit[(roll() * fruit.length) | 0],
      z + 1,
      0,
      0.4
    );
}
const PEARS = ['#2a1d1a', '#33231d', '#241a1a'],
  PERSIMMONS = ['#d0641c', '#c2551a', '#dd7a26'];

function buildParts() {
  const R = dice(23);
  {
    const s = (parts.pole = new Sheet(150, 560, { ss: 1.5, snow: 1 }));
    s.fill(path('M43 558L48 40L61 40L66 558Z'), '#6b4a34', 0, 0, 0.05);
    for (let i = 0; i < 20; i++)
      s.ink(path(`M${R(48, 60)} ${R(60, 520)}q2 14 0 ${R(16, 46)}`), 1.1, 'rgba(20,10,5,.4)');
    s.line(path('M55 62H112'), 7, '#5a3e2c', 4, 0, 0.3);
    s.line(path('M60 98L92 64'), 5, '#5a3e2c', 3);
    heap(s, 54, 34, 54, 24);
    s.line(path('M70 55H112'), 8, SNOW, 6, 0, 0.8);
  }
  parts.globe = new Sheet(92, 116, { ss: 2.2 });
  globe(parts.globe, 46, 3);
  {
    // An enamel shade over a bulb, for the stall
    const s = (parts.shade = new Sheet(70, 78, { ss: 2.2 }));
    s.line(path('M35 0V26'), 2, '#2c2a2e', 0);
    s.fill(oval(35, 50, 9, 11), '#8a5a20', 2, 0, 0, '#fff0c4');
    s.fill(path('M10 48Q12 28 28 25H42Q58 28 60 48Z'), '#4d6b5c', 4, 0, 0.4);
    s.line(path('M10 48H60'), 3, '#d7d2c2', 5, 0, 0.2, '#ffb45a');
    s.fill(path('M17 32Q35 12 53 32Q35 26 17 32Z'), SNOW, 6, 0, 0.8);
  }
  {
    const s = (parts.stall = new Sheet(340, 290, { ss: 1.8, snow: 1, side: 14 }));
    for (const x of [62, 268]) block(s, x, 60, 11, 200, 11, '#5e4330', -30);
    for (const x of [30, 236]) block(s, x, 70, 12, 214, 12, '#6b4d37', 0);
    block(s, 30, 196, 216, 78, 48, '#7d573a', 4, 1.6);
    for (let x = 44; x < 240; x += 18) s.ink(path(`M${x} 197V273`), 1.5, 'rgba(20,10,5,.5)');
    s.fill(box(26, 192, 224, 8, 2), '#93683f', 8, 0, 0.4);
    basket(s, 68, 194, 24, 10, PEARS);
    basket(s, 122, 194, 23, 10, PERSIMMONS);
    basket(s, 172, 194, 22, 10, PEARS);
    bundle(s, 222, 196, 12);
    block(s, 26, 60, 232, 11, 60, '#5a4030', 14);
    cap(s, 26, 60, 232, 60, 30, 16, dice(71));
  }
  {
    // Split stakes, close together and none of them the same height
    const s = (parts.stakes = new Sheet(480, 120, { ss: 1.4, snow: 1 }));
    for (const y of [62, 92]) s.line(path(`M2 ${y}H478`), 6, '#4b3728', -4, 0, 0.1);
    for (let x = 8; x < 474; x += R(11, 16)) {
      const top = R(22, 48),
        w = R(6, 9);
      s.fill(
        poly([x, 118], [x + R(-3, 3), top], [x + w, top + R(-3, 3)], [x + w, 118]),
        ['#6a4f3a', '#7a5c42', '#5b4433'][R(3) | 0],
        0,
        R(-0.4, 0.4),
        0.05
      );
      pile(
        s,
        x + w / 2,
        top - 3,
        8.5,
        7.5,
        [
          [1, 0.45],
          [0.6, 0.8]
        ],
        2
      );
    }
  }
  {
    // A gate with a roof of its own
    const s = (parts.gate = new Sheet(236, 270, { ss: 1.6, snow: 1, side: 12 }));
    for (const x of [38, 150]) block(s, x, 84, 15, 184, 15, '#5f4532');
    s.fill(box(30, 96, 144, 11, 2), '#6b4e38', 3, 0, 0.2);
    block(s, 30, 72, 144, 12, 36, '#54402f', 8);
    cap(s, 30, 72, 144, 36, 34, 10, dice(37));
    globe(s, 104, 104, 0.52, 9);
  }
  {
    // Snow builds up on a stump until it is far wider than the stump
    const s = (parts.stump = new Sheet(120, 128, { ss: 1.8, snow: 1 }));
    s.fill(path('M42 126L45 66H76L80 126Z'), '#5a4433', 0, 0, 0.05);
    for (let i = 0; i < 9; i++)
      s.ink(path(`M${R(47, 75)} ${R(70, 84)}v${R(20, 40)}`), 1.4, i % 2 ? 'rgba(20,10,5,.5)' : 'rgba(200,150,110,.25)');
    pile(
      s,
      60,
      48,
      50,
      32,
      [
        [1, 0.25],
        [0.86, 0.5],
        [0.62, 0.74],
        [0.36, 0.9]
      ],
      6,
      16
    );
  }
  {
    const s = (parts.wood = new Sheet(230, 130, { ss: 1.7, snow: 1, side: 16 }));
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 11 - (row % 2); i++) {
        const x = 18 + i * 19 + (row % 2) * 9.5,
          y = 118 - row * 16.5,
          r = R(8, 9.8);
        s.fill(oval(x, y, r), ['#a5794c', '#94683f', '#b38a5b'][R(3) | 0], 0, R(-0.2, 0.2), 0.1);
        s.ink(oval(x, y, r - 1), 2, 'rgba(50,30,16,.75)');
        s.ink(oval(x + 0.6, y, r * 0.45), 0.9, 'rgba(90,56,26,.7)');
      }
    lip(
      s,
      [
        {
          line: [
            [8, 44],
            [218, 44]
          ],
          z: 6,
          side: 0,
          sag: 0.4,
          gap: 40
        }
      ],
      30,
      dice(83)
    );
  }
  {
    // The village's green pillar box, without its writing
    const s = (parts.mail = new Sheet(120, 250, { ss: 2.2, snow: 1 }));
    const tube = (x, w, y, h, color, z) => {
      for (let i = 0; i < 9; i++) {
        const a = -1 + (2 * i) / 9,
          b = -1 + (2 * (i + 1)) / 9;
        s.fill(box(x + a * w, y, (b - a) * w + 0.8, h), color, z, (a + b) / 2.2, 0.05);
      }
    };
    tube(60, 38, 226, 22, '#33745a', 0);
    tube(60, 33, 212, 16, '#3a7d61', 2);
    tube(60, 27, 72, 142, '#3f8768', 4);
    for (const y of [84, 150, 206]) s.line(path(`M33 ${y}Q60 ${y + 5} 87 ${y}`), 2.6, '#c39a43', 7, 0, 0.3);
    s.fill(path('M41 104Q60 109 79 104V114Q60 119 41 114Z'), '#9aa3a8', 8, 0, 0.4);
    s.wash(path('M45 107Q60 111 75 107V111Q60 115 45 111Z'), '#10151a');
    s.fill(path('M54 109L56 134L77 131L74 108Z'), '#f1e6cb', 10, 0, 0.1);
    s.wash(path('M60 114l11 -1l1 11l-11 1z'), '#b5231a');
    s.fill(path('M22 58Q60 70 98 58V68Q60 82 22 68Z'), '#387a5d', 9, 0, 0.1);
    for (let i = -6; i <= 6; i++) s.fill(oval(60 + i * 5.9, 73.5 - (i * i) / 9, 1.8), '#d9b256', 11, 0, 0.3);
    s.fill(oval(60, 58, 38, 9), '#3f8768', 6, 0, 0.8);
    pile(
      s,
      60,
      40,
      41,
      23,
      [
        [1, 0.3],
        [0.84, 0.6],
        [0.55, 0.85]
      ],
      12,
      12
    );
  }
  {
    const s = (parts.ice = new Sheet(84, 92, { ss: 2 })),
      g = s.e.createRadialGradient(42, 58, 3, 42, 56, 42);
    g.addColorStop(0, '#fff2c8');
    g.addColorStop(0.22, '#f0a85c');
    g.addColorStop(0.55, '#6d6a72');
    g.addColorStop(1, '#2f4a66');
    s.fill(path('M16 22L10 88H74L68 22Q42 30 16 22Z'), '#a9cbe0', 0, 0, 0.1, g);
    for (const [x, w] of [
      [20, 3],
      [28, 1.4],
      [61, 2.4]
    ])
      s.line(path(`M${x} 30L${x - 4 + x / 12} 82`), w, '#dff0fa', 1, 0, 0.2, '#e8a860');
    s.fill(oval(42, 22, 26, 7.5), '#c4dfee', 2, 0, 0.7, '#8a5a34');
    s.fill(oval(42, 22.5, 17, 4.4), '#4a3626', 3, 0, 0, '#ffb45a');
    s.fill(path('M42 38Q50 52 42 60Q34 52 42 38Z'), '#ffdf9a', 4, 0, 0, '#fffbe8');
  }
  parts.sign = mapBoard({ post: '#5a4232', wood: '#70503a', snow: 32, sag: 0.7 });
  // prettier-ignore
  parts.board = noticeBoard({ wood: '#3f5a48', back: '#5a4632', snow: 17 }, [
    [27, 38, 25, 34, 0.05, '#f0dfb4', 4], [59, 37, 32, 24, -0.05, '#f6f0e2', 3], [98, 37, 18, 22, 0.08, '#e9b9a6', 1],
    [121, 39, 21, 30, -0.04, '#f0dfb4', 4], [28, 78, 21, 26, -0.08, '#f6f0e2', 3], [56, 66, 24, 39, 0.03, '#f0dfb4', 5],
    [88, 65, 27, 35, -0.03, '#f6f0e2', 4], [121, 76, 19, 27, 0.07, '#e9b9a6', 2]
  ]);
  parts.bough = boughs();
  {
    const s = (parts.moon = new Sheet(300, 300, { ss: 1 })),
      g = s.a.createRadialGradient(150, 150, 20, 150, 150, 148),
      e = s.e.createRadialGradient(150, 150, 20, 150, 150, 148);
    for (const [at, a, c] of [
      [0, 0.5, '#8ea6d6'],
      [0.35, 0.16, '#51689c'],
      [1, 0, '#000']
    ]) {
      g.addColorStop(at, `rgba(255,255,255,${a})`);
      e.addColorStop(at, c);
    }
    s.fill(oval(150, 150, 148), g, 0, 0, 0, e);
    s.fill(oval(150, 150, 21), '#fff', 0, 0, 0, '#f6f0dc');
    for (const [x, y, r] of [
      [143, 144, 6],
      [156, 152, 7],
      [148, 160, 4]
    ])
      s.fill(oval(x, y, r), '#fff', 0, 0, 0, '#d9d6cc');
  }
  Object.assign(parts, snowman());
}
function build() {
  hills();
  buildHouses();
  buildParts();
  const O = standIn(things);
  const trees = [spruce(190, 470, 29, 1.1), spruce(170, 400, 12, 1.2), spruce(230, 560, 51, 1.1)],
    bare = birch(380, 380, 9);
  const T = (x, z, i, k = 1) =>
    O(trees[i], x, z, { k: k * scaleAt(z), sink: 12, sway: 0.002, bend: 0.03, flip: ((x * 7) | 0) % 2 });
  for (const t of [
    [40, -430, 2, 1.1],
    [170, -520, 0],
    [330, -560, 1, 1.1],
    [500, -640, 2],
    [600, -560, 0, 1.05],
    [690, -800, 1],
    [940, -850, 0, 0.9],
    [1160, -820, 2, 0.95],
    [1240, -700, 0],
    [1430, -640, 1, 1.15],
    [1500, -560, 2, 1.1],
    [1690, -520, 0, 1.15],
    [1800, -420, 2, 1.1],
    [1890, -300, 1, 1.2],
    [1760, -700, 1],
    [30, -760, 0],
    [860, -780, 1, 0.8]
  ])
    T(...t);
  O(bare, 1140, -470, { k: 0.66, sink: 12, sway: 0.002, bend: 0.045 });
  const upright = things.filter(t => t.z > -480);
  const fences = [
    O(parts.stakes, 1420, -176, { k: 0.88, sink: 34 }),
    O(parts.stakes, -70, -150, { k: 0.92, sink: 34 }),
    O(parts.stakes, 1168, -432, { k: 0.66, sink: 26 }),
    O(parts.stakes, 722, -432, { k: 0.66, sink: 26, flip: 1 })
  ];
  const gate = O(parts.gate, 948, -432, { k: 0.72, sink: 12 });
  fences.push(O(parts.stakes, 1810, -178, { k: 0.88, sink: 34 }));
  stall = O(parts.stall, 1190, -150, { k: 0.88, sink: 12 });
  const wood = O(parts.wood, 96, -200, { k: 0.88, sink: 14 });
  pole = O(parts.pole, 800, -58, { k: 0.98, sink: 24, solid: 1, fog: 0, px: 55 / 150 });
  stumps = [
    O(parts.stump, 180, 60, { k: 1.05, sink: 14 }),
    O(parts.stump, 300, 150, { k: 0.85, sink: 14 }),
    O(parts.stump, 1790, 150, { k: 1.15, sink: 14 })
  ];
  board = O(parts.board, 0, -57, {
    k: 1,
    px: 163 / 196,
    up: 74,
    sink: 0,
    solid: 1,
    fog: 0,
    touch: () => api.onnotices && api.onnotices()
  });
  sign = O(parts.sign, 1560, 80, {
    sink: 30,
    solid: 1,
    fog: 0,
    flip: 1,
    px: 150 / 326,
    touch: () => api.onmap && api.onmap()
  });
  mail = O(parts.mail, 1360, 60, { sink: 14, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  ice = [new Ice(600, 40, 0.95), new Ice(676, 96, 0.75), new Ice(1130, 60, 0.9)];
  things.push(...ice);
  bough = O(parts.bough, 0, 430, {
    k: 0.95,
    px: 0,
    py: 0,
    clip: 0,
    sway: 0.003,
    bend: 0.035,
    fog: 0,
    flip: 1,
    shadow: false
  });
  things.push(...houses);
  feet = [
    [pole, 0],
    [sign, -61],
    [sign, 63],
    [mail, 0],
    ...ice.map(i => [i, 0, 0.6]),
    [gate, -68],
    [gate, 44],
    [wood, -70],
    [wood, 0],
    [wood, 70],
    ...stumps.map(t => [t, 0]),
    ...upright.map(t => [t, 0])
  ];
  const red = o =>
    new Lamp({
      sheet: parts.globe,
      py: 3 / 116,
      tap: 'swing',
      range: 230,
      len: 52 * o.k,
      grab: 38 * o.k,
      cast: 0,
      ...o
    });
  // A string of lanterns down the pole. Each hangs from the one above it, and only some light the snow, which is plenty
  const string = [];
  for (let i = 0; i < 5; i++) {
    const above = string[i - 1],
      k = 0.68;
    const lamp = red({
      z: -50,
      k,
      color: i === 1 || i === 4 ? [2.7, 0.62, 0.36] : null,
      cast: i === 4 ? 1 : 0,
      at: above ? () => above.along(88 * k) : () => [pole.x + 50, 494 * pole.k - 24]
    });
    if (above) above.next = lamp;
    string.push(lamp);
  }
  lamps = [
    ...string,
    // Under the eaves the windows outshine them, so they light nothing
    ...[143, 259].map((u, i) =>
      red({ z: -196, k: 0.5, color: null, seed: i * 3, at: () => [home.wx(u), 122 * home.k] })
    ),
    (stallLamp = new Lamp({
      sheet: parts.shade,
      z: -128,
      k: 0.95,
      py: 0,
      len: 44,
      grab: 34,
      range: 260,
      color: [2, 1.05, 0.4],
      at: () => [stall.x + (stall.flip ? 28 : -28) * stall.k, 206 * stall.k]
    })),
    new Lamp({
      sheet: parts.shade,
      cast: 0,
      z: 96,
      k: 0.8,
      py: 0,
      len: 38,
      grab: 32,
      range: 190,
      color: [1.6, 0.85, 0.34],
      at: () => boardLamp(sign)
    })
  ];
}

/* ---------- Visitors ---------- */
// Padded coats, most of them long, and knit hats, as people wear there now
const LOOKS = [
  {
    long: 1,
    coat: '#34343c',
    coatD: '#26262d',
    mitten: '#5a2a2a',
    scarf: '#9a3b34',
    hat: '#4a4a52',
    trouser: '#1f2026'
  },
  {
    long: 1,
    coat: '#cfc8ba',
    coatD: '#aaa294',
    mitten: '#3a3a44',
    scarf: '#5b6f86',
    hat: '#c9b48a',
    trouser: '#2a2b33'
  },
  {
    long: 1,
    coat: '#6a4358',
    coatD: '#523344',
    mitten: '#2e2b33',
    scarf: '#c7bba4',
    hat: '#8a5a70',
    trouser: '#25262d'
  },
  { coat: '#3f5667', coatD: '#30434f', mitten: '#2a2a30', scarf: '#b98a4a', hat: '#2f3a44', trouser: '#24252b' }
];
const any = list => list[(Math.random() * list.length) | 0];
// A basket of frozen pears for the neighbors
function pears(x, y, s) {
  s.line(path(`M${x - 13} ${y - 4}Q${x} ${y - 40} ${x + 13} ${y - 4}`), 2.4, '#7a5632', 7);
  basket(s, x, y + 10, 15, 7, PEARS);
}
// Someone pulls a small sled, with a load on it
function sled(name, load, lamp) {
  const s = live(name, 330, 176),
    look = any(LOOKS),
    y = 170;
  const paint = t => {
    s.line(path(`M150 ${y - 14}Q196 ${y - 34} 240 ${y - 66}`), 1.8, '#a08a62', 1);
    s.through([1, 0, 0, 1, 186, y - 140], () => person(s, t, look, () => {}));
    s.line(path(`M30 ${y - 3}H132Q150 ${y - 3} 152 ${y - 20}`), 5, '#8d7862', 0, 0, 0.2);
    for (const x of [48, 116]) s.line(path(`M${x} ${y - 4}V${y - 18}`), 4, '#6b5846', 0);
    s.fill(box(26, y - 24, 120, 8, 2), '#9a7a52', 2, 0, 0.5);
    load(s, y - 24, t);
  };
  return crossing({ sheet: s, paint, z: -20, k: 0.94, speed: 58, hitW: 150, hitH: 120, lamp, steps: 86 });
}
const seller = () =>
  sled(
    'seller',
    (s, y, t) => {
      bundle(s, 74, y, 3);
      globe(s, 128, y - 52 + Math.sin(t * 5) * 1.2, 0.42, 6);
      s.line(path(`M118 ${y}V${y - 54}H128`), 3, '#5a3e2c', 5);
    },
    [128, 54]
  );
const child = () =>
  sled('child', (s, y) => {
    s.fill(path(`M50 ${y}Q46 ${y - 40} 72 ${y - 42}Q96 ${y - 40} 98 ${y}Z`), '#b5452f', 3, 0, 0.2);
    for (const v of [12, 24, 35]) s.ink(path(`M50 ${y - v}Q74 ${y - v + 5} 97 ${y - v}`), 1.3, 'rgba(0,0,0,.3)');
    s.line(path(`M88 ${y - 6}L112 ${y - 4}`), 11, '#2c3340', 4, 0, 0.2);
    s.line(path(`M84 ${y - 30}Q98 ${y - 22} 106 ${y - 14}`), 8, '#8f3524', 5, 0.2, 0.2);
    s.fill(oval(76, y - 52, 11, 11.5), '#d9a17c', 4, 0.2, 0, '#3a2012');
    s.wash(oval(83, y - 53, 1.4), '#20150f');
    s.fill(
      path(`M63 ${y - 52}Q62 ${y - 70} 78 ${y - 69}Q90 ${y - 68} 89 ${y - 55}Q76 ${y - 60} 63 ${y - 52}Z`),
      '#e0b04a',
      6,
      0,
      0.4
    );
    s.fill(oval(76, y - 71, 5), '#f0e6d2', 6, 0, 0.5);
    s.fill(path(`M60 ${y - 43}Q76 ${y - 34} 90 ${y - 43}V${y - 37}Q76 ${y - 28} 60 ${y - 37}Z`), '#3f6a7a', 6, 0, 0.2);
  });
// A roe deer in its gray winter coat. The bucks have no antlers in December
function roe(s, still, ph) {
  const y = 104,
    c = '#8a7a6a',
    up = still ? -7 : 0,
    leg = (x, p, z) => {
      const a = still ? 0 : Math.sin(ph + p) * 11;
      s.line(path(`M${x} ${y - 40}Q${x + a * 0.2} ${y - 22} ${x + a} ${y - 2}`), 4, z ? '#6a5a4c' : '#4c4038', z);
    };
  leg(46, 0, 0);
  leg(80, 2.6, 0);
  s.fill(
    path(
      `M34 ${y - 56}Q56 ${y - 66} 84 ${y - 60}L92 ${y - 50}Q88 ${y - 34} 72 ${y - 34}Q50 ${y - 30} 36 ${y - 38}Q30 ${y - 46} 34 ${y - 56}Z`
    ),
    c,
    1,
    0,
    0.3
  );
  s.fill(oval(36, y - 48, 6, 9), '#efe9dc', 2, -0.5, 0.2);
  s.fill(
    path(`M78 ${y - 60}Q90 ${y - 78 + up} 92 ${y - 86 + up}L102 ${y - 82 + up}Q100 ${y - 62} 90 ${y - 46}Z`),
    c,
    2,
    0.2,
    0.2
  );
  s.fill(
    path(
      `M90 ${y - 90 + up}Q100 ${y - 94 + up} 108 ${y - 86 + up}L116 ${y - 80 + up}Q114 ${y - 75 + up} 104 ${y - 76 + up}Q94 ${y - 77 + up} 90 ${y - 84 + up}Z`
    ),
    c,
    3,
    0.2,
    0.3
  );
  for (const x of [91, 98])
    s.fill(
      path(
        `M${x} ${y - 89 + up}Q${x - 6} ${y - 100 + up} ${x - 3} ${y - 105 + up}Q${x + 4} ${y - 98 + up} ${x + 4} ${y - 90 + up}Z`
      ),
      '#75665a',
      3,
      0,
      0.3
    );
  s.wash(oval(115, y - 79 + up, 2.2), '#15100d');
  s.wash(oval(103, y - 85 + up, 1.5), '#15100d');
  leg(42, 2.6, 3);
  leg(84, 0, 3);
}
const deer = () =>
  passer({ sheet: live('roe', 130, 110), paint: roe, z: -440, k: 0.76, hitW: 56, hitH: 90, speed: 62 });

/* ---------- The sticker, a luggage label in the shape of a lantern ---------- */
const sticker = () => {
  const C = '#f8e8c4',
    R = '#b3261d',
    G = '#e0a53c',
    spruce = (x, y, h, c = '#153a44') =>
      [0, 1, 2, 3]
        .map(i => {
          const top = y - h * (1 - i * 0.2),
            low = top + h * 0.38,
            w = h * (0.1 + i * 0.055);
          return `<path d="M${x} ${top}L${x + w} ${low}H${x - w}Z" fill="${c}"/><path d="M${x} ${top}L${x + w * 0.7} ${top + h * 0.26}Q${x + w * 0.2} ${top + h * 0.16} ${x - w * 0.6} ${top + h * 0.24}Z" fill="#eaf2f7"/>`;
        })
        .join(''),
    mushroom = (x, y, w) =>
      `<path d="M${x - w * 0.24} ${y}V${y - w * 0.6}H${x + w * 0.24}V${y}Z" fill="#4c3426"/><ellipse cx="${x}" cy="${y - w * 0.72}" rx="${w * 0.72}" ry="${w * 0.4}" fill="#c3d6e6"/><ellipse cx="${x}" cy="${y - w * 0.8}" rx="${w * 0.68}" ry="${w * 0.32}" fill="#fafcfd"/>`,
    globe = (x, y, r) =>
      `<path d="M${x} ${y - r * 1.5}V${y + r * 1.1}" stroke="${G}" stroke-width="${r * 0.12}"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="#d8301f"/><path d="M${x - r * 0.5} ${y - r * 0.7}Q${x - r * 0.8} ${y} ${x - r * 0.5} ${y + r * 0.7}M${x + r * 0.5} ${y - r * 0.7}Q${x + r * 0.8} ${y} ${x + r * 0.5} ${y + r * 0.7}M${x} ${y - r * 0.8}V${y + r * 0.8}" fill="none" stroke="#8d1711" stroke-width="${r * 0.07}"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.42}" ry="${r * 0.36}" fill="#ffd98a" opacity=".85"/><path d="M${x - r * 0.42} ${y - r * 0.82}h${r * 0.84}v${r * 0.18}h${-r * 0.84}zM${x - r * 0.42} ${y + r * 0.66}h${r * 0.84}v${r * 0.18}h${-r * 0.84}z" fill="${G}"/><path d="M${x - r * 0.2} ${y + r * 0.84}v${r * 0.7}M${x} ${y + r * 0.84}v${r * 0.8}M${x + r * 0.2} ${y + r * 0.84}v${r * 0.7}" stroke="${G}" stroke-width="${r * 0.1}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400"><defs><clipPath id="stk"><ellipse cx="500" cy="470" rx="376" ry="296"/></clipPath><linearGradient id="stn" x2="0" y2="1"><stop offset="0" stop-color="#0c1c42"/><stop offset=".7" stop-color="#2b4f8a"/></linearGradient><radialGradient id="stp"><stop offset="0" stop-color="#ff8f7c" stop-opacity=".8"/><stop offset="1" stop-color="#ff8f7c" stop-opacity="0"/></radialGradient></defs>
<g fill="#fff" stroke="#fff" stroke-width="44" stroke-linejoin="round"><ellipse cx="500" cy="470" rx="462" ry="380"/><path d="M340 62H660V130H340ZM340 812H660V880H340ZM404 880H596V962H404Z"/></g>
<ellipse cx="500" cy="470" rx="462" ry="380" fill="${R}"/>
<g fill="none" stroke="#861510" stroke-width="5"><ellipse cx="500" cy="470" rx="230" ry="380"/><ellipse cx="500" cy="470" rx="372" ry="380"/><path d="M500 90V850"/></g>
<g fill="${G}"><path d="M340 62H660V118H340ZM340 822H660V880H340Z"/><path d="M404 880H596V962H404Z" fill="#c98a28"/></g><path d="M340 78H660M340 102H660M340 838H660M340 864H660" stroke="#8a5a17" stroke-width="4"/><path d="M420 880V962M436 880V962M452 880V962M468 880V962M484 880V962M500 880V962M516 880V962M532 880V962M548 880V962M564 880V962M580 880V962" stroke="#f0c668" stroke-width="5"/>
<path d="M88 470A412 337 0 0 1 912 470A412 337 0 0 1 88 470Z" fill="none" stroke="${R}" stroke-width="74"/><ellipse cx="500" cy="470" rx="452" ry="370" fill="none" stroke="${G}" stroke-width="5"/><ellipse cx="500" cy="470" rx="382" ry="302" fill="${C}"/>
<g clip-path="url(#stk)"><path d="M120 160H880V780H120Z" fill="url(#stn)"/><circle cx="716" cy="262" r="34" fill="#f4f1dc"/><circle cx="716" cy="262" r="60" fill="#f4f1dc" opacity=".14"/>
<g fill="${C}"><circle cx="300" cy="280" r="4"/><circle cx="400" cy="232" r="3"/><circle cx="470" cy="270" r="4"/><circle cx="560" cy="216" r="3"/><circle cx="610" cy="290" r="3"/><circle cx="800" cy="350" r="4"/><circle cx="240" cy="360" r="3"/><circle cx="360" cy="330" r="3"/></g>
<path d="M120 440Q230 340 370 400Q520 300 660 392Q780 340 890 430V560H120Z" fill="#25477a"/><path d="M120 480Q260 420 400 452Q560 400 700 448Q800 430 890 470V600H120Z" fill="#35609a"/>
<path d="M120 520Q400 490 890 520V780H120Z" fill="#c9dcec"/>${spruce(196, 548, 150)}${spruce(262, 536, 108, '#1d4853')}${spruce(806, 552, 160)}${spruce(752, 534, 104, '#1d4853')}
<g><path d="M310 594V478H600V594Z" fill="#e5a72e"/><path d="M600 594V478L650 420L700 478V580Z" fill="#b97d1e"/><path d="M330 500h84v58h-84zM436 500h64v58h-64z" fill="#ffe9a6" stroke="#6b3d1c" stroke-width="6"/><path d="M358 500v58M386 500v58M330 529h84M468 500v58M436 529h64" stroke="#6b3d1c" stroke-width="4"/><path d="M526 494h50v100h-50z" fill="#9c2a1e" stroke="#6b3d1c" stroke-width="5"/><path d="M632 508h36v42l-36 4z" fill="#ffe9a6" stroke="#6b3d1c" stroke-width="5"/><path d="M587 486q12 10 0 22q12 10 0 22q12 8 0 20" fill="none" stroke="#f2c64a" stroke-width="9"/>
<path d="M286 470Q262 520 292 528Q316 524 330 500Q400 520 470 504Q540 516 598 498Q624 540 640 470L650 440L676 484Q700 538 722 510Q734 486 708 452L664 372Q650 356 628 360H372Q350 360 338 378Z" fill="#dbe8f2"/><path d="M294 462L342 376Q352 360 374 360H630Q648 360 640 380L604 470Q596 486 570 482Q500 492 440 484Q370 494 312 484Q286 482 294 462Z" fill="#fbfdfe"/><path d="M420 366v-34h38v34z" fill="#7a4632"/><path d="M412 338q2 -26 27 -26t27 26q-26 10 -54 0z" fill="#fbfdfe"/></g>
<path d="M120 600Q330 572 520 594T890 590V780H120Z" fill="#f3f8fb"/><path d="M320 598L280 650H520L500 598Z" fill="#ffdf96" opacity=".6"/><ellipse cx="668" cy="640" rx="170" ry="62" fill="url(#stp)"/>
<path d="M748 636V432H672" fill="none" stroke="#5a2a1c" stroke-width="13" stroke-linejoin="round"/><path d="M664 428q2 -18 48 -18t48 18q-48 10 -96 0z" fill="#fbfdfe"/>${globe(692, 506, 46)}${mushroom(236, 640, 62)}</g>
<path d="M34 618H966L934 682L966 746H34L66 682Z" fill="#fff" stroke="#fff" stroke-width="26" stroke-linejoin="round"/><path d="M34 618H966L934 682L966 746H34L66 682Z" fill="#17473c"/><path d="M58 632H942L917 682L942 732H58L83 682Z" fill="none" stroke="${G}" stroke-width="4"/>
<g fill="${C}"><path d="M160.7 714.7Q158.2 714.7 158.2 712.3Q158.2 710.5 160.9 708.2Q163.3 705.9 164.8 703.8Q164.8 703.8 181.6 679.4L157 628.3H189.1L203.6 658.6L216.3 640.4Q219.8 635.2 221.5 630.7Q222.8 627.7 225.1 627.7Q227.4 627.7 227.4 630.3Q227.4 631.7 224.3 636.4L206.1 663.7L230.3 714H198.4L184.1 684.6L168.6 706.9Q164 713.3 162.2 714.3Q161.4 714.7 160.7 714.7ZM325.9 630.9 325.5 638.4V674.6Q325.5 692.5 315.2 703.7Q304.7 715.2 287.3 715.2Q268.6 715.2 258.2 703.5Q248.5 692.7 248.5 676V628.3H279.4V710Q284.1 710.7 289.7 710.7Q295.3 710.7 301.1 708.4Q306.9 706.2 311.2 701.4Q320.7 691.1 320.8 671.3V638.5Q320.8 636.7 320.5 634.2Q320.3 631.7 320.3 630.8Q320.3 627.7 323.2 627.7Q325.9 627.7 325.9 630.9ZM404.5 708.8Q407.6 708.8 407.6 711.2Q407.6 712.3 406.3 713.2Q405 714 401.7 714H350.4V628.3Q374.3 628.3 398.1 628.3L403.1 628.1Q407.6 628.1 407.6 630.8Q407.6 631.8 406.9 632.7Q406.1 633.6 405.1 633.6Q403.6 633.6 401.8 633.2Q399.2 632.7 394.7 632.7H381.3V651.2H392.3Q392.3 651.2 399.8 650.8Q401.1 650.8 402 651.5Q403 652.1 403 653.3Q403 655.8 399.6 655.8L397 655.8Q395 655.6 393.6 655.6H381.3V709.6H394.7Q399.2 709.6 401 709.2Q403.3 708.8 404.5 708.8ZM426 714.7Q423.6 714.7 423.6 712.3Q423.6 710.5 426.2 708.2Q428.6 705.9 430.2 703.8Q430.2 703.8 446.9 679.4L422.3 628.3H454.4L469 658.6L481.6 640.4Q485.1 635.2 486.8 630.7Q488.2 627.7 490.5 627.7Q492.8 627.7 492.8 630.3Q492.8 631.7 489.6 636.4L471.4 663.7L495.7 714H463.7L449.5 684.6L434 706.9Q429.4 713.3 427.5 714.3Q426.8 714.7 426 714.7ZM514.7 628.3H545.6V714H514.7ZM587 703.2Q576 703.2 571.9 703L570.2 707.2Q569.4 709 568.7 710.9Q567.3 714.7 564.8 714.7Q563.7 714.7 562.9 713.9Q562.2 713.2 562.2 712.4Q562.2 711.1 563.4 709.5Q565.2 706.9 566.9 702.8Q561.7 702.3 561.7 699.8Q561.7 697.2 564.7 697.2Q566.5 697.2 568.9 697.8L599.2 624.5L640.6 714H609L604 703.2ZM573.8 698.3Q579.7 698.8 584.3 698.8H602L586.9 666.2ZM665.4 705.3 665.6 711.4Q665.6 713 664.7 713.8Q663.9 714.7 662.7 714.7Q661.5 714.7 660.7 713.9Q659.9 713.1 659.9 712.2Q659.9 711.2 660.1 710.4Q660.3 709.6 660.4 708.6Q660.7 706.8 660.7 699.8V624.5L726.5 676.6V640.6Q726.5 636.4 726.2 634.7Q725.9 631.8 725.9 630.7Q725.9 627.7 728.5 627.7Q729.6 627.7 730.5 628.4Q731.5 629.1 731.5 630.5V632.6L731.2 641.4V717.3L665.4 665.7ZM830.8 709.6 830.9 705.4V695.8Q822.3 710.1 805.7 713.9Q800.4 715.2 793.4 715.2Q786.4 715.2 779 712.2Q771.5 709.3 765.9 703.8Q753.5 691.8 753.5 672.3Q753.5 653.6 766.6 640.6Q780.2 627.2 800.8 627.2Q811.2 627.2 819.6 631.1Q824.8 633.4 826.9 635.4Q829 637.3 829 638.5Q829 639.7 828.3 640.6Q827.5 641.4 826.2 641.4Q824.9 641.4 823.4 640Q818.7 635.9 815.2 634.6Q811.6 633.4 809.5 632.8Q807.4 632.3 805.7 632Q803.1 631.7 799.5 631.7Q795.9 631.7 792.9 632.3V710.6Q793.6 710.7 794.2 710.7H795.5Q813.4 710.7 824.6 697Q828.4 692.4 830.9 686V680.2Q830.9 680.2 830.6 674.8Q830.6 671.6 833.1 671.6Q834.5 671.6 835.2 672.4Q835.9 673.3 835.9 674.6L835.5 679.6V702.1L835.9 711.5Q835.9 713 835.1 713.8Q834.3 714.7 833.2 714.7Q830.5 714.7 830.5 711.9Q830.5 711.2 830.8 709.6Z"/><path d="M217.1 202.5 233.4 227 228.6 230.2 222 220.3 211 227.6 217.7 237.5 212.8 240.7 196.5 216.2 201.3 213 207.9 222.9 218.9 215.6 212.3 205.7ZM232.3 193.3 249.8 183.4 252.6 188.3 240.1 195.3 243.2 200.8 254.2 194.6 257 199.4 246 205.6 249.1 211.2 262 203.9 264.8 208.8 246.8 218.9ZM264.3 176 269.5 173.5 282.5 199.9 277.3 202.5ZM285.1 166.2 290.4 163.9 299.7 185.8 312.5 180.4 314.7 185.6 296.6 193.3ZM321.3 167.2Q320.3 164.3 320.6 161.3Q320.8 158.4 322.1 155.7Q323.4 153.1 325.5 151.1Q327.7 149.1 330.7 148.1Q333.6 147.1 336.6 147.4Q339.5 147.6 342.2 148.9Q344.9 150.3 346.8 152.5Q348.8 154.7 349.8 157.5Q350.8 160.5 350.6 163.4Q350.3 166.4 349 169Q347.7 171.6 345.5 173.6Q343.2 175.6 340.3 176.6Q337.4 177.6 334.4 177.3Q331.5 177.1 328.9 175.8Q326.3 174.5 324.3 172.3Q322.3 170.1 321.3 167.2ZM327 165.2Q327.6 167.1 328.8 168.5Q330 169.9 331.7 170.7Q333.3 171.5 335.1 171.7Q336.9 171.8 338.7 171.2Q340.5 170.6 341.8 169.4Q343.1 168.2 343.8 166.6Q344.6 165 344.7 163.1Q344.8 161.3 344.1 159.5Q343.5 157.6 342.3 156.2Q341.1 154.8 339.5 153.9Q337.9 153.1 336.1 152.9Q334.3 152.8 332.5 153.4Q330.7 154 329.4 155.2Q328.1 156.4 327.3 158Q326.5 159.7 326.5 161.5Q326.4 163.3 327 165.2ZM393.7 162.5 367.2 148.3 369.1 148.8 373.5 166.2 367.8 167.6 360.5 137.9 360.7 137.9 386.7 152.2 385.3 151.9 380.8 134.1 386.5 132.7 393.8 162.5ZM432 151.5Q431.5 152.2 430.5 152.9Q429.5 153.7 428.1 154.4Q426.8 155.1 425.3 155.6Q423.9 156.2 422.5 156.4Q419 156.9 416 156.4Q412.9 155.8 410.6 154.2Q408.3 152.7 406.8 150.3Q405.3 147.9 404.9 144.8Q404.2 140.9 404.9 137.7Q405.7 134.6 407.4 132.3Q409.2 130 411.7 128.6Q414.3 127.2 417.2 126.8Q420 126.3 422.5 126.5Q424.9 126.8 426.7 127.4L425.7 133Q424.9 132.8 423.7 132.6Q422.4 132.4 421.1 132.3Q419.9 132.2 418.9 132.4Q416.6 132.8 414.8 133.7Q413.1 134.6 412.1 135.9Q411 137.3 410.7 139.2Q410.3 141 410.7 143.4Q411 145.4 412 147Q413 148.5 414.4 149.4Q415.9 150.3 417.8 150.7Q419.6 151 421.8 150.6Q423 150.4 424 150.1Q425 149.7 425.6 149.2L425.1 145.7L420 146.5L419.1 141L430 139.2ZM454.7 145.8Q455.1 149.6 453.8 152.5Q452.6 155.4 450 157.1Q447.5 158.8 444 159.3L443.4 153.6Q446.1 153.2 447.7 151.5Q449.2 149.9 448.9 146.3L446.6 123.3L452.4 122.7ZM469.3 121.4 475.1 121.1 476.6 150.5 470.9 150.8ZM488.9 149.9 502.3 119.4 502.7 119.4 515.8 150.1 509.1 150 500.7 128.5 504.9 125.6 494.6 150ZM498.1 139.3 506.9 139.4 508.9 144.3 496.2 144.2ZM554.2 154 533.7 132.1 535.3 133.2 533.9 151.1 528.1 150.6 530.6 120.1 530.8 120.1 551 142 549.7 141.3 551.1 123 556.9 123.5 554.4 154ZM594 155.8Q593.4 156.2 592.2 156.6Q591 157 589.5 157.3Q588 157.5 586.4 157.5Q584.9 157.6 583.6 157.4Q580 156.8 577.3 155.3Q574.7 153.7 573 151.5Q571.3 149.3 570.6 146.6Q570 143.9 570.5 140.8Q571.1 136.8 572.8 134.1Q574.5 131.3 576.9 129.7Q579.3 128.1 582.2 127.6Q585 127.1 588 127.6Q590.8 128.1 593 129.1Q595.2 130.1 596.7 131.2L594 136.3Q593.3 135.7 592.2 135.2Q591.1 134.6 589.9 134.1Q588.7 133.6 587.8 133.5Q585.4 133.1 583.5 133.4Q581.6 133.7 580.1 134.7Q578.7 135.6 577.8 137.3Q576.9 138.9 576.5 141.3Q576.1 143.3 576.6 145.1Q577 146.8 578.1 148.2Q579.2 149.6 580.9 150.4Q582.5 151.3 584.7 151.7Q585.9 151.9 586.9 151.9Q588 151.9 588.8 151.6L589.3 148.1L584.3 147.2L585.2 141.7L596.1 143.5ZM612.2 159.2Q610.9 161 609.6 162.9Q608.3 164.7 607 166.6L602.6 165.6Q603.8 163.7 605 161.9Q606.3 160 607.5 158.1ZM665.6 175.5Q665 175.8 663.6 176Q662.1 176.3 660.2 176.2Q658.2 176.1 656.1 175.4Q652.8 174.2 650.5 172.3Q648.3 170.3 647.1 167.8Q645.9 165.2 645.8 162.4Q645.7 159.6 646.6 156.7Q647.6 153.5 649.4 151.2Q651.3 148.8 653.7 147.5Q656.2 146.1 659 145.9Q661.9 145.6 664.9 146.6Q667.7 147.5 669.6 149Q671.6 150.4 672.7 151.8L668.8 156.3Q668.1 155.2 666.8 154Q665.4 152.7 663.4 152Q661.8 151.5 660.1 151.7Q658.4 151.9 656.9 152.7Q655.4 153.6 654.2 155Q653 156.4 652.4 158.3Q651.8 160.3 651.8 162.2Q651.9 164 652.6 165.6Q653.3 167.2 654.6 168.3Q656 169.4 657.9 170.1Q660.2 170.8 662 170.6Q663.8 170.4 664.9 169.9ZM711.9 164.7 700.7 192 695.4 189.8 699.9 178.7 687.7 173.7 683.2 184.8 677.8 182.6 689 155.4 694.4 157.6 689.9 168.5 702 173.5 706.5 162.5ZM727.7 172.1 732.9 174.6 720.1 201.1 714.9 198.6ZM756.4 222.1 746.9 193.6 747.9 195.3 739.2 211 734.1 208.1 749.1 181.5 749.3 181.6 758.5 209.8 757.6 208.7 766.5 192.6 771.6 195.5 756.5 222.2ZM767.6 227.6 795.7 209.6 796 209.8 789.9 242.6 784.3 238.9 789.3 216.3 794.4 216.2 772.3 230.8ZM781.1 223.9 788.4 228.8 787.4 234 776.9 226.9Z"/><path d="M324.4 770.5 328.3 771.9 322.6 788.2 332.1 791.6 330.7 795.4 317.3 790.7ZM345.5 791.8Q345.2 792.8 345.5 793.9Q345.8 794.9 346.6 795.8Q347.4 796.6 348.5 797Q349.8 797.3 350.9 797.1Q352.1 796.8 352.9 796.1Q353.7 795.4 354 794.4L357.9 781.5L361.9 782.7L358 795.7Q357.3 797.9 355.7 799.3Q354.1 800.7 351.9 801.1Q349.7 801.6 347.4 800.9Q345.1 800.2 343.5 798.6Q341.9 797.1 341.3 795Q340.8 793 341.4 790.7L345.3 777.7L349.3 778.9ZM365.5 805.8 370.6 784.2 370.7 784.2 378.3 803.3 376.6 802.5 392 789.3 392 789.3 386.8 810.9 382.8 810 385.7 797.6 385.5 799.8 376.1 808.1 376 808 371.2 796.3 372.3 794.6 369.4 806.8ZM401.2 792 405.3 792.8 401.3 813.8 397.2 813ZM440.7 810.8Q440.8 809.4 441.6 808.4Q442.3 807.4 443.5 806.9Q444.6 806.3 445.9 806.5Q447.3 806.6 448.3 807.4Q449.3 808.1 449.8 809.3Q450.3 810.4 450.2 811.8Q450.1 813.1 449.3 814.1Q448.5 815.1 447.4 815.6Q446.3 816.1 444.9 816Q443.6 815.9 442.6 815.1Q441.6 814.4 441.1 813.2Q440.6 812.1 440.7 810.8ZM485.7 818.7 485.7 818.6 498.1 803.6 498.1 803.6 498 815.6 500.3 815.6 500.2 818.8 498 818.8 497.9 823 493.7 823 493.7 818.8ZM494 812.8 491.7 815.7 491.3 815.5 493.8 815.6 493.8 812.6ZM506.5 818.8 506.5 818.8 518.4 803.2 518.4 803.2 518.7 815.3 521 815.2 521.1 818.4 518.8 818.5 518.9 822.7 514.7 822.8 514.6 818.6ZM514.6 812.6 512.5 815.6 512.1 815.5 514.5 815.4 514.4 812.4ZM527 805.7Q527 804.8 527.4 804Q527.8 803.2 528.6 802.7Q529.3 802.2 530.3 802.2Q531.2 802.1 532 802.5Q532.8 802.9 533.3 803.7Q533.8 804.4 533.8 805.3Q533.9 806.2 533.5 807Q533.1 807.9 532.3 808.3Q531.6 808.8 530.7 808.9Q529.7 809 528.9 808.6Q528.1 808.1 527.6 807.4Q527.1 806.6 527 805.7ZM530.6 806.8Q531 806.7 531.4 806.4Q531.7 806 531.7 805.5Q531.7 805 531.3 804.7Q530.9 804.3 530.4 804.4Q529.9 804.4 529.6 804.8Q529.3 805.1 529.3 805.6Q529.3 806.1 529.7 806.5Q530.1 806.8 530.6 806.8ZM562.5 820.3 545 807.3 546.3 807.9 547.7 820.9 543.4 821.3 541.2 799.2 541.4 799.2 558.6 812.1 557.6 811.8 556.2 798.6 560.4 798.2 562.6 820.3ZM596.4 794.6 602.1 793.5 605.8 812.4 601.7 813.2 598.7 798.3 597.2 798.6ZM614.9 810.5Q616.3 808.3 617.5 806.3Q618.7 804.2 619.6 802.4Q620.6 800.6 621 798.9Q621.4 797.3 621.1 796Q620.9 795.4 620.6 794.9Q620.3 794.5 619.8 794.3Q619.4 794 618.8 794Q618.2 793.9 617.6 794Q616.9 794.2 616.5 794.5Q616 794.8 615.7 795.2Q615.5 795.6 615.4 796Q615.3 796.4 615.4 796.8Q615.6 797.7 616 798.3Q616.5 798.9 617.1 799.4L615.2 802.2Q614.2 802 613.4 801.2Q612.6 800.4 612.1 799.5Q611.6 798.5 611.4 797.8Q611 796.3 611.6 794.7Q612.1 793.1 613.5 791.8Q615 790.5 617.4 789.9Q619.3 789.5 620.9 790Q622.6 790.5 623.7 791.8Q624.9 793 625.2 794.6Q625.5 795.9 625.4 797.2Q625.3 798.5 624.9 799.8Q624.5 801.1 623.9 802.4Q623.2 803.7 622.6 805.1L620.6 805L627.5 803.4L628.5 807.3ZM633.5 799.6Q633.1 798.1 633.3 797Q633.6 795.8 634.2 795Q634.7 794.1 635.3 793.5Q634.5 793.1 633.9 792.5Q633.2 791.9 632.9 790.7Q632.5 789.4 633 788.2Q633.4 787.1 634.5 786.2Q635.5 785.3 637 784.9Q638.4 784.5 639.8 784.7Q641.2 784.9 642.2 785.6Q643.2 786.3 643.5 787.5Q643.9 788.9 643.6 789.7Q643.3 790.6 642.9 791.4Q643.6 791.7 644.6 792.1Q645.5 792.6 646.3 793.4Q647.1 794.3 647.5 795.7Q648 797.3 647.4 799Q646.9 800.7 645.6 802Q644.2 803.3 642.2 803.9Q640.1 804.5 638.3 804Q636.5 803.6 635.2 802.4Q633.9 801.2 633.5 799.6ZM637.6 798.3Q637.8 799.1 638.4 799.7Q639 800.2 639.7 800.5Q640.5 800.7 641.3 800.5Q642.1 800.2 642.6 799.7Q643.2 799.1 643.4 798.3Q643.6 797.5 643.4 796.7Q643.2 795.8 642.6 795.3Q642.1 794.7 641.3 794.5Q640.6 794.3 639.8 794.4Q639 794.6 638.4 795.2Q637.8 795.8 637.6 796.6Q637.3 797.4 637.6 798.3ZM637 790.1Q637.1 790.6 637.7 790.9Q638.3 791.2 638.8 791.1Q639.3 790.9 639.6 790.4Q639.9 789.9 639.8 789.3Q639.6 788.7 639.1 788.4Q638.5 788.1 638 788.3Q637.5 788.4 637.1 789Q636.8 789.5 637 790.1ZM650 784.1Q649.8 783.2 650 782.4Q650.2 781.5 650.8 780.8Q651.4 780.2 652.3 779.9Q653.2 779.6 654.1 779.8Q654.9 780 655.6 780.6Q656.2 781.2 656.5 782.1Q656.8 783 656.6 783.9Q656.4 784.7 655.8 785.4Q655.2 786 654.3 786.3Q653.4 786.6 652.5 786.4Q651.7 786.2 651 785.6Q650.3 785 650 784.1ZM653.7 784.3Q654.2 784.1 654.4 783.7Q654.7 783.2 654.5 782.8Q654.4 782.3 653.9 782.1Q653.5 781.8 653 782Q652.5 782.1 652.3 782.6Q652.1 783 652.2 783.5Q652.4 784 652.8 784.2Q653.2 784.4 653.7 784.3ZM662.6 775.1 676.4 770.3 677.7 774.1 667.9 777.6 669.4 781.9 678.1 778.8 679.4 782.6 670.8 785.7 672.3 790 682.5 786.5 683.8 790.3 669.7 795.3Z"/></g></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'xuexiang',
  name: 'Xuexiang, China',
  picture: 'A forest village under deep snow at night, with red lanterns hanging from a pole.',
  about: {
    text: 'Xuexiang means “snow village”. It is a forest farm in Heilongjiang. To see more of it, start here:',
    links: [['Photos of Xuexiang', 'https://commons.wikimedia.org/wiki/Category:Xuexiang']]
  },
  sticker,
  notices,
  board: { frame: '#2c4a3a', wood: '#5a4632', pin: '#c9962e' },
  focus: 820,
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
    at(pole, n ? 0.5 : 0.46, -58, v.w > v.h * 2 ? 0.86 : 1.02); // shorter where there is little sky, clear of the buttons
    board.x = pole.x - 2;
    at(stall, n ? 0.72 : 0.7, n ? -300 : -150, n ? 1.05 : 1);
    stall.flip = n ? 1 : 0; // the haws on the side nobody stands in front of
    at(mail, n ? 0.255 : 0.605, n ? 110 : 40, 0.98);
    Object.assign(stallLamp, { z: stall.z + 22, k: stall.k * 1.08, len: stall.k * 50 });
    at(stumps[2], 0.985, -30, 1.15);
    at(sign, n ? 0.87 : 0.89, n ? 60 : 90, n ? 0.86 : 1.02);
    at(ice[0], n ? 0.12 : 0.34, n ? 200 : 150, 0.95);
    at(ice[1], n ? 0.27 : 0.4, n ? 262 : 90, 0.75);
    at(ice[2], n ? 0.6 : 0.665, n ? 220 : 120, 0.95);
    // in a tall view there is only sky up there, and a bough would hang from nothing
    bough.x = v.x + v.w + (n ? 3000 : 40);
    bough.up = groundY(430) - v.y + 26;
  },
  backdrop() {
    draw(parts.moon, this.moon.x, this.moon.y, { px: 0.5, py: 0.5, em: 2, fog: 0, z: -1000 });
    drawStar();
    draw(far, 960, 180, { py: 0, sz: -1000, fog: 0.5 });
  },
  lights(add, t, fl) {
    for (const h of houses) h.lights(add, t, fl);
    for (const i of ice) i.lights(add, fl);
  },
  moon: { x: 1130, y: 190 },
  mood(m, t, dt) {
    for (const h of houses) h.tick(dt);
    for (const i of ice) i.tick(dt);
    m.aurora = 0;
    m.aur = [0, 0, 0];
    m.amb = [0.021, 0.031, 0.076];
    m.moon = [0.03, 0.042, 0.088];
    m.fog = [0.016, 0.028, 0.07];
    m.s0 = [0.0035, 0.008, 0.036];
    m.s1 = [0.022, 0.042, 0.115];
  },
  sky: () => 'star',
  events: {
    walk: { odds: 5, start: from => visit(houses, LOOKS, from, { carry: pears, glow: 0 }) },
    seller: { odds: 3, start: seller },
    child: { odds: 3, start: child },
    deer: { odds: 2, start: deer },
    shed: { odds: 2.4, start: () => slideOff(houses) },
    tree: { odds: 1.6, start: () => sift(things) },
    star: { odds: 1.2, start: shootingStar }
  }
};
