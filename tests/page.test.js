// Opens the real page in a browser and plays it. It says nothing about speed.
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openBrowser } from '../scripts/browser.mjs';
import { serve } from '../scripts/serve.mjs';

describe('the page', { concurrency: 4 }, () => {
  let site, browser;
  before(async () => {
    site = await serve('web');
    browser = await openBrowser();
  });
  after(async () => { await browser?.close(); site?.close(); });

  // Whether two pictures taken eight frames apart match
  const holdsStill = page => page.evaluate(() => {
    const look = () => { step(1); const gl = Lumi.gl(), { width: w, height: h } = gl.canvas, p = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
    step(1); const before = look(); step(8); const after = look();
    return before.every((v, i) => Math.abs(v - after[i]) < 3);
  });

  // Frames only advance when a test asks, so a slow machine gives the same answer as a fast one.
  async function open(saved, before, link = '') {
    const context = await browser.newContext({ viewport: { width: 390, height: 700 } });
    context.setDefaultTimeout(90_000); // GitHub's machine has no graphics card, and draws slowly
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
    if (before) await page.addInitScript(before);
    await page.goto(site.url + link);
    await page.evaluate(async () => { await document.fonts.ready; step(3); });
    return { page, faults, close: () => context.close() };
  }
  const loose = page => page.evaluate(() => Lumi.balls().filter(b => !b.lan).length);

  test('it starts, uses its own fonts and asks nobody else for anything', async () => {
    const { page, faults, close } = await open();
    assert.equal(await page.locator('#fail').isHidden(), true);
    assert.equal(await page.locator('#speed').count(), 0);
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
    'with a candle in no real place': '{"b":[],"c":[["a",200]]}',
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

  test('without WebGL 2 it says so and leaves saved snowmen alone', async () => {
    const saved = '{"b":[[1,900,200,40,1,0,0,0,0]],"c":[]}';
    const { page, faults, close } = await open(saved, () => { const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return kind === 'webgl2' ? null : real.call(this, kind, ...rest); }; });
    assert.equal(await page.locator('#fail').isVisible(), true);
    assert.equal(await page.locator('#clear').isVisible(), false);
    assert.equal(await page.evaluate(() => localStorage.getItem('lumi2:inari')), saved);
    assert.deepEqual(faults, []);
    await close();
  });

  test('with reduced motion, only the snow falls until something is touched', async () => {
    const { page, faults, close } = await open(null, () => {
      const real = window.matchMedia; window.matchMedia = q => q.includes('reduced-motion') ? { matches: true } : real.call(window, q);
    });
    await page.evaluate(() => {
      const gl = Lumi.gl(), draw = gl.drawArrays; // leave the snow out of the picture
      gl.drawArrays = function (kind, ...rest) { if (kind !== gl.POINTS) draw.call(gl, kind, ...rest); };
    });
    assert.equal(await holdsStill(page), true);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a still link holds the whole picture, and leaves saved snowmen alone', async () => {
    const saved = '{"b":[[1,900,200,40,1,0,0,0,0]],"c":[]}';
    const { page, faults, close } = await open(saved, null, '?place=inari&still');
    assert.equal(await holdsStill(page), true);
    assert.equal(await page.evaluate(() => Lumi.balls().some(b => !b.lan)), false);
    await page.locator('#clear').click();
    assert.equal(await page.evaluate(() => localStorage.getItem('lumi2:inari')), saved);
    assert.deepEqual(faults, []);
    await close();
  });

  test('after a turn, the snow gathers where things stand now', async () => {
    const { page, faults, close } = await open();
    await page.setViewportSize({ width: 900, height: 400 });
    const { off, wide } = await page.evaluate(async () => {
      dispatchEvent(new Event('resize')); // the browser's own can arrive after this step
      step(12); // the ground follows a moment after the last change
      const { h, NX, NZ, CX, CZ } = await import('./engine/snowfield.js'), { Z0 } = await import('./engine/stage.js');
      let most = 0;
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) most = Math.max(most, Math.abs(h[j * NX + i] - Lumi.scene().ground((i + 0.5) * CX, (j + 0.5) * CZ + Z0)));
      return { off: most, wide: Lumi.view().w };
    });
    assert.ok(wide > 1000, 'the view should have widened');
    assert.ok(off < 0.1, `the ground is up to ${off} out of place`);
    assert.deepEqual(faults, []);
    await close();
  });

  test('the speed readout shows when asked for', async () => {
    const { page, faults, close } = await open(null, null, '?speed');
    await page.evaluate(() => {
      const gl = Lumi.gl(); // it only has to count these frames, not draw them
      gl.drawArrays = gl.drawElements = gl.drawArraysInstanced = () => {};
      step(62);
    });
    assert.match(await page.locator('#speed').textContent(), /^\d+ frames a second/);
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
