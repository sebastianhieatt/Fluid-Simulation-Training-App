// Self-check for server.js: progress round-trip, bad JSON rejected, no escaping the app folder.
// Run: node test/check-server.js
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { createServer } = require(path.join(__dirname, '..', 'server.js'));

const root = path.join(__dirname, '..');
// fetch can't set Host, so use http.get to send a chosen Host header.
const statusFor = (srv, host) => new Promise((ok, fail) =>
  http.get({ port: srv.address().port, host: '127.0.0.1', path: '/', headers: { Host: host } }, r => { r.resume(); ok(r.statusCode); }).on('error', fail));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fluid-'));
const file = path.join(dir, 'progress.json');
const server = createServer(root, file).listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.strictEqual(await (await fetch(base + '/progress')).json(), null, 'no file yet: null');
    const data = { lessons: { a: { best: 1 } }, projects: { p2d: { deadline: '2027-01-10' } } };
    assert.strictEqual((await fetch(base + '/progress', { method: 'PUT', body: JSON.stringify(data) })).status, 204);
    assert.deepStrictEqual(JSON.parse(fs.readFileSync(file, 'utf8')), data, 'written to disk');
    assert.deepStrictEqual(await (await fetch(base + '/progress')).json(), data, 'read back');
    assert.strictEqual((await fetch(base + '/progress', { method: 'PUT', body: '{oops' })).status, 400);
    assert.deepStrictEqual(JSON.parse(fs.readFileSync(file, 'utf8')), data, 'bad JSON leaves the file alone');
    const page = await fetch(base + '/');
    assert(page.status === 200 && page.headers.get('content-type') === 'text/html');
    assert.strictEqual((await fetch(base + '/..%2f..%2f..%2fetc%2fpasswd')).status, 403, 'path traversal blocked');
    assert.strictEqual((await fetch(base + '/nope.js')).status, 404);
    const ts = 'mac.example.ts.net';
    assert.strictEqual(await statusFor(server, ts), 403, 'tailnet host refused without ALLOW_HOST');
    const tsServer = createServer(root, file, ts).listen(0, '127.0.0.1');
    await new Promise(r => tsServer.once('listening', r));
    assert.strictEqual(await statusFor(tsServer, ts), 200, 'ALLOW_HOST accepted');
    assert.strictEqual(await statusFor(tsServer, ts + ':443'), 200, 'ALLOW_HOST with port accepted');
    assert.strictEqual(await statusFor(tsServer, 'evil.com'), 403, 'other hosts still refused');
    tsServer.close();
    console.log('PASS');
  } catch (e) { console.error(e); process.exitCode = 1; }
  server.close(); fs.rmSync(dir, { recursive: true });
});
