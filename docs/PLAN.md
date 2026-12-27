# The build plan

The PRD says what Lumi should be. This says what to do next, in order. Tick things off here as they land, and stop at the end of each step to show Robert.

**Now: Step 0.**

## What could sink it

1. **Speed on phones.** The brushwork takes more than half of every frame, and a fast laptop has little to spare. Nobody has tried a phone. Step 0 measures, and Step 1 fixes it before more places depend on it.
2. **The cost of a place.** Inari is 62 KB of drawing code. If every place costs that much, 20 will not happen. Step 1 moves roofs, windows, trees, fences and people into a shared kit, and Step 2 finds out what a second place really costs.
3. **Taking paint off shows flat drawing underneath.** Do light, snow and materials first, then lower the paint, and compare pictures at each stage.

## Step 0. Set up

- [x] Public repository, tests, licenses, and fonts in the project
- [x] Measure on a real graphics card and find what takes the time
- [ ] Early draft live at lumi.awrylabs.com, over HTTPS
- [ ] Split `web/` into small modules, one job each, with no change on screen. Compare pictures before and after.
- [ ] A link that opens one place, `?place=inari`, and a still version, `&still`, with fixed snowfall and no surprises. The studio site needs both for its pictures.
- [ ] A small speed readout behind `?speed`: frame time, sharpness, phone model
- [ ] Robert opens it on his iPhone. Write the numbers in the PRD.

Where the modules go:

| Folder | Holds |
| --- | --- |
| `web/engine/` | Stage, sheets, snow, lamps, balls, touch, surprises, saving, and the drawing passes |
| `web/kit/` | Things many places share: roofs, windows, fences, trees, people |
| `web/places/` | One file for each place, with its sticker |
| `web/map/` | The paper map and coastlines |

## Step 1. Get Lapland right

In this order, because each one changes how the next looks.

- [ ] The still view: take out the mouse shift
- [ ] A cheaper brushwork pass that looks the same at the lighter setting. Aim for under 3 ms on the M4.
- [ ] The ground drawn from shared points
- [ ] One snow surface everywhere, with thickness: a rim, a shadow inside a scoop, the bare material below
- [ ] Roofs from a few measurements: width, depth, pitch, overhang. Snow wraps the edge, sags and shades the wall.
- [ ] Snow banked against walls, posts and fences. Nothing floats.
- [ ] Lower the paint to `[.30, .08]` and tune it with Robert
- [ ] Clean touch: each finger tracked by itself, tap and drag kept apart, touch areas that follow the shape, a clear way to lift
- [ ] Every row of "Things to touch" in the PRD
- [ ] Falling snow on the game clock, not timers
- [ ] A phone layout of its own
- [ ] Rebuild after the graphics are interrupted. Keep everything on screen after a turn.
- [ ] Notes and sources for Inari in `docs/places/inari.md`, with care around Sámi culture
- [ ] Save the approved pictures in `reference/approved/`

## Step 2. Xuexiang

- [ ] Research, with sources
- [ ] The scene, from the kit. Add to the kit what the next place will also need.
- [ ] Swinging lanterns, with light and shadows that follow
- [ ] Its map object, mailbox object, sticker, and both layouts
- [ ] The map moves between places. Only the current place is loaded. The random start works.
- [ ] The map marks where you have built something
- [ ] Write down what this place cost in code and effort, and revisit the plan for the other 17

## Step 3. York, then launch

- [ ] York: research, scene, sticker, both layouts
- [ ] Keyboard play, and a pass with a screen reader
- [ ] Try it in Safari and Firefox, and on an older iPhone and an Android phone
- [ ] Ten minutes of steady play without slowing down
- [ ] Icon, sharing picture and page description
- [ ] The launch list in the PRD

## Step 4. The other 17

Woodstock and Khövsgöl first, then three to five at a time.

## Step 5. Music and sound

From Timbrel.
