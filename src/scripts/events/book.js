// The Event Book: which events the visitor has seen on each world. It is a list, not a log: an event counts once,
// the first time it runs on screen. Saved in localStorage 'sv-evbook' as { s: { 'earth:meteor shower': time, ... } }.
//
// Each world hands in its own list (the city its EVENTS, the Moon and Mars the names in worlds/evnames.js), so the
// book always shows every event the site has, seen ones by name and the rest as ??? with only their kind showing.
const KEY = 'sv-evbook';
const rd = () => { try { const b = JSON.parse(localStorage.getItem(KEY) || '{}'); return b && b.s ? b : { s: {} } } catch { return { s: {} } } };
let B = rd();
const subs = new Set();
// true the first time this event is seen
export function mark(w, k) {
  const id = w + ':' + k; if (B.s[id]) return false;
  B = rd(); B.s[id] = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(B)) } catch {}
  subs.forEach(f => f(w, k)); return true;
}
export const seen = (w, k) => !!B.s[w + ':' + k];
export const total = () => Object.keys(B.s).length;
export const worlds = () => new Set(Object.keys(B.s).map(id => id.split(':')[0]));
export const on = fn => { subs.add(fn); return () => subs.delete(fn) };

// Variants of the stories (events/story.js): one pick of cast, place and ending. Kept in their own key,
// 'sv-evvar' = { earth: ['lost kitten#1.0.2', ...] }, because there can be thousands.
const VKEY = 'sv-evvar';
const rdv = () => { try { const v = JSON.parse(localStorage.getItem(VKEY) || '{}'); return v && typeof v === 'object' ? v : {} } catch { return {} } };
let V = rdv(), VS = null;
const vset = () => VS || (VS = new Set(Object.entries(V).flatMap(([w, l]) => (l || []).map(id => w + ':' + id))));
export const varSeen = (w, id) => vset().has(w + ':' + id);
export const varCount = w => (V[w] || []).length;
export function markVar(w, id) {
  if (varSeen(w, id)) return false;
  V = rdv(); (V[w] || (V[w] = [])).push(id); VS = null;
  try { localStorage.setItem(VKEY, JSON.stringify(V)) } catch {}
  return true;
}

// the kinds an unseen event shows instead of its name
export const KIND = {
  sp: ['🪐', 'spaceport'], pad: ['🚀', 'launch pad'], mrt: ['🚇', 'rail'], sky: ['☄️', 'from the sky'],
  crowd: ['🎪', 'crowds'], city: ['🏙️', 'city life'], moon: ['🌕', 'luna-1'], mars: ['🔴', 'mars-1'],
  wx: ['⛈️', 'weather'], road: ['🛣️', 'roads'], help: ['🚑', 'emergencies'], cal: ['📅', 'calendar'], food: ['🍜', 'food'], work: ['💼', 'work'], kids: ['🧒', 'families'], pets: ['🐾', 'animals'],
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// draws the book into el, with head (HTML, e.g. the campaigns) over the list. tabs: [{ w, icon, name, list: [{ k, n, kind, i? }], vt? (variants in all) }]. Long lists draw 60 rows at a time
// and add the next 60 as the visitor scrolls near the end, so even a list of thousands opens at once.
export function render(el, tabs, cur, head = '') {
  cur = tabs.find(t => t.w === cur) ? cur : tabs[0].w;
  const t = tabs.find(x => x.w === cur), got = t.list.filter(e => seen(t.w, e.k)).length;
  const all = tabs.reduce((a, x) => a + x.list.length, 0), allGot = tabs.reduce((a, x) => a + x.list.filter(e => seen(x.w, e.k)).length, 0);
  el.innerHTML = `<div class="eb-tabs" role="tablist">${tabs.map(x => `<button type="button" role="tab" data-eb="${x.w}" aria-selected="${x.w === cur}">${x.icon} ${esc(x.name)}<small>${x.list.filter(e => seen(x.w, e.k)).length}/${x.list.length}</small></button>`).join('')}</div>${head}
<div class="eb-sum"><span>${got} of ${t.list.length} seen here · ${allGot}/${all} in all${t.vt ? ` · <b title="one pick of cast, place and ending">${varCount(t.w).toLocaleString('en')}/${t.vt.toLocaleString('en')} variants</b>` : ''}</span><i style="--p:${t.list.length ? got / t.list.length : 0}"></i></div>
<ol class="eb-list" role="tabpanel"></ol>`;
  const ol = el.querySelector('.eb-list');
  // seen first, newest first, then the rest
  const rows = [...t.list].sort((a, b) => (B.s[t.w + ':' + b.k] || 0) - (B.s[t.w + ':' + a.k] || 0));
  let n = 0;
  const more = () => {
    const end = Math.min(rows.length, n + 60), h = [];
    for (; n < end; n++) {
      const e = rows[n], ok = seen(t.w, e.k), kd = KIND[e.kind] || KIND.city;
      h.push(ok ? `<li class="on"><span>${e.i || kd[0]}</span><b>${esc(e.n)}</b><small>${kd[1]}</small></li>` : `<li><span>❔</span><b>???</b><small>${kd[1]}</small></li>`);
    }
    ol.insertAdjacentHTML('beforeend', h.join(''));
  };
  more();
  ol.onscroll = () => { if (n < rows.length && ol.scrollTop + ol.clientHeight > ol.scrollHeight - 120) more() };
  el.querySelectorAll('[data-eb]').forEach(b => b.onclick = () => render(el, tabs, b.dataset.eb, head));
}
