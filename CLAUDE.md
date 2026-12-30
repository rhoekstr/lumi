# Lumi

A small, free web game about playing in the snow by lantern light, in 24 real places around the world.

Read `docs/PRD.md` before changing anything. `docs/PLAN.md` has the tasks and where we are. `docs/PROTOTYPE.md` explains the code you are starting from, and `reference/` shows what to aim for and what to fix.

## Every push
**Run `/review-push` before every push, however small the change.** Documents alone get the documentation reviewer. Anything else gets all five: errors, robustness, documentation, conciseness and the rendered page. Fix what they find and run them again on the fixes. The Git hook stops a push that has no finished review. Never skip it with `--no-verify`, and never record a review that did not happen.

Turn the hook on once after cloning: `git config core.hooksPath .githooks`

## Order of work
Follow the steps in the PRD. Stop at the end of each one and show Robert.

## Rules
- **The view never moves.** No mouse shift and no phone tilt.
- **Realism leads, paint is texture, cartoon is only in the shapes.** When unsure, use less paint.
- **You play in the scene, never in front of it.**
- **Every touch changes the light and the shadows,** not only the picture.
- **One gesture, one meaning.** Tap does the trick, press and drag moves snow.
- **The engine never names a place.** If a place needs something new, add it to the engine in general terms.
- **No server, no build step, and nothing loaded from anyone else.** Plain modules in `web/`. Playwright is for tests only.
- **Real places, checked facts.** Notes and sources go in `docs/places/`. Never use a culture's dress or symbols as decoration.
- **Code is MIT, art is not.** A new file with art in it goes on the list in `LICENSE-ART.md`.
- **Never delete `web/sw.js`, or take it out with a plain revert.** Whoever has visited would stay on that version for good. `docs/PROTOTYPE.md`, under "With no connection", has the safe way to turn it off.
- **Say what was measured and on what.** Speed on a machine with no graphics card means nothing.
- Look at the page yourself before calling anything visual done. Tests cannot see a floating cabin.

## Commands
- `npm start` runs it at http://localhost:8000.
- `npm test` checks the files and plays the page in a browser.
- `npm run keep` updates the list of files that Lumi keeps for when there is no connection. Run it after any change in `web/`, or a test fails.
- `npm run shots` takes the same pictures every time, into `shots/`. Add `-- --size phone --state start,map` for a few.

**A push to `main` goes live** at lumi.awrylabs.com once the tests pass.

## After every push
Tell the "awrylabs" session, which keeps awrylabs.com (folder `awrylabs.github.io`), what changed: anything new people can do or see, a changed look, a change in what is saved or contacted, or a claim that is no longer true. If the push changes nothing for that site, say so in one line.

## Style
Small files with one job each. Plain words in the page, comments and messages. Sentence case. Comments say why, not what.
