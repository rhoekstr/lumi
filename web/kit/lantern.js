// An old kerosene lantern, hanging from its handle
import { SNOW } from '../engine/stage.js';
import { Sheet, box, oval, path } from '../engine/sheet.js';

export const lantern = (s, x, y, k = 1, z = 0) => {
  s.through([k, 0, 0, k, x, y], () => {
    s.line(path('M-13 -30C-20 -58 20 -58 13 -30'), 2.2, '#3b3a3d', z);
    s.fill(path('M-10 -34h20l5 10h-30z'), '#4a4344', z, 0, 0.4);
    s.fill(path('M-6 -42h12l2 8h-16z'), '#39363a', z);
    const g = s.e.createRadialGradient(0, -2, 1, 0, -4, 22);
    g.addColorStop(0, '#fff3c8');
    g.addColorStop(0.35, '#ffc766');
    g.addColorStop(1, '#b85c1c');
    s.fill(path('M-13 -24C-19 -8 -17 6 -12 14H12C17 6 19 -8 13 -24Z'), '#7a5526', z, 0, 0, g);
    for (const q of [-15, 15]) s.line(path(`M${q * 0.85} -26Q${q * 1.5} -4 ${q} 16`), 1.8, '#3b3a3d', z);
    s.line(path('M-17 -5H17'), 1.3, '#3b3a3d', z);
    s.fill(path('M-15 14h30l3 14h-36z'), '#4a4344', z, 0, 0.2);
    s.fill(path('M-11 -42q11 -11 22 0q4 5 -2 5h-18q-6 0 -2 -5z'), SNOW, z, 0, 0.8);
  });
};

// A small oil lamp of tin with a glass chimney, with its foot at (x, y)
export function oilLamp(s, x, y) {
  const g = s.e.createRadialGradient(x, y - 32, 1, x, y - 34, 26);
  g.addColorStop(0, '#fff6d8');
  g.addColorStop(0.4, '#f5b45c');
  g.addColorStop(1, '#8a5220');
  s.fill(path(`M${x - 7} ${y - 20}Q${x - 14} ${y - 36} ${x - 5} ${y - 46}V${y - 58}H${x + 5}V${y - 46}Q${x + 14} ${y - 36} ${x + 7} ${y - 20}Z`), '#d9c8a4', 2, 0, 0.1, g); // prettier-ignore
  s.fill(path(`M${x} ${y - 42}q6 10 0 17q-6 -7 0 -17z`), '#fff', 3, 0, 0, '#fff8e0');
  s.fill(box(x - 9, y - 21, 18, 6, 2), '#8c6a3a', 4, 0, 0.3);
  s.fill(path(`M${x - 16} ${y}Q${x - 19} ${y - 15} ${x - 8} ${y - 16}H${x + 8}Q${x + 19} ${y - 15} ${x + 16} ${y}Z`), '#a37c44', 5, 0, 0.2); // prettier-ignore
  s.ink(oval(x + 20, y - 8, 5), 2.4, '#8c6a3a');
}
// The kerosene lantern on a hook of its own, for the map board
export function hungLantern() {
  const s = new Sheet(64, 104, { ss: 2.4 });
  lantern(s, 32, 62);
  s.ink(path('M32 11V4'), 2.4, '#2a2624');
  return s;
}
