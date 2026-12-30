// Writes the list of files that Lumi keeps for when there is no connection into web/sw.js. Run it after any change in web/.
//   npm run keep
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = new URL('../web/', import.meta.url);
// Everything the page itself asks for. The sharing picture and the licenses are for others
const wanted = file => /\.(js|css|html|woff2|svg|png)$/.test(file) && file !== 'sw.js';

export function upToDate(web = here) {
  const files = readdirSync(web, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(wanted).sort();
  const list = files.map(f => `  '${f}': '${createHash('sha256').update(readFileSync(new URL(f, web))).digest('base64')}'`);
  return readFileSync(new URL('sw.js', web), 'utf8').replace(/const FILES = \{[^}]*\};/, `const FILES = {\n${list.join(',\n')}\n};`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(new URL('sw.js', here), upToDate());
