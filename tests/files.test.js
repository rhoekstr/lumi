// Rules the files must keep, checked without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { P as MAP } from '../web/map/map.js';

const web = new URL('../web/', import.meta.url);
const files = readdirSync(web, { recursive: true }).filter(f => /\.(js|css|html)$/.test(f));
const read = file => readFileSync(new URL(file, web), 'utf8');

test('the page mentions no outside address except the studio, the SVG namespace and a place\'s own links', () => {
  const allowed = new Set(['awrylabs.com', 'www.w3.org', 'siida.fi', 'samediggi.fi']); // the last two are links in the About panel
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
