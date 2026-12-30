// What floats on still water, boats that cross it, and the wind that ruffles it
import { oval, path } from '../engine/sheet.js';
import { groundY, rnd } from '../engine/stage.js';
import { ring } from '../engine/water.js';
import { world } from '../engine/world.js';
import { Actor } from './people.js';

// Sets something on the water, with its foot at this height on the stage
export const afloat = (thing, y) =>
  Object.assign(thing, { afloat: 1, up: groundY(thing.z) - y, sink: 0, clip: 0, fog: 0, shadow: false });

// A boat crosses from one side to the other. Its wake breaks up every light in the water, and slowly they come back
// together. Without a `touch`, nothing reaches it
//   paint(time)   draws it on the sheet, facing right
//   y             how far down the stage its foot is
//   wake          every so many seconds, a ring this far behind its middle, and this big
//   touch         what a tap does, with `hitW` and `hitH` for how large it is to a finger
//   tick(dt)      moves on whatever `paint` needs to know
export function sail({ sheet, paint, y, k, speed, wake: [every, behind, size], tick, ...how }) {
  const dir = Math.random() < 0.5 ? 1 : -1,
    v = world.view,
    away = (sheet.w * k) / 2 + 20,
    me = new Actor({ sheet, z: world.scene.water.z + 0.2, k, x: dir > 0 ? v.x - away : v.x + v.w + away, flip: dir < 0 ? 1 : 0, tone: 0.9 }); // prettier-ignore
  Object.assign(afloat(me, y), how);
  if (!me.touch) me.solidAt = () => false;
  me.paint = t => {
    sheet.clear();
    paint(t);
  };
  let last = 0;
  return {
    step(t, dt) {
      tick?.(dt);
      me.x += dir * speed * dt;
      me.up = groundY(me.z) - y + Math.sin(t * 2) * 1.2;
      me.rot = Math.sin(t * 1.45) * 0.013;
      if (t - last > every) {
        last = t;
        ring(me.x - dir * behind, y + 5, size);
      }
      const now = world.view; // the screen may have been turned since
      return dir > 0 ? me.x < now.x + now.w + away : me.x > now.x - away;
    },
    things: () => [me]
  };
}

// A gust makes rings this big on the water, and calls `off` each time to blow the snow off the roofs
export function ruffle(size, off) {
  let last = -1;
  return {
    step(t) {
      if (t - last > 0.35 && t < 4) {
        last = t;
        ring(world.view.x + rnd(world.view.w), rnd(440, 560), size);
        off();
      }
      return t < 5;
    }
  };
}

// Someone rowing, in the clothes of `look`. Gives back the near oar, to draw once the hull is there
export function rower(s, t, look, at = [1, 0, 0, 1, 0, 0]) {
  const pull = Math.sin(t * 2.1), // from -1, reaching for the stroke, to 1, leaning back
    dip = Math.cos(t * 2.1) > 0 ? 6 : -3, // the oar is in the water only on the way back
    lean = pull * 7,
    hand = [66 + pull * 9, 44];
  s.through(at, () => {
    s.line(path(`M${hand}L${92 - pull * 26} ${70 + dip}`), 2.6, '#a98457', -1, 0, 0.3); // the far oar
    s.fill(path(`M74 60Q${72 + lean} 40 ${80 + lean} 32Q${92 + lean} 30 ${96 + lean} 40Q100 52 98 62Z`), look.coat, 0, 0, 0.2); // prettier-ignore
    s.fill(path(`M${75 + lean} 30Q${84 + lean} 36 ${93 + lean} 30V36Q${84 + lean} 41 ${75 + lean} 36Z`), look.scarf, 2, 0, 0.2); // prettier-ignore
    s.fill(oval(83 + lean, 22, 8.4, 9), '#d9a17c', 1, -0.2, 0, '#2a180e');
    s.fill(path(`M${74 + lean} 21C${73 + lean} 7 ${94 + lean} 7 ${93 + lean} 22Q${84 + lean} 17 ${74 + lean} 21Z`), look.hat, 3, 0, 0.4); // prettier-ignore
    s.line(path(`M${86 + lean} 38L${hand}`), 7, look.coatD, 3, 0, 0.2);
  });
  return () => s.through(at, () => s.line(path(`M${hand}L${100 - pull * 30} ${76 + dip}`), 3, '#c9a06c', 6, 0, 0.4));
}
