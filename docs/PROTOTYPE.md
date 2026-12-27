# How the prototype works

The code in `web/` is still the prototype, split into modules. It was written quickly to find the look and the feel. Keep the ideas and the numbers. Rewrite the files freely. The names inside are short and the functions are long. The drawing has run on one real graphics card, an Apple M4, and the PRD has the numbers.

Run it with `npm start`, then open http://localhost:8000.

| File | Holds |
| --- | --- |
| `engine/engine.js` | Starting up, the clock, and what the page can ask for |
| `engine/world.js` | Everything that changes while you play and that several parts need |
| `engine/stage.js` | The size of the stage, and small math |
| `engine/sheet.js`, `things.js` | Painted objects, the snow on them, and lamps |
| `engine/snowfield.js`, `balls.js` | The ground, snowballs, snowmen and snow lanterns |
| `engine/draw.js`, `shaders.js`, `frame.js` | Light, and how a picture is made. The rough texture of snow and paint is made once, at the start |
| `engine/hands.js` | Touch and mouse: what is under the finger, taps and drags |
| `engine/surprises.js`, `later.js`, `keep.js` | Visitors, things that happen a moment from now, and saving |
| `places/inari.js` | Everything about Lapland, including its sticker |
| `kit/roof.js`, `kit/snow.js`, `kit/solid.js`, `kit/trees.js` | Parts any place can use: roofs from measurements, snow on edges and against walls, boxes with depth, pines |
| `map/map.js` | The paper map, the 20 places and their small pictures |
| `map/land.js` | Coastlines, made by `scripts/coastline.cjs` from Natural Earth |
| `main.js` | The page: buttons, panels and hints |
| `notices.js`, `notices.css` | The notice board, opened up. Each place's slips are in `places/` |
| `save-picture.js`, `speed.js` | Saving a sticker, and the speed readout |

## The ideas worth keeping

- **Three pictures per object.** Each is painted once as color, shape (depth and facing) and glow. The light is worked out from the shape, so a drawn cabin reacts to a real lamp. This is the `Sheet` class.
- **Snow is its own layer.** Each object keeps its snow separate, with a small mask that says how much is left. Scooping lowers the mask, and time raises it. This is the `Thing` class.
- **One snowfield.** The ground is a height map from the horizon to your feet. Balls, footprints and sled tracks press into it, and it slowly fills back in.
- **Depth is one number.** `x` is across, `z` is depth and `y` is height. `groundY(z)` and `scaleAt(z)` turn depth into a place and a size on screen.
- **Shadows are thrown outlines.** The outlines of standing objects are projected onto the ground, away from each of the four strongest lights. When a lamp swings, its shadows swing. Balls use exact round shadows instead.
- **Lamps are pendulums.** The `Lamp` class takes `tap: 'douse'` or `tap: 'swing'`.
- **Brushwork comes last.** The finished picture is repainted in three sizes of stroke and mixed back over the crisp one. `blend` sets how much shows, first in quiet areas and then in detailed ones.

## Order of a frame

Shadows, sky, far hills, ground, everything standing (far to near), glow, tone, brushwork, varnish, then falling snow on top.

## What a place provides

`id`, `name`, `focus` (what to keep in view on a narrow screen), `build`, `ground(x, z)`, `things`, `lamps`, `parts`, `layout(view)`, `backdrop`, `lights`, `mood`, `sky`, `lanternAt`, `events`, `about` (a few words and links for the About panel), `notices` (the slips on its notice board) and `sticker`.

## Known faults

Robert's notes and the drawing faults are in the PRD. These are in the code.

- Everything under the pointer is worked out again on every mouse move, and twice a second while the mouse rests.
- A lost graphics context reloads the page, in the same place and with what was built. Loose snow and visitors start over.
- `Fresh snow` clears everything at once, with no way back.
- `roll()` never corrects small errors in a ball's rotation.

## What was tested

All of it used simulated mouse and touch input. `npm test` now repeats part of it: starting, rolling a ball, keeping it after a reload, surviving damaged saved data, putting the ball down when a touch is cancelled, tapping windows, a door, a tree and the candle box, one finger at a time, lifting, a drag that starts on the mailbox, a full snow lantern, a new candle beside a full lantern, a lantern saved when it held more balls, a held ball saved when the page goes away, coming back after lost graphics, explaining itself without WebGL 2, keeping still with reduced motion, holding a `&still` picture, moving the ground with things after a turn, the `?speed` readout, and opening each panel.

- **This version:** rolling, stacking two, scooping a roof, tapping and relighting a lantern, throwing, opening the mailbox, saving the sticker in Chrome, and building a snow lantern by hand.
- **The first version only,** before the snow and touch code was rewritten: stacking three.

**Not tested:** real phones, Safari, Firefox, real touch input, and long sessions.
