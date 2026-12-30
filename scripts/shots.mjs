// Takes the same pictures of Lumi every time, for the visual review.
//   node scripts/shots.mjs                      every size and state, into shots/
//   node scripts/shots.mjs --size phone,desk --state start,map
//   node scripts/shots.mjs --place inari       which place to open (default: inari)
//   node scripts/shots.mjs --dir web            which folder to serve (default: web)
// Pictures land in shots/. Compare them with the last approved set, and look at each one at full size.
// Randomness and the clock are fixed, so two runs of the same code match and any difference is a real change.
import { mkdir } from 'node:fs/promises';
import { openBrowser } from './browser.mjs';
import { serve } from './serve.mjs';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const dir = arg('dir', 'web'), out = arg('out', 'shots'), place = arg('place', 'inari');
const SIZES = { phone: [390, 844], 'phone-wide': [844, 390], tablet: [820, 1180], desk: [1440, 900], big: [1920, 1080] };
const snowman = `const L = Lumi, V = L.view(), x = V.x + V.w * .44, a = L.mk(x, 330, 50), b = L.mk(x, 332, 36), c = L.mk(x, 334, 26); b.on = a; c.on = b; c.dress = 1; c.hat = 0;`;
const STATES = {
  // 'no-paint' takes the brush strokes off, which is how to find flat drawing underneath
  'no-paint': snowman + `L.blend = [0, 0]`,
  start: '', snowman,
  'lantern-out': `Lumi.lamps()[0].poke(3)`,
  scooped: `for (const t of Lumi.things()) if (t.block) t.carve(t.x + (t.flip ? -1 : 1) * 200 * t.k, t.y - 165 * t.k, 34 * t.k)`,
  // the nearest tree in view, or the nearest of all, and a mailbox, which bends too but is solid, only when there is no tree in view
  tree: `const v = Lumi.view(), out = t => t.x < v.x || t.x > v.x + v.w; const t = Lumi.things().filter(t => t.bend && t.z < 400).sort((a, b) => out(a) - out(b) || !!a.solid - !!b.solid || b.z - a.z)[0]; t?.shake(t.x, t.y - t.sheet.h * t.k * .5, 1)`,
  walker: `Lumi.fire('walk', 0); __step(110)`,
  map: `document.getElementById('map').click()`, notices: `document.getElementById('noticeb').click()`, about: `document.getElementById('logo').click()`
};
// Whoever crosses only one of the places, caught halfway
const VISITORS = { kiandra: { postie: 420, children: 420, wallaby: 170 }, lonquimay: { rider: 420, snowshoes: 420, fox: 170 }, naseby: { curlers: 620, lamplighter: 700, boxed: 420, cart: 900 }, capeevans: { party: 420, answer: 420, lookers: 420, pony: 420, steam: 200 }, srinagar: { friend: 420, shovel: 88, moon: 240, windows: 60 }, suzdal: { troika: 260, hare: 170, boot: 70, windows: 60 }, namche: { zopkyok: 760, cloud: 240, terrace: 60 }, semonkong: { students: 420, rider: 420, out: 60 }, imlil: { mule: 420, cat: 420, fox: 260 }, bukchon: { gifts: 1000, seller: 420, sled: 420, magpie: 230 }, goreme: { donkey: 420, owl: 240, cat: 420 }, ushuaia: { house: 760, heron: 260 }, ilulissat: { raven: 260, boat: 420, fox: 300, aurora: 210 }, inari: { sleigh: 190, fox: 170 }, xuexiang: { seller: 330, child: 330, deer: 480 }, york: { lamplighter: 330, cab: 420, dog: 330 }, woodstock: { deer: 330, owl: 260 }, khovsgol: { rider: 300, dog: 330 }, reine: { boat: 560, aurora: 210, otter: 260, moon: 240 }, wengen: { torches: 850, train: 390, sledge: 330, cloud: 300 }, quebec: { ride: 130, stroll: 330, owl: 240 }, zakopane: { sleigh: 560, sledge: 330, deer: 420 }, rothenburg: { watchman: 640, sledge: 640, cat: 620 }, ginzan: { umbrella: 560, clearing: 640, tanuki: 480 } };
for (const [who, steps] of Object.entries(VISITORS[place] || {})) STATES[who] = `Lumi.fire('${who}'); __step(${steps})`;
const pick = (all, want) => want ? want.split(',').map(k => { if (!all[k]&&all[k]!=='') throw Error(`No such choice: ${k}. Choose from ${Object.keys(all).join(', ')}`); return k; }) : Object.keys(all);
const site = await serve(dir);
const browser = await openBrowser();
let bad = 0; await mkdir(out, { recursive: true });
for (const size of pick(SIZES, arg('size'))) for (const state of pick(STATES, arg('state'))) {
  const [width, height] = SIZES[size], page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', e => { bad++; console.error(`${size} ${state}: ${e.message}`); });
  await page.addInitScript(() => { let s = 7, now = 0, id = 0, q = new Map(); Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; performance.now = () => now; window.requestAnimationFrame = f => (q.set(++id, f), id); window.cancelAnimationFrame = i => q.delete(i); window.__step = n => { for (let i = 0; i < n; i++) { now += 33; const c = [...q.values()]; q.clear(); c.forEach(f => f(now)); } }; });
  await page.goto(site.url + '?place=' + place); await page.waitForFunction(() => window.Lumi, null, { polling: 20 }); await page.evaluate(() => document.fonts.ready);
  await page.evaluate(code => { __step(3); new Function(code)(); __step(8); document.getAnimations().forEach(a => a.finish()); }, STATES[state]);
  await page.screenshot({ path: `${out}/${size}-${state}.png`, timeout: 120000 }); console.log(`${size}-${state}.png`); await page.close();
}
await browser.close(); site.close(); process.exit(bad ? 1 : 0);
