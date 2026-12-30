# Helping with Lumi

Thank you for looking in. Lumi is a small game about real places, and it gets better when people who know those places say what is off.

## If you know one of the places

You are the person we most want to hear from. Everything here was researched from a distance, and as far as we know nobody who lives there has read it yet. A wrong word, a lamp that never looked like that, a custom told badly, something that should not be in a game at all: please say so.

[Open an issue](https://github.com/rhoekstr/lumi/issues) in any language, or write to coffee@awrylabs.com. You don't need to know any code, and "this feels wrong" is enough to start with. A source helps if you have one, and so does "my grandmother did it this way".

What we know about each place, where it comes from and what we could not check is in [`docs/places/`](docs/places/).

## Set it up

You need Node, and Python for the small server.

```
npm install && npx playwright install chromium
```

- `npm start` runs Lumi at http://localhost:8000. Add `?place=reine` for one place.
- `npm test` checks the files and plays the page in a browser.
- `npm run keep` updates the list of files that Lumi keeps for when there is no connection. Run it after any change in `web/`, or a test fails.
- `npm run shots` takes the same pictures every time, into `shots/`. Add `-- --place reine --size phone --state start,map` for a few.

Read [`docs/PRD.md`](docs/PRD.md) first: it says what Lumi should be, and why. [`docs/PROTOTYPE.md`](docs/PROTOTYPE.md) explains the code.

## What stays true

- **The view never moves.** No mouse shift and no phone tilt.
- **Realism leads, paint is texture, cartoon is only in the shapes.** When unsure, use less paint.
- **You play in the scene, never in front of it.**
- **Every touch changes the light and the shadows,** not only the picture.
- **One gesture, one meaning.** Tap does the trick, press and drag moves snow.
- **The engine never names a place.** If a place needs something new, add it to the engine in general terms.
- **No server, no build step, and nothing loaded from anyone else.** Plain modules in `web/`. Playwright is for tests only.
- **Real places, checked facts.** Every true slip on a notice board has its source in `docs/places/`. Never use a culture's dress or symbols as decoration, and never make up a slip about a people or their culture.
- **Never delete `web/sw.js`, or take it out with a plain revert.** Whoever has visited would stay on that version for good. [`docs/PROTOTYPE.md`](docs/PROTOTYPE.md), under "With no connection", has the safe way to turn it off.
- **Say what was measured and on what.** Speed on a machine with no graphics card means nothing.

**Style.** Small files with one job each. Plain words in the page, comments and messages. Sentence case. Comments say why, not what.

## Correct or add a place

**To correct one,** change its notes in `docs/places/` along with the scene or the slip, and give the source.

**To add one,** open an issue before you draw anything, so that we can talk about the place and about the art (see "Whose it is" below). Then:

1. **Research first.** Write notes in `docs/places/`: the buildings, the lamps, the clothes, the trees, the snow, with a link for each. Say what you could not check. The other places show how.
2. **Two files in `web/places/`:** the scene with its sticker, and the slips on its notice board. "What a place provides" in [`docs/PROTOTYPE.md`](docs/PROTOTYPE.md) lists what the scene needs, and `web/kit/` has houses, trees, people and animals to use.
3. **Its picture and spot on the map,** in `web/map/map.js`.
4. **What makes it a place:** "What makes a place" in [`docs/PRD.md`](docs/PRD.md) is the list to go by.

## A good pull request

- Does one thing, and says why.
- Passes `npm test`. After a change in `web/`, `npm run keep` has been run too. GitHub runs the tests again.
- Has pictures from before and after, on a phone's size and a computer's, if anything on screen changed. Look at them yourself first: tests cannot see a floating cabin.
- Has a source for every new fact.
- Adds any new file with art in it to the list in [`LICENSE-ART.md`](LICENSE-ART.md).

A change goes live at [lumi.awrylabs.com](https://lumi.awrylabs.com/) soon after it is merged.

## Whose it is

The code is [MIT](LICENSE), and so is any code you send. The art is not: scenes, stickers and the map are all rights reserved, as [`LICENSE-ART.md`](LICENSE-ART.md) says. If you would like to draw something for Lumi, ask first, so that we agree on how it may be used before you spend an evening on it.
