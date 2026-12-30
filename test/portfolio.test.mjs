import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { projects, categories, featured, showreel, portrait } from '../src/catalog.js';
import { createPortfolioServer } from '../server.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('catalog entries have unique slugs, categories and existing media', async () => {
  assert.equal(new Set(projects.map((project) => project.slug)).size, projects.length);
  const ids = new Set(categories.map((category) => category.id));
  const media = [showreel, ...(portrait ? [portrait] : []), ...featured.map((slide) => slide.image)];
  for (const project of projects) {
    assert.ok(ids.has(project.category));
    assert.ok(project.title && project.description);
    media.push(project.cover, ...(project.images || []));
    if (project.video) media.push(project.video);
  }
  for (const slide of featured) assert.ok(projects.some((project) => project.slug === slide.slug));
  for (const file of media) await access(path.join(root, 'public', file));
});

test('pages, video ranges and unconfigured contact respond correctly', async () => {
  const server = createPortfolioServer({ SITE_URL: 'https://portfolio.example' });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    const home = await fetch(base);
    assert.equal(home.status, 200);
    assert.match(await home.text(), /https:\/\/portfolio\.example\/assets\//);
    const project = await fetch(base + '/work/' + projects[0].slug);
    assert.equal(project.status, 200);
    assert.match(await project.text(), /<title>Headphones Product Animation/);
    assert.equal((await fetch(base + '/missing-page')).status, 404);
    assert.equal((await fetch(base + '/work/missing-project')).status, 404);
    const range = await fetch(base + showreel, { headers: { Range: 'bytes=0-1023' } });
    assert.equal(range.status, 206);
    assert.equal((await range.arrayBuffer()).byteLength, 1024);
    assert.deepEqual(await (await fetch(base + '/api/config')).json(), { contactEnabled: false });
    const contact = await fetch(base + '/api/contact', { method: 'POST', body: '{}' });
    assert.equal(contact.status, 503);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
