// Where requests are saved: Upstash Redis, connected in Vercel > Storage (the keys are added for you).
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

// Fallback when no database is connected: works, but requests are lost whenever Vercel restarts.
function memoryStore() {
  let list = [];
  return { kind: 'memory', async load() { return list; }, async save(l) { list = l; } };
}

let store = null;
function getStore() {
  if (store) return store;
  let url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  let token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    // Vercel lets you pick a custom prefix (e.g. STORAGE_REST_API_URL), so accept any prefix
    const urlKey = Object.keys(process.env).find(k => k.endsWith('_REST_API_URL') && process.env[k.replace(/_URL$/, '_TOKEN')]);
    if (urlKey) { url = process.env[urlKey]; token = process.env[urlKey.replace(/_URL$/, '_TOKEN')]; }
  }
  if (url && token) store = redisStore(url, token);
  else {
    console.warn('No Upstash Redis keys found: requests are kept in memory only. Connect Upstash Redis in Vercel > Storage.');
    store = memoryStore();
  }
  return store;
}

module.exports = { getStore };
