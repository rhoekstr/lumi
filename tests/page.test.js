// Opens the real page in a browser and plays it. It says nothing about speed.
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { openBrowser } from '../scripts/browser.mjs';
import { serve } from '../scripts/serve.mjs';
import { P as MAP } from '../web/map/map.js';

const PLACES = MAP.map(p => p[0]);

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
  // Drawing is slow without a graphics card, so it is left out unless a test looks at the picture.
  async function open(saved, before, link = '?place=inari', drawn = false, screen = { width: 390, height: 700 }) {
    const context = await browser.newContext({ viewport: screen, hasTouch: true });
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
    // A test that looks at the picture can turn drawing off while it waits. One page's drawing holds up every other page
    await page.addInitScript(drawn => {
      window.drawing = drawn;
      const gl = WebGL2RenderingContext.prototype;
      for (const f of ['drawArrays', 'drawElements', 'drawArraysInstanced']) { const real = gl[f]; gl[f] = function (...a) { if (drawing) real.apply(this, a); }; }
    }, drawn);
    if (saved) await page.addInitScript(text => localStorage.setItem('lumi2:inari', text), saved);
    if (before) await page.addInitScript(before);
    await page.goto(site.url + link);
    await ready(page);
    await page.evaluate(async () => {
      // Nobody comes by unless a test asks, since a dog that trots through takes the touch.
      // A hidden event can still be fired by name
      const { events } = Lumi.scene();
      for (const name in events) Object.defineProperty(events, name, { enumerable: false });
      await document.fonts.ready;
      step(3);
    });
    return { page, faults, close: () => context.close() };
  }
  // The place loads after the page does
  const ready = page => page.waitForFunction(() => window.Lumi, null, { polling: 20 });
  const loose = page => page.evaluate(() => Lumi.balls().filter(b => !b.lan).length);

  test('it starts, uses its own fonts and asks nobody else for anything', async () => {
    const { page, faults, close } = await open(null, null, '?place=inari', true);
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
    await page.waitForTimeout(300); // long enough that the ball is put down, not thrown
    await page.mouse.up();
    assert.equal(await loose(page), 1);
    await page.reload();
    await ready(page);
    await page.evaluate(() => step(2));
    assert.equal(await loose(page), 1);
    assert.deepEqual(faults, []);
    await close();
  });

  const damaged = {
    'cut short': '{"b":[[1,2',
    'missing its candles': `{"t":${Date.now()},"q":0,"b":[]}`,
    'with a candle in no real place': `{"t":${Date.now()},"q":0,"b":[],"c":[["a",200,0,0]]}`,
    'with a hat nobody has': `{"t":${Date.now()},"q":0,"b":[[1,900,200,15,1,0,0,0,99,0]],"c":[[900,200,0,0]]}`,
    'from before snow covered things': '{"b":[[1,900,200,15,1,0,0,0,0]],"c":[[900,200]]}',
    'from longer ago than snow takes': `{"t":${Date.now() - 11 * 60_000},"q":0,"b":[[1,900,200,15,1,0,0,0,0,0]],"c":[[900,200,0,0]]}`
  };
  for (const [how, saved] of Object.entries(damaged)) test(`saved data ${how} gives a fresh scene`, async () => {
    const { page, faults, close } = await open(saved);
    assert.deepEqual(await page.evaluate(() => [Lumi.balls().length, Lumi.candles().length]), [17, 1]);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a snow lantern saved with more balls than fit now keeps those that do', async () => {
    const lantern = JSON.stringify({ t: Date.now(), q: 0, b: [...Array(19).keys()].map(i => [i + 1, 900, 200, 15, 1, 0, 1, i, 0, 0]), c: [[901, 200, 0, 0]] });
    const { page, faults, close } = await open(lantern);
    assert.deepEqual(await page.evaluate(() => [Lumi.balls().length, Lumi.candles().length]), [17, 1]);
    assert.deepEqual(faults, []);
    await close();
  });

  test('the arrow keys and the space bar play too', async () => {
    const { page, faults, close } = await open(null, () => {
      // How fast the hand goes decides whether a ball lifts, so the clock keeps to the frames
      let now = 0;
      const { step } = window;
      performance.now = () => now;
      window.step = n => { while (n--) { now += 33; step(1); } };
    }, '?place=inari', false, { width: 1000, height: 700 });
    const step = n => page.evaluate(n => step(n), n), held = async (keys, n) => {
      for (const key of keys) await page.keyboard.down(key);
      await step(n);
      for (const key of keys) await page.keyboard.up(key);
    };
    const see = () => page.evaluate(() => {
      const ring = document.getElementById('hand'), { x, y } = ring.getBoundingClientRect(), [ball] = Lumi.balls().slice(-1);
      return { on: ring.classList.contains('on'), x, y, balls: Lumi.balls().length, r: ball && ball.r, up: ball && ball.y };
    });
    assert.equal((await see()).on, false, 'no hand until the keyboard is used');
    await page.keyboard.press('Tab');
    const first = await see();
    assert.ok(first.on, 'the first Tab goes to the scene, and shows the hand');
    await held(['ArrowDown', 'ArrowLeft'], 12);
    const moved = await see();
    assert.ok(moved.x < first.x - 40 && moved.y > first.y + 20, 'the arrow keys move it');
    await page.keyboard.down(' ');
    await held(['ArrowRight'], 40);
    const rolling = await see();
    await page.keyboard.up(' ');
    assert.equal(rolling.balls, first.balls + 1, 'the space bar picks up snow');
    assert.ok(rolling.r > 16, `which grows as it rolls: ${rolling.r}`);
    await page.keyboard.down(' ');
    await step(12);
    await held(['ArrowUp'], 6);
    const pushed = await see();
    await held(['Shift', 'ArrowUp'], 6);
    const lifted = await see();
    await page.keyboard.press('Escape');
    const holds = () => page.evaluate(async () => !!(await import('./engine/world.js')).world.held);
    assert.equal(await holds(), false, 'Escape puts it down');
    await page.keyboard.up(' ');
    assert.ok(lifted.balls === rolling.balls && pushed.up < rolling.up + 40 && lifted.up > pushed.up + 40, `it comes off the ground only with Shift: ${rolling.up}, ${pushed.up}, ${lifted.up}`);
    // letting go while the hand moves drops a ball, and only throws it with Shift
    for (const shift of [false, true]) {
      await page.mouse.click(500, 560, { button: 'right' }); // the hand starts from where the mouse was last pressed
      await page.keyboard.down(' ');
      await step(12);
      await page.keyboard.down('ArrowLeft');
      if (shift) await page.keyboard.down('Shift');
      await step(shift ? 4 : 20);
      await page.keyboard.up(' ');
      assert.equal(await page.evaluate(() => !!Lumi.balls().at(-1).thrown), shift, `thrown: ${shift}`);
      for (const key of ['ArrowLeft', 'Shift']) await page.keyboard.up(key);
    }
    // the mouse takes over at any time
    await page.keyboard.press('ArrowRight');
    await page.keyboard.down(' ');
    await step(12);
    await page.mouse.click(500, 500, { button: 'right' });
    assert.deepEqual([(await see()).on, await holds()], [false, false], 'a mouse press puts the hand and its ball down');
    await page.keyboard.up(' ');
    await page.mouse.click(500, 560, { button: 'right' });
    await step(40);
    assert.ok(await page.evaluate(async () => (await import('./engine/world.js')).world.warm), 'what a mouse rests on stays lit after a press');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.down(' ');
    await page.keyboard.press('Tab'); // the hand goes away, and leaves nothing hanging
    await page.keyboard.up(' ');
    assert.deepEqual(await page.evaluate(async () => { const { world } = await import('./engine/world.js'); step(20); return [document.getElementById('hand').className, world.held, world.warm, document.activeElement.id]; }), ['', null, null, 'map']);
    // the notice board opens at a press, and closing it comes back to the scene
    const target = await page.evaluate(() => {
      const v = Lumi.view(), c = document.getElementById('c'), box = Lumi.things().find(t => t.sheet === Lumi.scene().parts.board);
      return [(box.x - v.x) / v.w * c.clientWidth, (box.y - box.sheet.h * box.k * 0.65 - v.y) / v.h * c.clientHeight];
    });
    await page.mouse.click(...target, { button: 'right' });
    await page.keyboard.press(' ');
    assert.ok(await page.evaluate(() => document.getElementById('board').open), 'a press on the notice board opens it');
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'c', 'and closing it comes back to the scene');
    assert.ok((await see()).on, 'and to the hand');
    await page.mouse.click(...target);
    assert.ok(await page.evaluate(() => document.getElementById('board').open), 'a click opens it too');
    await page.keyboard.press('Escape');
    assert.equal((await see()).on, false, 'and Escape brings no hand to someone with a mouse');
    for (const key of ['Meta', 'Shift', 'a', 'Meta+Tab']) await page.keyboard.press(key);
    await page.evaluate(() => { const c = document.getElementById('c'); c.blur(); c.focus(); });
    assert.equal((await see()).on, false, 'nor does a key that is not for playing, such as one that switches windows');
    await close();
    assert.deepEqual(faults, []);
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
    const saved = `{"t":${Date.now()},"q":0,"b":[[1,900,200,40,1,0,0,0,0,0]],"c":[]}`;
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
    }, '?place=inari', true);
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
    const { page, faults, close } = await open(saved, null, '?place=inari&still', true);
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

  test('lanterns and snowmen brought back after a turn stand side by side', async () => {
    const { page, faults, close } = await open();
    const close2 = await page.evaluate(async () => {
      const { gather } = await import('./engine/balls.js'), { world } = await import('./engine/world.js'), { x, w } = Lumi.view(), out = [];
      for (let round = 0; round < 60; round++) {
        const at = () => ({ x: x - 400 + Math.random() * (w + 800), z: 120 + Math.random() * 250 });
        world.candles = [1, 2, 3].map(() => ({ ...at(), y: 0, glow: 1 })); world.balls = [];
        const before = world.candles.map(c => c.x); gather();
        if (world.candles.some(c => c.x < x || c.x > x + w)) out.push(0); // left out of sight
        const moved = world.candles.map((c, i) => c.x !== before[i]); // two that were in view already may stand as close as they like
        world.candles.forEach((a, i) => world.candles.forEach((b, j) => { if (j < i && (moved[i] || moved[j])) out.push(Math.hypot(a.x - b.x, a.z - b.z)); }));
      }
      return Math.min(...out);
    });
    assert.ok(close2 > 100, `two lanterns ended ${close2} apart`);
    assert.deepEqual(faults, []);
    await close();
  });

  // Touches that arrive as a finger's would, at places in the scene
  const fingers = () => {
    let clock = 0;
    performance.now = () => clock;
    window.wait = n => { while (n--) { clock += 33; step(1); } };
    const canvas = document.getElementById('c');
    const send = (type, x, y, id = 1) => {
      const v = Lumi.view();
      canvas.dispatchEvent(new PointerEvent(type, { clientX: (x - v.x) / v.w * innerWidth, clientY: (y - v.y) / v.h * innerHeight, pointerType: 'touch', pointerId: id, button: 0 }));
    };
    window.press = (x, y, id) => send('pointerdown', x, y, id);
    window.slide = (x, y, id) => send('pointermove', x, y, id);
    window.lift = (x, y, id) => send('pointerup', x, y, id);
    window.tap = (x, y) => { press(x, y); wait(2); lift(x, y); wait(2); };
    window.loose = () => Lumi.balls().filter(b => !b.lan);
    // where a point on a thing's sheet is in the scene
    window.onSheet = (t, x, y) => [t.x + (t.flip ? -1 : 1) * (x - t.px * t.sheet.w) * t.k, t.y + (y - t.py * t.sheet.h) * t.k];
    window.middle = (t, [x, y, w, h]) => onSheet(t, x + w / 2, y + h / 2);
  };

  test('a tap does a trick, and does not also make a snowball', async () => {
    const { page, faults, close } = await open();
    await page.evaluate(fingers);
    const did = await page.evaluate(() => {
      const things = Lumi.things(), cabin = things.find(t => t.spots), tree = things.find(t => t.bend && t.z > 0 && t.z < 400), box = things.find(t => t.tray);
      const [door, front, , side] = cabin.spots, out = {};
      tap(...middle(cabin, front.box)); out.front = cabin.dark > 0; cabin.dark = 0;
      tap(...middle(cabin, side.box)); out.side = cabin.dark > 0; cabin.dark = 0;
      const { w, h } = cabin.sheet, grid = [...Array(400).keys()].map(i => onSheet(cabin, w * ((i % 20) + .5) / 20, h * ((i / 20 | 0) + .5) / 20));
      // bare wall: no snow, no roof, and no door or window there
      const wall = grid.find(([x, y]) => cabin.solidAt(x, y) && !cabin.snowAt(x, y) && y > cabin.y - cabin.hh * cabin.k && cabin.trickAt(x, y)?.mild);
      tap(...wall); for (let i = 0; i < 90 && !cabin.open; i++) wait(1); out.bareWall = cabin.open > 0 && !(cabin.dark > 0); // a knock, and someone comes out
      tap(...onSheet(tree, tree.sheet.w * .5, tree.sheet.h * .3)); out.tree = !!tree.br;
      tap(...onSheet(box, box.sheet.w * .45, box.sheet.h * .55)); out.candles = Lumi.candles().length;
      out.balls = loose().length;
      tap(...middle(cabin, door.box)); wait(20); out.door = cabin.open > 0;
      return out;
    });
    assert.deepEqual(did, { front: true, side: true, bareWall: true, tree: true, candles: 2, balls: 0, door: true });
    assert.deepEqual(faults, []);
    await close();
  });

  // Whatever stands in a scene answers a tap, so nothing looks like it should do something and then does not
  for (const place of PLACES) test(`nothing you can touch in ${place} is dead`, async () => {
    const { page, faults, close } = await open(null, null, `?place=${place}`, false, { width: 1440, height: 900 });
    const dead = await page.evaluate(async () => {
      const cv = Lumi.gl().canvas, v = Lumi.view(), found = new Set();
      const things = Lumi.things().filter(t => t.solidAt && !(t.hollow && t.hollow(t.x, t.y - 5))).sort((a, b) => b.z - a.z); // grass is hollow all over, and never in the way
      for (let y = 5; y < 900; y += 10) for (let x = 5; x < 1440; x += 10) {
        const X = v.x + x / 1440 * v.w, Y = v.y + y / 900 * v.h, t = things.find(t => t.solidAt(X, Y) || t.snowAt(X, Y));
        cv.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, pointerType: 'mouse' }));
        const lamp = Lumi.lamps().some(l => l.hit(X, Y)), hand = cv.style.cursor;
        // past the far end of the snow there is only scenery, which may let a tap through to the sky or the water
        if (t && t.z > -600 && !lamp && hand !== 'pointer' && !t.snowAt(X, Y)) found.add(`${x},${y}: ${t.z}`);
      }
      // the engine keeps the spot under the mouse in `hot`, so a place that keeps something of its own there breaks the picture
      step(3); for (const t of Lumi.things()) if (typeof t.hot === 'number') found.add(`hot is taken: ${t.z}`);
      return [...found];
    });
    assert.deepEqual(dead, []);
    assert.deepEqual(faults, []);
    await close();
  });

  test('shaken snow flies even from a thing whose foot is drawn below the snow', async () => {
    const { page, faults, close } = await open(null, null, '?place=quebec', false, { width: 1440, height: 900 });
    const flakes = await page.evaluate(async () => {
      const { world } = await import('./engine/world.js'), fence = Lumi.things().find(t => t.sheet === Lumi.scene().parts.fence[0]);
      world.bits = []; fence.shake(fence.x, fence.y - 20); step(3);
      return world.bits.length;
    });
    assert.ok(flakes > 9, `${flakes} left after a tenth of a second`);
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Québec City a tap on the slide sends a toboggan down, and its lights go out and on again', async () => {
    const { page, faults, close } = await open(null, null, '?place=quebec', false, { width: 1440, height: 900 });
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), { parts } = Lumi.scene(), out = {};
      const [ramp, ...hoops] = [parts.ramp, ...parts.hoops].map(s => Lumi.things().find(t => t.sheet === s));
      ramp.trickAt(ramp.x, ramp.y - 100).trick();
      out.ride = visitors.acts.some(a => a.n === 'ride');
      const dark = new Set(); for (let i = 0; i < 90; i++) { step(1); hoops.forEach((h, j) => h.lit < 0.3 && dark.add(j)); }
      out.dark = dark.size; step(120); out.lit = hoops.every(h => h.lit > 0.95);
      // the riders are still in view, so no other toboggan can start, but the lights answer
      ramp.trickAt(ramp.x, ramp.y - 100).trick(); step(25); out.again = [visitors.acts.some(a => a.n === 'ride'), hoops.every(h => h.lit < 0.3)];
      out.fences = parts.fence.every(s => Lumi.things().find(t => t.sheet === s).touch === ramp.touch); // they are the sides of the slide
      return out;
    });
    assert.deepEqual(did, { ride: true, dark: 3, lit: true, again: [true, true], fences: true });
    assert.deepEqual(faults, []);
    await close();
  });

  test('what you made stays while you play, and snow covers it once nobody has touched it for ten minutes', async () => {
    const { page, faults, close } = await open();
    const did = await page.evaluate(async () => {
      const { bury, touched } = await import('./engine/bury.js'), { builtIn } = await import('./engine/keep.js');
      const v = Lumi.view(), x = v.x + v.w / 2, mine = () => Lumi.balls().filter(b => !b.lan).length, out = {};
      const minutes = n => { for (let i = 0; i < n * 60; i++) bury(1); step(3); dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); };
      const a = Lumi.mk(x, 330, 50), b = Lumi.mk(x, 332, 36); b.on = a; b.dress = 1; Lumi.mk(x - 90, 250, 30);
      Lumi.candles().push({ x: x + 90, z: 330, y: 0 });
      Lumi.balls().find(b => b.lan).dead = 1; // one is missing from the lantern that belongs here
      for (let i = 0; i < 12; i++) { minutes(1.5); touched(); } // somebody plays now and then, for 18 minutes
      out.played = [mine(), a.low || 0, Lumi.candles().length];
      minutes(5); out.sinking = a.low > 20 && mine() === 3;
      minutes(5); out.gone = [mine(), Lumi.candles().length, Lumi.balls().length, builtIn('inari')];
      return out;
    });
    assert.deepEqual(did, { played: [3, 0, 2], sinking: true, gone: [0, 1, 17, false] });
    assert.deepEqual(faults, []);
    await close();
  });

  test('it snows while the page is closed', async () => {
    const saved = ago => JSON.stringify({ t: Date.now() - ago * 60_000, q: 0, b: [[1, 900, 300, 40, 1, 0, 0, 0, 0, 0], [2, 900, 302, 30, 1, 1, 0, 0, 0, 0]], c: [] });
    for (const [ago, balls, low] of [[1, 2, false], [6, 2, true], [11, 0, false]]) {
      const { page, faults, close } = await open(saved(ago));
      const seen = await page.evaluate(() => { const mine = Lumi.balls().filter(b => !b.lan); return [mine.length, mine.some(b => b.low > 0)]; });
      assert.deepEqual(seen, [balls, low], `${ago} minutes`);
      assert.deepEqual(faults, []);
      await close();
    }
  });

  test('a reload does not bury a snowman any deeper', async () => {
    const { page, faults, close } = await open();
    await page.evaluate(async () => {
      const { bury } = await import('./engine/bury.js');
      Lumi.mk(Lumi.view().x + 200, 300, 40);
      for (let i = 0; i < 5 * 60; i++) bury(1);
    });
    const low = () => page.evaluate(() => Lumi.balls().find(b => !b.lan)?.low), first = await low();
    for (let i = 0; i < 2; i++) { await page.reload(); await page.waitForFunction(() => window.Lumi, null, { polling: 50 }); }
    const last = await low();
    assert.ok(first > 10 && Math.abs(last - first) < 4, `${first}, then ${last}`);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a sixth candle never takes the place of the lantern that belongs in Inari', async () => {
    const { page, faults, close } = await open();
    const did = await page.evaluate(() => {
      const box = Lumi.things().find(t => t.tray), v = Lumi.view(), cv = Lumi.gl().canvas;
      for (let i = 0; i < 6; i++) {
        for (const type of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(type, { clientX: (box.x - v.x) / v.w * innerWidth, clientY: (box.y - 14 - v.y) / v.h * innerHeight, pointerType: 'mouse', pointerId: 1, button: 0 }));
        step(2);
      }
      return [Lumi.candles().length, Lumi.candles().filter(c => c.home).length];
    });
    assert.deepEqual(did, [5, 1]);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a page closed after an hour in the background saves nothing', async () => {
    const { page, faults, close } = await open();
    const saved = await page.evaluate(() => {
      const leave = () => dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false })), real = Date.now;
      Lumi.mk(Lumi.view().x + 200, 300, 30); step(1); leave();
      const before = localStorage.getItem('lumi2:inari') !== null;
      Date.now = () => real() + 36e5; leave(); // no frame has run since
      return [before, localStorage.getItem('lumi2:inari')];
    });
    assert.deepEqual(saved, [true, null]);
    assert.deepEqual(faults, []);
    await close();
  });

  test('nothing stays saved once snow has covered it', async () => {
    const old = `{"t":${Date.now() - 11 * 60_000},"q":0,"b":[[1,900,200,15,1,0,0,0,0,0]],"c":[]}`;
    const { page, faults, close } = await open();
    const did = await page.evaluate(async old => {
      const { bury } = await import('./engine/bury.js'), { tidy } = await import('./engine/keep.js');
      const here = 'lumi2:inari', leave = () => dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
      const now = old.replace(/\d+/, Date.now());
      localStorage.setItem('lumi2:york', old); localStorage.setItem('lumi2:reine', '{"b":[],"c":[]}'); localStorage.setItem('lumi2:wengen', now);
      localStorage.setItem('lumi2:quebec', old.slice(0, 20)); localStorage.setItem('lumi2:zakopane', old.replace(/\d+/, Date.now() + 36e5)); // cut short, and from a clock set back since
      const others = ['york', 'reine', 'wengen', 'quebec', 'zakopane'];
      tidy(others);
      const elsewhere = others.map(id => localStorage.getItem('lumi2:' + id) !== null);
      Lumi.mk(Lumi.view().x + 200, 300, 30); leave();
      const played = localStorage.getItem(here) !== null;
      for (let i = 0; i < 11 * 60; i++) bury(1);
      leave();
      return { elsewhere, played, covered: localStorage.getItem(here) };
    }, old);
    assert.deepEqual(did, { elsewhere: [false, false, true, false, false], played: true, covered: null });
    assert.deepEqual(faults, []);
    await close();
  });

  test('one finger plays, a quick pull lifts, and a carried ball does not grow', async () => {
    const { page, faults, close } = await open();
    await page.evaluate(fingers);
    const did = await page.evaluate(() => {
      const v = Lumi.view(), x = v.x + v.w * .35, y = v.y + v.h * .88, out = {};
      press(x, y); wait(12); press(x + 150, y, 2); wait(12); slide(x + 220, y, 2); lift(x + 220, y, 2); wait(2);
      out.balls = loose().length;
      const [ball] = loose(), start = ball.r;
      for (let i = 1; i < 25; i++) { slide(x + i * 8, y - i * 2); wait(1); }
      out.rolling = ball.r > start && ball.lift === undefined;
      for (let i = 1; i < 6; i++) { slide(x + 192, y - 48 - i * 110); wait(1); }
      out.lifted = ball.lift !== undefined;
      const carried = ball.r;
      for (let i = 1; i < 20; i++) { slide(x + 192 - i * 6, y - 598); wait(1); }
      out.grew = ball.r - carried;
      wait(8); lift(x + 78, y - 598); wait(60);
      out.landed = loose().length;
      return out;
    });
    assert.deepEqual(did, { balls: 1, rolling: true, lifted: true, grew: 0, landed: 1 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('a drag that starts on the notice board does not open it, and a slow press does', async () => {
    const { page, faults, close } = await open();
    await page.evaluate(fingers);
    const opened = await page.evaluate(async () => {
      const t = Lumi.things().find(t => t.sheet === Lumi.scene().parts.board), x = t.x, y = t.y - 60 * t.k, out = [], panel = document.getElementById('board');
      press(x, y); wait(2); for (let i = 1; i < 8; i++) { slide(x - i * 30, y); wait(1); } lift(x - 210, y); out.push(panel.open);
      press(x, y); wait(60); lift(x, y); out.push(panel.open);
      return out;
    });
    assert.deepEqual(opened, [false, true]);
    assert.deepEqual(faults, []);
    await close();
  });
  test('a new candle beside a full lantern still takes snow', async () => {
    const { page, faults, close } = await open();
    await page.evaluate(fingers);
    const packed = await page.evaluate(async () => {
      const { groundY } = await import('./engine/stage.js'), { surf } = await import('./engine/snowfield.js'), [c] = Lumi.candles(), x = c.x - 110, z = c.z, next = { x, z, y: surf(x, z), glow: 0.4 };
      Lumi.candles().push(next); wait(5); tap(x + 10, groundY(z) - surf(x, z)); wait(40);
      return Lumi.balls().filter(b => b.lan === next).length;
    });
    assert.equal(packed, 2);
    assert.deepEqual(faults, []);
    await close();
  });
  test('a ball in your hand is saved when the page goes away', async () => {
    const { page, faults, close } = await open();
    await page.mouse.move(150, 610);
    await page.mouse.down();
    await page.evaluate(() => step(2));
    await page.mouse.move(230, 620);
    await page.evaluate(() => step(4));
    await page.reload();
    await ready(page);
    await page.evaluate(() => step(2));
    assert.equal(await loose(page), 1);
    assert.deepEqual(faults, []);
    await close();
  });
  test('snow beside the map board is snow, and a mouse that dragged warms what it is over now', async () => {
    const { page, faults, close } = await open();
    await page.evaluate(fingers);
    const opened = await page.evaluate(async () => {
      const { groundY } = await import('./engine/stage.js'), t = Lumi.things().find(t => t.sheet === Lumi.scene().parts.sign), [, , w] = t.outline();
      tap(t.x - (w / 2) * t.k - 15, groundY(t.z) - 20);
      return document.getElementById('d').open;
    });
    assert.equal(opened, false);
    const cursor = () => page.evaluate(() => { step(30); return document.getElementById('c').style.cursor; });
    const [x, y] = await page.evaluate(() => { const v = Lumi.view(), m = Lumi.things().find(t => t.sheet === Lumi.scene().parts.board), c = document.getElementById('c'); return [((m.x - v.x) / v.w) * c.clientWidth, ((m.y - 60 * m.k - v.y) / v.h) * c.clientHeight]; });
    await page.mouse.move(x, y); assert.equal(await cursor(), 'pointer');
    await page.mouse.down(); await page.mouse.move(150, 610); await page.mouse.up();
    assert.equal(await cursor(), 'grab');
    assert.deepEqual(faults, []);
    await close();
  });
  test('a tap on the notice board opens it, with every slip', async () => {
    const { page, faults, close } = await open();
    await page.evaluate(fingers);
    const seen = await page.evaluate(async () => {
      const { groundY } = await import('./engine/stage.js'), board = Lumi.things().find(t => t.sheet === Lumi.scene().parts.board);
      tap(board.x - 60, groundY(board.z) - board.up - 50);
      return [document.getElementById('board').open, document.querySelectorAll('.slip').length === Lumi.scene().notices.length];
    });
    assert.deepEqual(seen, [true, true]);
    assert.deepEqual(faults, []);
    await close();
  });
  test('a full snow lantern takes no more snow', async () => {
    const { page, faults, close } = await open();
    await page.evaluate(fingers);
    const more = await page.evaluate(async () => {
      const { groundY } = await import('./engine/stage.js'), { surf } = await import('./engine/snowfield.js');
      const [c] = Lumi.candles(), x = c.x + 75, z = c.z + 60, before = Lumi.balls().length;
      wait(40); tap(x, groundY(z) - surf(x, z)); wait(30);
      return Lumi.balls().length - before;
    });
    assert.equal(more, 0);
    assert.deepEqual(faults, []);
    await close();
  });

  test('what you built stays in view after a turn, and is kept when the graphics are lost', async () => {
    const { page, faults, close } = await open();
    await page.setViewportSize({ width: 900, height: 400 });
    await page.evaluate(() => { dispatchEvent(new Event('resize')); step(12); const v = Lumi.view(); Lumi.mk(v.x + v.w - 40, 200, 30); step(2); });
    await page.setViewportSize({ width: 390, height: 700 });
    const inView = await page.evaluate(() => { dispatchEvent(new Event('resize')); step(12); const v = Lumi.view(); return Lumi.balls().filter(b => !b.lan).map(b => b.x > v.x && b.x < v.x + v.w); });
    assert.deepEqual(inView, [true]);
    const again = page.waitForEvent('load');
    await page.evaluate(() => { const lose = Lumi.gl().getExtension('WEBGL_lose_context'); lose.loseContext(); setTimeout(() => lose.restoreContext(), 100); });
    await again;
    await ready(page);
    await page.evaluate(() => step(2));
    assert.equal(await loose(page), 1);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a finger on the notice board opens it, and it stays open', async () => {
    const { page, faults, close } = await open(null, null, '?place=inari', false, { width: 390, height: 844 });
    const spots = await page.evaluate(() => {
      const v = Lumi.view(), board = Lumi.things().find(t => t.sheet === Lumi.scene().parts.board), found = [];
      for (let x = 0; x < 390; x += 6) for (let y = 300; y < 844; y += 12) if (board.solidAt(v.x + (x / 390) * v.w, v.y + (y / 844) * v.h)) found.push([x, y]);
      return found;
    });
    assert.ok(spots.length > 8, `${spots.length} spots`);
    for (const [x, y] of spots) {
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(20); // the click a browser makes of a tap comes a moment later
      const opened = await page.evaluate(() => { const shown = [...document.querySelectorAll('dialog')].filter(d => d.open).map(d => d.id); document.querySelectorAll('dialog').forEach(d => d.close()); return shown; });
      assert.deepEqual(opened, ['board'], `at ${x}, ${y}`);
    }
    assert.deepEqual(faults, []);
    await close();
  });

  test('a new candle never lands behind something, nor moves on a reload', async () => {
    const { page, faults, close } = await open();
    const hidden = await page.evaluate(async () => {
      const { groundY } = await import('./engine/stage.js'), { surf } = await import('./engine/snowfield.js'), v = Lumi.view(), w = innerWidth, h = innerHeight;
      const tray = Lumi.things().find(t => t.tray), c = document.getElementById('c');
      const go = (type, x, y) => c.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: 'mouse', bubbles: true, clientX: ((x - v.x) / v.w) * w, clientY: ((y - v.y) / v.h) * h }));
      let bad = 0;
      for (let i = 0; i < 120; i++) {
        go('pointerdown', tray.x, tray.y - 30); go('pointerup', tray.x, tray.y - 30);
        const n = Lumi.candles().at(-1), y = groundY(n.z) - surf(n.x, n.z) - 8;
        if (Lumi.things().some(t => t.z > n.z && t.solidAt(n.x, y))) bad++;
      }
      go('pointerdown', tray.x, tray.y - 30); go('pointermove', tray.x - 60, tray.y - 90); go('pointermove', v.x, 860); step(1); go('pointerup', v.x, 860); step(3);
      return bad;
    });
    assert.equal(hidden, 0);
    // the others go beside the one at the edge, where a push inward would have to move it far
    await page.evaluate(() => { const last = Lumi.candles().at(-1); Lumi.candles().forEach((c, i) => Object.assign(c, c === last ? {} : { x: last.x + 120 * (i + 1), z: last.z })); });
    const where = () => page.evaluate(() => Lumi.candles().map(c => [c.x | 0, c.z | 0])), before = await where();
    await page.reload();
    await ready(page);
    await page.evaluate(() => step(2));
    assert.deepEqual(await where(), before);
    assert.deepEqual(faults, []);
    await close();
  });

  test('Xuexiang has no snow lantern. Its paper lanterns swing, and its ice lanterns go out', async () => {
    const { page, faults, close } = await open(null, null, '?place=xuexiang');
    await page.evaluate(fingers);
    const did = await page.evaluate(() => {
      const lamp = Lumi.lamps()[2], ice = Lumi.things().find(t => t.lit), out = { candles: Lumi.candles().length, balls: Lumi.balls().length };
      tap(...onSheet(lamp.t, lamp.sheet.w / 2, lamp.sheet.h * 0.6)); wait(4); out.swings = Math.abs(lamp.a) > 0.01;
      tap(...onSheet(ice, ice.sheet.w / 2, ice.sheet.h * 0.6)); wait(20); out.dark = ice.lit < 0.2;
      out.extra = loose().length;
      return out;
    });
    assert.deepEqual(did, { candles: 0, balls: 0, swings: true, dark: true, extra: 0 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in York a tap puts a gas lantern out, a lamplighter lights one again, and a cab and a dog cross', async () => {
    const { page, faults, close } = await open(null, null, '?place=york');
    await page.evaluate(fingers);
    const did = await page.evaluate(() => {
      const lit = Lumi.things().filter(t => 'out' in t), [post] = lit, out = { lanterns: lit.length, candles: Lumi.candles().length };
      tap(...onSheet(post, post.sheet.w / 2, post.sheet.h * 0.6)); wait(20); out.dark = post.lit < 0.2;
      wait(700); out.back = post.lit > 0.9;
      Lumi.fire('lamplighter');
      let least = 1;
      for (let i = 0; i < 900; i++) { wait(1); least = Math.min(least, post.lit); if (least < 0.2 && post.lit > 0.9) break; }
      out.again = least < 0.2 && post.lit > 0.9;
      out.cab = Lumi.fire('cab'); out.dog = Lumi.fire('dog');
      wait(700);
      return out;
    });
    assert.deepEqual(did, { lanterns: 4, candles: 0, dark: true, back: true, again: true, cab: true, dog: true });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Woodstock the lamps, the star and the bridge go dark at a tap, and an owl lands on the roof and leaves the snow whole', async () => {
    const { page, faults, close } = await open(null, null, '?place=woodstock');
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js');
      const all = Lumi.things(), bridge = all.filter(t => t.shed)[1], [star, post] = all.filter(t => 'out' in t), out = {};
      tap(...middle(bridge, bridge.spots[0].box)); // before a visitor can stand in front of anything
      out.whole = star.solidAt(...onSheet(star, star.sheet.w / 2, star.sheet.h / 2)); // between its bulbs too
      for (const lamp of [star, post]) tap(...onSheet(lamp, lamp.sheet.w / 2, lamp.sheet.h * 0.55));
      out.deer = Lumi.fire('deer'); out.owl = Lumi.fire('owl');
      wait(20); out.dark = [bridge, star, post].every(t => t.lit < 0.2);
      wait(160); const owl = visitors.acts.find(a => a.n === 'owl').things()[0], x = owl.x; wait(10);
      out.landed = owl.x === x && Math.abs(x - bridge.wx(bridge.peak)) < 1 && bridge.mask.full;
      wait(700); out.back = [star, post, bridge].every(t => t.lit > 0.9);
      return out;
    });
    assert.deepEqual(did, { whole: true, deer: true, owl: true, dark: true, landed: true, back: true });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Zakopane a tap lifts the torches and dims a part of the town, and a snowball never hits the horses', async () => {
    const { page, faults, close } = await open(null, null, '?place=zakopane', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, v = Lumi.view(), { parts } = Lumi.scene();
      const town = Lumi.things().filter(t => parts.town.includes(t.sheet)), balls = () => Lumi.balls().length, before = balls();
      for (const t of town) { const [l, r] = [t.x - t.sheet.w / 2, t.x + t.sheet.w / 2]; for (const u of [0.85, 0.45, 0.25]) if (!t.out) tap(l + (r - l) * u, 506); }
      out.dark = town.filter(t => t.out > 0).length;
      out.sleigh = Lumi.fire('sleigh');
      const [me] = visitors.acts.at(-1).things(), real = me.touch;
      let taps = 0; me.touch = () => { taps++; real(); };
      for (let i = 0; i < 3000 && Math.abs(me.x - v.x - v.w / 2) > 20; i++) wait(1);
      for (const [x, y] of [[-120, 90], [0, 60], [100, 80]]) tap(me.x + x * me.k, me.y - y * me.k);
      out.taps = taps; out.dropped = balls() - before;
      const ball = Lumi.mk(me.x, me.z + 60, 14, { y: 60, thrown: 1, vz: -700, vy: 60 });
      for (let i = 0; i < 60 && !ball.dead && ball.z > me.z - 30; i++) wait(1);
      out.past = ball.z <= me.z - 30;
      return out;
    });
    assert.deepEqual(did, { dark: 4, sleigh: true, taps: 3, dropped: 0, past: true });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Wengen five sledges come down by torchlight, all leave, and a tap lifts the torches', async () => {
    const { page, faults, close } = await open(null, null, '?place=wengen', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, before = Lumi.balls().length;
      Lumi.fire('torches');
      const run = visitors.acts.at(-1), light = () => { let most = 0; run.lights((x, y, z, r, c) => (most = Math.max(most, c[0]))); return most; };
      wait(300); out.many = run.things().length;
      for (let i = 0; i < 900 && !(run.things().length === 5 && run.things().every(t => t.z > -130)); i++) wait(1);
      const low = light(), [me] = run.things();
      tap(me.x, me.y - 40 * me.k); wait(20);
      out.high = light() > low * 1.2; out.dropped = Lumi.balls().length - before;
      wait(1500); out.gone = !visitors.acts.includes(run);
      return out;
    });
    assert.deepEqual(did, { many: 5, high: true, dropped: 0, gone: true });
    assert.deepEqual(faults, []);
    await close();
  });

  for (const place of ['reine', 'ilulissat'])
    test(`in ${place} a boat crosses that nothing hits, and the northern lights swell and fade`, async () => {
      const { page, faults, close } = await open(null, null, `?place=${place}`, false, { width: 1440, height: 900 });
      await page.evaluate(fingers);
      const did = await page.evaluate(async () => {
        const visitors = await import('./engine/surprises.js'), { mood } = await import('./engine/draw.js'), out = {};
        wait(5); const faint = mood.aurora;
        out.there = faint > 0.1 && faint < 0.7;
        Lumi.fire('aurora'); wait(210); out.swells = mood.aurora > faint * 2;
        wait(300); out.fades = mood.aurora < 0.7;
        Lumi.fire('boat');
        const act = visitors.acts.at(-1), [me] = act.things(), from = me.x;
        wait(120); out.moves = Math.abs(me.x - from) > 60; out.solid = me.solidAt(me.x, me.y - 10);
        wait(2600); out.gone = !visitors.acts.includes(act);
        return out;
      });
      assert.deepEqual(did, { there: true, swells: true, fades: true, moves: true, solid: false, gone: true });
      assert.deepEqual(faults, []);
      await close();
    });

  // An old file can lack a name that a new one wants, or have every name but do something else
  for (const [file, age, link, place] of [
    ['kit/sky.js', () => 'export const old = 1;', '', PLACES[PLACES.length >> 1]],
    ['kit/house.js', now => now.replace('  drift(roll) {', '  other(roll) {'), '?place=rothenburg', 'rothenburg']
  ]) test(`it starts over once, and only once, if it holds an old ${file} next to new files`, async () => {
    const old = age(await (await fetch(site.url + file)).text());
    // it never gets better, or only the second time, or the browser hides whether it has started over
    for (const how of ['never', 'mended', 'hidden']) {
      const context = await browser.newContext({ viewport: { width: 390, height: 700 } }), page = await context.newPage();
      let asked = 0, loads = 0;
      page.on('domcontentloaded', () => loads++);
      await page.route(`**/${file}`, r => (asked++ && how === 'mended' ? r.continue() : r.fulfill({ contentType: 'text/javascript', body: old })));
      await page.addInitScript(() => { Math.random = () => (location.search ? 0 : 0.5); }); // the dice say the middle place, and would say Inari next time
      if (how === 'hidden') await page.addInitScript(() => { performance.getEntriesByType = () => []; });
      await page.goto(site.url + link, { waitUntil: 'commit' });
      await page.waitForFunction(once => (once || performance.getEntriesByType('navigation')[0].type === 'reload') && window.Lumi, how === 'hidden', { polling: 20 });
      assert.equal(await page.locator('#fail').isHidden(), how === 'mended');
      if (how !== 'mended') assert.match(await page.locator('#fail').textContent(), /^This place didn’t load/);
      if (how !== 'hidden') assert.ok(page.url().endsWith(`?place=${place}`), page.url());
      await page.waitForTimeout(300);
      assert.equal(loads, how === 'hidden' ? 1 : 2);
      await context.close();
    }
  });

  test('a link to a place forgives capitals and accents, and the notice board copies one', async () => {
    for (const [asked, name] of [['York, England', 'York, England'], ['KHÖVSGÖL', 'Khövsgöl, Mongolia']]) {
      const { page, close } = await open(null, null, `?place=${encodeURIComponent(asked)}`);
      assert.equal(await page.locator('#where').textContent(), name);
      await close();
    }
    const { page, faults, close } = await open(null, null, '?place=Qu%C3%A9bec/&speed');
    assert.equal(await page.locator('#where').textContent(), 'Québec City, Canada');
    await page.evaluate(() => {
      window.__copied = null;
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { window.__copied = t; } } });
    });
    await page.locator('#noticeb').click();
    await page.locator('#link').click();
    const wanted = (await page.evaluate(() => location.origin + location.pathname)) + '?place=quebec';
    assert.equal(await page.evaluate(() => window.__copied), wanted);
    assert.match(await page.locator('#sm').textContent(), /^Link copied/);
    await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('no')); });
    await page.locator('#link').click();
    assert.ok((await page.locator('#sm').textContent()).includes(wanted), 'if it cannot copy, it shows the link');
    await page.evaluate(() => { document.getElementById('nx').click(); document.getElementById('noticeb').click(); });
    assert.equal(await page.locator('#sm').textContent(), '', 'and next time the board says nothing of it');
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Ilulissat a tap puts out the stars on the rock and rocks the sled, the raven lands, and nothing hits the boat', async () => {
    const { page, faults, close } = await open(null, null, '?place=ilulissat', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts } = Lumi.scene();
      const [upper, shed, sled] = ['upper', 'shed', 'sled'].map(name => Lumi.things().find(t => t.sheet === parts[name])), before = Lumi.balls().length;
      const middle = t => tap(t.x, t.y - t.sheet.h * t.k * 0.4);
      tap(upper.x + 60, upper.y - 40); middle(shed);
      tap(sled.x + 40 * sled.k, sled.y - 45 * sled.k);
      out.dark = [upper, shed].map(t => t.out > 0);
      out.jolt = sled.jolt > 0;
      out.dropped = Lumi.balls().length - before;
      const v = Lumi.view(), real = Math.random;
      out.outside = [0.2, 0.8].map(side => { Math.random = () => side; const [b] = Lumi.scene().events.raven.start().things(); Math.random = real; return b.x < v.x - 30 || b.x > v.x + v.w + 30; });
      Lumi.fire('raven');
      const [bird] = visitors.acts.at(-1).things(), was = [];
      for (let i = 0; i < 240; i++) { wait(1); was.push(bird.x); }
      out.sits = was.filter((x, i) => i && x === was[i - 1]).length > 60;
      Lumi.fire('boat');
      const [me] = visitors.acts.at(-1).things();
      for (let i = 0; i < 3000 && Math.abs(me.x - 1150) > 20; i++) wait(1);
      const from = me.x, ball = Lumi.mk(me.x, me.z + 40, 14, { y: me.up + 16, thrown: 1, vz: -900, vy: 0 });
      for (let i = 0; i < 60 && !ball.dead && ball.z > me.z - 30; i++) wait(1);
      out.past = ball.z <= me.z - 30; out.sails = me.x !== from;
      return out;
    });
    assert.deepEqual(did, { dark: [true, true], jolt: true, dropped: 0, outside: [true, true], sits: true, past: true, sails: true });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Ushuaia a tap puts out a part of the town and the lamp but never the port, the heron lands and a house goes by', async () => {
    const { page, faults, close } = await open(null, null, '?place=ushuaia', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts } = Lumi.scene();
      const find = sheet => Lumi.things().find(t => t.sheet === sheet), before = Lumi.balls().length;
      const [quarter, next, port, lamp] = [parts.town[1], parts.town[2], parts.port, parts.lamp].map(find), foot = t => t.y;
      tap(quarter.x, foot(quarter) - 40); tap(lamp.x, lamp.y - 176 * lamp.k);
      out.port = [[262, 48], [574, 44], [420, 21], [722, 30]].map(([x, y]) => { tap(port.x - 500 + x, foot(port) - y); return [port.solidAt(port.x - 500 + x, foot(port) - y), port.out > 0]; }); // a floodlight, the ship, a lamp on the causeway and the red one
      out.dark = [quarter, next, lamp].map(t => t.out > 0);
      out.dropped = Lumi.balls().length - before;
      Lumi.fire('heron');
      const [bird] = visitors.acts.at(-1).things(), was = [];
      for (let i = 0; i < 240; i++) { wait(1); was.push(bird.x); }
      out.sits = was.filter((x, i) => i && x === was[i - 1]).length > 60;
      Lumi.fire('house');
      const [house] = visitors.acts.at(-1).things(), from = house.x;
      wait(120); out.drives = Math.abs(house.x - from) > 60;
      return out;
    });
    assert.deepEqual(did, { port: Array(4).fill([true, false]), dark: [true, false, true], dropped: 0, sits: true, drives: true });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Rothenburg the watchman stops to blow the horn, bare tiles shed the snow below them, and the lantern goes out', async () => {
    const { page, faults, close } = await open(null, null, '?place=rothenburg', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts } = Lumi.scene();
      const kitchen = Lumi.things().find(t => t.tip), before = Lumi.balls().length;
      tap(...onSheet(kitchen, kitchen.tip[0], kitchen.tip[1] + 70));
      out.slides = kitchen.slide > 0;
      // once it is over there is no snow left halfway up any of the four roofs
      const roofs = Lumi.things().filter(t => t.shed);
      out.left = 0;
      for (const r of roofs) r.shed();
      wait(100);
      for (const r of roofs) {
        const [b, br, c, er] = r.shape.slope, m = r.mask, half = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        for (let v = 0.1; v < 0.95; v += 0.1) for (let q = 0.1; q < 0.95; q += 0.1) {
          const [x, y] = half(half(b, br, q), half(c, er, q), v);
          if (m.d[((y / r.sheet.h) * m.h | 0) * m.w + ((x / r.sheet.w) * m.w | 0)] > 128) out.left++;
        }
      }
      const post = Lumi.things().find(t => t.sheet === parts.post), light = Lumi.things().find(t => t.sheet === parts.lamp);
      tap(post.x, post.y - 100 * post.k);
      out.dark = light.out > 0;
      out.dropped = Lumi.balls().length - before;
      Lumi.fire('watchman');
      const [me] = visitors.acts.at(-1).things();
      wait(400);
      const walks = me.x; wait(10); out.walks = me.x !== walks;
      me.touch(); wait(30);
      const stands = me.x; wait(20); out.stands = me.x === stands;
      wait(240); out.goes = me.x !== stands;
      return out;
    });
    assert.deepEqual(did, { slides: true, left: 0, dark: true, dropped: 0, walks: true, stands: true, goes: true });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Ginzan Onsen a lamp and a whole inn go dark, the bath and the umbrella answer, and the light on the river goes with the windows', async () => {
    const { page, faults, close } = await open(null, null, '?place=ginzan', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), { world } = await import('./engine/world.js'), out = {}, { parts } = Lumi.scene();
      const lamp = Lumi.things().find(t => t.sheet === parts.single), before = Lumi.balls().length;
      tap(lamp.x, lamp.y - 270 * lamp.k);
      out.lamp = lamp.out > 0;
      // the second inn on the left, seen past the first
      const inns = Lumi.things().filter(t => t.touch && t.sheet.x0 !== undefined), river = Lumi.things().filter(t => t.missed);
      out.inns = inns.length;
      tap(740, 392); wait(2);
      out.dark = inns.filter(t => t.out > 0).length;
      const brightest = () => { let most = 0; for (let i = 0; i < 80; i++) { wait(1); most = Math.max(most, ...river.map(t => t.em)); } return most; };
      const lit = brightest();
      for (const t of inns) t.touch();
      wait(30);
      out.dimmer = brightest() < lit * 0.7;
      const bath = Lumi.things().find(t => t.sheet === parts.bath), bits = world.bits.length;
      tap(bath.x - 60, bath.y - 30 * bath.k); out.steam = world.bits.length > bits;
      Lumi.fire('umbrella');
      const [me] = visitors.acts.at(-1).things();
      wait(300);
      const more = world.bits.length; me.touch(); out.spins = world.bits.length > more;
      const x = me.x; wait(10); out.walks = me.x !== x;
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { lamp: true, inns: 10, dark: 1, dimmer: true, steam: true, spins: true, walks: true, dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Göreme the oil lamp goes out, a pigeon looks out of the rock, the donkey stops when it is touched, and a flat roof sheds its snow', async () => {
    const { page, faults, close } = await open(null, null, '?place=goreme', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts } = Lumi.scene(), find = s => Lumi.things().find(t => t.sheet === s);
      const pillar = find(parts.pillar), lamp = find(parts.lamp), before = Lumi.balls().length;
      tap(pillar.x + 30 * pillar.k, pillar.y - 60 * pillar.k);
      out.lamp = lamp.out > 0;
      const rock = Lumi.things().find(t => t.holes), [u, v] = rock.holes[0];
      tap(rock.wx(u), rock.y - v * rock.k);
      out.pigeon = rock.bird > 0;
      wait(100); out.gone = rock.bird === 0;
      const roof = Lumi.things().find(t => t.upper);
      tap(roof.wx(150), roof.y - (roof.hh + 6) * roof.k);
      out.slides = roof.slide > 0;
      Lumi.fire('donkey');
      const [me] = visitors.acts.at(-1).things();
      wait(300);
      const walks = me.x; wait(10); out.walks = me.x !== walks;
      me.touch(); wait(30);
      const stands = me.x; wait(20); out.stands = me.x === stands;
      wait(240); out.goes = me.x !== stands;
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { lamp: true, pigeon: true, gone: true, slides: true, walks: true, stands: true, goes: true, dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Bukchon the stove, the street lamp and a silk lantern go out, the friends wait at the gate, and a tiled roof sheds its snow', async () => {
    const { page, faults, close } = await open(null, null, '?place=bukchon', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts } = Lumi.scene(), find = s => Lumi.things().find(t => t.sheet === s), before = Lumi.balls().length;
      for (const [name, x, y] of [['stove', 0, 40], ['pole', 0, 120], ['silk', 0, 50]]) {
        const lamp = find(parts[name]);
        tap(lamp.x + x * lamp.k, lamp.y - y * lamp.k);
        out[name] = lamp.out > 0;
      }
      const roof = Lumi.things().find(t => t.shed && t.door > 0);
      tap(roof.wx(150), roof.y - (roof.hh + 20) * roof.k);
      out.slides = roof.slide > 0;
      Lumi.fire('gifts');
      out.alone = !Lumi.fire('seller'); // one party at the gate at a time
      const [me] = visitors.acts.at(-1).things(), gate = Lumi.things().filter(t => t.shed).at(-1);
      gate.ajar ||= 0;
      let opened = 0, slam = 0, stood = 0, was = me.x;
      for (let i = 0; i < 1600; i++) { const ajar = gate.ajar; wait(1); slam = Math.max(slam, Math.abs(gate.ajar - ajar)); opened = Math.max(opened, gate.ajar); if (i % 10) continue; stood += me.x === was; was = me.x; }
      Object.assign(out, { opened, stood: stood > 10, goes: me.x > gate.x + gate.w * gate.k, shut: gate.ajar === 0, gently: slam < 0.1 });
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { stove: true, pole: true, silk: true, slides: true, alone: true, opened: 1, stood: true, goes: true, shut: true, gently: true, dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Imlil the brass lantern takes its spots of light with it, the oven goes out, and the mule stops when it is touched', async () => {
    const { page, faults, close } = await open(null, null, '?place=imlil', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts } = Lumi.scene(), find = s => Lumi.things().find(t => t.sheet === s), before = Lumi.balls().length;
      for (const [name, y] of [['brass', 66], ['oven', 40]]) {
        const lamp = find(parts[name]);
        tap(lamp.x, lamp.y - y * lamp.k);
        out[name] = lamp.out > 0;
      }
      wait(30); out.spots = find(parts.brass).lit < 0.05;
      find(parts.post).touch(); wait(60); out.back = find(parts.brass).lit > 0.9;
      const roof = Lumi.things().find(t => t.upper);
      tap(roof.wx(300), roof.y - (roof.hh + 6) * roof.k);
      out.slides = roof.slide > 0;
      Lumi.fire('mule');
      const [me] = visitors.acts.at(-1).things();
      wait(300);
      const walks = me.x; wait(10); out.walks = me.x !== walks;
      me.touch(); wait(30);
      const stands = me.x; wait(20); out.stands = me.x === stands;
      wait(240); out.goes = me.x !== stands;
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { brass: true, oven: true, spots: true, back: true, slides: true, walks: true, stands: true, goes: true, dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });
  test('in Semonkong one bulb takes the whole town with it, the lamp by the door stays lit, and the pony wakes when it is touched', async () => {
    const { page, faults, close } = await open(null, null, '?place=semonkong', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts } = Lumi.scene(), find = s => Lumi.things().find(t => t.sheet === s), before = Lumi.balls().length;
      const bulb = find(parts.pole), lamp = find(parts.shelf), homes = Lumi.things().filter(t => t.shed);
      tap(bulb.x + 50 * bulb.k, bulb.y - 257 * bulb.k);
      wait(40);
      out.dark = homes.filter(h => h.lit < 0.05).length; out.bulb = bulb.lit < 0.05; out.lamp = lamp.lit > 0.9;
      tap(lamp.x, lamp.y - 54 * lamp.k);
      out.douses = lamp.out > 0;
      bulb.touch(); wait(90); out.back = homes.every(h => h.lit > 0.9) && bulb.lit > 0.9;
      const hut = homes.find(h => h.straw && !h.win.length), [x, y] = hut.thatch(0.4, 0);
      tap(hut.wx(x - hut.ox), hut.y - (hut.oy - y) * hut.k);
      out.slides = hut.slide > 0;
      const pony = Lumi.things().find(t => t.awake);
      tap(pony.x, pony.y - 70 * pony.k);
      wait(30); out.wakes = pony.awake.up > 0.5; out.shakes = pony.snowy < 0.2;
      wait(200); out.dozes = pony.awake.up < 0.1;
      Lumi.fire('students');
      const [me] = visitors.acts.at(-1).things();
      wait(60);
      const walks = me.x; wait(10); out.walks = me.x !== walks;
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { dark: 7, bulb: true, lamp: true, douses: true, back: true, slides: true, wakes: true, shakes: true, dozes: true, walks: true, dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });
  test('in Namche Bazaar one terrace goes dark and not the village, the dog wakes, and the zopkyok stops when it is touched', async () => {
    const { page, faults, close } = await open(null, null, '?place=namche', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts, events } = Lumi.scene(), find = s => Lumi.things().find(t => t.sheet === s), before = Lumi.balls().length;
      tap(960, 440);
      wait(40);
      out.dark = parts.terraces.filter(t => t.lit < 0.05).length; out.lit = parts.terraces.filter(t => t.lit > 0.9).length;
      for (const y of [300, 340, 380, 415, 455, 500]) { tap(960, y); wait(10); }
      wait(20); out.most = parts.terraces.filter(t => t.out > 0).length;
      const bulb = find(parts.pole);
      tap(bulb.x + 50 * bulb.k, bulb.y - 257 * bulb.k);
      wait(40); out.bulb = bulb.lit < 0.05;
      const dog = Lumi.things().find(t => t.awake);
      tap(dog.x, dog.y - 30 * dog.k);
      wait(30); out.wakes = dog.awake.up > 0.5; out.shakes = dog.snowy < 0.2;
      out.star = 'star' in events;
      Lumi.fire('zopkyok');
      const [me] = visitors.acts.at(-1).things();
      wait(400);
      const walks = me.x; wait(10); out.walks = me.x !== walks;
      me.touch(); wait(30);
      const stands = me.x; wait(10); out.stands = me.x === stands;
      wait(240); out.goes = me.x !== stands;
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { dark: 1, lit: 5, most: 3, bulb: true, wakes: true, shakes: true, star: false, walks: true, stands: true, goes: true, dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Suzdal a boot flies over the gate and turns when it is touched, one building across the river goes dark, and the troika goes on when it is touched', async () => {
    const { page, faults, close } = await open(null, null, '?place=suzdal', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts } = Lumi.scene(), find = s => Lumi.things().find(t => t.sheet === s), before = Lumi.balls().length;
      const gate = find(parts.gate), findBoot = () => Lumi.things().find(t => 'toe' in t);
      out.first = !findBoot();
      tap(gate.x, gate.y - 60 * gate.k);
      wait(20);
      const boot = findBoot();
      out.flies = boot.up > 20;
      wait(80); out.lands = !!findBoot() && boot.up < 6 && boot.z > gate.z + 60;
      const toe = boot.toe;
      tap(boot.x, boot.y - boot.up - 4);
      wait(60); out.turns = Math.abs(boot.toe - toe) > 0.5;
      const panes = () => parts.across.filter(q => q.lit < 0.05).length;
      tap(1060, 420);
      wait(40); out.dark = panes();
      tap(1450, 250); // the top of the bell tower
      wait(40); out.high = panes();
      Lumi.fire('troika');
      const trip = visitors.acts.at(-1), [me] = trip.things();
      wait(120);
      const x = me.x; me.touch(); wait(20); out.goes = Math.abs(me.x - x) > 20;
      wait(1500); out.leaves = !visitors.acts.includes(trip); out.gone = !findBoot(); out.back = panes();
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { first: true, flies: true, lands: true, turns: true, dark: 1, high: 2, goes: true, leaves: true, gone: true, back: 0, dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('at Cape Evans a flare is answered from the ice, the pony, the dogs and the instruments answer a tap, and the visitors answer a touch', async () => {
    const { page, faults, close } = await open(null, null, '?place=capeevans', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, scene = Lumi.scene(), { parts } = scene, before = Lumi.balls().length;
      const find = sheet => Lumi.things().find(t => t.sheet === sheet), on = name => visitors.acts.find(a => a.n === name);
      const flare = find(parts.flare), hill = find(parts.hill), hut = Lumi.things().find(t => t.w === 290), stable = Lumi.things().find(t => t.hatch), dog = Lumi.things().find(t => t.awake);
      const glow = () => { let most = 0; scene.lights((x, y, z, r, c) => (most = Math.max(most, x === flare.x ? c[0] : 0)), 0, () => 1); return most; };
      out.unlit = glow();
      tap(flare.x, flare.y - 88 * flare.k); wait(90); out.flare = glow() > 1;
      const trip = on('answer'), [me] = trip.things(), far = [me.x, me.k];
      out.small = me.k < 0.2;
      tap(flare.x, flare.y - 88 * flare.k); wait(10); out.once = visitors.acts.filter(a => a.n === 'answer').length;
      wait(600); const x = me.x; me.touch(); wait(12); const stood = me.x; wait(12); out.waits = Math.abs(me.x - stood) < 0.01;
      for (let i = 0; i < 60 && visitors.acts.includes(trip); i++) wait(60);
      out.home = Math.abs(me.x - hut.wx(83)) < 4 && !visitors.acts.includes(trip); out.spent = glow();
      tap(stable.wx(63), stable.y - 40 * stable.k); wait(30); out.pony = stable.open > 0.9;
      tap(dog.x, dog.y - 14); wait(20); out.dog = dog.awake.up > 0.8;
      tap(hut.wx(hut.w + 160), hut.y - 118 * hut.k - 24); wait(30); out.window = hut.lit < 0.05;
      tap(hill.x + 12 * hill.k, hill.y - 240 * hill.k); wait(5); out.cups = hill.spin > 0.8;
      tap(hill.x + 112 * hill.k, hill.y - 222 * hill.k); wait(5); out.box = hill.told > 5;
      tap(1090, 260); wait(5); out.steam = !!on('steam');
      tap(700, 470); wait(5); out.gust = !!on('gust');
      for (const name of ['party', 'pony', 'lookers']) {
        Lumi.fire(name);
        const trip = on(name), [me] = trip.things(), gone = () => !visitors.acts.includes(trip);
        wait(60); me.touch(); wait(20);
        const x = me.x; wait(10); out[name] = Math.abs(me.x - x) > 1; // the pony hurries on, and the others stand still
        for (let i = 0; i < 60 && !gone(); i++) wait(60);
        out[name] = [out[name], gone()];
      }
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { unlit: 0, flare: true, small: true, once: 1, waits: true, home: true, spent: 0, pony: [true, true], dog: true, window: true, cups: true, box: true, steam: true, gust: true, party: [false, true], lookers: [false, true], dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Naseby a stone stops in the snow, reaches the rings once the lane is swept, and slides home, and the clock, the lamp and the works answer a tap', async () => {
    const { page, faults, close } = await open(null, null, '?place=naseby', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), { groundY } = await import('./engine/stage.js'), { surf } = await import('./engine/snowfield.js'), out = {}, scene = Lumi.scene(), { parts } = scene, before = Lumi.balls().length;
      const find = sheet => Lumi.things().find(t => t.sheet === sheet), on = name => visitors.acts.find(a => a.n === name);
      const stone = find(parts.stone), { rink, home } = stone, lamp = find(parts.lamp), watch = Lumi.things().find(t => t.w === 100), works = Lumi.things().find(t => t.w === 156);
      const send = () => { tap(stone.x, stone.y - 20); for (let i = 0; i < 40 && !stone.wait; i++) wait(10); return stone.z; };
      out.short = send() > rink.tee + 120 && stone.z < home.z - 60;
      wait(500); out.back = stone.z === home.z;
      // a drag that starts on the stone itself sweeps as well
      const deep = () => surf(stone.x, -180), was = deep(); // farther than the stone got
      press(stone.x, stone.y - 20); wait(2);
      for (let z = 180; z >= -240; z -= 60) { slide(stone.x, groundY(z)); wait(1); }
      lift(stone.x, groundY(-240)); wait(2);
      out.over = was - deep() > 5;
      // four drags up the ice, as a finger would make them
      for (const u of [-0.75, -0.25, 0.25, 0.75]) {
        const at = z => [rink.x + u * rink.half(z), groundY(z)];
        press(...at(180)); wait(2);
        for (let z = 180; z > -300; z -= 60) { slide(...at(z)); wait(1); }
        lift(...at(-300)); wait(2);
      }
      out.gathered = Lumi.balls().length - before;
      out.rings = Math.abs(send() - rink.tee) < 58; wait(4);
      const pair = on('curlers')?.things()[0], v = Lumi.view(); // they come by, and stand and wave where they can be seen
      for (let i = 0, x; pair && i < 600 && x !== pair.x; i++) { x = pair.x; wait(3); }
      out.told = pair?.x > v.x + 100 && pair.x < v.x + v.w - 100;
      tap(watch.wx(50), watch.y - 148 * watch.k); wait(5); out.clock = watch.striking > 0;
      tap(lamp.x, lamp.y - 206 * lamp.k); wait(30); out.lamp = lamp.lit < 0.05;
      let opened = 0; Lumi.onnotices = () => opened++;
      tap(works.wx(28), works.y - 60 * works.k); wait(5); out.works = opened;
      for (const name of ['curlers', 'lamplighter', 'boxed', 'cart']) {
        if (name === 'lamplighter' && lamp.lit > 0.5) { tap(lamp.x, lamp.y - 206 * lamp.k); wait(30); } // it had come back by itself
        Lumi.fire(name);
        const trip = on(name), [me] = trip.things(), gone = () => !visitors.acts.includes(trip);
        wait(60);
        if (name === 'lamplighter') out.early = lamp.lit > 0.05; // he is still on his way to it
        me.touch(); wait(20);
        const x = me.x; wait(10); out[name] = Math.abs(me.x - x) > 1; // the lamplighter hurries on, the cart keeps its pace, and the others stand and wave
        for (let i = 0; i < 60 && !gone(); i++) wait(60);
        out[name] = [out[name], gone()];
      }
      out.relit = lamp.lit > 0.9;
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { short: true, back: true, over: true, gathered: 0, rings: true, told: true, clock: true, lamp: true, works: 1, curlers: [false, true], early: false, lamplighter: [true, true], boxed: [false, true], cart: [true, true], relit: true, dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Lonquimay the strings swing and their shadows with them, the pan, the roof, the goat and the hay answer a tap, the tree sheds its snow tier by tier, and the visitors go on', async () => {
    const { page, faults, close } = await open(null, null, '?place=lonquimay', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts } = Lumi.scene(), before = Lumi.balls().length;
      const find = sheet => Lumi.things().find(t => t.sheet === sheet), blue = Lumi.things().find(t => t.swings), barn = Lumi.things().find(t => t.w === 150);
      const wing = find(parts.wing), pewen = find(parts.pewen), light = find(parts.light), on = (t, u, v) => tap(t.wx(u), t.y - v * t.k);
      const lean = () => Math.max(...blue.swings.map(s => Math.abs(s.a)));
      wait(5); const rest = lean(), was = blue.was; on(blue, 50, 60); wait(6); // about the far end of the first swing
      out.strings = lean() > rest + 0.1; out.shadows = blue.was !== was; wait(600); out.still = lean() < 0.05;
      on(blue, 120, 60); wait(6); out.pan = blue.frying > 0;
      on(blue, 222, 130); wait(6); out.roof = blue.attic > 0;
      tap(wing.x + 11 * wing.k, wing.y - 60 * wing.k); wait(6); out.goat = wing.calls > 0;
      on(barn, 75, 150); wait(6); out.hay = barn.hay > 0 && visitors.acts.some(a => a.n === 'owl');
      tap(light.x, light.y - 30 * light.k); wait(30); out.light = light.lit < 0.05;
      pewen.touch(); wait(6); out.first = pewen.left; wait(150); out.last = pewen.left;
      for (const name of ['rider', 'snowshoes', 'fox']) {
        Lumi.fire(name);
        const trip = visitors.acts.find(a => a.n === name), [me] = trip.things(), gone = () => !visitors.acts.includes(trip);
        wait(90); me.touch(); wait(20);
        for (let i = 0; i < 60 && !gone(); i++) wait(60);
        out[name] = gone();
      }
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { strings: true, shadows: true, still: true, pan: true, roof: true, goat: true, hay: true, light: true, first: 4, last: 0, rider: true, snowshoes: true, fox: true, dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Kiandra the snow in the tunnel can be dug out, its light grows, someone comes out and takes the skis, the vane and the wire answer a tap, and the visitors go on', async () => {
    const { page, faults, close } = await open(null, null, '?place=kiandra', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, { parts } = Lumi.scene(), before = Lumi.balls().length;
      const find = sheet => Lumi.things().find(t => t.sheet === sheet), drift = Lumi.things().find(t => t.hole), pole = find(parts.pole), wire = find(parts.wire), [pair] = parts.pair.map(find);
      const guest = () => visitors.acts.find(a => a.n === 'guest'), dig = () => tap(drift.door, drift.y - 60 * drift.k), light = () => { let far = 0; drift.lights((x, y, z, r, c) => (far = c[0]), () => 1); return far; };
      wait(20); const dim = light(), home = pair.x;
      dig(); wait(20); out.some = drift.open > 0.1 && drift.open < 0.7; out.shut = !guest();
      for (let i = 0; i < 9 && drift.open < 0.7; i++) (dig(), wait(20));
      wait(60); out.dug = drift.open > 0.95; out.shines = light() > dim * 3;
      dig(); wait(4); out.out = !!guest(); wait(150); out.taken = pair.x < -1000;
      for (let i = 0; i < 60 && guest(); i++) wait(60);
      out.back = !guest() && pair.x === home;
      const lies = () => drift.mask.d.reduce((n, d) => n + d, 0), was = lies(); wait(300); out.fills = lies() > was;
      let half = 0; for (let i = 0; i < 400 && drift.open > 0.1; i++) { drift.heal(); drift.left(); if (drift.open > 0.3 && drift.open < 0.7) half++; } out.slowly = half > 5;
      const turn = pole.turn;
      tap(pole.x, pole.y - 200 * pole.k); wait(30); out.vane = Math.abs(pole.turn - turn) > 1; out.frost = wire.mask.d.some(d => d < 60);
      for (const name of ['postie', 'children', 'wallaby']) {
        Lumi.fire(name);
        const trip = visitors.acts.find(a => a.n === name), [me] = trip.things(), gone = () => !visitors.acts.includes(trip);
        wait(90); me.touch(); wait(20);
        for (let i = 0; i < 60 && !gone(); i++) wait(60);
        out[name] = gone();
      }
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { some: true, shut: true, dug: true, shines: true, out: true, taken: true, back: true, fills: true, slowly: true, vane: true, frost: true, postie: true, children: true, wallaby: true, dropped: 0 });
    // turned while someone is on the way out, they still come from the tunnel and leave past the new edge
    const near = () => page.evaluate(async () => {
      const drift = Lumi.things().find(t => t.hole), guest = (await import('./engine/surprises.js')).acts.find(a => a.n === 'guest');
      return guest ? Math.abs(guest.things()[0].x - drift.door) : -1;
    });
    await page.evaluate(() => {
      const drift = Lumi.things().find(t => t.hole);
      for (let i = 0; i < 9 && drift.open < 0.7; i++) (drift.knock(), wait(12));
      Lumi.fire('guest');
      wait(30);
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { dispatchEvent(new Event('resize')); wait(8); });
    const off = await near();
    assert.ok(off >= 0 && off < 20, `${off} from the tunnel`);
    await page.evaluate(() => wait(900));
    assert.equal(await near(), -1);
    assert.deepEqual(faults, []);
    await close();
  });

  test('in Srinagar the houseboat rises when its roof is cleared, boats go dark, the moon brightens the snow, and the visitors go on when they are touched', async () => {
    const { page, faults, close } = await open(null, null, '?place=srinagar', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const did = await page.evaluate(async () => {
      const visitors = await import('./engine/surprises.js'), out = {}, scene = Lumi.scene(), { parts } = scene, before = Lumi.balls().length;
      const boat = Lumi.things().find(t => 'load' in t), doonga = Lumi.things().find(t => t.sheet === parts.doonga);
      const lamp = scene.lamps.at(-1), [up, hung] = [boat.up, lamp.at()[1]];
      for (let u = 0; u < 780; u += 25) for (const v of [112, 120, 128, 136, 144, 152]) boat.carve(boat.wx(u), boat.y - v * boat.k, 26);
      wait(180); out.rises = boat.up - up > 5; out.lamps = lamp.at()[1] - hung > 5;
      tap(1086, 478); wait(30); out.doonga = doonga.lit < 0.05;
      const old = Lumi.things().find(t => t.w === 244);
      tap(old.wx(153), old.y - 45 * old.k); wait(20); out.door = [scene.lamps.filter(l => l.lit < 0.5).length, visitors.acts.some(a => a.n === 'star')];
      tap(1150, 572); wait(20); out.shore = visitors.acts.some(a => a.n === 'star');
      const near = parts.row.find(q => q.x > 960);
      tap(near.x + 20, near.y + 4); wait(30); out.far = parts.row.filter(q => q.lit < 0.05).length;
      const shine = () => { const m = {}; scene.mood(m, 0, 0); return m.moon[2]; }, dim = shine();
      tap(1370, 144); wait(180); out.moon = shine() > dim * 1.5;
      for (const name of ['shikara', 'grower', 'ducks', 'friend']) {
        Lumi.fire(name);
        const trip = visitors.acts.at(-1), [me] = trip.things();
        wait(90); const x = me.x; tap(x, me.y - 20 * me.k); wait(60);
        me.touch(); wait(20); out[name] = Math.abs(me.x - x) > 1;
        const gone = () => !visitors.acts.includes(trip);
        for (let i = 0; i < 60 && !gone(); i++) wait(60);
        out[name] &&= gone();
      }
      out.dark = parts.row.filter(q => q.lit < 0.05).length;
      out.dropped = Lumi.balls().length - before;
      return out;
    });
    assert.deepEqual(did, { rises: true, lamps: true, doonga: true, door: [0, false], shore: false, far: 1, moon: true, shikara: true, grower: true, ducks: true, friend: true, dark: 0, dropped: 0 });
    assert.deepEqual(faults, []);
    await close();
  });

  test('a place can say one thing first, and then how to play, unless something newer has been said', async () => {
    // Long waits are kept until the test calls later()
    const held = () => { const real = window.setTimeout, due = []; window.setTimeout = (f, ms, ...rest) => ms > 1000 ? -due.push(f) : real(f, ms, ...rest); window.later = () => due.splice(0).forEach(f => f()); };
    for (const play of [false, true]) {
      const { page, faults, close } = await open(null, held, '?place=ushuaia');
      const hint = page.locator('#hint');
      assert.equal(await hint.textContent(), await page.evaluate(() => Lumi.scene().arrival));
      if (play) await page.evaluate(() => document.getElementById('clear').click());
      await page.evaluate(() => later());
      assert.match(await hint.textContent(), play ? /clean blanket/ : /^Press the snow and drag/);
      assert.equal(await hint.evaluate(h => h.classList.contains('off')), play);
      assert.deepEqual(faults, []);
      await close();
    }
  });

  for (const place of PLACES) test(`nobody walks through a house, a fence or a woodpile in ${place}`, async () => {
    const { page, faults, close } = await open(null, null, `?place=${place}`);
    const seen = await page.evaluate(() => {
      const homes = Lumi.things().filter(t => t.shed), doors = homes.filter(h => h.door > 0), { parts } = Lumi.scene(), through = [];
      const solid = ['picket', 'fence', 'wall', 'rails', 'boards', 'wood', 'wing'].flatMap(name => parts[name]);
      const fences = Lumi.things().filter(t => t.sheet && solid.includes(t.sheet)).map(t => ({ z: t.z, ends: [-1, 1].map(d => t.x + d * t.sheet.w * t.k * 0.48) }));
      let walks = 0;
      for (let i = 0; i < doors.length * 3; i++) {
        const walk = Lumi.scene().events.walk.start(doors[i % doors.length]);
        if (!walk) continue;
        walks++;
        let was = null;
        for (let t = 0; t < 120; t += 0.05) {
          const on = walk.step(t, 0.05), [me] = walk.things();
          if (me && was) for (const h of [...homes, ...fences]) if ((was.z - h.z) * (me.z - h.z) < 0 && me.x > h.ends[0] && me.x < h.ends[1]) through.push([i, me.x | 0, h.z]);
          was = me && { z: me.z };
          if (on === false) break;
        }
        for (const h of homes) h.ajar = h.open = 0;
      }
      return { walks: walks > doors.length, through };
    });
    assert.deepEqual(seen, { walks: true, through: [] });
    assert.deepEqual(faults, []);
    await close();
  });

  for (const place of PLACES) test(`on a phone, every lamp in ${place} is drawn where its light is`, async () => {
    const { page, faults, close } = await open(null, null, `?place=${place}`);
    const apart = await page.evaluate(() => Lumi.lamps().filter(l => l.t.z !== l.z || l.t.k !== l.k).length);
    assert.equal(apart, 0);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a still link opens the same place, wherever you were last', async () => {
    const seen = new Set();
    for (const last of ['inari', 'xuexiang']) {
      const { page, close } = await open(null, `localStorage.setItem('lumi2:last', '${last}')`, '?still');
      seen.add(await page.evaluate(() => Lumi.scene().id));
      await close();
    }
    assert.equal(seen.size, 1);
  });

  test('a snowball puts out every gas lantern in York, even the one on the wall', async () => {
    const { page, faults, close } = await open(null, null, '?place=york', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const still = await page.evaluate(async () => {
      const { groundY } = await import('./engine/stage.js');
      return Lumi.things().filter(t => 'out' in t).filter(lantern => {
        const [x, y] = onSheet(lantern, lantern.sheet.w / 2, lantern.sheet.h * 0.6), z = lantern.z + 30;
        Lumi.mk(x, z, 12, { y: groundY(z) - y, thrown: 1, vz: -600, vy: 20 });
        wait(8);
        return !lantern.out;
      }).length;
    });
    assert.equal(still, 0);
    assert.deepEqual(faults, []);
    await close();
  });

  for (const place of PLACES) test(`a ball rolled at a house in ${place} stops at the wall`, async () => {
    const { page, faults, close } = await open(null, null, `?place=${place}`, false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const inside = await page.evaluate(() => {
      const homes = Lumi.things().filter(t => t.shed), within = [];
      for (const h of homes) {
        const [a, b] = h.ends, ball = Lumi.mk((a + b) / 2, h.z + 60, 20, { vz: -300 });
        wait(60);
        if (ball.z < h.z && ball.z > h.z - 130 && ball.x > a && ball.x < b) within.push(h.z);
      }
      return within;
    });
    assert.deepEqual(inside, []);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a candle dragged onto a cabin stands in front of it', async () => {
    const { page, faults, close } = await open(null, null, '?place=inari', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const inside = await page.evaluate(() => {
      const homes = Lumi.things().filter(t => t.shed), box = Lumi.things().find(t => t.tray), within = [];
      for (const h of homes) {
        const before = Lumi.candles().length, to = middle(h, h.spots[1].box);
        press(...onSheet(box, box.sheet.w / 2, box.sheet.h * 0.6)); wait(2); slide(...to); wait(2); slide(to[0] + 1, to[1]); wait(2); lift(...to); wait(2);
        const candle = Lumi.candles().at(-1);
        if (Lumi.candles().length === before || candle.z < h.z) within.push([h.z, candle && candle.z]);
      }
      return within;
    });
    assert.deepEqual(inside, []);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a candle moved in from the edge of a phone does not end up in a cabin', async () => {
    const { page, faults, close } = await open(null, null, '?place=inari', false, { width: 390, height: 844 });
    await page.evaluate(fingers);
    const inside = await page.evaluate(() => {
      const homes = Lumi.things().filter(t => t.shed), box = Lumi.things().find(t => t.tray), v = Lumi.view(), within = [];
      for (const up of [40, 80, 120, 160]) for (const h of homes) {
        const to = [v.x + 12, h.y - up * h.k];
        press(...onSheet(box, box.sheet.w / 2, box.sheet.h * 0.6)); wait(2); slide(...to); wait(2); slide(to[0] + 1, to[1]); wait(2); lift(...to); wait(2);
        const { x, z } = Lumi.candles().at(-1);
        for (const home of homes) if (z < home.z && home.solidAt(x, to[1])) within.push([x | 0, z | 0, home.z]);
      }
      return within;
    });
    assert.deepEqual(inside, []);
    assert.deepEqual(faults, []);
    await close();
  });

  for (const place of PLACES) test(`a snowball thrown at a house in ${place} bursts there`, async () => {
    const { page, faults, close } = await open(null, null, `?place=${place}`, false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const missed = await page.evaluate(() => {
      const near = Lumi.things().filter(t => t.shed && t.z > -610); // a ball goes no farther back
      return near.filter(h => {
        const ball = Lumi.mk(h.x + (h.flip ? -1 : 1) * (h.w / 2) * h.k, h.z + 90, 10, { y: 60, thrown: 1, vz: -700, vy: 40 });
        wait(10);
        return !ball.dead; // on the wall, or on whatever stands against it
      }).map(h => h.z);
    });
    assert.deepEqual(missed, []);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a lamp that goes out is gone from the water too, and a snowball thrown in is gone', async () => {
    const { page, faults, close } = await open(null, null, '?place=reine', true, { width: 800, height: 500 });
    await page.evaluate(fingers);
    const seen = await page.evaluate(() => {
      const v = Lumi.view(), gl = Lumi.gl(), { y, to } = Lumi.scene().water;
      // how many bright, warm points there are in a band across the picture
      const warm = (top, bottom) => {
        drawing = true; Lumi.frame(0.001); drawing = false;
        const at = q => Math.round(gl.drawingBufferHeight * (1 - (q - v.y) / v.h)), low = at(bottom), high = at(top), w = gl.drawingBufferWidth;
        const px = new Uint8Array(w * (high - low) * 4);
        gl.readPixels(0, low, w, high - low, gl.RGBA, gl.UNSIGNED_BYTE, px);
        let n = 0;
        for (let i = 0; i < px.length; i += 4) if (px[i] > 170 && px[i] > px[i + 2] + 50) n++;
        return n;
      };
      drawing = false; wait(2);
      const out = { lit: warm(y + 8, y + 70) };
      const village = Lumi.things().find(t => t.sheet === Lumi.scene().parts.village);
      tap(560, 395); wait(12);
      out.off = village.out > 0;
      out.dark = warm(y + 8, y + 70);
      const ball = Lumi.mk(960, -560, 10, { y: 60, thrown: 1, vz: -1300, vy: 800 });
      wait(20);
      out.flies = !ball.dead && ball.z < -610 && ball.y > 100; // however hard it is thrown, it does not vanish in the air
      wait(40);
      out.gone = ball.dead && !Lumi.balls().includes(ball);
      const rolled = Lumi.mk(820, -590, 20, { vz: -300 });
      wait(20);
      out.stays = Lumi.balls().includes(rolled); // one that only rolls stops at the edge
      return out;
    });
    assert.ok(seen.lit > 100, `the windows shine in the water: ${seen.lit}`);
    assert.ok(seen.dark < seen.lit * 0.25, `and go dark with the village: ${seen.dark} of ${seen.lit}`);
    assert.ok(seen.off, 'a tap puts the village out');
    assert.ok(seen.flies, 'a snowball flies on over the water');
    assert.ok(seen.gone, 'a snowball thrown in is gone');
    assert.ok(seen.stays, 'one that rolls stops at the shore');
    // a new size makes new pictures to draw in, and nothing behind the water may be lost on the first of them
    const [first, second] = await page.evaluate(async () => {
      const house = () => {
        Lumi.frame(0.001);
        const v = Lumi.view(), gl = Lumi.gl(), px = new Uint8Array(4), at = [];
        for (let x = 600; x < 1400; x += 16) {
          gl.readPixels(Math.round((x - v.x) / v.w * gl.drawingBufferWidth), Math.round((1 - (380 - v.y) / v.h) * gl.drawingBufferHeight), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          at.push(px[0]);
        }
        return at.reduce((a, b) => a + b) / at.length;
      };
      drawing = true;
      document.getElementById('c').style.width = '700px';
      dispatchEvent(new Event('resize'));
      return [house(), house()];
    });
    assert.ok(Math.abs(first - second) < 6, `the first picture at a new size has the village in it: ${first}, then ${second}`);
    assert.deepEqual(faults, []);
    await close();
  });

  test('grass is never in the way of the snow', async () => {
    const { page, faults, close } = await open(null, null, '?place=khovsgol', false, { width: 1440, height: 900 });
    await page.evaluate(fingers);
    const seen = await page.evaluate(async () => {
      const { world } = await import('./engine/world.js'), v = Lumi.view(), { parts } = Lumi.scene();
      const grass = [0, 1, 2].map(i => parts['grass' + i]);
      const tufts = Lumi.things().filter(t => grass.includes(t.sheet) && t.z > 0 && t.x > v.x + 90 && t.x < v.x + v.w - 90);
      let tries = 0, onBlades = 0, rolled = 0, marks = 0;
      for (const t of tufts) for (let i = 0; i < 9; i++) {
        const [x, y] = onSheet(t, 35 + i * 5, 32), before = loose().length;
        if (Lumi.things().some(o => o !== t && o.z > t.z && o.solidAt(x, y))) continue;
        tries++;
        if (t.solidAt(x, y)) onBlades++;
        press(x, y); wait(1); slide(x + 30, y + 12); wait(2);
        if (loose().length > before) rolled++;
        lift(x + 30, y + 12); wait(2);
        Lumi.mk(x, t.z + 60, 9, { y: 25, thrown: 1, vz: -500, vy: 10 }); wait(8);
        marks += world.splats.filter(s => Math.abs(s.z - t.z - 1.5) < 0.1).length;
        for (const b of loose()) b.dead = 1;
        wait(1);
      }
      return { tries, onBlades, rolled, marks };
    });
    assert.ok(seen.onBlades > 20, 'the finger starts on the blades');
    assert.equal(seen.rolled, seen.tries, 'a drag that starts on grass makes a snowball');
    assert.equal(seen.marks, 0, 'no mark hangs on the blades');
    assert.deepEqual(faults, []);
    await close();
  });

  test('somebody comes by without being asked', async () => {
    const { page, faults, close } = await open();
    const came = await page.evaluate(async () => {
      const surprises = await import('./engine/surprises.js'), { events } = Lumi.scene(), seen = new Set();
      for (const name of Object.getOwnPropertyNames(events)) Object.defineProperty(events, name, { enumerable: true });
      for (let i = 0; i < 2400; i++) { step(1); for (const a of surprises.acts) seen.add(a.n); }
      return seen.size;
    });
    assert.ok(came > 1, `kinds of visitor in 80 seconds: ${came}`);
    assert.deepEqual(faults, []);
    await close();
  });

  test('someone crossing does not vanish when the phone is turned', async () => {
    const { page, faults, close } = await open(null, null, '?place=york');
    await page.evaluate(fingers);
    await page.evaluate(async () => {
      const { world } = await import('./engine/world.js'), lucky = Math.random;
      Math.random = () => 0.2; // so they go to the right
      const { start } = Lumi.scene().events.dog;
      window.rider = start();
      Math.random = lucky;
      const [me] = rider.things();
      while (me.x < world.view.x + world.view.w - 60) rider.step(0, 0.05);
    });
    await page.setViewportSize({ width: 844, height: 390 });
    const gone = await page.evaluate(() => {
      dispatchEvent(new Event('resize'));
      step(12);
      const [me] = rider.things(), v = Lumi.view();
      while (rider.step(0, 0.05) !== false);
      return me.x > v.x + v.w;
    });
    assert.equal(gone, true);
    assert.deepEqual(faults, []);
    await close();
  });

  test('without a link you never start where you were last time', async () => {
    const { page, faults, close } = await open(null, null, '');
    const seen = [];
    for (let i = 0; i < 4; i++) {
      seen.push(await page.evaluate(() => Lumi.scene().id));
      const said = await page.getAttribute('#c', 'aria-label');
      assert.match(said, /^A .+\. Press the snow/, 'the picture is described');
      await page.reload(); await ready(page);
    }
    seen.forEach((id, i) => assert.notEqual(id, seen[i - 1]));
    assert.deepEqual(faults, []);
    await close();
  });

  test('a screen reader is told what only the eye would see: the sticker, and which notices are true', async () => {
    const { page, faults, close } = await open(null, null, '?place=ilulissat');
    const mute = await page.evaluate(async places => {
      const all = await Promise.all(places.map(async id => [id, (await import(`./places/${id}.js`)).default.stickerSays]));
      return all.filter(([, says]) => !/^A.* sticker .+\.$/.test(says)).map(([id]) => id);
    }, PLACES);
    assert.deepEqual(mute, [], 'every sticker has its words');
    const told = await page.evaluate(() => {
      const $ = id => document.getElementById(id);
      $('noticeb').click(); const sticker = $('pic').getAttribute('aria-label'), one = $('pic').matches('[role=img]') && $('pic').firstElementChild.getAttribute('aria-hidden') === 'true';
      const slips = [...document.querySelectorAll('.slip')].every(s => s.querySelector('h3').textContent.startsWith(s.classList.contains('pinned') ? 'True: ' : 'For fun: ')), unseen = [...document.querySelectorAll('.unseen')].every(e => e.offsetWidth <= 1); $('board').close();
      $('map').click();
      return { sticker, one, slips, unseen, card: $('t').closest('[role=status]') !== null, here: [...document.querySelectorAll('.pl[aria-current]')].map(p => p.dataset.id), york: document.querySelector('.pl[data-id=york]').getAttribute('aria-label') };
    });
    assert.match(told.sticker, /^A sticker .+ Ilulissat: .+\.$/);
    assert.deepEqual({ ...told, sticker: 0 }, { sticker: 0, one: true, slips: true, unseen: true, card: true, here: ['ilulissat'], york: 'York, England' });
    assert.deepEqual(faults, []);
    await close();
  });

  test('the map opens on where you are, on a phone held either way', async () => {
    for (const [width, height] of [[390, 844], [844, 390]]) for (const place of ['ushuaia', 'inari', 'xuexiang']) {
      const { page, close } = await open(null, null, `?place=${place}`, false, { width, height });
      await page.locator('#map').click();
      const box = await page.locator('.pl[aria-current]').boundingBox();
      assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height, `${place} at ${width}: ${JSON.stringify(box)}`);
      await close();
    }
  });

  test('on a narrow screen the map moves along as you tab through the places', async () => {
    const { page, close } = await open(null, null, '?place=ushuaia', false, { width: 390, height: 844 });
    await page.locator('#map').click();
    for (const place of ['capeevans', 'inari', 'bukchon']) {
      await page.keyboard.press('Tab'); // so that the focus counts as the keyboard's
      const ring = page.locator(`.pl[data-id=${place}]`);
      await ring.focus();
      const box = await ring.boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= 390, `${place}: ${JSON.stringify(box)}`);
    }
    await close();
  });

  test('the map takes you to another place, and marks where you built something', async () => {
    const { page, faults, close } = await open();
    const marks = () => page.evaluate(() => { document.getElementById('map').click(); return [...document.querySelectorAll('.pl')].filter(p => p.querySelector('.yours')).map(p => p.dataset.id); });
    assert.deepEqual(await marks(), []);
    await page.evaluate(() => { document.getElementById('d').close(); const v = Lumi.view(); Lumi.mk(v.x + v.w / 2, 250, 30); });
    await page.locator('#map').click();
    assert.deepEqual(await page.locator('.pl').evaluateAll(all => all.map(p => p.dataset.id).sort()), [...PLACES].sort(), 'only places you can go to');
    assert.equal(await page.locator('#go').textContent(), 'Back to the snow');
    await page.locator('.pl[data-id=xuexiang]').click();
    assert.equal(await page.locator('#go').textContent(), 'Go to Xuexiang');
    await Promise.all([page.waitForURL('**/?place=xuexiang'), page.locator('#go').click()]);
    await ready(page);
    assert.equal(await page.evaluate(() => Lumi.scene().id), 'xuexiang');
    assert.deepEqual(await marks(), ['inari']);
    assert.deepEqual(faults, []);
    await close();
  });

  test('coming back with the Back button does not lose what was built since', async () => {
    const { page, faults, close } = await open();
    const seen = await page.evaluate(() => {
      const key = 'lumi2:inari', loose = () => Lumi.balls().filter(b => !b.lan).length;
      const go = (what, persisted) => dispatchEvent(new PageTransitionEvent(what, { persisted }));
      go('pagehide', true);
      const later = JSON.parse(localStorage.getItem(key)); // another visit rolls a ball
      later.b.push([99, 700, 300, 30, 0.5, 0, 0, 0, 0, 0]);
      localStorage.setItem(key, JSON.stringify(later));
      const before = loose(); go('pageshow', true); const back = loose(); go('pagehide', true);
      return { before, back, saved: JSON.parse(localStorage.getItem(key)).b.length === later.b.length };
    });
    assert.deepEqual(seen, { before: 0, back: 1, saved: true });
    assert.deepEqual(faults, []);
    await close();
  });

  test('the buttons wait for the place', async () => {
    const { page, faults, close } = await open();
    let arrive; const held = new Promise(done => { arrive = done; });
    await page.route('**/places/xuexiang.js', async r => { await held; await r.continue(); });
    await page.goto(site.url + '?place=xuexiang', { waitUntil: 'commit' });
    await page.waitForFunction(() => document.querySelector('#clear')?.disabled, null, { polling: 20 });
    const off = () => page.$$eval('nav button', all => all.filter(b => b.disabled).map(b => b.id));
    assert.deepEqual(await off(), ['noticeb', 'clear']);
    arrive(); await ready(page);
    assert.deepEqual(await off(), []);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a place that does not load says so, and the map still works', async () => {
    const { page, close } = await open(null, null, '?place=inari');
    await page.route('**/places/xuexiang.js', r => r.abort());
    await page.goto(site.url + '?place=xuexiang');
    await ready(page);
    assert.match(await page.locator('#fail').textContent(), /didn’t load/);
    await page.locator('#map').click();
    assert.equal(await page.locator('#d').evaluate(d => d.open), true);
    await close();
  });

  test('with no JavaScript, or a part of the game missing, the page says so and offers nothing that is dead', async () => {
    for (const [message, javaScriptEnabled] of [['noscript', false], ['#fail', true]]) {
      const context = await browser.newContext({ javaScriptEnabled }), page = await context.newPage();
      if (javaScriptEnabled) await page.route('**/engine/water.js', r => r.abort());
      await page.goto(site.url);
      await page.locator(message).waitFor({ timeout: 9000 });
      assert.equal(await page.locator('#fail:visible, noscript:visible').count(), 1);
      assert.equal(await page.locator('button:visible, #hint:visible').count(), 0);
      await context.close();
    }
  });

  test('doing something local brings its slip to the top of the board, and the light nearest the board flares', async () => {
    const { page, faults, close } = await open(null, null, '?place=namche');
    const seen = await page.evaluate(async () => {
      const { did } = await import('./engine/did.js'), { world } = await import('./engine/world.js'), $ = id => document.getElementById(id);
      const titles = () => { $('noticeb').click(); const all = [...document.querySelectorAll('.slip h3')].map(h => h.lastChild.textContent); $('nx').click(); return all; };
      const bright = () => world.lights.reduce((sum, l) => sum + l.c[0], 0);
      step(2); const before = titles(), plain = bright(), hint = $('hint').textContent;
      did('nothing here'); step(1); const unmoved = $('hint').textContent === hint && titles().join() === before.join();
      Lumi.things().find(t => 'host' in t).knock(); step(20);
      const flared = bright(), told = $('hint').textContent, after = titles();
      step(400); const calmed = bright();
      return { unmoved, flared: flared > plain * 1.05, told, first: after[0], rest: after.slice(1).join() === before.filter(b => b !== 'At any door').join(), calmed: calmed < flared };
    });
    assert.deepEqual(seen, { unmoved: true, flared: true, told: 'There is a slip about that on the notice board', first: 'At any door', rest: true, calmed: true });
    assert.deepEqual(faults, []);
    await close();
  });

  for (const [place, part] of [['suzdal', 'wood'], ['wengen', 'wood'], ['khovsgol', 'wood'], ['lonquimay', 'wood'], ['kiandra', 'wood'], ['xuexiang', 'wood'], ['goreme', 'pile']])
    test(`a tap on the stacked wood feeds a fire (${place})`, async () => {
      const { page, faults, close } = await open(null, null, `?place=${place}`);
      const seen = await page.evaluate(async part => {
        const { world } = await import('./engine/world.js'), wood = Lumi.things().find(t => t.sheet === Lumi.scene().parts[part]), lit = () => Math.max(...Lumi.things().filter(t => t.stoke).map(h => h.lit));
        step(2); const rest = lit(); wood.touch(); step(30); const fed = lit(), embers = world.bits.some(b => b.hot), chimney = Lumi.things().some(t => t.fed > 0 && t.ch0);
        step(300); return { rest, fed: fed > 1.3, embers: embers === chimney, after: lit() };
      }, part);
      assert.deepEqual(seen, { rest: 1, fed: true, embers: true, after: 1 });
      assert.deepEqual(faults, []);
      await close();
    });

  test('a tap on a chimney, or on the smoke above it, feeds the fire, even in a dark house', async () => {
    const { page, faults, close } = await open(null, null, '?place=wengen');
    await page.evaluate(fingers);
    const seen = await page.evaluate(() => {
      const h = Lumi.things().find(t => t.ch0), [u, v] = h.ch0;
      h.darken(); step(30); const dark = h.lit;
      return [dark, ...[-8, 50].map(up => { h.fed = 0; tap(h.wx(u), h.y - (v + up) * h.k); return h.fed > 5; }), h.dark];
    });
    assert.deepEqual(seen, [0, true, true, 0]);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a chimney on a flat roof answers, and a mouse on the smoke does too', async () => {
    for (const place of ['goreme', 'imlil', 'wengen']) {
      const { page, faults, close } = await open(null, null, `?place=${place}`, false, { width: 1440, height: 900 });
      await page.evaluate(fingers);
      const seen = await page.evaluate(() => {
        const v = Lumi.view(), c = document.getElementById('c'), all = Lumi.things().filter(t => t.ch0 && t.stoke);
        const click = (x, y) => { for (const type of ['pointerdown', 'pointerup']) { c.dispatchEvent(new PointerEvent(type, { clientX: (x - v.x) / v.w * innerWidth, clientY: (y - v.y) / v.h * innerHeight, pointerType: 'mouse', pointerId: 1, button: 0 })); wait(2); } };
        return all.filter(h => h.wx(h.ch0[0]) > v.x + 20 && h.wx(h.ch0[0]) < v.x + v.w - 20).map(h => [-8, 40].map(up => { h.fed = 0; click(h.wx(h.ch0[0]), h.y - (h.ch0[1] + up) * h.k); return h.fed > 5; }));
      });
      assert.ok(seen.length && seen.flat().every(Boolean), `${place}: ${JSON.stringify(seen)}`);
      assert.deepEqual(faults, []);
      await close();
    }
  });

  test('while the power is out in Semonkong, a chimney does not bring a house its light back', async () => {
    const { page, faults, close } = await open(null, null, '?place=semonkong');
    const seen = await page.evaluate(() => {
      const pole = Lumi.things().find(t => t.sheet === Lumi.scene().parts.pole), big = Lumi.things().find(t => t.ch0 && t.stoke);
      pole.touch(); step(30); big.stoke(); step(10); const out = big.lit < 0.1;
      pole.touch(); step(60); big.stoke(); step(30); return [out, big.lit > 1.3];
    });
    assert.deepEqual(seen, [true, true]);
    assert.deepEqual(faults, []);
    await close();
  });

  // Taps in the middle of the part that has a trick, or on the wall by it where a phone shows only that, and says what changed
  const TRICKS = {
    rothenburg: ['strike', t => { const was = t.hours; return () => t.hours !== was && t.lamp.lit === 1; }, 130, 'The night watchman'],
    goreme: ['press', t => { const was = t.mask.d.reduce((a, b) => a + b); return () => t.mask.d.reduce((a, b) => a + b) < was && t.rolled === 0; }, 150, 'Please roll your roof'],
    semonkong: ['lift', t => () => t.raised === 1 && t.lit === 1, 40, 'Bread from a pot'],
    srinagar: ['strings', t => () => t.strings.every(s => Math.abs(s.a) > 0.1), 8, 'Summer, on a string'],
    namche: ['host', t => () => t.open > 0.9 && t.out === 1, 50, 'At any door'],
    ushuaia: ['serve', t => () => t.out === 1 && t.lit === 1, 60, 'Submarino'],
    reine: ['hoisted', t => () => t.up > 60, 70, 'A sheaf for the birds']
  };
  for (const [place, [key, look, steps, title]] of Object.entries(TRICKS))
    test(`the custom you can do yourself, and the slip about it (${place})`, async () => {
      const { page, faults, close } = await open(null, null, `?place=${place}`);
      await page.evaluate(fingers);
      const seen = await page.evaluate(async ([key, look, steps]) => {
        const v = Lumi.view(), t = Lumi.things().find(t => key in t && t.x > v.x && (t.wx ? t.wx(t.w) : t.x) < v.x + v.w && t.x < v.x + v.w * 1.1), changed = eval(look)(t);
        step(2); const [a, b, w, h] = t.spots ? t.spots[0].box : t.outline(), s = t.sheet;
        const spot = key === 'host' ? [480, 158, 0, 0] : key === 'strike' ? t.spots.at(-2).box : [a, b, w, h];
        tap(t.x + (t.flip ? -1 : 1) * (spot[0] + spot[2] / 2 - t.px * s.w) * t.k, t.y + (spot[1] + spot[3] / 2 - t.py * s.h) * t.k); step(steps);
        const ok = changed(); document.getElementById('noticeb').click();
        return [ok, document.querySelector('.slip h3').lastChild.textContent];
      }, [key, look.toString(), steps]);
      assert.deepEqual(seen, [true, title]);
      assert.deepEqual(faults, []);
      await close();
    });

  test('a tap on the sleeping knight brings the moonlight, and a tap beside him a shooting star', async () => {
    const { page, faults, close } = await open(null, null, '?place=zakopane');
    const seen = await page.evaluate(() => {
      const s = Lumi.scene(), at = [s.sky(900, 320), s.sky(900, 100), s.sky(300, 100)], m = {}, moon = () => (s.mood(m, 0, 0), m.moon[0]);
      const dark = moon(); Lumi.fire('knight', { x: 900, y: 320 }); step(60); const lit = moon(); step(260);
      return { at, brighter: lit > dark * 1.3, after: moon() === dark };
    });
    assert.deepEqual(seen, { at: ['knight', 'star', 'star'], brighter: true, after: true });
    assert.deepEqual(faults, []);
    await close();
  });

  test('the speed readout shows when asked for', async () => {
    const { page, faults, close } = await open(null, null, '?place=inari&speed');
    await page.evaluate(() => step(62));
    assert.match(await page.locator('#speed').textContent(), /^\d+ frames a second/);
    assert.deepEqual(faults, []);
    await close();
  });

  test('the sticker is on every notice board, above the slips, and can be saved', async () => {
    const { page, faults, close } = await open(null, null, '?place=reine');
    const seen = await page.evaluate(() => {
      const $ = id => document.getElementById(id);
      $('noticeb').click();
      const [sticker, first] = [$('pic'), document.querySelector('.slip')].map(e => e.getBoundingClientRect()), room = $('slips').getBoundingClientRect();
      return { above: sticker.bottom <= first.top, whole: sticker.top >= room.top, shows: room.bottom - first.top };
    });
    assert.ok(seen.above && seen.whole, 'the sticker is at the top');
    assert.ok(seen.shows > 60, `and ${Math.round(seen.shows)} points of the first slip show under it on a phone`);
    const [file] = await Promise.all([page.waitForEvent('download'), page.locator('#keep').click()]);
    assert.equal(file.suggestedFilename(), 'lumi-reine-sticker.png');
    await page.waitForFunction(() => /^Saved/.test(document.getElementById('sm').textContent), null, { polling: 20 });
    assert.deepEqual(faults, []);
    await close();
  });

  for (const [id, part, title] of [['suzdal', 'mail', 'Why the mailbox has a picture on it'], ['wengen', 'post', 'Yellow, please'], ['ilulissat', 'post', 'The big mailbox has moved'], ['khovsgol', 'parcel', 'Your parcel is here']])
    test(`in ${id} a tap on the ${part === 'parcel' ? 'parcel' : 'mailbox'} shakes it and brings its slip to the top`, async () => {
      const { page, faults, close } = await open(null, null, `?place=${id}`);
      await page.evaluate(fingers);
      const did = await page.evaluate(part => {
        const t = Lumi.things().find(t => t.sheet === Lumi.scene().parts[part]), [, top, , high] = t.outline(), snow = () => t.mask.d.reduce((a, b) => a + b, 0), before = snow();
        tap(t.x, t.y + (top + high * 0.45 - t.sheet.h) * t.k); wait(4);
        document.getElementById('noticeb').click();
        return { fell: snow() < before, first: document.querySelector('.slip h3').lastChild.textContent };
      }, part);
      assert.deepEqual(did, { fell: true, first: title });
      assert.deepEqual(faults, []);
      await close();
    });

  test('snow that comes down off a tree never comes off a mailbox', async () => {
    const { page, faults, close } = await open(null, null, '?place=wengen'); // its mailbox stands back among the trees
    const shaken = await page.evaluate(async () => {
      const { sift } = await import('./kit/trees.js'), all = Lumi.things(), box = all.find(t => t.sheet === Lumi.scene().parts.post); let n = 0;
      box.shake = () => n++; for (let i = 0; i < 100; i++) sift(all);
      return n;
    });
    assert.equal(shaken, 0);
    assert.deepEqual(faults, []);
    await close();
  });

  test('a page from before the sticker moved loses its dead button and opens its board, and a new page never asks for an old script or old styles', async () => {
    const { page, faults, close } = await open();
    await page.route(/\/\?place=/, async r => {
      const old = await r.fetch();
      await r.fulfill({ response: old, body: (await old.text()).replace('<button id="noticeb">', '<button id="mailb">Mailbox</button><button id="noticeb">').replace('<dialog id="d"', '<dialog id="s"><div id="pic"></div></dialog><dialog id="d"').replace(/main\.js\?\d+/, 'main.js') });
    });
    await page.reload(); await ready(page);
    assert.deepEqual(await page.$$eval('nav button', all => all.map(b => b.id)), ['map', 'noticeb', 'clear']);
    await page.locator('#noticeb').click();
    assert.ok(await page.evaluate(() => document.getElementById('board').open && document.querySelector('#slips svg')), 'and its notice board opens, with the sticker');
    const now = await (await fetch(site.url)).text();
    for (const file of ['main.js', 'style.css', 'notices.css']) assert.match(now, new RegExp(`"${file.replace('.', '\\.')}\\?\\d+"`), `${file} has its number`);
    assert.deepEqual(faults, []);
    await close();
  });

  test('the map, the notice board and the About panel open and close', async () => {
    const { page, faults, close } = await open();
    for (const [button, panel, shut] of [['#map', '#d', '#go'], ['#noticeb', '#board', '#nx'], ['#logo', '#about', '#ax']]) {
      await page.evaluate(id => document.querySelector(id).click(), button);
      assert.equal(await page.locator(panel).evaluate(d => d.open), true, `${panel} should open`);
      await page.evaluate(id => document.querySelector(id).click(), shut);
      assert.equal(await page.locator(panel).evaluate(d => d.open), false, `${panel} should close`);
    }
    assert.deepEqual(faults, []);
    await close();
  });
});
