// A middling dog out for a walk, seen from the side, which has to smell everything on the way
import { clamp } from '../engine/stage.js';
import { oval, path } from '../engine/sheet.js';

// It stands on `y`, from 130 to 227 along the sheet. Gives back where its head is, for a lead
export function dog(s, y, t, coat) {
  const nose = clamp(Math.sin(t * 0.9) * 2.4 - 1, 0, 1),
    hx = 206 + nose * 5,
    hy = y - 45 + nose * 27;
  [150, 160, 184, 193].forEach((x, i) =>
    s.line(
      path(`M${x} ${y - 24}l${Math.sin(t * 11 + (i * Math.PI) / 1.5) * 7} 22`),
      6,
      i % 2 ? coat : '#2b2320',
      i % 2 ? 4 : 1,
      0,
      0.1
    )
  );
  s.line(path(`M146 ${y - 34}Q134 ${y - 44} ${130 + Math.sin(t * 14) * 3} ${y - 54}`), 5, coat, 2, 0, 0.3);
  s.fill(
    path(
      `M143 ${y - 30}Q146 ${y - 43} 170 ${y - 41}Q196 ${y - 44} 199 ${y - 32}Q198 ${y - 20} 184 ${y - 20}Q160 ${y - 17} 148 ${y - 22}Z`
    ),
    coat,
    3,
    0,
    0.4
  );
  s.line(path(`M192 ${y - 34}L${hx} ${hy}`), 12, coat, 4, 0.1, 0.3);
  s.fill(oval(hx + 2, hy - 2, 9, 7.5), coat, 5, 0.2, 0.3);
  s.line(path(`M${hx + 6} ${hy + 1}l11 ${2 + nose * 3}`), 7, coat, 5, 0.3, 0.2);
  s.fill(oval(hx + 18, hy + 3 + nose * 3, 2.6), '#15110f', 7);
  s.line(path(`M${hx - 3} ${hy - 7}l-3 11`), 5, '#2b2320', 7, 0, 0.1);
  s.line(path(`M${hx - 13} ${hy + 1}l4 9`), 3.4, '#a8462f', 7, 0, 0.3);
  return [hx, hy];
}
