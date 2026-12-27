// A small beast of burden at a walk, seen from the side
import { oval, path } from '../engine/sheet.js';

const GRAY = { coat: '#7d726b', dark: '#544b48', pale: '#cdc3b4' }; // its back, its far legs and mane, its nose and belly
// `x0` is its tail and `Y` its hooves. `back` goes from 0 to 1 as it stops and lays its ears back
export function donkey(s, x0, Y, t, back = 0, { coat, dark, pale } = GRAY) {
  const p = t * 5.2,
    y = Y - 62 - Math.abs(Math.sin(p)) * 1.2 * (1 - back),
    hy = y - 40 + Math.sin(p * 2) * 1.8 * (1 - back); // its head nods
  s.through([1, 0, 0, 1, x0, 0], () => {
    const leg = (u, phase, near) => {
      const a = Math.sin(p + phase) * (1 - back),
        lift = Math.max(0, Math.cos(p + phase)) * 6 * (1 - back),
        foot = u + a * 10,
        z = near ? 7 : 2;
      s.line(path(`M${u} ${y + 14}L${u + a * 5} ${y + 36}L${foot} ${Y - 5 - lift}`), 6.4, near ? coat : dark, z, 0, 0.1); // prettier-ignore
      s.line(path(`M${foot} ${Y - 6 - lift}v4`), 7, '#2c2524', z + 1, 0, 0.2);
    };
    leg(20, 0, 0);
    leg(80, Math.PI, 0);
    s.line(path(`M3 ${y - 12}Q-7 ${y + 6} ${-3 + Math.sin(p) * 2} ${y + 24}`), 3, coat, 5, -0.2, 0.2);
    s.line(path(`M${-3 + Math.sin(p) * 2} ${y + 22}v9`), 6, dark, 5, -0.2, 0.1); // the tuft
    s.fill(path(`M1 ${y - 8}Q10 ${y - 24} 44 ${y - 19}Q76 ${y - 24} 92 ${y - 12}Q96 ${y + 12} 78 ${y + 18}Q46 ${y + 28} 16 ${y + 18}Q-2 ${y + 6} 1 ${y - 8}Z`), coat, 6, 0, 0.35); // prettier-ignore
    s.wash(path(`M16 ${y + 18}Q46 ${y + 28} 78 ${y + 18}Q46 ${y + 12} 16 ${y + 18}Z`), pale);
    leg(14, Math.PI, 1);
    leg(74, 0, 1);
    const ear = (u, z, c) => {
      const [ex, ey] = [u - 4 - back * 17, hy - 32 + back * 11];
      s.fill(path(`M${u - 4} ${hy - 5}Q${ex - 6} ${(hy + ey) / 2} ${ex} ${ey}Q${ex + 9} ${(hy + ey) / 2} ${u + 5} ${hy - 4}Z`), c, z, 0.1, 0.3); // prettier-ignore
    };
    s.fill(path(`M76 ${y - 15}Q88 ${y - 32} 98 ${hy - 4}L114 ${hy + 14}Q104 ${y - 4} 92 ${y + 8}Z`), coat, 7, 0.2, 0.3); // prettier-ignore
    s.line(path(`M78 ${y - 19}Q88 ${y - 32} 97 ${hy - 6}`), 5, dark, 8, 0, 0.4); // a short mane that stands up
    ear(104, 7, dark);
    s.fill(path(`M95 ${hy - 6}Q107 ${hy - 12} 117 ${hy + 2}L134 ${hy + 16}Q134 ${hy + 26} 124 ${hy + 25}Q108 ${hy + 20} 98 ${hy + 10}Z`), coat, 9, 0.3, 0.3); // prettier-ignore
    s.fill(path(`M121 ${hy + 6}L134 ${hy + 16}Q134 ${hy + 26} 124 ${hy + 25}L114 ${hy + 21}Q121 ${hy + 15} 121 ${hy + 6}Z`), pale, 10, 0.3, 0.3); // prettier-ignore
    s.wash(oval(129, hy + 17, 1.7), '#1a1212');
    s.fill(oval(112, hy + 3, 3.4, 2.6), pale, 10, 0.3, 0.3);
    s.wash(oval(112.6, hy + 3, 1.8), '#120c0b');
    ear(99, 10, coat);
    s.ink(path(`M119 ${hy + 4}Q117 ${hy + 14} 111 ${hy + 21}M119 ${hy + 5}L98 ${hy + 1}`), 2, '#4a2b1a'); // the halter
  });
  return [x0 + 115, hy + 20]; // where the rope is tied
}
