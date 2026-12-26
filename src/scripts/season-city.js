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
// what a look sends down the street: its pictures on a cart, on their own wheels ('roll', and with somebody on it 'cycle', or 'bike' in a red and white cap), carried by people ('walk'), or as
// one long dragon on poles ('liong'). It comes from the right, the first picture in front
const CLOTH = ['#0d9488', '#b91c1c', '#1d4ed8', '#b45309', '#7e22ce', '#15803d'];
const carrier = (x, i, y = 40) => `<g transform="translate(${x} ${y})"><path d="M3 0h9v9H3z" fill="#d9a77c"/><path d="M3 0h9v3H3z" fill="#1f2937"/><path d="M1 9h13v14H1z" fill="${CLOTH[i % 6]}"/><g class="szc-lg" style="--i:${i}"><path d="M3 23h4v13H3z" fill="#1f2937"/><path d="M8 23h4v13H8z" fill="#374151"/></g></g>`;
export function rideSvg([how, pics]) {
  let x = 0, out = ''; const H = 76, size = ([rows]) => { const w = Math.max(...rows.map(r => r.length)), u = Math.min(how === 'walk' ? 3 : 4, (how === 'walk' ? 30 : 50) / rows.length); return [u, w * u, rows.length * u] };
  const wheel = c => `<circle cx="${c}" cy="${H - 6}" r="6" fill="#1f2937"/><circle cx="${c}" cy="${H - 6}" r="2.500" fill="#9ca3af"/>`;
  if (how === 'liong') { // the head, then a body that waves from pole to pole
    const [u, w, h] = size(pics[0]); out += `<g class="szc-dr" style="--i:0">${flatSvg(...pics[0], 0, 2, u)}<path d="M${w / 2} ${h}h2v18h-2z" fill="#a16207"/>${carrier(w / 2 - 7, 0)}</g>`; x = w - 4;
    for (let i = 1; i < 8; i++) { out += `<g class="szc-dr" style="--i:${i}"><path d="M${x} 14h26v18h-26z" fill="${i % 2 ? '#dc2626' : '#b91c1c'}"/><path d="M${x} 11h26v4h-26z" fill="#facc15"/><path d="M${x + 5} 20h6v6h-6zM${x + 15} 20h6v6h-6z" fill="#facc15"/>${i % 2 ? '' : `<path d="M${x + 12} 32h2v12h-2z" fill="#a16207"/>${carrier(x + 5, i)}`}</g>`; x += 24 } out += `<path d="M${x} 16l16 7-16 7z" fill="#facc15"/>`; return [x + 18, H, out];
  }
  pics.forEach((p, i) => {
    const [u, w, h] = size(p);
    if (how === 'walk') { const W = Math.max(w, 20); out += carrier(x + W / 2 - 7, i) + `<path d="M${x + W / 2 - 1} 28h2v24h-2z" fill="#a16207"/>` + flatSvg(...p, x + (W - w) / 2, 32 - h, u); x += W + 8; return }
    if (how === 'bike' || how === 'cycle') { out += `<g transform="translate(${x + w / 2 - 8} ${H - h - 20})"><path d="M3 0h9v9H3z" fill="#d9a77c"/><path d="M3 0h9v3H3z" fill="${how === 'bike' ? '#dc2626' : '#1f2937'}"/>${how === 'bike' ? '<path d="M3 3h9v1.500H3z" fill="#f8fafc"/>' : ''}<path d="M1 9h13v14H1z" fill="${CLOTH[i % 6]}"/><path d="M-9 12H3v4H-9z" fill="${CLOTH[i % 6]}"/></g>` + flatSvg(...p, x, H - h, u); x += w + 10; return }
    if (how === 'roll' && h > 30) { out += flatSvg(...p, x, H - h, u); x += w + 8; return }
    const W = Math.max(w + 6, 34); out += flatSvg(...p, x + (W - w) / 2, H - 14 - h, u) + `<path d="M${x} ${H - 14}h${W}v5h-${W}z" fill="#92400e"/><path d="M${x + W} ${H - 12}h8v2h-8z" fill="#475569"/>` + wheel(x + 8) + wheel(x + W - 8); x += W + 8;
  });
  return [x, H, out];
}
const parade = c => {
  const K = c.city, r = c.look && c.look.ride; if (!r) return { go() {}, stop() {} }; const T = timers(K), [w, h, body] = rideSvg(r), html = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`; let e = null;
  const go = () => {
    if ((e && e.isConnected) || K.paused()) return; const W = K.wd.clientWidth, y = r[0] === 'walk' || r[0] === 'liong' ? 26 : 12; K.log(r[2], '#facc15'); K.snd('chime');
    if (still(c)) { const q = e = K.act('szc-rd', html, Math.max(4, (W - w) / 2), y); T.later(() => q.remove(), 6000); return }
    const q = e = K.act('szc-rd', html, W + 20, y); K.move(q, -w - 20, 58).then(() => q.remove()).catch(() => q.remove());
  };
  if (!still(c)) { T.later(() => K.life() >= 3 && go(), 6000); T.every(() => { if (K.life() >= 3) go() }, 75e3) }
  return { go, stop() { T.stop(); if (e) e.remove() } };
};
// an edition past the first puts its own thing in the street as well (season-looks.js); a tap makes it hop, and sends the look's parade down the street
export const inStreet = street => c => {
  const off = street(c), t = c.look && c.look.thing; if (!t) return off; const K = c.city, [rows, pal] = t, u = 6, w = Math.max(...rows.map(r => r.length)) * u, h = rows.length * u; let e = null, n = 0; const P = parade(c);
  const up = keep(() => { if ((e && e.isConnected) || K.life() < 2) return; e = K.put('szc-st szc-t', `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges" aria-hidden="true">${flatSvg(rows, pal, 0, 0, u)}</svg>`, c.first ? 842 : 176, c.look.fly ? 150 : 32); if (c.look.fly) e.classList.add('fly') });
  const tap = onTap(c, '.szc-st', q => { if (q !== e) return; K.snd(n++ % 3 ? 'pop' : 'chime'); P.go(); if (!still(c)) q.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-14px) scale(.98,1.04)' }, { transform: 'scale(1.05,.95)' }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }) });
  return () => { up(); tap(); P.stop(); if (e) e.remove(); if (typeof off === 'function') off() };
};
// a special day past its first look: its picture stands by the road, the people it dresses wear its colours, and now and then
// somebody in the street says something about it. A tap on the picture gives the line of that look
export const dayCity = toy => c => {
  const off = toy(c), l = c.look; if (!l || !l.thing) return off; const K = c.city, T = timers(K), [rows, pal] = l.thing, u = Math.min(5, 56 / rows.length, 60 / rows[0].length), w = rows[0].length * u, h = rows.length * u; let e = null, n = Math.floor(c.random() * 3);
  const up = keep(() => { if ((e && e.isConnected) || K.life() < 2) return; e = K.put('szc-st szc-t', `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges" aria-hidden="true">${flatSvg(rows, pal, 0, 0, u)}</svg>`, 330, 32) });
  const talk = () => { const p = [...K.wd.querySelectorAll('.ac.ped:not(.szc-t)')].filter(q => !q.querySelector('.bub')); if (p.length && !K.paused()) K.say(p[Math.random() * p.length | 0], l.talk[n++ % 3], 2600) };
  const tap = onTap(c, '.szc-st', q => { if (q !== e) return; K.snd('chime'); K.log(l.log, '#facc15'); talk(); if (!still(c)) q.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-12px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }) });
  T.later(talk, 5000); T.every(talk, 13e3); return () => { up(); tap(); T.stop(); if (e) e.remove(); if (typeof off === 'function') off() };
};
export const tinted = people => c => { const off = people(c), t = c.look && c.look.tone; if (!t) return off; const off2 = wear((p, n) => { p.style.setProperty('--c', t[n % t.length]) })(c); return () => { off(); off2() } };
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
.szc-rd{z-index:6;pointer-events:none;filter:drop-shadow(0 2px 0 #0004)}.szc-rd.fl>svg{transform:none}.szc-rd svg{display:block;overflow:visible}.szc-rd.walk .szc-lg{animation:szcStep .5s steps(2) infinite;animation-delay:calc(var(--i)*-.17s)}@keyframes szcStep{50%{transform:translate(1px,-2px)}}.szc-rd.walk .szc-dr{animation:szcWave 1.6s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.4s)}@keyframes szcWave{from{transform:translateY(-6px)}to{transform:translateY(6px)}}.fx-low .szc-rd *,.site.off .szc-rd *{animation-play-state:paused!important}@media (prefers-reduced-motion:reduce){.szc-rd *{animation:none!important}}
.szc-l{position:absolute;padding:1px 6px;border-radius:5px;background:#0b0d0d;color:#e7ecea;font:700 9px/1.5 var(--mono);white-space:nowrap}`;
if (!document.getElementById('szc-css')) { const s = document.createElement('style'); s.id = 'szc-css'; s.textContent = CSS; document.head.append(s) }
