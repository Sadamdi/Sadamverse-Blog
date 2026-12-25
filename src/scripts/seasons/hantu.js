// The night of ghosts, 25 to 31 October, the local version of Halloween: friendly ones only, no blood and no sudden noise.
// On the page a torch button turns the lights off, and five ghosts hide in the dark (Esc turns them on again). In the city
// a tuyul runs off with some coins; it always gives them back. On Diwali the ghosts stay out of Contact and the lit block.
import { say, sfx } from '../sfx.js';
import { roomThing, shape, flat, sticker, hang, onDesk, withHero, still, sign, stampText, rowBtn, hide, HIDE } from '../season-kit.js';
import { inStreet, keep, garland, wear, timers, hudBtn, onTap, peak, roofs, url } from '../season-city.js';

const PUMP = '#f97316', DARK = '#1f2937', SHEET = '#f8fafc';
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; e.setAttribute('aria-hidden', 'true'); return e };
const diwali = c => c.season.combos.includes('hantu+diwali');
// a pocong, tied at the top and quite pleased with itself
const POCONG = flat(['...ww...', '..wggw..', '...ww...', '..wwww..', '.wwwwww.', '.wssssw.', '.wskksw.', '.wssssw.', '.wspssw.', '.wwwwww.', '.wggggw.', '.wwwwww.', '.wwwwww.', '..wwww..', '..wggw..', '..wwww..'], { w: SHEET, g: '#cbd5e1', s: '#e8c39e', k: '#111827', p: '#fb7185' }, 4);
const PUMPKIN = shape((add, box) => { [[0, 3], [1, 4], [2, 5], [3, 5], [4, 5], [5, 4], [6, 3]].forEach(([y, r]) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (x * x + z * z <= r * r + 1) add(x, y, z, (Math.abs(x) + 20) % 3 ? PUMP : '#ea580c') }); box(0, 7, 0, 1, 2, 1, '#166534'); [[-3, 4], [-2, 4], [2, 4], [3, 4], [-3, 1], [-2, 2], [-1, 1], [0, 2], [1, 1], [2, 2], [3, 1]].forEach(([x, y]) => add(x, y, 5, '#fde047')) });
const bulb = i => `<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v8" stroke="#2a3734" stroke-width="3"/><g class="sg-l" style="--i:${i}">${i % 3 ? `<path d="M8 10h12l4 5v9l-4 5H8l-4-5v-9z" fill="${PUMP}"/><path d="M12 6h4v5h-4z" fill="#166534"/><path d="M8 16h4v4H8zM16 16h4v4h-4zM8 23h12v2H8z" fill="#fde68a"/>` : `<path d="M8 9h12l2 3v17l-3-3-3 3-2-3-2 3-3-3-3 3V12z" fill="${SHEET}"/><path d="M9 14h3v4H9zM16 14h3v4h-3z" fill="${DARK}"/>`}</g></svg>`;

const cable = c => { const off = hang(bulb)(c); c.el.classList.add('sg-dim'); return () => { off(); c.el.classList.remove('sg-dim') } };
// the PC's lights dip now and then, and once in a while something looks out of the monitor
const monitor = withHero((H, c) => {
  const quiet = still(c);
  H.screen = (g, W, h, t) => {
    const k = quiet ? 0 : Math.max(0, Math.sin(t * .7) + Math.sin(t * 1.9) * .6 - 1.1) / .5; H.lamp = quiet ? 1 : 1 - Math.min(.85, k); if (k) { g.fillStyle = `rgba(5,8,12,${Math.min(.55, k * .6)})`; g.fillRect(0, 0, W, h) }
    const p = quiet ? .5 : Math.max(0, Math.sin(t * .33) - .55) / .45, x = W * .47, y = h - p * 130; if (p <= 0) return; // it peeks over the bottom edge
    g.fillStyle = SHEET; g.fillRect(x, y, 90, 140); g.fillRect(x + 12, y - 14, 66, 14); g.fillStyle = DARK; g.fillRect(x + 20, y + 26, 14, 22); g.fillRect(x + 56, y + 26, 14, 22); g.fillStyle = '#fb7185'; g.fillRect(x + 8, y + 54, 12, 8); g.fillRect(x + 70, y + 54, 12, 8);
  };
  H.draw(); return () => { H.screen = null; H.lamp = 1; H.draw() };
});
// the terminal mistypes a word, notices, and puts it right
function terminal(c) {
  const last = c.el.querySelector('.cmd.last'); if (!last) return; const p = document.createElement('p'), OOPS = ['the server room is hunted', 'nothing in the logs, nothing behing you', 'boo is not a valid commnad'], GOOD = ['the server room is haunted', 'nothing in the logs, nothing behind you', 'boo is not a valid command'];
  p.className = 'cmd sz-l sg-t'; p.setAttribute('aria-hidden', 'true'); last.before(p); if (still(c)) { p.textContent = '# ' + GOOD[0]; return () => p.remove() }
  // type the wrong line, wait, rub it out as far as the mistake, type the right one, wait
  let n = 0, k = 0, wait = 0, step = 0; const t = setInterval(() => {
    if (document.hidden || wait-- > 0) return; wait = 0; const bad = OOPS[n % 3], good = GOOD[n % 3]; let same = 0; while (bad[same] === good[same]) same++;
    if (step === 0 && ++k >= bad.length) { step = 1; wait = 10 } else if (step === 1 && --k <= same) step = 2; else if (step === 2 && ++k >= good.length) { step = 3; wait = 90 } else if (step === 3) { step = k = 0; n++ }
    p.textContent = '# ' + (step < 2 ? bad : good).slice(0, k);
  }, 70); return () => { clearInterval(t); p.remove() };
}
// a shadow crosses the window of the room every now and then
const SHADOW = flat(['..kkk..', '.kkkkk.', '.kkkkk.', '..kkk..', '.kkkkk.', 'kkkkkkk', 'kkkkkkk', 'k.kkk.k', '..kkk..', '..kkk..', '..k.k..'], { k: '#0b1020' }, 1);
function playground(c) {
  const room = document.getElementById('c'), v = c.el.querySelector('.pgv');
  if (room && room._room) {
    const a = room._room.add(roomThing(c, PUMPKIN), { x: -3.45, y: .82, z: -3.86, size: .3, glow: '#fb923c' }), b = room._room.add(SHADOW, { x: 1.2, y: 1.25, z: -4.94, size: 1 }), g = b.g; let t = 0; g.visible = false;
    if (!still(c)) t = setInterval(() => { if (document.hidden) return; const k = performance.now() / 1000 % 24; g.visible = k < 5; if (g.visible) g.position.x = 1.25 + k / 5 * 1.5 }, 50); return () => { clearInterval(t); a(); b() };
  }
  const w = v && v.querySelector('.room .win'); if (!w) return; const e = el('i', 'sg-sh'); w.append(e); return () => e.remove();
}

// ---------- the page's game: a torch in the dark. The dark only comes with the button, and Esc or the button ends it
const G = b => `<svg viewBox="0 0 28 32" aria-hidden="true">${b}</svg>`, EYES = (y, k = DARK) => `<path d="M9 ${y}h3v4H9zM16 ${y}h3v4h-3z" fill="${k}"/>`;
const GHOSTS = [
  ['pocong', 'hops, because of the wrapping', G(`<path d="M12 0h4v4h-4zM8 4h12v26H8z" fill="${SHEET}"/><path d="M10 8h8v9h-8z" fill="#e8c39e"/><path d="M8 20h12v2H8zM10 27h8v2h-8z" fill="#cbd5e1"/><path d="M11 10h2v3h-2zM15 10h2v3h-2z" fill="${DARK}"/>`)],
  ['kuntilanak', 'just wants somebody to laugh with', G(`<path d="M7 1h14v18H7z" fill="#111827"/><path d="M10 5h8v9h-8z" fill="#f5e1cf"/><path d="M6 14h16l3 17H3z" fill="${SHEET}"/><path d="M7 14h3v9H7zM18 14h3v9h-3z" fill="#111827"/><path d="M11 7h2v3h-2zM15 7h2v3h-2zM12 12h4v1h-4z" fill="#111827"/>`)],
  ['tuyul', 'counts coins, badly', G(`<path d="M7 3h14v13H7z" fill="#a7c7a0"/><path d="M10 16h8v9h-8zM10 25h3v5h-3zM15 25h3v5h-3z" fill="#a7c7a0"/><path d="M9 20h10v5H9z" fill="${SHEET}"/>${EYES(7)}<path d="M20 17h5v5h-5z" fill="#facc15"/>`)],
  ['genderuwo', 'big, hairy, afraid of the vacuum cleaner', G(`<path d="M4 5h20v24H4z" fill="#44403c"/><path d="M2 12h4v12H2zM22 12h4v12h-4z" fill="#57534e"/><path d="M6 2h4v4H6zM18 2h4v4h-4z" fill="#57534e"/>${EYES(9, '#fde047')}<path d="M10 18h8v3h-8z" fill="${SHEET}"/>`)],
  ['server ghost', 'the process nobody dares to kill -9', G(`<path d="M5 3h18v27l-3-3-3 3-3-3-3 3-3-3-3 3z" fill="#5eead4"/><path d="M8 7h12v3H8zM8 19h12v3H8z" fill="#0f766e"/><path d="M17 8h2v1h-2zM17 20h2v1h-2z" fill="#facc15"/>${EYES(12)}`)],
];
const WHERE = [1, 2, 3, 4, 0], ALT = 6; // in Skills, Selected work, Projects, the timeline and Stats; never in Contact
const TORCH = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 10h12v8H3z" fill="currentColor"/><path d="M15 7h4v14h-4z" fill="#f97316"/><path d="M21 9l5-3M21 14h6M21 19l5 3" stroke="#facc15" stroke-width="2"/></svg>';
function toyPage(c) {
  const b = rowBtn('sg-b', TORCH, 'Turn the lights off and look for five ghosts'); if (!b) return; let on = false, dark = null, bar = null, offs = [], got = new Set(), x = innerWidth / 2, y = innerHeight / 2;
  const light = (a, d) => { x = a; y = d; if (dark) { dark.style.setProperty('--x', x + 'px'); dark.style.setProperty('--y', y + 'px') } }, move = e => light(e.clientX, e.clientY), touch = e => { const t = e.touches[0]; if (t) light(t.clientX, t.clientY) };
  const focus = e => { if (e.target.closest && e.target !== document.body && !e.target.closest('.sg-bar')) { const r = e.target.getBoundingClientRect(); light(r.left + r.width / 2, r.top + r.height / 2) } }, key = e => { if (e.key === 'Escape') { e.stopPropagation(); stop() } };
  const spare = () => { const t = document.getElementById('contact'); if (dark && t) dark.style.clipPath = `inset(0 0 ${Math.max(0, innerHeight - t.getBoundingClientRect().top)}px)` }; // on Diwali Contact stays bright
  const label = () => { bar.querySelector('span').textContent = `${got.size} of 5 ghosts` };
  function start() {
    on = true; b.setAttribute('aria-pressed', 'true'); dark = el('div', 'sg-dark'); document.body.append(dark); bar = document.createElement('div'); bar.className = 'sg-bar'; bar.innerHTML = '<span role="status"></span><button type="button">lights on</button>'; bar.querySelector('button').onclick = stop; document.body.append(bar); label(); light(x, y); if (diwali(c)) { spare(); addEventListener('scroll', spare, { passive: true }) }
    addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true }); addEventListener('touchmove', touch, { passive: true }); addEventListener('focusin', focus); addEventListener('keydown', key, true);
    GHOSTS.forEach(([name, line, svg], i) => { if (!got.has(name)) offs.push(hide(WHERE[i], 'sg-gh', svg, 'Something is here', q => found(q, name, line), c.season.second || c.season.main !== 'hantu' ? 1 : 0)) }); say(sfx.toggle);
  }
  function found(q, name, line) { got.add(name); label(); if (got.size < 5) return sign(q, `${name}: ${line}`, 4200); const st = stampText(c.finish()); sign(q, `${name}: ${line}${st ? ' · ' + st : ''}`, 6000); setTimeout(() => { if (on) stop(); got = new Set() }, 2600) }
  function stop() {
    if (!on) return; on = false; b.setAttribute('aria-pressed', 'false'); dark.remove(); bar.remove(); dark = bar = null; offs.forEach(f => f()); offs = []; say(sfx.toggle);
    removeEventListener('scroll', spare); removeEventListener('pointermove', move); removeEventListener('pointerdown', move); removeEventListener('touchmove', touch); removeEventListener('focusin', focus); removeEventListener('keydown', key, true);
  }
  b.setAttribute('aria-pressed', 'false'); b.onclick = () => on ? stop() : start(); return () => { stop(); b.remove() };
}

// ==================== the footer city ====================
const ROOF = url(44, 14, "<path d='M0 1q11 8 22 0t22 0' stroke='#475569' fill='none'/><path d='M4 5h9v7H4z' fill='#f97316'/><path d='M6 7h2v2H6zM10 7h2v2h-2z' fill='#fde68a'/><path d='M28 4h8v9l-2-2-2 2-2-2-2 2z' fill='#f8fafc'/><path d='M30 6h1v2h-1zM33 6h1v2h-1z' fill='#111827'/>");
const PORCH = '<svg viewBox="0 0 22 18" width="22" height="18"><path d="M4 5h14l4 4v6l-3 3H3l-3-3V9z" fill="#f97316"/><path d="M10 1h3v5h-3z" fill="#166534"/><path d="M5 8h3v3H5zM14 8h3v3h-3zM5 13h12v2H5z" fill="#fde047"/></svg>';
const TUYUL = '<svg viewBox="0 0 24 30" width="24" height="30"><path d="M6 1h12v11H6z" fill="#a7c7a0"/><path d="M9 4h2v3H9zM14 4h2v3h-2z" fill="#111827"/><path d="M10 9h5v1h-5z" fill="#111827"/><path d="M8 12h8v8H8z" fill="#a7c7a0"/><path d="M7 17h10v5H7z" fill="#f8fafc"/><g class="lg"><path d="M8 22h3v7H8zM13 22h3v7h-3z" fill="#8fb387"/></g><path d="M16 11h8v8h-8z" fill="#a16207"/><path d="M18 13h4v4h-4z" fill="#facc15"/></svg>';
const TRAM = `<svg viewBox="0 0 210 34" width="210" height="34"><g fill="#a5f3fc" opacity=".55"><path d="M0 4h66v24H0zM72 4h66v24H72zM144 4h54l12 10v14h-66z"/></g><g fill="#0b1020" opacity=".7"><path d="M6 9h12v10H6zM24 9h12v10H24zM42 9h12v10H42zM78 9h12v10H78zM96 9h12v10H96zM114 9h12v10h-12zM150 9h12v10h-12zM168 9h12v10h-12z"/></g><g fill="#f8fafc"><path d="M27 11h6v8h-6zM99 11h6v8h-6zM171 11h6v8h-6z"/></g><path d="M0 28h210v3H0z" fill="#5eead4" opacity=".5"/></svg>`;
const BROOM = '<svg viewBox="0 0 60 30" width="60" height="30" aria-hidden="true"><path d="M8 20h44v3H8z" fill="#92400e"/><path d="M0 15h12v13H0z" fill="#d6b36a"/><path d="M2 15h2v13H2zM7 15h2v13H7z" fill="#a16207"/><path d="M26 6h12v14H26z" fill="#1f2937"/><path d="M28 1h8v6h-8z" fill="#e8c39e"/><path d="M24 2h16v2H24zM29 -4h7v6h-7z" fill="#111827"/></svg>';
function street(c) {
  const K = c.city, T = timers(K), offs = [garland(c, 'sg-g'), peak(c, ['lost in the fog', 'sudden blackout at the warung', 'blackout at the night market'])]; let fog = null, night = -1, told = 0; const porch = [];
  offs.push(keep(() => { if (!fog || !fog.isConnected) { fog = el('div', 'sg-fog', '<i></i><i></i>'); K.wd.append(fog) } roofs(K).forEach((b, i) => { if (b.querySelector('.sg-po') || b.classList.contains('sw-lit') || (!c.first && i % 2)) return; const e = el('b', 'sg-po', PORCH); b.append(e); porch.push(e) }) }));
  const dark = () => { if (K.paused() || K.life() < 3 || K.busy() || (K.hr() > 5 && K.hr() < 18)) return; K.wd.classList.add('sg-out'); if (!told++) K.log('🕯️ the lights go out for a moment · somebody says it is only the fuse'); T.later(() => K.wd.classList.remove('sg-out'), still(c) ? 1500 : 2600) };
  // once a night an empty train passes over the houses, on no track at all
  const tram = () => { const h = K.hr(); if (h > 4 && h < 21 || night === K.day() || K.paused() || still(c) || K.life() < 4) return; night = K.day(); const t = K.act('sg-tr', TRAM, K.wd._lit || -220, 96); // it keeps off a block that Diwali has lit
    K.log('🚃 the 00:00 train · not on the timetable, nobody at the wheel', '#5eead4'); K.move(t, K.wd.clientWidth + 230, 90).then(() => t.remove()).catch(() => t.remove()) };
  T.later(dark, 9000); T.every(dark, 52e3); T.every(tram, 5000);
  return () => { T.stop(); offs.forEach(f => f()); fog && fog.remove(); porch.forEach(e => e.remove()); K.wd.classList.remove('sg-out'); c.el.querySelectorAll('.sg-tr').forEach(e => e.remove()) };
}
// whatever comes from space this week arrives on a broom
const sky = c => { const off = keep(() => c.el.querySelectorAll('.ufo:not(.sg-bm)').forEach(u => { u.classList.add('sg-bm'); u.insertAdjacentHTML('beforeend', `<b class="sg-br">${BROOM}</b>`) }), 900); return () => { off(); c.el.querySelectorAll('.sg-bm').forEach(u => { u.classList.remove('sg-bm'); u.querySelectorAll('.sg-br').forEach(e => e.remove()) }) } };
const people = wear((p, n) => { p.style.setProperty('--c', ['#4c1d95', '#1f2937', PUMP][n % 3]); return el('i', n % 2 ? 'sg-hat' : 'sg-ear') });
const moon = c => { const off = keep(() => { const v = c.el.querySelector('.wl-scn[data-w=moon] .wl-v'); if (v && !v.querySelector('.sg-poc')) v.append(el('div', 'sg-poc', GHOSTS[0][2])) }, 1200); return () => { off(); c.el.querySelectorAll('.sg-poc').forEach(e => e.remove()) } };

// the city's game: a tuyul runs along the street with a few coins. Tap it, or the button, and they come back. The coins
// are never taken from the visitor's own count, so nothing can be lost
function toyCity(c) {
  const K = c.city, T = timers(K), NEED = 3; let t = null, n = 0, took = 0, told = 0; const all = [];
  const go = () => {
    if (t && t.isConnected || K.life() < 3 || K.paused()) return; const lit = K.wd._lit || 0, left = !lit && Math.random() < .5, W = K.wd.clientWidth; took = 3 + Math.random() * 6 | 0; t = K.act('sg-ty szc-t', TUYUL, still(c) ? Math.max(lit, K.X(560)) : left ? -30 : W + 30, 34); all.push(t);
    if (!told++) K.log(`🪙 a tuyul runs off with ${took} coins · tap it, it always gives them back`); if (still(c)) return; const me = t, pass = async () => { try { while (me.isConnected && me === t) { await K.move(me, W - 60, 90); await K.move(me, Math.max(30, lit), 90) } } catch {} }; pass();
  };
  function grab() {
    if (!t || !t.isConnected) return K.log('🪙 no tuyul in sight · it never stays away for long'); const me = t; t = null; me.classList.remove('szc-t'); n++; K.snd('chime'); K.say(me, '🙇', 1200); T.later(() => me.remove(), 1300);
    if (n < NEED) return K.log(`🪙 all ${took} coins back · ${n} of ${NEED}, there is another one`); n = 0; const st = stampText(c.finish()); K.snd('cheer'); K.log(`🪙 every coin is back where it was, and three tuyul say sorry${st ? ' · 📮 ' + st : ''}`, '#facc15');
  }
  const b = hudBtn(c, 'sg-hb', '👻', 'Catch the tuyul', grab), tap = onTap(c, '.sg-ty', grab); T.later(go, 1800); T.every(go, 2600);
  return () => { T.stop(); tap(); b.remove(); all.forEach(e => e.remove()) };
}

const CSS = `.sg-l{animation:sgLow 5s ease-in-out infinite;animation-delay:calc(var(--i)*-1.7s)}@keyframes sgLow{0%,62%,100%{opacity:.9}70%{opacity:.35}76%{opacity:.8}84%{opacity:.4}}
.sg-dim .cab-l{opacity:.55}
.sg-sh{position:absolute;left:-24px;bottom:0;width:20px;height:32px;background:#0b1020;clip-path:polygon(30% 0,70% 0,80% 25%,100% 45%,86% 100%,14% 100%,0 45%,20% 25%);opacity:.8;animation:sgPass 14s linear infinite}.room .win{overflow:hidden}@keyframes sgPass{0%,60%{transform:none}90%,100%{transform:translateX(110px)}}
.sg-dark{position:fixed;inset:0;z-index:60;pointer-events:none;background:radial-gradient(circle at var(--x) var(--y),#0000 0 88px,#05070be0 170px,#05070bf5 260px)}
.sg-bar{position:fixed;z-index:71;left:0;right:0;bottom:calc(84px + env(safe-area-inset-bottom));width:max-content;margin:auto;display:flex;align-items:center;gap:10px;padding:4px 4px 4px 14px;border:1px solid #26302e;border-radius:12px;background:#0b0d0d;color:#d6dcda;font:600 12px/1.4 var(--mono)}.sg-bar button{min-height:44px;padding:0 14px;border:0;border-radius:9px;background:#facc15;color:#111827;font:700 12px var(--mono);cursor:pointer}.sg-bar button:focus-visible{outline:2px solid #2dd4bf;outline-offset:2px}
.sg-gh svg{animation:sgBob 2.6s ease-in-out infinite alternate}@keyframes sgBob{to{transform:translateY(-5px)}}
.sg-g{background-image:${ROOF};background-size:44px 14px}.sg-po{position:absolute;left:50%;bottom:0;margin-left:12px;width:22px;height:18px;line-height:0;z-index:4;pointer-events:none}.wd.night .sg-po{filter:drop-shadow(0 0 7px #f97316)}
.sg-fog{position:absolute;inset:auto 0 26px;height:110px;z-index:5;pointer-events:none;overflow:hidden}.sg-fog i{position:absolute;left:-30%;width:160%;height:64px;bottom:0;background:radial-gradient(ellipse at 20% 100%,#cbd5e166,#0000 60%),radial-gradient(ellipse at 55% 100%,#cbd5e14d,#0000 55%),radial-gradient(ellipse at 85% 100%,#cbd5e166,#0000 60%);animation:sgFog 38s ease-in-out infinite alternate}.sg-fog i+i{height:96px;opacity:.55;animation-duration:61s;animation-direction:alternate-reverse}@keyframes sgFog{from{transform:translateX(-9%)}to{transform:translateX(9%)}}
.wd.sg-out .bld .body{filter:brightness(.3)!important}.wd.sg-out .bld.door-on .body i.on{background:#1f2937!important;box-shadow:none!important}.wd.sg-out .bld.sw-lit .body{filter:none!important}
.sg-tr{width:210px;height:34px;z-index:4;opacity:.8;animation:sgIn 1.6s;filter:drop-shadow(0 0 10px #5eead4)}
@keyframes sgIn{from{opacity:0}}
.ufo.sg-bm>svg{visibility:hidden}.sg-br{position:absolute;left:0;top:-4px;line-height:0}.sg-br svg{overflow:visible}
.sg-hat{position:absolute;left:1px;top:-8px;width:16px;height:9px;background:#111827;clip-path:polygon(50% 0,72% 70%,100% 70%,100% 100%,0 100%,0 70%,28% 70%)}.sg-ear{position:absolute;left:3px;top:-3px;width:12px;height:5px;background:linear-gradient(90deg,#f97316 0 4px,#0000 4px 8px,#f97316 8px)}
.sg-poc{position:absolute;left:58%;bottom:58px;width:28px;height:32px;animation:sgHop 3.4s cubic-bezier(.3,0,.7,1) infinite;pointer-events:none}@keyframes sgHop{0%,100%{transform:none;animation-timing-function:cubic-bezier(.2,.7,.4,1)}50%{transform:translate(34px,-92px);animation-timing-function:cubic-bezier(.6,0,.8,.3)}}
.sg-ty{width:24px;height:30px;z-index:7}.sg-ty .lg{animation:sgRun .28s steps(2) infinite}@keyframes sgRun{to{transform:translateY(-3px)}}
.fx-low :is(.sg-l,.sg-gh svg,.sg-fog i,.sg-poc,.sg-ty .lg,.sg-sh){animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.sg-l,.sg-gh svg,.sg-fog i,.sg-poc,.sg-ty .lg,.sg-sh{animation:none}.sg-sh{left:20px}}`;
if (!document.getElementById('sg-css')) { const s = document.createElement('style'); s.id = 'sg-css'; s.textContent = CSS; document.head.append(s) }

export default { slots: { cable, stickers: c => diwali(c) && c.el.closest('#contact') ? undefined : sticker(POCONG)(c), desk: onDesk(PUMPKIN), monitor, terminal, playground, street: inStreet(street), sky, people, moon, toyPage, toyCity } };
