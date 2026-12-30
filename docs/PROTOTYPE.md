# How the prototype works

The code in `web/` grew out of the prototype, and it is now the game people play at lumi.awrylabs.com. The prototype was written quickly to find the look and the feel. Keep the ideas and the numbers. The names inside are short and the functions are long. The drawing has been measured on one real graphics card, an Apple M4, and the PRD has the numbers.

Run it with `npm start`, then open http://localhost:8000.

| File | Holds |
| --- | --- |
| `engine/engine.js` | Starting up, the clock, and what the page can ask for |
| `engine/world.js` | Everything that changes while you play and that several parts need |
| `engine/stage.js` | The size of the stage, and small math |
| `engine/sheet.js`, `things.js` | Painted objects, the snow on them, and lamps |
| `engine/snowfield.js`, `balls.js` | The ground, snowballs, snowmen and snow lanterns |
| `engine/draw.js`, `shaders.js`, `frame.js` | Light, and how a picture is made. The rough texture of snow and paint is made once, at the start |
| `engine/water.js` | Still water that doubles what stands behind it, and its rings and splashes |
| `engine/hands.js` | Touch and mouse: what is under the finger, taps and drags |
| `engine/did.js` | What the visitor has done here, which brings its slip to the top of the notice board. Forgotten when the page closes |
| `engine/keys.js` | The keyboard: a hand that the arrow keys move and the space bar presses |
| `engine/surprises.js`, `later.js`, `keep.js`, `bury.js` | Visitors, things that happen a moment from now, saving, and the snow that covers what people made |
| `places/inari.js`, `places/xuexiang.js`, `places/york.js`, `places/woodstock.js`, `places/khovsgol.js`, `places/reine.js`, `places/wengen.js`, `places/quebec.js`, `places/zakopane.js`, `places/ilulissat.js`, `places/ushuaia.js`, `places/rothenburg.js`, `places/ginzan.js`, `places/goreme.js`, `places/bukchon.js`, `places/imlil.js`, `places/semonkong.js`, `places/namche.js`, `places/suzdal.js`, `places/srinagar.js`, `places/capeevans.js`, `places/naseby.js`, `places/lonquimay.js`, `places/kiandra.js` | Everything about one place, including its sticker. Only the place you are in is loaded before you can play |
| `kit/` | Parts any place can use: houses and roofs from measurements, houses with flat roofs, houses with curved tiled roofs, houses with a roof on all four sides, round houses, shops with a tall flat front, a clock that shows your own time, a lane of ice with sliding stones, snow on edges and against walls, boxes with depth, trees, monkey puzzle trees, hills, people and what they pull, skis, horses in harness, torches, deer, a fox, a wallaby, an owl, a cat, a dog, a donkey, snowmen, a lantern, lights that stand still, things that float, boats, northern lights, the Milky Way, bright stars, stones along a shore, the map board, the notice board and what a mailbox does |
| `map/map.js` | The paper map, the 24 places and their small pictures, with Antarctica in a circle of its own |
| `map/land.js`, `map/south.js` | Coastlines, and Antarctica from above, made by `scripts/coastline.cjs` from Natural Earth |
| `main.js` | The page: buttons, panels and hints |
| `notices.js`, `notices.css` | The notice board, opened up. Each place's slips are in `places/` |
| `save-picture.js`, `speed.js` | Saving a sticker, and the speed readout |
| `offline.js`, `sw.js` | Keeping all of Lumi on the device, for when there is no connection, and starting over when the game cannot start |

## The ideas worth keeping

- **Three pictures per object.** Each is painted once as color, shape (depth and facing) and glow. The light is worked out from the shape, so a drawn cabin reacts to a real lamp. This is the `Sheet` class.
- **Snow is its own layer.** Each object keeps its snow separate, with a small mask that says how much is left. Scooping lowers the mask, and time raises it. This is the `Thing` class.
- **One snowfield.** The ground is a height map from the horizon to your feet. Balls, footprints and sled tracks press into it, and it fills back in: slowly while somebody plays, faster when nobody does.
- **Depth is one number.** `x` is across, `z` is depth and `y` is height. `groundY(z)` and `scaleAt(z)` turn depth into a place and a size on screen.
- **Shadows are thrown outlines.** The outlines of standing objects are projected onto the ground, away from each of the four strongest lights. When a lamp swings, its shadows swing. Balls use exact round shadows instead.
- **Lamps are pendulums.** The `Lamp` class takes `tap: 'douse'` or `tap: 'swing'`.
- **Water is the picture again, upside down.** When everything behind the water is drawn, what is above the far waterline is copied, turned over and pulled into streaks. So a lamp that goes out goes dark in the water too, and nobody has to remember it. Boats stand nearer than the water, so each draws its own reflection first. A snowball flies out over it and falls in. That, a tap or a boat's wake sends out a ring, which breaks the reflections up.
- **Brushwork comes last.** The finished picture is repainted in three sizes of stroke and mixed back over the crisp one. `blend` sets how much shows, first in quiet areas and then in detailed ones.

## Order of a frame

Shadows, sky, far hills, ground, everything standing (far to near, with the water in its place among them), glow, tone, brushwork, varnish, then falling snow on top.

## What a place provides

`id`, `name`, `focus` (what to keep in view on a narrow screen), `build`, `ground(x, z)`, `things`, `lamps`, `parts`, `layout(view)`, `backdrop`, `lights`, `mood`, `sky`, `events`, `picture` (a sentence for people who cannot see it), `stickerSays` (the same for the sticker), `about` (a few words and links for the About panel), `notices` (the slips on its notice board) and `sticker`.

Five more are optional: `sweep(x, z)`, for ground such as ice, where a tap or a drag sweeps the snow aside and does not pick it up; `arrival`, a line shown for a few seconds before the first hint, if there is something to know first; `lanternAt`, where the first snow lantern stands in a place that has them; `board`, the colors of the notice board; and `water`, with its far edge, its near edge and its depth in the scene.

## With no connection

- **`sw.js` is a service worker:** a small script the browser runs beside the page, which answers when the page asks for a file. It ends with a list of every file and its fingerprint.
- **`npm run keep` writes that list.** Run it after any change in `web/`. A test fails if you forget, and nothing has to be built to publish.
- **The browser asks the site for `sw.js` each time a page opens.** If the list is new, the files that changed are fetched in the background, and each has to match its fingerprint. When all are there, that version answers from the next page on. If one does not match, as just after a push, it tries again the next time a page opens.
- **A visitor with no kept copy** gets everything from the site, so a first visit can still mix old and new files for ten minutes after a push. `startAfresh` handles that too.
- **When the game cannot start,** as when files do not fit each other, `startAfresh` in `offline.js` fetches them again, drops the kept copy and reloads once. The page loads `offline.js` before `main.js` and apart from it, so a fault in `main.js` or the engine cannot stop that, or stop the next version from arriving.
- **Never delete `sw.js`, and never take this change out with a plain revert.** Whoever has a kept copy would stay on that version for good. To turn it off, publish this as `web/sw.js`, and leave it there. The offline tests see that and stand aside:

  ```js
  self.addEventListener('install', () => self.skipWaiting());
  self.addEventListener('activate', e => e.waitUntil(caches.delete('lumi').then(() => self.registration.unregister())));
  ```

- **A test server keeps nothing,** or you would never see your own changes. Add `&offline` to the address to try it. After that, this address answers from the kept copy even without `&offline`, so clear the browser's data for it when you are done.

## Known faults

Robert's notes and the drawing faults are in the PRD. These are in the code.

- Everything under the pointer is worked out again each time the mouse or the keyboard's hand moves, and twice a second while it rests.
- A lost graphics context reloads the page, in the same place and with what was built. Loose snow and visitors start over.
- `Fresh snow` clears everything at once, with no way back.
- `roll()` never corrects small errors in a ball's rotation.

## What was tested

All of it used simulated input. `npm test` repeats part of it. The names of the tests say what.

- **This version:** rolling, stacking two, scooping a roof, tapping and relighting a lantern, throwing, opening the notice board, saving the sticker in Chrome, and building a snow lantern by hand.
- **With the keyboard:** rolling, lifting and throwing with Shift, putting a ball down with Escape, and opening the notice board.
- **With no connection:** opening a place never visited, an update, an update that arrives half finished, and starting over when files do not fit, in Chromium. All but the half finished update also in Safari on a simulated iPhone, on December 29, 2026.
- **The first version only,** before the snow and touch code was rewritten: stacking three.

**Not tested:** Safari on a computer, Firefox, a screen reader, older phones, and long sessions. Robert has played it on his iPhone and saw no problem, but nothing was measured there.
