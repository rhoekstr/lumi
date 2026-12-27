// Opens the real page in a browser. This runs without a graphics card, so it says nothing about speed.
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../scripts/serve.mjs';

describe('the page', { concurrency: 4 }, () => {
  let site, browser;
  before(async () => {
    site = await serve('web');
    browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  });
  after(async () => { await browser?.close(); site?.close(); });

  // Frames only advance when a test asks, so a slow machine gives the same answer as a fast one.
  async function open(saved) {
    const context = await browser.newContext({ viewport: { width: 390, height: 700 } });
    const page = await context.newPage(), faults = [];
    page.on('pageerror', e => faults.push(e.message));
    page.on('response', r => { if (r.status() >= 400) faults.push(`${r.status()} ${r.url()}`); });
    page.on('request', r => { if (!r.url().startsWith(site.url) && !/^(blob|data):/.test(r.url())) faults.push(`asked ${r.url()}`); });
    await page.addInitScript(() => {
      let waiting = [], now = 0;
      window.requestAnimationFrame = f => waiting.push(f);
      window.cancelAnimationFrame = () => { waiting = []; };
      window.step = n => { while (n--) { now += 33; const due = waiting; waiting = []; due.forEach(f => f(now)); } };
    });
    if (saved) await page.addInitScript(text => localStorage.setItem('lumi2:inari', text), saved);
    await page.goto(site.url);
    await page.evaluate(async () => { await document.fonts.ready; step(3); });
    return { page, faults, close: () => context.close() };
  }
  const loose = page => page.evaluate(() => Lumi.balls().filter(b => !b.lan).length);

  test('it starts, uses its own fonts and asks nobody else for anything', async () => {
    const { page, faults, close } = await open();
    assert.equal(await page.locator('#fail').isHidden(), true);
    const fonts = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replaceAll('"', '')));
    assert.ok(fonts.includes('IM Fell English') && fonts.includes('Alegreya Sans'), `loaded: ${fonts}`);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a snowball you roll is still there after a reload', async () => {
    const { page, faults, close } = await open();
    await page.mouse.move(150, 610);
    await page.mouse.down();
    await page.evaluate(() => step(2));
    await page.mouse.move(230, 620);
    await page.evaluate(() => step(4));
    await page.waitForTimeout(300); // longer than a tap, which is timed by the real clock
    await page.mouse.up();
    assert.equal(await loose(page), 1);
    await page.reload();
    await page.evaluate(() => step(2));
    assert.equal(await loose(page), 1);
    assert.deepEqual(faults, []);
    await close();
  });

  const damaged = {
    'cut short': '{"b":[[1,2',
    'missing its candles': '{"b":[]}',
    'with a ball in no real place': '{"b":[[1,900,200,15,1,0,1,99,0]],"c":[[900,200]]}'
  };
  for (const [how, saved] of Object.entries(damaged)) test(`saved data ${how} gives a fresh scene`, async () => {
    const { page, faults, close } = await open(saved);
    assert.deepEqual(await page.evaluate(() => [Lumi.balls().length, Lumi.candles().length]), [19, 1]);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a touch the phone takes away puts the ball down', async () => {
    const { page, faults, close } = await open();
    const thrown = await page.evaluate(() => {
      const touch = (type, clientX, clientY) => document.getElementById('c').dispatchEvent(new PointerEvent(type, { clientX, clientY, pointerType: 'touch', button: 0 }));
      touch('pointerdown', 150, 610); step(1); touch('pointermove', 200, 480); touch('pointermove', 240, 350); touch('pointercancel', 240, 350);
      return Lumi.balls().filter(b => !b.lan).map(b => !!b.thrown);
    });
    assert.deepEqual(thrown, [false]);
    assert.deepEqual(faults, []);
    await close();
  });

  test('the map, the mailbox and the About panel open and close', async () => {
    const { page, faults, close } = await open();
    for (const [button, panel, shut] of [['#map', '#d', '#go'], ['#mailb', '#s', '#sx'], ['#logo', '#about', '#ax']]) {
      await page.evaluate(id => document.querySelector(id).click(), button);
      assert.equal(await page.locator(panel).evaluate(d => d.open), true, `${panel} should open`);
      await page.evaluate(id => document.querySelector(id).click(), shut);
      assert.equal(await page.locator(panel).evaluate(d => d.open), false, `${panel} should close`);
    }
    assert.deepEqual(faults, []);
    await close();
  });
});
