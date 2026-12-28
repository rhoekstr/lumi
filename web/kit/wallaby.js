// A wallaby that hops by, stops to sit up and look around, and bolts if it is touched
import { oval, path } from '../engine/sheet.js';
import { live, passer } from './people.js';

const FUR = { coat: '#7d6956', dark: '#4a3a30', pale: '#b7a48c' };
function paint(s, still, ph) {
  const hop = still ? 0 : Math.sin(ph * 0.55), // above 0 it is in the air
    y = still ? 0 : -Math.max(0, hop) * 18,
    lean = still ? -0.24 : 0.12,
    [c, n] = [Math.cos(lean), Math.sin(lean)];
  s.through([1, 0, 0, 1, 0, y], () => {
    s.line(path(still ? 'M44 76Q30 92 8 92' : `M44 70Q24 ${72 + hop * 8} 6 ${62 + hop * 14}`), 6, FUR.dark, 0, -0.2, 0.2);
    // turned about the hips
    s.through([c, n, -n, c, 50 - 50 * c + 72 * n, 72 - 50 * n - 72 * c], () => {
      s.fill(path('M38 82Q32 54 56 44Q70 36 78 44Q78 62 64 80Z'), FUR.coat, 2, 0, 0.3);
      s.fill(path('M72 48Q80 60 68 76Q62 62 72 48Z'), FUR.pale, 3, 0.2, 0.1);
      for (const [x, d] of [[78, -0.3], [85, 0.12]]) s.fill(oval(x, 20, 3.6, 9, d), d < 0 ? FUR.dark : FUR.coat, 2, 0, 0.3);
      s.fill(path('M68 46Q70 28 82 26Q92 28 100 37Q98 43 86 43Q82 52 76 54Z'), FUR.coat, 4, 0.1, 0.3);
      s.wash(path('M92 33Q98 34 100 37Q98 42 91 42Z'), FUR.dark);
      s.wash(oval(87, 33, 1.7), '#140e0c');
      s.line(path('M72 56Q82 60 82 68'), 4, FUR.dark, 5, 0.1, 0.2);
    });
    s.fill(oval(52, 74, 15, 12, -0.4), FUR.coat, 5, 0, 0.2);
    s.line(path(hop > 0 ? 'M54 82L38 96' : 'M48 86L50 92H76'), 6, FUR.dark, 6, 0, 0.3);
  });
}
// `stops` is where in the view it may stop
export const wallaby = (z, stops) =>
  passer({ stops, sheet: live('wallaby', 116, 100), paint, z, k: 0.78, speed: 92, tone: 0.75, hitW: 46, hitH: 78 });
