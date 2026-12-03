// Local server: serves the app and saves progress to progress.json next to this file.
// Run: node server.js   then open http://localhost:8000
// Only listens on 127.0.0.1, so other computers on the network can't read or change your progress.
// To use it from another device, put it behind `tailscale serve 8000` and run with
// ALLOW_HOST=<mac>.<tailnet>.ts.net so the proxied Host name is accepted.
const http = require('http');
const fs = require('fs');
const path = require('path');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const MAX_BODY = 5e6;

function createServer(root, file, allowHost) {
  return http.createServer((req, res) => {
    const send = (code, body, type = 'text/plain') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(body); };
    // Refuse other Host names so a web page using DNS rebinding can't reach this server.
    const host = (req.headers.host || '').toLowerCase();
    const ok = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) || (allowHost && host.replace(/:\d+$/, '') === allowHost.toLowerCase());
    if (!ok) return send(403, 'forbidden host');
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/progress') {
      if (req.method === 'GET') {
        fs.readFile(file, 'utf8', (err, text) => err && err.code === 'ENOENT' ? send(200, 'null', TYPES['.json'])
          : err ? send(500, String(err)) : send(200, text, TYPES['.json']));
      } else if (req.method === 'PUT') {
        let body = '';
        req.on('data', c => { body += c; if (body.length > MAX_BODY) req.destroy(); });
        req.on('end', () => {
          try { JSON.parse(body); } catch { return send(400, 'not JSON'); }
          // Write a temp file, then rename, so a crash mid-write never leaves a half-written progress.json.
          const tmp = file + '.tmp';
          fs.writeFile(tmp, body, err => err ? send(500, String(err))
            : fs.rename(tmp, file, err2 => err2 ? send(500, String(err2)) : send(204, '')));
        });
      } else send(405, 'method not allowed');
      return;
    }
    if (req.method !== 'GET') return send(405, 'method not allowed');
    let rel;
    try { rel = decodeURIComponent(url.pathname); } catch { return send(400, 'bad path'); }
    const target = path.join(root, rel === '/' ? 'index.html' : rel);
    if (!target.startsWith(root + path.sep)) return send(403, 'forbidden');
    fs.readFile(target, (err, data) => err ? send(404, 'not found') : send(200, data, TYPES[path.extname(target)] || 'application/octet-stream'));
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 8000;
  const file = path.join(__dirname, 'progress.json');
  const allowHost = process.env.ALLOW_HOST;
  createServer(__dirname, file, allowHost).listen(port, '127.0.0.1', () =>
    console.log(`Fluid Sim Trainer: http://localhost:${port}${allowHost ? `  and https://${allowHost}` : ''}  (saving to ${file})`));
}

module.exports = { createServer };
