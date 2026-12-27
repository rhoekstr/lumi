// Rules the files must keep, checked without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const code = readdirSync(new URL('../web', import.meta.url)).filter(f => /\.(js|html)$/.test(f));

test('the page mentions no outside address except the studio and the SVG namespace', () => {
  const allowed = new Set(['awrylabs.com', 'www.w3.org']);
  for (const file of code)
    for (const [, host] of read('web/' + file).matchAll(/https?:\/\/([^/"'\s)`]+)/g))
      assert.ok(allowed.has(host), `${file} mentions ${host}`);
});

test('the engine never names a place', () => {
  const places = [...read('web/map.js').matchAll(/^ {2}\['(\w+)', '([^']+)'/gm)].flatMap(m => [m[1], m[2]]);
  assert.equal(places.length, 40, 'the map should list 20 places');
  const engine = read('web/engine.js').toLowerCase();
  for (const name of places) assert.ok(!engine.includes(name.toLowerCase()), `engine.js mentions ${name}`);
});
