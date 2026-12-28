// Where the snow of a place meets the water
import { Sheet, path } from '../engine/sheet.js';
import { SNOW, clamp } from '../engine/stage.js';

// Fades the foot of a sheet, between these two heights, so that it runs out into the snow in front of it
export function meltAway(s, from, to) {
  const fade = s.a.createLinearGradient(0, from, 0, to);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(1, 'rgba(0,0,0,1)');
  s.a.save();
  s.a.globalCompositeOperation = 'destination-out';
  s.a.fillStyle = fade;
  s.a.fillRect(0, from, s.w, s.h - from);
  s.a.restore();
}
// Stones along the shore, dark and rounded, with snow between and on their backs
export function stones(R) {
  const s = new Sheet(1960, 90, { ss: 1.4 }),
    edge = x => 42 + 8 * Math.sin(x / 150 + 1) + 5 * Math.sin(x / 53);
  let d = 'M0 78V42';
  for (let x = 0; x <= 1960; x += 20) d += `L${x} ${edge(x)}`;
  s.fill(path(d + 'V78Z'), '#aebcd8', 0, 0, 0.8);
  for (let x = 0; x < 1960; x += R(9, 38)) {
    if (Math.sin(x / 83) + Math.sin(x / 31 + 2) < -0.2) continue;
    const w = R(9, 34),
      y = edge(x) + R(-2, 9);
    s.fill(path(`M${x - w} ${y + 9}Q${x - w * 0.8} ${y - w * 0.42} ${x} ${y - w * 0.46}Q${x + w * 0.9} ${y - w * 0.4} ${x + w} ${y + 9}Z`), ['#3a4152', '#2f3544', '#454c5e'][R(3) | 0], 3 + (y - 30) / 4, 0, 0.3); // prettier-ignore
    if (R() < 0.8) s.fill(path(`M${x - w * 0.75} ${y - w * 0.16}Q${x} ${y - w * 0.74} ${x + w * 0.75} ${y - w * 0.14}Q${x} ${y - w * 0.24} ${x - w * 0.75} ${y - w * 0.16}Z`), SNOW, 4 + (y - 30) / 4, 0, 0.8); // prettier-ignore
  }
  let bank = 'M0 78V54';
  for (let x = 0, y = 54; x < 1960;) {
    const w = R(20, 74),
      next = clamp(edge(x + w) + R(4, 15), 47, 64);
    bank += `Q${x + w / 2} ${Math.min(y, next) - R(0, 6)} ${(x += w)} ${(y = next)}`;
  }
  s.fill(path(bank + 'V78Z'), '#f4f7ff', 26, 0, 0.9);
  meltAway(s, 56, 74);
  return s;
}
// The last low rise of snow before what lies far off, uneven along its top. It hides where the two meet
export function brow(R) {
  const s = new Sheet(2080, 100, { ss: 1.1 });
  let line = 'M0 98V16';
  for (let x = 0; x < 2080; ) {
    const w = R(60, 230);
    line += `Q${x + w / 2} ${R(0, 18)} ${(x += w)} ${R(13, 22)}`;
  }
  s.fill(path(line + 'V98Z'), SNOW, 6, 0, 0.9);
  meltAway(s, 22, 92);
  return s;
}
export const standBrow = (O, sheet) => O(sheet, 960, -719, { k: 1, sink: 10, fog: 0.1, shadow: false, clip: 0 });
