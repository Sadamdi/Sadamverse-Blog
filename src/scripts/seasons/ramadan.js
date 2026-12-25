// Ramadan. A calm evening: moon and star lights that brighten at 17:30, the real phase of the moon over the hero desk,
// one takjil hidden in the page every day, and a takjil market in the city. Worship itself is never part of a game.
import { dayNo, around, now } from '../events/calendar.js';
import { flat, shape, sticker, hang, onDesk, still, sign, stampText, saved, coins, hide, HIDE, withHero, shelf } from '../season-kit.js';
import { inStreet, keep, garland, wear, timers, hudBtn, onTap, peak, url } from '../season-city.js';

const GOLD = '#fbbf24', TEAL = '#0f766e';
// the first day of this Ramadan and today's number in it, from 0. A preview of the theme alone shows day 12
const month = c => { const n = dayNo(c.season.date), a = around('ramadan', n).filter(x => x <= n && n - x < 31).pop(); return a == null ? { a: n - 11, day: 11, len: 30 } : { a, day: n - a, len: Math.min(30, Math.max(29, (around('lebaran', n + 30).find(l => l > a) || a + 30) - a)) } };
const minutes = () => Math.floor((now() + 7 * 36e5) / 6e4) % 1440; // Jakarta
const evening = () => { const m = minutes(); return m >= 1050 || m < 330 };

const MOON = flat(['..wwww..g.', '.www...ggg', 'www.....g.', 'www.......', 'www.......', 'www......w', '.wwww..www', '..wwwwwww.', '....www...'], { w: GOLD, g: '#fde68a' });
const FANOUS = shape((add, box) => {
  box(-2, 0, -2, 5, 1, 5, '#b45309'); for (let y = 1; y < 7; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (Math.max(Math.abs(x), Math.abs(z)) === 2) add(x, y, z, Math.abs(x) === 2 && Math.abs(z) === 2 ? '#d97706' : (x + z + y + 8) % 3 ? '#fde68a' : TEAL);
  box(-2, 7, -2, 5, 1, 5, '#d97706'); box(-1, 8, -1, 3, 1, 3, '#d97706'); box(0, 9, 0, 1, 2, 1, GOLD);
});
const light = i => i % 2
  ? '<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v9" stroke="#2a3734" stroke-width="3"/><path class="sr-l" d="M14 9l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fde68a"/></svg>'
  : '<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v9" stroke="#2a3734" stroke-width="3"/><path class="sr-l" d="M17 9a10 10 0 1 0 7 15a8.5 8.5 0 0 1-7-15z" fill="#fbbf24"/></svg>';
function cable(c) {
  const off = hang(light, 'sr')(c), glow = () => c.el.classList.toggle('sr-on', evening());
  glow(); const t = setInterval(glow, 60e3); return () => { clearInterval(t); c.el.classList.remove('sr-on'); off() };
}
const LAMP = '<svg viewBox="0 0 24 34" aria-hidden="true"><path d="M12 0v6" stroke="#92400e" stroke-width="2"/><path d="M8 6h8l2 4H6z" fill="#d97706"/><path d="M5 10h14v14H5z" fill="#fde68a"/><path d="M5 10h2v14H5zM11 10h2v14h-2zM17 10h2v14h-2z" fill="#d97706"/><path d="M7 14h4v6H7zM13 14h4v6h-4z" fill="#0f766e" opacity=".55"/><path d="M3 24h18v3H3zM10 27h4v5h-4z" fill="#b45309"/></svg>';
function timeline(c) {
  const l = [...c.el.querySelectorAll('.tl-g')].map(g => { const e = document.createElement('em'); e.className = 'sr-t'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = LAMP; g.append(e); return e }); return () => l.forEach(e => e.remove());
}

// ---------- the hero: night behind the desk, with the moon as it really looks today
// how old the moon is, in days, from a known new moon (6 January 2000, 18:14 UTC)
export const moonAge = t => (((t - 947182440e3) / 864e5) % 29.530588 + 29.530588) % 29.530588;
// the lit part of a disc of radius r: half a circle on the lit side, closed by an ellipse for the edge of the shadow
export function phase(age, r) {
  const k = age / 29.530588, w = Math.cos(2 * Math.PI * k) * r, right = k < .5; // young moon: lit on the right (in Jakarta it lies tilted, see the CSS)
  return `M0 ${-r}A${r} ${r} 0 0 ${right ? 1 : 0} 0 ${r}A${Math.abs(w).toFixed(2)} ${r} 0 0 ${(w > 0) === right ? 0 : 1} 0 ${-r}Z`;
}
function monitor(c) { // main theme only, so two themes never fight over the sky
  const hero = document.querySelector('.hero'); if (!hero) return;
  const n = document.createElement('div'); n.className = 'sr-n'; n.setAttribute('aria-hidden', 'true');
  n.innerHTML = `<svg viewBox="-20 -20 40 40"><circle r="16" fill="#1e2a4a"/><path d="${phase(moonAge(now()), 16)}" fill="#fef3c7"/></svg>` + [[12, 30], [22, 62], [26, 12], [47, 48], [66, 46], [88, 58], [92, 26], [58, 72]].map(([x, y], i) => `<i style="left:${x}%;top:${y}%;--s:${i % 3 + 2}px"></i>`).join('');
  hero.prepend(n);
  const off = withHero(H => { H.sky('night'); return () => H.sky(null) })(c);
  return () => { off(); n.remove() };
}
function playground(c) {
  const room = document.getElementById('c'), v = c.el.querySelector('.pgv');
  if (room && room._room) return room._room.add(FANOUS, { x: -5.35, y: 2.15, z: -3.7, size: .8, glow: 0xffd27a, hang: 1 });
  if (!v) return; const e = document.createElement('i'); e.className = 'sr-pl'; e.innerHTML = LAMP; v.append(e); return () => e.remove();
}

// ---------- the page's game: one takjil a day, collected on a card for the month. A missed day stays open and takes nothing away
const KINDS = [['kolak', '#b45309', '#fde68a'], ['es cendol', '#22c55e', '#fef3c7'], ['es buah', '#fb7185', '#fecdd3'], ['bubur sumsum', '#f8fafc', '#92400e'], ['es kelapa', '#ecfeff', '#a5f3fc'], ['es timun suri', '#fdba74', '#fff7ed'], ['klepon', '#4ade80', '#166534']];
const cup = i => { const [, a, b] = KINDS[i % KINDS.length]; return `<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M5 8h18l-3 22H8z" fill="${a}"/><path d="M5 8h18l-1 6H6z" fill="${b}"/><path d="M3 5h22v4H3z" fill="#e2e8f0"/><path d="M17 0h2v7h-2z" fill="#0f766e"/><path d="M8 11h2l2 17h-2z" fill="#fff" opacity=".4"/></svg>` };
function toyPage(c) {
  const { a, day, len } = month(c), pair = c.season.combos.includes('imlek+ramadan'), spot = (a + day * 5) % HIDE.length;
  const s = saved('ramadan-' + new Date(a * 864e5).getUTCFullYear() + (new Date(a * 864e5).getUTCMonth() > 6 ? 'b' : ''), c, { got: [], bonus: 0 }); if (s.v.bonus) s.v.bonus = Math.min(7, s.v.bonus);
  const kind = d => (a + d) % KINDS.length, count = () => s.v.got.length + s.v.bonus;
  const card = shelf('sr-c', 'Takjil this month', '<p></p><ol></ol>'); if (!card) return;
  const paint = () => {
    const have = s.v.got.includes(day);
    card.querySelector('p').textContent = have ? `Today: ${KINDS[kind(day)][0]}. ${count()} collected, the next one hides tomorrow.` : `Day ${day + 1}. Today’s takjil is hidden near ${HIDE[spot]}. ${count()} collected.`;
    card.querySelector('ol').innerHTML = Array.from({ length: len }, (_, d) => { const on = s.v.got.includes(d); return `<li class="${on ? 'on' : ''}${d === day ? ' now' : ''}" title="day ${d + 1}${on ? ', ' + KINDS[kind(d)][0] : ''}">${on ? cup(kind(d)) : d + 1}</li>` }).join('')
      + (pair || s.v.bonus ? Array.from({ length: 7 }, (_, i) => `<li class="ex${i < s.v.bonus ? ' on' : ''}" title="from a red envelope">${i < s.v.bonus ? cup(i) : '🧧'}</li>`).join('') : '');
  };
  // seven on the card finish it for the season; on a later day it can still count for a day shared with another theme
  const add = b => { s.save(); paint(); const st = count() >= 7 ? stampText(c.finish()) : ''; if (b) sign(b, `${KINDS[kind(day)][0]}, ${s.v.got.length} of ${len}${st ? ' · ' + st : ''}`) };
  paint(); const off = s.v.got.includes(day) ? null : hide(spot, 'sr-f', cup(kind(day)), 'Take today’s takjil', b => { s.v.got.push(day); coins(3, c); add(b) }, c.season.main === 'imlek' || c.season.second === 'imlek' ? 1 : 0);
  const more = () => { if (pair && s.v.bonus < 7) { s.v.bonus++; add() } }; addEventListener('sv-angpao', more); // imlek.js: an envelope holds a takjil too
  return () => { off && off(); card.remove(); removeEventListener('sv-angpao', more) };
}

// ==================== the footer city ====================
export const stall = (a, b, name) => `<svg viewBox="0 0 64 50" width="64" height="50" aria-hidden="true"><path d="M5 14h3v36H5zM56 14h3v36h-3z" fill="#78350f"/><path d="M0 2h64l-4 13H4z" fill="${a}"/><path d="M10 2h9l-2 13H8zM28 2h8v13h-8zM45 2h9l2 13h-9z" fill="${b}"/><path d="M4 32h56v18H4z" fill="#92400e"/><g fill="#e2e8f0"><path d="M10 22h8l-1 9h-6zM22 22h8l-1 9h-6zM34 22h8l-1 9h-6zM46 22h8l-1 9h-6z"/></g><path d="M11 25h6v5h-6z" fill="#b45309"/><path d="M23 25h6v5h-6z" fill="#22c55e"/><path d="M35 25h6v5h-6z" fill="#fb7185"/><path d="M47 25h6v5h-6z" fill="#fde68a"/><path d="M10 37h44v8H10z" fill="#fde68a"/><text x="32" y="43.5" font-size="6.5" font-weight="800" text-anchor="middle" fill="#78350f" font-family="monospace">${name}</text></svg>`;
const ROOF = url(48, 14, "<path d='M0 2h48' stroke='#334155'/><path d='M14 4a5 5 0 1 0 4 8a4 4 0 0 1-4-8z' fill='#fbbf24'/><path d='M36 4l1.5 3 3.5 .5-2.5 2.5 .5 3.5-3-1.5-3 1.5 .5-3.5-2.5-2.5 3.5-.5z' fill='#fde68a'/>");
const BAG = '<svg viewBox="0 0 10 12" width="10" height="12" aria-hidden="true"><path d="M3 4V1h4v3" stroke="#f8fafc" fill="none"/><path d="M0 4h10l-1 8H1z" fill="#fb923c"/><path d="M0 4h10v2H0z" fill="#fed7aa"/></svg>';
const people = wear((p, n) => { const e = document.createElement('i'); e.className = 'sr-bag'; e.innerHTML = BAG; if (n % 4 === 1) p.style.setProperty('--c', '#0f766e'); return e });

// stalls, a crowd before maghrib, the sahur patrol, lit windows before dawn, and people hurrying to the train
function street(c) {
  const K = c.city, T = timers(K), offs = [garland(c, 'sr-g'), peak(c, ['bazar Ramadan', 'sahur drum patrol', 'takjil hunt', 'buka bersama at hq'])]; let own = [], did = '';
  if (c.first) offs.push(keep(() => { own = own.filter(e => e.isConnected); if (own.length || K.life() < 3) return; own = [K.put('sr-st', stall('#0f766e', '#f8fafc', 'TAKJIL'), 452, 32), K.put('sr-st', stall('#b45309', '#fde68a', 'KOLAK'), 548, 32)] }));
  const go = (x, to, sp) => { const p = K.ped(x); K.move(p, to, sp).then(() => { p.classList.add('in'); T.later(() => p.remove(), 600) }).catch(() => p.remove()) };
  T.every(() => {
    const h = K.hr(), w = K.wd, k = K.day() + ':' + Math.floor(h); w.classList.toggle('sr-sahur', h >= 3 && h < 4.6 && K.life() >= 2);
    if (still(c) || K.life() < 3 || K.paused()) return;
    if (h >= 16 && h < 17.8 && K.people() < 26) { if (Math.random() < .6) go(-30, K.X(470 + Math.random() * 130), 46); const s = w.querySelector('.stn'); if (s && Math.random() < .6) go(K.X(560), K.X(+s.dataset.x) + 40, 62) }
    if (h >= 3 && h < 4 && did !== k) { did = k; K.log('🥁 sahur, sahur · the drum patrol wakes the street'); for (let i = 0; i < 4; i++) { const p = K.ped(-30 - i * 24); K.move(p, w.clientWidth + 20, 46).then(() => p.remove()).catch(() => p.remove()); if (i % 2 === 0) K.say(p, '🥁', 9e3) } }
  }, 2600);
  return () => { T.stop(); offs.forEach(f => f()); own.forEach(e => e.remove()); K.wd.classList.remove('sr-sahur') };
}
const inWorld = (c, w, at, cls, html) => keep(() => { const d = c.el.querySelector(`.wl-scn[data-w=${w}] ${at}`); if (!d || d.querySelector('.' + cls)) return; const e = document.createElement('b'); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; d.append(e) }, 1200);
function moon(c) { const off = inWorld(c, 'moon', '.wl-dome', 'sr-dm', LAMP); return () => { off(); c.el.querySelectorAll('.sr-dm').forEach(e => e.remove()) } }

// the city's game: a takjil cart rolls down the road and loses its orders; pick them up before the drum calls maghrib
function toyCity(c) {
  const K = c.city, T = timers(K), N = 10; let run = false, got = 0, cart = null, bags = [];
  const pick = e => { if (!e || e._got) return; e._got = 1; got++; bags = bags.filter(x => x !== e); K.snd('clank'); e.classList.add('got'); T.later(() => e.remove(), 350); K.log(`🥤 ${got} of ${N} orders back in the cart`) };
  const tidy = () => { bags.forEach(e => e.remove()); bags = []; if (cart) cart.remove(); cart = null };
  function end() {
    run = false; tidy(); K.snd('bell'); const ok = got >= 7, st = ok ? stampText(c.finish()) : '';
    K.log(ok ? `🥁 the drum calls maghrib · ${got} orders made it, iftar is served${st ? ' · 📮 ' + st : ''}` : `🥁 the drum calls maghrib · ${got} of ${N} orders made it. seven is enough, try again`, ok ? GOLD : undefined);
  }
  function begin() {
    if (K.life() < 3) { K.log('🛒 the takjil cart comes when the city has a street full of people'); return }
    run = true; got = 0; const W = K.wd.clientWidth, x0 = W * .06, x1 = W * .86, calm = still(c);
    cart = K.act('sr-cart', stall('#0f766e', '#fde68a', 'TAKJIL') + '<i></i><i></i>', x0, 14); K.log('🛒 the takjil cart is losing its orders · tap them before the drum');
    const t0 = performance.now(), dur = N * 1500 + 600; if (!calm) cart.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { duration: dur, fill: 'forwards' });
    for (let i = 0; i < N; i++) T.later(() => {
      if (!run) return; const x = calm ? x0 + (x1 - x0) * (i + .5) / N : x0 + (x1 - x0) * Math.min(1, (performance.now() - t0) / dur), e = document.createElement('span');
      e.className = 'sr-bagb szc-t'; e.style.left = x + 'px'; e.innerHTML = BAG; K.wd.append(e); bags.push(e);
      if (!calm) e.animate([{ transform: 'translateY(-34px)' }, { transform: 'none', offset: .5, easing: 'ease-out' }, { transform: 'translateY(-10px)', offset: .75 }, { transform: 'none' }], { duration: 620, easing: 'ease-in' });
      T.later(() => { if (e._got) return; bags = bags.filter(b => b !== e); e.remove() }, 4200); // a cat gets it
    }, 500 + i * 1500);
    T.later(end, dur + 3200);
  }
  const b = hudBtn(c, 'sr-hb', '🛒', 'Catch the takjil orders that fall off the cart', () => run ? pick(bags[0]) : begin()), tap = onTap(c, '.sr-bagb', pick);
  return () => { run = false; T.stop(); tidy(); tap(); b.remove() };
}

const CSS = `.sr .sr-l{opacity:.55;transition:opacity 2s}.sr-on .sr .sr-l{opacity:1;filter:drop-shadow(0 0 5px #fbbf24)}
.sr-t{display:inline-block;vertical-align:middle;margin-left:10px}.sr-t svg{display:block;width:24px;height:34px}
.sr-n{--c:12px;position:absolute;z-index:-1;pointer-events:none;top:84px;right:2.5%;width:51%;height:30%;background:linear-gradient(#0b1230,#1a2550 70%,#2b3a74);box-shadow:inset 0 0 0 4px #33437e;clip-path:polygon(0 var(--c),6px var(--c),6px 6px,var(--c) 6px,var(--c) 0,calc(100% - var(--c)) 0,calc(100% - var(--c)) 6px,calc(100% - 6px) 6px,calc(100% - 6px) var(--c),100% var(--c),100% calc(100% - var(--c)),calc(100% - 6px) calc(100% - var(--c)),calc(100% - 6px) calc(100% - 6px),calc(100% - var(--c)) calc(100% - 6px),calc(100% - var(--c)) 100%,var(--c) 100%,var(--c) calc(100% - 6px),6px calc(100% - 6px),6px calc(100% - var(--c)),0 calc(100% - var(--c)))}
.hero:has(>.sr-n) .legend{--tx:#ecebe6;--mu:#b9bed0;--ac:#2dd4bf;--line:#33437e}.sr-n svg{position:absolute;right:16%;top:max(104px,45%);width:74px;transform:rotate(38deg);filter:drop-shadow(0 0 14px #fde68a66)}.sr-n i{position:absolute;width:var(--s);height:var(--s);background:#fef3c7;opacity:.8}
.sr-pl{position:absolute;top:0;left:50%;margin-left:-20px;pointer-events:none}.sr-pl svg{width:40px;height:56px;filter:drop-shadow(0 0 10px #fbbf24aa)}
.sr-c ol{display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:6px;margin:0;padding:0;list-style:none}.sr-c li{height:42px;display:grid;place-items:center;border:1px solid var(--line);border-radius:8px;color:var(--mu);font-size:12px}.sr-c li svg{width:22px;height:26px}.sr-c li.on{background:color-mix(in srgb,#fbbf24 16%,var(--panel))}.sr-c li.now{border:2px solid var(--ac);color:var(--tx)}.sr-c li.ex{border-style:dashed}
.sr-g{background-image:${ROOF};background-size:48px 14px}.wd.night .sr-g{filter:drop-shadow(0 0 4px #fbbf24)}
.sr-st{position:absolute;width:64px;height:50px;z-index:4}.sr-bag{position:absolute;left:14px;top:20px;width:10px;height:12px;line-height:0}
.wd.sr-sahur .bld.door-on:not(.dc) .body i:nth-child(odd){background:#fde68a;box-shadow:0 0 8px #fde68aaa}
.sr-cart{width:64px;height:58px;z-index:6}.sr-cart>svg{height:50px}.sr-cart i{position:absolute;bottom:0;left:8px;width:14px;height:14px;border-radius:50%;background:#1f2937;border:3px solid #9ca3af}.sr-cart i+i{left:42px}
.sr-bagb{position:absolute;bottom:8px;width:20px;height:24px;z-index:7;transition:opacity .3s,translate .3s}.sr-bagb svg{width:20px;height:24px}.sr-bagb.got{opacity:0;translate:0 -30px}
.sr-dm{position:absolute;left:50%;top:22%;width:14px;margin-left:-7px;filter:drop-shadow(0 0 6px #fbbf24)}.sr-dm svg{display:block;width:14px;height:20px}
@media (max-width:860px){.sr-n{top:78px;left:14px;right:14px;width:auto;height:16.5%}.sr-n svg{width:46px;top:10%;right:7%}.sr-t{margin-left:6px}.sr-t svg{width:20px;height:28px}}
@media (prefers-reduced-motion:reduce){.sr .sr-l,.sr-bagb{transition:none}}`;
if (!document.getElementById('sr-css')) { const s = document.createElement('style'); s.id = 'sr-css'; s.textContent = CSS; document.head.append(s) }

export default { slots: { cable, stickers: sticker(MOON), desk: onDesk(FANOUS), monitor, timeline, playground, street: inStreet(street), people, moon, toyPage, toyCity } };
