// What the season packs (seasons/*.js) share: voxel pictures drawn as SVG, things hung on the network cable, a small object
// on the hero desk, a sign beside a button. No pack needs a picture file or three.js of its own.
import { lite } from './events/perf.js';

export const still = c => c.reduce || lite();
// a voxel shape: [x, y, z, '#rrggbb'] in cube units, y up. box() fills one block of cubes
export const shape = fn => { const m = new Map(), add = (x, y, z, c) => m.set(x + ',' + y + ',' + z, [x, y, z, c]); fn(add, (x0, y0, z0, w, h, d, c) => { for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) for (let z = 0; z < d; z++) add(x0 + x, y0 + y, z0 + z, c) }); return [...m.values()] };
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
export const sticker = pts => c => { const e = document.createElement('div'); e.className = 'szk-s'; e.innerHTML = iso(pts); c.el.append(e); return () => e.remove() };

// things hung on the cable in Selected work, one at each of this theme's places out of 16. draw(i) gives the SVG.
// On a phone the cable runs straight down, so they stick out to its right.
// They sit inside the uncovered part of the cable, so each one comes into view as the plug passes it
export const hang = (draw, cls = '') => c => {
  let els = [];
  const place = () => {
    const cab = c.el._cable; if (!cab) return;
    if (!els.length) els = c.mine.map(i => { const e = document.createElement('i'); e.className = 'szk-h ' + cls; e.style.setProperty('--i', i); e.innerHTML = draw(i, c); cab.wire.append(e); return [e, i] });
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
// a voxel object on the desk: the main theme's stands front right, the second one's front left and smaller
export const onDesk = pts => withHero((H, c) => H.add(pts, c.first ? { x: 2.75, z: 1.05, size: 1.25 } : { x: -2.35, z: 1.2, size: .8 }));

// a short message beside a button, read out by screen readers; it goes away by itself
export function sign(btn, text, ms = 4200) {
  let s = btn.parentNode.querySelector('.szk-n'); if (!s) { s = document.createElement('span'); s.className = 'szk-n'; s.setAttribute('role', 'status'); btn.after(s) }
  s.textContent = text; clearTimeout(s._t); s._t = setTimeout(() => s.remove(), ms);
}
export const stampText = l => l.length ? 'stamp: ' + l.map(s => s.text).join(', ') : '';

const CSS = `
.szk-s{position:absolute;right:-6px;top:58px;width:64px;z-index:2;transform:rotate(-7deg)}.szk-s svg{display:block;width:100%;height:auto}
.tsec .szk-s{top:44px;width:46px;right:-40px}.contact .szk-s{top:auto;bottom:0;width:54px}
.szk-h{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}.szk-h svg{position:absolute;left:-17px;top:-3px;width:34px;height:44px;overflow:visible}
.szk-n{align-self:center;padding:6px 10px;border-radius:8px;background:#0b0d0d;color:#e7ecea;font:600 12px/1.4 var(--mono)}
@media (max-width:1290px){.tsec .szk-s{right:-8px}}
@media (max-width:860px){.szk-s{width:46px;top:44px;right:-4px}.tsec .szk-s{width:34px;top:22px;right:-6px}.szk-h svg{left:-10px;top:0;width:20px;height:26px;transform-origin:50% 0;transform:rotate(-55deg)}}
@media print{.szk-s,.szk-h{display:none}}`;
if (typeof document !== 'undefined' && !document.getElementById('szk-css')) { const s = document.createElement('style'); s.id = 'szk-css'; s.textContent = CSS; document.head.append(s) }
