// Deer, for the places that have them. None has antlers: roe bucks have shed theirs by December, and any others are does
import { oval, path } from '../engine/sheet.js';

// A small deer walking to the right, or standing with its head up.
//   coat, near, far   its color, and the colors of its legs on each side
//   ear               the color of its ears, if not that of its near legs
//   rump              how tall its white rump or tail is
export function deer(s, still, ph, { coat, near, far, rump, ear = near }) {
  const y = s.h - 6,
    up = still ? -7 : 0,
    leg = (x, p, z) => {
      const a = still ? 0 : Math.sin(ph + p) * 11;
      s.line(path(`M${x} ${y - 40}Q${x + a * 0.2} ${y - 22} ${x + a} ${y - 2}`), 4, z ? near : far, z);
    };
  leg(46, 0, 0);
  leg(80, 2.6, 0);
  s.fill(
    path(
      `M34 ${y - 56}Q56 ${y - 66} 84 ${y - 60}L92 ${y - 50}Q88 ${y - 34} 72 ${y - 34}Q50 ${y - 30} 36 ${y - 38}Q30 ${y - 46} 34 ${y - 56}Z`
    ),
    coat,
    1,
    0,
    0.3
  );
  s.fill(oval(36, y - 57 + rump, 6, rump), '#efe9dc', 2, -0.5, 0.2);
  s.fill(
    path(`M78 ${y - 60}Q90 ${y - 78 + up} 92 ${y - 86 + up}L102 ${y - 82 + up}Q100 ${y - 62} 90 ${y - 46}Z`),
    coat,
    2,
    0.2,
    0.2
  );
  s.fill(
    path(
      `M90 ${y - 90 + up}Q100 ${y - 94 + up} 108 ${y - 86 + up}L116 ${y - 80 + up}Q114 ${y - 75 + up} 104 ${y - 76 + up}Q94 ${y - 77 + up} 90 ${y - 84 + up}Z`
    ),
    coat,
    3,
    0.2,
    0.3
  );
  for (const x of [91, 98])
    s.fill(
      path(
        `M${x} ${y - 89 + up}Q${x - 6} ${y - 100 + up} ${x - 3} ${y - 105 + up}Q${x + 4} ${y - 98 + up} ${x + 4} ${y - 90 + up}Z`
      ),
      ear,
      3,
      0,
      0.3
    );
  s.wash(oval(115, y - 79 + up, 2.2), '#15100d');
  s.wash(oval(103, y - 85 + up, 1.5), '#15100d');
  leg(42, 2.6, 3);
  leg(84, 0, 3);
}
