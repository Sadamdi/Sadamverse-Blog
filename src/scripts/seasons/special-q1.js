// The special days of January to March: Valentine, leap day, Nyepi and Easter (which can fall in April). Each has a
// sticker, something on the desk, a small game and a scene in the city. season.js loads this file on those days only.
import { say, sfx } from '../sfx.js';
import { flat, shape, sticker, onDesk, still, sign, stampText, saved, hide, HIDE, shelf, turn } from '../season-kit.js';
import { keep, wear, timers, hudBtn, onTap, dayCity, tinted } from '../season-city.js';

const year = c => c.season.date.slice(0, 4);
const press = (cls, html, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; b.title = label; b.setAttribute('aria-label', label); return b };

// ==================== Valentine ====================
const PINK = '#f43f5e';
const HEART = flat(['.rr...rr.', 'rprr.rrrr', 'rprrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'], { r: PINK, p: '#fecdd3' }, 3);
// a square of paper becomes a heart: five pictures, four taps
const FOLD = ['<path d="M20 20h80v80H20z" fill="#fecdd3"/><path d="M20 20l80 80M100 20l-80 80" stroke="#fda4af" stroke-width="2" stroke-dasharray="5 5"/>', '<path d="M20 60h80L60 100z" fill="#fb7185"/><path d="M20 60L60 20l40 40z" fill="#fecdd3"/><path d="M20 60h80" stroke="#e11d48" stroke-width="2"/>',
  '<path d="M20 60h80L60 100z" fill="#fb7185"/><path d="M34 60h52L60 84z" fill="#fecdd3"/><path d="M20 60h80" stroke="#e11d48" stroke-width="2"/>', '<path d="M60 100L22 62l19-34 19 26 19-26 19 34z" fill="#fb7185"/><path d="M60 100V54M41 28l19 26 19-26" stroke="#e11d48" stroke-width="2" fill="none"/>',
  '<path d="M60 102L20 62V42l16-16h12l12 12 12-12h12l16 16v20z" fill="#f43f5e"/><path d="M60 102V38" stroke="#be123c" stroke-width="2"/><path d="M30 46l10-10h6L30 52z" fill="#fecdd3"/>'];
const HOW = ['Fold the paper', 'Fold it once more', 'Turn up the corners', 'Round off the top', 'A paper heart'],
  SEAL = ['sealed with a heart', 'one chocolate inside', 'signed, sealed, no name on it', 'smells of roses', 'see you at four, usual table'];
function fold(c) {
  const box = document.querySelector('#contact .contact'); if (!box) return; let n = 0;
  const w = document.createElement('div'); w.className = 'sq-v'; const b = press('sq-vb', '', HOW[0]), put = () => { b.innerHTML = `<svg viewBox="10 10 100 100" aria-hidden="true">${FOLD[n]}</svg><i>${n < 4 ? `${HOW[n].toLowerCase()} · ${n}/4` : turn(c, SEAL)}</i>`; b.setAttribute('aria-label', HOW[n]) };
  w.append(b); box.append(w); put();
  b.onclick = () => { if (n === 4) n = -1; n++; say(sfx.fold); put(); if (n === 4) { const st = stampText(c.finish()); if (st) sign(b, st) } };
  return () => w.remove();
}
const FLOWER = '<svg viewBox="0 0 10 16" width="10" height="16" aria-hidden="true"><path d="M5 6v10" stroke="#16a34a" stroke-width="1.5"/><path d="M3 1h4v2h2v3H7v2H3V6H1V3h2z" fill="#f43f5e"/><path d="M4 3h2v2H4z" fill="#fde68a"/></svg>';
const KIOSK = '<svg viewBox="0 0 64 52" width="64" height="52" aria-hidden="true"><path d="M5 14h3v38H5zM56 14h3v38h-3z" fill="#7c2d12"/><path d="M0 2h64l-4 13H4z" fill="#f43f5e"/><path d="M10 2h9l-2 13H8zM28 2h8v13h-8zM45 2h9l2 13h-9z" fill="#fff1f2"/><path d="M4 34h56v18H4z" fill="#9f1239"/><g fill="#16a34a"><path d="M11 24h2v10h-2zM21 22h2v12h-2zM31 24h2v10h-2zM41 22h2v12h-2zM51 24h2v10h-2z"/></g><g><path d="M9 20h6v5H9zM29 20h6v5h-6zM49 20h6v5h-6z" fill="#fb7185"/><path d="M19 18h6v5h-6zM39 18h6v5h-6z" fill="#fde047"/></g><path d="M11 39h42v8H11z" fill="#ffe4e6"/><text x="32" y="45.5" font-size="6.5" font-weight="800" text-anchor="middle" fill="#9f1239" font-family="monospace">FLOWERS</text></svg>';
// the city's game: take a flower at the kiosk, bring it to someone who is waiting
function flowers(c) {
  const K = c.city, T = timers(K), AT = turn(c, [[250, 520, 760], [760, 460, 230], [540, 240, 700], [430, 780, 260], [700, 240, 500]]); let kiosk = null, wait = [], hold = false, n = 0;
  const off = keep(() => {
    if (K.life() < 3) return; if (!kiosk || !kiosk.isConnected) kiosk = K.put('sq-k szc-t', KIOSK, 862, 32);
    wait = wait.filter(p => p.isConnected); if (n < 3 && wait.length < 3 - n && !K.paused()) { const p = K.ped(K.X(AT[(n + wait.length) % 3])); p.classList.add('sq-w', 'szc-t'); wait.push(p); K.say(p, '💭💐', 1e6) }
  }, 2000);
  function take() { if (hold) { K.log('💐 one flower at a time · someone is waiting'); return } hold = true; kiosk.classList.add('on'); K.snd('chime'); K.log('💐 one flower, wrapped · now find who is waiting') }
  function give(p) {
    if (!hold) { K.log('💐 they are waiting for a flower · the kiosk is by the launch pad'); return } hold = false; kiosk.classList.remove('on'); wait = wait.filter(x => x !== p); n++; K.snd('cheer');
    p.classList.remove('szc-t'); p.querySelectorAll('.bub').forEach(b => b.remove()); K.say(p, '💗', 1800); const f = document.createElement('i'); f.className = 'sq-f'; f.innerHTML = FLOWER; p.append(f); T.later(() => K.move(p, -40, 40).then(() => p.remove()).catch(() => p.remove()), 2000);
    if (n < 3) K.log(`💐 ${n} of 3 flowers delivered`); else { const st = stampText(c.finish()); K.log(`💗 three flowers, three smiles${st ? ' · 📮 ' + st : ''}`, '#fb7185') }
  }
  const b = hudBtn(c, 'sq-hb', '💐', 'Deliver flowers', () => { if (!kiosk) return K.log('💐 the flower kiosk comes with the plaza'); if (n >= 3) { n = 0; K.log('💐 a fresh bucket of flowers'); return } hold ? wait[0] && give(wait[0]) : take() }), t1 = onTap(c, '.sq-k', take), t2 = onTap(c, '.sq-w', give);
  return () => { T.stop(); off(); t1(); t2(); b.remove(); kiosk && kiosk.remove(); wait.forEach(p => p.remove()) };
}
const carry = wear(() => { const e = document.createElement('i'); e.className = 'sq-f'; e.innerHTML = FLOWER; return e });

// ==================== leap day ====================
const LEAF = '#22c55e';
const FROG = shape((add, box) => { box(-3, 1, -3, 7, 4, 6, LEAF); box(-2, 5, -2, 5, 1, 4, '#4ade80'); box(-3, 5, 1, 2, 3, 2, LEAF); box(2, 5, 1, 2, 3, 2, LEAF); box(-3, 6, 3, 2, 1, 1, '#111827'); box(2, 6, 3, 2, 1, 1, '#111827'); box(-2, 2, 3, 5, 1, 1, '#166534'); box(-5, 0, -2, 2, 3, 4, '#16a34a'); box(4, 0, -2, 2, 3, 4, '#16a34a'); box(-4, 0, 2, 2, 1, 3, '#4ade80'); box(3, 0, 2, 2, 1, 3, '#4ade80') });
const FROGS = '<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M5 8h5v5H5zM18 8h5v5h-5z" fill="#22c55e"/><path d="M7 9h2v3H7zM19 9h2v3h-2z" fill="#111827"/><path d="M4 13h20v11H4z" fill="#22c55e"/><path d="M8 18h12v2H8z" fill="#166534"/><path d="M1 19h4v8H1zM23 19h4v8h-4z" fill="#16a34a"/><path d="M4 25h6v3H4zM18 25h6v3h-6z" fill="#4ade80"/></svg>';
// the frog sits by a title; a catch sends it on to the next one, and the third time it stays caught
function frog(c) {
  const ROAD = turn(c, [[1, 3, 4, 5], [0, 4, 2, 6], [5, 1, 3, 0], [2, 6, 1, 4], [6, 3, 0, 5]]); let n = 0, off = null;
  const sit = () => { off = hide(ROAD[n], 'sq-fr', FROGS, 'Catch the frog', b => { n++; if (n < ROAD.length) { sign(b, `it leapt to ${HIDE[ROAD[n]]} · ${n} of ${ROAD.length}`); sit() } else { const st = stampText(c.finish()); sign(b, `caught, see you in four years${st ? ' · ' + st : ''}`, 6000) } }) };
  sit(); return () => off && off();
}
// the city clock stands still for a moment, and then everybody jumps
function leapCity(c) {
  const K = c.city, T = timers(K); let busy = false;
  function jump() {
    if (busy || K.life() < 3 || K.paused()) return; busy = true; const k = K.wd.querySelector('.clk'); if (k) k.classList.add('sq-stop'); K.log('🕛 the city clock stops · 29 February only comes round once in four years');
    T.later(() => { K.snd('chime'); const l = [...K.wd.querySelectorAll('.ac.ped')]; l.forEach(p => p.classList.add('po-jump')); K.log(`🐸 and ${l.length || 'all'} people jump into the extra day`, LEAF); T.later(() => { l.forEach(p => p.classList.remove('po-jump')); if (k) k.classList.remove('sq-stop'); busy = false }, 1900) }, 2200);
  }
  const b = hudBtn(c, 'sq-lb', '🐸', 'Make the whole city jump', jump); T.later(jump, 8000); T.every(jump, 80e3); return () => { T.stop(); b.remove(); K.wd.querySelectorAll('.sq-stop').forEach(e => e.classList.remove('sq-stop')) };
}
const cap = wear(() => { const e = document.createElement('i'); e.className = 'sq-c'; return e });

// ==================== Nyepi ====================
// Everything else is off today. What is left is to do nothing: stay still for 30 seconds and the stars come out one by one
// From the second look on the fifteen stars are a real part of the sky, in pixels from the middle, with the name it has in Java
const SKY = [
  { s: [[-35, -42], [28, -38], [8, -2], [0, 3], [-9, 8], [-25, 48], [32, 42], [-2, -58], [-1, 20], [0, 26], [1, 31], [48, -30], [52, -18], [54, -6], [50, 6]], l: 'M-35-42L28-38L8-2L32 42L-25 48L-9 8L-35-42L-2-58L28-38M8-2L-9 8M28-38L52-18', t: 'Orion. In Java it is waluku, the plough, and it told farmers when to start on the fields.' },
  { s: [[52, -48], [56, -36], [56, -22], [36, -26], [28, -20], [22, -12], [8, 8], [4, 22], [2, 36], [-10, 44], [-30, 42], [-40, 32], [-44, 26], [-40, 16], [-34, 17]], l: 'M52-48L56-36L56-22M56-36L36-26L28-20L22-12L8 8L4 22L2 36L-10 44L-30 42L-40 32L-44 26L-40 16L-34 17', t: 'Scorpius. In Java it is kalapa doyong, the coconut palm that leans.' },
  { s: [[0, -34], [4, 22], [-16, -4], [16, -10], [9, 6], [-48, 6], [-72, 14], [-30, -40], [-50, -30], [20, -48], [40, -20], [46, 20], [-20, 40], [30, 44], [64, 0]], l: 'M0-34L4 22M-16-4L16-10', t: 'The Southern Cross. In Java it is gubug penceng, the little hut that leans, and it shows the way south.' },
  { s: [[0, 0], [-36, 8], [-36, -3], [20, 22], [48, 14], [28, -20], [45, -28], [51, -6], [34, -34], [-70, -42], [-62, 44], [84, -50], [92, 36], [-12, 52], [2, -56]], l: 'M-36 8L0 0L20 22L48 14L28-20L0 0M28-20L45-28', t: 'The Pleiades. In Java they are lintang kartika, and most people count seven.' },
];
function silence(c) {
  const sky = c.edition > 1 && SKY[c.edition - 2], p = shelf('sq-n', 'Day of silence', `<p role="status">Be still for 30 seconds. Nothing to tap.</p><div aria-hidden="true">${sky ? `<svg viewBox="-90 -62 180 124" width="180" height="124"><path d="${sky.l}" fill="none" stroke="#94a3b8" stroke-width="1"/></svg>` : ''}${Array.from({ length: 15 }, (_, i) => `<i style="${sky ? `left:calc(50% + ${sky.s[i][0] - 2}px);top:${sky.s[i][1] + 63}px` : `left:${(i * 61 + 7) % 94 + 2}%;top:${(i * 37 + 11) % 78 + 8}%`}"></i>`).join('')}</div>`); if (!p) return;
  const msg = p.querySelector('p'), l = [...p.querySelectorAll('i')]; let t = 0, seen = false, done = false;
  const paint = () => l.forEach((e, i) => e.classList.toggle('on', t >= (i + 1) * 2));
  const stir = () => { if (done || !t) return; t = 0; paint(); msg.textContent = 'Be still for 30 seconds. The stars start again.' };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) stir() }, { threshold: .6 }); io.observe(p);
  const iv = setInterval(() => { if (done || !seen || document.hidden) return; t++; paint(); if (t >= 30) { done = true; p.classList.add('ok'); const st = stampText(c.finish()); msg.textContent = `${sky ? sky.t : 'Fifteen stars, and not a sound.'}${st ? ' ' + st[0].toUpperCase() + st.slice(1) + '.' : ''}` } }, 1000);
  const EV = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchmove']; EV.forEach(e => addEventListener(e, stir, { passive: true }));
  return () => { io.disconnect(); clearInterval(iv); EV.forEach(e => removeEventListener(e, stir)); p.remove() };
}
// the city keeps the day too: no lights, no traffic, nobody outside, no events and no sound
function dark(c) {
  const K = c.city, w = K.wd, all = w.parentElement; K.hush(1); K.log('🌌 nyepi · the city stays in, the lights stay off'); // all: the street and the front lot
  const off = keep(() => { all.querySelectorAll('.wd, .lot').forEach(e => e.classList.add('sq-ny')); all.querySelectorAll('.ac:not(.sq-out)').forEach(e => { e.classList.add('sq-out') }) }, 1500);
  return () => { off(); K.hush(0); for (const k of ['sq-ny', 'sq-out']) all.querySelectorAll('.' + k).forEach(e => e.classList.remove(k)) };
}

// ==================== Easter ====================
const EGGC = [['#f472b6', '#fef9c3'], ['#38bdf8', '#f8fafc'], ['#facc15', '#16a34a'], ['#a78bfa', '#fde68a'], ['#fb923c', '#f8fafc'], ['#4ade80', '#f472b6'], ['#f87171', '#bae6fd']];
const EGG = shape(add => { for (let y = 0; y < 11; y++) { const r = [2, 3, 4, 4, 4, 4, 3, 3, 2, 2, 1][y]; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (x * x + z * z <= r * r + 1) add(x, y, z, y === 3 || y === 7 ? '#fef9c3' : y === 5 ? (x + z + 9) % 2 ? '#38bdf8' : '#f8fafc' : '#f472b6') } });
const egg = i => { const [a, b] = EGGC[i]; return `<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M10 3h8l5 8v11l-5 7h-8l-5-7V11z" fill="${a}"/><path d="${['M5 13h18v4H5zM6 21h16v3H6z', 'M8 12h4v4H8zM16 12h4v4h-4zM12 17h4v4h-4zM8 22h4v4H8zM16 22h4v4h-4z', 'M5 15l4 4 5-4 5 4 4-4v4l-4 4-5-4-5 4-4-4z'][i % 3]}" fill="${b}"/><path d="M10 6h2v7h-2z" fill="#fff" opacity=".5"/></svg>` };
// on 1 April 2029 Easter is April Fools' Day too: one of the seven is a fake that hops to another part at the first touch
function eggs(c) {
  const s = saved('easter-' + year(c), c, { got: [] }), offs = [], lane = c.season.main ? 1 : 0, fake = c.season.combos.includes('easter+aprilfools') ? Math.floor(c.random() * 7) : -1;
  const found = (k, b) => { s.v.got.push(k); s.save(); const n = s.v.got.length, st = n === 7 ? stampText(c.finish()) : ''; sign(b, `${n} of 7 eggs${n === 7 ? ', that is all of them' : ''}${st ? ' · ' + st : ''}`) };
  HIDE.forEach((k, i) => {
    if (s.v.got.includes(k)) return; const lay = (at, l, f) => offs.push(hide(at, 'sq-e', egg((i + (c.edition - 1) * 2) % 7), 'Pick up the painted egg', f, l)), real = b => found(k, b), to = (i + 3) % 7;
    if (i !== fake) lay(i, lane, real); else if (s.v.hop) lay(to, lane + 1, real);
    else lay(i, lane, b => { s.v.hop = 1; s.save(); say(sfx.toggle); sign(b, `april fool, it hopped off to ${HIDE[to]}`); lay(to, lane + 1, real) });
  });
  return () => offs.forEach(f => f());
}
// the city's game: a child looks for three eggs, and only the visitor knows which way
function hunt(c) {
  const K = c.city, T = timers(K); let kid = null, basket = [], n = 0, walking = false, last = 1e9;
  const place = () => { basket.forEach(e => e.remove()); basket = [0, 1, 2].map(i => K.put('sq-eg', egg(i * 2), [470, 640, 830][i] + Math.round(c.random() * 60 - 30), 31)); n = 0 };
  const near = () => { const l = basket.filter(e => !e._got).map(e => [Math.abs(e.offsetLeft - kid._x), e]).sort((a, b) => a[0] - b[0]); return l[0] || [1e9] };
  const off = keep(() => { if (K.life() < 3 || K.paused()) return; if (!basket.length || !basket[0].isConnected) place(); if (!kid || !kid.isConnected) { kid = K.ped(K.X(550)); kid.classList.add('sq-kid'); kid._x = K.X(550); const e = document.createElement('i'); e.className = 'sq-b'; kid.append(e); K.say(kid, 'which way?', 4000) } }, 2000);
  async function step(d) {
    if (!kid || !kid.isConnected) return K.log('🥚 the egg hunt starts when the park has people'); if (walking) return; if (n === 3) { place(); last = 1e9 } walking = true;
    try { await K.move(kid, Math.max(K.X(420), Math.min(K.X(900), kid._x + d * 46)), 80) } catch {} walking = false; if (!kid.isConnected) return; const [far, e] = near(); kid.querySelectorAll('.bub').forEach(b => b.remove());
    if (far < 30) { e._got = 1; e.classList.add('got'); n++; last = 1e9; K.snd('chime'); K.say(kid, '🥚!', 1600); if (n === 3) { const st = stampText(c.finish()); K.log(`🧺 three eggs in the basket${st ? ' · 📮 ' + st : ''}`, '#facc15') } else K.log(`🧺 ${n} of 3 eggs found`) }
    else { K.say(kid, far < last ? 'warmer!' : 'colder…', 1500); last = far }
  }
  const L = hudBtn(c, 'sq-l', '⬅️', 'Egg hunt: go left', () => step(-1)), R = hudBtn(c, 'sq-r', '➡️', 'Egg hunt: go right', () => step(1));
  return () => { T.stop(); off(); L.remove(); R.remove(); basket.forEach(e => e.remove()); kid && kid.remove() };
}
const basketP = wear(() => { const e = document.createElement('i'); e.className = 'sq-b'; return e });

const CSS = `.sq-v{position:absolute;right:72px;bottom:64px;z-index:1;display:flex;flex-direction:column;align-items:center;gap:6px}.sq-vb{width:132px;padding:6px 4px;border:1px solid #1f5f56;border-radius:12px;background:#0f2f2b;color:#e6edf3;cursor:pointer;font:600 11.5px/1.3 var(--mono)}.sq-vb svg{display:block;width:76px;height:76px;margin:0 auto 2px}.sq-vb i{font-style:normal}
.sq-k{position:absolute;width:64px;height:52px;z-index:4}.sq-k.on{filter:brightness(.8)}.sq-f{position:absolute;left:15px;top:14px;line-height:0}
.sq-fr svg{animation:sqHop 3.4s steps(1) infinite;transform-origin:50% 100%}@keyframes sqHop{82%{transform:translateY(-7px) scale(1,1.12)}88%{transform:none}94%{transform:translateY(-7px) scale(1,1.12)}}.wd .clk.sq-stop{background:#22c55e;color:#052e16}
.sq-c{position:absolute;left:3px;top:-3px;width:11px;height:5px;background:#22c55e;border-radius:3px 3px 0 0}.sq-c::before{content:"";position:absolute;left:0;top:-3px;width:3px;height:3px;background:#22c55e;box-shadow:8px 0 #22c55e}
.sq-n div{position:relative;height:150px;border-radius:10px;background:linear-gradient(#070b18,#111a38);overflow:hidden}.sq-n div::after{content:"";position:absolute;left:0;right:0;bottom:0;height:34px;background:#05070f;clip-path:polygon(0 60%,12% 30%,24% 62%,40% 8%,54% 58%,70% 26%,84% 60%,100% 34%,100% 100%,0 100%)}.sq-n i{position:absolute;width:4px;height:4px;background:#fef9c3;opacity:0;transition:opacity 1.6s}.sq-n i:nth-child(3n){width:6px;height:6px}.sq-n i.on{opacity:1}.sq-n svg{position:absolute;left:calc(50% - 90px);top:3px;opacity:0;transition:opacity 1.6s}.sq-n.ok svg{opacity:.6}
.wd.sq-ny .bld .body i,.wd.sq-ny .bld.door-on .body i.on{background:#1b2221!important;box-shadow:none!important;animation:none!important}.wd.sq-ny .bld .door{background:#10171a}.sq-ny .lamp::after{visibility:hidden}.lot.sq-ny .mall{filter:brightness(.3) saturate(.5)}.sq-ny .sq-out{opacity:0!important;pointer-events:none}.wd.sq-ny .stars{opacity:1}
.sq-eg{position:absolute;width:14px;height:16px;z-index:4;line-height:0}.sq-eg svg{width:14px;height:16px}.sq-eg.got{opacity:0;translate:0 -18px;transition:opacity .4s,translate .4s}.sq-kid .bd{scale:.78;transform-origin:50% 100%}.sq-b{position:absolute;left:13px;top:22px;width:10px;height:7px;background:#d97706;border-radius:1px 1px 4px 4px}.sq-b::before{content:"";position:absolute;left:1px;top:-3px;width:3px;height:3px;background:#f472b6;box-shadow:4px 0 #38bdf8}
.fx-low .sq-fr svg{animation-play-state:paused}
@media (max-width:860px){.sq-v{position:static;margin-top:4px}.contact:has(>.sq-v)>.resp{order:1}}
@media (prefers-reduced-motion:reduce){.sq-fr svg{animation:none}.sq-n i,.sq-n svg,.sq-eg.got{transition:none}}`;
if (!document.getElementById('sq-css')) { const s = document.createElement('style'); s.id = 'sq-css'; s.textContent = CSS; document.head.append(s) }

export default {
  valentine: { slots: { stickers: sticker(HEART), desk: onDesk(HEART), people: tinted(carry), toyPage: fold, toyCity: dayCity(flowers) } },
  leap: { slots: { stickers: sticker(FROG), desk: onDesk(FROG), people: tinted(cap), toyPage: frog, toyCity: dayCity(leapCity) } },
  nyepi: { slots: { toyPage: silence, toyCity: dark } },
  easter: { slots: { stickers: sticker(EGG), desk: onDesk(EGG), people: tinted(basketP), toyPage: eggs, toyCity: dayCity(hunt) } },
};
