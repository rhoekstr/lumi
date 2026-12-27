// A fox that trots by, stops to look around, and bolts if it is touched
import { oval, path } from '../engine/sheet.js';
import { live, passer } from './people.js';

const RED = { coat: '#b8572a', legs: ['#35190f', '#4d2415'], tip: '#efe6d8' };
function paintFox(s, still, ph, { coat: c, legs, tip }) {
  const y = 58,
    up = still ? -9 : 0,
    leg = (a, p, d) => {
      const q = still ? 0 : Math.sin(ph + p) * 8;
      s.line(path(`M${a} ${y - 18}L${a + q} ${y - 1}`), 3.6, legs[d ? 1 : 0], 0);
    };
  leg(42, 0);
  leg(70, 3.1);
  s.fill(
    path(`M36 ${y - 22}Q14 ${y - 34 + (still ? 14 : Math.sin(ph * 0.5) * 3)} 3 ${y - 16}Q18 ${y - 6} 38 ${y - 16}Z`),
    c,
    0,
    -0.2,
    0.3
  );
  s.fill(oval(6, y - 16, 5, 4), tip, 1);
  s.fill(
    path(
      `M34 ${y - 22}Q54 ${y - 32} 76 ${y - 27}L84 ${y - 34 + up}L88 ${y - 24}Q80 ${y - 12} 66 ${y - 13}Q46 ${y - 10} 34 ${y - 14}Z`
    ),
    c,
    1,
    0,
    0.35
  );
  s.fill(
    path(
      `M78 ${y - 36 + up}L80 ${y - 47 + up}L86 ${y - 39 + up}L92 ${y - 47 + up}L94 ${y - 36 + up}L108 ${y - 28 + up}Q98 ${y - 22 + up} 84 ${y - 24 + up}Z`
    ),
    c,
    2,
    0.1,
    0.3
  );
  s.wash(path(`M92 ${y - 27 + up}L107 ${y - 28 + up}Q98 ${y - 22 + up} 86 ${y - 24 + up}Z`), tip);
  s.wash(oval(107, y - 28 + up, 1.8), '#1a0f0a');
  s.wash(oval(94, y - 32 + up, 1.3), '#1a0f0a');
  leg(48, 3.1, 1);
  leg(76, 0, 1);
}
// `stops` is where in the view it may stop: a place keeps it from stopping behind a house.
// `fur` is its colors, if it is not a red fox, with a `tone` if it is a pale one (see passer), and `size` how big it is
export const fox = (z, stops, fur = RED, size = 0.78) =>
  passer({
    stops,
    sheet: live('fox', 120, 64),
    paint: (s, still, stride) => paintFox(s, still, stride, fur),
    z,
    k: size,
    tone: fur.tone,
    hitW: 50,
    hitH: 52
  });
