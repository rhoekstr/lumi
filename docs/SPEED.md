# Making Lumi faster

Robert asked on December 26, 2026 whether Lumi needs a better structure underneath, or a core written in Rust. This is what was measured, what changed that night, and what is left to choose.

Everything here was measured in Chrome on an M4 MacBook, with other work running. **No phone has been measured yet.** Robert says it runs well on his iPhone, but has no numbers. "Phone size" means a phone's window on the same laptop. The slowed row makes the processor four times slower. It leaves the graphics card alone, so it says little about a phone's frame rate.

## Where the time goes

**While you play, it is almost all the graphics card.** In a quiet scene, Lumi's own code took about 0.2 ms of a frame, and the graphics card took the other 5.5 to 6.5 ms. With 22 loose snowballs our code takes about 0.5 ms more. The costs are spread out: the snow on the ground, the painted objects, the brushwork, the sky, and the blurring for glow.

**While a place loads, it is our own code.** Most of it went on shaping the snow twice, and on working out the outline of every object before anyone had touched one.

## What changed

| | Before | After |
| --- | --- | --- |
| A frame of a quiet scene, desk size | 6.7 ms | 4.8 ms |
| A frame of a quiet scene, phone size | 5.7 ms | 4.0 ms |
| A frame with 22 loose snowballs, desk size | 10 ms | 8.5 to 9.4 ms |
| A frame with 22 loose snowballs, phone size | 8 ms | 6.7 ms |
| First picture, desk size | 352 ms | 213 ms |
| First picture, phone size | 313 ms | 198 ms |
| First picture, processor slowed 4 times | 1,083 ms | 582 ms |

Frame times are the middle of about 90 frames. They were taken before the snow fell thicker, and have not been measured again. They move with whatever else the laptop is doing: a later run on a busier machine gave 6.1 ms for the quiet desk scene. Loading was timed once for each row, so treat it as a rough guide.

- **The rough texture of snow and paint is made once.** It used to be worked out again for every point of every frame, though the view never moves. With no texture at all, a frame takes 4.5 ms at desk size, so little is left to win here.
- **The snow is shaped once,** and faster.
- **The outlines that touch needs are worked out after the scene appears,** one in each frame, so the first picture does not wait for them. After the first second a touch does not either, but an earlier one still can: a touch after 5 frames took 71 ms. While that goes on, the longest run of our own code in a frame was 6 ms, or 13 ms with the processor slowed 4 times.

**Reine's water** was measured later the same night, on the same laptop. Doubling the village in it takes about 0.3 ms of a 3.6 ms frame at phone size, and 0.4 ms of a 4.2 ms frame at desk size. Places without water do none of that work.

## Choices from here

1. **Do nothing more for now (suggested).** Robert's iPhone runs it well. If an older phone does not, open lumi.awrylabs.com/?speed on it and start from the numbers.
2. **Draw the sky and the glow at half size.** Both are soft, so it should not show. The sky costs about 0.7 ms at desk size. A small job.
3. **Fewer lights for each point.** Every point goes through every light in use, though it skips the far ones early. That is 3 lights in a quiet Cape Evans, 5 in Reine, 6 in Khövsgöl, Zakopane and Ushuaia, 7 in Suzdal, 8 in Inari and Ilulissat, 9 in Naseby, 10 in York, Wengen, Rothenburg, Bukchon, Namche Bazaar and Srinagar, 11 in Woodstock, Québec City and Semonkong, 12 in Göreme and Imlil, 14 in Xuexiang and Ginzan Onsen, and 16 at most. Xuexiang takes about 0.2 ms longer for each frame at phone size, and 0.6 ms at desk size, with a few more objects too. Sorting the lights by area first might win some of that back. A medium job for a small gain.
4. **Only redraw what changed.** The view is still, so objects nobody has touched could be kept as a picture. But the lights flicker, and light falls on everything, so less can be kept than it seems. A large job. Not worth it before a phone shows the need.
5. **WebGPU instead of WebGL.** Newer and better at heavy work, but older phones do not have it, so both versions would be needed.
6. **A core in Rust.** Rust would replace our own code, not the graphics card's work. Even if it took no time at all, a frame would be a few percent faster, or perhaps 10% with many loose snowballs. It would add a build step, a larger download and a second language, against our rule of plain files. It would make sense if Lumi grew something heavy to calculate, such as thousands of loose snowballs or snow that flows.

**Suggestion:** 1, then 2 and 3 if an older phone needs them. No Rust.
