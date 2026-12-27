// Someone pulling a child home on a sledge, for the places where people do. They light the way with a lamp on the forehead.
import { box, oval, path } from '../engine/sheet.js';
import { surf } from '../engine/snowfield.js';
import { Actor, crossing, live, person } from './people.js';

function headTorch(x, y, s) {
  s.fill(oval(x - 19, y - 71, 3.6), '#ffffff', 12, 0, 0, '#e6f0ff');
}

// For `visit`: someone who walks home by the same light
export const byHeadTorch = { carry: headTorch, glow: [0.45, 0.52, 0.64], high: 70 };

export function sledge(grown, child, z = -150) {
  const k = 0.9,
    s = live('sledge', 280, 146),
    paint = t => {
      // the sledge: two runners that curl up in front, and slats
      s.line(path('M8 139H92Q108 138 108 122'), 5, '#b98a55', 2, 0, 0.3);
      for (const x of [24, 54, 84]) s.line(path(`M${x} 138V122`), 4, '#a57845', 1, 0, 0.1);
      s.fill(box(10, 116, 90, 7, 2), '#c79a62', 3, 0, 0.5);
      // the child, wrapped up, legs out in front
      const n = Math.sin(t * 2.2) * 1.2;
      s.line(path('M52 110Q72 104 88 112'), 12, child.trouser, 4, 0, 0.1);
      s.fill(path('M86 106h10q5 6 1 11h-12z'), '#4a3426', 5, 0, 0.2);
      s.fill(path(`M34 116Q32 ${84 + n} 50 ${80 + n}Q66 ${82 + n} 64 116Z`), child.coat, 5, 0, 0.1);
      s.line(path(`M54 ${92 + n}Q66 102 76 104`), 8, child.coatD, 7, 0.2);
      s.fill(oval(51, 71 + n, 10.5, 11), '#d9a17c', 6, 0.2, 0, '#2a180e');
      s.fill(path(`M60 ${70 + n}q4 2.500 0 5z`), '#d9a17c', 6, 0.4, 0, '#2a180e');
      s.wash(oval(57, 69 + n, 1.4), '#20150f');
      s.fill(
        path(`M39 ${70 + n}C38 ${54 + n} 62 ${52 + n} 63 ${67 + n}Q51 ${63 + n} 39 ${70 + n}Z`),
        child.hat,
        8,
        0,
        0.4
      );
      s.fill(oval(50, 55 + n, 4.6), child.scarf, 9, 0, 0.5);
      s.fill(
        path(`M40 ${80 + n}Q52 ${87 + n} 63 ${79 + n}V${86 + n}Q52 ${92 + n} 40 ${87 + n}Z`),
        child.scarf,
        9,
        0,
        0.1
      );
      s.ink(path(`M106 126Q150 116 ${201 + Math.sin(t * 5.6) * 14} 91`), 1.6, '#cbbd9c'); // the rope, to the hand that swings
    };
  const walker = live('person', 150, 146),
    trip = crossing({ sheet: s, paint, z, k, speed: 52, hitW: 110, hitH: 110, tracks: [9, -9], steps: [[62, 0.9]], tone: 0.6 }), // prettier-ignore
    [sled] = trip.things(),
    ahead = new Actor({ sheet: walker, z, k, x: sled.x + (sled.flip ? -62 : 62), hitW: 26, hitH: 128, px: 66 / 150, py: 140 / 146, tone: 0.6, flip: sled.flip }); // prettier-ignore
  ahead.paint = t => {
    walker.clear();
    person(walker, t * 0.8, grown, headTorch);
  };
  ahead.touch = ahead.onhit = sled.touch;
  return {
    ...trip,
    step(t, dt) {
      const more = trip.step(t, dt);
      ahead.x = sled.x + (sled.flip ? -1 : 1) * 62;
      ahead.up = surf(ahead.x, ahead.z) * 0.6;
      return more;
    },
    lights: add => add(ahead.x + (sled.flip ? -70 : 70), 70, ahead.z + 20, 260, [0.62, 0.7, 0.85].map(c => c * trip.near())), // prettier-ignore
    things: () => [sled, ahead]
  };
}
