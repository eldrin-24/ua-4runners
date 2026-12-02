// Shared lists for the request page and the 4Runner board.
const sv = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
const SERVICES = [
  ['water','Water refill','Refill or replace water gallons for dispensers in offices, faculty rooms and departments.','<path d="M12 2.5c3.5 4.4 6 7.7 6 11a6 6 0 0 1-12 0c0-3.3 2.5-6.6 6-11z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>'],
  ['cr','CR cleaning','Clean comfort rooms and fix wet floors or clogged sinks and toilets.','<path d="M5 11h14v2a7 7 0 0 1-14 0z"/><path d="M7 11V4h5v7"/><path d="M9 20l-1 2M15 20l1 2"/>'],
  ['office','Office / room cleaning','Sweep, mop and tidy offices, classrooms and function rooms.','<path d="M14 3l-4 9"/><path d="M6 12h10l2 9H4z"/><path d="M9 16v5M13 16v5"/>'],
  ['spill','Spill / urgent cleanup','Spilled drinks, broken glass or anything that needs a 4Runner right away.','<path d="M12 3L2 20h20z"/><path d="M12 10v4M12 17h.01"/>'],
  ['trash','Trash collection','Pick up full bins and segregated waste from your area.','<path d="M4 7h16M10 3h4M6 7l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>'],
  ['restock','Soap & tissue restock','Refill soap, tissue and hand towels in CRs and pantries.','<rect x="4" y="9" width="7" height="11" rx="2"/><path d="M6 9V6h3v3M8 4h3"/><circle cx="17" cy="14" r="4"/><circle cx="17" cy="14" r="1"/>'],
  ['event','Room & event setup','Arrange classrooms, move tables and chairs, prepare and clean up after events.','<path d="M4 10h16M6 10v9M18 10v9M8 6h8l2 4H6z"/>'],
  ['maint','Maintenance concern','Leaks, broken fixtures or lights. The 4Runner forwards it to the Maintenance Office.','<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'],
  ['other','Other help','Any other utility task. Describe it in the details.','<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>']
];
const BLDGS = [['Main campus',['Garcia Building','Puno Building','Puno Annex Building','Ryan Building','Ryan Annex Building','TSIRU Building','Cruz Building','Benedictine Building','Aniceto Building','Galang Building','Serrano Building','Guerrero Building','Ramos Building (Grade School)','Franco Building','ASF Building','DSF Building']],['Other facilities',['University Library','University Auditorium','University Chapel','Alumni Building','Nutrition Building','Domus Mariae International Center (UA Hotel)','Multi-Purpose Hall','Junior High School Building','Senior High School Building','Archbishop Oscar V. Cruz Museum and Archives']]];
const FLOORS = ['Ground floor','2nd floor','3rd floor','4th floor','Outside / grounds'];
const DEPTS = ['Student (no office)','Registrar','Accounting / Cashier','Admissions','Guidance Office','Library','Clinic','Student Affairs','Campus Ministry','College of Nursing','College of Business & Accountancy','College of Engineering & Architecture','College of Computer Studies','College of Arts & Sciences','College of Education','College of Hospitality & Tourism','Senior High School','Junior High School','Grade School','Faculty Room','Other'];

const $ = id => document.getElementById(id);
const svc = id => SERVICES.find(s => s[0] === id) || SERVICES[SERVICES.length - 1];
const short = b => (b || '').replace(/ Building| \(.*\)/g, '');
const place = r => short(r.building) + ', ' + r.floor + ', ' + (/^\d/.test(r.room) ? 'Room ' + r.room : r.room);
function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
function ago(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60);
  return h < 24 ? h + (h === 1 ? ' hr ago' : ' hrs ago') : new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
// api(path)            GET
// api(path, body)      POST
// api(path, body, pin) with the 4Runner board PIN (body may be null for GET)
async function api(path, body, pin) {
  if (location.protocol === 'file:') throw new Error('This page was opened as a file. Run start.bat, then open http://localhost:3000 instead.');
  const headers = {};
  if (pin) headers['X-Board-Pin'] = pin;
  const opts = body ? { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store', headers };
  let res;
  try { res = await fetch(path, opts); }
  catch (e) { throw new Error('Cannot reach the 4Runner server. Make sure start.bat is running and you opened the address it shows.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const err = new Error(data.error || 'Something went wrong. Please try again.'); err.status = res.status; err.needPin = !!data.needPin; throw err; }
  return data;
}
