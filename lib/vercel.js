// Turns a Vercel function call into a call to lib/core.js
const { handle } = require('./core');
const { getStore } = require('./store');

module.exports = route => async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    const q = req.query || {};
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const [status, data] = await handle(getStore(), { route, method: req.method, id: q.id, ids: q.ids, body, ip, pin: req.headers['x-board-pin'] });
    res.status(status).json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server problem. Please try again.' });
  }
};
