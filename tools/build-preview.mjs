// Creates a local, file-openable preview for environments without a shared localhost.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFile(path.join(root, name), 'utf8');
const assetBase = pathToFileURL(path.join(root, 'public', 'assets')).href;
let html = await read('index.html');
const css = await read('src/styles.css');
const catalog = (await read('src/catalog.js')).replace(/^export /gm, '');
const app = (await read('src/app.js'))
  .replace(/^import .*?;\r?\n/, '')
  .replace(/^const path = .*?;$/m, "const path = new URLSearchParams(location.search).has('project') ? '/work/' + new URLSearchParams(location.search).get('project') : '/';");
const navigation = `
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="/"]');
  if (!link) return;
  const href = link.getAttribute('href');
  event.preventDefault();
  if (href.startsWith('/work/')) location.href = 'preview.html?project=' + encodeURIComponent(href.slice(6));
  else if (href.startsWith('/#')) location.href = 'preview.html' + href.slice(1);
  else if (href === '/') location.href = 'preview.html';
});
`;
html = html.replace('<link rel="stylesheet" href="/src/styles.css">', '<style>' + css + '</style>')
  .replace('<script type="module" src="/src/app.js"></script>', '');
html = html.replace('</body>', '<script type="module">' + catalog + '\n' + app + '\n' + navigation + '</script></body>');
html = html.replaceAll('/assets/', assetBase + '/');
await writeFile(path.join(root, 'preview.html'), html);
console.log('Open ' + path.join(root, 'preview.html') + ' for the local preview.');
