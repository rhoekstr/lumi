# Lumi

**Scoop snow, roll it, stack it, and do it by lantern light somewhere new each time.**

Lumi means snow in Finnish and Estonian, and it sounds like light. It is a small, free web game. Each place is a real snowy spot somewhere in the world, at night, lit by its own kind of light. You play with the snow, touch things to see what they do, and now and then something wanders past.

There is no score, no timer and no way to lose. It should feel cozy and quaint.

Robert has played the Lapland prototype and loves the scene, the northern lights and the small surprises. This document says what to keep, what to fix and how to get from one place to 20. `docs/PLAN.md` breaks the work into tasks.

## What is decided

- **Free web page.** No server, no account, no tracking. It runs in the browser on phones, tablets and computers.
- **20 real places,** each a still picture. You do not move around inside it.
- **Always night,** lit by things that belong there: lanterns, gas lamps, candles, open fires.
- **You play in the scene's own snow,** from your feet back to the houses. Never on a ledge in front of the scene.
- **Every visit starts somewhere random,** unless you follow a link to one place.
- **It launches with three places:** Inari, Xuexiang and York.
- **Until launch, the address shows an early draft,** marked as one and hidden from search engines.
- **The code is MIT. The art is all rights reserved.** `LICENSE-ART.md` says which files are which.
- **An old paper map** takes you to the other places.
- **Every place has a travel sticker** to keep.
- **Drawn with WebGL,** an agreed exception to the usual SVG rule. Stickers and the map stay SVG.
- **Music comes later.** It is not in the first version.

## The look

A blend of three things: realism, painting and cartoon. Robert turned down a version that was too cartoony and one with brush strokes that were too heavy. The current blend is close, and he wants it **slightly less painted and slightly more realistic**.

- **Realism leads.** It comes from the light: soft shadows, warm pools on blue snow, haze with distance, snow with real thickness, and fine grain up close.
- **Painting is a surface texture.** You notice it when you look for it. Faces, windows, lanterns and anything small stay crisp.
- **Cartoon is only in the shapes.** They are simple enough to read at a glance on a phone.

Start from `blend: [.30, .08]` in the engine. The prototype uses `[.46, .15]`. Compare pictures 1 and 2 in `reference/`, then show Robert the result. Lowering the brush strength exposes flat drawing underneath, so put the effort into light and materials as the paint comes off.

**The view stays still.** Remove the shift that follows the mouse. Do not replace it with phone tilt. Depth comes from light, haze, overlap and falling snow.

## Playing with snow

- **Scoop** from the ground, roofs, posts, fences, trees and anything else that holds snow. The bare surface shows underneath, and the snow slowly grows back.
- **Roll** a ball along the ground and it grows and leaves a trail.
- **Stack** two or more and they become a snowman with a face, a scarf and a hat. Tap the head to change the hat.
- **Throw** by flicking. A ball splats on walls, knocks snow off trees and can put out a lantern.
- **Build a snow lantern** by placing a candle and packing snowballs around it. It glows from inside.
- **Snowmen stay.** What you build in a place is there when you come back on the same device. Because visits start somewhere random, the map marks the places where you have built something, so you can find it again.

## Things to touch

Everything here changes the light and the shadows, not just the picture.

| Touch | What happens |
| --- | --- |
| A gas or oil lantern | It goes out for 20 seconds, then flickers back |
| A paper or silk lantern | It swings, and its light and shadows swing with it |
| A tree or branch, above all in the foreground | It sways a little and drops its snow |
| A lit window | The lights go out for 20 seconds |
| A door | Someone comes out and walks to another door |
| A passer-by | They notice you |
| The sky | Something small, such as a shooting star |
| The map | The paper map opens |
| The mailbox, or its local equivalent | The travel sticker |

Open fires are not decided. Suggestion: a tap sends up sparks and the fire flares for a moment.

### Make it cleaner

Robert asked for the interaction to be cleaner. In practice:

- **One gesture, one meaning.** Tap makes a thing do its trick. Press and drag moves snow. The prototype blurs these on trees, where a tap first makes a snowball and then deletes it.
- **You always know what you will touch.** With a mouse, the thing under the pointer warms up slightly. On a phone, it reacts the moment your finger lands.
- **What you see is what you hit.** Touch areas follow the drawn shape and are at least 44 points across on a phone. In the prototype, tapping any part of a cabin's side wall counts as its window.
- **Carrying is predictable.** Dragging up the screen rolls a ball into the distance, and lifting only happens over another ball or a wall. That is hard to guess. Try a clear lift, for example a quick upward pull, and test it with people who have not seen it.
- **Balls do not grow while you carry them to a snowman.** Growth is for slow rolling on the ground.
- **One finger plays.** A second finger must not grab another ball or drop the first.
- **Hints are short, one at a time, and never cover what they describe.**

## Roofs, and snow on things

Robert singled out the roofs. Picture 3 shows the faults, first with the paint off and then with snow scooped away.

- There is a dark gap where the snow on the front edge meets the main slope. Snow must wrap the edge in one piece.
- Snow has no thickness. A scooped patch looks like a hole cut in paper. Show a rim, a shadow inside it and the roof's own material below.
- One roof is mottled and the next is smooth, under the same snow. Use one snow surface everywhere, lit the same way.
- The snow at the eaves should hang over the wall, sag a little, and cast a shadow on it.
- Walls meet the ground in a hard straight line, and the far cabin floats. Snow should bank up against walls, posts and fences.
- A patch of snow hangs in the air above the firewood.
- The slope, ridge and walls must agree on one viewpoint. Draw roofs from a few measurements, such as width, depth, pitch and overhang, so every building in every place is right and not only this one.
- Snow sliding off should break away along the eave and land in a heap below.

## Surprises

- Something happens every 9 to 24 seconds, in random order and never the same thing twice in a row.
- Each place has at least four: a person going from door to door, something that crosses the whole scene, an animal, and something in the weather or sky.
- They leave marks: footprints, sled tracks, fallen snow.
- They carry their own light where it makes sense, and it falls on whatever they pass.

## The map

An old paper map of the world with a small picture for each place, joined to its spot by a dotted line. It shows what lights each place and who passes through. Choosing a place goes there. Your current place is marked.

- In every scene the map is a real object that fits: a signboard, a globe, a compass, a chart on a wall.
- Places that are not built yet are left off at launch. The early draft shows them as "Not built yet".
- On a phone it scrolls sideways and opens on where you are.
- The random start never repeats the last place you saw.

## Travel stickers

Each place has a mailbox, poster board or similar in the local style. It holds a sticker in the style of an old luggage label. The Inari one in the prototype is the model: a round label, a ribbon with the name, one strong scene and five or six flat colors.

- Each sticker has its own shape, colors and lettering, so a full set looks like a collection.
- It saves as a picture with a clear background, 1,400 points across.
- On a phone, use the share sheet so it can go straight to Photos or a message. Elsewhere, download it.
- Lettering is stored as outlines. `scripts/lettering.py` makes them.

## The page

- **Header:** Lumi and the place name on the left, then Map, Mailbox and Fresh snow, and *awry***Labs** at the far right. It opens an About panel, like Thallo and Asteria.
- **On a phone** the three buttons sit at the bottom.
- **Each place needs its own phone layout,** not a crop. In picture 4, the mailbox and the map board cover the cabins, and the big lantern washes out the snow lantern.
- **Nothing loads from anyone else.** The fonts are in the project, and a test fails if the page asks another site for anything.

## How it has to run

These are targets. **Nobody has measured it on a real phone yet.** On Robert's Mac (Apple M4, Chrome without a window, December 26, 2026), one frame of the prototype takes:

| Size | A quiet scene | With 22 loose snowballs | Brushwork alone |
| --- | --- | --- | --- |
| Phone, 780 × 1,688 pixels drawn | 11 ms | 15 ms | 6 ms |
| Desktop, 1,549 × 968 pixels drawn | 14 ms | 18 ms | 8 ms |

60 frames a second leaves 16.7 ms, so a fast laptop has little to spare, and a phone is likely to miss it. **The brushwork is more than half of every frame.** Less paint is both the look Robert wants and the way to make it fast.

- 60 frames a second on a current iPhone and on a laptop without a separate graphics card. Never below 30.
- If it runs slowly, simplify the brushwork first, then lower the sharpness, then thin the falling snow. Never slow the game itself.
- The first picture appears within 2 seconds on a home connection.
- Only the place you are in is loaded.
- Drawing stops when the page is hidden.

## When things go wrong

- **No WebGL 2:** say so plainly and suggest a browser.
- **The graphics are interrupted,** as phones do: rebuild the scene and keep what the person made.
- **Storage is blocked or full:** the game works and just does not remember.
- **Saved data is damaged or from an older version:** start fresh in that place and do not crash.
- **The screen turns or resizes:** everything stays reachable and nothing is left off screen.

## For everyone

- With reduced motion on, the only thing that moves without a touch is a slow, light snowfall.
- Every button and panel works by keyboard and with a screen reader.
- Playing works by keyboard too: arrow keys move a hand, and the space bar presses and lets go.
- No flashing. Lights fade and flicker gently.
- Text over the scene is readable against the brightest snow.

## What makes a place

A place is one file plus its sticker. The engine never mentions a place by name.

1. **Research.** Notes with sources in `docs/places/`: the buildings, the lamps, the clothes, the trees, the mailbox, the snow. The table below comes from general knowledge, so check every line.
2. **Real and specific.** This village, not "a Chinese street". No costumes or symbols used as decoration. Inari is a center of Sámi culture, so take care there.
3. **Light** that belongs to the place, with at least one lamp you can touch.
4. **Snow** you can scoop from at least five kinds of thing.
5. **Four surprises** or more.
6. **A map object, a mailbox object and a sticker.**
7. **Two layouts,** wide and phone.
8. **It passes the review,** including the visual check at every size.

### The places

This is Claude's proposal. Robert may swap any of them. The five in bold come from his own first description, and the first three of those are the launch.

| Place | Lit by | Passing through |
| --- | --- | --- |
| **Inari, Finnish Lapland** | Snow lanterns, windows, northern lights | Reindeer sleigh, fox, neighbors |
| **Xuexiang, China** | Strings of red lanterns | A candied hawthorn seller |
| **York, England** | Gas lamps | The lamplighter, a horse-drawn cab |
| **Woodstock, Vermont** | Kerosene lanterns | A horse-drawn carriage through the covered bridge |
| **Khövsgöl, Mongolia** | Open fires between felt tents | Horsemen |
| Reine, Norway | Oil lamps on red fishing cabins | A rowing boat |
| Rothenburg, Germany | Candlelit windows | The night watchman |
| Wengen, Switzerland | Chalets up the mountainside | Skiers with torches |
| Zakopane, Poland | Torches | A sleigh with bells |
| Suzdal, Russia | Lamps behind carved windows | A troika |
| Göreme, Turkey | Oil lamps in cave houses | A donkey with firewood |
| Imlil, Morocco | Pierced brass lanterns | A mule and driver |
| Semonkong, Lesotho | Paraffin lamps, cooking fires | Riders in blankets |
| Bukchon, Seoul | Red and blue silk lanterns | Children with a sled |
| Ginzan Onsen, Japan | Gas lamps along the river | Bathers with paper umbrellas |
| Srinagar, Kashmir | Lamps on houseboats | A shikara |
| Namche Bazaar, Nepal | Butter lamps | A yak train |
| Ilulissat, Greenland | Paper stars in windows | A dog sled |
| Québec City, Canada | Iron street lanterns | A toboggan |
| Ushuaia, Argentina | Harbor lights | A little steam train |

## Order of work

Stop at the end of each step and show Robert. The tasks for each step are in `docs/PLAN.md`.

**Step 0. Set up.** Publish the early draft. Split the code into small files. Measure it on a real iPhone.
*Done when* it plays on Robert's phone and he has the numbers.

**Step 1. Get Lapland right.** The still view, the lighter paint, the roofs, the cleaner interaction and a proper phone layout.
*Done when* Robert says this is the look. It becomes the standard for every other place.

**Step 2. Xuexiang.** A very different place, with lanterns that swing. It proves that a place is only a file, and that the map and random start work.
*Done when* adding it changed nothing in the engine that names a place.

**Step 3. York, then launch.** Finish keyboard play and the sharing picture.
*Done when* the launch list below is complete.

**Step 4. The other 17,** Woodstock and Khövsgöl first, then three to five at a time. Each batch can go live by itself.

**Step 5. Music and sound,** from Timbrel. Not before.

## Review every push

**Every push is reviewed before it leaves the machine.** Run `/review-push`. A push that changes only documents gets the documentation reviewer. Anything else gets all five at once:

1. **Errors.** Bugs, wrong logic, broken cases.
2. **Robustness.** What happens when things fail, resize, disappear or arrive twice.
3. **Documentation.** Clear, true and current. Nothing left over from an earlier version.
4. **Conciseness.** Less code for the same result. No dead code, no needless layers.
5. **Visual.** Opens the rendered page at every size and state and looks for misalignment, overlap, gaps, floating objects, light that disagrees with its shadow, and places where the style changes.

Fix what they find, then run the reviewers again on the fixes. A push without a finished review is stopped by a Git hook.

## Launch

- Take off the early draft label, let search engines in, and leave unbuilt places off the map.
- Privacy page and project page on awrylabs.com, handled by the session that looks after that site.
- Sharing picture, icon and page description.
- Working links in the About panel.

## Not in the first version

Music or sound, an app, playing together, accounts, daytime scenes, moving around inside a scene, and any kind of score.

## Questions for Robert

1. **Open fires.** Are sparks and a flare right? Needed before Khövsgöl.
2. **A picture of your snowman.** Should people be able to save one? It is easy to add and easy to share, but he has not asked for it.
3. **Playing offline.** Lumi asks nothing of the network once it has loaded, so it could work without one, as Thallo does. Worth adding before launch?
4. **Suzdal.** Is a cozy scene in Russia right, given its war on Ukraine? A Ukrainian village in the Carpathians is one alternative. Needed before its batch in Step 4.
5. **Srinagar.** The map says "Kashmir, India", and Kashmir is disputed. Plain "Kashmir" takes no side.
