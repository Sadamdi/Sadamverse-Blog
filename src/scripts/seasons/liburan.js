// The long school holiday, 20 June to 14 July. Kites on the cable, a beach on the hero's monitor, and footprints in the sand
// beside the timeline. On the page a kite flies on the wind of the visitor's own scrolling; in the city it fights another
// kite, and the children run after the one that comes loose.
import { say, sfx } from '../sfx.js';
import { roomThing, shape, flat, sticker, hang, onDesk, withHero, still, stampText, shelf } from '../season-kit.js';
import { inStreet, keep, garland, wear, timers, hudBtn, onTap, peak, moment, url } from '../season-city.js';

const C = ['#f43f5e', '#facc15', '#0ea5e9', '#22c55e'];
const KITE = flat(['....r....', '...rry...', '..rrryy..', '.rrrryyy.', 'bbbbkgggg', '.bbbbggg.', '..bbbgg..', '...bbg...', '....b....', '.....k...', '....r....', '...k.....', '....y....'], { r: C[0], y: C[1], b: C[2], g: C[3], k: '#1f2937' }, 2);
// a beach ball on a small patch of sand
const BALL = shape((add, box) => { const R = 5; for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) for (let z = -R; z <= R; z++) { const q = x * x + y * y + z * z; if (q <= R * R + 2 && q >= (R - 1.6) * (R - 1.6)) add(x, y + R + 1, z, y === R || y === -R ? '#f8fafc' : [C[0], '#f8fafc', C[1], '#f8fafc', C[2], '#f8fafc'][Math.floor((Math.atan2(z, x) / Math.PI + 1) * 3) % 6]) } box(-6, 0, -5, 13, 1, 11, '#fde68a') });
const kite = i => { const a = C[i % 4], b = C[(i + 1) % 4]; return `<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v3" stroke="#2a3734" stroke-width="2"/><g class="sh-k" style="--i:${i}"><path d="M14 3l9 9-9 13L5 12z" fill="${a}"/><path d="M14 3l9 9h-9zM14 12v13L5 12z" fill="${b}"/><path d="M14 25q-5 3 0 6t0 5" stroke="${a}" stroke-width="2" fill="none"/><path d="M10 28h4v3h-4zM14 32h4v3h-4z" fill="${b}"/></g></svg>` };

// two surfboards lean on the line where the cable starts
const BOARDS = '<svg viewBox="0 0 64 120" aria-hidden="true"><g transform="rotate(-7 20 118)"><path d="M20 4q16 24 14 68-2 34-14 46Q8 106 6 72 4 28 20 4z" fill="#0ea5e9"/><path d="M19 6h2v110h-2z" fill="#e0f2fe"/><path d="M7 58h26v8H7zM7 70h26v4H7z" fill="#facc15"/></g><g transform="rotate(6 46 118)"><path d="M46 14q14 22 12 60-2 32-12 44-10-12-12-44-2-38 12-60z" fill="#f43f5e"/><path d="M45 16h2v100h-2z" fill="#ffe4e6"/><path d="M35 40l22 12v8L35 48z" fill="#f8fafc"/></g></svg>';
const cable = c => { const off = hang(kite)(c), k = c.el.querySelector('.kicker'); if (!k) return off; const e = document.createElement('i'); e.className = 'sh-bd'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = BOARDS; k.append(e); return () => { off(); e.remove() } };

// the monitor's wallpaper is a beach; the windows of the page's own screen come back when the season ends
const monitor = withHero((H, c) => {
  const quiet = still(c), px = (g, x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), w, h) };
  H.sky('day');
  H.screen = (g, W, h, t0) => {
    const t = quiet ? 0 : t0, top = 34, sea = h * .5, sand = h * .7;
    ['#38bdf8', '#7dd3fc', '#bae6fd', '#e0f2fe'].forEach((k, i) => px(g, 0, top + i * (sea - top) / 4, W, (sea - top) / 4 + 1, k));
    px(g, W * .72, 74, 72, 72, '#fef08a'); px(g, W * .72 - 10, 84, 92, 52, '#fef08a'); px(g, W * .72 + 8, 66, 56, 88, '#fef08a');
    [[.1, 90], [.42, 130]].forEach(([x, y], i) => { const q = (x * W + t * (6 + i * 3)) % (W + 160) - 120; px(g, q, y, 120, 18, '#fff'); px(g, q + 20, y - 14, 64, 14, '#fff') });
    px(g, 0, sea, W, sand - sea, '#0ea5e9'); for (let i = 0; i < 22; i++) px(g, (i * 97 + t * (i % 2 ? 10 : -8) + 2000) % W, sea + 10 + i % 6 * 16, 46, 5, i % 3 ? '#7dd3fc' : '#e0f2fe');
    px(g, 0, sand, W, h - sand, '#fde68a'); const wash = 12 + Math.round(Math.sin(t * .9) * 8); px(g, 0, sand, W, wash, '#e0f2fe'); px(g, 0, sand + wash, W, 8, '#fcd34d');
    for (let i = 0; i < 26; i++) px(g, (i * 157) % W, sand + 36 + (i * 53) % Math.max(20, h - sand - 50), 6, 4, '#f59e0b');
    px(g, 226, sand - 96, 10, 170, '#f8fafc'); for (let i = 0; i < 8; i++) px(g, 131 + i * 25, sand - 110 - Math.min(i, 7 - i) * 12, 25, 26 + Math.min(i, 7 - i) * 12, i % 2 ? '#f8fafc' : C[0]);
    px(g, 280, sand + 62, 170, 14, C[2]); px(g, 280, sand + 48, 40, 14, C[2]);
    g.fillStyle = '#0d1117'; g.fillRect(W - 372, sand + 26, 340, 78); g.fillStyle = '#2dd4bf'; g.font = '600 22px "JetBrains Mono Variable",Consolas,monospace'; g.fillText('$ out of office', W - 350, sand + 58); g.fillStyle = '#9ca3af'; g.font = '500 18px "JetBrains Mono Variable",Consolas,monospace'; g.fillText('back when the sand is out', W - 350, sand + 86);
  };
  H.draw(); return () => { H.screen = null; H.sky(null); H.draw() };
});

const mark = (sel, cls) => c => { const e = c.el.matches(sel) ? c.el : c.el.querySelector(sel); if (!e) return; e.classList.add(cls); return () => e.classList.remove(cls) };
const player = c => { const m = c.el.querySelector('#mpPc') && c.el; if (!m) return; const e = document.createElement('i'); e.className = 'sh-sun'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<svg viewBox="0 0 28 12"><path d="M0 2h28v3h-2l-2 6h-7l-2-6h-2l-2 6H4L2 5H0z" fill="#111827"/><path d="M5 5h4v2H5zM18 5h4v2h-4z" fill="#38bdf8"/></svg>'; m.append(e); return () => e.remove() };
function playground(c) {
  const room = document.getElementById('c'), v = c.el.querySelector('.pgv');
  if (room && room._room) return room._room.add(roomThing(c, BALL), { x: 5.2, y: 0, z: .3, size: .7 });
  if (!v) return; const e = document.createElement('i'); e.className = 'sh-pg'; e.innerHTML = kite(0); v.append(e); return () => e.remove();
}

// ---------- the page's game: a kite in a small sky. It goes where the pointer or the arrow keys send it, and the speed of the
// visitor's own scrolling is its wind: without wind it slowly sinks. Six clouds to touch
function toyPage(c) {
  const NEED = 6, box = shelf('sh-fly', 'Fly a kite', `<p role="status">Drag it, or use the arrow keys. Scrolling makes the wind.</p><div tabindex="0" role="application" aria-label="Kite. Use the arrow keys to touch six clouds."><svg class="ln" aria-hidden="true"><path fill="none" stroke="#475569" stroke-width="1.5"/></svg><b aria-hidden="true">${kite(1)}</b></div>`); if (!box) return;
  const sky = box.querySelector('div'), k = box.querySelector('b'), ln = box.querySelector('path'), msg = box.querySelector('p'); let x = .5, y = .6, tx = .5, ty = .5, wind = 0, sy = scrollY, st = performance.now(), n = 0, cl = null, vis = false, raf = 0, last = 0;
  const W = () => sky.clientWidth, H = () => sky.clientHeight;
  const cloud = () => { if (cl) cl.remove(); cl = document.createElement('i'); const i = n; cl.style.left = 8 + (i * 41 + 17) % 80 + '%'; cl.style.top = 10 + (i * 29 + 8) % 48 + '%'; sky.append(cl) };
  const draw = () => { const X = x * W(), Y = y * H(); k.style.transform = `translate(${X - 20}px,${Y - 20}px) rotate(${((tx - x) * 60 + wind * 8).toFixed(1)}deg)`; ln.setAttribute('d', `M${W() / 2} ${H()}Q${(W() / 2 + X) / 2} ${Math.min(H(), Y + 70)} ${X} ${Y + 14}`) };
  const touch = () => {
    if (!cl) return; const a = cl.getBoundingClientRect(), s = sky.getBoundingClientRect(); if (Math.abs(a.left + a.width / 2 - s.left - x * W()) > 34 || Math.abs(a.top + a.height / 2 - s.top - y * H()) > 30) return;
    n++; say(sfx.open); if (n < NEED) { msg.textContent = `${n} of ${NEED} clouds`; cloud(); return }
    cl.remove(); cl = null; const s2 = stampText(c.finish()); msg.textContent = `Six clouds, and the string held.${s2 ? ' ' + s2[0].toUpperCase() + s2.slice(1) + '.' : ''}`; setTimeout(() => { if (box.isConnected) { n = 0; cloud() } }, 6000);
  };
  const jump = () => { if (!still(c)) return kick(); x = tx; y = ty; draw(); touch() }; // no motion: it is simply there
  function frame(now) {
    raf = 0; if (!vis || document.hidden) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; wind *= 1 - dt * 1.4;
    ty = Math.min(.86, ty + dt * .035 - wind * dt * .5); if (ty < .12) ty = .12; // it sinks slowly, and wind lifts it
    x += (tx - x) * Math.min(1, dt * 3.2); y += (ty + Math.sin(now / 700) * .012 - y) * Math.min(1, dt * 3.2); draw(); touch(); raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && vis && !still(c)) { last = performance.now(); raf = requestAnimationFrame(frame) } };
  const aim = e => { const r = sky.getBoundingClientRect(); tx = Math.max(.04, Math.min(.96, (e.clientX - r.left) / r.width)); ty = Math.max(.12, Math.min(.86, (e.clientY - r.top) / r.height)); jump() };
  sky.addEventListener('pointermove', aim); sky.addEventListener('pointerdown', aim);
  sky.addEventListener('keydown', e => { const d = { ArrowLeft: [-.09, 0], ArrowRight: [.09, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (!d) return; e.preventDefault(); tx = Math.max(.04, Math.min(.96, tx + d[0])); ty = Math.max(.12, Math.min(.86, ty + d[1])); jump() });
  const blow = () => { const t = performance.now(), v = Math.abs(scrollY - sy) / Math.max(16, t - st); sy = scrollY; st = t; wind = Math.min(2, wind + v * .25) }; addEventListener('scroll', blow, { passive: true });
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { draw(); kick() } }); io.observe(sky); cloud(); draw();
  return () => { vis = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('scroll', blow); box.remove() };
}

// ==================== the footer city ====================
const ROOF = url(64, 22, "<path d='M15 8v14M49 8v14' stroke='#f8fafc' stroke-width='2'/><path d='M2 10q13-16 26 0z' fill='#f43f5e'/><path d='M10 10q5-14 10 0z' fill='#fff'/><path d='M36 10q13-16 26 0z' fill='#0ea5e9'/><path d='M44 10q5-14 10 0z' fill='#fff'/>");
const ICE = '<svg viewBox="0 0 58 50" width="58" height="50" aria-hidden="true"><path d="M28 6h3v18h-3z" fill="#e5e7eb"/><path d="M6 12q23-20 46 0z" fill="#fb7185"/><path d="M20 12q9-19 18 0z" fill="#fff1f2"/><path d="M4 24h50v16H4z" fill="#f8fafc"/><path d="M4 24h50v4H4zM4 36h50v4H4z" fill="#38bdf8"/><path d="M12 14l3 9h1l3-9z" fill="#d97706"/><circle cx="15" cy="13" r="4" fill="#fda4af"/><path d="M40 14l3 9h1l3-9z" fill="#d97706"/><circle cx="43" cy="13" r="4" fill="#86efac"/><circle cx="15" cy="43" r="6" fill="#111827"/><circle cx="43" cy="43" r="6" fill="#111827"/><text x="29" y="34" font-size="6.5" font-weight="800" text-anchor="middle" fill="#be123c" font-family="monospace">ICE CREAM</text></svg>';

// parasols on the roofs, an ice cream cart, children round the fountain and a few kites over the street
function street(c) {
  const K = c.city, T = timers(K), offs = [garland(c, 'sh-g'), peak(c, ['kites', 'kite festival wind'])]; let own = [], told = 0;
  offs.push(keep(() => {
    own = own.filter(e => e.isConnected); if (own.length || K.life() < 3) return; if (c.first) own.push(K.put('sh-ice', ICE, 262, 32));
    const w = document.createElement('div'); w.className = 'sh-sky'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = [[14, 150], [38, 205], [63, 165], [84, 225]].slice(0, c.mine.length > 6 ? 4 : 2).map(([x, y], i) => `<i style="left:${x}%;bottom:${y}px;--i:${i}">${kite(i)}</i>`).join(''); K.wd.append(w); own.push(w);
  }));
  const splash = () => { if (still(c) || K.paused() || K.life() < 4 || K.people() > 22) return; const h = K.hr(); if (h < 8 || h > 19) return; const p = K.ped(K.X(520 + Math.random() * 160)); p.classList.add('sh-kid', 'po-jump'); K.say(p, ['💦', '😆', '⛲'][Math.random() * 3 | 0], 1800); if (!told) { told = 1; K.log('⛲ no school · the fountain is full of children') } T.later(() => { p.classList.remove('po-jump'); K.move(p, -40, 60).then(() => p.remove()).catch(() => p.remove()) }, 5200) };
  T.every(splash, 6200); return () => { T.stop(); offs.forEach(f => f()); own.forEach(e => e.remove()) };
}
const people = wear((p, n) => { p.style.setProperty('--c', C[n % 4]); const e = document.createElement('i'); e.className = 'sh-hat'; return e });
// tours leave the pad more often than usual
function pad(c) { const K = c.city, T = timers(K); T.every(() => { if (!K.busy() && !K.paused()) K.run('rocket launch') }, 150e3); return T.stop }
const moon = c => { const off = keep(() => { const v = c.el.querySelector('.wl-scn[data-w=moon] .wl-v'); if (!v || v.querySelector('.sh-ball')) return; const e = document.createElement('i'); e.className = 'sh-ball'; e.setAttribute('aria-hidden', 'true'); v.append(e) }, 1200); return () => { off(); c.el.querySelectorAll('.sh-ball').forEach(e => e.remove()) } };

// the city's game: two kites over the park. When the strings cross the button lights up: that is the moment to pull. Three
// strings cut and the children run after the last loose kite. Without motion there is no moment to see, so any calm tap counts
function toyCity(c) {
  const K = c.city, T = timers(K), NEED = 3; let el = null, on = false, won = 0, miss = 0; const kids = [];
  const off = keep(() => { if (el && el.isConnected || K.life() < 3) return; el = K.put('sh-duel szc-t', `<i class="me">${kite(1)}</i><i class="ri">${kite(0)}</i>`, 600, 118) }, 1500);
  const b = hudBtn(c, 'sh-hb', '🪁', 'Kite fight: pull when the strings cross', hit), tap = onTap(c, '.sh-duel', hit);
  const M = moment(c, T, b, v => el && el.classList.toggle('x', v));
  const stop = () => { on = false; M.stop(); if (el) el.classList.remove('go') };
  function begin() {
    if (!el || !el.isConnected) return K.log('🪁 the kites go up once the park has people'); on = true; won = miss = 0; el.classList.add('go'); el.classList.remove('cut'); K.log('🪁 pull when the strings cross · three cuts win the sky');
    M.start();
  }
  function hit() {
    if (!on) return begin(); const ok = M.press(); if (ok === null) return;
    if (!ok) { if (++miss >= 6) { stop(); K.log('🪁 the wind drops · try again in a moment') } else K.log('🪁 too early, wait until the strings cross'); return }
    won++; K.snd('clank'); el.classList.remove('cut'); void el.offsetWidth; el.classList.add('cut');
    if (won < NEED) { K.log(`🪁 ${won} of ${NEED} strings cut`); return }
    stop(); K.snd('cheer'); const st = stampText(c.finish()); K.log(`🪁 the last kite comes loose, and every child on the street runs after it${st ? ' · 📮 ' + st : ''}`, C[1]);
    if (!still(c)) for (let i = 0; i < 4; i++) { const p = K.ped(K.X(560) - i * 22); p.classList.add('sh-kid'); kids.push(p); K.move(p, K.wd.clientWidth + 40, 150).then(() => p.remove()).catch(() => p.remove()) }
  }
  return () => { stop(); T.stop(); off(); tap(); b.remove(); if (el) el.remove(); kids.forEach(p => p.remove()) };
}

const CSS = `.sh-k{animation:shSway 4s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.6s);transform-origin:14px 2px}@keyframes shSway{from{transform:rotate(-7deg)}to{transform:rotate(8deg)}}
.sh-bd{position:absolute;right:0;bottom:-10px;width:58px;pointer-events:none}.sh-bd svg{display:block;width:100%;height:auto}#work .kicker:has(.sh-bd){position:relative}
.sh-foot::before{content:"";position:absolute;left:50%;top:40px;bottom:0;width:40px;margin-left:-20px;pointer-events:none;opacity:.55;background:url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='40' height='72'><g fill='#d6a756'><path d='M4 12h8v12H4zM5 26h6v5H5zM3 7h3v4H3zM7 6h3v4H7zM28 46h8v12h-8zM29 60h6v5h-6zM30 40h3v4h-3zM34 41h3v4h-3z'/></g></svg>")}") repeat-y}
.sh-sun{position:absolute;left:9px;top:14px;pointer-events:none;line-height:0}.sh-sun svg{display:block;width:28px;height:12px}
.sh-pg{position:absolute;right:18px;top:10px;pointer-events:none}.sh-pg svg{width:44px;height:56px}
.sh-fly div{position:relative;height:210px;overflow:hidden;border-radius:10px;background:linear-gradient(#7dd3fc,#e0f2fe 82%,#fde68a 82%);cursor:grab;touch-action:pan-y}.sh-fly div:focus-visible{outline:2px solid var(--ac);outline-offset:2px}.sh-fly .ln{position:absolute;inset:0;width:100%;height:100%}.sh-fly b{position:absolute;left:0;top:0;width:40px;height:52px;pointer-events:none}.sh-fly b svg{width:40px;height:52px}.sh-fly b .sh-k{animation:none}
.sh-fly i{position:absolute;width:52px;height:16px;border-radius:8px;background:#fff;pointer-events:none}.sh-fly i::before{content:"";position:absolute;left:12px;top:-10px;width:24px;height:14px;border-radius:8px 8px 0 0;background:#fff}
.sh-g{background-image:${ROOF};background-size:64px 22px;height:22px!important;top:-20px!important}.sh-ice{position:absolute;width:58px;height:50px;z-index:4}
.sh-sky{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden}.sh-sky i{position:absolute;width:22px;height:28px;animation:shFly 9s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-2.3s)}.sh-sky svg{width:22px;height:28px}.sh-sky .sh-k,.sh-duel .sh-k{animation:none}@keyframes shFly{to{transform:translate(26px,-14px) rotate(9deg)}}.sh-sky i:nth-child(n+3){animation:none}
.sh-hat{position:absolute;left:1px;top:-4px;width:15px;height:4px;pointer-events:none;background:#fcd34d;border-radius:2px}.sh-hat::before{content:"";position:absolute;left:3px;top:-3px;width:9px;height:4px;border-radius:3px 3px 0 0;background:#fde68a;border-bottom:1px solid #b45309}.sh-kid .bd{scale:.78;transform-origin:50% 100%}
.sh-ball{position:absolute;left:58%;bottom:74px;width:74px;height:74px;border-radius:50%;background:radial-gradient(circle at 50% 50%,#f8fafc 0 8%,#0000 9%),conic-gradient(#f43f5e 0 60deg,#f8fafc 0 120deg,#facc15 0 180deg,#f8fafc 0 240deg,#0ea5e9 0 300deg,#f8fafc 0);box-shadow:inset -10px -12px 0 #0002}
.sh-duel{position:absolute;width:120px;height:74px;z-index:5}.sh-duel i{position:absolute;top:10px;width:26px;height:34px;transition:transform .5s ease-in-out}.sh-duel svg{width:26px;height:34px}.sh-duel .me{left:10px}.sh-duel .ri{right:10px}.sh-duel i::after{content:"";position:absolute;left:13px;top:26px;width:1px;height:74px;background:#e2e8f0aa}.sh-duel.x .me{transform:translateX(34px) rotate(16deg)}.sh-duel.x .ri{transform:translateX(-34px) rotate(-16deg)}.sh-duel.cut .ri{animation:shCut 1.5s ease-in}@keyframes shCut{70%{transform:translate(90px,70px) rotate(140deg);opacity:1}71%{opacity:0}72%{transform:none;opacity:0}to{opacity:1}}
.fx-low :is(.sh-k,.sh-sky i){animation-play-state:paused}@media (max-width:860px){.sh-foot::before{left:11px;opacity:.4;width:22px;margin-left:-11px;background-size:22px 40px}.sh-bd{width:40px}.sh-fly div{height:180px}.sh-pg svg{width:34px;height:44px}}
@media (prefers-reduced-motion:reduce){.sh-k,.sh-sky i,.sh-duel.cut .ri{animation:none}.sh-duel i{transition:none}}`;
if (!document.getElementById('sh-css')) { const s = document.createElement('style'); s.id = 'sh-css'; s.textContent = CSS; document.head.append(s) }

export default { slots: { cable, stickers: sticker(KITE), desk: onDesk(BALL), monitor, timeline: mark('.tl', 'sh-foot'), player, playground, street: inStreet(street), people, pad, moon, toyPage, toyCity } };
