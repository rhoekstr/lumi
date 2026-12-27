# How the prototype works

The code in `web/` is still the prototype. It was written quickly to find the look and the feel. Keep the ideas and the numbers. Rewrite the files freely. They are dense. The drawing has run on one real graphics card, an Apple M4, and the PRD has the numbers.

Run it with `npm start`, then open http://localhost:8000.

| File | Holds |
| --- | --- |
| `engine.js` | Light, snow, brushwork, snowballs, touch, saving |
| `place-inari.js` | Everything about Lapland, including its sticker |
| `map.js` | The paper map, the 20 places and their small pictures |
| `land.js` | Coastlines, made by `scripts/coastline.cjs` from Natural Earth |
| `index.html` | The page, its panels and saving the sticker |

## The ideas worth keeping

- **Three pictures per object.** Each is painted once as color, shape (depth and facing) and glow. The light is worked out from the shape, so a drawn cabin reacts to a real lamp. This is the `Sheet` class.
- **Snow is its own layer.** Each object keeps its snow separate, with a small mask that says how much is left. Scooping lowers the mask, and time raises it. This is the `Thing` class.
- **One snowfield.** The ground is a height map from the horizon to your feet. Balls, footprints and sled tracks press into it, and it slowly fills back in.
- **Depth is one number.** `x` is across, `z` is depth and `y` is height. `groundY(z)` and `scaleAt(z)` turn depth into a place and a size on screen.
- **Shadows are thrown outlines.** The outlines of standing objects are projected onto the ground, away from each of the four strongest lights. When a lamp swings, its shadows swing. Balls use exact round shadows instead.
- **Lamps are pendulums.** The `Lamp` class takes `tap: 'douse'` or `tap: 'swing'`.
- **Brushwork comes last.** The finished picture is repainted in four sizes of stroke and mixed back over the crisp one. `blend` sets how much shows, first in quiet areas and then in detailed ones.

## Order of a frame

Shadows, sky, far hills, ground, everything standing (far to near), glow, tone, brushwork, varnish, then falling snow on top.

## What a place provides

`id`, `name`, `focus` (what to keep in view on a narrow screen), `build`, `ground(x, z)`, `things`, `lamps`, `parts`, `layout(view)`, `backdrop`, `lights`, `mood`, `sky`, `lanternAt`, `events` and `sticker`.

## Known faults

Robert's notes and the drawing faults are in the PRD. These are in the code.

- The mouse shift is `par` and `parT`. Take out `shift()` and everything that uses it.
- A second finger replaces the first, because presses are not tracked by pointer.
- Snow shaken from a tree lands through `setTimeout`. It still arrives after Fresh snow is pressed, and it ignores a paused page. Use the game clock.
- Everything under the pointer is worked out again on every mouse move.
- Sharpness drops when a device is slow and never comes back.
- After a turn or resize, balls and candles can end up off screen.
- A lost graphics context reloads the page. The code should rebuild instead.
- `Fresh snow` clears everything at once, with no way back.
- `roll()` never corrects small errors in a ball's rotation.
- With the brushwork off, bright snow shows a fine checkered pattern. It comes from the shadow sampling.
- The brushwork repaints every pixel in four sizes of stroke and takes about half of each frame.
- The ground is redrawn from 414,000 corner points every frame. Sharing points between neighbors would need about 70,000.

## What was tested

All of it used simulated mouse and touch input. `npm test` now repeats part of it: starting, rolling a ball, keeping it after a reload, surviving damaged saved data, putting the ball down when a touch is cancelled, explaining itself without WebGL 2, keeping still with reduced motion, and opening each panel.

- **This version:** rolling, stacking two, scooping a roof, tapping and relighting a lantern, throwing, opening the mailbox, and saving the sticker in Chrome.
- **The first version only,** before the snow and touch code was rewritten: stacking three, building a snow lantern by hand, and remembering a scene after a reload.

**Not tested:** real phones, Safari, Firefox, real touch input, and long sessions.
