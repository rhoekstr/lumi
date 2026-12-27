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

const web = new URL('../web/', import.meta.url);
const files = readdirSync(web, { recursive: true }).filter(f => /\.(js|css|html)$/.test(f));
const read = file => readFileSync(new URL(file, web), 'utf8');

test('the page mentions no outside address except the studio, the SVG namespace and a place\'s own links', () => {
  const allowed = new Set(['awrylabs.com', 'www.w3.org', 'siida.fi', 'samediggi.fi', 'commons.wikimedia.org', 'www.woodstockhistorycenter.org', 'ich.unesco.org', 'jungfraualetsch.ch', 'www.ville.quebec.qc.ca', 'tpn.gov.pl']); // the last eight are links in the About panel and on the notice boards
  for (const file of files)
    for (const [, host] of read(file).matchAll(/https?:\/\/([^/"'\s)`]+)/g))
      assert.ok(allowed.has(host), `${file} mentions ${host}`);
});

test('the engine never names a place, and never imports one', () => {
  assert.equal(MAP.length, 20, 'the map should list 20 places');
  const engine = files.filter(f => f.startsWith('engine/'));
  assert.ok(engine.length > 5, 'the engine should be in web/engine/');
  for (const file of engine) {
    const code = read(file).toLowerCase();
    assert.ok(!code.includes('../places/'), `${file} imports a place`);
    for (const name of MAP.flatMap(p => p.slice(0, 2))) assert.ok(!code.includes(name.toLowerCase()), `${file} mentions ${name}`);
  }
});

test('every true slip on a notice board has its source in the notes, and no made-up one is about the Sámi', () => {
  for (const [place, notices] of Object.entries({ inari, xuexiang, york, woodstock, khovsgol, reine, wengen, quebec, zakopane })) {
    const notes = readFileSync(new URL(`../docs/places/${place}.md`, import.meta.url), 'utf8');
    for (const slip of notices) {
      if (slip.true) assert.ok(notes.includes(`| ${slip.title} |`), `${place}: no source noted for "${slip.title}"`);
      else assert.ok(!/s[áa]mi/i.test(slip.title + slip.html), `${place}: "${slip.title}" is made up`);
    }
  }
});
