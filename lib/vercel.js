// Turns a Vercel function call into a call to lib/core.js
const { handle } = require('./core');
const { getStore } = require('./store');

module.exports = route => async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    const q = req.query || {};
    // the request id comes from the path (/api/requests/UA-XXXX); read it from the URL
    // because Vercel does not always fill req.query for [id].js in non-Next projects
    const url = new URL(req.url || '/', 'http://x');
    const fromPath = (/^\/api\/requests\/([^/]+)\/?$/.exec(url.pathname) || [])[1];
    const id = q.id || (fromPath ? decodeURIComponent(fromPath) : undefined);
    const ids = q.ids || url.searchParams.get('ids') || undefined;
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const [status, data] = await handle(getStore(), { route, method: req.method, id, ids, body, ip, pin: req.headers['x-board-pin'] });
    res.status(status).json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server problem. Please try again.' });
  }
};
