import http from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { projects } from '../src/catalog.js';
import { contactEnabled as isContactEnabled, sendEnquiry } from '../lib/contact.mjs';
import { pageHTML } from '../lib/page-html.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm'
};

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

export function createPortfolioServer(env = process.env) {
  const contactEnabled = isContactEnabled(env);
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const pathname = decodeURIComponent(url.pathname);
      if (pathname === '/api/config' && req.method === 'GET') return json(res, 200, { contactEnabled });
      if (pathname === '/api/contact' && req.method === 'POST') {
        if (!contactEnabled) return json(res, 503, { error: 'Email delivery is not configured.' });
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 16000) return json(res, 413, { error: 'Enquiry is too long.' });
        }
        let input;
        try { input = JSON.parse(body); } catch { return json(res, 400, { error: 'Invalid enquiry.' }); }
        const { status, body: result } = await sendEnquiry(input, env);
        return json(res, status, result);
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Method not supported.' });

      const slug = pathname.replace(/\/$/, '').startsWith('/work/') ? pathname.replace(/\/$/, '').slice(6) : '';
      const project = projects.find((item) => item.slug === slug);
      if (pathname === '/' || project || (!pathname.startsWith('/assets/') && !pathname.startsWith('/src/'))) {
        const status = pathname === '/' || project ? 200 : 404;
        const template = await readFile(path.join(root, 'index.html'), 'utf8');
        const html = pageHTML(template, project, env.SITE_URL, status === 404);
        res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end(req.method === 'HEAD' ? undefined : html);
      }
      const folder = pathname.startsWith('/assets/') ? path.join(root, 'public') : root;
      const filename = path.resolve(folder, '.' + pathname);
      if (!filename.startsWith(folder + path.sep)) return json(res, 404, { error: 'Not found.' });
      let info;
      try { info = await stat(filename); } catch { return json(res, 404, { error: 'Not found.' }); }
      if (!info.isFile()) return json(res, 404, { error: 'Not found.' });
      const headers = { 'Content-Type': types[path.extname(filename)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
      let start = 0, end = info.size - 1, status = 200;
      if (req.headers.range) {
        const match = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
        if (!match || Number(match[1]) >= info.size) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + info.size });
          return res.end();
        }
        start = Number(match[1]);
        end = match[2] ? Math.min(Number(match[2]), end) : end;
        if (end < start) { res.writeHead(416, { 'Content-Range': 'bytes */' + info.size }); return res.end(); }
        status = 206;
        headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + info.size;
      }
      headers['Content-Length'] = end - start + 1;
      res.writeHead(status, headers);
      if (req.method === 'HEAD') return res.end();
      createReadStream(filename, { start, end }).pipe(res);
    } catch {
      if (!res.headersSent) json(res, 500, { error: 'Unable to complete request.' });
      else res.end();
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT || 3000);
  createPortfolioServer().listen(port, () => console.log('Portfolio running at http://localhost:' + port));
}
