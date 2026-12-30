# The build plan

The PRD says what Lumi should be. This says what to do next, in order. Tick things off here as they land, and stop at the end of each step to show Robert.

**Now: Step 4 is done, with twenty-four places.** Lumi launched on December 27, 2026 with eleven, and Rothenburg, Ginzan Onsen, Göreme, Bukchon, Imlil, Semonkong, Namche Bazaar, Suzdal, Srinagar, Cape Evans, Naseby, Lonquimay and Kiandra were added the same day. A few checks are left over from the earlier steps.

**New places' extras are on hold.** Robert put Lumi aside on December 28, 2026. On December 29 the travel stickers moved from the mailboxes to the notice boards, and he took it off hold for the list under "Settled on December 29, 2026", which is done. What comes next is the open line under Step 4 about the other 16 places, when he says so.

## Four southern places

Robert picked these on December 27, 2026, in this order. The reasons are in [`SOUTH.md`](SOUTH.md).

- [x] Cape Evans, Antarctica: Scott's hut on Midwinter night, 1911. The map gets a small round map of the far south, since the sheet ends below Cape Horn
- [x] Naseby, New Zealand: a street of the 1930s, with the curling dam brought down to it. Sweep the lane, and a stone slides to the rings
- [x] Lonquimay, Chile: farmhouses of the 1950s under monkey puzzle trees. Tap the strings of seeds in the kitchen window, and their shadows swing on the snow
- [x] Kiandra, Australia: a gold town deep in snow around 1900. Dig out the tunnel to the hotel door, and its light runs over the street and someone skis away

## Waiting for Robert

Nothing. The map says "Kashmir" for Srinagar, with no country, as suggested, and Robert can still change it.

### Settled on December 29, 2026

- **Lumi as a whole has no fixed year.** Lamplight, wood smoke, animals and boats, and no motors. A place may have a time of its own, such as Cape Evans in 1911. What had one is on the list below.
- **Khövsgöl keeps its fire in the stove,** where it belongs and is sacred. Open fires go where people do cook on them, such as Semonkong.
- **No saving a picture of your snowman.** Robert finds it not necessary. The sticker is what you take with you.
- **Lumi should work with no connection,** once it has been opened.
- **The snow falls while the page is closed too,** so a snowman is gone the next day. It works this way already.
- **The jokes on the slips are decent, and can be better.**
- **The icon and the sharing picture are right.**

Robert took Lumi off hold the same day to do what that leaves:

- [x] It works with no connection, once opened. A browser that has been here keeps one whole version, checked file by file, and swaps it for the next one when all of that has arrived. How it works is in [`PROTOTYPE.md`](PROTOTYPE.md)
- [x] No motors: in Naseby a horse and a light cart, in place of the small car. In Ilulissat someone rows, in place of the outboard. We keep Wengen's cog train, because no road goes there and a slip is about it, and also Reine's moored fishing boat and the ship at the port in Ushuaia, which lie still
- [x] A pass over the jokes on the slips that tape holds. Fourteen of 92 are new, and there are fewer lost mittens

### Settled on December 27, 2026

- Launch with the eleven places that are done, and add the rest as they come.
- It runs well on Robert's phone. He has no numbers.
- The direction in the PRD, under "What Lumi is for". With it, the older questions about single places are closed: go with the suggestion in `docs/places/`, unless the older and warmer choice is a different one. Nobody local has to be asked first, and a note that says to wait no longer holds.
- Older and warmer in four live places, and northern lights in three. All done:
  - York has a lamplighter and a hansom cab, in place of the cyclist.
  - Wengen has sledges with torches, in place of the snow groomer.
  - Reine has someone rowing home with a lantern, in place of the motor boat. The moored fishing boat stays.
  - Ushuaia has an old house moved on sledges, in place of the snowplow. The port keeps its floodlights, because ships steer by them. The little steam train stays out: it was the prison's train, and prisoners cut and hauled its wood.
  - Reine and Ilulissat have northern lights too, fainter than Inari's until they swell.
- People can send someone to one place. The notice board has a Copy link button, and the link forgives capitals and accents.
- All nine places that are left get drawn, Suzdal, Srinagar, Semonkong and Namche Bazaar too. This is how we read his direction, so he can say if one should go.

## What could sink it

1. **Speed on phones.** It runs well on Robert's iPhone, but nothing has been measured there, and no older phone has been tried.
2. **The cost of a place.** If every place took as much drawing as Inari did at first, 20 would not happen. Step 2 measured it: see "What a place costs" below.
3. **Taking paint off shows flat drawing underneath.** Do light, snow and materials first, then lower the paint, and compare pictures at each stage.

## Step 0. Set up

- [x] Public repository, tests, licenses, and fonts in the project
- [x] Measure on a real graphics card and find what takes the time
- [x] Early draft live at lumi.awrylabs.com, over HTTPS
- [x] Split `web/` into small modules, one job each, with no change on screen. All 55 pictures matched before and after.
- [x] A link that opens one place, `?place=inari`, and a still version, `&still`, with fixed snowfall and no surprises. The studio site needs both for its pictures.
- [x] A small speed readout behind `?speed`: frames a second, slowest frame, sharpness and graphics card
- [x] Robert opens it on his iPhone. He saw no problem, and has no numbers.

Where the modules go:

| Folder | Holds |
| --- | --- |
| `web/engine/` | Stage, sheets, snow, lamps, balls, touch, surprises, saving, and the drawing passes |
| `web/kit/` | Things many places share: houses, roofs, snow, trees, hills, people, snowmen, the map board and the notice board |
| `web/places/` | Two files for each place: the scene with its sticker, and its notices |
| `web/map/` | The paper map and coastlines |

## Step 1. Get Lapland right

In this order, because each one changes how the next looks.

- [x] The still view: take out the mouse shift
- [x] A cheaper brushwork pass that looks the same at the lighter setting: under 1 ms on the M4, down from 6 to 8
- [x] The ground drawn from shared points
- [x] One snow surface everywhere, with thickness: a rim, a shadow inside a scoop, the bare material below
- [x] Roofs from a few measurements: width, depth, pitch, overhang. Snow wraps the edge, sags and shades the wall.
- [x] Snow banked against walls, posts and fences. Nothing floats.
- [ ] Tune the paint with Robert. It is at `[.30, .08]` now.
- [x] Clean touch: one finger plays, tap and drag kept apart, touch areas that follow the shape, a quick pull upward to lift
- [ ] Try the lift with people who have not seen it
- [x] Every row of "Things to touch" in the PRD
- [x] Hints up in the sky, clear of the snow they talk about
- [x] A full snow lantern ignores further taps close by
- [x] Falling snow on the game clock, not timers
- [x] A hollow snow lantern, with nothing over the flame. Robert found the candle under a solid pile strange: it would go out, or melt it.
- [x] Faster frames and loading (`docs/SPEED.md`)
- [x] A notice board, Robert's idea: slips of paper about the local customs behind the scene, mixed with some that are only for fun
- [x] A phone layout of its own
- [x] Start again in the same place after the graphics are interrupted, with what was built. Keep everything on screen after a turn.
- [x] Sharpness comes back when a device has caught up
- [x] Notes and sources for Inari in `docs/places/inari.md`, with care around Sámi culture
- [x] The scene matches the notes: pines, a plain sleigh and harness, plain winter coats, the right mailbox
- [x] The map board, mailbox and candle box have depth. Robert found the first two too flat.
- [x] Say in the About panel that Inari is a center of Sámi culture, with links to Siida and the Sámi Parliament
- [ ] Save the approved pictures in `reference/approved/`

## Step 2. Xuexiang

The snow lantern stays in Finland. Robert, December 26: everything in a scene should match the local area.

- [x] Research, with sources
- [x] The scene, from the kit. Add to the kit what the next place will also need.
- [x] A place can leave out the snow lantern, its candle box and the hint about them
- [x] Swinging lanterns, with light and shadows that follow
- [x] Its map object, mailbox object, notice board, sticker, and both layouts
- [x] The map moves between places. Only the current place is loaded. The random start works.
- [x] The map marks where you have built something
- [x] Everything that looks touchable answers, in every place. Robert found things in Québec City that seemed to do nothing.
- [x] Snow falls faster, and covers what you made once nobody has touched it for ten minutes. Robert's idea.
- [x] Write down what this place cost in code and effort, and revisit the plan for the other 17

### What a place costs

The scene sizes are from before December 29, 2026, when most mailboxes went. Those scenes are up to 2 KB smaller now.

| | Scene | Sticker | Notices |
| --- | --- | --- | --- |
| Inari, before the shared kit | 57 KB | 14 KB | 3 KB |
| Inari now | 20 KB | 14 KB | 3 KB |
| Xuexiang | 25 KB | 17 KB | 4 KB |
| York | 31 KB | 10 KB | 3 KB |
| Woodstock | 25 KB | 12 KB | 3 KB |
| Khövsgöl | 29 KB | 15 KB | 3 KB |
| Reine | 23 KB | 13 KB | 3 KB |
| Wengen | 23 KB | 14 KB | 2 KB |
| Québec City | 37 KB | 8 KB | 3 KB |
| Zakopane | 23 KB | 8 KB | 3 KB |
| Ilulissat | 25 KB | 7 KB | 3 KB |
| Ushuaia | 31 KB | 7 KB | 3 KB |
| Rothenburg | 38 KB | 12 KB | 3 KB |
| Ginzan Onsen | 39 KB | 17 KB | 2 KB |
| Göreme | 30 KB | 8 KB | 4 KB |
| Bukchon | 26 KB | 14 KB | 3 KB |
| Imlil | 20 KB | 9 KB | 3 KB |
| Semonkong | 24 KB | 11 KB | 3 KB |
| Namche Bazaar | 29 KB | 7 KB | 3 KB |
| Suzdal | 38 KB | 7 KB | 3 KB |
| Srinagar | 40 KB | 11 KB | 4 KB |
| Cape Evans | 36 KB | 6 KB | 3 KB |
| Naseby | 32 KB | 11 KB | 3 KB |
| Lonquimay | 30 KB | 5 KB | 3 KB |
| Kiandra | 40 KB | 7 KB | 3 KB |

- The kit is 170 KB, and every place uses most of it.
- You download only the place you are in, so 24 places load as fast as one.
- What a new place needs of its own is its street furniture, its lamps, its visitors and its sticker. For Xuexiang that was the lantern pole, the stall, the gate, the pillar box, the ice lanterns and the sleds. For York it was the Minster, the leaning college, the sundial, the wall with its red box, the gas lanterns, the lamplighter, the cab and the dog. For Woodstock it was the covered bridge, two houses, the lamps, the fences, the mailbox and the board. For Khövsgöl it was the gers, the shop, the larches, the lake, the sled, the woodpile, the rider and the dog. For Reine it was the mountain, the village, the water, the boats, the racks, the paper star and the otter. For Wengen it was the slope of chalets, the chalet, the barn, the lit fir, the train and the sledges with torches. For Québec City it was the slide, the kiosk, the globe lamps, the railing, the river with its ice, the wall, the houses, the huts, the poster column, the mailbox and the toboggan. For Zakopane it was the mountains, the town below, the log walls, the fences, the mailbox, and the sleigh with its horses. For Ilulissat it was the icebergs, the rock with its stair and houses, the red building, the paper stars, the globe lamp, the sled, the raven and the boat. For Ushuaia it was the mountains, the town on its hill, the port, the two houses with the tower, the lamp, the bench, the mailbox, the house on sledges and the heron. For Rothenburg it was the four old houses and the town wall, the iron lanterns, the stone wall, the mailbox, the bench, the watchman, the child with a sledge and the cat. For Ginzan Onsen it was the street of inns in perspective, the river with its bridges, the two inns that face us, the gas lamps, the railing, the round mailbox, the foot bath with its steam, the roof over the board, the umbrella, the snow pusher and the raccoon dog. For Göreme it was the two cones of rock with their rooms, the dovecote and its pigeon, the stone houses, the pillar with its oil lamp, the wall, the mailbox, the jars, the roof roller and the town on the slope. For Bukchon it was the gate with its silk lanterns, the patterned wall, the sauce jars, the drum stove, the burned-out coal, the wooden pole, the mailbox, the persimmon tree, the friends with their box, the seller, the sled and the magpie. For Imlil it was the brass lantern with its spots of light, the oven, the stone wall, the jars, the village on its slope and the mule. For Semonkong it was the tin roofs with their stones, the pot, the paraffin lamp, the mailbox, the pony, the two walkers and the rider. For Namche Bazaar it was the terraces of lit windows, the stone wall with its gap, the rock, the box for letters, the dog and the zopkyok. For Suzdal it was the town across the river, the two kinds of carved window, the barns, the gate, the mailbox, the birch logs, the boot, the troika and the hare. For Srinagar it was the lake with its far boats, the moon, the houseboat, the doonga, the two old houses, the mailbox, the plank, the upturned boat, the poplars and the reeds, the two boats that pass, the ducks, the friend and the shoveler. For Cape Evans it was the mountain and the ice cliff, the hut, the stable with its pony, the hill with its instruments, the flare, the cases, the sledge, the mailbox, the lantern on a case, the dogs, the tree with its four carriers and the skier. For Naseby it was the hotel with its wing, the watchmaker's, the printing works, the tin reading room, the lamp in its hoop, the bench, the mailbox, the wall, the curlers, the lamplighter, the child in a box and the car.
- Drawing them was not the slow part. Research, and then setting the light and the layout by eye at five screen sizes, took longer.
- So research comes first, for several places at once, and then the places are drawn one at a time.

## Step 3. York, then launch

- [x] York: research, scene, notice board, sticker, both layouts
- [x] Keyboard play: arrow keys, the space bar, and Shift to lift or throw
- [ ] A pass with a screen reader. The names and labels Chrome passes to a screen reader have been read through and mended. Nobody has listened to it yet
- [ ] Try it in Safari and Firefox, and on an older iPhone and an Android phone
- [ ] Ten minutes of steady play without slowing down
- [x] Icon, sharing picture and page description
- [x] The launch list in the PRD

## Step 4. The other 17

- [x] Woodstock: research, scene, notice board, sticker, both layouts
- [x] Khövsgöl: research, scene, notice board, sticker, both layouts
- [x] Reine: research, scene, notice board, sticker, both layouts, and water that doubles what stands behind it
- [x] Wengen: research, scene, notice board, sticker, both layouts
- [x] Québec City: research, scene, notice board, sticker, both layouts
- [x] Zakopane: research, scene, notice board, sticker, both layouts
- [x] Ilulissat: research, scene, notice board, sticker, both layouts
- [x] Ushuaia: research, scene, notice board, sticker, both layouts
- [x] Rothenburg: research, scene, notice board, sticker, both layouts
- [x] Ginzan Onsen: research, scene, notice board, sticker, both layouts
- [x] Göreme: research, scene, notice board, sticker, both layouts, and flat roofs, a cat and a donkey for other places to use
- [x] Start over once, and then say so, when any file arrives but does not fit the rest, as can happen for ten minutes after a push. This covers any fault in Lumi's own files that stops the game from starting. A fault that shows only later, while playing, waits for the next version
- [x] Bukchon: research, scene, notice board, sticker, both layouts, and curved tiled roofs for other places to use
- [x] Imlil: research, scene, notice board, sticker, both layouts, and snowy peaks and a hood for other places to use
- [x] Semonkong: research, scene, notice board, sticker, both layouts, and round thatched houses and the Milky Way for other places to use
- [x] Namche Bazaar: research, scene, notice board, sticker, both layouts, and the cloud and the sleeping animal for other places to use
- [x] Suzdal: research, scene, notice board, sticker, both layouts
- [x] Srinagar: research, scene, notice board, sticker, both layouts
- [x] A short list of more places in the southern hemisphere, in their own winter: [`SOUTH.md`](SOUTH.md). Robert asked for this on December 27, 2026
- [x] A pass through all 24 places for more to do and more to learn: [`MORE.md`](MORE.md). Robert asked for it, and approved it, on December 28, 2026
- [x] From that list: what you do brings up its slip, stacked wood and chimneys feed the fire, and one new thing to do and new slips in Rothenburg, Zakopane, Göreme, Semonkong, Srinagar, Namche, Ushuaia and Reine
- [ ] From that list: the other 16 places, a few at a time, each source opened again first. On hold since December 28, 2026, until Robert says so

## Step 5. Music and sound

From Timbrel.
