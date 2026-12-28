// Skis of plain wood: a pair stood up in the snow, and someone on them
import { oval, path } from '../engine/sheet.js';
import { person } from './people.js';

// A pair stood up by its tails, leaning together. `x` is the middle of its foot, at height `y` on the sheet
export function standingSkis(s, x, y, high, wood) {
  for (const d of [-1, 1]) {
    const lean = d * high * 0.06;
    s.fill(path(`M${x + d * 9 - 4} ${y}L${x + d * 9 - 4.5 - lean} ${y - high * 0.84}Q${x + d * 9 - lean * 1.3} ${y - high} ${x + d * 11 - lean * 1.6} ${y - high}Q${x + d * 9 + 4 - lean} ${y - high * 0.92} ${x + d * 9 + 4.5 - lean} ${y - high * 0.84}L${x + d * 9 + 4} ${y}Z`), wood, 3, d * 0.3, 0.2); // prettier-ignore
    s.line(path(`M${x + d * 9 - 5 - lean * 0.45} ${y - high * 0.42}h10`), 5, '#2e2018', 5, 0, 0.2); // the strap for the foot
  }
}
const PACE = 0.55; // their feet go slower than a walker's
// How far a step has moved someone on skis up the sheet, for whatever is drawn on them. `t` is the time given to `onSkis`
export const bob = t => -Math.abs(Math.cos(t * PACE * 7)) * 2.4;
// Someone on skis
//   tail, tip   how far back and how far forward they reach
//   stick       a short stick that swings by their side. 0 leaves it out
export function onSkis(s, t, look, { tail = 14, tip = 98, stick = 1 } = {}) {
  s.line(path(`M${tail + 8} 139H${tip + 8}q10 0 13 -8`), 3.4, '#8a5a34', 9, 0, 0.4);
  s.line(path(`M${tail} 142H${tip}q10 0 13 -8`), 3.4, '#7c4f2c', 11, 0, 0.4);
  person(s, t * PACE, look);
  if (!stick) return;
  const swing = Math.sin(t * 3.9) * 12;
  s.line(path(`M${58 - swing * 0.5} 92L${42 - swing} 138`), 2.4, '#c0a070', 12, 0, 0.2);
}
// A hat with a wide brim, over the hat of someone on skis
export function brim(s, t, color, wide = 21) {
  const y = 34 + bob(t);
  s.fill(oval(68, y, wide, 4.4, -0.05), color, 7, 0, 0.5);
  s.line(path(`M55 ${y - 3}Q68 ${y - 7} 81 ${y - 4}`), 3.4, 'rgba(20,14,14,.6)', 8);
}
