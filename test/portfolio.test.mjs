import test from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { projects, categories, featured, showreel, portrait } from '../src/catalog.js';
import { createPortfolioServer } from '../tools/local-server.mjs';
import { sendEnquiry } from '../lib/contact.mjs';
import { pageHTML } from '../lib/page-html.mjs';
import configHandler from '../api/config.mjs';
import contactHandler from '../api/contact.mjs';
import { readFile } from 'node:fs/promises';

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

test('Vercel handlers and shared enquiry delivery return explicit responses', async () => {
  const config = await configHandler.fetch(new Request('https://example.test/api/config'));
  assert.equal(config.status, 200);
  assert.equal(typeof (await config.json()).contactEnabled, 'boolean');
  const bad = await contactHandler.fetch(new Request('https://example.test/api/contact', { method: 'POST', body: '{' }));
  assert.equal(bad.status, 400);
  let sent;
  const result = await sendEnquiry(
    { name: 'Test Visitor', email: 'visitor@example.test', type: '3D Product Animation', description: 'A test enquiry.' },
    { RESEND_API_KEY: 'test', CONTACT_FROM: 'portfolio@example.test' },
    async (_url, options) => { sent = JSON.parse(options.body); return { ok: true }; }
  );
  assert.equal(result.status, 200);
  assert.equal(sent.reply_to, 'visitor@example.test');
  assert.equal((await sendEnquiry({}, {})).status, 503);
});

test('static project metadata uses the supplied public origin', async () => {
  const template = await readFile(path.join(root, 'index.html'), 'utf8');
  const html = pageHTML(template, projects[0], 'https://portfolio.example');
  assert.match(html, /<title>Headphones Product Animation/);
  assert.match(html, /https:\/\/portfolio\.example\/assets\//);
  assert.match(html, /https:\/\/portfolio\.example\/work\/headphones-product-animation/);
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
