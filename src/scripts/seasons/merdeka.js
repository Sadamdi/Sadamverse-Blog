// Independence Day, 10 to 20 August: red and white all over the page, a sack race at the bottom of it, and in the city a
// contest against the building next door. On the 17th there is a flag ceremony at 10:00 in Jakarta.
import { cal } from '../events/calendar.js';
import { say, sfx } from '../sfx.js';
import { shape, sticker, hang, onDesk, withHero, still, stampText } from '../season-kit.js';
import { inStreet, keep, garland, wear, timers, hudBtn, onTap, peak, moment, choose, url } from '../season-city.js';

const RED = '#dc2626', WHITE = '#f8fafc', POLE = '#cbd5e1';
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; e.setAttribute('aria-hidden', 'true'); return e };
const FLAG = shape((add, box) => { box(-5, 0, -2, 5, 1, 5, '#64748b'); box(-3, 1, 0, 1, 14, 1, POLE); add(-3, 15, 0, '#facc15'); for (let x = 0; x < 10; x++) { const z = [0, 0, 1, 1, 0, 0, 0, 1, 1, 0][x]; box(-2 + x, 11, z, 1, 3, 1, RED); box(-2 + x, 8, z, 1, 3, 1, WHITE) } });
const flag = (w = 28, h = 20) => `<svg viewBox="0 0 28 20" width="${w}" height="${h}" aria-hidden="true"><path d="M0 1q7-2 14 0t14 0v9H0z" fill="${RED}"/><path d="M0 10h28v9q-7 2-14 0T0 19z" fill="${WHITE}"/></svg>`;
const pennant = i => `<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M0 2h28" stroke="#2a3734" stroke-width="3"/><g class="sm-p" style="--i:${i}">${i % 2 ? `<path d="M4 3h20L14 31z" fill="${RED}"/><path d="M4 3h20l-3.6 10H7.6z" fill="${WHITE}"/>` : `<path d="M4 3h20L14 31z" fill="${WHITE}"/><path d="M4 3h20l-3.6 10H7.6z" fill="${RED}"/>`}</g></svg>`;

// a flag in the stand on the desk, and one on the menu button of a phone
const stand = onDesk(FLAG), desk = c => { const off = stand(c), b = document.getElementById('dkB'), e = el('i', 'sm-dk', flag(20, 14)); if (b) b.append(e); return () => { off(); e.remove() } };
// a small flag in the corner of the monitor; everything on the screen stays as it is
const monitor = withHero((H, c) => {
  const quiet = still(c);
  H.screen = (g, W, h, t) => { const x0 = W - 150, y0 = 52; g.fillStyle = POLE; g.fillRect(x0 - 8, y0 - 8, 5, 104); for (let i = 0; i < 12; i++) { const y = y0 + (quiet ? 0 : Math.round(Math.sin(t * 3 - i * .55) * 4)); g.fillStyle = RED; g.fillRect(x0 + i * 10, y, 10, 34); g.fillStyle = WHITE; g.fillRect(x0 + i * 10, y + 34, 10, 34) } };
  H.draw(); return () => { H.screen = null; H.draw() };
});
// tall banners on both sides of the project carousel
const TALL = k => `<svg viewBox="0 0 30 150" aria-hidden="true"><path d="M3 0h3v150H3z" fill="#a16207"/><path d="M6 4q22 14 20 60-2 44-20 62z" fill="${k}"/><path d="M6 26q10 8 18 6M6 58q10 6 20 4M6 90q8 4 16 0" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/></svg>`;
const carousel = c => { const p = c.el.querySelector('.p3d'); if (!p) return; const l = el('i', 'sm-tl', TALL(RED)), r = el('i', 'sm-tl r', TALL('#f59e0b')); p.append(l, r); return () => { l.remove(); r.remove() } };
const WALL = shape((add, box) => { for (let x = 0; x < 15; x++) { box(x, 5, 0, 1, 5, 1, RED); box(x, 0, 0, 1, 5, 1, WHITE) } });
function playground(c) {
  const room = document.getElementById('c'), v = c.el.querySelector('.pgv');
  if (room && room._room) return room._room.add(WALL, { x: .12, y: 2.2, z: -4.95, size: .62 });
  if (!v) return; const e = el('i', 'sm-pg', flag(48, 34)); v.append(e); return () => e.remove();
}

// ---------- the page's game: a sack race along the bottom edge of the page. Left and right in turn; the same foot twice is a stumble
const RACER = (k, i) => `<b class="r${i}"><svg viewBox="0 0 26 40" aria-hidden="true"><path d="M9 1h9v9H9z" fill="#e8b98a"/><path d="M8 3h11v3H8z" fill="${RED}"/><path d="M8 6h11v1.5H8z" fill="${WHITE}"/><path d="M8 10h11v10H8z" fill="${k}"/><path d="M4 18h18l2 20H2z" fill="#c49a6c"/><path d="M4 18h18v3H4zM8 24h10v2H8z" fill="#8a6440"/></svg></b>`;
function toyPage(c) {
  const ft = document.querySelector('.ft'); if (!ft) return; const p = document.createElement('section'); p.className = 'wrap sm-race'; p.setAttribute('aria-label', 'Sack race');
  p.innerHTML = `<h3>Sack race</h3><p role="status">Left, right, left, right. The arrow keys work too.</p><div class="trk" aria-hidden="true">${RACER('#0d9488', 0)}${RACER('#64748b', 1)}<u></u></div><div class="keys"><button type="button" data-k="0" aria-label="Left">◀ left</button><button type="button" data-k="1" aria-label="Right">right ▶</button></div>`; ft.prepend(p);
  const msg = p.querySelector('p'), run = p.querySelectorAll('.trk b'), HOPS = 20; let me = 0, them = 0, foot = -1, on = false, t = 0;
  const put = () => [me, them].forEach((v, i) => { run[i].style.left = `calc((100% - 60px)*${Math.min(1, v / HOPS)})` });
  const end = won => { on = false; clearInterval(t); msg.textContent = won ? 'First over the line, sack and all.' + (st => st ? ' ' + st[0].toUpperCase() + st.slice(1) + '.' : '')(stampText(c.finish())) : 'So close. Another heat?'; if (won) say(sfx.open) };
  const hop = k => {
    if (!on) { on = true; me = them = 0; foot = -1; put(); msg.textContent = 'Go!'; clearInterval(t); t = setInterval(() => { if (document.hidden || !on) return; them += .5; put(); if (them >= HOPS) end(false) }, 330) }
    if (k === foot) { msg.textContent = 'Same foot twice, that is a stumble.'; return } foot = k; me++; say(sfx.click); const b = run[0]; b.classList.toggle('up', me % 2 === 1); put(); if (me >= HOPS) end(true);
  };
  p.querySelectorAll('button').forEach(b => { b.addEventListener('pointerdown', e => { if (!e.button) { b._p = 1; hop(+b.dataset.k) } }); b.onclick = () => { if (b._p) { b._p = 0; return } hop(+b.dataset.k) } });
  p.addEventListener('keydown', e => { const k = { ArrowLeft: 0, ArrowRight: 1 }[e.key]; if (k == null || e.repeat) return; e.preventDefault(); hop(k) });
  put(); return () => { on = false; clearInterval(t); p.remove() };
}

// ==================== the footer city ====================
const ROOF = url(36, 14, "<path d='M0 1h36' stroke='#64748b'/><path d='M2 1h14L9 13z' fill='#dc2626'/><path d='M20 1h14l-7 12z' fill='#f8fafc'/>");
const WAY = url(132, 84, "<path d='M4 84V2M70 84V2' stroke='#a16207' stroke-width='3'/><path d='M6 4q26 8 22 38-3 24-22 32z' fill='#dc2626'/><path d='M72 4q26 8 22 38-3 24-22 32z' fill='#f59e0b'/><path d='M6 18q10 5 21 3M6 38q12 4 22 1M72 18q10 5 21 3M72 38q12 4 22 1' stroke='#fff' stroke-width='2.5' fill='none' opacity='.75'/>");
const GATE = `<svg viewBox="0 0 120 92" width="120" height="92" aria-hidden="true"><path d="M6 30h16v62H6zM98 30h16v62H98z" fill="${WHITE}"/><path d="M6 30h16v14H6zM6 58h16v14H6zM98 30h16v14H98zM98 58h16v14H98z" fill="${RED}"/><path d="M0 14h120v18H0z" fill="${RED}"/><path d="M0 26h120v6H0z" fill="${WHITE}"/><path d="M34 14L60 0l26 14z" fill="${WHITE}"/><text x="60" y="24" font-size="9" font-weight="800" text-anchor="middle" fill="#fff" font-family="monospace">17 AUGUST</text><path d="M12 6v8M108 6v8" stroke="${POLE}" stroke-width="2"/><path d="M12 4h11v3H12zM108 4h11v3h-11z" fill="${RED}"/><path d="M12 7h11v3H12zM108 7h11v3h-11z" fill="${WHITE}"/></svg>`;
const MAST = `<svg viewBox="0 0 44 130" width="44" height="130" aria-hidden="true"><path d="M8 4h3v126H8z" fill="${POLE}"/><circle cx="9.500" cy="4" r="3" fill="#facc15"/><path d="M0 122h19v8H0z" fill="#64748b"/><g class="fg"><path d="M11 6h30v10H11z" fill="${RED}"/><path d="M11 16h30v10H11z" fill="${WHITE}"/></g></svg>`;
// the real clock decides the ceremony: 17 August, 10 in the morning in Jakarta
const hoist = c => c.season.date.endsWith('08-17') && cal().h === 10;
function street(c) {
  const K = c.city, day = c.season.date.endsWith('08-17'), offs = [garland(c, 'sm-g'), peak(c, day ? ['flag ceremony 17 agustus', 'panjat pinang', 'tarik tambang', 'merdeka cracker race'] : ['merdeka street paint', 'panjat pinang', 'merdeka balloon parade', 'sack race'])]; let own = [], line = [], told = false;
  offs.push(keep(() => { own = own.filter(e => e.isConnected); if (own.length || K.life() < 3) return; const w = el('div', 'sm-way'); K.wd.append(w); own = [w]; if (c.first) own.push(K.put('sm-gate', GATE, 392, 32)) }));
  offs.push(keep(() => {
    if (!hoist(c) || K.life() < 3 || K.paused()) { if (line.length) { line.forEach(e => e.remove()); line = []; K.hush(0) } return } if (line.some(e => e.isConnected)) return;
    line = [K.put('sm-mast', MAST, 540, 32), ...Array.from({ length: 6 }, (_, i) => { const p = K.ped(K.X(590) + i * 24); p.style.setProperty('--c', WHITE); return p })]; K.hush(.8);
    if (!told) { told = true; K.log('🇮🇩 10:00 in jakarta · the flag goes up, and the whole street stands still', RED) }
  }, 3000));
  return () => { offs.forEach(f => f()); if (line.length) K.hush(0); [...own, ...line].forEach(e => e.remove()) };
}
const people = wear((p, n) => { if (n % 3 === 0) p.style.setProperty('--c', RED); else if (n % 3 === 1) p.style.setProperty('--c', WHITE); return el('i', 'sm-hb') });
const pad = c => { const off = keep(() => c.el.querySelectorAll('.pad').forEach(p => p.classList.add('sm-pad'))); return () => { off(); c.el.querySelectorAll('.sm-pad').forEach(p => p.classList.remove('sm-pad')) } };
const planted = w => c => { const off = keep(() => { const v = c.el.querySelector(`.wl-scn[data-w=${w}] .wl-v`); if (v && !v.querySelector('.sm-wf')) v.append(el('div', 'sm-wf', `<i></i>${flag(34, 24)}`)) }, 1200); return () => { off(); c.el.querySelectorAll('.sm-wf').forEach(e => e.remove()) } };

// the city's game: pick a contest, then beat the building next door. Climbing and pulling want a quick finger, the
// cracker wants the right moment
const MAN = (k, x, y, arms = 0) => `<g transform="translate(${x} ${y})"><path d="M2 0h6v6H2z" fill="#e8b98a"/><path d="M1 1.500h8v1.500H1z" fill="${RED}"/><path d="M1 6h8v8H1z" fill="${k}"/><path d="M1 14h3v6H1zM6 14h3v6H6z" fill="#1f2937"/>${arms ? `<path d="${arms > 0 ? 'M8 7h6v2.500H8z' : 'M-4 7h6v2.500h-6z'}" fill="#e8b98a"/>` : ''}</g>`;
const CRACK = '<circle cx="0" cy="0" r="6" fill="#fef3c7"/><path d="M-3-2h2v2h-2zM1 1h2v2H1zM0-4h2v2H0z" fill="#fcd34d"/>';
const SCENE = [
  `<path d="M34 6h5v84h-5zM101 6h5v84h-5z" fill="#a16207"/><path d="M22 8h29v3H22zM89 8h29v3H89z" fill="#78350f"/><path d="M23 11h5v6h-5zM45 11h5v6h-5zM90 11h5v6h-5zM112 11h5v6h-5z" fill="${RED}"/><g class="me">${MAN('#0d9488', 31, 68, 1)}</g><g class="ri">${MAN('#64748b', 98, 68, 1)}</g>`,
  `<path d="M68 84h4v6h-4z" fill="${RED}"/><g class="rope"><path d="M22 73h96v2.500H22z" fill="#d6b36a"/><path d="M68 70h4v9h-4z" fill="${RED}"/>${MAN('#0d9488', 14, 68, 1)}${MAN('#0f766e', 30, 68, 1)}${MAN('#64748b', 98, 68, -1)}${MAN('#475569', 114, 68, -1)}</g>`,
  `<path d="M10 14h120v2H10z" fill="#78350f"/><path d="M12 14h3v76h-3zM125 14h3v76h-3z" fill="#a16207"/><g transform="translate(47 16)"><g class="ck a"><path d="M0 0v36" stroke="#e5e7eb"/><g transform="translate(0 42)" class="cr">${CRACK}</g></g></g><g transform="translate(97 16)"><g class="ck b"><path d="M0 0v36" stroke="#e5e7eb"/><g transform="translate(0 42)" class="cq">${CRACK}</g></g></g>${MAN('#0d9488', 42, 68)}${MAN('#64748b', 92, 68)}`,
];
const GAMES = [['🎋', 'Greased pole', 'up the greased pole, for the prize at the top', 9, 4], ['🪢', 'Tug of war', 'pull, all together', 9, 4], ['🍘', 'Cracker eating', 'no hands · bite when the cracker swings close', 20, 3.5]];
function toyCity(c) {
  const K = c.city, T = timers(K); let own = null, g = -1, me = 0, them = 0, menu = null, tick = 0;
  const show = () => { if (!own) return; own.style.setProperty('--me', me / 100); own.style.setProperty('--ri', them / 100) }, set = i => { own.innerHTML = `<svg viewBox="0 0 140 92" width="140" height="92" aria-hidden="true">${SCENE[i]}</svg>`; show() };
  const off = keep(() => { if (own && own.isConnected || K.life() < 3) return; own = K.put('sm-ar szc-t', '', 690, 32); set(Math.max(0, g)) }, 1500);
  const b = hudBtn(c, 'sm-hb2', '🏆', 'Pick a contest against the building next door', press), tap = onTap(c, '.sm-ar', press), M = moment(c, T, b, v => own && own.classList.toggle('near', v), 1300, 560);
  const stop = () => { clearInterval(tick); M.stop(); g = -1; b.textContent = '🏆' };
  function end(won) {
    const name = GAMES[g][1].toLowerCase(); stop(); if (!won) return K.log(`🏆 the building next door wins the ${name} · a rematch?`); const st = stampText(c.finish()); K.snd('cheer'); K.boom(); K.log(`🏆 the server rack wins the ${name}${st ? ' · 📮 ' + st : ''}`, RED);
  }
  function begin(i) { menu = null; if (!own || !own.isConnected) return; g = i; me = them = 0; set(i); b.textContent = GAMES[i][0]; b.focus({ preventScroll: true }); K.log(`${GAMES[i][0]} ${GAMES[i][2]} · tap, tap, tap`); if (i === 2) M.start(); clearInterval(tick); tick = T.every(() => { if (g < 0) return; them += GAMES[g][4]; show(); if (them >= 100) end(false) }, 500) }
  function press() {
    if (!own || !own.isConnected) return K.log('🏆 the contests start once the street has a few buildings'); if (menu) { menu(); return begin(0) } if (g < 0) { K.log('🏆 pick one: greased pole, tug of war or cracker eating'); menu = choose(c, GAMES, begin); return }
    if (g === 2) { const ok = M.press(); if (!ok) { if (ok === false) K.log('🍘 it swung away, wait for it'); return } } me += GAMES[g][3]; K.snd('pop'); show(); if (me >= 100) end(true);
  }
  return () => { stop(); T.stop(); if (menu) menu(); off(); tap(); b.remove(); if (own) own.remove() };
}

const CSS = `.sm-p{animation:smSway 3.6s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.5s);transform-origin:14px 2px}@keyframes smSway{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}
.sm-dk{position:absolute;right:-3px;top:-5px;line-height:0;pointer-events:none;transform:rotate(8deg);filter:drop-shadow(0 0 1px #0008)}
.p3d .sm-tl{position:absolute;left:10px;bottom:14px;width:30px;height:min(150px,46%);pointer-events:none;z-index:2}.p3d .sm-tl.r{left:auto;right:10px;transform:scaleX(-1)}.sm-tl svg{width:100%;height:100%;display:block}
.sm-pg{position:absolute;left:84px;top:14px;pointer-events:none;line-height:0}
.sm-race{position:relative;z-index:2;margin-bottom:26px;color:var(--tx);font:13px/1.5 var(--mono)}.sm-race h3{margin:0 0 4px;font:700 14px/1.4 var(--mono);letter-spacing:0}.sm-race p{margin:0 0 10px;color:var(--mu)}.sm-race .trk{position:relative;height:112px;border-radius:10px;overflow:hidden;background:repeating-linear-gradient(90deg,#0000 0 46px,#ffffff30 46px 48px),linear-gradient(#a3a36b 0 54px,#92925c 54px 58px,#a3a36b 58px)}.sm-race .trk b{position:absolute;left:0;top:6px;width:30px;height:44px;margin-left:8px;transition:left .22s}.sm-race .trk .r1{top:62px}.sm-race .trk svg{display:block;width:30px;height:44px}.sm-race .up{translate:0 -6px}.sm-race u{position:absolute;right:10px;top:0;bottom:0;width:12px;background:repeating-conic-gradient(#111827 0 25%,#f8fafc 0 50%) 0 0/12px 12px}
.sm-race .keys{display:flex;gap:10px;margin-top:10px}.sm-race button{flex:1;max-width:220px;min-height:48px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--tx);font:700 14px var(--mono);cursor:pointer;touch-action:manipulation}.sm-race button:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.sm-g{background-image:${ROOF};background-size:36px 14px}.sm-way{position:absolute;left:0;right:0;bottom:32px;height:84px;z-index:1;pointer-events:none;background:${WAY} 0 0/132px 84px repeat-x}.sm-gate{position:absolute;width:120px;height:92px;z-index:3;pointer-events:none}
.sm-mast{position:absolute;width:44px;height:130px;z-index:4}.sm-mast .fg{animation:smUp 26s linear both}@keyframes smUp{from{transform:translateY(88px)}to{transform:none}}
.sm-hb{position:absolute;left:4px;top:1px;width:10px;height:4px;background:linear-gradient(#dc2626 50%,#f8fafc 50%)}
.sm-pad::after{content:"";position:absolute;left:2px;top:26px;width:26px;height:70px;background:repeating-linear-gradient(#dc2626 0 6px,#f8fafc 6px 12px);opacity:.55;mix-blend-mode:multiply;pointer-events:none}
.sm-wf{position:absolute;left:34%;bottom:58px;width:40px;height:60px;pointer-events:none}.sm-wf i{position:absolute;left:0;top:0;width:3px;height:60px;background:#cbd5e1}.sm-wf svg{position:absolute;left:3px;top:2px}
.sm-ar{position:absolute;width:140px;height:92px;z-index:5;--me:0;--ri:0}.sm-ar svg{display:block;overflow:visible}.sm-ar :is(.me,.ri,.rope,.cr,.cq){transition:transform .2s}.sm-ar .me{transform:translateY(calc(var(--me)*-54px))}.sm-ar .ri{transform:translateY(calc(var(--ri)*-54px))}.sm-ar .rope{transform:translateX(calc((var(--ri) - var(--me))*26px))}.sm-ar .ck{animation:smCk 1.3s ease-in-out infinite alternate}.sm-ar .b{animation-delay:-.5s}@keyframes smCk{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}.sm-ar .cr circle{transform:scale(calc(1 - var(--me)*.8))}.sm-ar .cq circle{transform:scale(calc(1 - var(--ri)*.8))}.sm-ar.near .a circle{stroke:#dc2626;stroke-width:2}
.fx-low :is(.sm-p,.ck){animation-play-state:paused}@media (max-width:860px){.sm-pg{left:58px}.sm-pg svg{width:36px;height:26px}}
@media (max-width:860px){.sm-race h3{padding-left:30px}}
@media (prefers-reduced-motion:reduce){.sm-p,.sm-ar .ck,.sm-mast .fg{animation:none}.sm-race .trk b,.sm-ar *{transition:none}}`;
if (!document.getElementById('sm-css')) { const s = document.createElement('style'); s.id = 'sm-css'; s.textContent = CSS; document.head.append(s) }

export default { slots: { cable: hang(pennant), stickers: sticker(FLAG), desk, monitor, carousel, playground, street: inStreet(street), people, pad, moon: planted('moon'), mars: planted('mars'), toyPage, toyCity } };
