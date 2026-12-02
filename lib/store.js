// Where requests are saved.
//  - On Vercel: Upstash Redis (add it in Vercel > Storage; the keys are set for you).
//  - On your laptop: data/requests.json
const fs = require('fs');
const path = require('path');

const KEY = 'ua4runners:requests';

function redisStore(url, token) {
  async function cmd(args) {
    const res = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    const data = await res.json();
    if (!res.ok || data.error) throw new Error('Database error: ' + (data.error || res.status));
    return data.result;
  }
  return {
    kind: 'redis',
    async load() { const v = await cmd(['GET', KEY]); return v ? JSON.parse(v) : []; },
    async save(list) { await cmd(['SET', KEY, JSON.stringify(list)]); }
  };
}

function fileStore(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return {
    kind: 'file',
    async load() { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return []; } },
    async save(list) { fs.writeFileSync(file, JSON.stringify(list, null, 2)); }
  };
}

function memoryStore() {
  let list = [];
  return { kind: 'memory', async load() { return list; }, async save(l) { list = l; } };
}

let store = null;
function getStore() {
  if (store) return store;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) store = redisStore(url, token);
  else if (process.env.VERCEL) {
    console.warn('No Upstash Redis keys found: requests are kept in memory only and will be lost. Add Upstash Redis in Vercel > Storage.');
    store = memoryStore();
  } else store = fileStore(path.join(__dirname, '..', 'data', 'requests.json'));
  return store;
}

module.exports = { getStore };
