// What a snowman wears, and the candle for places that build snow lanterns. A place can swap in its own.
import { SNOW } from '../engine/stage.js';
import { Sheet, box, oval, path } from '../engine/sheet.js';
import { dice } from './snow.js';

export function snowman() {
  const parts = {};
  parts.candle = new Sheet(40, 66, { ss: 2 });
  {
    const s = parts.candle;
    s.fill(box(12, 24, 16, 40, 3), '#f3e4c4', 0, 0, 0.1, '#8a3f12');
    s.fill(path('M12 27q4 5 5 14q2 -8 4 -12q3 3 7 -2v-2h-16z'), '#fff4d8', 0, 0, 0.1, '#c06a24');
    s.ink(path('M20 25v-6'), 1.6, '#2a1a10');
    const g = s.e.createLinearGradient(0, 2, 0, 24);
    g.addColorStop(0, '#ffb347');
    g.addColorStop(0.6, '#fff1c0');
    g.addColorStop(1, '#ff9a30');
    s.fill(path('M20 1C28 11 27 22 20 23C13 22 12 11 20 1Z'), '#ffd98a', 4, 0, 0, g);
  }
  parts.ghost = new Sheet(44, 44, { ss: 1.5 });
  {
    const s = parts.ghost;
    s.a.setLineDash([5, 5]);
    s.line(oval(22, 22, 19), 2.2, '#ffe2b0', 0, 0, 0, '#a06a30');
    s.a.setLineDash([]);
  }
  parts.face = new Sheet(120, 120, { ss: 2 });
  {
    const s = parts.face,
      c = '#17181c';
    for (const x of [40, 80]) {
      s.fill(oval(x, 48, 6.6, 7.6), c, 0, 0, 0.3);
      s.wash(oval(x - 2, 45, 1.9), 'rgba(255,255,255,.8)');
    }
    for (const [x, y] of [
      [34, 76],
      [42, 84],
      [53, 88.5],
      [65, 89],
      [77, 85],
      [85, 77]
    ])
      s.fill(oval(x, y, 3.5), c, 0, 0, 0.3);
    s.wash(oval(30, 66, 8, 5), 'rgba(226,120,100,.22)');
    s.wash(oval(90, 66, 8, 5), 'rgba(226,120,100,.22)');
  }
  parts.nose = new Sheet(64, 28, { ss: 2 });
  {
    const s = parts.nose;
    s.fill(path('M4 5Q14 0 26 6L62 17Q40 24 12 24Q0 22 4 5Z'), '#d9702b', 0, 0, 0.25);
    s.wash(path('M6 16Q22 24 50 18Q30 25 12 24Q4 22 6 16Z'), 'rgba(110,40,10,.35)');
    for (const [x, a] of [
      [14, 6],
      [24, 9],
      [34, 11]
    ])
      s.ink(path(`M${x} ${a}q3 3 2 6`), 1, 'rgba(120,45,12,.6)');
  }
  parts.arm = new Sheet(96, 80, { ss: 2 });
  {
    const s = parts.arm;
    for (const [d, w] of [
      ['M94 64Q60 56 36 34Q24 24 8 20', 5],
      ['M36 34Q30 18 32 4', 3.4],
      ['M24 26Q12 30 4 38', 3],
      ['M58 49Q50 60 40 64', 2.6]
    ])
      s.line(path(d), w, '#4a3426', 0, 0, 0.2);
    s.line(path('M88 60Q58 51 38 32'), 2.2, SNOW, 2, 0, 0.85);
  }
  parts.buttons = new Sheet(24, 90, { ss: 2 });
  for (const y of [14, 42, 70]) parts.buttons.fill(oval(12, y, 5.4), '#17181c', 0, 0, 0.3);
  parts.scarf = new Sheet(140, 110, { ss: 2 });
  {
    const s = parts.scarf;
    s.fill(path('M88 26L104 100L78 104L72 30Z'), '#96301f', 0, 0, 0.1);
    for (let i = 0; i < 4; i++)
      s.ink(path(`M${77 + i * 1.4} ${46 + i * 15}l${20} -3`), 4, i % 2 ? '#e8d9b8' : '#2f5560');
    for (let i = 0; i < 6; i++) s.ink(path(`M${80 + i * 4.4} ${103 - i * 0.7}v7`), 2, '#96301f');
    s.fill(path('M18 14Q70 40 122 14Q130 24 124 36Q70 60 16 36Q10 24 18 14Z'), '#ab3a26', 2, 0, 0.25);
    for (const x of [34, 58, 84, 108])
      s.ink(path(`M${x} ${x < 60 ? 22 + (x - 34) * 0.25 : 28 - (x - 84) * 0.2}q2 10 0 20`), 4, '#e8d9b8');
  }
  const knit = new Sheet(130, 100, { ss: 2 });
  {
    const s = knit;
    s.fill(path('M20 72C16 24 44 14 65 14C86 14 114 24 110 72Z'), '#2f5f6e', 0, 0, 0.35);
    for (let x = 28; x < 106; x += 11)
      s.ink(path(`M${x} 70Q${65 + (x - 65) * 0.85} 38 ${65 + (x - 65) * 0.4} 17`), 1.4, 'rgba(0,20,30,.35)');
    s.ink(path('M21 54Q65 40 109 54'), 5, '#e8d9b8');
    s.fill(box(14, 64, 102, 20, 9), '#e2d5b8', 4, 0, 0.25);
    for (let x = 22; x < 112; x += 8) s.ink(path(`M${x} 67v14`), 1.4, 'rgba(90,60,30,.35)');
    s.fill(oval(65, 12, 13), '#e2d5b8', 4, 0, 0.4);
  }
  const felt = new Sheet(150, 100, { ss: 2 });
  {
    const s = felt;
    s.fill(path('M38 74L42 18Q75 8 108 18L112 74Z'), '#2b2a30', 0, 0, 0.1);
    s.fill(path('M39 60L38 76H112L111 60Q75 70 39 60Z'), '#96301f', 2);
    s.fill(path('M10 76Q75 58 140 76Q144 88 130 87Q75 80 20 87Q6 88 10 76Z'), '#34333a', 6, 0, 0.5);
    s.fill(path('M44 18Q75 2 106 18Q76 22 44 18Z'), SNOW, 4, 0, 0.85);
  }
  const flaps = new Sheet(150, 110, { ss: 2 });
  {
    const s = flaps,
      R = dice(17);
    s.fill(path('M28 66C24 26 50 12 75 12C100 12 126 26 122 66Z'), '#6f4a33', 0, 0, 0.3);
    for (const d of [-1, 1])
      s.fill(
        path(`M${75 + d * 42} 56Q${75 + d * 66} 66 ${75 + d * 58} 98Q${75 + d * 44} 110 ${75 + d * 38} 78Z`),
        '#8a6a50',
        4,
        d * 0.4,
        0.1
      );
    s.fill(
      path('M22 62Q24 46 40 48Q75 40 110 48Q126 46 128 62Q126 80 110 76Q75 70 40 76Q24 80 22 62Z'),
      '#a58467',
      6,
      0,
      0.3
    );
    for (let i = 0; i < 46; i++) {
      const x = R(28, 122),
        y = R(50, 74);
      s.ink(path(`M${x} ${y}l${R(-3, 3)} ${R(4, 8)}`), 1.1, i % 2 ? 'rgba(60,35,20,.4)' : 'rgba(255,235,205,.35)');
    }
  }
  parts.hats = [knit, felt, flaps];
  return parts;
}
