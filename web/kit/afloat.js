// What floats on still water, and the wind that ruffles it
import { groundY, rnd } from '../engine/stage.js';
import { ring } from '../engine/water.js';
import { world } from '../engine/world.js';

// Sets something on the water, with its foot at this height on the stage
export const afloat = (thing, y, fog = 0) =>
  Object.assign(thing, { afloat: 1, up: groundY(thing.z) - y, sink: 0, clip: 0, fog, shadow: false });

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
