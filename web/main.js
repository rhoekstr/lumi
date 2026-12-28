// The page around the scene: buttons, panels and hints.
//   ?place=inari  opens one place, and Copy link in the mailbox gives you such a link. Without it, somewhere other than
//                 last time
//   &still        holds the clock and the dice, so every picture comes out the same. Nothing is loaded or saved
//   &speed        shows how fast it runs
import { api, start } from './engine/engine.js';
import { P as MAP, svg as mapPicture } from './map/map.js';
import { board } from './notices.js';
import { savePicture } from './save-picture.js';
import { showSpeed } from './speed.js';

// Each has a file in places/, and only the one you are in is loaded
const BUILT = [
  'inari',
  'xuexiang',
  'york',
  'woodstock',
  'khovsgol',
  'reine',
  'wengen',
  'quebec',
  'zakopane',
  'ilulissat',
  'ushuaia',
  'rothenburg',
  'ginzan',
  'goreme',
  'bukchon',
  'imlil',
  'semonkong',
  'namche',
  'suzdal',
  'srinagar',
  'capeevans',
  'naseby'
];
const $ = id => document.getElementById(id);
const asked = new URLSearchParams(location.search),
  still = asked.has('still');
if (still) {
  let seed = 7;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const LAST = 'lumi2:last';
function anywhere() {
  let last;
  try {
    if (!still) last = localStorage.getItem(LAST);
  } catch {}
  const others = BUILT.filter(id => id !== last);
  return others[Math.floor(Math.random() * others.length)];
}
// People type these by hand, so Québec will do for quebec, and so will Québec City
const plain = (asked.get('place') || '').normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase(),
  id = BUILT.find(id => plain.startsWith(id)) || anywhere();
// This page's address, with everything else in it kept, at another place
function addressOf(place) {
  const there = new URL(location);
  there.searchParams.set('place', place);
  return there;
}
if (!still) {
  try {
    localStorage.setItem(LAST, id);
  } catch {}
  api.tidy(BUILT);
}

/* ---------- Hints, one at a time ---------- */
const HINTS = {
  1: ['Let go on top of another ball to stack them. A quick pull upward lifts it.', 7000],
  3: ['Tap a lantern, a window or a door', 7000],
  6: ['Tap the candle box, then tap the snow near the new candle to build a lantern around it', 8000]
};
let scoops = 0,
  hintTimer;
function say(text, ms) {
  $('hint').textContent = text;
  $('hint').classList.remove('off');
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => $('hint').classList.add('off'), ms);
}
api.onscoop = () => {
  const hint = HINTS[++scoops];
  if (hint && (scoops !== 6 || place.lanternAt)) say(...hint); // not every place builds snow lanterns
};
api.onhand = () => {
  api.onhand = null; // once is enough
  HINTS[1][0] = 'Let go on top of another ball to stack them. While you hold one, Shift and the up arrow lift it.';
  HINTS[3][0] = 'Press the space bar on a lantern, a window or a door';
  HINTS[6][0] =
    'Press the space bar on the candle box, then on the snow near the new candle to build a lantern around it';
  say('Move with the arrow keys. Hold the space bar and move to roll a snowball.', 9000);
};

/* ---------- The map ---------- */
const pictureOf = event => event.target.closest('.pl');
let chosen;
function choose(to) {
  const [, name, where, , , , , lit, passing] = MAP.find(p => p[0] === to);
  chosen = to;
  $('t').textContent = `${name}, ${where}`;
  $('l').textContent = `Lit by: ${lit}`;
  $('v').textContent = `Passing through: ${passing}`;
  $('go').textContent = to === id ? 'Back to the snow' : `Go to ${name}`;
  for (const picture of $('w').querySelectorAll('.pl')) picture.classList.toggle('on', picture.dataset.id === to);
}
// Moves the map under its frame until a place is in the middle, where the screen is too narrow for all of it
function center(picture) {
  const sheet = $('w'),
    here = picture.getBoundingClientRect(),
    seen = sheet.getBoundingClientRect();
  sheet.scrollBy(here.x + here.width / 2 - seen.x - seen.width / 2, here.y + here.height / 2 - seen.y - seen.height / 2);
}
function openMap() {
  const sheet = $('w');
  sheet.innerHTML = mapPicture(id, BUILT, BUILT.filter(api.builtIn)); // again each time, as you may have built something
  choose(id);
  $('d').showModal();
  sheet.parentNode.scrollTop = 0; // the button has the focus, and on a small screen it pulls the panel down
  center(sheet.querySelector('[aria-current]'));
}
$('w').addEventListener('click', e => {
  const picture = pictureOf(e);
  if (picture) choose(picture.dataset.id);
});
$('w').addEventListener('keydown', e => {
  const picture = pictureOf(e);
  if (!picture || (e.key !== 'Enter' && e.key !== ' ')) return;
  e.preventDefault();
  choose(picture.dataset.id);
});
$('w').addEventListener('focusin', e => {
  const picture = pictureOf(e);
  if (picture?.matches(':focus-visible')) center(picture); // not for a finger, or the map would jump away from under it
});
api.onmap = $('map').onclick = openMap;
$('go').onclick = () => {
  $('d').close();
  if (chosen === id) return;
  location.assign(addressOf(chosen));
};

/* ---------- The mailbox ---------- */
api.onmail = $('mailb').onclick = () => {
  $('pic').innerHTML = place.sticker();
  $('pic').firstElementChild.setAttribute('aria-hidden', 'true'); // the words below speak for it
  $('pic').setAttribute('aria-label', place.stickerSays);
  $('sm').textContent = 'A sticker for your suitcase.';
  $('s').showModal();
};
$('keep').onclick = async () => {
  try {
    await savePicture(place.sticker(), `lumi-${id}-sticker.png`);
    $('sm').textContent = 'Saved. Stick it somewhere good.';
  } catch {
    $('sm').textContent = 'The sticker wasn’t saved. Press Save sticker to try again.';
  }
};
// The button is not there on a page from before it was added, which a browser may still hold
$('link')?.addEventListener('click', async () => {
  const here = new URL(`?place=${id}`, location).href;
  try {
    await navigator.clipboard.writeText(here);
    $('sm').textContent = 'Link copied. Send it to someone, and they will arrive right here.';
  } catch {
    $('sm').textContent = `Copy this link: ${here}`;
  }
});

/* ---------- The notice board ---------- */
api.onnotices = $('noticeb').onclick = () => {
  if (!$('slips').firstChild) $('slips').innerHTML = board(place.notices);
  for (const [part, color] of Object.entries(place.board || {})) $('board').style.setProperty('--' + part, color);
  $('board').showModal();
  $('slips').scrollTop = 0;
};

/* ---------- Everything else ---------- */
$('clear').onclick = () => {
  api.fresh();
  say('A clean blanket of snow', 2600);
};
$('logo').onclick = () => $('about').showModal();
for (const [button, panel] of [
  ['sx', 's'],
  ['nx', 'board'],
  ['ax', 'about']
])
  $(button).onclick = () => $(panel).close();
for (const panel of document.querySelectorAll('dialog'))
  panel.addEventListener('click', e => {
    if (e.target === panel) panel.close();
  });

function fail(e, why) {
  console.error(e);
  $('hint').hidden = $('clear').hidden = true;
  $('fail').hidden = false;
  $('fail').textContent = why;
}
// Just after an update a browser can hold old files next to new ones, which then ask each other for things that are not
// there. Fetching them all again and starting over puts that right. Once only, or a real mistake would never stop, and
// not at all in a browser that does not say whether this is the second time
async function startAfresh() {
  if ((performance.getEntriesByType('navigation')[0]?.type ?? 'reload') === 'reload') return;
  const files = performance.getEntriesByType('resource').filter(f => f.name.endsWith('.js'));
  try {
    await Promise.all(files.map(f => fetch(f.name, { cache: 'reload' })));
  } catch {
    return; // no connection
  }
  history.replaceState(null, '', addressOf(id)); // or a visit with no place in its link would start over somewhere else
  location.reload();
  await new Promise(() => {}); // nothing more to do on this page
}
let place;
const needPlace = [$('mailb'), $('noticeb'), $('clear')];
for (const button of needPlace) button.disabled = true; // until it is there
try {
  place = (await import(`./places/${id}.js`)).default;
} catch (e) {
  if (e instanceof SyntaxError) await startAfresh(); // a name that one file wants is not in the other
  $('mailb').hidden = $('noticeb').hidden = true; // both belong to the place. The map still leads elsewhere
  fail(e, 'This place didn’t load. Check your connection, then reload the page.');
}
if (place) {
  for (const button of needPlace) button.disabled = false;
  $('where').textContent = place.name;
  if (place.arrival) {
    const how = $('hint').textContent; // what to know first here, and then how to play, which stays
    say(place.arrival, 6000);
    setTimeout(() => $('hint').textContent === place.arrival && say(how, 1e6), 6400);
  }
  $('c').setAttribute(
    'aria-label',
    `${place.picture} Press the snow and drag to roll a snowball. With a keyboard, move your hand with the arrow keys, hold the space bar to press, and hold Shift as well to lift.`
  );
  $('place').innerHTML =
    `<p>${place.about.text}</p><ul>` +
    place.about.links
      .map(([name, to]) => `<li><a href="${to}" target="_blank" rel="noopener">${name}</a></li>`)
      .join('') +
    '</ul>';
  try {
    start($('c'), place, { still });
    if (asked.has('speed')) showSpeed(api);
  } catch (e) {
    if (e instanceof TypeError) {
      await startAfresh(); // the names are all there, but one does not do what the other expects
      fail(e, 'This place didn’t load. Reload the page in a few minutes.');
    } else fail(e, 'Lumi is a game about playing in the snow by lantern light. It needs a browser with WebGL 2 graphics. Try a recent version of Safari, Chrome, Edge or Firefox.');
  }
}
window.Lumi = api; // for the picture tools, the tests and anyone curious, once the place is there
