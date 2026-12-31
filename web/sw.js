// Keeps a whole copy of Lumi on this device and opens it from there, with or without a connection.
// The browser asks the site for this file each time a page opens. When the list at the end is a new one, the files that
// changed are fetched in the background, and that version is used once all of it is there. So nobody stays on an old
// version, and old and new files stay apart. offline.js puts right a page that was just opening when they changed over.
//
// Never delete this file. Whoever has a kept copy would stay on it for good, as the page itself comes from there. To stop
// keeping copies, put the few lines in docs/PROTOTYPE.md, under "With no connection", in its place.
const SHELF = 'lumi',
  root = new URL('./', location).href,
  spot = file => `${root}${file}?${FILES[file]}`;

async function keep(shelf, file) {
  if (await shelf.match(spot(file))) return;
  // the browser refuses a file whose fingerprint is not this one, and it is tried again when a page next opens
  await shelf.put(spot(file), await fetch(root + file, { cache: 'no-cache', integrity: `sha256-${FILES[file]}` }));
}

self.addEventListener('install', e => {
  const waiting = Object.keys(FILES),
    fetchOn = async shelf => {
      while (waiting.length) await keep(shelf, waiting.pop());
    };
  // four at a time, to leave room for the game
  e.waitUntil(caches.open(SHELF).then(shelf => Promise.all([1, 2, 3, 4].map(() => fetchOn(shelf)))));
});

self.addEventListener('message', e => e.data === 'go' && self.skipWaiting());

self.addEventListener('activate', e => {
  const mine = new Set(Object.keys(FILES).map(spot));
  e.waitUntil(
    caches.open(SHELF).then(async shelf => {
      for (const { url } of await shelf.keys()) if (!mine.has(url)) await shelf.delete(url);
    })
  );
});

self.addEventListener('fetch', e => {
  const { url, method, cache } = e.request,
    file = url.startsWith(root) && (url.slice(root.length).split(/[?#]/)[0] || 'index.html');
  // `reload` is a page that wants everything from the site again
  if (method !== 'GET' || cache === 'reload' || !file || !Object.hasOwn(FILES, file)) return;
  e.respondWith(
    caches
      .match(spot(file))
      .catch(() => {})
      .then(kept => kept || fetch(e.request))
  );
});

// Each file and its fingerprint. `npm run keep` writes this list, and a test fails when it is out of date
const FILES = {
  'engine/balls.js': 'YI2apKBH8ZdE1K9bWcnVkZ0hEg9+gZB5w76QWfPlIUA=',
  'engine/bury.js': 'LoTtchGKxPzlh8HqdE0hwOuMT85ElH1bjvZXeDDz5+0=',
  'engine/did.js': '7uuDpqM0vCsWfuIWqcy2ztoP9wwYRJ12VCQ8aHmR0Wk=',
  'engine/draw.js': 'cMDqhqYILiyKqR6LkqphrA7SkAGVWxgtghSNjzDEAXU=',
  'engine/engine.js': '7rg8VHEP68Tn+dIc/65Jc+G4kMmZYw3PBSoJQ3YHE9o=',
  'engine/frame.js': 'bRwgfrTTwNRGMnYPlYkRJMJRjTVtv4NF/93lJSPRr04=',
  'engine/hands.js': 'gbeCn5ZKJ4+mnomVUAafgjtu4XKpV2ebi0RGwEiU+50=',
  'engine/keep.js': 'qrfLlXQ4xvIPe/bMbgBHuXG8f31KxcCfvzcnUlF+9Ig=',
  'engine/keys.js': 'quKgkY15J25qi9Va3tIM6YKroyHa0iDv8xL1vXuBcOw=',
  'engine/later.js': 'Xdo2he3u6M3l8xkfINQLSUoEMsoS2RV6nsBl7oP/yU8=',
  'engine/shaders.js': 'PCeESjSKH/3kf4RJdL+p8e3Nafd0pFy1o9OOF5DYbw4=',
  'engine/sheet.js': 'MR4NkZCeb46MVvWVHNhR++qP9tA1cmj5VWHiydm93s4=',
  'engine/snowfield.js': 'vPUUhzZt+C+X46UrSW6Lp3krAYFKzbexyYoN/pKjlrk=',
  'engine/stage.js': 'DKaKfmDcOTmhXI91M+8MKXonoLF26ps7AmjEvbsChuk=',
  'engine/surprises.js': 'q+k6129SJH1T3uM58vVtzuJkFrlKzhHRcpE5VfpXJzU=',
  'engine/things.js': 'co67M5BfVjgLGlmvjCRq7zHMJGV+OQFSupGz+YIVYJU=',
  'engine/water.js': 'nwO+kODhAwaJEVgK9Et9zXBQ2qQvNQgZQfcR4ITZSMo=',
  'engine/world.js': 't5WtVjXynlN3u6Z+/jylbhOJ5NVZGXdIOBAvxWCD0xw=',
  'fonts/alegreya-sans-400-italic.woff2': 'nRqmKlcuCoduF3ckq5AYWm2173HapDzADE8uNCf4wb0=',
  'fonts/alegreya-sans-400.woff2': 'S+dsfpoNGBFbQy6CbUm7wYkCGCOHSpcJkbKmNgqRRrg=',
  'fonts/alegreya-sans-700.woff2': 'pld6IInrOhra0UtXCH+BU1KkrZB5d6Zn/8CHaayaKGs=',
  'fonts/im-fell-english-400-italic.woff2': 'ZH4CZgrw90GlY2mQgF0NsbLCS3kwLu+obVsLKjVD18o=',
  'fonts/im-fell-english-400.woff2': 'KAE4O/w8CR8o/hTeE2GIQJlaXje38Rl3QQhgFxmCRqQ=',
  'icon.png': 'hOXpXsQBc6cgG94BScLrB9xzC6J8+I5lI3j5V4stkmE=',
  'icon.svg': 'rbxWEVHb+XGupIjwQ/tZ3Kh88OTUU9jQ7PddJlxAI4U=',
  'index.html': 'GcwiPiA6e41S7M05aTdhOaZKr4gDXS4w1wvorxg854Y=',
  'kit/afloat.js': 'FHr9VVrH0rl/UWT/aErw9RM3/9A6UKcobfur5pq9nxE=',
  'kit/araucaria.js': 'FBO5RyJimvWtoWLycUWR7Sqh+gV93m+iv3OLNEPGZRk=',
  'kit/cat.js': 'PRN/0LVIzEf6tJSInv/LoAuxgf4Y2imjnD2jBywpPTg=',
  'kit/deer.js': 'tQtg+uKb8floMcn0yiHRb3J3vMKLLNjh8d0GPERfUtM=',
  'kit/dog.js': 'ypzSJWhlYIANez8z6ulx+JIyHCu3W43d11cLxiNUR78=',
  'kit/donkey.js': 'Vzv/15GH8rT5zMIYSiR5eWPduOxZaXGfLR1528us7jg=',
  'kit/flame.js': 'uRi5fxbZ33Iy2lRBgu10idcbRbLIkwx/SE+TBdLlg0Y=',
  'kit/flat.js': 'vJj095m+cymumFLis78gKSwEDs6pOTEgADvBFBryxFU=',
  'kit/fox.js': 'PotDw9JKFgKVdZqUdqPfgmRunWu9x5Abe/3vLjRKuRU=',
  'kit/glow.js': 'MzMoaEvJUglIiTinZ5HE/6rXBYNXgqmIsTvhJfzgziQ=',
  'kit/ground.js': 'eui2a+Uk5IRJzp9iBOVKfg5Ia5/l4+9rLqJ7CoUKaM0=',
  'kit/hills.js': '9dcviJK0DeRjpQZi1qXZUtMh6BMg8NWZ6CmTZkb9C9w=',
  'kit/hipped.js': 'Ie00ZVVvI8Ew51wXnB92MCme5cGvwAn8LBxgCckLlO0=',
  'kit/horse.js': '16uZt4oe8ok05MBiS5BOKPz4U40Km097ybPuluT4oJg=',
  'kit/house.js': 'gcO+XpY6UFaXnb4zDAdRtdDC2b2Nkf0rzvqyQ7aPRH4=',
  'kit/lantern.js': 'zlO/bjaFfaqlX+LpCclBNWvgNrda8M1VVEEy5XZjgFE=',
  'kit/owl.js': 'QQJvlzvr36ghqDGmtKuyCDDvgzLpNXnjiCKxmNqKLM0=',
  'kit/people.js': 'PLhkScaVLZMr0+pRHAH1FxD2Sy1uMMY4hucXTuYFMVg=',
  'kit/props.js': 'z3Og9qxJPfT7gEQFpFZX4CDvFw8b7x915ymHkfBVGGI=',
  'kit/rink.js': '78YRnTUZzsvyDENrOB1mhqvECSDuLn/OF+6j/LeBuUs=',
  'kit/roof.js': 'nkQHMg0o2TLoa8RZYZmgWlzUkZyU35kcgstw5KaHq8U=',
  'kit/roundhouse.js': 'tMwlKeEWo1WXDOJtYyBvZGsCRNDKC/WB+dBm44kOHLU=',
  'kit/shopfront.js': 'O7yyqPQe91CQc3UOFOmxk3B133Ei3l8z9H/OynoviY4=',
  'kit/shore.js': 'otB9zJ4lWB+CWr/d/QDPJ2iFG9NEe4XZwsgZNcHQls0=',
  'kit/skis.js': 'BRuZapTl1eM/DpLKGhkKmwPJfZXR/4Y1XjAkvgBR/VQ=',
  'kit/sky.js': 'h0kEU1sA+22ciA7JCFt1ld1Cb5R5t7NvmgV0zyTWCMQ=',
  'kit/sledge.js': 'JH4okpKfISFowOfh3UIz5MFyO7uQDSFzMl3Z75yRNvM=',
  'kit/sleeper.js': 'C9T2guZvb8r3H3voRkm9+5D/i/+bxNN779+8n1OOmJo=',
  'kit/snow.js': 'KY57IKAIpoar7ddHn1+iU9Q1YktRInMXbZIGciWZI0s=',
  'kit/snowman.js': 'oxPSbCfyAICuBXNAP9kNzBmijnkMgjh+evq/32ILzeQ=',
  'kit/solid.js': 'e2+IUGfCdtZXapzPMvJBC9Mdyjw+47r5ka6PBQ6A+cc=',
  'kit/tiled.js': '5GpPOSOwJ4g4bowuJOTkHUhfnqWnhjNjD3irlj+uYDw=',
  'kit/torch.js': 'jbLnTJZXj06yoUBUcAxHr9ac1MMrTgdX8wxeqiG4dGU=',
  'kit/trees.js': 'SO6zCtfVBzH5Gcxgu61Lu4l2aqWiU901MPA2ZLBUbSs=',
  'kit/wallaby.js': 'SC9vtMjWlV/VV3rFuPkCRK8n8NJeDTZf/0qDanLrD/g=',
  'main.js': 'zMxda8cL14AOJHMY26O7Sy7yGKdZcFuZUgvByr7IPxQ=',
  'map/land.js': 'Ed32vK7LqlzCgl2KaLYw7L7hqyei/p4OFlzqVNsHR3E=',
  'map/map.js': 'n1zqRPBjjAFBProLG2IOtg+THoLKsV/kBeC++aHXCsk=',
  'map/south.js': 'pnKprITD5BbvkjPzWt0BZN6lWzlSPMKjhyD1JwGiP9A=',
  'notices.css': 'L6uz18oDGTSIUZ0ZFJjA4dQf6XNhBmVswIf7+SItqv4=',
  'notices.js': 'BxsnschSLkIjyQ3GNR7xy662huU+cpkK0Cg4OumFZiA=',
  'offline.js': 't6xGxosOFxQuHItaTuluY4+eVFRodJtmrAexhnyRaVU=',
  'places/bukchon-notices.js': 'd8cn8siqDs9T+JCrJCVjRm2y6wtIMkWzhoDI58Db8J0=',
  'places/bukchon.js': '5kJh0xMuA4/TYKc+Cfyd2cvIeRPOYVh+BLCnsP4lEGU=',
  'places/capeevans-notices.js': 'nYUCDXO9jeXHIDstWuEprP7pNmfgrWR3d+2PgVTijvY=',
  'places/capeevans.js': 'fNGfHvZ/KXVm47W3aNN87RFjeNbKZQaISMYJpAA+Ry4=',
  'places/ginzan-notices.js': 'HUEfTm9F9jkOLSrBQRco1jJfnB25HPsfcQ3cAOI60tc=',
  'places/ginzan.js': 'KuwfrDnwjeXf6CLZyc4UVZnXIt2Uov57RK8EccjvMNo=',
  'places/goreme-notices.js': 'Af+COzQ6TFxrsevKK1WOaQJIk7Prmix5UAOt/A83Ldo=',
  'places/goreme.js': 'Ql245cf294lN5ltkLufHxSlzVc1t26ReNbSA0H+BOPU=',
  'places/ilulissat-notices.js': 'MSjFCiF1KuoxQAw1uXIW5m7XnRLtm55dysrL685FDMw=',
  'places/ilulissat.js': 'QZkFJvQFTgZ0EmxRNWY90x+sxRwaK9n1Wb2+SdDlEtA=',
  'places/imlil-notices.js': 'MfjG4eUVkhWCvYormEBlXkzdlIASC/VQFX+M6Vgvp24=',
  'places/imlil.js': 'c7iAydeHTc7VeKzkB+z4Cci65KdZRp3uTY0IM6Ldc5Q=',
  'places/inari-notices.js': 'yiz8A3+MTMJVjJG4pBt7wUR+G/9iGzKa5T8Dg7d6V+w=',
  'places/inari.js': 'rRn2rbhDT2lBg/7e9BPkooTRMvusnyn9M75mFf8pMrw=',
  'places/khovsgol-notices.js': 'rIVvMEB6+R7+7PCFdn0WnPvHbExfDBvqTZyjd/KcK/g=',
  'places/khovsgol.js': 'osJ1qJq4b3mPAunamefugXiR5ttqSyzXACmoMlD4UKE=',
  'places/kiandra-notices.js': 'uItTEDMwZIN2cUFsToXqc6T8gp7kRVkmGLquUAxhVuc=',
  'places/kiandra.js': 'H785dTCO4Qo87ahSVaE0h+xQ5JJWCuEaYzDN1w2fqbg=',
  'places/lonquimay-notices.js': 'pTUlP6eB0hAEhI1UeRHRl9AP3Hrk0Ltdds+LkiIPijw=',
  'places/lonquimay.js': 'NlFyTE+NP11jI7ujb5DTrmkbYfIbY9w1EZjSDyACC6c=',
  'places/namche-notices.js': 'Nuc7UtLQU36whJFoDbP2MjEDdwDjeeh34t663P8JtH8=',
  'places/namche.js': 'HAK1vpn0p0BgvmqRH7YNY98kNzqRTCqyWMq+RCOFfgE=',
  'places/naseby-notices.js': 'D033Y0svFZ0A/JkdzS9IwV2kWKvoX3Z5VIwwKp2yIAs=',
  'places/naseby.js': 'M8gPGspR+0QsSrzdac1OnE1YKo0Aqt2hjOfNyOEB/4w=',
  'places/quebec-notices.js': '1aTs01uRosUI/MvS/bL8GNBikSPFjZ2bbKjM/b/Oz/o=',
  'places/quebec.js': 'KbBvrU3uu9wGXPAPbtN/j8A/Qf67XwDb+vhSWRCuVzI=',
  'places/reine-notices.js': 'SxTXFu3pMsX66N9hw76M+burMKkzCkIAcgCuyNGzTPM=',
  'places/reine.js': 'PsAdDbPLruzgSEZa5KFr8hZ4WPILRv6YymNZJO+iN4g=',
  'places/rothenburg-notices.js': 'ty/Pe3OjeeGaGG1m8Wi1mCfdS6mFHOwq8EuFt6af5Go=',
  'places/rothenburg.js': 'JMsiUBSM9DVq0UQgcn12q8fY1+Atk1JwO6T+bxS1JAI=',
  'places/semonkong-notices.js': 'yYE0F4ebs9CGlfpLz/pty7uCUyT2yP1Y/48ABvMSg2k=',
  'places/semonkong.js': '1Req0T4JoyND6uqJNCkYsG33MpxhoWhGaN9l/DvlW9A=',
  'places/srinagar-notices.js': 'znA8vjBwTRgFfP2BKDu6dHWb/FDE1X9hi1LFrGd9P6o=',
  'places/srinagar.js': 'v955A0Pt01ASwLnN15afk1cQ4LbPchfl3ADUxupyNrg=',
  'places/suzdal-notices.js': 'ADCqZ8bTlWidyDYFkASWIfWF+1n9CEfypcMuEolUwfs=',
  'places/suzdal.js': '3CQUdYcelrFBHQBhCPixLzU98skyQvPBCr41mUKaiZE=',
  'places/ushuaia-notices.js': '8bto7OYMq/MoP8GEJtf6Vc5LoGGyAMKOPYPY+gHIgNs=',
  'places/ushuaia.js': '5RkfR6MhuiEz/9ldB7dtxt6pamemAFnE8HZhueyLSpc=',
  'places/wengen-notices.js': 'HiY1GJFT+11eY2nNg03Q+l9hfHA4vq8eux7z3mLCgAU=',
  'places/wengen.js': 'AQdrKOwZhwc6aAGlIERm0TDwTtT6/scZudxrzAjnNjM=',
  'places/woodstock-notices.js': 'Eq6hLW4TeKEKsJk3N2hsGcsnRL3AgTrYlyiPQJMzOy0=',
  'places/woodstock.js': 'X0J5O52J7af1OMBGfNjvezgBXsvcyEXKigZ89zkga/8=',
  'places/xuexiang-notices.js': 'vX/YMBMlmiPlj1y3kRJB0atnpzQ880KFAuDZ8ptHYDU=',
  'places/xuexiang.js': 'Xr4XLjyCZi9IzBonNB3/dcf/+iizC8vEvasUpa6fq2A=',
  'places/york-notices.js': 'yb9qTepkdaEaAFRAk9zBH+XaVxvSie3VVsfnBrhFTvA=',
  'places/york.js': '8Lv/jY6NNCJQPv6nRpzm81dctznMTkeBj0GOoLagX2U=',
  'places/zakopane-notices.js': 'jmQTYZ6AEXPA/Q4UG9UwqJs/zs4wVCvlekV0SP6qtpk=',
  'places/zakopane.js': 'vtg7JLyktqi4lFucQ7ckiSrB0QrUXKxdZvjhfk5tBy0=',
  'save-picture.js': 'VwTWFctAYHZerQuQiADN1eRWpMJCF/2bNfP79rP1zKg=',
  'speed.js': 'w9eFvXvA6zEpOMXP5GnbnkClQJX+TuP72SAWhKpwN3A=',
  'style.css': 'XmeiaBcjjawgAY4nl+KpvbWsyFokcYzRfnq3P3vPn6s='
};
