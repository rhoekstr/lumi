// Rules the files must keep, checked without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { P as MAP } from '../web/map/map.js';
import inari from '../web/places/inari-notices.js';
import xuexiang from '../web/places/xuexiang-notices.js';
import york from '../web/places/york-notices.js';
import woodstock from '../web/places/woodstock-notices.js';
import khovsgol from '../web/places/khovsgol-notices.js';
import reine from '../web/places/reine-notices.js';
import wengen from '../web/places/wengen-notices.js';
import quebec from '../web/places/quebec-notices.js';
import zakopane from '../web/places/zakopane-notices.js';
import ilulissat from '../web/places/ilulissat-notices.js';
import ushuaia from '../web/places/ushuaia-notices.js';
import rothenburg from '../web/places/rothenburg-notices.js';
import ginzan from '../web/places/ginzan-notices.js';
import bukchon from '../web/places/bukchon-notices.js';
import imlil from '../web/places/imlil-notices.js';
import semonkong from '../web/places/semonkong-notices.js';
import namche from '../web/places/namche-notices.js';
import suzdal from '../web/places/suzdal-notices.js';
import srinagar from '../web/places/srinagar-notices.js';
import capeevans from '../web/places/capeevans-notices.js';
import naseby from '../web/places/naseby-notices.js';
import goreme from '../web/places/goreme-notices.js';

const web = new URL('../web/', import.meta.url);
const files = readdirSync(web, { recursive: true }).filter(f => /\.(js|css|html)$/.test(f));
const read = file => readFileSync(new URL(file, web), 'utf8');

test('the page mentions no outside address except the studio, the names of two formats and a place\'s own links', () => {
  const allowed = new Set(['awrylabs.com', 'lumi.awrylabs.com', 'www.w3.org', 'schema.org', 'siida.fi', 'samediggi.fi', 'commons.wikimedia.org', 'nzaht.org', 'www.woodstockhistorycenter.org', 'ich.unesco.org', 'jungfraualetsch.ch', 'www.ville.quebec.qc.ca', 'tpn.gov.pl', 'whc.unesco.org', 'www.heritage.org.nz']); // the last eleven are links in the About panel and on the notice boards
  for (const file of files)
    for (const [, host] of read(file).matchAll(/https?:\/\/([^/"'\s)`]+)/g))
      assert.ok(allowed.has(host), `${file} mentions ${host}`);
});

test('the icon and the sharing picture are there, in the sizes the page gives', () => {
  const page = read('index.html');
  const png = readFileSync(new URL('icon.png', web)), jpg = readFileSync(new URL('share.jpg', web));
  assert.ok(page.includes('href="icon.svg"') && page.includes('href="icon.png"') && page.includes('https://lumi.awrylabs.com/share.jpg'));
  assert.ok(page.includes('og:image:width" content="1200"') && page.includes('og:image:height" content="630"'));
  assert.ok(read('icon.svg').startsWith('<svg'));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [180, 180]);
  const size = jpg.indexOf(Buffer.from([0xff, 0xc0])); // where a JPEG keeps its height and width
  assert.deepEqual([jpg.readUInt16BE(size + 7), jpg.readUInt16BE(size + 5)], [1200, 630]);
  assert.ok(jpg.length < 300_000, 'some apps show no picture over 300 KB');
});

test('search engines are let in, and find every place at one address', () => {
  const page = read('index.html');
  assert.ok(!page.includes('noindex') && page.includes('<link rel="canonical" href="https://lumi.awrylabs.com/">'));
});

test('the engine never names a place, and never imports one', () => {
  assert.equal(MAP.length, 22, 'map.js should list all 22 places, built or not');
  const engine = files.filter(f => f.startsWith('engine/'));
  assert.ok(engine.length > 5, 'the engine should be in web/engine/');
  for (const file of engine) {
    const code = read(file).toLowerCase();
    assert.ok(!code.includes('../places/'), `${file} imports a place`);
    for (const name of MAP.flatMap(p => p.slice(0, 2))) assert.ok(!code.includes(name.toLowerCase()), `${file} mentions ${name}`);
  }
});

test('every true slip on a notice board has its source in the notes, and no made-up one is about the Sámi', () => {
  for (const [place, notices] of Object.entries({ inari, xuexiang, york, woodstock, khovsgol, reine, wengen, quebec, zakopane, ilulissat, ushuaia, rothenburg, ginzan, goreme, bukchon, imlil, semonkong, namche, suzdal, srinagar, capeevans, naseby })) {
    const notes = readFileSync(new URL(`../docs/places/${place}.md`, import.meta.url), 'utf8');
    for (const slip of notices) {
      if (slip.true) assert.ok(notes.includes(`| ${slip.title} |`), `${place}: no source noted for "${slip.title}"`);
      else assert.ok(!/s[áa]mi/i.test(slip.title + slip.html), `${place}: "${slip.title}" is made up`);
    }
  }
});
