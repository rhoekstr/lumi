// What floats on still water, boats that cross it, and the wind that ruffles it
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
