// What the season packs do in the footer city, on top of ft._city (city/index.js). Kept apart from season-kit.js so the
// page part of a pack doesn't wait for it.
import { still } from './season-kit.js';
import { flatSvg } from './season-looks.js';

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
// an edition past the first puts its own thing in the street as well (season-looks.js); a tap makes it hop
export const inStreet = street => c => {
  const off = street(c), t = c.look && c.look.thing; if (!t) return off; const K = c.city, [rows, pal] = t, u = 6, w = Math.max(...rows.map(r => r.length)) * u, h = rows.length * u; let e = null, n = 0;
  const up = keep(() => { if ((e && e.isConnected) || K.life() < 2) return; e = K.put('szc-st szc-t', `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges" aria-hidden="true">${flatSvg(rows, pal, 0, 0, u)}</svg>`, c.first ? 842 : 176, c.look.fly ? 150 : 32); if (c.look.fly) e.classList.add('fly') });
  const tap = onTap(c, '.szc-st', q => { if (q !== e) return; K.snd(n++ % 3 ? 'pop' : 'chime'); if (!still(c)) q.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-14px) scale(.98,1.04)' }, { transform: 'scale(1.05,.95)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }) });
  return () => { up(); tap(); if (e) e.remove(); if (typeof off === 'function') off() };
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
// lanterns that rise into the evening sky over the street, for a feast that lets them go. Still ones hang there without motion
export const release = (c, cls, line, from = 18.5) => {
  const K = c.city, T = timers(K); let box = null;
  const up = () => {
    const h = K.hr(); if (h < from && h >= 1) { if (box) { box.remove(); box = null } return }
    if (!box || !box.isConnected) { box = document.createElement('div'); box.className = 'szc-up ' + cls; box.setAttribute('aria-hidden', 'true'); K.wd.append(box); K.log(line, '#facc15') }
    if (still(c)) { if (!box.children.length) box.innerHTML = Array.from({ length: 9 }, (_, i) => `<i style="left:${6 + i * 10.5}%;bottom:${120 + (i * 67) % 150}px"></i>`).join(''); return }
    if (box.children.length > 11) return; const e = document.createElement('i'); e.style.left = 4 + Math.random() * 92 + '%'; box.append(e);
    e.animate([{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: .9, offset: .8 }, { transform: `translate(${Math.random() * 80 - 40}px,-320px)`, opacity: 0 }], { duration: 15e3 + Math.random() * 6e3, easing: 'linear' }).onfinish = () => e.remove();
  };
  up(); T.every(up, 1500); return () => { T.stop(); if (box) box.remove() };
};
// a game of the right moment: every now and then the button lights up for a short while, and that is when to press. Without
// motion there is no moment to see, so any calm press counts. press() says whether this one was in time
export const moment = (c, T, b, onShow = () => {}, every = 1900, open = 620) => {
  let on = false, t = 0, last = 0; const show = v => { on = v; b.classList.toggle('hit', v); onShow(v) };
  return { start() { if (!still(c)) t = T.every(() => { if (on) return; show(true); T.later(() => show(false), open) }, every) }, stop() { clearInterval(t); show(false) },
    press() { const n = performance.now(); if (n - last < 350) return null; last = n; const ok = on || still(c); if (ok) show(false); return ok } };
};
// a few buttons in the city's bar for one choice; they go away with the answer
export const choose = (c, opts, pick) => { const l = opts.map(([icon, label], i) => hudBtn(c, 'szc-c', icon, label, () => { off(); pick(i) })), off = () => l.forEach(b => b.remove()); if (document.activeElement && document.activeElement.classList.contains('szc-b')) l[0].focus({ preventScroll: true }); return off };
const CSS = `.szc-c{border-color:#facc15}.szc-g{position:absolute;top:-3px;width:50%;height:14px;pointer-events:none;background-repeat:repeat-x;z-index:2}.szc-st{position:absolute;z-index:3;filter:drop-shadow(0 2px 0 #0004)}.szc-st svg{display:block;transform-origin:50% 100%}.szc-st.fly{filter:none;animation:szcBob 4.5s ease-in-out infinite alternate}@keyframes szcBob{to{translate:0 -12px}}.fx-low .szc-st.fly,.site.off .szc-st.fly{animation-play-state:paused}@media (prefers-reduced-motion:reduce){.szc-st.fly{animation:none}}.szc-t{pointer-events:auto;cursor:pointer}.szc-t::before{content:"";position:absolute;inset:-14px}.szc-b.hit{border-color:#facc15;background:#facc15;color:#111}
.szc-up{position:absolute;inset:0;z-index:2;overflow:hidden;pointer-events:none}.szc-up i{position:absolute;bottom:60px;width:12px;height:16px;border-radius:4px 4px 6px 6px;background:linear-gradient(#ef4444,#fde68a);box-shadow:0 0 12px #fb923c}
.szc-l{position:absolute;padding:1px 6px;border-radius:5px;background:#0b0d0d;color:#e7ecea;font:700 9px/1.5 var(--mono);white-space:nowrap}`;
if (!document.getElementById('szc-css')) { const s = document.createElement('style'); s.id = 'szc-css'; s.textContent = CSS; document.head.append(s) }
