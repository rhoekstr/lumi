# Lumi

A small, free web game about playing in the snow by lantern light, in real places around the world. By [awryLabs](https://awrylabs.com/).

**Play the early draft at [lumi.awrylabs.com](https://lumi.awrylabs.com/).** It has one place so far, Inari in Finnish Lapland, and rough edges. It launches with three.

No account, no ads, no tracking. What you build stays on your device.

## Run it

```
npm start
```

Then open http://localhost:8000. There is nothing to build. It needs Python 3, which only serves the files.

To change it, also run this once:

```
git config core.hooksPath .githooks
npm install && npx playwright install chromium
```

`npm test` checks it. `npm run shots` takes the same pictures every time, into `shots/`.

## Where things are

- `web/`: the game
- `docs/PRD.md`: what it should be, and why
- `docs/PLAN.md`: the tasks, in order
- `docs/PROTOTYPE.md`: how the code works, and its known faults
- `reference/`: the look to aim for, and the faults to fix
- `.claude/`: the review that runs before every push

## License

The code is [MIT](LICENSE). The art is not: the scenes, stickers and map are all rights reserved. [LICENSE-ART.md](LICENSE-ART.md) says which files are which.
