// UA 4Runners — local server for running on your laptop.
// Run:  node server.js   (or double-click start.bat)
// No packages to install. Requests are saved in data/requests.json.
// On Vercel this file is not used; the api/ folder is used instead.

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { handle } = require('./lib/core');
const { getStore } = require('./lib/store');

const PORT = Number(process.env.PORT) || 3000;
const PUB = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

function readBody(req) {
  return new Promise(ok => {
    let d = '';
    req.on('data', c => { d += c; if (d.length > 20000) req.destroy(); });
    req.on('end', () => { try { ok(JSON.parse(d || '{}')); } catch (e) { ok({}); } });
  });
}

function routeOf(p) {
  if (p === '/api/requests') return { route: 'list' };
  const m = /^\/api\/requests\/([^/]+)$/.exec(p);
  if (m) return { route: 'action', id: decodeURIComponent(m[1]) };
  if (p === '/api/clear-done') return { route: 'clear' };
  return null;
}

function serveFile(res, pathname) {
  let p = decodeURIComponent(pathname);
  if (p === '/') p = '/index.html';
  if (!path.extname(p)) p += '.html';           // /board -> /board.html (same as Vercel)
  const file = path.join(PUB, path.normalize(p));
  if (!file.startsWith(PUB)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) return serveFile(res, url.pathname);
  const r = routeOf(url.pathname);
  let status = 404, data = { error: 'Not found' };
  try {
    if (r) [status, data] = await handle(getStore(), { ...r, method: req.method, ids: url.searchParams.get('ids'), body: req.method === 'POST' ? await readBody(req) : {}, ip: req.socket.remoteAddress, pin: req.headers['x-board-pin'] });
  } catch (e) { status = 500; data = { error: 'Server problem. Please try again.' }; console.error(e); }
  if (req.method === 'POST' && status < 300) console.log(`[${r.route}] ${data.id || ''} ${data.status || ''}`);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
});

server.on('error', e => {
  if (e.code === 'EADDRINUSE') {
    console.log(`\n  UA 4Runners is ALREADY running on port ${PORT}.`);
    console.log(`  Just open http://localhost:${PORT} in your browser.`);
    console.log('  (If you want to restart it, close the other server window first.)\n');
  } else console.log('\n  Could not start the server:', e.message, '\n');
  process.exit(1);
});

server.listen(PORT, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log('\n  UA 4Runners is running!\n');
  console.log(`  On this laptop:   http://localhost:${PORT}`);
  console.log(`  4Runner board:    http://localhost:${PORT}/board`);
  ips.forEach(ip => console.log(`  On phones (same Wi-Fi):  http://${ip}:${PORT}   board: http://${ip}:${PORT}/board`));
  console.log('\n  Keep this window open. Press Ctrl+C to stop.\n');
});
