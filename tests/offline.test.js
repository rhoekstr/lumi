// Opens the page from a site that goes away, or changes, and looks at what a browser that has been there before gets.
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openBrowser } from '../scripts/browser.mjs';
import { upToDate } from '../scripts/keep.mjs';
import { serve } from '../scripts/serve.mjs';

// Playwright's own wait takes a promise for a yes
async function until(holds, what) {
  for (let i = 0; i < 600; i++) if (await holds()) return; else await new Promise(on => setTimeout(on, 100));
  assert.fail(`waited a minute until ${what}`);
}

// Whoever turns this off, as docs/PROTOTYPE.md says, may be in a hurry, and must not be stopped by these
const off = !readFileSync('web/sw.js', 'utf8').includes('const FILES');

describe('with no connection', { concurrency: 3, skip: off }, () => {
  let browser;
  before(async () => { browser = await openBrowser(); });
  after(() => browser?.close());

  // A site of its own, which a test can change
  async function visit(t) {
    const folder = mkdtempSync(join(tmpdir(), 'lumi-')), site = (cpSync('web', folder, { recursive: true }), await serve(folder));
    const context = await browser.newContext({ viewport: { width: 390, height: 700 } }), page = await context.newPage(), faults = [];
    context.setDefaultTimeout(90_000);
    page.on('pageerror', e => faults.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
      // a new version that could not be fetched whole
      navigator.serviceWorker.getRegistration().then(it => it?.addEventListener('updatefound', () => {
        const next = it.installing;
        next.addEventListener('statechange', () => { if (next.state === 'redundant') window.gaveUp = true; });
      }));
    });
    const file = name => join(folder, name);
    t.after(async () => { await context.close(); site.close(); rmSync(folder, { recursive: true }); });
    return {
      page, context, faults, site,
      go: async place => {
        await page.goto(`${site.url}?place=${place}&offline`);
        await page.waitForFunction(() => window.Lumi, null, { polling: 20 });
        return page.evaluate(() => [document.getElementById('where').textContent, document.getElementById('fail').hidden]);
      },
      // until this version of a file is the one that is used, and nothing else is on its way
      async kept(name) {
        const hash = readFileSync(file('sw.js'), 'utf8').match(new RegExp(`'${name}': '([^']+)'`))[1];
        await until(() => page.evaluate(async want => {
          const it = await navigator.serviceWorker.getRegistration(), shelf = await caches.open('lumi');
          return it?.active?.state === 'activated' && !it.waiting && !it.installing && (await shelf.keys()).some(r => r.url.endsWith(want));
        }, `/${name}?${hash}`), `${name} is kept`);
      },
      change: (name, from, to) => writeFileSync(file(name), readFileSync(file(name), 'utf8').replace(from, to)),
      list: () => writeFileSync(file('sw.js'), upToDate(pathToFileURL(folder + '/'))),
    };
  }

  test('once opened, it opens again with no connection, in a place you have never been to', async t => {
    const { page, faults, site, go, kept } = await visit(t);
    await go('inari'); await kept('main.js');
    site.close();
    assert.deepEqual(await go('kiandra'), ['Kiandra, Australia', true]);
    assert.ok(await page.evaluate(async () => { await document.fonts.load('20px "IM Fell English"'); document.getElementById('noticeb').click(); return document.querySelector('#pic svg') && document.fonts.check('20px "IM Fell English"'); }));
    assert.deepEqual(faults, []);
  });

  test('a new version is there the next time a page opens after it has arrived, all of it at once', async t => {
    const { faults, go, kept, change, list } = await visit(t);
    await go('inari'); await kept('main.js');
    // two files that need each other, so a mix of old and new would not start
    change('offline.js', /startAfresh/g, 'beginAgain'); change('main.js', /startAfresh/g, 'beginAgain');
    change('places/inari.js', "name: 'Inari, Finnish Lapland'", "name: 'Inari, again'"); list();
    assert.deepEqual(await go('inari'), ['Inari, Finnish Lapland', true]);
    await kept('places/inari.js');
    assert.deepEqual(await go('inari'), ['Inari, again', true]);
    assert.deepEqual(faults, []);
  });

  test('when one place in the kept copy is broken, the others still open with no connection', async t => {
    const { page, site, go, kept, change, list } = await visit(t);
    change('places/reine.js', "from '../kit/afloat.js'", "from '../kit/fox.js'"); list();
    await go('inari'); await kept('main.js');
    site.close();
    await page.goto(`${site.url}?place=reine&offline`);
    await until(() => page.locator('#fail').isVisible(), 'it says that Reine did not load');
    assert.deepEqual(await go('inari'), ['Inari, Finnish Lapland', true]);
  });

  test('a kept version that cannot even start is replaced by the next one, with another page still open', async t => {
    const { context, site, go, kept, change, list } = await visit(t);
    await go('inari'); await kept('main.js');
    change('main.js', 'import { showSpeed }', 'import { showSpee }'); list();
    await go('inari'); await kept('main.js');
    const other = await context.newPage();
    await other.goto(`${site.url}?place=york&offline`);
    change('main.js', 'import { showSpee }', 'import { showSpeed }'); list();
    await go('inari'); await kept('main.js');
    assert.deepEqual(await go('inari'), ['Inari, Finnish Lapland', true]);
  });

  // a name is missing, the same as Safari tells it, a name is something else, and a file never comes
  for (const [file, body, safari = ''] of [['speed.js', 'export const old = 1;'], ['speed.js', 'export const old = 1;', ', as Safari tells it'], ['map/map.js', 'export const P = 1, svg = 1;'], ['main.js?2'], ['places/inari.js']])
    test(`when one file does not fit the others or is lost on the way, the page puts itself right: ${file}${safari}`, async t => {
      const { context, page, go } = await visit(t);
      // some browsers do not say what is kept
      await page.addInitScript(() => { navigator.serviceWorker.getRegistration = () => Promise.reject(Error('refused')); });
      // Safari does not say which file it was. These tests run in Chromium, which does
      if (safari) await page.addInitScript(() => addEventListener('error', e => {
        if (!e.filename) return;
        e.stopImmediatePropagation();
        dispatchEvent(new ErrorEvent('error', { error: e.error }));
      }, true));
      await context.route(url => url.href.endsWith('/' + file), route => body ? route.fulfill({ contentType: 'text/javascript', body }) : route.abort(), { times: 1 });
      assert.deepEqual(await go('inari'), ['Inari, Finnish Lapland', true]);
    });

  test('a fault in something that a browser extension adds is not taken for one of ours', async t => {
    const { page, go } = await visit(t);
    let opened = 0;
    page.on('request', r => { if (r.isNavigationRequest()) opened++; });
    await page.addInitScript(() => addEventListener('DOMContentLoaded', () => { const s = document.createElement('script'); s.textContent = 'not a script'; document.head.append(s); }));
    assert.deepEqual(await go('inari'), ['Inari, Finnish Lapland', true]);
    assert.equal(opened, 1);
  });

  test('a page that can never start tries once more, and then says so', async t => {
    const { page, site, change } = await visit(t);
    change('map/map.js', /^/, 'null.x;');
    let opened = 0;
    page.on('request', r => { if (r.isNavigationRequest()) opened++; }); // the second try can come before the first has finished loading
    await page.goto(`${site.url}?place=inari`);
    await until(() => page.locator('#fail').isVisible(), 'it says that Lumi did not load');
    await page.waitForTimeout(1000);
    assert.equal(opened, 2);
  });

  test('a new version that has only half arrived is left alone until it is whole', async t => {
    const { page, faults, go, kept, change, list } = await visit(t);
    await go('inari'); await kept('main.js');
    change('places/inari.js', "name: 'Inari, Finnish Lapland'", "name: 'Inari, again'"); list();
    change('places/inari.js', "name: 'Inari, again'", "name: 'Inari, early'"); // not the file that the list means
    await go('inari');
    await until(() => page.evaluate(() => window.gaveUp), 'the new version has been given up');
    assert.deepEqual(await go('inari'), ['Inari, Finnish Lapland', true]);
    change('places/inari.js', "name: 'Inari, early'", "name: 'Inari, again'");
    await go('inari'); await kept('places/inari.js');
    assert.deepEqual(await go('inari'), ['Inari, again', true]);
    assert.deepEqual(faults, []);
  });
});
