// Horses in harness, and those who ride behind them
import { oval, path, poly } from '../engine/sheet.js';
import { puff } from '../engine/snowfield.js';
import { crossing, handsUp } from './people.js';

// A heavy horse at a walk, seen from the side, with its tail at `x0` and its hooves at `Y`
//   far     the one on the other side, where two go together
//   hands   where the driver holds the reins
//   bells   a row of round ones on its collar
//   ridden  a saddle blanket in this color, in place of a collar and harness
export function horse(s, x0, Y, t, { far, hands, bells, ridden }) {
  const [coat, shag, mane] = far ? ['#4a372d', '#3a2b24', '#1d1614'] : ['#6d4a34', '#573a2a', '#241a16'],
    face = far ? coat : '#86604a', // lighter, to stand out from the other head
    z = far ? -14 : 6,
    p = t * 4.6 + (far ? 1.3 : 0),
    y = Y - 82 - Math.abs(Math.sin(p)) * 1.6,
    X = u => x0 + u;
  const leg = (u, phase, near) => {
    const a = Math.sin(p + phase),
      lift = Math.max(0, Math.cos(p + phase)) * 8,
      foot = X(u) + a * 14;
    s.line(path(`M${X(u)} ${y + 18}L${X(u) + a * 7} ${y + 48}L${foot} ${Y - 5 - lift}`), 8.5, near ? shag : mane, z + (near ? 3 : -3), 0, 0.1); // prettier-ignore
    s.line(path(`M${foot} ${Y - 14 - lift}v8`), 11, near ? '#54433a' : '#2b221e', z + (near ? 4 : -3), 0, 0.2); // the long hair at the hoof
  };
  leg(28, 0, 0);
  leg(112, Math.PI, 0);
  leg(20, Math.PI, 1);
  leg(104, 0, 1);
  s.fill(path(`M${X(8)} ${y - 16}Q${X(-6)} ${y + 8} ${X(-2 + Math.sin(p) * 3)} ${y + 46}Q${X(10)} ${y + 34} ${X(14)} ${y - 4}Z`), mane, z - 1, -0.2, 0.2); // prettier-ignore
  s.fill(path(`M${X(4)} ${y - 14}Q${X(28)} ${y - 34} ${X(64)} ${y - 24}Q${X(98)} ${y - 32} ${X(124)} ${y - 16}Q${X(130)} ${y + 16} ${X(104)} ${y + 26}Q${X(62)} ${y + 38} ${X(22)} ${y + 25}Q${X(-2)} ${y + 8} ${X(4)} ${y - 14}Z`), coat, z, 0, 0.35); // prettier-ignore
  const nod = Math.sin(p * 2) * 2.4;
  s.fill(path(`M${X(98)} ${y - 18}Q${X(116)} ${y - 52} ${X(140)} ${y - 66 + nod}L${X(158)} ${y - 48 + nod}Q${X(142)} ${y - 20} ${X(122)} ${y + 12}Z`), face, z + 1, 0.2, 0.3); // prettier-ignore
  s.fill(path(`M${X(136)} ${y - 70 + nod}Q${X(154)} ${y - 76 + nod} ${X(166)} ${y - 56 + nod}L${X(184)} ${y - 34 + nod}Q${X(183)} ${y - 22 + nod} ${X(170)} ${y - 24 + nod}Q${X(152)} ${y - 32 + nod} ${X(142)} ${y - 48 + nod}Z`), face, z + 2, 0.3, 0.2); // prettier-ignore
  s.fill(poly([X(140), y - 68 + nod], [X(141), y - 84 + nod], [X(149), y - 70 + nod]), shag, z + 3, 0, 0.3);
  s.fill(path(`M${X(96)} ${y - 22}Q${X(112)} ${y - 58} ${X(140)} ${y - 76 + nod}L${X(149)} ${y - 62 + nod}Q${X(126)} ${y - 50} ${X(117)} ${y - 18}Q${X(106)} ${y - 8} ${X(96)} ${y - 22}Z`), mane, z + 3, 0, 0.3); // prettier-ignore
  s.wash(oval(X(158), y - 56 + nod, 2.2), '#0c0908');
  if (ridden) {
    s.fill(path(`M${X(38)} ${y - 29}Q${X(60)} ${y - 32} ${X(80)} ${y - 27}L${X(78)} ${y + 8}H${X(40)}Z`), ridden, z + 5, 0, 0.3);
    s.ink(path(`M${X(62)} ${y + 6}Q${X(63)} ${y + 20} ${X(60)} ${y + 31}`), 3, '#4a2b1a');
  } else {
    // harness: a leather collar and straps
    s.line(path(`M${X(108)} ${y - 38}Q${X(130)} ${y - 14} ${X(118)} ${y + 20}`), 7, '#7a4526', z + 5, 0.2, 0.3);
    s.ink(path(`M${X(116)} ${y - 2}L${X(4)} ${y + 2}M${X(66)} ${y - 24}V${y + 30}`), 3, '#4a2b1a');
  }
  for (let i = 0; bells && i < 6; i++) {
    const q = i / 5,
      shake = Math.sin(p * 2 + i) * 0.9;
    s.fill(oval(X(114 + 15 * Math.sin(q * 3.1)), y - 34 + q * 44 + shake, 3.4), '#e0b04a', z + 7, 0.2, 0.6, '#5a3c10');
  }
  s.ink(path(`M${X(170)} ${y - 42 + nod}L${X(146)} ${y - 60 + nod}M${X(166)} ${y - 28 + nod}Q${X(60)} ${y - 44} ${hands}`), 2, '#5a3420'); // prettier-ignore
}
// Someone who sits and rides, seen from the side down to the knees. `arm` is where their hand is. With `look.plain` there
// is no bobble on the hat
export function sitter(s, x, y, look, t, arm) {
  const [skin, warm] = look.skin ? [look.skin, '#160c07'] : ['#d9a17c', '#2a180e'];
  s.through([1, 0, 0, 1, x, y + Math.sin(t * 4.6 + x) * 0.8], () => {
    s.fill(path('M-17 40Q-20 0 -4 -6H6Q20 2 18 40Z'), look.coat, 2, 0, 0.1);
    s.fill(path('M-9 -14Q2 -7 13 -14V-7Q2 1 -9 -7Z'), look.scarf, 5, 0, 0.2);
    s.fill(oval(3, -20, 11, 12), skin, 3, 0.2, 0, warm);
    s.fill(path('M13 -21q4 2.500 0 5z'), skin, 3, 0.4, 0, warm);
    s.wash(oval(9, -21, 1.5), '#20150f');
    s.fill(path('M-10 -21C-11 -40 16 -40 15 -23Q2 -28 -10 -21Z'), look.hat, 5, 0, 0.4);
    if (!look.plain) s.fill(oval(1, -38, 4.6), look.scarf, 6, 0, 0.5);
    s.line(path(`M2 4Q${arm[0] * 0.5} ${arm[1] * 0.5 + 12} ${arm[0]} ${arm[1]}`), 9, look.coatD, 8, 0.2, 0.2);
    s.fill(oval(arm[0], arm[1], 5), look.mitten, 15, 0, 0.2);
  });
}
// Something drawn by horses, on its way across. Nothing here can be hit or hurried: a tap makes the people on it
// raise a hand, and a snowball flies past
//   paint(time, up)   draws it, with their hands from 0 to 1 of the way up
//   breath            how far ahead of the middle the horse breathes, and how high
// The rest is as for `crossing`
export function drawn({ paint, breath, ...how }) {
  let puffs = 0;
  const hands = handsUp(),
    trip = crossing({ ...how, paint: t => paint(t, hands.up) }),
    [me] = trip.things(),
    side = d => me.x + (me.flip ? -1 : 1) * d * me.k;
  me.touch = hands.raise;
  me.missed = 1; // a snowball flies past the horses and lands beyond them
  return {
    ...trip,
    me,
    side,
    step(t, dt) {
      hands.tick(dt);
      if ((puffs += dt) > 0.9) {
        puffs = 0;
        puff(side(breath[0]), breath[1] * me.k, me.z + 8, 3, 16, 7);
      }
      return trip.step(t, dt);
    }
  };
}

// A turning wheel with twelve spokes, `r` from its hub to its rim
export function wheel(s, x, y, r, turn, color, hub) {
  s.line(oval(x, y, r), 5.5, color, 9, 0, 0.3);
  for (let i = 0; i < 12; i++) {
    const a = turn + (i * Math.PI) / 6;
    s.line(path(`M${x} ${y}l${Math.cos(a) * r} ${Math.sin(a) * r}`), 2.4, color, 9, 0, 0.3);
  }
  s.fill(oval(x, y, 6), hub, 9, 0, 0.3);
}
