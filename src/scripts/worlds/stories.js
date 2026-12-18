// The crew's small scenes on the Moon and Mars: the stories of events/story.js, played at the base while a world is open.
// The pack for a world is downloaded the first time that world opens. A story only starts while nothing else is
// playing and the tab is visible; its lines go to the radio log in the corner, its people are suited crew at the base.
import { play, fits, randVar, varId, PLACES } from '../events/story.js';
import * as eng from '../events/engine.js';
import { varSeen } from '../events/book.js';
import { ASTRO, ROVER, CRATE } from './art.js';
import { W } from './scene.js';

const PACKS = { moon: () => import('../events/packs/pack-moon-1.js'), mars: () => import('../events/packs/pack-mars-1.js') };
const cache = {};
export const load = w => cache[w] || (cache[w] = (PACKS[w] ? PACKS[w]() : Promise.reject()).then(m => m.default.list).catch(() => []));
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
