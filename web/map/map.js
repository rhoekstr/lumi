// The old paper map. Add a place with a line in P, a picture in PIC and its file in places/. P is the only list of places.
import { LAND } from './land.js';
import { SOUTH } from './south.js';

// name, where, longitude, latitude, picture x, y, lit by, who passes through
export const P = [
  [
    'inari',
    'Inari',
    'Finnish Lapland',
    27,
    68.9,
    668,
    -6,
    'Candles inside snow lanterns, cabin windows, the northern lights',
    'A reindeer sleigh, a fox, neighbors popping next door'
  ],
  [
    'reine',
    'Reine',
    'Lofoten, Norway',
    13.1,
    67.9,
    556,
    14,
    'Warm windows doubled in the water, and the northern lights',
    'Someone rowing home with a lantern, and an otter'
  ],
  [
    'york',
    'York',
    'England',
    -1.1,
    54,
    474,
    76,
    'Old gas lanterns by the Minster',
    'A lamplighter, a horse-drawn cab, and a dog out for a walk'
  ],
  [
    'rothenburg',
    'Rothenburg',
    'Germany',
    10.2,
    49.4,
    508,
    152,
    'Iron lanterns, and candles behind small panes',
    'The night watchman with his horn and lantern, and a cat'
  ],
  [
    'wengen',
    'Wengen',
    'Switzerland',
    7.9,
    46.6,
    438,
    214,
    'Chalet windows up the mountainside, and a fir full of lights',
    'Sledges with torches, and the cog train'
  ],
  [
    'zakopane',
    'Zakopane',
    'Poland',
    20,
    49.3,
    786,
    148,
    'Warm windows, and the lights of a town far below',
    'A horse-drawn sleigh with torches, and a deer'
  ],
  [
    'suzdal',
    'Suzdal',
    'Russia',
    40.4,
    56.4,
    772,
    66,
    'Lamps behind carved wooden windows',
    'A troika, three horses abreast'
  ],
  [
    'goreme',
    'Göreme',
    'Cappadocia, Turkey',
    34.8,
    38.6,
    716,
    240,
    'Oil lamps in rooms cut from rock',
    'A donkey loaded with firewood'
  ],
  ['imlil', 'Imlil', 'High Atlas, Morocco', -7.9, 31.1, 478, 306, 'A brass lantern full of holes', 'A mule and its driver'],
  [
    'semonkong',
    'Semonkong',
    'Lesotho',
    28.1,
    -29.8,
    742,
    462,
    'One switch for the whole town, and then the stars',
    'Friends on their way home from night school'
  ],
  [
    'khovsgol',
    'Khövsgöl',
    'Mongolia',
    100.2,
    50.4,
    872,
    62,
    'Lamps in felt gers, under a sky full of stars',
    'A rider, and a very large dog'
  ],
  [
    'xuexiang',
    'Xuexiang',
    'Heilongjiang, China',
    128.4,
    44.5,
    980,
    70,
    'Strings of red lanterns under deep roof snow',
    'A seller of candied hawthorn'
  ],
  [
    'bukchon',
    'Bukchon',
    'Seoul, South Korea',
    127,
    37.6,
    1092,
    262,
    'Red and blue silk lanterns',
    'Friends with a box of wedding gifts'
  ],
  [
    'ginzan',
    'Ginzan Onsen',
    'Yamagata, Japan',
    140.5,
    38.6,
    1106,
    144,
    'Gas lamps along the river',
    'Guests in long coats, and a raccoon dog'
  ],
  ['srinagar', 'Srinagar', 'Kashmir', 74.8, 34.1, 786, 292, 'Lamps on the houseboats', 'A shikara, and a friend with an apple'],
  ['namche', 'Namche Bazaar', 'Nepal', 86.7, 27.8, 862, 352, 'A bowl of lit windows', 'A zopkyok with a bell, on its way home'],
  [
    'ilulissat',
    'Ilulissat',
    'Greenland',
    -51.1,
    69.2,
    430,
    -4,
    'Orange paper stars in the windows, and the northern lights',
    'A raven, and a small boat between the icebergs'
  ],
  [
    'quebec',
    'Québec City',
    'Canada',
    -71.2,
    46.8,
    246,
    92,
    'Golden hoops of lights over the slide, and globe lamps',
    'A toboggan, going too fast, and an owl'
  ],
  [
    'woodstock',
    'Woodstock',
    'Vermont, USA',
    -72.5,
    43.6,
    244,
    200,
    'A covered bridge, village lamps and a star on the hill',
    'A neighbor crossing the bridge, a deer'
  ],
  [
    'capeevans',
    'Cape Evans',
    'Antarctica',
    166.4,
    -77.6,
    176,
    578,
    'A hut window and candles on a homemade tree, under the southern lights',
    'Sledge dogs, and someone out on ski with a lantern'
  ],
  [
    'ushuaia',
    'Ushuaia',
    'Argentina',
    -68.3,
    -54.8,
    432,
    540,
    'A whole town of lights, doubled in the bay',
    'A whole house on sledges, and a night heron'
  ],
  [
    'naseby',
    'Naseby',
    'Aotearoa New Zealand',
    170.15,
    -45.02,
    1132,
    426,
    'One kerosene lamp, and a pointed window across the ice',
    'Curlers with brooms on their shoulders, and a lamplighter'
  ],
  [
    'lonquimay',
    'Lonquimay',
    'Chile',
    -71.37,
    -38.45,
    470,
    452,
    'A kitchen window hung with strings of seeds',
    'Someone on horseback, and a neighbor on round snowshoes'
  ],
  [
    'kiandra',
    'Kiandra',
    'Australia',
    148.5,
    -35.87,
    1010,
    408,
    'A tunnel of light through the snow to a hotel door',
    'The postman on skis, and a wallaby'
  ]
];
const X = l => ((l + 170) / 360) * 1200,
  Y = a => ((82 - a) / 140) * 600;
// The sheet ends below Cape Horn, so what lies beyond 60 south is in a small round map of its own, seen from above
const POLE = [243, 500, 59];
const pin = (l, a) => {
  if (a > -60) return [X(l), Y(a)];
  const m = ((90 + a) / 30) * POLE[2],
    t = (l * Math.PI) / 180;
  return [POLE[0] + m * Math.sin(t), POLE[1] - m * Math.cos(t)];
};
/* small pictures: 60 across, centre 0,0, ground at 12 */
const W = '#ffc766',
  S = '#e9eef6';
const win = (x, y, w = 4, h = 5, c = W) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const hut = (x, y, w, h, r, c, t = '') =>
  `<path d="M${x} ${y}v-${h}l${w / 2} -${r}l${w / 2} ${r}v${h}z" fill="${c}"/><path d="M${x - 3} ${y - h + 2}L${x + w / 2} ${y - h - r}L${x + w + 3} ${y - h + 2}" fill="none" stroke="${S}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>${win(x + w / 2 - 2.5, y - h + 1)}${t}`;
const mt = (d, c = '#8fa3c0') => `<path d="${d}" fill="${c}"/>`;
const tree = (x, y, h) =>
  `<path d="M${x - h * 0.28} ${y}L${x} ${y - h}L${x + h * 0.28} ${y}z" fill="#1f3f3a"/><path d="M${x - h * 0.13} ${y - h * 0.5}L${x} ${y - h}L${x + h * 0.1} ${y - h * 0.55}z" fill="${S}"/>`;
const glow = (x, y, r = 9, c = '#ffb347') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity=".28"/><circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="#ffe3a0"/>`;
const lamp = (x, y, h) =>
  `<path d="M${x} ${y}v-${h}" stroke="#14151b" stroke-width="1.8"/>${glow(x, y - h - 2, 10)}<path d="M${x - 3} ${y - h - 5}h6l-1 6h-4z" fill="#ffd98a" stroke="#14151b" stroke-width=".9"/>`;
const PIC = {
  kiandra:
    mt('M-30 -2Q-12 -8 4 -8T30 -14V12H-30z', '#aebbdf') +
    `<path d="M-30 14V-1H30V14z" fill="#6c768c"/><path d="M-24 -1V6M-16 -1V6M-8 -1V6M0 -1V6M8 -1V6M16 -1V6M24 -1V6" stroke="#4d566c" stroke-width="1.200"/><path d="M-30 -1Q0 -7 30 -2V1Q0 -2 -30 2z" fill="${S}"/>` +
    `<path d="M-30 6Q-10 3 4 5T30 5V31H-30z" fill="${S}"/><path d="M-9 24V14Q-9 6 0 6T9 14V24z" fill="#d98a38"/><path d="M-5 22V11H5V22z" fill="#ffe3a0"/><path d="M-9 24H9L15 31H-15z" fill="#ffd9a0"/>` +
    `<path d="M-14 26L-13 4M14 26L13 4" stroke="#a8733c" stroke-width="2.200" stroke-linecap="round"/>`,
  lonquimay:
    mt('M-30 4L-20 -8L-12 -1L-2 -12L10 0L18 -6L30 4V12H-30z', '#b9c6e4') +
    `<path d="M-26 18V4h28v14z" fill="#5fa39e"/><path d="M-30 5L-20 -6H-4L6 5z" fill="${S}"/><path d="M-30 5H6" stroke="#7c3438" stroke-width="1.600"/>` +
    win(-22, 8, 8, 6) +
    `<path d="M-9 18V8h5v10z" fill="#6d5f78"/><path d="M17 18V-14" stroke="#5a4c48" stroke-width="2.600"/>` +
    `<path d="M4 -8Q17 -2 30 -8Q24 -1 17 -1T4 -8zM6 -14Q17 -8 28 -14Q22 -8 17 -7T6 -14zM9 -20Q17 -15 25 -20Q21 -14 17 -14T9 -20z" fill="#234638"/><path d="M6 -9Q17 -4 28 -9M8 -15Q17 -10 26 -15M10 -21Q17 -17 24 -21" fill="none" stroke="${S}" stroke-width="1.800"/>`,
  naseby:
    mt('M-30 -2Q-14 -10 0 -6T30 -9V12H-30z', '#a9b8dc') +
    `<path d="M-24 14V-1h3v-3h4l4 -5l4 5h4v3h3v15z" fill="#b9b096"/>${win(-21, 4)}${win(-9, 4)}<path d="M-15 14V5h4v9z" fill="#3c3a44"/><path d="M-8 31L4 8H13L30 31z" fill="#22335a"/>` +
    `<path d="M4 25q0 -5 5 -5h8q5 0 5 5t-5 5h-8q-5 0 -5 -5z" fill="#9aa0b2"/><path d="M13 20v-4h6" fill="none" stroke="#d8a748" stroke-width="2.200" stroke-linecap="round"/>` +
    lamp(22, 13, 16),
  capeevans:
    `<path d="M-30 -8Q-14 -20 2 -13T30 -18V-26Q12 -22 0 -25T-30 -20z" fill="#5fc79a" opacity=".6"/>` +
    mt('M-30 6Q-12 0 -2 -11Q2 -14 6 -11Q14 -3 30 2V12H-30z') +
    `<path d="M-20 18V6l9 -6h20l12 6v12z" fill="#8a6a44"/><path d="M-23 7l10 -8h21l14 8" fill="none" stroke="${S}" stroke-width="3.200" stroke-linejoin="round"/>` +
    win(-14, 8) +
    win(-4, 8) +
    `<path d="M8 18V9h6v9z" fill="#4a3522"/><path d="M3 -1v-7" stroke="#2a2c38" stroke-width="2.400"/>`,
  inari:
    `<path d="M-30 -14Q-14 -28 2 -16T30 -22V-12Q14 -6 0 -9T-30 -4z" fill="#3fc98a" opacity=".7"/>` +
    tree(-19, 12, 22) +
    hut(-9, 12, 19, 10, 9, '#8c3426') +
    `<g fill="#ffd9a0"><circle cx="15" cy="13" r="3"/><circle cx="21" cy="13" r="3"/><circle cx="18" cy="8" r="3"/></g>` +
    glow(18, 11, 10),
  ilulissat:
    `<rect x="-30" y="2" width="60" height="16" fill="#17304a"/><path d="M-4 4L4 -18L9 -26L14 -14L20 -11L27 4zM-30 4l5 -6l9 -1l5 7z" fill="#a9c0e2"/><path d="M9 -26L14 -14L11 4L4 4zM20 -11L27 4H18z" fill="#6d8abb"/><path d="M-30 17Q0 10 30 17V31H-30z" fill="${W}"/>` +
    hut(-17, 22, 20, 12, 10, '#d9ae34') +
    `<path d="M-7 11.5l1.3 3.2l3.3 -.7l-2 2.7l2 2.7l-3.3 -.7l-1.3 3.2l-1.3 -3.2l-3.3 .7l2 -2.7l-2 -2.7l3.3 .7z" fill="#ff7a1e"/>`,
  reine:
    mt('M-30 6L-12 -24L-2 -8L10 -26L30 4z', '#7389ab') +
    `<rect x="-30" y="7" width="60" height="24" fill="#17304a"/>` +
    hut(-20, 8, 13, 8, 6, '#a5342a') +
    hut(-3, 8, 13, 8, 6, '#a5342a') +
    `<path d="M-15 12v9M4 12v9" stroke="${W}" stroke-width="2" opacity=".6"/><path d="M10 15h15l-3 5h-10zM17 15v-4h5v4z" fill="#dfe3e8"/>`,
  york:
    `<path d="M-30 12v-30l7 -7l7 7v30z" fill="#4a3c3c"/><path d="M12 12v-26l8 -8l10 8v26z" fill="#54433e"/><path d="M-3 12v-20l5 -12l5 12v20z" fill="#3a3f52"/>` +
    win(-25, -12) +
    win(-25, -2) +
    win(17, -8) +
    win(17, 2) +
    lamp(-9, 14, 20),
  rothenburg:
    hut(
      -24,
      12,
      17,
      16,
      12,
      '#e4d5b0',
      '<path d="M-24 -2h17M-24 6h17M-15.500 12v-26M-24 12l8 -8M-7 12l-8 -8" stroke="#5a3322" stroke-width="1.500"/>'
    ) +
    `<path d="M-1 12v-14h23v14z" fill="#dd9d44"/><path d="M-5 -1Q7 -8 10 -27Q14 -8 26 -1z" fill="#8c3426"/><path d="M-5 -1Q3 -5 7 -13h7Q17 -5 26 -1z" fill="${S}"/><path d="M-9 12v-28h8.500v28z" fill="#c98534"/><path d="M-10.500 -16h11.500q0 -5 -5.750 -9q-5.750 4 -5.750 9z" fill="#4f8f78"/><circle cx="-4.750" cy="-10" r="2.200" fill="${W}"/>` +
    win(4, 3, 4, 4) +
    win(13, 3, 4, 4),
  wengen:
    mt('M-30 12L-10 -26L4 -6L14 -20L30 8V12z') +
    `<path d="M-10 -26L-16 -14L-10 -17L-5 -12z" fill="${S}"/><path d="M-2 4L26 -3" stroke="#ffcf7a" stroke-width="2.600" stroke-dasharray="2.200 1.800"/>` +
    hut(-22, 14, 18, 8, 6, '#6b4327'),
  zakopane: tree(-21, 12, 20) + tree(21, 12, 24) + hut(-11, 12, 23, 6, 17, '#6b4327', win(-2, -7, 4, 4)),
  suzdal:
    `<path d="M8 12v-16h12v16z" fill="#dfe3ea"/><path d="M14 -24q9 9 6 14q-2 5 -6 6q-4 -1 -6 -6q-3 -5 6 -14z" fill="#2f5a9a"/><path d="M14 -24v-5M12 -27h4" stroke="#e0b84a" stroke-width="1.400"/>` +
    hut(
      -24,
      12,
      24,
      11,
      9,
      '#4a6f78',
      '<rect x="-20" y="2" width="5" height="6" fill="#ffc766" stroke="#f1efe6" stroke-width="1.400"/><rect x="-8" y="2" width="5" height="6" fill="#ffc766" stroke="#f1efe6" stroke-width="1.400"/>'
    ),
  goreme:
    [
      [-12, 19, 33],
      [5, 24, 44]
    ]
      .map(
        ([x, w, h]) =>
          `<path d="M${x} 14Q${x + w * 0.3} ${14 - h * 0.4} ${x + w * 0.38} ${17 - h}q${w * 0.12} -5 ${w * 0.24} 0Q${x + w * 0.7} ${14 - h * 0.4} ${x + w} 14z" fill="#c4a27e"/><path d="M${x + w * 0.36} ${20 - h}q${w * 0.14} -9 ${w * 0.28} 0q-${w * 0.14} 4 -${w * 0.28} 0z" fill="${S}"/>`
      )
      .join('') +
    `<path d="M-6 14v-6a3.500 3.500 0 0 1 7 0v6z" fill="#2fa3b8"/><path d="M13 -13h2M17 -13h2M13 -10h2M17 -10h2" stroke="#3a2c30" stroke-width="1.600"/><path d="M-30 14v-13h16v13z" fill="#d9c7a4"/><path d="M-31 1h18" stroke="${S}" stroke-width="3"/>` +
    win(-25, 5) +
    win(-5, -5) +
    win(15, -4) +
    win(18, 5),
  imlil:
    mt('M-30 4L-14 -22L0 -4L14 -24L30 2V12H-30z') +
    `<path d="M-26 14v-12h14v-7h14v5h14v14z" fill="#a8693f"/><path d="M-26 2h14M-12 -5h14M2 0h14" stroke="${S}" stroke-width="2.400"/>` +
    win(-21, 6) +
    win(-7, 1) +
    win(7, 5) +
    // a brass lantern with holes
    `<path d="M18 -7v5M14 0q4 -5 8 0l1.500 3v8l-5.500 5l-5.500 -5v-8z" fill="#eba936" stroke="#7a4a1a" stroke-width="1.200"/><path d="M15.500 5h.1M18 5h.1M20.500 5h.1M16.700 9h.1M19.300 9h.1" stroke="#fff3c0" stroke-width="1.900" stroke-linecap="round"/>`,
  semonkong:
    mt('M-30 4Q-14 -14 0 -6T30 -8V12H-30z', '#7d90ad') +
    [
      [-21, 1],
      [2, 1.15]
    ]
      .map(
        ([x, k]) =>
          `<path d="M${x} 13v-${8 * k}h${17 * k}v${8 * k}z" fill="#8a7461"/><path d="M${x - 3} ${13 - 7 * k}L${x + 8.5 * k} ${13 - 19 * k}L${x + 17 * k + 3} ${13 - 7 * k}z" fill="${S}"/>`
      )
      .join('') +
    win(-15, 7, 5, 6) +
    win(9, 6, 5, 7) +
    glow(-0.5, 14, 6, '#ff7a2a'),
  khovsgol:
    `<path d="M-30 -1Q-16 -8 0 -4T30 -6V4H-30z" fill="#4d6289"/><path d="M-30 0H30V8H-30z" fill="#86a6bd"/>` +
    [
      [-25, 19],
      [5, 21]
    ]
      .map(
        ([x, w]) =>
          `<path d="M${x} 13v-8q${w / 2} -11 ${w} 0v8z" fill="#e8e3d6"/><path d="M${x} 6q${w / 2} -10 ${w} 0" fill="none" stroke="#b3552f" stroke-width="1.500"/>`
      )
      .join('') +
    `<rect x="-18" y="6" width="5" height="7" fill="#c8642c"/><rect x="13" y="6" width="5" height="7" fill="#c8642c"/><path d="M-16 0h3M13.500 -1h4" stroke="#ffc45e" stroke-width="2.500"/>` +
    glow(-15.5, 11, 6) +
    glow(15.5, 11, 6),
  xuexiang:
    `<path d="M-30 13v-14h22v14zM6 13v-17h24v17z" fill="#5d3b28"/><path d="M-32 1q2 -13 13 -13t13 12zM3 -2q3 -15 15 -15t15 14z" fill="${S}"/>` +
    win(-23, 4) +
    win(14, 2) +
    [
      [-4, -8],
      [-1, 1],
      [2, -10]
    ]
      .map(([x, y]) => glow(x, y, 7, '#ff3b1f') + `<ellipse cx="${x}" cy="${y}" rx="3.600" ry="3" fill="#e02d1b"/>`)
      .join(''),
  bukchon:
    [
      [-29, 26, 2],
      [2, 27, -3]
    ]
      .map(
        ([x, w, y]) =>
          `<path d="M${x + 3} 14V${y + 2}h${w - 6}v${12 - y}z" fill="#e2d6bd"/><path d="M${x - 2} ${y + 3}Q${x + 5} ${y - 1} ${x + 6} ${y - 6}H${x + w - 6}Q${x + w - 5} ${y - 1} ${x + w + 2} ${y + 3}z" fill="#3c4250"/><path d="M${x + 4} ${y - 5}h${w - 8}" stroke="${S}" stroke-width="3.500" stroke-linecap="round"/>`
      )
      .join('') +
    win(-20, 6, 6, 6) +
    win(12, 2, 7, 8) +
    glow(-1, 2, 8, '#ff7a4a') +
    '<rect x="-3.500" y="-2" width="5" height="4" fill="#d5382c"/><rect x="-3.500" y="2" width="5" height="4" fill="#2f5fae"/>',
  ginzan:
    [
      [-30, -14],
      [11, -18]
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} 10V${y}h19V10z" fill="#5a3a28"/><path d="M${x - 2} ${y}h23M${x - 1} ${y + 11}h21" stroke="${S}" stroke-width="3"/>` +
          win(x + 3, y + 4, 5, 5) +
          win(x + 11, y + 4, 5, 5) +
          win(x + 3, y + 15, 5, 6) +
          win(x + 11, y + 15, 5, 6)
      )
      .join('') +
    `<path d="M-11 10h22l8 20h-38z" fill="#1b3a52"/><path d="M-12 12Q0 5 12 12" fill="none" stroke="#a5342a" stroke-width="2.200"/>` +
    lamp(-7, 12, 11) +
    lamp(7, 12, 11),
  srinagar:
    mt('M-30 0L-12 -20L2 -6L16 -22L30 -2V8H-30z') +
    `<rect x="-30" y="6" width="60" height="26" fill="#1d3a50"/><path d="M-26 8h30l-4 6h-22zM-22 8v-10h20v10z" fill="#7a5233"/><path d="M-24 -2h24" stroke="${S}" stroke-width="3"/>` +
    win(-18, 1) +
    win(-9, 1) +
    `<path d="M4 19q11 5 23 -2l-4 6h-14z" fill="#8a5a34"/><path d="M10 18v-6h10v6" fill="none" stroke="#d9a441" stroke-width="1.600"/>` +
    glow(15, 16, 6),
  namche:
    mt('M-30 10L-8 -28L6 -8L15 -18L30 8V12H-30z', '#9fb1cb') +
    `<path d="M-8 -28L-15 -15L-8 -18L-1 -16z" fill="${S}"/>` +
    [
      [-25, 13],
      [-9, 9],
      [7, 13]
    ]
      .map(
        ([x, y]) =>
          `<rect x="${x}" y="${y - 7}" width="13" height="7" fill="#e6dfd0"/><path d="M${x - 1} ${y - 7}h15" stroke="#2f6f9a" stroke-width="2.400"/>` +
          win(x + 5, y - 5, 3, 3)
      )
      .join('') +
    `<path d="M-30 16Q0 10 30 16V32H-30z" fill="${S}"/>`,
  quebec:
    `<path d="M4 14L13 -24H19L18 14z" fill="${S}"/><path d="${[-20, -15, -9, -2, 6].map((y, i) => `M${12 - i * 1.7} ${y}q${3.4 + i * 0.7} -${4 + i} ${6.6 + i * 1.5} 0`).join('')}" fill="none" stroke="#ffb347" stroke-width="2" stroke-dasharray=".5 2.6" stroke-linecap="round"/>` +
    `<path d="M-23 14V0M-17 14V1M-7 14V1M-1 14V0" stroke="#2c5a4b" stroke-width="1.6"/><path d="M-12 -15Q-15 -5 -27 0H3Q-9 -5 -12 -15z" fill="#e8e3d4"/><path d="M-12 -15Q-14 -5 -20 0H-15.5zM-12 -15Q-10 -5 -4 0H-8.5z" fill="#2f6a58"/>`,
  woodstock:
    tree(-22, 10, 20) +
    tree(24, 9, 17) +
    `<path d="M-13 13v-15l13 -10l13 10v15h-6v-10h-14v10z" fill="#7a4a2c"/><path d="M-16 -1L0 -13L16 -1" fill="none" stroke="${S}" stroke-width="4" stroke-linejoin="round"/><rect x="-7" y="3" width="14" height="10" fill="#1c1210"/>` +
    glow(0, 5, 8),
  ushuaia:
    mt('M-30 -2L-22 -12L-12 -5L2 -9L12 -27L20 -10L30 -6V10H-30z') +
    `<path d="M-30 -3Q-8 -2 14 10H-30z" fill="#31406e"/><g fill="#ff9c3c">${[
      [-27, 1],
      [-21, 2],
      [-15, 1.5],
      [-24, 5],
      [-18, 5],
      [-11, 4.5],
      [-5, 5],
      [-27, 8.5],
      [-20, 8.5],
      [-13, 8.5],
      [-6, 8.5],
      [1, 8],
      [6, 8.7]
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1"/>`)
      .join(
        ''
      )}</g><rect x="-30" y="10" width="60" height="21" fill="#14264f"/><g stroke="#ff9c3c" stroke-width="1.6" opacity=".6">${[-27, -20, -13, -6, 1, 6].map(x => `<path d="M${x} 12v3.5"/>`).join('')}</g><path d="M-30 20Q0 14 30 19V31H-30z" fill="${S}"/>` +
    hut(-6, 24, 20, 11, 10, '#d39a2e') +
    glow(22, 14, 6)
};
const INK = '#6b4a28';
// A little snowman pinned beside a place where you built something
const SNOWMAN = `<g class="yours" transform="translate(27 13)"><circle cy="3" r="8.5" fill="#fff" stroke="${INK}" stroke-width="1.3"/><circle cy="-9" r="6" fill="#fff" stroke="${INK}" stroke-width="1.3"/><path d="M-6 -13h12M-3.5 -13v-6h7v6" fill="#a5342a" stroke="#a5342a" stroke-width="1.5"/><path d="M0 -8.5l6 1.5l-6 .8z" fill="#d9762b"/><circle cx="-2" cy="-10.5" r=".9"/><circle cx="2.5" cy="-10.5" r=".9"/></g>`;
function rose(x, y, r) {
  let s = `<g transform="translate(${x} ${y})"><circle r="${r}" fill="none" stroke="${INK}"/><circle r="${r * 0.82}" fill="none" stroke="${INK}" stroke-width=".7"/>`;
  for (let i = 0; i < 16; i++) {
    const l = i % 4 ? (i % 2 ? r * 0.5 : r * 0.78) : r * 1.16;
    s += `<g transform="rotate(${i * 22.5})"><path d="M0 ${-l}L${r * 0.11} 0H0z" fill="${INK}"/><path d="M0 ${-l}L${-r * 0.11} 0H0z" fill="#ead6a8" stroke="${INK}" stroke-width=".6"/></g>`;
  }
  return s + `<text y="${-r * 1.24}" text-anchor="middle" font-size="17">N</text></g>`;
}
function farSouth() {
  const [x, y, r] = POLE;
  return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#e6d2a0"/><g fill="none" stroke="${INK}" stroke-width=".5" opacity=".45"><circle r="${r / 3}"/><circle r="${(r * 2) / 3}"/><path d="M0 ${-r}V${r}M${-r} 0H${r}"/></g><path d="${SOUTH}" transform="scale(${r / 100})" fill="#eddcb2" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle r="${r}" fill="none" stroke="${INK}" stroke-width="2.4"/><circle r="${r + 4}" fill="none" stroke="${INK}" stroke-width=".8"/></g>`; // prettier-ignore
}
// `cur` is where you are, and `yours` the places where you left something. `built` is every place now. It stays so that a
// browser can use an old copy of this file with a new main.js, for the minutes it keeps one
export function svg(cur, built, yours) {
  const places = P.filter(p => built.includes(p[0]));
  let rh = '';
  for (const [cx, cy] of [
    [112, 470],
    [1010, 520]
  ])
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16;
      rh += `M${cx} ${cy}l${(Math.cos(a) * 1500).toFixed(0)} ${(Math.sin(a) * 1500).toFixed(0)}`;
    }
  return `<svg viewBox="0 -62 1200 712" role="group" aria-label="World map with ${places.length} places"><defs><clipPath id="r"><circle r="28"/></clipPath><linearGradient id="n" x2="0" y2="1"><stop offset="0" stop-color="#0b1730"/><stop offset="1" stop-color="#31507a"/></linearGradient><clipPath id="fr"><rect x="16" y="-46" width="1168" height="680"/></clipPath></defs>
<g clip-path="url(#fr)"><path d="${rh}" stroke="${INK}" stroke-width=".5" opacity=".26"/><g fill="none" stroke="#7d6a4a" stroke-linejoin="round"><path d="${LAND}" stroke-width="15" opacity=".10"/><path d="${LAND}" stroke-width="9" opacity=".13"/><path d="${LAND}" stroke-width="4.5" opacity=".2"/></g><path d="${LAND}" fill="#eddcb2" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/></g>
<g fill="none" stroke="${INK}"><rect x="16" y="-46" width="1168" height="680" stroke-width="1.2"/><rect x="9" y="-53" width="1182" height="694" stroke-width="3"/><path d="M12.5 -53V641M1187.5 -53V641" stroke-width="5" stroke-dasharray="34 34" opacity=".55"/><path d="M9 -49.5H1191M9 637.5H1191" stroke-width="5" stroke-dasharray="40 40" opacity=".55"/></g>
<g fill="${INK}">${rose(112, 470, 44)}<g transform="translate(1000 560)"><path d="M-34 0q34 14 70 0l-8 15h-52z" fill="${INK}"/><path d="M-14 -2v-42M12 -2v-48" stroke="${INK}" stroke-width="2"/><path d="M-13 -42q20 12 1 34q-14 -2 -18 2q4 -20 17 -36zM13 -48q24 14 2 40q-14 -2 -17 2q3 -24 15 -42z" fill="#ead6a8" stroke="${INK}"/><path d="M-60 19q8 -6 16 0t16 0t16 0t16 0t16 0t16 0t16 0" fill="none" stroke="${INK}"/></g><text x="735" y="596" text-anchor="middle" font-size="30" font-style="italic">Lumi, nights in the snow</text></g>
${farSouth()}${places.map(p => { const [x, y] = pin(p[3], p[4]).map(v => v.toFixed(1)); return `<path d="M${x} ${y}L${p[5]} ${p[6]}" stroke="#a5342a" stroke-width="1.1" stroke-dasharray="4 3"/><circle cx="${x}" cy="${y}" r="3.4" fill="#a5342a" stroke="#f3e6c4"/>`; }).join('')}
${places.map(p => {
  const here = p[0] === cur,
    mine = yours.includes(p[0]),
    k = here ? 1.16 : 1;
  return `<g class="pl" data-id="${p[0]}" role="button" tabindex="0"${here ? ' aria-current="location"' : ''} aria-label="${p[1]}, ${p[2]}${mine ? '. You built something here' : ''}" transform="translate(${p[5]} ${p[6]})"><circle class="ring" r="${33 * k}"/><g transform="scale(${k})"><g clip-path="url(#r)"><rect x="-30" y="-30" width="60" height="60" fill="url(#n)"/><g fill="#dfe8f6"><circle cx="-17" cy="-20" r=".8"/><circle cx="6" cy="-23" r=".7"/><circle cx="20" cy="-15" r=".9"/><circle cx="-6" cy="-14" r=".6"/></g><path d="M-30 11Q-10 7 8 11T30 10V30H-30z" fill="#c9d6e8"/>${PIC[p[0]]}<path d="M-30 19Q-8 13 10 18T30 16V30H-30z" fill="#eef3fa"/></g><circle r="28" fill="none" stroke="${here ? '#a5342a' : INK}" stroke-width="${here ? 3 : 2}"/></g><text y="${28 * k + 16}" text-anchor="middle" font-size="15.5" class="nm">${p[1]}</text>${mine ? SNOWMAN : ''}</g>`;
}).join('')}</svg>`;
}
