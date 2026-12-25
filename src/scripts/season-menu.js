// The small season button in the bar at the top, only there while a theme or a special day is on. It says which look this
// device shows, lets the visitor try the others, turns the drifting pieces off and gives an address for this look.
// It also starts season-air.js, so the page itself never waits for any of this.
import { EDITIONS, album, iconOf, nameOf, pickLook } from './season.js';
import { NAMES, airOf } from './season-looks.js';
import air from './season-air.js';

const OFF = 'sv-air', isOff = () => { try { return localStorage.getItem(OFF) === '0' } catch { return false } };
let cur = null, opt = {}, box = null, stop = null, was = '';
const h = (tag, cls, text = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = text; return e };

function blow() {
  const s = cur.season, list = isOff() ? [] : airOf(s, cur.ed), key = JSON.stringify([list, cur.plan.level]); if (key === was) return;
  was = key; if (stop) stop(); stop = air(list, { reduce: opt.reduce, strength: s.main ? cur.plan.level : 2 });
}
async function share(b, id, n) {
  const url = `${location.origin}${location.pathname}#season-${id}-${n}`, say = t => { b.textContent = t; clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = 'share this look' }, 2600) };
  try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ url }); await navigator.clipboard.writeText(url); say('address copied') } catch (e) { if (!e || e.name !== 'AbortError') say('could not copy it') }
}
// one theme of today: ‹ its look ›, and a mark for every look whose game was finished
function row(id) {
  const n = cur.ed[id], all = EDITIONS[id], got = album(id), e = h('div', 'szm-r'), at = h('div', 'szm-n'), step = d => pickLook(id, (n - 1 + d + all) % all + 1);
  at.append(h('b', '', NAMES[id][n - 1]), h('span', '', `${nameOf(id)}, look ${n} of ${all}`)); at.setAttribute('aria-live', 'polite');
  const [l, r] = [['‹', 'Previous look', -1], ['›', 'Next look', 1]].map(([t, a, d]) => { const b = h('button', 'szm-a', t); b.type = 'button'; b.dataset.k = id + d; b.setAttribute('aria-label', `${a} for ${nameOf(id)}`); b.onclick = () => step(d); return b });
  const dots = h('div', 'szm-d'); for (let i = 1; i <= all; i++) { const m = h('i', (got.includes(i) ? 'on' : '') + (i === n ? ' at' : '')); dots.append(m) } dots.append(h('span', '', `${got.length} of ${all} in your album`));
  const sh = h('button', 'szm-s', 'share this look'); sh.type = 'button'; sh.onclick = () => share(sh, id, n);
  e.append(l, at, r, dots, sh); return e;
}
function paint() {
  const [btn, pop] = box, s = cur.season, ids = [s.main, s.second].filter(Boolean), one = ids[0] || s.special[0], focus = document.activeElement && pop.contains(document.activeElement) && document.activeElement.dataset.k;
  btn.textContent = one === 'merdeka' ? '' : iconOf(one); if (one === 'merdeka') btn.append(h('i', 'szm-f')); /* Windows shows the flag emoji as two letters */ btn.title = nameOf(one) + ': the look of today'; btn.setAttribute('aria-label', `Season: ${ids.length ? ids.map(nameOf).join(' and ') : nameOf(one)}`);
  const t = h('label', 'szm-t'), c = h('input'); c.type = 'checkbox'; c.checked = !isOff(); c.dataset.k = 'air'; c.onchange = () => { try { c.checked ? localStorage.removeItem(OFF) : localStorage.setItem(OFF, '0') } catch {} blow() }; t.append(c, h('span', '', 'pieces drifting over the page'));
  pop.replaceChildren(...(ids.length ? ids.map(row) : [h('b', 'szm-o', nameOf(one))]), t, ...(ids.length ? [h('p', '', 'Your device gets another look every year. Finish a game of the season to keep its look in the album.')] : []));
  if (focus) { const f = pop.querySelector(`[data-k="${focus}"]`); if (f) f.focus({ preventScroll: true }) }
}
function build() {
  const at = document.getElementById('tog'); if (!at) return null;
  const btn = h('button', 'szm-b'), pop = h('div', 'szm'); btn.type = 'button'; btn.id = 'szB'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'szM'); pop.id = 'szM'; pop.hidden = true; pop.setAttribute('role', 'group'); pop.setAttribute('aria-label', 'season'); at.before(btn); btn.closest('nav').append(pop);
  const show = v => { pop.hidden = !v; btn.setAttribute('aria-expanded', String(v)) }; btn.onclick = () => show(pop.hidden);
  document.addEventListener('pointerdown', e => { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) show(false) }); addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { const f = pop.contains(document.activeElement); show(false); if (f) btn.focus() } });
  return [btn, pop];
}
export default function menu(c, o) {
  cur = c; opt = o; const on = !!(c.season.main || c.season.special.length);
  if (on && (box || (box = build()))) paint(); else if (box) { box.forEach(e => e.remove()); box = null }
  blow();
}

const CSS = `.sza{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9}.sza.q{position:absolute;z-index:0}.sza-p{position:absolute;height:16px;pointer-events:none;z-index:4}#grid .card:has(>.sza-p){position:relative}
.szm-b{width:40px;height:40px;flex:none;border:1px solid var(--line);border-radius:10px;background:var(--panel);font-size:18px;line-height:1;cursor:pointer;padding:0;display:grid;place-items:center}.szm-b:hover,.szm-b[aria-expanded=true]{border-color:var(--ac)}
.szm{position:absolute;right:max(16px,calc((100vw - 1180px)/2));top:76px;width:min(320px,calc(100vw - 32px));padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--bg);color:var(--tx);box-shadow:0 18px 40px -18px #0008;font:13px/1.45 var(--mono)}.szm[hidden]{display:none}.szm-f{width:20px;height:14px;background:linear-gradient(#dc2626 50%,#fff 50%);box-shadow:0 0 0 1px var(--line)}body:has(#szP) .szm{top:124px}body:has(.szm:not([hidden])) .dock{visibility:hidden}
.szm-r{display:grid;grid-template-columns:44px 1fr 44px;gap:8px;align-items:center;padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid var(--line)}.szm-n{text-align:center;min-width:0}.szm-n b{display:block;font:700 15px/1.3 var(--sans)}.szm-n span{display:block;color:var(--mu);font-size:12px;text-wrap:balance}
.szm-a{width:44px;height:44px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:inherit;font-size:20px;line-height:1;cursor:pointer}.szm-a:hover{border-color:var(--ac)}
.szm-d{grid-column:1/-1;display:flex;align-items:center;gap:6px}.szm-d i{width:12px;height:12px;border:2px solid var(--line);border-radius:3px}.szm-d i.at{border-color:var(--tx)}.szm-d i.on{background:var(--ac);border-color:var(--ac)}.szm-d span{margin-left:auto;color:var(--mu);font-size:12px}
.szm-s{grid-column:1/-1;height:44px;border:1px solid var(--line);border-radius:10px;background:none;color:inherit;font:600 13px var(--mono);cursor:pointer}.szm-s:hover{border-color:var(--ac)}
.szm-t{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}.szm-t input{width:20px;height:20px;margin:0;accent-color:var(--ac)}.szm p{margin:6px 0 0;color:var(--mu);font-size:12px}.szm-o{display:block;font:700 15px/1.3 var(--sans);margin-bottom:4px}
.szm-b:focus-visible,.szm button:focus-visible,.szm input:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
/* room for one more button in the bar */
@media (min-width:861px) and (max-width:1180px){nav .wrap:has(.szm-b){gap:14px}nav .r:has(.szm-b){gap:7px}}@media (min-width:861px) and (max-width:900px){nav .wrap:has(.szm-b) ul{gap:11px}}
@media (max-width:400px){nav .wrap:has(.szm-b){gap:6px}nav .r:has(.szm-b){gap:6px}nav .wrap:has(.szm-b) .logo{font-size:13px}nav .r:has(.szm-b) .btn.s{padding:0 8px;font-size:12px}.szm-b{width:36px}}@media (max-width:350px){nav .wrap:has(.szm-b) .logo b{display:none}}
@media print{.sza,.sza-p,.szm-b,.szm{display:none}}`;
{ const s = document.createElement('style'); s.id = 'szm-css'; s.textContent = CSS; document.head.append(s) }
