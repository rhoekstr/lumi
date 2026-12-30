# Lumi

A small, free web game about playing in the snow by lantern light, in real places around the world. By [awryLabs](https://awrylabs.com/). There is more about it on [its page there](https://awrylabs.com/lumi.html).

**Play it at [lumi.awrylabs.com](https://lumi.awrylabs.com/).** It has twenty-four places so far: Inari in Finnish Lapland, Xuexiang in northeast China, York in England, Woodstock in Vermont, Khövsgöl in Mongolia, Reine in Norway, Wengen in Switzerland, Québec City in Canada, Zakopane in Poland, Ilulissat in Greenland, Ushuaia in Argentina, Rothenburg in Germany, Ginzan Onsen in Japan, Göreme in Turkey, Bukchon in Seoul, South Korea, Imlil in Morocco, Semonkong in Lesotho, Namche Bazaar in Nepal, Suzdal in Russia, Srinagar in the Kashmir Valley, Cape Evans in Antarctica, Naseby in New Zealand, Lonquimay in Chile, and Kiandra in Australia. More are on the way. Play with a finger, a mouse or the keyboard.

No account, no ads, no tracking. What you build stays on your device until the snow covers it, about ten minutes after you last play there. It is deleted then, or the next time you open Lumi after that. The last place you were in stays there too, and so does Lumi itself, so that it opens with no connection.

## Run it

```
python3 -m http.server 8000 -d web
```

Then open http://localhost:8000. There is nothing to build.

To change it, install Node and run this once:

```
git config core.hooksPath .githooks
npm install && npx playwright install chromium
```

`npm test` checks it. After any change in `web/`, `npm run keep` updates the list of files that Lumi keeps for when there is no connection. `npm run shots` takes the same pictures every time, into `shots/`. `npm run share` makes the icon for phones and the sharing picture again.

## Where things are

- `web/`: the game
- [`docs/PRD.md`](docs/PRD.md): what it should be, and why
- [`docs/PLAN.md`](docs/PLAN.md): the tasks, in order
- [`docs/places/`](docs/places/): the research behind each place, with its sources
- [`docs/PROTOTYPE.md`](docs/PROTOTYPE.md): how the code works, and its known faults
- [`docs/SOUTH.md`](docs/SOUTH.md): southern places that could come next
- [`docs/SPEED.md`](docs/SPEED.md): where the time goes, and the choices for making it faster
- `reference/`: the look to aim for, and the faults to fix
- `.claude/`: the review that runs before every push

## License

The code is [MIT](LICENSE). The art is not: the scenes, stickers and map are all rights reserved. [LICENSE-ART.md](LICENSE-ART.md) says which files are which.
