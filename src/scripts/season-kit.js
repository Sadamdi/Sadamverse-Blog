// What the season packs (seasons/*.js) share: voxel pictures drawn as SVG, things hung on the network cable, a small object
// on the hero desk, a sign beside a button. No pack needs a picture file or three.js of its own.
import { lite } from './events/perf.js';
import { say, sfx } from './sfx.js';

export const still = c => c.reduce || lite();
// a voxel shape: [x, y, z, '#rrggbb'] in cube units, y up. box() fills one block of cubes
export const shape = fn => { const m = new Map(), add = (x, y, z, c) => m.set(x + ',' + y + ',' + z, [x, y, z, c]); fn(add, (x0, y0, z0, w, h, d, c) => { for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) add(x0 + x, y0 + y, z0 + z, c) }); return [...m.values()] };
// a flat picture as cubes: rows of letters, each letter a colour, d cubes deep
export const flat = (rows, pal, d = 2) => shape(add => rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) for (let z = 0; z < d; z++) add(x, rows.length - 1 - y, z, pal[ch]) })));
const tone = (hex, k) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
// the same three-quarter view as the section stickers, with their white edge
export function iso(pts, { edge = true } = {}) {
  const has = new Set(pts.map(p => p.slice(0, 3).join())), U = 10, P = ([x, y, z]) => [(x - z) * U * .87, (x + z) * U * .5 - y * U];
  let out = '', all = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const face = (q, c) => { const s = q.map(P); s.forEach(([a, b]) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b) }); const d = 'M' + s.map(a => a.map(n => +n.toFixed(1)).join(' ')).join('L') + 'Z'; all.push(d); out += `<path d="${d}" fill="${c}"/>` };
  for (const [x, y, z, c] of [...pts].sort((a, b) => a[0] + a[2] + a[1] - b[0] - b[2] - b[1])) {
    if (!has.has([x, y + 1, z].join())) face([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], tone(c, 1.12));
    if (!has.has([x, y, z + 1].join())) face([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], tone(c, .9));
    if (!has.has([x + 1, y, z].join())) face([[x + 1, y, z], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x + 1, y + 1, z]], tone(c, .7));
  }
  const pad = edge ? 9 : 1, w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2;
  return `<svg viewBox="${(x0 - pad).toFixed(1)} ${(y0 - pad).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" aria-hidden="true">${edge ? `<path d="${all.join('')}" fill="#fff" stroke="#fff" stroke-width="14" stroke-linejoin="round"/>` : ''}${out}</svg>`;
}

// a sticker of the season, tucked into the corner of the section's own sticker
// an edition past the first brings its own picture (season-looks.js), and the pack's own is left out
const things = new Map(), thing = c => { const t = c.look && c.look.thing; if (!t) return null; const k = t[0].join() + t[1][1] + t[1][2]; if (!things.has(k)) things.set(k, flat(...t, 3)); return things.get(k) };
// (.pts is the shape itself, for the stand in the 3D room, season-rooms.js)
export const sticker = pts => Object.assign(c => { const e = document.createElement('div'); e.className = 'szk-s'; e.innerHTML = iso(thing(c) || pts); c.el.append(e); return () => e.remove() }, { pts });

// things hung on the cable in Selected work, one at each of this theme's places out of 16. draw(i) gives the SVG.
// On a phone the cable runs straight down, so they stick out to its right.
// They sit inside the uncovered part of the cable, so each one comes into view as the plug passes it
export const hang = (draw, cls = '') => c => {
  let els = [];
  const place = () => {
    const cab = c.el._cable; if (!cab) return;
    if (!els.length) els = c.mine.map(i => { const e = document.createElement('i'); e.className = 'szk-h ' + cls; e.style.setProperty('--i', i); e.innerHTML = (c.look ? c.look.hang : draw)(i, c); cab.wire.append(e); return [e, i] });
    els.forEach(([e, i]) => { const [x, y] = cab.at((i + .5) / c.plan.cable.length); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` });
  };
  c.el.addEventListener('cabled', place); place();
  return () => { c.el.removeEventListener('cabled', place); els.forEach(([e]) => e.remove()) };
};

// the hero scene arrives on its own (hero-scene.js); fn gets its small API and returns how to undo
export const withHero = (fn) => c => {
  let off = null, gone = false; const cv = document.getElementById('scene');
  const go = () => { if (!gone && cv && cv._hero && !off) off = fn(cv._hero, c) || (() => {}) };
  document.addEventListener('hero-ready', go); go();
  return () => { gone = true; document.removeEventListener('hero-ready', go); off && off() };
};
// what stands in the playground: the edition's thing, or the pack's own
export const roomThing = (c, pts) => thing(c) || pts;
// a voxel object on the desk: the main theme's stands front right, the second one's front left and smaller
export const onDesk = pts => Object.assign(withHero((H, c) => H.add(thing(c) || pts, c.first ? { x: 2.75, z: 1.05, size: 1.25 } : { x: -2.35, z: 1.2, size: .8 })), { pts });

// the page's game by look: the first look plays the pack's own, the others one of seasons/games-<id>.js. On a day that two themes
// share with a game of their own, the first one stays as well, because that game builds on it
export const byLook = (toy, load) => c => {
  const n = c.edition, offs = [n === 1 || c.season.combos.length ? toy(c) : null]; let gone = false;
  if (n > 1) load().then(m => { if (!gone && m.default[n]) offs.push(m.default[n](c)) }).catch(() => {});
  return () => { gone = true; offs.forEach(f => f && f()) };
};
// one of five: the variant of a special day's game that belongs to its look
export const turn = (c, l) => l[(c.edition - 1) % l.length];
// ---------- small things for the places a pack has nothing special for
// a class on the place itself
export const mark = cls => c => { c.el.classList.add(cls); return () => c.el.classList.remove(cls) };
// a line in the terminal
export const line = text => c => { const last = c.el.querySelector('.cmd.last'); if (!last) return; const p = document.createElement('p'); p.className = 'cmd sz-l'; p.textContent = '# ' + text; last.before(p); return () => p.remove() };
// a small picture beside every label of the timeline
export const labels = svg => c => { const l = [...c.el.querySelectorAll('.tl-g')].map((g, i) => { const e = make('em', 'szk-t', svg(i)); e.setAttribute('aria-hidden', 'true'); g.append(e); return e }); return () => l.forEach(e => e.remove()) };
// the look's thing in the free corner of Contact, beside the form
export const corner = pts => c => { const box = c.el.querySelector('.contact'); if (!box) return; const e = make('div', 'szk-y', iso(thing(c) || pts)); e.setAttribute('aria-hidden', 'true'); box.append(e); return () => e.remove() };

// a short message beside a button, read out by screen readers; it goes away by itself
export function sign(btn, text, ms = 4200) {
  let s = btn.parentNode.querySelector('.szk-n'); if (!s) { s = document.createElement('span'); s.className = 'szk-n'; s.setAttribute('role', 'status'); btn.after(s) }
  s.textContent = text; s.style.translate = ''; const r = s.getBoundingClientRect(), over = Math.max(0, r.right - document.documentElement.clientWidth + 10); if (over) s.style.translate = `${-over}px ${btn.closest('.szk-w') ? 34 : 0}px`; // never past the right edge
  clearTimeout(s._t); s._t = setTimeout(() => s.remove(), ms);
}
export const stampText = l => l.length ? 'stamp: ' + l.map(s => s.text).join(', ') : '';
// the same order for a whole day: random is the seeded one from ctx
export const seededOrder = (l, random) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l };
const make = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e };

// ---------- what the page games share
// a game's progress, by season and year. A preview starts from nothing and keeps nothing
export function saved(key, c, init) {
  const K = 'sv-toys', all = () => { try { return JSON.parse(localStorage.getItem(K)) || {} } catch { return {} } };
  const v = Object.assign({}, init, c.preview ? {} : all()[key]);
  return { v, save() { if (c.preview) return; const a = all(); a[key] = v; try { localStorage.setItem(K, JSON.stringify(a)) } catch {} } };
}
// coins for the footer city, also while it is not running yet (city-game.js reads the same save). A preview gives none
export function coins(n, c) {
  if (c.preview) return; const ft = document.querySelector('.ft');
  if (ft && ft.querySelector('.chud')) { ft.dispatchEvent(new CustomEvent('city', { detail: { type: 'gift', n } })); return }
  try { const s = JSON.parse(localStorage.getItem('city-save') || '{}'); s.coins = (s.coins || 0) + n; s.earned = (s.earned || 0) + n; localStorage.setItem('city-save', JSON.stringify(s)) } catch {}
}
// a game's button in the hero, at the end of the row of links
export function rowBtn(cls, svg, label) {
  const row = document.querySelector('.hero .social'); if (!row) return null;
  const b = make('button', 'szk-b ' + cls, svg); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); row.append(b); return b;
}
// a panel for a game, under the terminal in Stats: part of the page, so it never covers anything
export function shelf(cls, title, html) {
  const t = document.querySelector('#stats .term'); if (!t) return null;
  const e = make('section', 'szk-p ' + cls, `<h3>${title}</h3>${html}`); e.setAttribute('aria-label', title); t.after(e); return e;
}
// seven places where something can hide, one in every part of the page, each next to a line that has room beside it.
// The one in the timeline sits on an entry that phones never fold away. None sits at the very end of a section, where the next one slides over it at once.
// lane 1 stands a little further on, so two themes can hide something in the same place
export const HIDE = ['stats', 'skills', 'work', 'projects', 'resume', 'contact', 'playground'];
export function hide(i, cls, svg, label, onFind, lane = 0) {
  const q = s => document.querySelector(s), w = make('span', 'szk-w'), b = make('button', 'szk-f ' + cls, svg);
  const at = [() => q('#stats .tbar'), () => q('#skills .sk-sp'), () => q('#work .work:nth-of-type(2) .tag'), () => q('#more .kicker'), () => document.querySelectorAll('#resume .ti .yr')[4], () => q('#contact .links'), () => q('#playground .keys')][i]();
  if (!at) return () => {};
  let x = 8; if (i === 3) { const r = document.createRange(); r.selectNodeContents(at); x = r.getBoundingClientRect().width + 14; w.classList.add('szk-up') }
  b.type = 'button'; b.style.left = x + lane * 46 + 'px'; b.title = label; b.setAttribute('aria-label', label); w.append(b); i === 2 || i === 3 ? at.after(w) : at.append(w);
  b.onclick = () => { say(sfx.open); b.disabled = true; b.classList.add('on'); onFind(b); setTimeout(() => w.remove(), 4300) };
  return () => w.remove();
}

const CSS = `
.szk-s{position:absolute;right:-6px;top:58px;width:64px;z-index:2;transform:rotate(-7deg)}.szk-s svg{display:block;width:100%;height:auto}
.tsec .szk-s{top:44px;width:46px;right:-40px}.contact .szk-s{top:auto;bottom:0;width:54px}
.szk-h{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}.szk-h svg{position:absolute;left:-17px;top:-3px;width:34px;height:44px;overflow:visible}
.szk-t{display:inline-block;vertical-align:middle;margin-left:10px;line-height:0}.szk-t svg{width:26px;height:34px}
.szk-y{align-self:end;justify-self:end;width:132px;padding:0 24px 22px 0;line-height:0}.szk-y svg{display:block;width:100%;height:auto}@media (min-width:861px){.contact:has(.szk-y)>:nth-child(2){grid-column:2;grid-row:1}.szk-y{grid-column:2;grid-row:1}}
.szk-n{align-self:center;padding:6px 10px;border-radius:8px;background:#0b0d0d;color:#e7ecea;font:600 12px/1.4 var(--mono)}
.szk-b{width:44px;height:44px;border-radius:12px;border:1px solid var(--line);background:var(--panel);color:var(--tx);display:grid;place-items:center;padding:0;cursor:pointer;touch-action:manipulation;transition:border-color .2s}.szk-b svg{width:28px;height:28px}.szk-b:hover{border-color:var(--ac)}
.szk-w{position:relative;display:inline-block;width:0;height:0;vertical-align:middle;z-index:3}.szk-w.szk-up{display:block}.szk-f{position:absolute;top:-22px;width:44px;height:44px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center;transition:transform .25s}.szk-f svg{width:28px;height:32px}.szk-up .szk-f{top:-34px}
.szk-f:hover{transform:rotate(-8deg) scale(1.12)}.szk-f.on{transform:scale(.8);opacity:.5;cursor:default}.szk-f:focus-visible,.szk-b:focus-visible,.szk-p button:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.szk-w .szk-n{position:absolute;left:56px;top:-16px;width:max-content;max-width:210px;z-index:4}.szk-up .szk-n{left:220px;top:-28px}.links .szk-w{margin-left:-14px}
.szk-p{margin:-12px 0 34px;padding:14px 16px 16px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--tx);font:13px/1.5 var(--mono)}.szk-p h3{margin:0 0 4px;font:700 14px/1.4 var(--mono);letter-spacing:0}.szk-p p{margin:0 0 10px;color:var(--mu)}
@media (max-width:1290px){.tsec .szk-s{right:-8px}}@media (min-width:861px){#more .szk-s{top:26px;right:-14px}}
@media (max-width:860px){.szk-y{width:88px;padding:0}.szk-t{margin-left:6px}.szk-t svg{width:20px;height:28px}.szk-s{width:46px;top:44px;right:-4px}.tsec .szk-s{width:34px;top:22px;right:-6px}.szk-h svg{left:-10px;top:0;width:20px;height:26px;transform-origin:50% 0;transform:rotate(-55deg)}}
@media (prefers-reduced-motion:reduce){.szk-f,.szk-b{transition:none}}
@media print{.szk-t,.szk-y,.szk-s,.szk-h,.szk-w,.szk-p,.szk-b{display:none}}`;
if (typeof document !== 'undefined' && !document.getElementById('szk-css')) { const s = document.createElement('style'); s.id = 'szk-css'; s.textContent = CSS; document.head.append(s) }
