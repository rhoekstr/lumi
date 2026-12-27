# Making Lumi faster

Robert asked on December 26, 2026 whether Lumi needs a better structure underneath, or a core written in Rust. This is what was measured, what changed that night, and what is left to choose.

Everything here was measured in Chrome on an M4 MacBook, with other work running. **No phone has been measured yet.** "Phone size" means a phone's window on the same laptop. The slowed row makes the processor four times slower. It leaves the graphics card alone, so it says little about a phone's frame rate.

## Where the time goes

**While you play, it is almost all the graphics card.** Lumi's own code took about 0.2 ms of a frame. The graphics card took the other 5.5 to 6.5 ms. The costs are spread out: the snow on the ground, the painted objects, the brushwork, the sky, and the blurring for glow.

**While a place loads, it is our own code.** Most of it went on shaping the snow twice, and on working out the outline of every object before anyone had touched one.

## What changed

| | Before | After |
| --- | --- | --- |
| A frame, desk size | 6.7 ms | 4.8 ms |
| A frame, phone size | 5.7 ms | 4.0 ms |
| First picture, desk size | 352 ms | 213 ms |
| First picture, phone size | 313 ms | 198 ms |
| First picture, processor slowed 4 times | 1,083 ms | 582 ms |

Frame times are the middle of about 90 frames. Loading was timed once for each row, so treat it as a rough guide.

- **The rough texture of snow and paint is made once.** It used to be worked out again for every point of every frame, though the view never moves. With no texture at all, a frame takes 4.5 ms at desk size, so little is left to win here.
- **The snow is shaped once,** and faster.
- **An object's outline is worked out when you first touch it.**

## Choices from here

1. **Measure a real iPhone first (suggested).** Open lumi.awrylabs.com/?speed and send the numbers. Everything below depends on them.
2. **Draw the sky and the glow at half size.** Both are soft, so it should not show. The sky costs about 0.7 ms at desk size. A small job.
3. **Fewer lights for each point.** Every point asks all 16 lights. Most are too far away to matter. A medium job, and it helps most in places with many lamps, such as Xuexiang.
4. **Only redraw what changed.** The view is still, so objects nobody has touched could be kept as a picture. But the lights flicker, and light falls on everything, so less can be kept than it seems. A large job. Not worth it before a phone shows the need.
5. **WebGPU instead of WebGL.** Newer and better at heavy work, but older phones do not have it, so both versions would be needed.
6. **A core in Rust.** Rust would replace the 0.2 ms, not the 5 ms. Even if it took no time at all, a frame would be about 4% faster. It would add a build step, a larger download and a second language, against our rule of plain files. It would make sense if Lumi grew something heavy to calculate, such as thousands of loose snowballs or snow that flows.

**Suggestion:** 1, then 2 and 3 if the phone needs them. No Rust.
