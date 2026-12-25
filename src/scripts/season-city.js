// What the season packs do in the footer city, on top of ft._city (city/index.js). Kept apart from season-kit.js so the
// page part of a pack doesn't wait for it.
import { still } from './season-kit.js';

export const roofs = C => [...C.wd.querySelectorAll('.bld.door-on:not(.far):not(.fire)')].sort((a, b) => a._x - b._x);
// something that has to follow the buildings and people as they come and go
export const keep = (fn, ms = 2500) => { fn(); const t = setInterval(() => { if (!document.hidden) fn() }, ms); return () => clearInterval(t) };
// an SVG as a CSS background
export const url = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%2C/g, ',')}")`;
// decorations along the roofs. Each building has two halves, so two themes can share a street
export const garland = (c, cls) => {
  const mine = new Set(c.mine);
  const off = keep(() => roofs(c.city).forEach((b, i) => { if (b.querySelector('.' + cls)) return; [0, 1].forEach(h => { if (!mine.has((i * 2 + h) % 12)) return; const e = document.createElement('i'); e.className = 'szc-g ' + cls; e.style[h ? 'right' : 'left'] = '0'; b.append(e) }) }));
  return () => { off(); c.el.querySelectorAll('.' + cls).forEach(e => e.remove()) };
};
// clothes for this theme's share of the people. draw(p, n) dresses one of them and may return an element to add
export const wear = draw => c => {
  let n = 0; const mine = new Set(c.mine), all = c.plan.people.length, on = [];
  const put = p => { const k = n++; if (!mine.has(k % all)) return; const e = draw(p, k); if (e) { p.append(e); on.push(e); if (on.length > 200) on.splice(0, 100) } };
  c.city.dress.add(put); return () => { c.city.dress.delete(put); on.forEach(e => e.remove()) };
};
// timers that end with the season; they rest while the city is off screen
export const timers = C => { const ts = new Set(); return {
  later(f, ms) { const t = setTimeout(() => { ts.delete(t); f() }, ms); ts.add(t); return t },
  every(f, ms) { const t = setInterval(() => { if (!document.hidden && C.seen()) f() }, ms); ts.add(t); return t },
  stop() { ts.forEach(t => { clearTimeout(t); clearInterval(t) }); ts.clear() },
} };
// a game's button in the city's bar, so it can be played from the keyboard and on a small screen
export function hudBtn(c, cls, icon, label, onclick) {
  const bar = c.el.querySelector('.chud-bar'), b = document.createElement('button'); b.type = 'button'; b.className = 'szc-b ' + cls; b.textContent = icon; b.title = label; b.setAttribute('aria-label', label); b.onclick = onclick; if (bar) bar.append(b); return b;
}
// a tap on something of ours in the street: the city must not take it for a ping
export function onTap(c, sel, fn) { const site = c.el.querySelector('.site'), f = e => { const t = e.target.closest(sel); if (t) { e.stopPropagation(); fn(t) } }; site.addEventListener('click', f, true); return () => site.removeEventListener('click', f, true) }
// on the strongest days the season's own scenes come round about once a minute
export const peak = (c, names) => {
  if (!c.plan.peak || still(c)) return () => {}; const T = timers(c.city); let i = 0;
  T.every(() => { if (!c.city.busy() && !c.city.paused()) c.city.tell(names[i++ % names.length]) }, 55e3); return T.stop;
};
const CSS = `.szc-g{position:absolute;top:-3px;width:50%;height:14px;pointer-events:none;background-repeat:repeat-x;z-index:2}.szc-t{pointer-events:auto;cursor:pointer}.szc-t::before{content:"";position:absolute;inset:-14px}.szc-b.hit{border-color:#facc15;background:#facc15;color:#111}
.szc-l{position:absolute;padding:1px 6px;border-radius:5px;background:#0b0d0d;color:#e7ecea;font:700 9px/1.5 var(--mono);white-space:nowrap}`;
if (!document.getElementById('szc-css')) { const s = document.createElement('style'); s.id = 'szc-css'; s.textContent = CSS; document.head.append(s) }
