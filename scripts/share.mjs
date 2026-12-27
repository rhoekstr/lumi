// Makes the page's still pictures again, from the icon's drawing and from the game itself:
//   node scripts/share.mjs
// web/icon.png is for phones that keep the page beside their apps, and web/share.jpg shows where the page is linked.
import { openBrowser } from './browser.mjs';
import { serve } from './serve.mjs';

const site = await serve('web'), browser = await openBrowser();
const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
if (!(await icon.goto(site.url + 'icon.svg')).ok()) throw Error('web/icon.svg is missing');
await icon.screenshot({ path: 'web/icon.png' });

const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const faults = [];
page.on('pageerror', e => faults.push(e.message));
page.on('response', r => r.status() >= 400 && faults.push(`${r.status()} ${r.url()}`));
await page.goto(site.url + '?place=inari&still');
await page.waitForFunction(() => window.Lumi);
await page.addStyleTag({ content: `
  header > :not(h1), #hint { display: none !important }
  h1 { position: fixed; left: 48px; top: 20px; font-size: 104px !important }` });
await page.evaluate(() => {
  const { x, w } = Lumi.view(), at = x + w * 0.46;
  const [low, middle, head] = [58, 42, 30].map((r, i) => Lumi.mk(at, 340 + i * 2, r));
  middle.on = low;
  Object.assign(head, { on: middle, dress: 1, hat: 0 });
});
await page.waitForTimeout(1500);
if (await page.locator('#fail').isVisible()) faults.push(await page.locator('#fail').textContent());
if (faults.length) throw Error(faults.join('\n')); // a bad picture never replaces a good one
await page.screenshot({ path: 'web/share.jpg', type: 'jpeg', quality: 84 });
await browser.close();
site.close();
