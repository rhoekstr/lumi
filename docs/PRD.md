# Lumi

**Scoop snow, roll it, stack it, and do it by lantern light somewhere new each time.**

Lumi means snow in Finnish and Estonian, and it sounds like light. It is a small, free web game. Each place is a real snowy spot somewhere in the world, at night, lit by its own kind of light. You play with the snow, touch things to see what they do, and now and then something wanders past.

There is no score, no timer and no way to lose. It should feel cozy and quaint.

Lumi began as a prototype of Lapland. Robert loved the scene, the northern lights and the small surprises. This document says what to keep, what to fix and how to get to 20 places and more. `docs/PLAN.md` breaks the work into tasks.

## What is decided

- **Free web page.** No server, no account, no tracking. It runs in the browser on phones, tablets and computers.
- **24 real places,** each a still picture. You do not move around inside it.
- **Always night,** lit by things that belong there: lanterns, gas lamps, candles, open fires.
- **You play in the scene's own snow,** from your feet back to the houses. Never on a ledge in front of the scene.
- **Every visit starts somewhere random,** unless you follow a link to one place, such as `?place=quebec`. The notice board has a button that copies the link to where you are.
- **It launched with eleven places** on December 27, 2026. Rothenburg, Ginzan Onsen, Göreme, Bukchon, Imlil, Semonkong, Namche Bazaar, Suzdal, Srinagar, Cape Evans, Naseby, Lonquimay and Kiandra came the same day, which makes twenty-four.
- **The code is MIT. The art is all rights reserved.** `LICENSE-ART.md` says which files are which.
- **An old paper map** takes you to the other places.
- **Every place has a travel sticker** to keep.
- **Drawn with WebGL,** an agreed exception to the usual SVG rule. Stickers and the map stay SVG.
- **Music comes later.** It is not in the first version.

## What Lumi is for

Robert, December 27, 2026. This settles most questions about places, and wins over anything older in this document or in `docs/places/`.

- **It celebrates cultures, with joy and coziness.** Politics, or something bad that once happened in a place, is no reason to leave the place out.
- **Show a place's cultural history, not its modern development.** A scene does not have to look like today. When a choice is open, take the older, warmer thing. Lumi as a whole has no fixed year: lamplight, wood smoke, animals and boats, and no motors (agreed December 29, 2026).
- **Generally supported is good enough.** Check facts as well as we can from here. Nobody local has to approve a scene.
- **The only line is gross or offensive misrepresentation.**
- **The first ideas for each place were drafts.** Drop or swap them freely.

## The look

A blend of three things: realism, painting and cartoon. Robert turned down a version that was too cartoony and one with brush strokes that were too heavy. The current blend is close, and he wants it **slightly less painted and slightly more realistic**.

- **Realism leads.** It comes from the light: soft shadows, warm pools on blue snow, haze with distance, snow with real thickness, and fine grain up close.
- **Painting is a surface texture.** You notice it when you look for it. Faces, windows, lanterns and anything small stay crisp.
- **Cartoon is only in the shapes.** They are simple enough to read at a glance on a phone.

The engine uses `blend: [.30, .08]`, down from `[.46, .15]` in the prototype. Compare pictures 1 and 2 in `reference/`. Robert has not tuned it yet. Lowering the brush strength exposes flat drawing underneath, so put the effort into light and materials as the paint comes off.

**The view stays still.** It never follows the mouse or a tilted phone. Depth comes from light, haze, overlap and falling snow.

## Playing with snow

- **Scoop** from the ground, roofs, posts, fences, trees and anything else that holds snow. The bare surface shows underneath, and the snow grows back, slowly while you play.
- **Roll** a ball along the ground and it grows and leaves a trail.
- **Stack** two or more and they become a snowman with a face, a scarf and a hat. Tap the head to change the hat.
- **Throw** by flicking. A ball splats on walls, knocks snow off trees and can put out a lantern.
- **Build a snow lantern,** in Inari only: place a candle and pack snowballs around it. It is hollow, with a way in at the front, gaps between the balls and an open top, so the candle has air and the heat gets out. It glows from inside.
- **Apart from snowmen, everything you can build or light belongs to the place.** Each place gets something of its own, or nothing.
- **It stays while you play, and then the snow takes it back.** Two minutes after the last touch, the snow falls thicker and what you made begins to sink into it: tracks first, then loose snowballs, then snowmen and lanterns. After ten minutes the place is as it was, and until then the map marks the places where you have built something. It snows while the page is closed too. Robert asked for about ten minutes, and the rest is our choice.

## Things to touch

Everything here changes the light and the shadows, not just the picture.

| Touch | What happens |
| --- | --- |
| A gas or oil lantern | It goes out for 20 seconds, then flickers back |
| A paper or silk lantern | It swings, and its light and shadows swing with it |
| A tree or branch, above all in the foreground | It sways a little and drops its snow |
| A lit window | The lights go out for 20 seconds |
| A door, or the wall around it | Someone comes out and walks to another door |
| A roof | Its snow slides off |
| A chimney, or its smoke | The fire burns up: embers fly, the smoke is lit from below and the windows brighten |
| Stacked wood | A log goes on the fire of a house nearby, and the wood drops its snow |
| Something with a slip about it, such as a tower clock, a pot or a mailbox | It does what it is for, and the slip about it goes to the top of the notice board |
| A lamp post | Its lamp goes out, or its lanterns swing |
| Anything else that stands in the scene | It drops its snow, or gives a puff of snow if it holds none. Dry grass, and scenery beyond the snow, let a tap through |
| A passer-by | They notice you |
| The sky | Something small, such as a shooting star, where you touched it |
| Still water | A ring spreads and breaks up the reflections |
| The map | The paper map opens |
| The notice board | The travel sticker, to save, and the slips pinned to it, to read |

Open fires go only where people do cook on them, such as the pot over embers in Semonkong. A tap puts one out for a while, like a lantern.

### Make it cleaner

Robert asked for the interaction to be cleaner. In practice:

- **One gesture, one meaning.** Tap makes a thing do its trick. Press and drag moves snow. The prototype blurs these on trees, where a tap first makes a snowball and then deletes it.
- **Nothing looks touchable and then does nothing.** It does what it looks like it does, and you can see that it did: a slide sends a toboggan down. A test checks every place, as far back as the snow goes.
- **You always know what you will touch.** With a mouse, the thing under the pointer warms up slightly, and the pointer is a hand only over things that answer. The sky answers too, but keeps the plain arrow. On a phone, it reacts the moment your finger lands.
- **What you see is what you hit.** Touch areas follow the drawn shape and are at least 44 points across on a phone. In the prototype, tapping any part of a cabin's side wall counts as its window.
- **Carrying is predictable.** Dragging up the screen rolls a ball into the distance, and lifting only happens over another ball or a wall. That is hard to guess. Try a clear lift, for example a quick upward pull, and test it with people who have not seen it.
- **Balls do not grow while you carry them to a snowman.** Growth is for slow rolling on the ground.
- **One finger plays.** A second finger must not grab another ball or drop the first.
- **Hints are short, one at a time, and never cover what they describe.**

## Roofs, and snow on things

Robert singled out the roofs. Picture 3 shows the prototype's faults, first with the paint off and then with snow scooped away. These are the rules that came out of it, and `web/kit/` now does all but the last for any building.

- Snow wraps the edge of a roof in one piece, with no gap between the front edge and the slope.
- Snow has thickness. A scooped patch shows a rim, a shadow inside it and the roof's own material below.
- One snow surface everywhere, lit the same way.
- The snow at the eaves hangs over the wall, sags a little, and casts a shadow on it.
- Snow banks up against walls, posts and fences. Nothing floats, and no wall meets the ground in a hard straight line.
- The slope, ridge and walls must agree on one viewpoint. Draw roofs from a few measurements, such as width, depth, pitch and overhang, so every building in every place is right and not only this one.
- Snow sliding off breaks away along the eave and lands in a heap below.

## Surprises

- Something happens every 9 to 24 seconds, in random order and never the same thing twice in a row.
- Each place has at least four: a person going from door to door, something that crosses the whole scene, an animal, and something in the weather or sky.
- They leave marks: footprints, sled tracks, fallen snow.
- They carry their own light where it makes sense, and it falls on whatever they pass.

## The map

An old paper map of the world with a small picture for each place, joined to its spot by a dotted line. It shows what lights each place and who passes through. Choose a place, and the button takes you there. Your current place is marked, and so is every place where you have built something.

- In every scene the map is a real object that fits: a signboard, a globe, a compass, a chart on a wall.
- Places that are not built yet are left off.
- On a phone it scrolls, and opens on where you are.
- The random start never repeats the last place you saw.

## Notice boards

Each place has a notice board, so that people can learn something about it.

- **The slips look like real ones,** in the style of the place: a meeting notice, a ruled card, a letter, a scrap, a poster with tear-off strips.
- **Some teach.** A few plain sentences about something in the scene and the local custom behind it, each with a source in `docs/places/`.
- **Some are only for fun:** a lost mitten, a note to a snowman.
- **What you do teaches you.** The first time you do something with a slip behind it, the light nearest the board brightens for a moment, and that slip is at the top when you open the board. The first time in a visit, a line says so too. Nothing opens by itself and nothing about it is saved.
- **You can tell which is which.** Round pins hold true things and tape holds the rest. The made-up ones are never about a people or their culture.

## Travel stickers

Each place has a sticker in the style of an old luggage label, stuck to its notice board above the slips. Until December 29, 2026 it was in a mailbox. Robert moved it, because a sticker makes no sense in a mailbox, and only the three mailboxes with a slip about them stayed: Suzdal, Wengen and Ilulissat. The Inari one in the prototype is the model: a round label, a ribbon with the name, one strong scene and five or six flat colors.

- Each sticker has its own shape, colors and lettering, so a full set looks like a collection.
- It saves as a picture with a clear background, 1,400 points across.
- On a phone, use the share sheet so it can go straight to Photos or a message. Elsewhere, download it.
- Lettering is stored as outlines. `scripts/lettering.py` makes them.

## The page

- **Header:** Lumi and the place name on the left, then Map, Notices and Fresh snow, and *awry***Labs** at the far right. It opens an About panel, like Thallo and Asteria.
- **On a phone** the three buttons sit at the bottom.
- **Each place needs its own phone layout,** not a crop. In picture 4, the mailbox and the map board cover the cabins, and the big lantern washes out the snow lantern.
- **Nothing loads from anyone else.** The fonts are in the project, and a test fails if the page asks another site for anything.

## How it has to run

These are targets. **Nobody has measured it on a real phone yet.** On Robert's Mac, a frame of a quiet scene takes about 5 ms, and 60 frames a second leaves 16.7 ms. `docs/SPEED.md` has the measurements and what could be done next.

- 60 frames a second on a current iPhone and on a laptop without a separate graphics card. Never below 30.
- If it runs slowly, lower the sharpness first, then thin the falling snow. Never slow the game itself.
- The first picture appears within 2 seconds on a home connection.
- Only the place you are in is loaded before you can play.
- Drawing stops when the page is hidden.
- Once it has been opened, it works with no connection, in every place. All of Lumi is fetched in the background after the first picture, about 730 KB compressed, and not for someone whose browser is set to save data.
- Nobody stays on an old version. After an update, a browser that has been here shows the new version, all of it at once, the next time a page opens after it has arrived. A page that cannot start fetches its files again by itself, once.

## When things go wrong

- **The game does not load, or JavaScript is off:** say so, and show no button that would do nothing.
- **No WebGL 2:** say so plainly and suggest a browser.
- **The graphics are interrupted,** as phones do: rebuild the scene and keep what the person made.
- **Storage is blocked or full:** the game works and just does not remember.
- **Saved data is damaged or from an older version:** start fresh in that place and do not crash.
- **The screen turns or resizes:** everything stays reachable and nothing is left off screen.

## For everyone

- With reduced motion on, the only thing that moves without a touch is a slow, light snowfall.
- Every button and panel works by keyboard and with a screen reader.
- Playing works by keyboard too: arrow keys move a hand, and the space bar presses and lets go. Shift makes the hand quick enough to lift or throw, and Escape puts down what it holds.
- No flashing. Lights fade and flicker gently.
- Text over the scene is readable against the brightest snow.

## What makes a place

A place is two files: one for the scene and its sticker, and one for its notices. The engine never mentions a place by name.

1. **Research.** Notes with sources in `docs/places/`: the buildings, the lamps, the clothes, the trees, the snow. The table below comes from general knowledge, so check every line.
2. **Real and specific.** This village, not "a Chinese street". No costumes or symbols used as decoration. Inari is a center of Sámi culture, so take care there.
3. **Light** that belongs to the place, with at least one lamp you can touch.
4. **Snow** you can scoop from at least five kinds of thing.
5. **Four surprises** or more.
6. **A map object, a notice board and a sticker.**
7. **Two layouts,** wide and phone.
8. **It passes the review,** including the visual check at every size.

### The places

This is Claude's proposal. Robert may swap any of them. The five in bold come from his own first description.

| Place | Lit by | Passing through |
| --- | --- | --- |
| **Inari, Finnish Lapland** | Snow lanterns, windows, northern lights | Reindeer sleigh, fox, neighbors |
| **Xuexiang, China** | Strings of red lanterns | A candied hawthorn seller |
| **York, England** | Old gas lanterns by the Minster | A lamplighter, a horse-drawn cab, someone walking a dog |
| **Woodstock, Vermont** | A covered bridge, village lamps and a star on the hill | A neighbor crossing the bridge, a deer |
| **Khövsgöl, Mongolia** | Lamps in felt gers, a shop's bulb and the stars | A rider, a big dog, a neighbor with firewood |
| Reine, Norway | Warm windows doubled in the water, a paper star, northern lights | Someone rowing home with a lantern, an otter, a neighbor |
| Rothenburg, Germany | Iron lanterns, and candles behind small panes | The night watchman with his horn, a child with a sledge, a cat |
| Wengen, Switzerland | Chalet windows up the mountainside, a fir full of lights | Sledges with torches, the cog train, a child pulled home on a sledge |
| Zakopane, Poland | Warm windows, and the lights of a town far below | A sleigh with bells and torches, a sledge, a deer |
| Suzdal, Russia | Lamps behind carved windows, and lanterns at a gate | A troika, a neighbor with a lantern, a hare, and a boot over the gate |
| Göreme, Turkey | Oil lamps in rooms cut from rock | A donkey with firewood, neighbors with firewood, a cat, a fox, a little owl |
| Imlil, Morocco | A pierced brass lantern | A mule and its driver, a neighbor, a fox, a cat |
| Semonkong, Lesotho | Electric windows that all go out at once, a paraffin lamp, a pot over embers | Friends on their way home from night school, a late rider, a neighbor |
| Bukchon, Seoul | Red and blue silk lanterns at a gate | Friends with a box of wedding gifts, a night seller, children with a sled, a magpie, a cat |
| Ginzan Onsen, Japan | Gas lamps along the river, and rows of paper windows | Guests in long lent coats, one under an umbrella, someone clearing the path, a raccoon dog |
| Srinagar, Kashmir | Lamps on houseboats, papered windows, a full moon | A shikara, a grower's boat, ducks, a friend with an apple, and someone clearing a roof |
| Cape Evans, Antarctica | A hut window and lanterns, the southern lights, and a flare on a hill | Someone on ski who answers the flare, four people with a tree and its candles, a pony on a halter, two sledge dogs asleep |
| Naseby, New Zealand | A kerosene street lamp, a pointed window and a small clock, by a lane of dark ice | Two curlers who lift their bonnets, a lamplighter with a ladder, a child in a box on the ice, a horse and cart, a little owl, a cat |
| Lonquimay, Chile | A kitchen window hung with strings of seeds, a stove, and a lantern by a barn | Someone on horseback, a neighbor on round snowshoes, a gray fox, a horned owl, a goat at its door |
| Kiandra, Australia | A tunnel through a drift to a hotel door, and a glass lantern beside its sign | The postman on skis, three children on skis, someone from the hotel, a wallaby |
| Namche Bazaar, Nepal | A bowl of electric windows, and bulbs under tin shades | A zopkyok with a bell, a neighbor with a head torch, and a dog asleep in the snow |
| Ilulissat, Greenland | Orange paper stars in windows, northern lights | A raven, a small boat between the icebergs, an arctic fox |
| Québec City, Canada | Golden hoops of lights over a toboggan slide, and globe lamps | A toboggan, people with hot drinks, an owl |
| Ushuaia, Argentina | A whole town of lights, doubled in a bay | A house moved on sledges, a neighbor with ice skates, a night heron |

## Order of work

Stop at the end of each step and show Robert. The tasks for each step are in `docs/PLAN.md`.

**Step 0. Set up.** Publish the early draft. Split the code into small files. Try it on a real iPhone.
*Done when* it plays on Robert's phone.

**Step 1. Get Lapland right.** The still view, the lighter paint, the roofs, the cleaner interaction and a proper phone layout.
*Done when* Robert says this is the look. It becomes the standard for every other place.

**Step 2. Xuexiang.** A very different place, with lanterns that swing. It proves that a place needs nothing but its own files, and that the map and random start work.
*Done when* adding it changed nothing in the engine that names a place.

**Step 3. York, then launch.** Finish keyboard play and the sharing picture.
*Done when* the launch list below is complete.

**Step 4. The other 17,** Woodstock, Khövsgöl and Reine first, then the rest as they are done. Each can go live by itself.

**Step 5. Music and sound,** from Timbrel. Not before.

## Review every push

**Every push is reviewed before it leaves the machine.** Documents alone get the documentation reviewer. Anything else gets five: errors, robustness, documentation, conciseness and the rendered page. The steps are in `.claude/skills/review-push/`, and a Git hook stops a push that skipped them.

## Launch

Done on December 27, 2026, with eleven places.

- Take off the early draft label, let search engines in, and leave unbuilt places off the map.
- Privacy page and project page on awrylabs.com, handled by the session that looks after that site.
- Sharing picture, icon and page description.
- Working links in the About panel.

## Not in the first version

Music or sound, an app, playing together, accounts, daytime scenes, moving around inside a scene, and any kind of score.

## Questions for Robert

None are open. The older lists in `docs/places/` were closed on December 27, 2026, as the plan says. New ones go in `docs/PLAN.md`, under "Waiting for Robert".
