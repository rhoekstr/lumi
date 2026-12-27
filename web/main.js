// The page around the scene: buttons, panels and hints.
//   ?place=inari  opens one place
//   &still        holds the clock and the dice, so every picture comes out the same. Nothing is loaded or saved
//   &speed        shows how fast it runs
import { api, start } from './engine/engine.js';
import { P as MAP, svg as mapPicture } from './map/map.js';
import { board } from './notices.js';
import { savePicture } from './save-picture.js';
import { showSpeed } from './speed.js';
import inari from './places/inari.js';

const PLACES = [inari];
const $ = id => document.getElementById(id);
const asked = new URLSearchParams(location.search),
  still = asked.has('still');
const place = PLACES.find(p => p.id === asked.get('place')) || PLACES[Math.floor(Math.random() * PLACES.length)];

/* ---------- Hints, one at a time ---------- */
const HINTS = {
  1: ['Let go on top of another ball to stack them. A quick pull upward lifts it.', 7000],
  3: ['Tap a tree, a lantern or a door', 7000],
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
  if (hint) say(...hint);
};

/* ---------- The map ---------- */
const pictureOf = event => event.target.closest('.pl');
function choose(id) {
  const [, name, where, , , , , lit, passing] = MAP.find(p => p[0] === id);
  const built = PLACES.some(p => p.id === id);
  $('t').textContent = `${name}, ${where}`;
  $('l').textContent = `Lit by: ${lit}`;
  $('v').textContent = `Passing through: ${passing}${built ? '' : '. Not built yet.'}`;
  for (const picture of $('w').querySelectorAll('.pl')) picture.classList.toggle('on', picture.dataset.id === id);
}
function openMap() {
  const sheet = $('w');
  if (!sheet.firstChild) sheet.innerHTML = mapPicture(place.id);
  choose(place.id);
  $('d').showModal();
  sheet.parentNode.scrollTop = 0; // the button has the focus, and on a small screen it pulls the panel down
  const here = MAP.find(p => p[0] === place.id)[5] / 1200;
  sheet.scrollLeft = sheet.scrollWidth * here - sheet.clientWidth / 2;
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
api.onmap = $('map').onclick = openMap;

/* ---------- The mailbox ---------- */
api.onmail = $('mailb').onclick = () => {
  $('pic').innerHTML = place.sticker();
  $('sm').textContent = 'A sticker for your suitcase.';
  $('s').showModal();
};
$('keep').onclick = async () => {
  try {
    await savePicture(place.sticker(), `lumi-${place.id}-sticker.png`);
    $('sm').textContent = 'Saved. Stick it somewhere good.';
  } catch {
    $('sm').textContent = 'The sticker wasn’t saved. Press Save sticker to try again.';
  }
};

/* ---------- The notice board ---------- */
api.onnotices = $('noticeb').onclick = () => {
  if (!$('slips').firstChild) $('slips').innerHTML = board(place.notices);
  $('board').showModal();
  $('slips').scrollTop = 0;
};

/* ---------- Everything else ---------- */
$('where').textContent = place.name;
$('place').innerHTML =
  `<p>${place.about.text}</p><ul>` +
  place.about.links
    .map(([name, to]) => `<li><a href="${to}" target="_blank" rel="noopener">${name}</a></li>`)
    .join('') +
  '</ul>';
$('clear').onclick = () => {
  api.fresh();
  say('A clean blanket of snow', 2600);
};
$('logo').onclick = () => $('about').showModal();
for (const [button, panel] of [
  ['go', 'd'],
  ['sx', 's'],
  ['nx', 'board'],
  ['ax', 'about']
])
  $(button).onclick = () => $(panel).close();
for (const panel of document.querySelectorAll('dialog'))
  panel.addEventListener('click', e => {
    if (e.target === panel) panel.close();
  });

window.Lumi = api; // for the picture tool, the tests and anyone curious
if (still) {
  let seed = 7;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
try {
  start($('c'), place, { still });
  if (asked.has('speed')) showSpeed(api);
} catch (e) {
  console.error(e);
  $('hint').hidden = $('clear').hidden = true;
  $('fail').hidden = false;
  $('fail').textContent =
    'Lumi needs a browser with WebGL 2 graphics. Try a recent version of Safari, Chrome, Edge or Firefox.';
}
