// Request logic shared by the local server (server.js) and the Vercel functions (api/).
const SERVICES = ['water', 'cr', 'office', 'spill', 'trash', 'restock', 'event', 'maint', 'other'];
const FLOORS = ['Ground floor', '2nd floor', '3rd floor', '4th floor', 'Outside / grounds'];

const str = (v, n) => String(v == null ? '' : v).trim().slice(0, n);

function newRef(list) {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let r;
  do { r = 'UA-' + Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(''); }
  while (list.some(x => x.id === r));
  return r;
}

// simple spam guard: at most 6 new requests per minute from one device
const recent = new Map();
function tooMany(ip) {
  const now = Date.now(), list = (recent.get(ip) || []).filter(t => now - t < 60000);
  list.push(now); recent.set(ip, list);
  return list.length > 6;
}

// route: 'list' | 'create' | 'action' | 'clear'.  Returns [httpStatus, data].
async function handle(store, { route, method, id, ids, body, ip }) {
  body = body || {};

  if (route === 'list' && method === 'GET') {
    const list = await store.load();
    return [200, ids ? list.filter(r => ids.split(',').includes(r.id)) : list];
  }

  if (route === 'list' && method === 'POST') {
    const r = {
      service: SERVICES.includes(body.service) ? body.service : 'other',
      building: str(body.building, 80), floor: FLOORS.includes(body.floor) ? body.floor : '',
      room: str(body.room, 40), dept: str(body.dept, 60), details: str(body.details, 200),
      urgency: body.urgency === 'urgent' ? 'urgent' : 'normal',
      name: str(body.name, 50), contact: str(body.contact, 30)
    };
    if (!r.building || !r.room || !r.name) return [400, { error: 'Please choose the building, type the room, and enter your name.' }];
    if (tooMany(ip || '')) return [429, { error: 'Too many requests from this device. Please wait a minute.' }];
    const list = await store.load();
    Object.assign(r, { id: newRef(list), status: 'pending', takenBy: '', createdAt: Date.now(), takenAt: 0, doneAt: 0 });
    list.unshift(r);
    await store.save(list.slice(0, 1000));
    return [201, r];
  }

  if (route === 'action' && method === 'POST') {
    if (!/^UA-[A-Z0-9]{4}$/.test(id || '')) return [404, { error: 'Request not found.' }];
    const list = await store.load();
    const r = list.find(x => x.id === id);
    if (!r) return [404, { error: 'Request not found.' }];
    const now = Date.now(), by = str(body.by, 40);
    if (body.action === 'take') {
      if (!by) return [400, { error: 'Type your name first.' }];
      if (r.status !== 'pending') return [409, { error: 'Someone already took this request.' }];
      Object.assign(r, { status: 'in_progress', takenBy: by, takenAt: now });
    } else if (body.action === 'done') {
      Object.assign(r, { status: 'done', doneAt: now });
    } else if (body.action === 'release') {
      Object.assign(r, { status: 'pending', takenBy: '', takenAt: 0, doneAt: 0 });
    } else return [400, { error: 'Unknown action.' }];
    await store.save(list);
    return [200, r];
  }

  if (route === 'clear' && method === 'POST') {
    const list = await store.load();
    await store.save(list.filter(r => r.status !== 'done'));
    return [200, { ok: true }];
  }

  return [405, { error: 'Not allowed.' }];
}

module.exports = { handle };
