// Kiandra, in the Snowy Mountains of Australia, on a night in early July around 1900, in a winter of deep snow. Everything
// special to this place lives here.
import { Sheet, box, oval, path, poly } from '../engine/sheet.js';
import { SNOW, calm, clamp, groundY, scaleAt } from '../engine/stage.js';
import { Thing, standIn } from '../engine/things.js';
import { draw } from '../engine/draw.js';
import { footprint, puff } from '../engine/snowfield.js';
import { api } from '../engine/engine.js';
import { did } from '../engine/did.js';
import { fire } from '../engine/surprises.js';
import { world } from '../engine/world.js';
import { Flame } from '../kit/flame.js';
import { drifts, mounds, open } from '../kit/ground.js';
import { ridge } from '../kit/hills.js';
import { HippedHouse, squareWalls } from '../kit/hipped.js';
import { House, boarded, feeds, longWall, slideOff } from '../kit/house.js';
import { hungLantern, lantern } from '../kit/lantern.js';
import { Actor, crossing, follow, handsUp, live, pausing, person, visit } from '../kit/people.js';
import { boardLegs, mapBoard, mapFeet, mapLamp, noticeBoard, standBoard, standMap, woodpile } from '../kit/props.js';
import { brow, standBrow } from '../kit/shore.js';
import { bob, brim, onSkis, standingSkis } from '../kit/skis.js';
import { brightStars, drawStar, milkyWay, shootingStar } from '../kit/sky.js';
import { dice } from '../kit/snow.js';
import { snowman } from '../kit/snowman.js';
import { block } from '../kit/solid.js';
import { wallaby } from '../kit/wallaby.js';
import notices from './kiandra-notices.js';

let far, sky, stars, feet, paths, hotel, store, post, court, drift, lamp, pole, wire, wood, rail, mail, board, sign, signLamp;
let things = [],
  lamps = [],
  houses = [],
  pairs = [];
const parts = {};

/* ---------- The lie of the snow ---------- */
const ground = (x, z) => open(paths, x, z) * 0.85 + drifts(houses, x, z) * 0.7 + mounds(feet, x, z) * 0.8 + bank(x, z);
// It rises against the foot of the drift, but not across the way in
const bank = (x, z) => {
  const across = Math.abs(x - drift.door) / drift.k,
    out = Math.max(0, across - 215),
    high = 13 + 5 * Math.sin(x * 0.041) + 4 * Math.sin(x * 0.097 + 2);
  return high * clamp((across - 46) / 26, 0, 1) * Math.exp(-((z - drift.z) ** 2) / 1500 - (out * out) / 900);
};

/* ---------- Far away ---------- */
// Low, round, bare hills, with small dark trees only along their tops
function horizon() {
  const R = dice(88),
    s = (far = new Sheet(2080, 380, { ss: 1.1 })),
    trees = (top, from, to, n, big) => {
      for (let i = 0; i < n; i++) {
        const x = R(from, to),
          high = R(0.6, 1.2) * big,
          foot = top(x) + 3;
        s.line(path(`M${x} ${foot}l${R(-2, 2)} -${high * 0.6}`), 1.4, '#2b3458', -990, 0, 0.1);
        for (let j = 0; j < 3; j++) s.fill(oval(x + R(-0.4, 0.4) * high, foot - high * R(0.55, 0.95), high * R(0.3, 0.5), high * R(0.2, 0.32)), '#2b3458', -990, 0, 0.1); // prettier-ignore
      }
    };
  trees(ridge(s, 150, [[0, 176], [300, 150], [640, 172], [980, 146], [1300, 170], [1700, 140], [2090, 160]], '#7786b4', 0, R), 0, 2080, 190, 9); // prettier-ignore
  const near = ridge(s, 214, [[0, 262], [340, 238], [760, 214], [1120, 160], [1480, 122], [1800, 134], [2090, 170]], '#aab8df', 0, R); // prettier-ignore
  trees(near, 700, 2080, 64, 17);
  trees(near, 1240, 1560, 26, 21);
  // the wind has combed the snow
  for (let i = 0; i < 90; i++) {
    const x = R(2080),
      y = near(x) + R(16, 150);
    s.wash(oval(x, y, R(30, 120), R(2, 5), -0.05), i % 2 ? 'rgba(96,114,170,.14)' : 'rgba(226,232,252,.16)');
  }
  parts.brow = brow(R);
  // looking south, the Milky Way climbs from the right, through the Southern Cross
  sky = milkyWay(1100, 900, [[-40, -60], [260, 180], [520, 400], [800, 640], [1080, 880]], 210, R); // prettier-ignore
  const cross = [[535, 285, 5], [585, 185, 4.4, '#ffd9b8'], [531, 204, 4.6], [603, 240, 3.8], [566, 262, 2.2]],
    pointers = [[372, 176, 4.8, '#fff0d8'], [430, 192, 4.4]];
  stars = brightStars(760, 560, [...cross, ...pointers, [610, 430, 4.8]], [[210, 400, 84, 54, 90], [70, 340, 46, 34, 34]], R); // prettier-ignore
}

/* ---------- The hotel, and the way in ---------- */
const TUNNEL = { x: 262, foot: 150, half: 39, high: 112 }, // on the sheet of the drift
  DUG = 0.7; // how clear it must be for someone to come out
// Snow as high as the eaves, with a tunnel cut through it to the hotel's door. The tunnel has filled, all but the top. Dig it
// out, and the light of the door runs down it and over the street
class Drift extends Thing {
  open = 0; // how much of the tunnel is clear, from 0 to 1
  shine = 0; // and the light that follows it
  next = 0;
  clear = false; // whether the last of the snow in it has been swept out
  constructor(o) {
    super({ sink: 8, solid: 1, fog: 0.2, py: 150 / 164, ...o });
    const { x, foot, half, high } = TUNNEL,
      { w, h } = this.sheet;
    this.hole = [(x - half * 0.8) / w, (foot - high * 0.85) / h, (x + half * 0.8) / w, (foot - 14) / h];
    this.spots = [{ box: [x - half, foot - high, half * 2, high], act: () => this.knock() }];
  }
  get door() {
    return this.x + (TUNNEL.x - this.px * this.sheet.w) * this.k;
  }
  // What snow is left in the tunnel, from the top down, as places on the sheet
  left() {
    const { mask: m, sheet } = this,
      cover = sheet.over.cover().a,
      [l, t, r, b] = this.hole,
      found = [];
    let all = 0;
    for (let j = (t * m.h) | 0; j < b * m.h; j++)
      for (let i = (l * m.w) | 0; i < r * m.w; i++) {
        if (cover[j * m.w + i] < 90) continue;
        all++;
        if (m.d[j * m.w + i] > 128) found.push([((i + 0.5) / m.w) * sheet.w, ((j + 0.5) / m.h) * sheet.h]);
      }
    this.open = 1 - found.length / all;
    return found;
  }
  // Once most of it is out, the rest goes too, and the snow around it is packed smooth. It can fill again after that
  sweep() {
    if (this.open < 0.5) this.clear = false;
    if (this.clear || this.open < DUG) return;
    this.clear = true;
    const { mask: m, sheet } = this,
      { x, foot, half, high } = TUNNEL;
    for (let i = 0; i < m.d.length; i++) {
      const across = Math.abs((((i % m.w) + 0.5) / m.w) * sheet.w - x),
        up = foot - ((((i / m.w) | 0) + 0.5) / m.h) * sheet.h,
        out = up > high - half ? Math.hypot(across, up - high + half) : across; // how far from the middle of the arch
      // a little is left low down, so that it fills from the foot up, and its light goes slowly
      if (out < half + 26) m.d[i] = Math.max(255 * clamp((out - half + 5) / 5, 0, 1), 50 * (1 - up / high));
    }
    m.dirty = true;
    m.full = false;
    puff(this.door, 30, this.z + 14, 16, 60, 14);
    this.left();
  }
  // Knock at the snow, and some of it falls in. Knock at the open door, and someone comes out
  knock() {
    did('dig');
    const snow = this.left(),
      { k, sheet } = this;
    if (this.open > DUG) return void fire('guest');
    for (let i = 0; i < 4; i++) {
      const [x, y] = snow[(Math.random() * snow.length * 0.6) | 0],
        X = this.x + (x - this.px * sheet.w) * k,
        up = this.py * sheet.h - y;
      this.carve(X, this.y - up * k, 24 * k);
      puff(X, up * k, this.z + 14, 7, 34, 9);
    }
    this.next = 0;
  }
  tick(dt) {
    if ((this.next -= dt) < 0) {
      this.next = 0.3;
      this.left();
      this.sweep();
    }
    this.shine += (clamp(this.open * 1.25, 0, 1) * hotel.lit - this.shine) * Math.min(1, dt * 2.4);
    this.em = 2.4 * hotel.lit; // it is the hotel's light
  }
  extra() {
    if (this.shine < 0.03) return;
    draw(parts.beam, this.door, groundY(this.z + 24) - 4, { k: this.k, py: 0, sz: this.z + 22, em: this.shine, al: this.shine, fog: 0 }); // prettier-ignore
  }
  lights(add, fl) {
    const f = (0.14 * hotel.lit + this.shine * 1.5) * fl(5, 0.05);
    add(this.door, 46 * this.k, this.z + 44, 460 * this.k, [2 * f, 0.98 * f, 0.36 * f], 14);
  }
}
function buildDrift() {
  const s = (parts.drift = new Sheet(520, 164, { ss: 2, snow: 1 })),
    R = dice(17),
    { x, foot, half, high } = TUNNEL,
    top = 'M2 164Q14 128 52 104Q98 80 128 48Q160 22 214 24Q262 18 318 26Q372 24 402 54Q434 86 470 104Q506 124 518 164Z';
  // old snow, packed hard, under the new
  s.fill(path(top), '#c3cee8', 0, 0, 0.8);
  for (let i = 0; i < 60; i++) s.wash(oval(R(10, 510), R(60, 160), R(12, 50), R(2, 6)), i % 2 ? 'rgba(90,108,164,.13)' : 'rgba(240,244,255,.2)');
  const walls = s.e.createLinearGradient(0, foot - high, 0, foot);
  for (const [at, c] of [[0, '#5a3416'], [0.55, '#a8662c'], [1, '#e2a04e']]) walls.addColorStop(at, c);
  const hole = path(`M${x - half} ${foot}V${foot - high + half}Q${x - half} ${foot - high} ${x} ${foot - high}Q${x + half} ${foot - high} ${x + half} ${foot - high + half}V${foot}Z`); // prettier-ignore
  s.fill(hole, '#8d9cc6', 3, 0, 0.1, walls);
  s.within(hole, () => {
    // the marks of the shovel, and then the door at the far end
    for (let i = 0; i < 26; i++) {
      const d = i % 2 ? 1 : -1,
        v = R(8, high - 14);
      s.ink(path(`M${x + d * half} ${foot - v}L${x + d * R(20, 26)} ${foot - v * 0.86 - 4}`), R(1, 2.4), 'rgba(60,34,30,.4)');
    }
    s.fill(poly([x - 20, foot - 14], [x + 20, foot - 14], [x + half, foot + 2], [x - half, foot + 2]), '#e6ecfa', 4, 0, 0.9, '#ffd08a');
    s.fill(box(x - 21, foot - 92, 42, 79, 1), '#4b3a30', 5, 0, 0.1);
    const g = s.e.createLinearGradient(0, foot - 88, 0, foot - 14);
    for (const [at, c] of [[0, '#ffb850'], [0.6, '#ffdc94'], [1, '#ffc468']]) g.addColorStop(at, c);
    s.fill(box(x - 17, foot - 88, 34, 75), '#6a4524', 6, 0, 0, g);
    // the lower part of the door is wood, and the upper part glass
    s.fill(box(x - 17, foot - 44, 34, 31), '#5d4030', 7, 0, 0.1, '#6e3f1a');
    for (const [a, b, w, h] of [[-1.5, -88, 3, 44], [-17, -67, 34, 2.6], [-17, -46, 34, 4]]) s.fill(box(x + a, foot + b, w, h), '#4b3527', 8, 0, 0, '#5a3214'); // prettier-ignore
  });
  // new snow over all of it, but for a gap at the top of the tunnel
  s.fill(path(`${top}M${x - 27} ${foot - 87}Q${x} ${foot - 80} ${x + 27} ${foot - 87}Q${x + 20} ${foot - 107} ${x} ${foot - 108}Q${x - 20} ${foot - 107} ${x - 27} ${foot - 87}Z`), SNOW, 10, 0, 0.9); // prettier-ignore
  for (let i = 0; i < 40; i++) s.tint(oval(R(20, 500), R(70, 158), R(14, 60), R(2, 7), -0.06), i % 2 ? 'rgba(110,132,196,.15)' : 'rgba(255,252,244,.18)');
  s.tint(oval(x, foot - 34, half * 0.9, 46), 'rgba(110,132,196,.16)'); // a hollow shows where it was
  for (let i = 0; i < 26; i++) s.tint(oval(i * 21, R(146, 162), R(30, 54), R(9, 26)), 'rgba(255,236,214,.13)'); // paler where it meets the street
  // the light it lays on the street
  const { e } = (parts.beam = new Sheet(360, 170, { ss: 1.2 })),
    g = e.createLinearGradient(0, 0, 0, 170);
  for (const [at, share] of [[0, 1], [0.4, 0.62], [1, 0]]) g.addColorStop(at, `rgba(255,160,70,${share * 0.2})`);
  e.fillStyle = g;
  for (let i = 0; i < 5; i++) e.fill(path(`M${148 - i * 3} 0H${212 + i * 3}L${276 + i * 15} 170H${84 - i * 15}Z`)); // soft at both sides
}

/* ---------- The houses ---------- */
const PALE = { front: '#c9c0aa', side: '#a59d8c', trim: '#7d6f5c', door: '#5d4a3c', roof: '#5b6474', gap: 'rgba(30,26,30,.4)' },
  STORE = { front: '#93806a', side: '#75675a', trim: '#5b4a3c', door: '#4f3f35', roof: '#5b6474', gap: 'rgba(20,16,22,.5)' },
  POST = { front: '#b4b49c', side: '#8f907f', trim: '#6b5442', door: '#5a4638', frame: '#e2dcc6', roof: '#5b6474', gap: 'rgba(30,30,30,.4)' },
  STONE = { front: '#6f7384', side: '#565a6c', trim: '#c9bea0', door: '#6b3a34', frame: '#c9bea0', roof: '#5b6474', gap: 'rgba(14,16,30,.5)' };
// Boards laid level along a long front
function level(house, s) {
  longWall(house, s);
  for (let v = 0; v < house.hh; v += 8) s.ink(poly(house.pt(0, v), house.pt(house.w, v)), 1.2, house.col.gap);
}
// Upright boards, on a house with a roof on all four sides
function upright(house, s) {
  const { w, hh, side, col } = house;
  squareWalls(house, s);
  for (let u = 8; u < w; u += 11) s.ink(poly(house.pt(u, -8), house.pt(u, hh)), 1.1, col.gap);
  for (let t = 0.08; t < 1; t += 0.09) s.ink(poly(house.pt(w + side * t, side * 0.2 * t - 8), house.pt(w + side * t, hh + side * 0.1 * t)), 1, col.gap);
}
// Rough courses of dark stone
function courses(house, s, R) {
  const { w, hh, col } = house;
  squareWalls(house, s);
  for (let v = 0; v < hh; v += 9) {
    s.ink(poly(house.pt(0, v), house.pt(w, v)), 1.2, col.gap);
    for (let u = R(4, 22); u < w; u += R(12, 26)) {
      s.ink(poly(house.pt(u, v), house.pt(u, v + 9)), 1.1, col.gap);
      if (R() < 0.4) s.wash(box(...house.pt(u, v + 8.5), R(8, 12), 7), 'rgba(190,198,224,.16)');
    }
  }
}
// The letters on the signs, as outlines
// prettier-ignore
const KIANDRA = 'M22.7 34q.1-.2 .1-.4 0-.2 .1-.6 0-.3 0-.8 0-.4 0-1.1v-4.7q0-.7 0-1.1 0-.5 0-.8-.1-.4-.1-.6 0-.2-.1-.4v0h1.8v0q-.1 .2-.1 .4-.1 .2-.1 .6 0 .3 0 .8 0 .4 0 1.1v1.6l4.2-3.5q.8-.6 .8-1h2v0q-.4 .1-.9 .4-.4 .3-.9 .7l-3.8 3.2 4.6 5q.3 .3 .5 .5 .2 .2 .3 .3 .2 .1 .3 .2 .1 .1 .3 .2v0h-2.2q0-.1-.1-.2-.1-.1-.1-.2-.1-.1-.2-.2-.2-.1-.2-.2l-4.6-5.1v3q0 .7 0 1.1 0 .5 0 .8 0 .4 .1 .6 0 .2 .1 .4v0h-1.8zM34.5 34q0-.2 .1-.4 0-.2 0-.6 0-.3 .1-.8 0-.4 0-1.1v-4.7q0-.7 0-1.1-.1-.5-.1-.8 0-.4 0-.6-.1-.2-.1-.4v0h1.7v0q0 .2-.1 .4 0 .2 0 .6-.1 .3-.1 .8 0 .4 0 1.1v4.7q0 .7 0 1.1 0 .5 .1 .8 0 .4 0 .6 .1 .2 .1 .4v0h-1.7zM47.6 34v0q.1-.1 .1-.1 0-.1 0-.2 0-.2-.1-.5 0-.2-.2-.7l-.9-1.9q-.4-.1-1.1-.1-.7 0-1.5 0-.6 0-1.1 0-.5 0-1 .1l-.8 1.9q-.1 .3-.2 .6-.2 .3-.2 .6 0 .1 .1 .2 0 0 0 .1v0h-1.5v0q.1-.2 .3-.5 .2-.4 .4-.9l4.2-9.3h.6l4 8.9q.1 .3 .3 .6 .1 .3 .3 .6 .1 .2 .2 .4 .1 .1 .2 .2v0zM42.9 29.9q.4 0 .9 0 .4 0 .8 0 .5 0 .9 0 .4 0 .7 0l-2.1-4.7-2 4.7zM53 23.5l7.5 8v-5.1q0-.7 0-1.1 0-.5 0-.8-.1-.4-.1-.6-.1-.2-.1-.4v0h1.3v0q0 .2-.1 .4 0 .2 0 .6-.1 .3-.1 .8 0 .4 0 1.1v7.7h-.3l-7.5-8v5q0 .7 0 1.1 0 .5 .1 .8 0 .4 0 .6 .1 .2 .1 .4v0h-1.3v0q0-.2 .1-.4 0-.2 .1-.6 0-.3 0-.8 0-.4 0-1.1v-4.7q0-.7 0-1.1 0-.5 0-.8-.1-.4-.1-.6-.1-.2-.1-.4v0zM67.2 24.1q0 .8 0 1.6 0 .3 0 .7 0 .3 0 .7 0 .3 0 .6 0 .3 0 .5 0 .5 0 1.2 0 .7 0 1.5 0 .7 0 1.4 .1 .6 .1 1.1 .1 0 .3 0 .1 0 .3 0 .2 .1 .4 .1 .2 0 .3 0 .5 0 1.1-.1 .5-.1 1-.3 .5-.1 .9-.5 .5-.3 .8-.8 .4-.6 .5-1.3 .2-.8 .2-1.8 0-1.1-.2-2-.3-.8-.8-1.4-.6-.6-1.3-.9-.8-.4-1.8-.4-.2 0-.4 .1-.3 0-.5 0-.3 0-.5 0-.2 0-.4 0zM65.6 23.5q.2 0 .4 0 .1 0 .2 0 .1 0 .2 0 .2 0 .5 0 .3 0 .7 0 .4-.1 .9-.1 .4 0 .8 0 1.1 0 2.1 .3 .9 .2 1.6 .8 .8 .6 1.2 1.6 .4 1 .4 2.4 0 1-.2 1.8-.2 .9-.6 1.5-.4 .6-1 1-.5 .5-1.2 .8-.7 .3-1.5 .4-.7 .1-1.6 .1-.3 0-.7 0-.4 0-.8 0-.4-.1-.8-.1-.4 0-.6 0v0q.1-.2 .1-.4 .1-.2 .1-.6 0-.3 0-.8 0-.4 0-1.1v-4.7q0-.7 0-1.1 0-.5 0-.8 0-.4-.1-.6 0-.2-.1-.4zM79.9 31.1q0 .7 0 1.1 0 .5 .1 .8 0 .4 0 .6 .1 .2 .1 .4v0h-1.8v0q.1-.2 .1-.4 .1-.2 .1-.6 0-.3 0-.8 .1-.4 .1-1.1v-4.7q0-.7-.1-1.1 0-.5 0-.8 0-.4-.1-.6 0-.2-.1-.4v0l.4 0q.1 0 .3 0 .1 0 .3 0 .3 0 .8 0 .5-.1 1.2-.1 .7 0 1.3 .2 .6 .2 1.1 .6 .4 .3 .7 .9 .2 .5 .2 1.2 0 .5-.1 .9-.2 .5-.4 .9-.3 .3-.6 .6-.4 .3-.8 .5l2.6 3.6q.2 .3 .4 .5 .1 .2 .3 .3 .1 .1 .3 .2 .1 .1 .2 .2v0h-2.1q0-.1-.1-.4-.1-.2-.3-.4l-2.6-3.7q-.2 0-.3 0-.2 .1-.4 .1-.2 0-.4-.1-.2 0-.4 0zM79.9 28.9q.2 .1 .4 .1 .2 0 .4 0 .5 0 1-.2 .4-.1 .8-.5 .3-.3 .5-.8 .1-.5 .1-1.2 0-.5-.1-1-.1-.4-.4-.7-.2-.3-.6-.5-.4-.2-.9-.2-.5 0-.8 .1-.3 0-.4 .1zM96.5 34v0q0-.1 0-.1 0-.1 0-.2 0-.2-.1-.5 0-.2-.2-.7l-.9-1.9q-.4-.1-1.1-.1-.7 0-1.4 0-.6 0-1.2 0-.5 0-.9 .1l-.9 1.9q-.1 .3-.2 .6-.1 .3-.1 .6 0 .1 0 .2 0 0 0 .1v0h-1.5v0q.1-.2 .3-.5 .2-.4 .5-.9l4.2-9.3h.6l3.9 8.9q.2 .3 .3 .6 .2 .3 .3 .6 .1 .2 .2 .4 .1 .1 .2 .2v0zM91.7 29.9q.5 0 .9 0 .4 0 .9 0 .4 0 .8 0 .4 0 .7 0l-2-4.7-2.1 4.7z';
// prettier-ignore
const HOTEL = 'M39.2 47q-.3 0-.7 0-.5 0-1 0-.5-.1-1.1-.1-.5 0-1.1 0-.5 0-1 0-.5 0-.8 .1v2.1q0 .7 0 1.1 0 .5 .1 .8 0 .4 0 .6 .1 .2 .1 .4v0h-1.8v0q.1-.2 .1-.4 .1-.2 .1-.6 0-.3 0-.8 .1-.4 .1-1.1v-4.7q0-.7-.1-1.1 0-.5 0-.8 0-.4-.1-.6 0-.2-.1-.4v0h1.8v0q0 .2-.1 .4 0 .2 0 .6-.1 .3-.1 .8 0 .4 0 1.1v1.8q.4 .1 .9 .1 .4 0 1 0 .5 0 1 0 .6-.1 1.1-.1 .5 0 .9 0 .5 0 .8 0v-1.8q0-.7 0-1.1 0-.5-.1-.8 0-.4 0-.6-.1-.2-.1-.4v0h1.8v0q-.1 .2-.1 .4-.1 .2-.1 .6 0 .3 0 .8-.1 .4-.1 1.1v4.7q0 .7 .1 1.1 0 .5 0 .8 0 .4 .1 .6 0 .2 .1 .4v0h-1.8v0q0-.2 .1-.4 0-.2 0-.6 .1-.3 .1-.8 0-.4 0-1.1zM50.6 41.3q1.3 0 2.3 .4 1 .4 1.8 1.1 .7 .8 1.2 1.8 .4 1 .4 2.2 0 .7-.2 1.4-.1 .7-.4 1.3-.4 .6-.8 1.1-.5 .5-1 .8-.6 .4-1.3 .6-.7 .2-1.5 .2-1.3 0-2.3-.4-1-.4-1.8-1.1-.7-.7-1.2-1.7-.4-1-.4-2.2 0-.7 .2-1.4 .1-.7 .4-1.3 .3-.6 .8-1.1 .4-.5 1-.9 .6-.4 1.3-.6 .7-.2 1.5-.2zM51.1 51.6q.8 0 1.4-.3 .7-.3 1.2-.9 .5-.5 .8-1.3 .2-.8 .2-1.9 0-1.1-.2-2-.3-1-.8-1.7-.5-.7-1.3-1.1-.7-.4-1.8-.4-.8 0-1.4 .3-.7 .3-1.2 .8-.5 .6-.8 1.4-.2 .8-.2 1.8 0 1.1 .2 2.1 .3 .9 .8 1.6 .5 .8 1.3 1.2 .7 .4 1.8 .4zM63.7 42.1q-.9 0-1.6 .1-.7 .1-1.2 .2-.5 .1-1 .2l.2-1.2q.1 0 .3 .1 .1 0 .4 0 .2 0 .4 0 .3 0 .5 0 .2 0 .3 0 .2 0 .3 0h4.2q0 0 .2 0 .2 0 .4 0 .2 0 .4 0 .3 0 .5 0 .2 0 .4 0 .2-.1 .2-.1l.3 1.2q-.5-.1-1.1-.2-.5-.1-1.2-.2-.7-.1-1.6-.1v7q0 .7 .1 1.1 0 .5 0 .8 0 .4 .1 .6 0 .2 0 .4v0h-1.7v0q0-.2 .1-.4 0-.2 0-.6 .1-.3 .1-.8 0-.4 0-1.1zM72.9 41.5q.9 0 1.8 0 .9 0 1.7 0 .7 0 1.3-.1 .5 0 .7 0l-.4 1q-.2-.1-.5-.2-.3 0-.7 0-.4-.1-.9-.1-.2 0-.4 0-.3 0-.5 0-.3 .1-.6 .1v4q.8 0 1.4-.1 .6 0 1 0 .5-.1 .9-.1l-.2 1q-.5 0-1-.1-.5-.1-1-.1-.6 0-1.1 0v4.6q.9 0 1.6-.1 .8-.1 1.3-.2 .6-.1 1.2-.2l-.3 1.2q0 0-.2-.1-.2 0-.4 0-.2 0-.5 0-.2 0-.4 0-.2 0-.4 0-.2 0-.2 0h-3.2v0q0-.2 .1-.4 0-.2 .1-.6 0-.3 0-.8 0-.4 0-1.1v-4.7q0-.7 0-1.1 0-.5 0-.8-.1-.4-.1-.6-.1-.2-.1-.4v0zM84.8 51.4q.9 0 1.6-.1 .7-.1 1.3-.2 .6-.1 1.1-.2l-.2 1.2q-.1 0-.3-.1-.1 0-.4 0-.2 0-.4 0-.3 0-.5 0-.2 0-.3 0-.2 0-.3 0h-3.1v0q0-.2 0-.4 .1-.2 .1-.6 0-.3 0-.8 .1-.4 .1-1.1v-4.7q0-.7-.1-1.1 0-.5 0-.8 0-.4-.1-.6 0-.2 0-.4v0h1.7v0q0 .2-.1 .4 0 .2 0 .6-.1 .3-.1 .8 0 .4 0 1.1z';
// prettier-ignore
const STOREWORD = 'M-29.1 -11.2h-.2q0-.2-.2-.5-.2-.2-.4-.5-.3-.2-.7-.4-.3-.1-.8-.1-.5 0-.9 .1-.3 .1-.5 .4-.3 .3-.4 .6-.1 .3-.1 .8 0 .6 .4 1.2 .3 .6 .9 1.2 .6 .6 1.2 1.2 .7 .6 1.2 1.3 .6 .6 1 1.3 .4 .7 .4 1.5 0 .6-.2 1.2-.3 .6-.7 1.1-.4 .5-1.1 .8-.7 .3-1.6 .3-.6 0-1-.1-.5-.1-.9-.3-.4-.1-.8-.3-.3-.1-.5-.3l.2-2h.3q.1 .4 .3 .8 .2 .4 .6 .7 .3 .3 .7 .5 .5 .2 1 .2 .5 0 .9-.2 .3-.1 .6-.4 .3-.2 .4-.6 .2-.3 .2-.7 0-.6-.3-1.1-.2-.5-.5-1-.4-.4-.8-.8-.5-.5-.9-.9-.5-.4-.9-.8-.5-.5-.8-1-.4-.5-.6-1.1-.2-.6-.2-1.3 0-.7 .3-1.3 .3-.6 .8-1 .4-.4 1-.6 .6-.2 1.2-.2 .5 0 .9 0 .4 .1 .7 .2 .3 .1 .5 .2 .3 .1 .4 .2zM-18.5 -12.5q-1 0-1.9 .1-.9 .1-1.6 .2-.7 .2-1.3 .3l.3-1.5q.1 0 .3 0 .2 0 .5 .1 .3 0 .6 0 .3 0 .6 0 .2 0 .4 0 .3 0 .3 0h5.3q.1 0 .3 0 .3 0 .5 0 .3 0 .6 0 .3 0 .6 0 .2-.1 .5-.1 .2 0 .3 0l.3 1.5q-.6-.1-1.4-.3-.6-.1-1.5-.2-.9-.1-2-.1v8.9q0 .8 .1 1.4 0 .5 0 1 0 .4 .1 .7 0 .3 .1 .5v0h-2.2v0q0-.2 .1-.5 0-.3 .1-.7 0-.5 0-1 0-.6 0-1.4zM-.5 -13.5q1.5 0 2.8 .5 1.3 .5 2.3 1.4 .9 .9 1.5 2.2 .5 1.3 .5 2.8 0 .9-.2 1.8-.2 .8-.6 1.6-.4 .7-.9 1.4-.6 .6-1.4 1.1-.7 .5-1.6 .7-.9 .3-1.9 .3-1.6 0-2.9-.5-1.3-.5-2.2-1.4-1-.9-1.5-2.2-.6-1.3-.6-2.8 0-.9 .2-1.8 .2-.8 .6-1.6 .4-.8 1-1.4 .6-.7 1.3-1.1 .7-.5 1.6-.8 .9-.2 2-.2zM0 -.5q1 0 1.9-.4 .8-.4 1.4-1.1 .7-.7 1-1.7 .3-1 .3-2.3 0-1.4-.3-2.7-.3-1.2-1-2.1-.6-.9-1.6-1.4-.9-.5-2.2-.5-1.1 0-1.9 .4-.9 .3-1.5 1-.6 .7-1 1.7-.3 1.1-.3 2.3 0 1.5 .3 2.7 .4 1.2 1 2.1 .7 .9 1.6 1.4 1 .6 2.3 .6zM14.7 -3.6q0 .8 0 1.4 0 .5 0 1 .1 .4 .1 .7 .1 .3 .1 .5v0h-2.2v0q.1-.2 .1-.5 .1-.3 .1-.7 0-.5 .1-1 0-.6 0-1.4v-6.1q0-.8 0-1.3-.1-.6-.1-1.1 0-.4-.1-.7 0-.3-.1-.5v0l.4 0q.2 .1 .4 .1 .2 0 .4 0 .4 0 1-.1 .6-.1 1.6-.1 .9 0 1.6 .2 .8 .3 1.4 .7 .5 .5 .8 1.2 .3 .6 .3 1.5 0 .7-.1 1.2-.2 .6-.5 1.1-.3 .4-.8 .8-.4 .3-.9 .6l3.2 4.6q.3 .3 .5 .6 .2 .2 .4 .4 .2 .2 .3 .3 .2 .1 .4 .2v0h-2.7q0-.2-.2-.5-.1-.3-.3-.5l-3.3-4.7q-.2 0-.4 .1-.3 0-.5 0-.2 0-.5 0-.3-.1-.5-.1zM14.7 -6.4q.2 0 .5 0 .2 .1 .5 .1 .7 0 1.3-.2 .5-.3 .9-.7 .4-.4 .7-1 .2-.7 .2-1.5 0-.7-.2-1.3-.1-.6-.4-1-.4-.3-.8-.6-.5-.2-1.1-.2-.7 0-1.1 .1-.3 0-.5 .1zM27.9 -13.3q1.2 0 2.3 0 1.2 0 2.1 0 1-.1 1.7-.1 .7 0 .9-.1l-.5 1.3q-.3-.1-.7-.2-.3 0-.8-.1-.5 0-1.2 0-.2 0-.5 0-.3 0-.6 0-.4 0-.7 .1v5q1 0 1.7 0 .8-.1 1.3-.1 .7-.1 1.1-.2l-.2 1.4q-.7-.1-1.4-.2-.5 0-1.2-.1-.7 0-1.3 0v5.8q1.1 0 2-.1 .9-.1 1.6-.2 .8-.2 1.5-.3l-.3 1.5q-.1 0-.3 0-.3-.1-.5-.1-.3 0-.6 0-.3 0-.6 0-.2 0-.5 0-.2 0-.3 0h-4v0q.1-.2 .1-.5 .1-.3 .1-.7 .1-.5 .1-1 0-.6 0-1.4v-6.1q0-.8 0-1.3 0-.6-.1-1.1 0-.4-.1-.7 0-.3-.1-.5v0z';
// Posts along the front, and the dark of the verandah behind them
function verandah(s, at, z) {
  const [x, y] = at(0, this.hh);
  s.fill(box(x, y, this.w, 14), '#3a332f', z + 6, 0, 0.1);
  for (let u = 4; u < this.w; u += 38) s.fill(box(...at(u, this.hh), 6, this.hh + 8), this.col.trim, z + 8, 0, 0.1);
}
// A roof over the shop's front, thick with snow, on thin posts. Papers and notices cover the wall beside the door
function shopFront(s, at, z) {
  const { w, hh } = this,
    [x, y] = at(-10, hh - 4),
    R = dice(5);
  for (const u of [2, 50, w - 8]) s.fill(box(...at(u, hh - 6), 6, hh + 4), this.col.trim, z + 18, 0, 0.1);
  s.fill(path(`M${x} ${y}H${x + w + 20}V${y + 7}H${x}Z`), '#4f463e', z + 18, 0, 0.1);
  s.fill(path(`M${x - 6} ${y + 5}Q${x - 9} ${y - 9} ${x + 12} ${y - 12}Q${x + w / 2} ${y - 16} ${x + w + 10} ${y - 11}Q${x + w + 28} ${y - 9} ${x + w + 25} ${y + 5}Q${x + w * 0.6} ${y + 12} ${x - 6} ${y + 5}Z`), SNOW, z + 22, 0, 0.75); // prettier-ignore
  const [a, b] = at(w / 2, hh + 24);
  s.fill(box(a - 27, b - 8, 54, 15, 1), '#2c3040', z + 4, 0, 0.05);
  s.through([0.64, 0, 0, 0.64, a, b], () => s.fill(path(STOREWORD), '#e6dcc0', z + 5, 0, 0, '#8a6a3c'));
  for (const [u, v, wide, high, c] of [[8, 74, 24, 30, '#2c2a33'], [8, 40, 20, 24, '#d9cfb4'], [31, 38, 14, 20, '#c9a86a']]) {
    s.fill(box(...at(u, v), wide, high), c, z + 6, 0, 0.05);
    for (let i = 0; i < 4; i++) s.ink(path(`M${at(u + 3, 0)[0]} ${at(0, v - 6 - i * 5)[1]}h${R(wide * 0.4, wide - 7)}`), 1.3, c === '#2c2a33' ? 'rgba(236,228,206,.7)' : 'rgba(40,30,30,.6)'); // prettier-ignore
  }
}
// A low verandah with a scalloped edge, and a second chimney
function postFront(s, at, z) {
  const { w, hh } = this,
    [x, y] = at(56, hh - 10),
    wide = w - 112;
  for (const u of [58, 58 + wide / 2 - 24, 58 + wide / 2 + 18, w - 62]) s.fill(box(...at(u, hh - 12), 5, hh), this.col.frame, z + 14, 0, 0.1);
  let d = `M${x} ${y - 6}H${x + wide}V${y + 4}`;
  for (let i = 0; i < 12; i++) d += `q-${wide / 24} 9 -${wide / 12} 0`;
  s.fill(path(`${d}Z`), this.col.frame, z + 15, 0, 0.1);
  s.fill(path(`M${x - 8} ${y - 3}Q${x - 6} ${y - 19} ${x + 14} ${y - 20}H${x + wide - 12}Q${x + wide + 8} ${y - 18} ${x + wide + 8} ${y - 3}Z`), SNOW, z + 18, 0, 0.8); // prettier-ignore
  const [a, b] = at(30, hh + 98);
  s.fill(box(a, b, 20, 70), '#a89c8c', z - 26, 0, 0.2);
  s.fill(box(a - 3, b - 4, 26, 7), '#8d8276', z - 25, 0, 0.4);
  s.fill(path(`M${a - 5} ${b - 2}Q${a + 10} ${b - 17} ${a + 25} ${b - 2}Z`), SNOW, z - 24, 0, 0.8);
}
// Its door is at the far end of the tunnel, and that is the only way in
class Hotel extends House {
  doorway() {}
  knock() {
    drift.knock();
  }
  spotsToTouch() {
    return super.spotsToTouch().filter(s => !s.door);
  }
}
function buildHouses() {
  hotel = new Hotel({ x: 440, z: -270, w: 460, side: 120, hh: 108, gable: 76, long: 1, door: -60, snow: 22, sag: 0.5, col: PALE, walls: level, adorn: verandah, win: [[18, 34, 26, 46], [58, 34, 26, 46], [386, 34, 26, 46], [424, 34, 26, 46]], sideWin: [[0.36, 40, 0.24, 40]] }); // prettier-ignore
  store = new House({ x: 1330, z: -330, w: 158, side: 130, hh: 104, gable: 60, door: 88, snow: 22, col: STORE, walls: boarded, adorn: shopFront, win: [[54, 36, 26, 42]], sideWin: [[0.3, 36, 0.24, 40]] }); // prettier-ignore
  post = new HippedHouse({ x: 1020, z: -600, w: 250, side: 130, hh: 84, gable: 78, door: 102, snow: 18, col: POST, walls: upright, adorn: postFront, win: [[16, 26, 28, 42], [206, 26, 28, 42], [156, 26, 26, 42]], sideWin: [[0.36, 30, 0.24, 36]] }); // prettier-ignore
  court = new HippedHouse({ x: 1570, z: -690, w: 210, side: 110, hh: 118, gable: 50, door: 84, snow: 16, col: STONE, walls: courses, chimney() {}, win: [[20, 34, 18, 48], [50, 34, 18, 48], [146, 34, 18, 48], [176, 34, 18, 48], [36, 96, 12, 12], [160, 96, 12, 12]], sideWin: [] }); // prettier-ignore
  houses = [hotel, store, post, court];
}

/* ---------- What stands around ---------- */
// A telegraph pole with a weather vane on top. The vane spins when it is touched
class Pole extends Thing {
  spin = 0;
  turn = 0.6;
  tick(dt) {
    this.spin = Math.max(0, this.spin - dt * 2.6);
    this.turn += (this.spin * 2 + (calm ? 0 : 0.16 * Math.sin(world.time * 0.4))) * dt;
  }
  extra() {
    const s = parts.vane,
      c = Math.cos(this.turn);
    if (this.turn !== this.was) {
      this.was = this.turn;
      s.clear();
      s.line(path('M60 60V26'), 3, '#2c2a34', 0, 0, 0.2);
      s.line(path('M34 50H86'), 2.4, '#2c2a34', 1, 0, 0.3);
      for (const x of [34, 86]) s.fill(oval(x, 50, 4), '#3b3844', 1, 0, 0.3);
      s.line(path(`M${60 - c * 34} 26H${60 + c * 34}`), 3.4, '#4a4654', 2, 0, 0.4);
      s.fill(path(`M${60 + c * 42} 26L${60 + c * 30} 19V33Z`), '#4a4654', 3, 0, 0.3);
      s.fill(path(`M${60 - c * 38} 15L${60 - c * 18} 20V32L${60 - c * 38} 37Z`), '#5c5868', 3, 0, 0.3);
    }
    draw(s, this.x, this.y - 330 * this.k, { k: this.k, py: 58 / 64, sz: this.z + 1, fog: 0.4, em: 0 });
  }
}
function buildParts() {
  const R = dice(29);
  buildDrift();
  parts.vane = new Sheet(120, 64, { ss: 2, live: 1 });
  {
    const s = (parts.pole = new Sheet(120, 350, { ss: 1.6, snow: 1 }));
    s.fill(path('M55 348L57 18H63L65 348Z'), '#6b5a4c', 0, 0, 0.1);
    for (let i = 0; i < 9; i++) s.ink(path(`M${R(57, 62)} ${R(30, 260)}v${R(20, 70)}`), 1, 'rgba(20,14,14,.4)');
    s.fill(box(34, 66, 52, 6), '#5d4e42', 2, 0, 0.2);
    for (const x of [38, 80]) s.fill(box(x - 2, 56, 6, 10, 2), '#d8dde6', 3, 0, 0.3);
    s.line(path('M34 64H86'), 5, SNOW, 5, 0, 0.8);
    s.fill(path('M52 18Q60 6 68 18Z'), SNOW, 5, 0, 0.8);
  }
  {
    // the wire, white with frost
    const s = (parts.wire = new Sheet(900, 70, { ss: 1.4, snow: 1 }));
    for (const d of [0, 1]) {
      const line = path(`M0 ${8 + d * 5}Q420 ${74 + d * 5} 900 ${14 + d * 8}`);
      s.line(line, 1.6, '#23212c', 0, 0, 0);
      s.line(line, 4.4, SNOW, 2, 0, 0.7);
    }
  }
  {
    // the hotel's sign and its lantern, on one post
    const s = (parts.lamp = new Sheet(150, 260, { ss: 2, snow: 1 }));
    s.fill(box(70, 40, 8, 216), '#5f5044', 0, 0, 0.1);
    s.fill(box(20, 58, 100, 6), '#5f5044', 1, 0, 0.2);
    for (const x of [26, 66]) s.ink(path(`M${x} 62v10`), 2, '#1c1a20');
    s.fill(box(18, 72, 56, 40, 2), '#2c3040', 4, 0, 0.1);
    s.through([0.62, 0, 0, 0.62, 9, 65], () => {
      for (const d of [KIANDRA, HOTEL]) s.fill(path(d), '#e6dcc0', 6, 0, 0, '#8a6a3c');
    });
    // glass, wider at the top, under an iron cap with a spike
    s.ink(path('M110 62v8'), 2, '#1c1a20');
    s.fill(path('M98 78H122L117 104H103Z'), '#6b4a24', 4, 0, 0, '#ffc766');
    s.fill(oval(110, 93, 4, 8), '#fff', 5, 0, 0, '#fff2c8');
    s.ink(path('M98 78L103 104M122 78L117 104M110 78v26'), 1.8, '#1c1a20');
    s.fill(path('M94 79H126L116 70H104Z'), '#23212a', 6, 0, 0.4);
    s.fill(box(102, 103, 16, 4, 1), '#23212a', 6, 0, 0.2);
    s.line(path('M20 55H120'), 6, SNOW, 6, 0, 0.8);
    s.fill(path('M96 73Q110 58 124 73Z'), SNOW, 8, 0, 0.8);
    s.fill(path('M64 42Q74 26 84 42Z'), SNOW, 8, 0, 0.8);
  }
  parts.pair = [0, 1].map(n => {
    const s = new Sheet(60, 130, { ss: 2 });
    standingSkis(s, 30, 128, 118 - n * 12, n ? '#75604a' : '#8b7355');
    s.line(path(n ? 'M46 128L52 8' : 'M14 128L8 4'), 3.4, '#a88a62', 2, 0, 0.2); // one stick to a pair
    return s;
  });
  {
    // the rail outside the store, with skis left against it
    const s = (parts.rail = new Sheet(150, 130, { ss: 2, snow: 1 }));
    standingSkis(s, 122, 126, 104, '#7a654c');
    for (const x of [14, 92]) s.fill(box(x, 62, 7, 66), '#6b5a4c', 3, 0, 0.1);
    s.fill(box(8, 60, 98, 7), '#6b5a4c', 4, 0, 0.3);
    s.fill(path('M4 62Q6 46 24 48Q56 42 90 47Q110 46 110 62Q56 66 4 62Z'), SNOW, 6, 0, 0.8);
  }
  parts.wood = woodpile(8, 5, R);
  {
    // a canvas sack for letters, hung on a post
    const s = (parts.mail = new Sheet(90, 160, { ss: 2.4, snow: 1 }));
    block(s, 14, 34, 11, 124, 8, '#6b5a4c');
    block(s, 14, 36, 58, 8, 8, '#6b5a4c');
    s.line(path('M52 42V56'), 2.4, '#2a2420', 6);
    s.fill(path('M44 58Q54 52 64 58Q74 84 72 106Q54 116 36 106Q34 84 44 58Z'), '#cdbf9c', 6, 0, 0.2);
    s.ink(path('M46 64Q42 86 44 104M62 64Q66 84 63 106'), 1.4, 'rgba(70,50,30,.4)');
    s.line(path('M43 60Q54 66 65 60'), 3.4, '#6b3a2c', 8, 0, 0.2);
    s.through([1, 0, 0, 1, 54, 90], () => s.fill(path(MAIL), '#3a2c24', 9, 0, 0));
    s.fill(path('M8 36Q10 20 30 22Q60 18 76 26Q82 32 78 37Z'), SNOW, 10, 0, 0.8);
  }
  parts.hung = hungLantern();
  parts.legs = boardLegs('#75675a', dice(5));
  parts.board = noticeBoard({ wood: '#75675a', back: '#51463d' });
  parts.sign = mapBoard({ post: '#51463d', wood: '#a59d8c', snow: 18 });
  Object.assign(parts, snowman());
}
// prettier-ignore
const MAIL = 'M-13.3 0q.1-.1 .2-.3 0-.1 .1-.3 0-.4 .1-.8 .1-.4 .1-.9 .1-.5 .2-1 0-.5 .1-.9 .1-.5 .1-.9 .1-.5 .1-.9 .1-.3 .1-.6 .1-.3 .1-.4h.6l3.1 5.7 3-5.7h.5l.8 5.8q0 .3 0 .5 .1 .2 .1 .3 .1 .1 .1 .2 0 .1 .1 .2v0h-1.3v0q.1-.1 .1-.2 0-.1 0-.3 0-.1 0-.1 0-.1 0-.2l-.6-4.6-2.9 5.4-.3-.1-2.9-5.4q-.2 1.2-.3 2.2-.1 .4-.2 .8 0 .4 0 .8-.1 .3-.1 .6 0 .3 0 .4 0 .2 0 .3 0 .1 0 .2 0 .1 0 .2h-1zM3.1 0v0q0 0 0-.1 0 0 0-.1 0-.1 0-.3 0-.2-.2-.5l-.6-1.3q-.2 0-.7 0-.4 0-1 0-.4 0-.7 0-.4 0-.7 0l-.5 1.3q-.1 .2-.2 .4-.1 .2-.1 .4 0 .1 .1 .1 0 .1 0 .1v0h-1v0q.1-.1 .2-.3 .1-.3 .3-.6l2.8-6.2h.4l2.6 5.9q.1 .2 .2 .4 .1 .2 .2 .4 .1 .1 .2 .2 0 .2 .1 .2v0zM0 -2.7q.2 0 .5 0 .3 0 .6 0 .3 0 .6 0 .2 0 .4 0l-1.3-3.1-1.4 3.1zM6.1 0q0-.1 .1-.3 0-.1 0-.3 0-.3 0-.6 0-.3 0-.7v-3.2q0-.4 0-.7 0-.3 0-.6 0-.2 0-.3-.1-.2-.1-.3v0h1.2v0q-.1 .1-.1 .3 0 .1 0 .3-.1 .3-.1 .6 0 .3 0 .7v3.2q0 .4 0 .7 0 .3 .1 .6 0 .2 0 .3 0 .2 .1 .3v0h-1.2zM10.7 -.4q.6 0 1.1-.1 .5 0 .8-.1 .5-.1 .8-.2l-.1 .8q-.1 0-.2 0-.1 0-.3 0-.1 0-.3 0-.1 0-.3 0-.1 0-.2 0-.1 0-.2 0h-2.1v0q0-.1 .1-.3 0-.1 0-.3 0-.3 0-.6 0-.3 0-.7v-3.2q0-.4 0-.7 0-.3 0-.6 0-.2 0-.3-.1-.2-.1-.3v0h1.2v0q-.1 .1-.1 .3 0 .1 0 .3 0 .3-.1 .6 0 .3 0 .7z';

function build() {
  things = [];
  paths = [];
  horizon();
  buildHouses();
  buildParts();
  const O = standIn(things);
  standBrow(O, parts.brow);
  drift = new Drift({ sheet: parts.drift, x: 0, z: -218, k: scaleAt(-218) });
  pole = new Pole({ sheet: parts.pole, x: 0, z: -540, k: scaleAt(-540), solid: 1, sink: 8, fog: 0.4, touch: frost });
  wire = O(parts.wire, 0, -545, { k: 0.82, px: 0, py: 0, fog: 0.4, flat: 1, shadow: false, touch: frost });
  lamp = new Flame({ sheet: parts.lamp, x: 0, z: -150, high: 164, right: 35, range: 420, color: [1.6, 0.84, 0.31], solid: 1, sink: 8 }); // prettier-ignore
  pairs = parts.pair.map(sheet => O(sheet, 0, -172, { sink: 14, bend: 0.03, fog: 0.1 }));
  wood = O(parts.wood, 0, -205, { k: 0.85, sink: 10, solid: 1, fog: 0.2 });
  feeds(wood, hotel);
  rail = O(parts.rail, 0, -312, { sink: 12, solid: 1, fog: 0.2 });
  mail = O(parts.mail, 0, 0, { sink: 10, solid: 1, fog: 0, touch: () => api.onmail && api.onmail() });
  board = standBoard(O, parts);
  sign = standMap(O, parts.sign, 1690);
  lamps = [(signLamp = mapLamp(sign, { sheet: parts.hung, k: 0.72, py: 6 / 104, color: [1.3, 0.72, 0.28] }))];
  things.push(...houses, drift, pole, lamp);
  feet = [[mail, 0], [lamp, 0, 0.6], [pole, 0, 0.6], [rail, -40, 0.6], [rail, 40, 0.6], [wood, -40, 0.6], [wood, 40, 0.6], ...pairs.map(p => [p, 0, 0.5]), ...mapFeet(sign), ...[-67, 67].map(d => [board.legs, d])]; // prettier-ignore
}
// The vane spins, and the frost lets go of the wire from the pole outward
function frost() {
  pole.spin = 5;
  const { k } = wire;
  for (let i = 0; i < 14; i++) {
    const t = (i + 0.5) / 14,
      x = wire.x + t * parts.wire.w * k,
      y = wire.y + (10 + 118 * t * (1 - t)) * k;
    if (x > world.view.x + world.view.w) break;
    wire.carve(x, y, 30 * k);
    puff(x, groundY(wire.z) - y, wire.z + 6, 4, 14, 8);
  }
}

/* ---------- Visitors ---------- */
// Dark wool and felt hats, and one long dress with a collar of lace
const WOOL = { coat: '#3b3f4e', coatD: '#2c2f3c', mitten: '#3a302c', scarf: '#b9ab8c', trouser: '#34323a', hat: '#2b2930' },
  LOOKS = [
    WOOL,
    { ...WOOL, coat: '#5a4a3e', coatD: '#43372f', scarf: '#8a3a34', hat: '#453a34' },
    { ...WOOL, coat: '#2c2b38', coatD: '#22212c', scarf: '#ece4d2', hat: '#3a2a26', long: 1 }
  ],
  SKIS = { tail: 0, tip: 126 },
  GONE = -9000; // where a pair of skis is while someone is out on it
// Someone comes up the tunnel, takes the skis that stand beside it, and is off down the street
function guest() {
  if (drift.guest || drift.open < DUG) return null;
  const sheet = live('guest', 160, 150),
    x = drift.door,
    [pair] = pairs,
    v = world.view,
    way = [[0, x, -214, 0.46], [1.5, x + 4, -206, 0.62], [2.8, x - 4, -160, 0.8], [3.8, x - 26, -140, 0.82], [5, x + 20, -110, 0.84], [5 + (v.x + v.w + 120 - x) / 120, v.x + v.w + 120, -20, 0.92]], // prettier-ignore
    hands = handsUp(),
    me = new Actor({ sheet, x, z: -214, k: 0.46, px: 66 / 160, py: 142 / 150, em: 3, hitW: 40, hitH: 128 });
  let now = 0,
    last = 0;
  drift.guest = 1;
  const off = () => now > 3.8;
  me.paint = t => {
    sheet.clear();
    const go = hands.up > 0.3 ? 0 : t;
    if (off()) onSkis(sheet, go, LOOKS[2], SKIS);
    else person(sheet, go, LOOKS[2]);
  };
  me.touch = me.onhit = hands.raise;
  return {
    step(t, dt) {
      hands.tick(dt);
      if (hands.up <= 0.3) now += dt;
      follow(me, way, now);
      me.x += drift.door - x; // the screen may have been turned since
      const late = now - way.at(-1)[0]; // and the edge may be farther off
      if (late > 0) me.x += late * 120;
      if (off() && pair.x > GONE) {
        pair.x = GONE; // they are on someone's feet
        puff(pair.home, 30, pair.z, 8, 40);
      }
      if (now > 1.5 && now - last > 0.3) {
        last = now;
        footprint(me.x, me.z, off() ? 3 : 5);
      }
      if (me.x < world.view.x + world.view.w + 110) return true;
      pair.x = pair.home;
      drift.guest = 0;
      return false;
    },
    lights(add) {
      add(me.x + (me.flip ? -24 : 24) * me.k, me.up + 40 * me.k, me.z + 6, 230 * me.k, [1.4, 0.7, 0.25]);
    },
    things: () => [me]
  };
}
// The post, on skis, when no horse can get through: a sack over each shoulder, a beard, and one long stick
function postie() {
  const s = live('postie', 190, 170),
    hands = handsUp(),
    paint = t => {
      const still = hands.up > 0.2,
        go = still ? 0 : t * 0.8,
        y = bob(go);
      s.through([1, 0, 0, 1, 26, 22], () => {
        for (const d of [0, 1]) s.fill(path(`M${46 - d * 8} ${54 + y}Q${22 - d * 4} ${58 + y} ${26 - d * 6} ${92 + y}Q${44 - d * 4} ${100 + y} ${58 - d * 4} ${84 + y}Z`), d ? '#cbbd98' : '#e6d9b6', d ? 0 : 7, -0.2, 0.2); // prettier-ignore
        onSkis(s, go, { ...LOOKS[1], oneArm: 1, hair: still && '#8d8478' }, { ...SKIS, stick: 0 });
        s.fill(path(`M66 ${44 + y}Q74 ${50 + y} 81 ${44 + y}Q82 ${60 + y} 72 ${64 + y}Q64 ${58 + y} 66 ${44 + y}Z`), '#b9aea0', 6, 0.1, 0.2);
        if (!still) brim(s, go, LOOKS[1].hat);
        // the hand with the stick, and the other lifts the hat
        s.line(path(`M106 ${30 + y}L90 142`), 4, '#a88a62', 11, 0, 0.2);
        s.line(path(`M70 ${64 + y}Q84 ${78 + y} 98 ${74 + y}`), 9, LOOKS[1].coatD, 10, 0.2, 0.3);
        s.fill(oval(99, 74 + y, 5), LOOKS[1].mitten, 12);
        lantern(s, 62, 96 + y, 0.46, 12);
        if (still) {
          const up = hands.up * 22;
          s.line(path(`M64 62Q50 46 60 ${34 - up}`), 8, LOOKS[1].coatD, 9, 0, 0.3);
          s.fill(path(`M46 ${34 - up}Q68 ${28 - up} 90 ${33 - up}Q68 ${40 - up} 46 ${34 - up}Z`), LOOKS[1].hat, 13, 0, 0.5);
          s.fill(path(`M55 ${32 - up}Q56 ${14 - up} 68 ${16 - up}Q81 ${14 - up} 81 ${32 - up}Z`), LOOKS[1].hat, 14, 0, 0.3);
        }
      });
    };
  return pausing(crossing({ sheet: s, paint, z: 60, k: 0.94, speed: 62, hitW: 50, hitH: 142, lamp: [88, 50], tracks: [5, -5], every: 12, tone: 0.5 }), hands); // prettier-ignore
}
// Three children on short skis, one behind the other. The first has the lantern and the last an enormous straw hat
function children() {
  const s = live('children', 330, 130),
    // each with the color and the width of their brim, if they have one
    kids = [
      [{ ...LOOKS[0], oneArm: 1, scarf: '#e6dcc6' }, '#d8b468', 31],
      [{ ...LOOKS[1], oneArm: 1 }],
      [{ ...LOOKS[0], coat: '#4a4658', scarf: '#c9504a' }, LOOKS[0].hat, 17]
    ],
    paint = t =>
      kids.forEach(([look, color, wide], i) => {
        const go = t + i * 0.7;
        s.through([0.7, 0, 0, 0.7, 6 + i * 104, 20], () => {
          onSkis(s, go, look, { tail: 24, tip: 100, stick: 0 });
          if (color) brim(s, go, color, wide);
          if (look.oneArm) s.line(path('M70 64Q84 74 94 66'), 8, look.coatD, 9, 0.2, 0.3);
        });
      });
  return crossing({ sheet: s, paint, z: -60, k: 0.9, speed: 66, hitW: 130, hitH: 100, lamp: [283, 34], tracks: [5, -5], every: 12, tone: 0.5 }); // prettier-ignore
}

/* ---------- The sticker ---------- */
// The words on it, as an outline of their letters
// prettier-ignore
const NAME = 'M339.3 824.2v1.8h-24v-1.8h4.2l-12.2-22.4-3.9 4.9v17.5h4.6v1.8h-23v-1.8h4.6v-47.9h-4.6v-1.8h23v1.8h-4.6v27.2l21.3-27.2h-8.4v-1.8h18.7v1.8h-7.8l-10.8 13.8 18.9 34.1zM376.9 826h-23v-1.8h4.6v-47.9h-4.6v-1.8h23v1.8h-4.6v47.9h4.6zM448.8 824.2v1.8h-24.2v-1.8h5.4l-6.1-12.8h-18.6l-5.4 12.8h7.3v1.8h-15.7v-1.8h6.1l21.1-50.6h2.3l23.4 50.6zM406.1 809.4h16.8l-9-18.7zM468.9 824.2h7.4v1.8h-14.8v-1.8h5.6v-43.8q-3-4.1-5.6-4.1v-1.8h17.2l25.9 30.6v-28.8h-7.4v-1.8h15.7v1.8h-6.5v50.6h-1.8l-35.7-44.2zM551.4 826h-23v-1.8h4.6v-47.9h-4.6v-1.8h23q6.8 0 12.3 2.2 5.5 2.3 8.9 6 6.9 7.6 6.9 17.3 0 13-6.9 19.5-6.9 6.5-21.2 6.5zM546.8 824.2q9.9 0 14.4-5.4 4.4-5.4 4.4-17.6 0-12.2-4.8-18.5-4.8-6.4-14-6.4zM612.5 776.3v23.8q9.2 0 12.3-2.7 3.1-2.7 3.1-8.9 0-6.3-3.2-9.2-3.2-3-12.2-3zM648.6 826.9h-4q-11.5 0-16-4.9-3.6-3.9-4.9-10.3-.6-2.6-1.2-4.8-1.5-5-6-5h-4v22.3h4.6v1.8h-23v-1.8h4.6v-47.9h-4.6v-1.8h24.2q23.4 0 23.4 13.7 0 5.4-3.9 8.8-4 3.4-10.2 3.4v.7q9.2 0 12.8 12.1 1.9 6.5 3.8 9.2 1.8 2.7 4.4 2.7zM717.8 824.2v1.8h-24.2v-1.8h5.4l-6.2-12.8h-18.5l-5.4 12.8h7.3v1.8h-15.7v-1.8h6.1l21.1-50.6h2.3l23.4 50.6zM675.1 809.4h16.8l-9-18.7z';
// prettier-ignore
const WHERE = 'M395.9 876v-.1q.1 0 .1-.2 0-.2 0-.3 0-.5-.1-1-.2-.6-.5-1.5l-1.9-4.3q-.9 0-2.4 0-1.4 0-3.1 0-1.2 0-2.4 0-1.1 0-2.1 0l-1.8 4.2q-.2 .5-.5 1.2-.2 .7-.2 1.4 0 .2 0 .4 0 .1 .1 .1v.1h-3.2v-.1q.3-.3 .7-1 .4-.8 .9-1.9l9-19.9h1.2l8.5 19.1q.3 .7 .6 1.3 .3 .7 .6 1.2 .3 .5 .5 .8 .2 .3 .3 .4v.1zM385.8 867.3q.9 0 1.9 0 .9-.1 1.8-.1 .9 0 1.8 0 .8 0 1.5 0l-4.4-9.9-4.3 10zM428.2 859.7q0-1.3-.1-2.3 0-1-.1-1.7 0-.7-.1-1.2-.1-.5-.2-.8v-.1h2.8v.1q-.1 .3-.2 .8-.1 .5-.1 1.2-.1 .7-.1 1.7 0 1 0 2.3v8.5q0 2.2-.7 3.8-.6 1.5-1.8 2.6-1.1 1-2.7 1.4-1.6 .5-3.5 .5-1.9 0-3.5-.5-1.6-.4-2.9-1.4-1.2-.9-1.9-2.5-.6-1.6-.6-3.8v-8.6q0-1.3-.1-2.3 0-1-.1-1.7 0-.7-.1-1.2-.1-.5-.2-.8v-.1h3.8v.1q-.1 .3-.2 .8-.1 .5-.2 1.2 0 .7-.1 1.7 0 1 0 2.3v8.8q0 1.8 .6 3.1 .5 1.2 1.4 1.9 .9 .7 2.1 1 1.1 .3 2.3 .3 1.2 0 2.4-.3 1.2-.3 2.1-1 .9-.7 1.4-1.9 .6-1.3 .6-3.1zM454.2 857.2h-.3q-.2-.4-.4-.9-.3-.4-.8-.8-.4-.4-1-.7-.7-.2-1.5-.2-.8 0-1.4 .2-.6 .2-1 .7-.4 .4-.6 1-.2 .5-.2 1.2 0 1.2 .6 2.2 .7 1 1.6 2 1 1 2.1 2 1.1 1 2.1 2.1 .9 1.1 1.5 2.2 .7 1.2 .7 2.6 0 1-.4 2-.3 1-1.1 1.9-.7 .8-1.9 1.3-1.1 .5-2.7 .5-.9 0-1.7-.2-.8-.1-1.5-.4-.7-.2-1.2-.5-.5-.3-.9-.5l.4-3.5h.4q.1 .8 .5 1.4 .4 .7 1 1.2 .6 .5 1.3 .8 .7 .3 1.6 .3 .8 0 1.4-.2 .7-.3 1.1-.7 .5-.4 .7-1 .3-.6 .3-1.3 0-1-.4-1.8-.4-.9-1-1.6-.5-.8-1.3-1.5-.7-.7-1.5-1.4-.8-.7-1.5-1.5-.8-.7-1.4-1.6-.5-.8-.9-1.8-.4-1-.4-2.1 0-1.3 .5-2.3 .5-1 1.3-1.7 .8-.7 1.8-1 1-.4 2-.4 .8 0 1.5 .1 .6 .1 1.2 .3 .5 .2 .9 .4 .4 .1 .6 .2zM475.3 855q-1.8 0-3.3 .1-1.5 .2-2.6 .4-1.2 .2-2.2 .5l.4-2.5q.2 0 .6 0 .4 0 .8 0 .5 0 1 .1 .5 0 1 0 .4 0 .8 0 .3 0 .5 0h8.9q.2 0 .5 0 .4 0 .8 0 .5 0 1 0 .5-.1 .9-.1 .5 0 .9 0 .3 0 .5 0l.5 2.5q-1-.3-2.3-.5-1-.2-2.5-.4-1.5-.1-3.4-.1v14.9q0 1.3 .1 2.3 0 1 .1 1.7 0 .7 .1 1.2 .1 .5 .2 .8v.1h-3.7v-.1q.1-.3 .1-.8 .1-.5 .2-1.2 0-.7 .1-1.7 0-1 0-2.3zM501.8 869.9q0 1.3 .1 2.3 0 1 .1 1.7 0 .7 .1 1.2 .1 .5 .2 .8v.1h-3.8v-.1q.1-.3 .2-.8 .1-.5 .1-1.2 .1-.7 .1-1.7 .1-1 .1-2.3v-10.2q0-1.3-.1-2.3 0-1-.1-1.7 0-.7-.1-1.2-.1-.5-.2-.8v-.1l.7 .1q.3 0 .6 0 .4 0 .8 0 .6 0 1.6-.1 1.1-.2 2.7-.2 1.5 0 2.8 .4 1.2 .4 2.2 1.2 .9 .8 1.4 1.9 .6 1.1 .6 2.6 0 1.1-.3 2.1-.3 .9-.8 1.7-.6 .8-1.3 1.4-.7 .6-1.6 1l5.5 7.7q.4 .6 .7 1 .4 .4 .7 .7 .3 .3 .6 .5 .3 .2 .6 .3v.1h-4.5q-.1-.3-.3-.8-.3-.5-.6-1l-5.5-7.8q-.4 .1-.8 .1-.3 0-.7 0-.4 0-.9 0-.4 0-.9-.1zM501.8 865.2q.4 0 .9 .1 .4 0 .8 0 1.2 0 2.2-.3 .9-.4 1.6-1.1 .7-.7 1.1-1.8 .3-1.1 .3-2.5 0-1.2-.2-2.1-.3-1-.8-1.6-.5-.7-1.3-1.1-.8-.3-1.9-.3-1.1 0-1.7 .1-.7 .1-1 .2zM542.9 876v-.1q.1 0 .1-.2 0-.2 0-.3 0-.5-.1-1-.2-.6-.5-1.5l-1.9-4.3q-.9 0-2.4 0-1.4 0-3.1 0-1.2 0-2.4 0-1.1 0-2.1 0l-1.8 4.2q-.2 .5-.5 1.2-.2 .7-.2 1.4 0 .2 0 .4 0 .1 .1 .1v.1h-3.2v-.1q.3-.3 .7-1 .4-.8 .9-1.9l9-19.9h1.2l8.5 19.1q.3 .7 .6 1.3 .3 .7 .6 1.2 .3 .5 .5 .8 .2 .3 .3 .4v.1zM532.8 867.3q.9 0 1.9 0 .9-.1 1.8-.1 .9 0 1.8 0 .8 0 1.5 0l-4.4-9.9-4.3 10zM562.4 874.6q1.9 0 3.4-.1 1.6-.2 2.7-.4 1.4-.2 2.5-.5l-.5 2.5q-.2 0-.5 0-.4 0-.9 0-.4-.1-.9-.1-.6 0-1 0-.5 0-.8 0-.4 0-.5 0h-6.8v-.1q.1-.3 .2-.8 .1-.5 .2-1.2 0-.7 .1-1.7 0-1 0-2.3v-10.2q0-1.3 0-2.3-.1-1-.1-1.7-.1-.7-.2-1.2-.1-.5-.2-.8v-.1h3.8v.1q-.1 .3-.2 .8-.1 .5-.1 1.2-.1 .7-.1 1.7-.1 1-.1 2.3zM584 875.9q.1-.3 .2-.8 0-.5 .1-1.2 .1-.7 .1-1.7 0-1 0-2.3v-10.2q0-1.3 0-2.3 0-1-.1-1.7-.1-.7-.1-1.2-.1-.5-.2-.8v-.1h3.7v.1q-.1 .3-.2 .8 0 .5-.1 1.2 0 .7-.1 1.7 0 1 0 2.3v10.2q0 1.3 0 2.3 .1 1 .1 1.7 .1 .7 .1 1.2 .1 .5 .2 .8v.1h-3.7zM617.8 876v-.1q.1 0 .1-.2 0-.2 0-.3 0-.5-.1-1-.2-.6-.5-1.5l-1.9-4.3q-.9 0-2.4 0-1.4 0-3.1 0-1.2 0-2.4 0-1.1 0-2.1 0l-1.8 4.2q-.2 .5-.5 1.2-.2 .7-.2 1.4 0 .2 0 .4 0 .1 .1 .1v.1h-3.2v-.1q.3-.3 .7-1 .4-.8 .9-1.9l9-19.9h1.2l8.5 19.1q.3 .7 .6 1.3 .3 .7 .6 1.2 .3 .5 .5 .8 .2 .3 .3 .4v.1zM607.7 867.3q.9 0 1.9 0 .9-.1 1.8-.1 1 0 1.8 0 .8 0 1.5 0l-4.4-9.9-4.3 10z';
const sticker = () => {
  const N = '#16224a',
    S = '#eef2fb',
    A = '#ffc766',
    R = dice(31),
    dots = Array.from({ length: 70 }, () => `<circle cx="${R(80, 920) | 0}" cy="${R(80, 330) | 0}" r="${R(1.4, 3.6).toFixed(1)}"/>`).join(''),
    star = (x, y, r) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z"/>`,
    ribs = Array.from({ length: 30 }, (_, i) => `M${95 + i * 28} 372V480`).join(''),
    ski = (x, lean) =>
      `<path d="M${x - 12} 742L${x - 13 + lean} 440Q${x + lean * 1.2} 396 ${x + lean * 1.4 + 4} 392Q${x + 13 + lean} 420 ${x + 13 + lean} 446L${x + 12} 742Z" fill="#a8733c"/><path d="M${x - 14 + lean * 0.5} 604h28" stroke="#4a2f1c" stroke-width="13"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1400" height="1400">
<clipPath id="stk"><circle cx="500" cy="500" r="430"/></clipPath><linearGradient id="sts" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b8702c"/><stop offset="1" stop-color="#ffd48a"/></linearGradient>
<circle cx="500" cy="500" r="462" fill="#fff"/><circle cx="500" cy="500" r="430" fill="${N}"/>
<g clip-path="url(#stk)"><g fill="${S}">${dots}${star(470, 290, 24)}${star(540, 132, 22)}${star(442, 176, 22)}${star(574, 218, 19)}<circle cx="522" cy="246" r="5"/></g>
<path d="M50 366H950V486H50Z" fill="#6c768c"/><path d="${ribs}" stroke="#4d566c" stroke-width="7"/><path d="M50 340Q300 322 520 334T950 330V384Q720 398 500 386T50 392Z" fill="${S}"/>
<path d="M50 470Q160 452 280 462T520 440T760 466T950 456V960H50Z" fill="${S}"/><path d="M50 560Q200 520 330 560V760H50ZM700 540Q850 520 950 570V760H700Z" fill="#c9d5f0"/>
<path d="M382 746V600Q382 490 500 490Q618 490 618 600V746Z" fill="url(#sts)"/><path d="M432 716V560H568V716Z" fill="#5d4030"/><path d="M448 640V576H552V640Z" fill="#fff0c0"/><path d="M500 576V640M448 606H552" stroke="#5d4030" stroke-width="7"/><path d="M432 716H568L618 748H382Z" fill="#fff0cc"/>
${ski(322, 16)}${ski(362, 2)}${ski(638, -2)}${ski(678, -16)}
<path d="M50 742H950V960H50Z" fill="${N}"/><path d="M50 742H950" stroke="#c9504a" stroke-width="7"/></g>
<circle cx="500" cy="500" r="430" fill="none" stroke="${A}" stroke-width="7"/><path d="${NAME}" fill="${A}"/><path d="${WHERE}" fill="${S}"/></svg>`;
};

/* ---------- The place ---------- */
export default {
  id: 'kiandra',
  name: 'Kiandra, Australia',
  picture:
    'A long low hotel with an iron roof, buried to the eaves in snow, and skis standing beside the drift in front. The tunnel through it to the door has filled with snow again, but for a glow at the top. A store, a post office and a small stone courthouse stand under bare white hills, with the Southern Cross above.',
  about: {
    text: 'This is Kiandra, in the Snowy Mountains, on a night in early July around 1900, in a winter of deep snow. It is on Wolgalu Country. The store, the post office and the courthouse have been brought closer together, and the paint is our guess. The town is gone now, but the front of the stone courthouse still stands. To read more:',
    links: [['National Parks on the Kiandra heritage precinct', 'https://www.nationalparks.nsw.gov.au/things-to-do/historic-buildings-places/kiandra-heritage-precinct']] // prettier-ignore
  },
  sticker,
  stickerSays:
    'A sticker from Kiandra: a glowing tunnel through deep snow to a hotel door, with a pair of skis standing on each side, an iron roof above it and the Southern Cross in the sky. It says Kiandra, Australia.',
  notices,
  board: { frame: '#51463d', wood: '#75675a', pin: '#b8342a' },
  focus: 1120,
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
    hotel.x = n ? 640 : 440;
    store.x = n ? 1262 : 1330;
    post.x = n ? 1096 : 1030;
    court.x = n ? 1640 : 1570;
    drift.x = hotel.wx(222);
    pole.x = n ? 1088 : 1262;
    Object.assign(wire, { x: pole.x + 18 * pole.k, z: pole.z - 5, up: 284 * pole.k + 6 });
    pairs.forEach((pair, i) => {
      pair.home = drift.door + (i ? 66 : -66) * drift.k;
      if (pair.x > GONE) pair.x = pair.home; // or someone is out on them
    });
    lamp.x = hotel.wx(n ? 412 : 420);
    wood.x = hotel.wx(hotel.w + 158);
    rail.x = store.wx(n ? 14 : -22);
    const street = n ? 1180 : 1090;
    paths = [
      [[960, 1150], [street - 60, 160], [street, -190], [post.wx(125), -470], [post.wx(125), -585]],
      [[street - 30, 0], [drift.door + 70, -90], [drift.door, -190]],
      [[street, -190], [store.wx(111), -250], [store.wx(111), -315]]
    ]; // prettier-ignore
    at(mail, 0, -80, 0.9);
    mail.x = n ? 1256 : 1230;
    at(board.legs, n ? 0.16 : 0.065, n ? 330 : 40, n ? 0.7 : 0.92);
    board.hang();
    at(sign, n ? 0.85 : 0.9, n ? 220 : 90, n ? 0.76 : 1);
    signLamp.z = sign.z + 16;
  },
  backdrop() {
    const v = world.view,
      tall = v.y < -200,
      left = tall ? 560 : v.x + v.w * 0.47;
    draw(sky, left + (tall ? 300 : 90), tall ? -400 : -38, { px: 0, py: 0, sz: -4000, z: -4000, fog: 0, em: 1.4, al: 0.9 });
    draw(stars, left, tall ? -420 : -4, { k: tall ? 1 : 0.62, px: 0, py: 0, sz: -4000, z: -4000, fog: 0, em: 1.7 });
    drawStar();
    draw(far, 960, 140, { py: 0, sz: -4000, z: -4000, fog: 0.12, em: 1 });
  },
  lights(add, t, fl) {
    store.lights(add, t, fl);
    // the drift hides most of the hotel's front, and one light does for each house far off
    for (const [house, u] of [[hotel, 40], [post, 125], [court, 105]]) add(house.wx(u), 50 * house.k, house.z + 24, 230, [1.5, 0.76, 0.28].map(c => c * house.lit)); // prettier-ignore
    drift.lights(add, fl);
    lamp.lights(add, fl);
  },
  mood(m, t, dt) {
    for (const thing of [...houses, drift, pole, lamp]) thing.tick(dt);
    m.aurora = 0;
    m.amb = [0.028, 0.042, 0.078];
    m.moon = [0.074, 0.106, 0.156];
    m.fog = [0.02, 0.032, 0.06];
    m.s0 = [0.002, 0.006, 0.02];
    m.s1 = [0.016, 0.034, 0.074];
  },
  sky: (x, y) => (y < 440 ? 'star' : ''),
  events: {
    walk: { odds: 4, start: from => visit([store, post, court], LOOKS, from) },
    guest: { odds: 1.4, start: guest },
    postie: { odds: 2.8, start: postie },
    children: { odds: 2.6, start: children },
    wallaby: { odds: 2.6, start: () => wallaby(-100, [0.45, 0.7]) },
    star: { odds: 1.6, start: at => shootingStar({ low: 130, ...at }) },
    shed: { odds: 1.4, start: () => slideOff(houses) }
  }
};
