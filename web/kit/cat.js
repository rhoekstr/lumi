// A cat on its rounds. It stops to look at you, and is gone if you touch it
import { oval, path } from '../engine/sheet.js';
import { live, passer } from './people.js';

const TABBY = ['#8a7a6c', '#5e5249', 'rgba(50,38,34,.5)']; // its fur, its far legs and its stripes
function paintCat(s, still, ph, [fur, far, stripes]) {
  const y = 58,
    hy = y - (still ? 36 : 31),
    leg = (x, p, z) => s.line(path(`M${x} ${y - 16}L${x + (still ? 0 : Math.sin(ph * 0.8 + p) * 7)} ${y - 1}`), 4, z ? fur : far, z, 0, 0.1); // prettier-ignore
  leg(38, 0, 0);
  leg(64, 3.1, 0);
  s.line(path(`M32 ${y - 21}Q16 ${y - 24} ${14 + Math.sin(ph * 0.3) * 3} ${y - 46}`), 4.6, fur, 0, -0.2, 0.2);
  s.fill(path(`M30 ${y - 22}Q34 ${y - 31} 52 ${y - 28}Q68 ${y - 32} 74 ${y - 22}Q72 ${y - 12} 60 ${y - 13}Q44 ${y - 9} 33 ${y - 13}Z`), fur, 1, 0, 0.4); // prettier-ignore
  for (const x of [42, 50, 58]) s.ink(path(`M${x} ${y - 28}q2 6 0 10`), 2.4, stripes);
  s.fill(path(`M69 ${hy - 4}L70 ${hy - 15}L77 ${hy - 9}L84 ${hy - 15}L86 ${hy - 3}Q87 ${hy + 7} 77 ${hy + 8}Q68 ${hy + 6} 69 ${hy - 4}Z`), fur, 3, 0.2, 0.3); // prettier-ignore
  for (const x of still ? [74, 81] : [82]) s.fill(oval(x, hy, 1.7, 2), '#f2d06a', 4, 0, 0, '#f2d06a');
  leg(43, 3.1, 3);
  leg(69, 0, 3);
}
// `stops` is where in the view it may stop, as for `passer`
export const cat = (z, stops, fur = TABBY) =>
  passer({
    sheet: live('cat', 100, 64),
    paint: (s, still, stride) => paintCat(s, still, stride, fur),
    z,
    k: 0.66,
    hitW: 44,
    hitH: 48,
    speed: 46,
    tone: 0.6,
    stops
  });
