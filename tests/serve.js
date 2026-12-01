// Tiny static server for the tests: serves the repo root, no dependencies.
// Text files are gzipped like the real host (Vercel) does, so Lighthouse speed numbers are realistic.
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.resolve(__dirname, '..'), port = +process.env.PORT || 4173;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.bin': 'application/octet-stream', '.webmanifest': 'application/manifest+json' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root)) { res.statusCode = 403; return res.end(); }
  fs.readFile(f, (e, d) => {
    if (e) { res.statusCode = 404; return res.end('not found'); }
    const ext = path.extname(f);
    res.setHeader('content-type', TYPES[ext] || 'application/octet-stream');
    if (/\.(html|js|json|css|svg)$/.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '')) {
      res.setHeader('content-encoding', 'gzip');
      return res.end(zlib.gzipSync(d));
    }
    res.end(d);
  });
}).listen(port, () => console.log('serving ' + root + ' on http://localhost:' + port));
