// Small static server with gzip and byte ranges, so local weights are close to a real host. Not a command.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';

const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', avif: 'image/avif', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', ico: 'image/x-icon', woff2: 'font/woff2', mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', ogg: 'audio/ogg', txt: 'text/plain; charset=utf-8', md: 'text/plain; charset=utf-8', xml: 'application/xml' };

/** Serves a folder on 127.0.0.1 only. Port 0 picks a free one. Returns { url, unref, close }. */
export function serve(dir, port = 0) {
  const root = path.resolve(dir);
  const server = http.createServer((req, res) => {
    let p;
    try { p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)); } catch { res.writeHead(400); return res.end(); }
    if (p !== root && !p.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
    else if (!fs.existsSync(p) && fs.existsSync(p + '.html')) p += '.html';
    if (!fs.existsSync(p)) {
      // Like a real host: the site's own 404.html, or the homepage when a _redirects file sends everything there.
      const rules = path.join(root, '_redirects'), own = path.join(root, '404.html'), all = fs.existsSync(rules) && /^\s*\/\*\s+\/(index\.html)?\s+200\b/m.test(fs.readFileSync(rules, 'utf8')), page = all ? path.join(root, 'index.html') : own;
      if (fs.existsSync(page)) { res.writeHead(all ? 200 : 404, { 'content-type': TYPES.html }); return res.end(fs.readFileSync(page)); }
      res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('not found');
    }
    const type = TYPES[path.extname(p).slice(1).toLowerCase()] || 'application/octet-stream', size = fs.statSync(p).size;
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (range && +range[1] < size) {
      const a = +range[1], b = Math.min(range[2] ? +range[2] : size - 1, size - 1);
      res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 });
      return fs.createReadStream(p, { start: a, end: b }).pipe(res);
    }
    if (/^text|json|svg|xml/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      const body = zlib.gzipSync(fs.readFileSync(p));
      res.writeHead(200, { 'content-type': type, 'content-encoding': 'gzip', 'content-length': body.length, vary: 'accept-encoding' });
      return res.end(body);
    }
    res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size });
    fs.createReadStream(p).pipe(res);
  });
  return new Promise((ok, no) => { server.once('error', no); server.listen(port, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}/`, unref: () => server.unref(), close: () => { server.closeAllConnections?.(); server.close(); } })); });
}
