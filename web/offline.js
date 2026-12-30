// Keeps Lumi on this device, so that it opens with no connection, and helps a page whose files do not fit each other.
// index.html loads this before main.js and apart from it, so that it still works when nothing else does
const asked = new URLSearchParams(location.search);

// `sw.js` does the keeping, in the background
async function keepForLater() {
  const { serviceWorker: shelf, connection } = navigator;
  if (!shelf || (connection?.saveData && !shelf.controller)) return; // whoever saves data gets only what they open
  // A newer version takes over once it is all there and this page has had time to load. It shows the next time a page opens
  try {
    const kept = await shelf.register('sw.js', { updateViaCache: 'none' }),
      go = () => kept.waiting?.postMessage('go'),
      watch = () => kept.installing?.addEventListener('statechange', go);
    kept.addEventListener('updatefound', watch);
    watch();
    go();
  } catch {} // it plays all the same, as long as there is a connection
}
if (!asked.has('still') && (location.protocol === 'https:' || asked.has('offline')))
  addEventListener('load', () => setTimeout(keepForLater, 3000)); // later, so that it does not hold up the first picture

// Just after an update a browser can hold old files next to new ones, which then ask each other for things that are not
// there. Fetching them all again and starting over puts that right. Once only, or a real mistake would never stop, and
// not at all in a browser that does not say whether this is the second time
export async function startAfresh(address = location.href) {
  if ((performance.getEntriesByType('navigation')[0]?.type ?? 'reload') === 'reload') return;
  const files = performance.getEntriesByType('resource').filter(f => /\.js(\?|$)/.test(f.name));
  try {
    await Promise.all(files.map(f => fetch(f.name, { cache: 'reload' })));
    await (await navigator.serviceWorker?.getRegistration().catch(() => {}))?.unregister(); // so the next page comes from the site
  } catch {
    if (!navigator.serviceWorker?.controller) return; // no connection. A kept copy stays, and may do better the second time
  }
  history.replaceState(null, '', address);
  location.reload();
  await new Promise(() => {}); // nothing more to do on this page
}
// main.js looks after the place. This is for when main.js itself never comes, or stops before it is done, which ends with
// window.Lumi. What a browser extension adds to the page is not ours
addEventListener(
  'error',
  async e => {
    const file = e.filename || e.target.src,
      ours = file
        ? file.startsWith(new URL('./', import.meta.url).href) && /\.js(\?|$)/.test(file)
        : e.error instanceof SyntaxError; // Safari names no file when one asks another for something that is not there
    if (window.Lumi || !ours) return;
    await startAfresh();
    document.body.classList.add('broken');
    document.getElementById('fail').hidden = false;
  },
  true // a file that never came says so only to those who listen this way
);
