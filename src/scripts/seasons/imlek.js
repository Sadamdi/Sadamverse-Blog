// Lunar New Year, five days before to Cap Go Meh. Red lanterns on the cable and along the road, a red envelope hidden in
// every part of the page with coins for the city, and a barongsai on the poles that jumps to the visitor's drum.
import { dayNo, imlek as newYears } from '../events/calendar.js';
import { shape, sticker, hang, onDesk, still, sign, stampText, saved, coins, hide, HIDE } from '../season-kit.js';
import { keep, garland, wear, timers, hudBtn, onTap, peak, url } from '../season-city.js';

const RED = '#dc2626', DEEP = '#991b1b', GOLD = '#facc15';
// how many days past the new year it is; 14 is Cap Go Meh. A preview of the theme alone counts as the day itself
const past = c => { const n = dayNo(c.season.date), d = newYears(n).find(x => n >= x - 5 && n <= x + 14); return d == null ? 0 : n - d };
const yearOf = c => c.season.date.slice(0, 4);

const LANTERN = shape((add, box) => {
  [[0, 2], [1, 3], [2, 4], [3, 4], [4, 4], [5, 3], [6, 2]].forEach(([y, r]) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (x * x + z * z <= r * r + 1) add(x, y + 3, z, (x + 20) % 2 ? RED : '#ef4444') });
  box(-1, 10, -1, 3, 1, 3, GOLD); box(-1, 2, -1, 3, 1, 3, GOLD); box(0, 11, 0, 1, 2, 1, DEEP); box(0, 0, 0, 1, 2, 1, GOLD);
});
// three oranges with their leaves, and a red envelope standing behind them
const ORANGES = shape((add, box) => {
  const ball = (X, Y, Z) => { for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) for (let z = -2; z <= 2; z++) if (x * x + y * y + z * z <= 5) add(X + x, Y + y, Z + z, (x + y + z + 9) % 4 ? '#f97316' : '#fb923c'); add(X, Y + 3, Z, '#166534'); add(X + 1, Y + 3, Z, '#22c55e') };
  box(-7, 0, -3, 6, 10, 1, RED); box(-7, 7, -2, 6, 1, 1, DEEP); box(-5, 4, -2, 2, 2, 1, GOLD);
  ball(0, 2, 2); ball(5, 2, 1); ball(3, 5, 0);
});
const ANGPAO = '<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M4 2h20v28H4z" fill="#dc2626"/><path d="M4 2h20v8l-10 5L4 10z" fill="#b91c1c"/><path d="M4 2h20v2H4zM4 28h20v2H4z" fill="#facc15"/><path d="M11 13h6v6h-6z" fill="#facc15"/><path d="M13 15h2v2h-2z" fill="#b91c1c"/><path d="M4 2h2v28H4z" fill="#fff" opacity=".18"/></svg>';
const lamp = () => '<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v6" stroke="#2a3734" stroke-width="3"/><path d="M9 6h10v3H9zM9 24h10v3H9z" fill="#facc15"/><g class="si-l"><path d="M7 9h14l4 4v7l-4 4H7l-4-4v-7z" fill="#dc2626"/><path d="M9 9h3v15H9zM16 9h3v15h-3z" fill="#f87171" opacity=".6"/></g><path d="M13 27h2v7h-2z" fill="#facc15"/></svg>';

// ---------- the rest of the page: paper rolls beside the carousel's hint, a red frame round the cover, a lantern at the room's door
const mark = cls => c => { c.el.classList.add(cls); return () => c.el.classList.remove(cls) };
const carousel = c => { const e = c.el.querySelector('.p3d .hint'); if (!e) return; e.classList.add('si-roll'); return () => e.classList.remove('si-roll') };
function playground(c) {
  const room = document.getElementById('c'), v = c.el.querySelector('.pgv');
  if (room && room._room) { const a = room._room.add(LANTERN, { x: -5.55, y: 1.75, z: 2.95, size: .62 }), b = room._room.add(LANTERN, { x: -5.55, y: 1.75, z: 4.65, size: .62 }); return () => { a(); b() } }
  if (!v) return; const e = document.createElement('i'); e.className = 'si-door'; e.innerHTML = lamp(); v.append(e); return () => e.remove();
}

// ---------- the page's game: one red envelope in each part of the page
function toyPage(c) {
  const s = saved('imlek-' + yearOf(c), c, { got: [] }), offs = [];
  HIDE.forEach((k, i) => { if (!s.v.got.includes(k)) offs.push(hide(i, 'si-a', ANGPAO, 'Open the red envelope', b => {
    s.v.got.push(k); s.save(); coins(5, c); dispatchEvent(new Event('sv-angpao'));
    const n = s.v.got.length, st = n === HIDE.length ? stampText(c.finish()) : '';
    sign(b, `${c.preview ? 'a red envelope' : '+5 coins for the city'} · ${n} of ${HIDE.length}${st ? ' · ' + st : ''}`);
  })) });
  return () => offs.forEach(f => f());
}

// ==================== the footer city ====================
export const LION = '<svg viewBox="0 0 62 40" width="62" height="40" aria-hidden="true"><g><path d="M16 34h5v6h-5zM26 34h5v6h-5zM42 34h5v6h-5zM50 34h5v6h-5z" fill="#facc15"/><path d="M20 14q18-8 34 2l4 6v12H20z" fill="#dc2626"/><path d="M22 30h36v4H22z" fill="#fde68a"/><path d="M28 16h4v4h-4zM38 14h4v4h-4zM47 17h4v4h-4z" fill="#facc15"/><path d="M56 16l6-6v8l-4 4z" fill="#facc15"/></g><g class="si-hd"><path d="M2 12q0-12 12-12t12 12v14H2z" fill="#dc2626"/><path d="M2 22h24v6H2z" fill="#fde68a"/><path d="M4 23h18v3H4z" fill="#7f1d1d"/><path d="M12-3h4v6h-4z" fill="#facc15"/><circle cx="8" cy="12" r="4" fill="#fff"/><circle cx="19" cy="12" r="4" fill="#fff"/><circle cx="7" cy="12" r="1.8" fill="#111"/><circle cx="18" cy="12" r="1.8" fill="#111"/><path d="M3 6h9v2H3zM15 6h9v2h-9z" fill="#facc15"/></g></svg>';
const STALL = '<svg viewBox="0 0 60 46" width="60" height="46" aria-hidden="true"><path d="M4 12h3v34H4zM53 12h3v34h-3z" fill="#7f1d1d"/><path d="M0 2h60l-4 12H4z" fill="#dc2626"/><path d="M8 2h8l-2 12H7zM26 2h8v12h-8zM44 2h8l1 12h-7z" fill="#facc15"/><path d="M4 30h52v16H4z" fill="#991b1b"/><g fill="#ef4444"><path d="M10 18h6v9h-6zM20 18h6v9h-6zM30 18h6v9h-6zM40 18h6v9h-6z"/></g><g fill="#facc15"><path d="M12 21h2v3h-2zM22 21h2v3h-2zM32 21h2v3h-2zM42 21h2v3h-2z"/></g><path d="M12 35h36v7H12z" fill="#fde68a"/><text x="30" y="41" font-size="6" font-weight="800" text-anchor="middle" fill="#7f1d1d" font-family="monospace">ANGPAO</text></svg>';
export const WAY = url(120, 84, "<path d='M2 84V4M118 84V4' stroke='#7f1d1d' stroke-width='3'/><path d='M2 6Q60 34 118 6' stroke='#57534e' stroke-width='1.5' fill='none'/><g fill='#dc2626'><rect x='22' y='16' width='14' height='13' rx='4'/><rect x='53' y='22' width='14' height='13' rx='4'/><rect x='84' y='16' width='14' height='13' rx='4'/></g><g fill='#facc15'><path d='M25 14h8v3h-8zM25 28h8v2h-8zM28 30h2v5h-2zM56 20h8v3h-8zM56 34h8v2h-8zM59 36h2v5h-2zM87 14h8v3h-8zM87 28h8v2h-8zM90 30h2v5h-2z'/></g>");
const ROOF = url(40, 14, "<path d='M0 2h40' stroke='#7f1d1d'/><rect x='5' y='3' width='8' height='7' rx='2' fill='#dc2626'/><rect x='25' y='3' width='8' height='7' rx='2' fill='#dc2626'/><path d='M8 10h2v3H8zM28 10h2v3h-2z' fill='#facc15'/>");

function street(c) {
  const K = c.city, offs = [garland(c, 'si-g'), peak(c, past(c) >= 13 ? ['cap go meh lanterns', 'imlek lion dance'] : ['imlek lion dance', 'angpao', 'kue keranjang gift'])]; let own = [];
  if (c.first) offs.push(keep(() => { own = own.filter(e => e.isConnected); if (own.length || K.life() < 3) return; const w = document.createElement('div'); w.className = 'si-way'; K.wd.append(w); own = [w, K.put('si-st', STALL, 262, 32)] }));
  return () => { offs.forEach(f => f()); own.forEach(e => e.remove()) };
}
const people = wear((p, n) => { p.style.setProperty('--c', n % 3 ? RED : '#b91c1c'); if (n % 3 === 0) p.style.setProperty('--p', '#a16207') });
// Cap Go Meh: lanterns go up into the evening sky
function sky(c) {
  if (past(c) < 14) return; const K = c.city, T = timers(K); let box = null;
  const up = () => {
    const h = K.hr(), night = h >= 18.5 || h < 1; if (!night) { if (box) { box.remove(); box = null } return }
    if (!box || !box.isConnected) { box = document.createElement('div'); box.className = 'si-up'; box.setAttribute('aria-hidden', 'true'); K.wd.append(box); K.log('🏮 cap go meh · the city lets its lanterns go', '#facc15') }
    if (still(c)) { if (!box.children.length) box.innerHTML = Array.from({ length: 9 }, (_, i) => `<i style="left:${6 + i * 10.5}%;bottom:${120 + (i * 67) % 150}px"></i>`).join(''); return }
    if (box.children.length > 11) return; const e = document.createElement('i'); e.style.left = 4 + Math.random() * 92 + '%'; box.append(e);
    e.animate([{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: .9, offset: .8 }, { transform: `translate(${Math.random() * 80 - 40}px,-320px)`, opacity: 0 }], { duration: 15e3 + Math.random() * 6e3, easing: 'linear' }).onfinish = () => e.remove();
  };
  up(); T.every(up, 1500); return () => { T.stop(); if (box) box.remove() };
}
// a dragon wound round the launch tower
const DRAGON = '<svg viewBox="0 0 48 120" width="48" height="120" aria-hidden="true"><path d="M41 114q-22-4-4-18t-6-20 10-20-8-20 6-14" stroke="#dc2626" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M41 114q-22-4-4-18t-6-20 10-20-8-20 6-14" stroke="#facc15" stroke-width="2" fill="none" stroke-dasharray="3 5"/><path d="M32 8h14v12H32z" fill="#dc2626"/><path d="M30 16h10v5H30z" fill="#facc15"/><path d="M42 2l2 6M36 2l2 6" stroke="#facc15" stroke-width="2"/><circle cx="37" cy="12" r="2" fill="#fff"/><circle cx="36.5" cy="12" r="1" fill="#111"/></svg>';
const pad = c => { const off = keep(() => c.city.wd.querySelectorAll('.pad').forEach(p => { if (p.querySelector('.si-dr')) return; const e = document.createElement('b'); e.className = 'si-dr'; e.innerHTML = DRAGON; p.append(e) })); return () => { off(); c.el.querySelectorAll('.si-dr').forEach(e => e.remove()) } };

// the city's game: tap the drum on the beat and the barongsai jumps to the next pole; five jumps and it is home.
// Without motion there is no beat to see, so any calm tap counts
const POLES = [18, 30, 24, 38, 30, 46], STEP = 34, X0 = 640, BEAT = 760;
function toyCity(c) {
  const K = c.city, T = timers(K); let el = null, at = 0, miss = 0, on = false, last = 0, no = 0, used = -1, tick = 0, b = null;
  const lion = () => el && el.querySelector('.si-ln');
  const set = i => { const l = lion(); if (l) { l.style.left = i * STEP - 14 + 'px'; l.style.bottom = POLES[i] + 'px' } };
  const off = keep(() => { if (el && el.isConnected || K.life() < 3) return; el = K.put('si-j', POLES.map((h, i) => `<i style="left:${i * STEP}px;height:${h}px"></i>`).join('') + `<span class="si-ln szc-t">${LION}</span>`, X0, 32); set(at) }, 1500);
  const stop = () => { on = false; clearInterval(tick); b.classList.remove('hit') };
  function beat() { last = performance.now(); no++; K.snd('pop'); b.classList.add('hit'); const l = lion(); if (l) l.classList.add('up'); setTimeout(() => { b.classList.remove('hit'); if (l) l.classList.remove('up') }, 210) }
  function begin() { at = 0; miss = 0; set(0); on = true; K.log('🥁 tap the drum on the beat · each good beat is one jump'); if (!still(c)) { beat(); tick = T.every(() => { if (on) beat() }, BEAT) } }
  function hit() {
    if (!el || !el.isConnected) { K.log('🦁 the barongsai comes when the city has a few buildings'); return }
    if (!on) { begin(); return }
    const d = performance.now() - last, near = d < 230 ? no : d > BEAT - 200 ? no + 1 : 0; // which beat this tap belongs to, a little early or late is fine
    if (near && near === used) return; const good = still(c) || near; if (near) used = near;
    if (still(c)) K.snd('pop');
    if (!good) { if (++miss >= 6) { stop(); K.log('🦁 the barongsai climbs down for a rest · tap the drum to try again') } else K.log('🥁 a little off the beat, listen once more'); return }
    set(++at);
    if (at < POLES.length - 1) { K.log(`🦁 jump ${at} of ${POLES.length - 1}`); return }
    stop(); K.snd('cheer'); const st = stampText(c.finish()); el.classList.add('win'); T.later(() => el && el.classList.remove('win'), 5000);
    K.log(`🧧 the barongsai reaches the top and unrolls its scroll${st ? ' · 📮 ' + st : ''}`, GOLD);
  }
  b = hudBtn(c, 'si-hb', '🥁', 'Beat the drum for the barongsai', hit); const tap = onTap(c, '.si-j', hit);
  return () => { stop(); T.stop(); off(); tap(); b.remove(); if (el) el.remove() };
}

const CSS = `.si-l{animation:siGlow 3s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-.7s)}@keyframes siGlow{from{opacity:1}to{opacity:.72}}
.p3d .hint.si-roll{left:50%;right:auto;translate:-50% 0;width:max-content;max-width:calc(100% - 48px);padding:4px 16px;background:#fdf3d8;color:#5b3a12;border-block:1px solid #d6b36a}.si-roll::before,.si-roll::after{content:"";position:absolute;top:-5px;bottom:-5px;width:10px;border-radius:4px;background:linear-gradient(#facc15 0 4px,#dc2626 4px calc(100% - 4px),#facc15 calc(100% - 4px))}.si-roll::before{left:-6px}.si-roll::after{right:-6px}
.si-mp #mpPc{box-shadow:0 0 0 2px #dc2626,0 0 0 4px #facc15}
.si-door{position:absolute;top:0;left:22%;pointer-events:none}.si-door svg{width:40px;height:52px}
.si-g{background-image:${ROOF};background-size:40px 14px}
.si-way{position:absolute;left:0;right:0;bottom:32px;height:84px;z-index:3;pointer-events:none;background:${WAY} 0 0/120px 84px repeat-x}.wd.night .si-way{filter:drop-shadow(0 0 7px #f87171aa)}
.si-st{position:absolute;width:60px;height:46px;z-index:4}
.si-up{position:absolute;inset:0;z-index:2;overflow:hidden;pointer-events:none}.si-up i{position:absolute;bottom:60px;width:12px;height:16px;border-radius:4px 4px 6px 6px;background:linear-gradient(#ef4444,#fde68a);box-shadow:0 0 12px #fb923c}
.si-dr{position:absolute;inset:0;pointer-events:none;z-index:2}.si-dr svg{display:block;overflow:visible}
.si-j{position:absolute;width:190px;height:110px;z-index:4;pointer-events:none}.si-j>i{position:absolute;bottom:0;width:8px;margin-left:9px;background:linear-gradient(90deg,#b91c1c,#7f1d1d);border-top:4px solid #facc15}
.si-ln{position:absolute;width:62px;height:40px;transition:left .32s linear,bottom .32s cubic-bezier(.3,1.9,.6,1)}.si-ln svg{display:block;overflow:visible;transform:scaleX(-1)}.si-ln.up .si-hd{transform:translateY(-3px)}
.si-j.win::after{content:"happy lunar new year";position:absolute;right:-24px;bottom:92px;padding:3px 7px;background:#dc2626;border:2px solid #facc15;color:#fef9c3;font:800 9px/1.3 var(--mono);white-space:nowrap}
.fx-low .si-l{animation-play-state:paused}@media (prefers-reduced-motion:reduce){.si-l{animation:none}.si-ln{transition:none}}`;
if (!document.getElementById('si-css')) { const s = document.createElement('style'); s.id = 'si-css'; s.textContent = CSS; document.head.append(s) }

export default { slots: { cable: hang(lamp), stickers: sticker(LANTERN), desk: onDesk(ORANGES), carousel, player: mark('si-mp'), playground, street, people, sky, pad, toyPage, toyCity } };
