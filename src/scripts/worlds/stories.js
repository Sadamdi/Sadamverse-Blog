// The crew's small scenes on the Moon and Mars: the stories of events/story.js, played at the base while a world is open.
// The pack for a world is downloaded the first time that world opens. A story only starts while nothing else is
// playing and the tab is visible; its lines go to the radio log in the corner, its people are suited crew at the base.
import { play, fits, randVar, varId, PLACES } from '../events/story.js';
import * as eng from '../events/engine.js';
import { varSeen } from '../events/book.js';
import { ASTRO, ROVER, CRATE } from './art.js';
import { W } from './scene.js';

// props a crew story can put down (events/story.js PROPS.moon / PROPS.mars), in the worlds' flat style
const SV = (w, h, b) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${b}</svg>`;
const WPROP = {
  flag: SV(22, 34, '<rect x="2" y="2" width="1.6" height="32" fill="#cbd5e1"/><g class="wl-wave"><path d="M3.6 3h16v10h-16z" fill="#ef4444"/><path d="M3.6 8h16v5h-16z" fill="#f8fafc"/></g>'),
  telescope: SV(28, 30, '<path d="M8 30 14 16 20 30M14 16v14" stroke="#94a3b8" stroke-width="1.4" fill="none"/><g class="wl-tilt"><rect x="4" y="8" width="20" height="6" rx="2" fill="#e2e8f0" transform="rotate(-24 14 11)"/><circle cx="23" cy="5" r="2.4" fill="#38bdf8" opacity=".8"/></g>'),
  sample: SV(20, 14, '<rect x="1" y="4" width="18" height="10" rx="1.5" fill="#64748b"/><rect x="1" y="4" width="18" height="3" fill="#94a3b8"/><circle class="wl-glow" cx="10" cy="3" r="3" fill="#a78bfa"/>'),
  antenna: SV(26, 34, '<rect x="12" y="14" width="2" height="20" fill="#94a3b8"/><g class="wl-spin"><path d="M3 10 Q13 22 23 10" fill="#e2e8f0" stroke="#94a3b8"/><rect x="12.4" y="4" width="1.2" height="9" fill="#94a3b8"/></g><circle class="wl-glow" cx="13" cy="3" r="1.8" fill="#ef4444"/>'),
  cake: SV(18, 20, '<rect x="2" y="10" width="14" height="10" rx="1.5" fill="#f8fafc"/><rect x="2" y="13" width="14" height="2" fill="#f472b6"/><rect x="8.4" y="4" width="1.2" height="6" fill="#facc15"/><ellipse class="wl-flame" cx="9" cy="3" rx="1.4" ry="2.2" fill="#f97316"/>'),
  ball: SV(14, 40, '<g class="wl-lowb"><circle cx="7" cy="33" r="6" fill="#f97316"/><path d="M1 33h12M7 27v12" stroke="#7c2d12" stroke-width=".8"/></g>'),
  plant: SV(16, 22, '<path d="M3 16h10l-1.5 6h-7z" fill="#a16207"/><g class="wl-grow"><path d="M8 16V7" stroke="#16a34a" stroke-width="1.6"/><path d="M8 10 Q3 9 3 5 Q7 5 8 10 M8 8 Q13 7 13 3 Q9 3 8 8" fill="#22c55e"/></g>'),
};

const PACKS = { moon: [() => import('../events/packs/pack-moon-1.js'), () => import('../events/packs/pack-moon-2.js')], mars: [() => import('../events/packs/pack-mars-1.js'), () => import('../events/packs/pack-mars-2.js')] };
const cache = {};
export const load = w => cache[w] || (cache[w] = Promise.all((PACKS[w] || []).map(f => f().then(m => m.default.list).catch(() => []))).then(l => l.flat()));
const DRONE = '<svg viewBox="0 0 30 12" width="30" height="12" aria-hidden="true"><rect x="9" y="5" width="12" height="5" rx="2" fill="#e5e7eb"/><path d="M3 3h10M17 3h10" stroke="#94a3b8" stroke-width="1.6"/><path d="M15 5V2" stroke="#94a3b8"/></svg>';
const sleep = ms => new Promise(f => setTimeout(f, ms));
// sounds: a radio click with each log line, a low rumble for a quake, wind for dust; only when the site's sounds are on
// (the speaker button in the nav, localStorage 'sv-sfx'), and at most one radio click a second
let ac = null, lastClick = 0;
const snd = () => { if (localStorage.getItem('sv-sfx') === '0' || document.hidden) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac.state === 'running' ? ac : null } catch { return null } };
function noise(ms, f, type, vol) {
  const c = snd(); if (!c) return;
  const n = c.createBuffer(1, Math.ceil(c.sampleRate * ms / 1000), c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
  s.buffer = n; fl.type = type; fl.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + ms / 1000);
  s.connect(fl).connect(g).connect(c.destination); s.start(t);
}
const radio = () => { const now = Date.now(); if (now - lastClick < 1000) return; lastClick = now; noise(90, 2400, 'bandpass', .05) };

export default function stories(sc, { ft, reduce, n = 1 }) {
  const w = sc.w, P = PLACES[w] || {}, el = sc.el;
  let list = [], on = false, held = false, gone = false, p0 = sc.b;
  const byK = {};
  const log = document.createElement('div'); log.className = 'wl-rlog'; log.setAttribute('aria-live', 'polite'); el.appendChild(log);
  const line = (t, k) => {
    if (!reduce) radio();
    const p = document.createElement('p'); p.textContent = '📻 ' + t; if (k) p.className = 'wl-' + k;
    log.appendChild(p); while (log.children.length > 3) log.firstChild.remove();
    setTimeout(() => p.classList.add('wl-old'), 7000); setTimeout(() => p.remove(), 9000);
  };
  const emit = d => ft && ft.dispatchEvent(new CustomEvent('city', { detail: d }));
  const put = (x, html, cls) => { const e = document.createElement('div'); e.className = 'wl-o wl-np ' + cls; e.innerHTML = html; e.style.left = x + 'px'; e._x = x; sc.l1.appendChild(e); return e };
  const move = (e, x, sp) => {
    if (!e.isConnected) return Promise.resolve();
    const from = e._x, d = Math.abs(x - from); e._x = x; e.classList.toggle('wl-lft', x < from);
    if (reduce || d < 1) { e.style.left = x + 'px'; return Promise.resolve() }
    const a = e.animate([{ left: from + 'px' }, { left: x + 'px' }], { duration: d / sp * 1000, easing: 'linear', fill: 'forwards' });
    e.classList.add('wl-wk');
    return a.finished.then(() => { e.style.left = x + 'px'; a.cancel(); e.classList.remove('wl-wk') }, () => {});
  };
  const bub = (e, t, ms) => { if (!e || !e.isConnected) return; let b = e.querySelector('.wl-bub'); if (!b) { b = document.createElement('span'); b.className = 'wl-bub'; e.appendChild(b) } b.textContent = t; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), ms) };
  const fxOn = (c, ms) => { el.classList.add(c); setTimeout(() => el.classList.remove(c), ms) };
  const host = {
    get W() { return W },
    place: nm => (p0 = (P[nm] || [sc.b])[0]),
    // people walk in from a little way off rather than from the far edge of the world
    ped: (x, l = '') => { const s = x < 0 ? p0 - 220 - Math.random() * 60 : x > W ? p0 + 240 + Math.random() * 60 : x;
      const e = put(s, ASTRO + `<span class="wl-nm">${String(l).replace(/[&<>"]/g, '')}</span>`, 'wl-mate'); return e },
    move: (e, x, sp) => move(e, x, sp * 2),
    off: (e, now) => { if (!e || !e.isConnected) return Promise.resolve(); if (now || reduce) { e.remove(); return Promise.resolve() }
      e.style.transition = 'opacity .6s'; return move(e, e._x + (Math.random() < .5 ? -200 : 200), 84).then(() => { e.style.opacity = 0; return sleep(600) }).then(() => e.remove()) },
    say: (e, t, ms) => bub(e, t, ms),
    log: (t, k) => line(t, k),
    wait: ms => sleep(reduce ? Math.min(ms, 300) : ms),
    crowd: (k, x) => { const g = []; for (let i = 0; i < Math.min(k, 5); i++) { const e = host.ped(x - 70 + Math.random() * 140, ''); e.querySelector('.wl-nm').remove(); g.push(e) } return g },
    talk: async (g, es) => { g.forEach((e, i) => setTimeout(() => bub(e, es[i % es.length], 1400), i * 220)); await sleep(1600) },
    bye: g => g.forEach(e => host.off(e)),
    vehicle: async (k, x) => { const e = k === 'rover' ? put(x + 260, ROVER(w === 'mars' ? '#fde68a' : '#e5e7eb', w === 'mars' ? '#b45309' : '#9ca3af'), 'wl-nv') : k === 'drone' ? put(x + 200, DRONE, 'wl-nv wl-fly') : put(x, CRATE, 'wl-nv wl-crate wl-drop');
      if (k === 'rover' || k === 'drone') await move(e, x, 90); else await sleep(reduce ? 0 : 2200); return e },
    fx: k => { if (reduce) return; if (k === 'dark') fxOn('wl-sdark', 2600); else if (k === 'flash') el.animate([{ filter: 'brightness(1.8)' }, { filter: 'none' }], 300);
      else if (k === 'quake' || k === 'shake' || k === 'boom') noise(1400, 90, 'lowpass', .25), sc.l1.animate([{ translate: '0 0' }, { translate: '3px 0' }, { translate: '-3px 0' }, { translate: '0 0' }], { duration: 380, iterations: 2, composite: 'add' });
      else if (k === 'dust' || k === 'wind' || k === 'rain') { fxOn('wl-sdust', 3500); if (w === 'mars') noise(3000, 500, 'bandpass', .06) } else if (k === 'confetti' || k === 'cheer') line('🎉', 'good') },
    chain: k => { const s = byK[k]; if (s) setTimeout(() => { if (!gone && !on && !held && fits(s, ctx(), w)) run(s) }, 15000) },
    // a pose for a moment (worlds.css .wl-po-*: in low gravity a jump goes high and slow), and props (WPROP)
    pose: (e, k, ms) => { if (!e || !e.isConnected || reduce || e.classList.contains('wl-wk')) return sleep(reduce ? 0 : ms); e.classList.add('wl-po-' + k); if (k === 'photo') setTimeout(() => e.isConnected && e.animate([{ filter: 'brightness(2.2)' }, { filter: 'none' }], 240), ms * .6); return sleep(ms).then(() => e.classList.remove('wl-po-' + k)) },
    prop: (k, x) => WPROP[k] ? put(x, WPROP[k], 'wl-prop wl-pr-' + k) : null,
  };
  const ctx = () => { const c = eng.cal(); return { h: c.h, d: (c.dow + 6) % 7, life: n, cal: c } };
  async function run(s) {
    on = true; const v = randVar(s, w, id => varSeen(w, id)), id = varId(s, v);
    try { await play(s, v, host, w); if (!gone) { emit({ type: 'wev', w, k: s.k }); emit({ type: 'story', w, id }) } } catch (e) { if (location.hash === '#evtest') console.error(e) } finally { on = false }
  }
  load(w).then(l => { list = l; l.forEach(s => byK[s.k] = s) });
  const tick = setInterval(() => {
    if (gone || on || held || reduce || document.hidden || !list.length || Math.random() < .45) return;
    const cx = ctx(), c = list.filter(s => fits(s, cx, w)); if (!c.length) return;
    const it = eng.pick(w + '-st', c.map(s => ({ k: s.k, w: s.w, kind: s.kd, cool: s.cool, rare: s.rare, s }))); if (!it) return;
    eng.drawn(w + '-st', it.k, { n: list.length }); run(it.s);
  }, 9000);
  // run, hold and busy serve the tests (#evtest): hold stops the base from starting stories of its own
  const api = { hold: b => { held = !!b }, busy: () => on, run: k => (byK[k] && !on ? run(byK[k]) : null), ready: () => list.length > 0, destroy() { gone = true; clearInterval(tick); log.remove(); sc.l1.querySelectorAll('.wl-np').forEach(e => e.remove()) } };
  if (location.hash === '#evtest') window.__wst = api;
  return api;
}
