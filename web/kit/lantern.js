// An old kerosene lantern, hanging from its handle
import { SNOW } from '../engine/stage.js';
import { path } from '../engine/sheet.js';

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
