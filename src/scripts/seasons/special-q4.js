// The special days of October to December: Batik Day, Diwali, 11.11 and 12.12. season.js loads this file on those days only.
// Prefix sb- for batik, sd- for diwali, sk- for the two days of parcels.
import { say, sfx } from '../sfx.js';
import { shape, sticker, onDesk, still, stampText, shelf, turn } from '../season-kit.js';
import { keep, wear, timers, hudBtn, onTap, choose, url, roofs, dayCity, tinted } from '../season-city.js';

const done = st => st ? ' ' + st[0].toUpperCase() + st.slice(1) + '.' : '';
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e };

// ==================== Batik Day ====================
// four motifs, each a 24 x 24 tile, and where each one comes from
const TILE = [
  "<path fill='#5b2c0f' d='M0 0h24v24H0z'/><path d='M12 1q7 5 0 11-7-6 0-11zM12 23q7-5 0-11-7 6 0 11zM1 12q5-7 11 0-6 7-11 0zM23 12q-5-7-11 0 6 7 11 0z' fill='#f3dfb4'/><path d='M11 5h2v3h-2zM11 16h2v3h-2zM5 11h3v2H5zM16 11h3v2h-3z' fill='#5b2c0f'/>",
  "<path fill='#7c2d12' d='M0 0h24v24H0z'/><path d='M5 0v7M5 9v7M5 18v6M17 0v4M17 6v8M17 16v8' stroke='#a3b18a' stroke-width='4'/><path d='M8 6q5-3 5-6M8 15q6-2 6 4M14 8q-4 1-5 5M20 12q3-2 4-5' stroke='#d9e4b8' stroke-width='2' fill='none'/>",
  "<path fill='#1e3a8a' d='M0 0h24v24H0z'/><path d='M2 16h20M5 11h14M9 6h7' stroke='#e0f2fe' stroke-width='3.500'/><path d='M2 20h20' stroke='#60a5fa' stroke-width='3'/><path d='M5 14h14M9 9h7' stroke='#ef4444'/>",
  "<path fill='#0f766e' d='M0 0h24v24H0z'/><circle cx='12' cy='12' r='7' fill='#fbbf24'/><circle cx='12' cy='12' r='4' fill='#be123c'/><path d='M0 0h5v5H0zM19 0h5v5h-5zM0 19h5v5H0zM19 19h5v5h-5z' fill='#fda4af'/><path d='M11 2h2v5h-2zM11 17h2v5h-2zM2 11h5v2H2zM17 11h5v2h-5z' fill='#fff7ed'/>",
];
const CLOTH = TILE.map(t => url(24, 24, t).replace(/'/g, '%27')), // it goes into a style attribute too
  MOTIF = [['kawung', 'Yogyakarta'], ['pring sedapur', 'Magetan'], ['mega mendung', 'Cirebon'], ['jlamprang', 'Pekalongan']];
const ROLL = shape((add, box) => { for (let x = -7; x < 8; x++) for (let y = 0; y < 5; y++) for (let z = -2; z < 3; z++) if ((y - 2) ** 2 + z * z < 7) add(x, y, z, (x + y + z) % 4 === 0 ? '#f3dfb4' : x % 3 ? '#7c3f17' : '#5b2c0f'); box(-5, 5, -1, 2, 1, 3, '#f59e0b'); box(4, 5, 0, 1, 5, 1, '#92400e'); box(3, 9, 0, 3, 2, 1, '#d97706'); add(6, 9, 0, '#fbbf24') });
// a piece of cloth behind the sticker of every section
const cloths = () => { const l = [...document.querySelectorAll('.stkh')].map((h, i) => { const e = el('i', 'sb-c'); e.setAttribute('aria-hidden', 'true'); e.style.backgroundImage = CLOTH[i % 4]; h.prepend(e); return e }); return () => l.forEach(e => e.remove()) };
// the canting follows the dots: a finger or the mouse goes over them, enter waxes the next one. No order, no hurry
const DOTS = [ // one motif a day, in a box of 100 x 100
  { n: 'kawung', p: 'M50 8q22 20 0 42-22-22 0-42zM50 92q22-20 0-42-22 22 0 42zM8 50q20-22 42 0-22 22-42 0zM92 50q-20-22-42 0 22 22 42 0z', d: [[50, 8], [61, 28], [39, 28], [50, 50], [72, 39], [92, 50], [72, 61], [61, 72], [50, 92], [39, 72], [28, 61], [8, 50], [28, 39]] },
  { n: 'mega mendung', p: 'M10 74h80M16 74q0-18 18-18 2-20 22-20 18 0 20 18 14 2 14 20M34 74q0-10 10-10 2-12 14-12 10 0 12 10 8 2 8 12', d: [[10, 74], [18, 60], [34, 56], [40, 40], [56, 36], [70, 42], [76, 54], [88, 62], [90, 74], [70, 74], [50, 74], [30, 74], [44, 64], [58, 52], [70, 62]] },
];
function canting(c) {
  const off = cloths(), M = DOTS[c.edition > 1 ? c.edition % DOTS.length : c.random() * DOTS.length | 0], p = shelf('sb-w', 'Draw with the canting', `<p role="status">Go over the dots, the wax does the rest. Enter works too.</p><button type="button" aria-label="Cloth, press to wax the next dot"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="k" d="M0 0h100v100H0z"/><path class="l" d="${M.p}" pathLength="100"/>${M.d.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</svg></button>`); if (!p) return off;
  const b = p.querySelector('button'), s = p.querySelector('svg'), line = p.querySelector('.l'), dot = [...p.querySelectorAll('circle')], msg = p.querySelector('p'); let n = 0;
  const show = () => { line.style.strokeDashoffset = 100 - 100 * n / dot.length }, reset = () => { n = 0; dot.forEach(d => d.classList.remove('on')); b.classList.remove('ok'); show() };
  const wax = i => { if (i < 0 || dot[i].classList.contains('on')) return; dot[i].classList.add('on'); n++; show(); say(sfx.click); if (n < dot.length) { msg.textContent = `${n} of ${dot.length} dots`; return } b.classList.add('ok'); say(sfx.open); msg.textContent = `${M.n[0].toUpperCase() + M.n.slice(1)}, dyed and dry.` + done(stampText(c.finish())) };
  const over = e => { if (b.classList.contains('ok')) return; const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100; dot.forEach((d, i) => { if (Math.hypot(M.d[i][0] - x, M.d[i][1] - y) < 9) wax(i) }) };
  b.addEventListener('pointermove', over); b.addEventListener('pointerdown', e => { b._p = 1; over(e) }); b.onclick = () => { const tap = b._p; b._p = 0; if (b.classList.contains('ok')) { if (!b._f) { b._f = 1; return } b._f = 0; reset(); msg.textContent = 'A fresh piece of cloth.'; return } if (!tap) wax(dot.findIndex(d => !d.classList.contains('on'))); if (!tap && b.classList.contains('ok')) b._f = 1 };
  show(); return () => { off(); p.remove() };
}
// everybody in the street wears batik today; four pieces of cloth look for the city they come from
function regions(c) {
  const K = c.city, T = timers(K), NEED = 4, on = new Set(); let n = 0, k = 0, menu = null, own = null, told = 0;
  const put = p => { if (p.querySelector('.sb-s')) return; const e = el('i', 'sb-s'); e.style.backgroundImage = CLOTH[on.size % 4]; p.append(e); on.add(e) }; K.dress.add(put); K.wd.querySelectorAll('.ac.ped').forEach(put);
  const mark = () => own && own.querySelectorAll('i').forEach((e, i) => { e.classList.toggle('q', !!menu && i === k); e.classList.toggle('ok', i < n) });
  const off = keep(() => { if (K.life() < 3 || own && own.isConnected) return; own = K.put('sb-l szc-t', CLOTH.map((u, i) => `<i style='background-image:${u}' data-i="${i}"></i>`).join(''), 452, 32); mark(); if (!told++) K.log('🧵 batik day · the whole street wears it, and four pieces of cloth need their city') }, 1500);
  function ask(said) { // the log has one line, so the last answer and the next question share it
    if (menu) return K.log(`🧵 ${MOTIF[k][0]} · which city is it from?`); if (!own) return K.log('🧵 the cloth comes with the first shops'); if (n >= NEED) n = 0; k = n; const names = MOTIF.map(m => m[1]), l = [names[k], names[(k + 1 + (c.random() * 3 | 0)) % 4]].sort();
    menu = choose(c, l.map(x => [x, `${MOTIF[k][0]} comes from ${x}`]), i => { menu = null; if (l[i] !== names[k]) { mark(); return ask(`not ${l[i]} · look at the pattern again: `) } n++; mark(); K.snd('chime'); if (n < NEED) return ask(`${MOTIF[k][0]} is from ${names[k]} · ${n} of ${NEED} · next: `); const st = stampText(c.finish()); K.snd('cheer'); K.log(`🧵 four motifs, four cities, all of them right${st ? ' · 📮 ' + st : ''}`, '#facc15'); b.focus({ preventScroll: true }) });
    mark(); K.log('🧵 ' + (typeof said === 'string' ? said + MOTIF[k][0] : MOTIF[k][0] + ' · which city is it from?'));
  }
  const b = hudBtn(c, 'sb-b', '🧵', 'Match the batik to its city', ask), t = onTap(c, '.sb-l', ask);
  return () => { T.stop(); if (menu) menu(); off(); t(); b.remove(); K.dress.delete(put); on.forEach(e => e.remove()); if (own) own.remove() };
}

// ==================== Diwali ====================
const DIYA = shape((add, box) => { for (let y = 0; y < 3; y++) for (let x = -5; x <= 5; x++) for (let z = -4; z <= 4; z++) if (x * x / (6 + y * 9) + z * z / (4 + y * 6) <= 1) add(x, y, z, y === 2 ? (Math.abs(x) + Math.abs(z)) % 3 ? '#c2410c' : '#facc15' : '#9a3412'); box(-2, 3, -1, 5, 1, 3, '#f59e0b'); box(0, 4, 0, 1, 1, 1, '#78350f'); box(-1, 5, -1, 3, 2, 3, '#fb923c'); box(0, 7, 0, 1, 2, 1, '#fde047') });
const LAMP = '<svg viewBox="0 0 34 34" aria-hidden="true"><path class="f" d="M17 2q7 9 3 15h-6q-4-6 3-15z" fill="#fde047"/><path class="f" d="M17 8q3 5 1 9h-2q-2-4 1-9z" fill="#f97316"/><path d="M2 18h30q-3 13-15 13T2 18z" fill="#b45309"/><path d="M2 18h30l-1 4H3z" fill="#f59e0b"/></svg>';
// a row of lamps along Contact, and a rangoli that grows with every tap: each tap is one petal, eight times around
const PETAL = ['M50 50q5-9 0-15-5 6 0 15z', 'M46 34h8l-4-8z', 'M50 26q8-6 0-14-8 8 0 14z', 'M58 22l6 2-4 6z', 'M48 6h4v4h-4z', 'M64 14q4-2 2-6-6 1-2 6z'], POW = ['#f43f5e', '#facc15', '#22c55e', '#38bdf8', '#a855f7', '#fb923c'];
function rangoli(c) {
  const s = document.querySelector('#contact .wrap') || document.getElementById('contact'), row = el('div', 'sd-r' + (still(c) ? ' st' : ''), LAMP.repeat(7)); row.setAttribute('aria-hidden', 'true'); if (s) s.prepend(row);
  const p = shelf('sd-p', 'Rangoli', `<p role="status">Pick a powder and tap the circle. Six taps make one.</p><div><div class="c" role="radiogroup" aria-label="Powder">${POW.map((k, i) => `<button type="button" role="radio" aria-checked="${!i}" aria-label="${['red', 'yellow', 'green', 'blue', 'purple', 'orange'][i]}" style="--k:${k}"></button>`).join('')}</div><button type="button" class="b" aria-label="Lay the next ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47"/><g></g></svg></button></div>`); if (!p) return () => row.remove();
  const g = p.querySelector('g'), msg = p.querySelector('p'), col = [...p.querySelectorAll('.c button')]; let k = 0, n = 0; const petals = turn(c, [8, 6, 10, 12, 9]), pick = i => { k = i; col.forEach((b, j) => { b.setAttribute('aria-checked', i === j); b.tabIndex = i === j ? 0 : -1 }) }; pick(c.edition - 1);
  col.forEach((b, i) => { b.onclick = () => { pick(i); say(sfx.click) }; b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick((k + d + 6) % 6); col[k].focus() } } });
  p.querySelector('.b').onclick = () => { if (n > 5) { n = 0; g.innerHTML = ''; msg.textContent = 'A clean floor. Again.'; return } g.insertAdjacentHTML('beforeend', `<g fill="${POW[k]}">${Array.from({ length: petals }, (_, i) => `<path d="${PETAL[n]}" transform="rotate(${i * 360 / petals} 50 50)"/>`).join('')}</g>`); n++; say(sfx.paper); msg.textContent = n < 6 ? `Ring ${n} of 6.` : 'A rangoli by the door, everyone is welcome.' + done(stampText(c.finish())) };
  return () => { row.remove(); p.remove() };
}
// lamps in the windows of every building, and one row on the pavement that the neighbours light together
function lights(c) {
  const K = c.city, T = timers(K), NEED = 8, all = []; let row = null, n = 0, told = 0;
  const off = keep(() => {
    if (K.life() < 3) return; roofs(K).forEach(b => { if (b.querySelector('.sd-w')) return; const e = el('i', 'sd-w'); b.append(e); all.push(e) });
    if (!row || !row.isConnected) { row = K.put('sd-k', Array.from({ length: NEED }, () => `<b class="szc-t">${LAMP}</b>`).join(''), 508, 32); n = 0; if (!told++) K.log('🪔 diwali · a lamp in every window, and eight on the pavement still to light', '#fbbf24') }
  }, 1500);
  function light(b) {
    if (!row || !row.isConnected) return K.log('🪔 the lamps come with the first houses'); if (n >= NEED) { n = 0; row.querySelectorAll('b').forEach(x => x.classList.remove('on')) } if (!b || !b.nodeType || b.classList.contains('on')) b = row.querySelector('b:not(.on)'); b.classList.add('on'); n++; K.snd('chime');
    if (!still(c) && K.people() < 26) { const x = K.X(508) + b.offsetLeft, p = K.ped(x + (n % 2 ? -90 : 90)); K.move(p, x, 60).then(() => { K.say(p, ['🪔', '✨', '🙂', '🍬'][n % 4], 1600); T.later(() => K.move(p, n % 2 ? -40 : K.wd.clientWidth + 40, 44).then(() => p.remove()).catch(() => p.remove()), 1800) }).catch(() => p.remove()) }
    if (n < NEED) return K.log(`🪔 ${n} of ${NEED} lamps`); const st = stampText(c.finish()); K.snd('cheer'); K.log(`🪔 the whole block is lit, and sweets go from door to door${st ? ' · 📮 ' + st : ''}`, '#facc15');
  }
  const b = hudBtn(c, 'sd-b', '🪔', 'Light the next lamp', () => light()), t = onTap(c, '.sd-k b', light);
  return () => { T.stop(); off(); t(); b.remove(); if (row) row.remove(); all.forEach(e => e.remove()) };
}
const marigold = wear((p, n) => { p.style.setProperty('--c', ['#be185d', '#0f766e', '#7e22ce', '#b45309'][n % 4]); return el('i', 'sd-m') });

// ==================== 11.11 and 12.12 ====================
// the same day twice, in other colours; the second time drones help
const HUE = { sale11: ['#c2410c', '#fdba74', '#7c2d12'], sale12: ['#7e22ce', '#d8b4fe', '#4c1d95'] };
const boxes = k => { const [a, b, d] = HUE[k]; return shape((add, box) => { const pack = (x, y, z, w, h, t, m) => { box(x, y, z, w, h, t, m); box(x + (w >> 1), y, z, 1, h, t, b); box(x + (w >> 1), y + h - 1, z, 1, 1, t, '#fef3c7') }; pack(-5, 0, -2, 6, 5, 5, a); pack(2, 0, -1, 5, 4, 4, d); pack(-4, 5, -1, 4, 3, 3, d); pack(1, 5, -1, 3, 3, 3, a); pack(-2, 8, 0, 3, 2, 2, b) }) };
// the truck: eight parcels, dropped into one of six rows. Each list fits with room to spare; [wide, high]. The other looks have the same parcels in another order
const LOAD = { sale11: [[2, 2], [3, 1], [1, 2], [3, 1], [2, 1], [1, 1], [2, 2], [1, 2]], sale12: [[3, 1], [1, 2], [2, 2], [3, 1], [1, 1], [2, 1], [1, 2], [2, 2]] };
const SIZE = [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2]], ORDER = {
  sale11: [[1, 0, 4, 2, 2, 3, 4, 3], [4, 0, 2, 4, 1, 2, 3, 3], [2, 4, 1, 3, 3, 2, 0, 4], [0, 2, 2, 3, 4, 4, 1, 3]], sale12: [[4, 4, 3, 3, 2, 1, 0, 2], [1, 2, 3, 0, 3, 4, 2, 4], [3, 3, 2, 1, 4, 0, 4, 2], [0, 2, 1, 2, 4, 4, 3, 3]],
};
const truck = id => c => {
  const [a, b, d] = HUE[id], list = c.edition > 1 ? ORDER[id][c.edition - 2].map(i => SIZE[i]) : LOAD[id], p = shelf('sk-p', 'Pack the truck', `<p role="status">Eight parcels, one truck. Pick the row where the next one goes.</p><div class="n" aria-hidden="true"></div><div class="t"><div class="l"></div><div class="c"></div><i></i><u></u><u></u></div>`); if (!p) return; p.style.cssText = `--a:${a};--b:${b};--d:${d}`;
  const load = p.querySelector('.l'), cols = p.querySelector('.c'), nx = p.querySelector('.n'), msg = p.querySelector('p'); let h = [0, 0, 0, 0, 0, 0], n = 0, over = false;
  const top = (x, w) => Math.max(...h.slice(x, x + w)), fits = (x, [w, t]) => x + w <= 6 && top(x, w) + t <= 4, one = ([w, t], x, y) => `<b style="--w:${w};--h:${t};--x:${x};--y:${y}"></b>`;
  const show = () => { nx.innerHTML = over ? '' : 'next: ' + one(list[n], 0, 0); btn.forEach((q, i) => { q.disabled = !over && !fits(i, list[n]); q.setAttribute('aria-label', over ? 'Unload the truck' : `Row ${i + 1}, ${4 - h[i]} free${n < 8 ? `, next parcel ${list[n][0]} wide and ${list[n][1]} high` : ''}`) }) };
  cols.innerHTML = Array(6).fill('<button type="button"></button>').join(''); const btn = [...cols.children];
  btn.forEach((q, i) => { q.onclick = () => {
    if (over) { h = [0, 0, 0, 0, 0, 0]; n = 0; over = false; load.innerHTML = ''; msg.textContent = 'An empty truck. Eight parcels again.'; return show() }
    const [w, t] = list[n], y = top(i, w); load.insertAdjacentHTML('beforeend', one(list[n], i, y)); for (let k = i; k < i + w; k++) h[k] = y + t; n++; say(sfx.click);
    if (n === 8) { over = true; say(sfx.open); msg.textContent = 'All eight, and the door still closes.' + done(stampText(c.finish())); return show() }
    if (!btn.some((_, k) => fits(k, list[n]))) { over = true; msg.textContent = `${8 - n} left on the pavement. Press a row to unload and try again.`; return show() }
    msg.textContent = `${n} of 8 in the truck.`; show(); if (q.disabled) (btn.find(k => !k.disabled) || q).focus({ preventScroll: true });
  } }); show(); return () => p.remove();
};
const SCOOT = ([a, b]) => `<svg viewBox="0 0 50 40" width="50" height="40" aria-hidden="true"><path d="M2 8h18v16H2z" fill="${a}"/><path d="M9 8h4v16H9z" fill="${b}"/><path d="M8 26h32l4-14h-5l-4 9H20z" fill="#0f766e"/><path d="M24 6h9v13h-9z" fill="#1f2937"/><path d="M24 -2h9v9h-9z" fill="${a}"/><path d="M28 2h6v3h-6z" fill="#e0f2fe"/><circle cx="12" cy="33" r="6" fill="#111827"/><circle cx="42" cy="33" r="6" fill="#111827"/><circle cx="12" cy="33" r="2.5" fill="#9ca3af"/><circle cx="42" cy="33" r="2.500" fill="#9ca3af"/></svg>`;
const FLY = ([a, b]) => `<svg viewBox="0 0 44 36" width="44" height="36" aria-hidden="true"><path d="M0 3h16v2H0zM28 3h16v2H28z" fill="#64748b"/><path d="M7 5h2v5H7zM35 5h2v5h-2zM5 9h34v3H5zM15 7h14v8H15z" fill="#334155"/><path d="M20 11h4v2h-4z" fill="#22d3ee"/><path d="M21 15h2v5h-2z" fill="#94a3b8"/><path d="M14 20h16v14H14z" fill="${a}"/><path d="M20 20h4v14h-4z" fill="${b}"/></svg>`;
const DOOR = [['🔴', 'the red sign', '#ef4444'], ['🔵', 'the blue sign', '#3b82f6'], ['🟡', 'the yellow sign', '#facc15']];
// couriers all over the road, and five parcels that need the right building: tap its sign, or pick the colour in the bar
const deliver = id => c => {
  const K = c.city, T = timers(K), NEED = 5, air = id === 'sale12', all = []; let sign = [], want = 0, n = 0, menu = null, told = 0;
  const off = keep(() => {
    const l = roofs(K); if (K.life() < 3 || !l.length) return; if (l.length > 2 && !(sign.length === 3 && sign.every(e => e.isConnected))) { sign.forEach(e => e.remove()); sign = DOOR.map(([, , k], i) => { const e = el('b', 'sk-s szc-t'); e.dataset.i = i; e.style.setProperty('--k', k); l[Math.floor(i * (l.length - 1) / 2)].append(e); return e }) }
    if (!told++) K.log(air ? '📦 12.12 · the second wave, and this time the drones help' : '📦 11.11 · every courier in the city is on the road');
  }, 1500);
  T.every(() => { // the traffic of the day
    if (still(c) || K.paused() || K.life() < 3 || c.el.querySelectorAll('.sk-m,.sk-d').length > 5) return; const W = K.wd.clientWidth, back = Math.random() < .5, up = air && Math.random() < .5, e = K.act(up ? 'sk-d' : 'sk-m', (up ? FLY : SCOOT)(HUE[id]), back ? W + 20 : -60, up ? 130 + Math.random() * 70 : 26); all.push(e);
    K.move(e, back ? -60 : W + 20, up ? 95 : 120 + Math.random() * 40).then(() => e.remove()).catch(() => e.remove());
  }, 1700);
  const ask = () => { want = (want + 1 + Math.random() * 2 | 0) % 3; K.log(`📦 a parcel for ${DOOR[want][1]} · ${n} of ${NEED}`) }, shut = () => { if (menu) { menu(); menu = null } };
  function give(i) {
    shut(); if (sign.length < 3) return K.log('📦 the addresses come with the next buildings'); if (!told || want == null) return;
    if (i !== want) { K.snd('pop'); K.log(`📦 nobody there ordered this · it is for ${DOOR[want][1]}`); return open() }
    n++; K.snd('chime'); const s = sign[i]; s.classList.add('ok'); T.later(() => s.classList.remove('ok'), 900); if (n < NEED) { ask(); return open() }
    n = 0; const st = stampText(c.finish()); K.snd('cheer'); K.log(`📦 five parcels, five right doors${st ? ' · 📮 ' + st : ''}`, '#facc15');
  }
  function open() { shut(); menu = choose(c, DOOR.map(([i, t]) => [i, 'Deliver to ' + t]), i => { menu = null; give(i) }) }
  const b = hudBtn(c, 'sk-b', '📦', 'Deliver a parcel', () => { if (sign.length < 3) return K.log('📦 the addresses come with the next buildings'); if (menu) return shut(); ask(); open() }), t = onTap(c, '.sk-s', e => { if (!menu) { ask(); open() } else give(+e.dataset.i) });
  return () => { T.stop(); off(); t(); shut(); b.remove(); sign.forEach(e => e.remove()); all.forEach(e => e.remove()) };
};
const vest = id => wear(p => { p.style.setProperty('--c', HUE[id][0]); const e = el('i', 'sk-v'); e.style.setProperty('--b', HUE[id][1]); return e });
const sale = id => { const B = boxes(id); return { slots: { stickers: sticker(B), desk: onDesk(B), people: tinted(vest(id)), toyPage: truck(id), toyCity: dayCity(deliver(id)) } } };

const WIN = url(26, 26, "<path d='M4 18h8q-1 4-4 4t-4-4z' fill='#b45309'/><path d='M8 11q3 4 1 7H7q-2-3 1-7z' fill='#fde047'/>");
const CSS = `.sb-c{position:absolute;right:6px;top:4px;width:96px;height:64px;background-size:24px 24px;border-radius:4px;transform:rotate(6deg);box-shadow:0 2px 8px #0003;z-index:-1}.contact .sb-c{right:20px;top:30px}@media (max-width:860px){.sb-c{width:64px;height:44px}.tsec .sb-c{right:0;top:20px;width:48px;height:32px}}
.sb-w button{display:block;width:min(280px,100%);padding:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:none;cursor:crosshair;touch-action:pan-y}.sb-w svg{display:block;width:100%}.sb-w .k{fill:#f8ecd2;transition:fill .8s}.sb-w .l{fill:none;stroke:#92400e;stroke-width:3;stroke-linecap:round;stroke-dasharray:100;transition:stroke-dashoffset .25s}.sb-w circle{fill:#c08a4a}.sb-w circle.on{fill:#5b2c0f}.sb-w .ok .k{fill:#5b2c0f}.sb-w .ok .l{stroke:#f3dfb4}.sb-w .ok circle{fill:#f3dfb4}
.sb-w button:focus-visible,.sd-p button:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.sb-s{position:absolute;left:3px;top:11px;width:12px;height:10px;background-size:9px 9px;border-radius:2px}.sb-l{position:absolute;display:flex;gap:4px;padding:6px 4px 0;border-top:3px solid #a16207;z-index:3}.sb-l i{width:22px;height:34px;background-size:22px 22px;transform-origin:50% 0}.sb-l i.q{outline:2px solid #facc15}.sb-l i.ok{box-shadow:0 4px 0 #22c55e}
.sd-r{display:flex;justify-content:space-between;gap:6px;margin:0 0 22px;line-height:0;pointer-events:none}.sd-r svg{width:30px;height:30px;filter:drop-shadow(0 0 8px #f59e0b)}.sd-r:not(.st) .f{animation:sdFl 1.9s ease-in-out infinite alternate;transform-origin:17px 17px}.sd-r svg:nth-child(2n) .f{animation-delay:-.8s}@keyframes sdFl{from{transform:scale(.88,.94)}to{transform:scale(1.04,1.08)}}
.sd-p>div{display:flex;flex-wrap:wrap;gap:16px;align-items:center}.sd-p .c{display:grid;grid-template-columns:repeat(3,44px);gap:8px}.sd-p .c button{width:44px;height:44px;border:2px solid var(--line);border-radius:50%;background:var(--k);cursor:pointer}.sd-p .c [aria-checked=true]{border-color:var(--tx)}.sd-p .b{width:200px;height:200px;padding:0;border:0;border-radius:50%;background:#3f1d0b;cursor:pointer;touch-action:manipulation}.sd-p .b svg{display:block;width:100%;height:100%}.sd-p .b circle{fill:none;stroke:#f3dfb4;stroke-dasharray:2 4}
.sd-w{position:absolute;inset:14px 6px 26px;background:${WIN} 0 0/26px 26px;pointer-events:none;z-index:2;filter:drop-shadow(0 0 3px #f59e0b)}.sd-k{position:absolute;display:flex;gap:6px;z-index:6}.sd-k b{position:relative;width:14px;height:14px;line-height:0}.sd-k svg{width:14px;height:14px}.sd-k b:not(.on) .f{opacity:0}.sd-k b.on{filter:drop-shadow(0 0 6px #f59e0b)}.sd-k b.szc-t::before{inset:-12px -3px}
.sd-m{position:absolute;left:4px;top:10px;width:10px;height:7px;border:2px dotted #f59e0b;border-top:0;border-radius:0 0 6px 6px}
.sk-p .n{display:flex;align-items:flex-end;gap:10px;min-height:52px;margin-bottom:10px;color:var(--mu)}.sk-p b{display:block;width:calc(var(--w)*44px - 2px);height:calc(var(--h)*24px - 2px);border-radius:3px;background:linear-gradient(90deg,#0000 calc(50% - 5px),var(--b) 0 calc(50% + 5px),#0000 0),var(--a)}.sk-p b:nth-child(2n){background:linear-gradient(90deg,#0000 calc(50% - 5px),var(--b) 0 calc(50% + 5px),#0000 0),var(--d)}
.sk-p .t{position:relative;width:268px;height:124px}.sk-p .t::before{content:"";position:absolute;left:0;right:0;bottom:20px;height:4px;background:#475569}.sk-p .l,.sk-p .c{position:absolute;left:2px;width:264px;height:98px;bottom:24px}.sk-p .l b{position:absolute;left:calc(var(--x)*44px);bottom:calc(var(--y)*24px);animation:skIn .25s ease-in}@keyframes skIn{from{transform:translateY(-70px)}}
.sk-p .c{display:grid;grid-template-columns:repeat(6,44px);outline:3px solid #475569;border-radius:4px}.sk-p .c button{padding:0;border:0;border-right:1px dashed var(--line);background:none;cursor:pointer;touch-action:manipulation}.sk-p .c button:last-child{border:0}.sk-p .c button:hover:not(:disabled){background:color-mix(in srgb,var(--ac) 18%,transparent)}.sk-p .c button:disabled{cursor:not-allowed}
.sk-p .t i{position:absolute;left:100%;bottom:20px;width:46px;height:62px;border-radius:0 14px 4px 0;background:linear-gradient(#e0f2fe,#e0f2fe) 16px 8px/20px 20px no-repeat,var(--a)}.sk-p .t u{position:absolute;bottom:4px;left:36px;width:28px;height:28px;border-radius:50%;background:#111827;border:7px solid #334155;box-sizing:border-box}.sk-p .t u+u{left:266px}
.sk-m{width:50px;height:40px;z-index:6}.sk-d{width:44px;height:36px;z-index:6}.sk-s{position:absolute;left:50%;bottom:30px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:var(--k);border:3px solid #f8fafc;z-index:5}.sk-s.ok{box-shadow:0 0 0 6px #22c55e}.sk-v{position:absolute;left:3px;top:12px;width:12px;height:8px;background:linear-gradient(90deg,#0000 4px,var(--b) 0 8px,#0000 0)}
.fx-low .sd-r .f{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.sd-r .f,.sk-p .l b{animation:none!important}.sb-w .k,.sb-w .l{transition:none}}`;
if (!document.getElementById('sq4-css')) { const s = document.createElement('style'); s.id = 'sq4-css'; s.textContent = CSS; document.head.append(s) }

export default {
  batik: { slots: { stickers: sticker(ROLL), desk: onDesk(ROLL), toyPage: canting, toyCity: dayCity(regions) } },
  diwali: { slots: { stickers: sticker(DIYA), desk: onDesk(DIYA), people: tinted(marigold), toyPage: rangoli, toyCity: dayCity(lights) } },
  sale11: sale('sale11'),
  sale12: sale('sale12'),
};
