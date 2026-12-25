// Christmas, 18 to 31 December. Coloured lights on the cable, a little snow on the frames, and a tree in Contact that waits
// for its seven ornaments: one hides in every part of the page. In the city a big tree and a choir stand on the plaza, and a
// gift train crosses the sky. With New Year the ornaments and the train turn to fireworks (pairs-december.js).
import { roomThing, shape, sticker, hang, onDesk, withHero, still, sign, stampText, saved, coins, hide, HIDE } from '../season-kit.js';
import { inStreet, keep, garland, wear, timers, hudBtn, onTap, peak, url } from '../season-city.js';

const RED = '#e11d48', GOLD = '#facc15', BLUE = '#38bdf8', PINK = '#f472b6', GREEN = '#22c55e', C = [RED, GOLD, GREEN, BLUE, PINK];
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; e.setAttribute('aria-hidden', 'true'); return e };
const TREE = shape((add, box) => {
  box(0, 0, 0, 1, 2, 1, '#78350f');
  const g = ['#15803d', '#16a34a', '#166534'];
  // three skirts, each narrower than the one below
  [[2, 4], [3, 3], [4, 2], [5, 3], [6, 2], [7, 1], [8, 2], [9, 1], [10, 0]].forEach(([y, r]) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.abs(x) + Math.abs(z) <= r + (r > 2 ? 1 : 0)) add(x, y, z, g[(x * 3 + z * 5 + y + 99) % 3]) });
  [[3, 2, 1, RED], [1, 2, 3, GOLD], [-1, 2, 4, BLUE], [2, 5, 2, PINK], [0, 5, 3, RED], [3, 5, 0, GOLD], [1, 8, 1, BLUE], [2, 8, 0, RED], [0, 3, 3, PINK]].forEach(p => add(...p));
  box(0, 11, 0, 1, 2, 1, GOLD); add(1, 11, 0, GOLD); add(-1, 11, 0, GOLD); add(0, 11, 1, GOLD); add(0, 11, -1, GOLD);
});
const bulb = i => `<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v7" stroke="#2a3734" stroke-width="3"/><rect x="10" y="6" width="8" height="6" fill="#3f4a48"/><path class="sx-b" d="M9 12h10l3 7-3 9-5 6-5-6-3-9z" fill="${C[i % 5]}"/><path d="M11 15h3v7h-3z" fill="#fff" opacity=".55"/></svg>`;

// ---------- the rest of the page: snow on the frames and the cards, a ribbon down the timeline, a card in Contact
const mark = cls => c => { c.el.classList.add(cls); return () => c.el.classList.remove(cls) };
const cable = c => { const off = hang(bulb, 'sx')(c), snow = c.plan.level === 3 && !(c.look && c.look.dry) ? mark('sx-snow')(c) : () => {}; return () => { off(); snow() } };
// a few flakes drift over the running diagram, and some have settled on the taskbar
const monitor = withHero((H, c) => {
  const quiet = still(c);
  H.screen = (g, W, h, t = 0) => {
    if (c.look && c.look.dry) { g.fillStyle = '#7dd3fc'; g.globalAlpha = .5; for (let i = 0; i < 40; i++) g.fillRect((i * 211) % W, quiet ? i * 97 % h : (i * 97 + t * 620) % (h + 40) - 20, 3, 22); g.globalAlpha = 1; return } // rain on the tropical one
    g.fillStyle = '#f8fafc'; for (let i = 0; i < 26; i++) { const v = 34 + i % 5 * 11, y = quiet ? i * 97 % h : (i * 97 + t * v) % (h + 20) - 10, x = (i * 211 + (quiet ? 0 : Math.sin(t * .6 + i) * 16)) % W, s = 5 + i % 3 * 3; g.globalAlpha = .55 + i % 3 * .15; g.fillRect(x, y, s, s) } g.globalAlpha = 1;
    for (let i = 0; i < 24; i++) { const q = 8 + (i * 7 + 3) % 5 * 5; g.fillRect(i * W / 24, h - q, W / 24 + 1, q) }
  };
  H.draw(); return () => { H.screen = null; H.draw() };
});
function terminal(c) {
  const last = c.el.querySelector('.cmd.last'); if (!last) return;
  const p = document.createElement('p'); p.className = 'cmd sz-l'; p.textContent = '# merry christmas · no deploys until the leftovers are gone'; last.before(p); return () => p.remove();
}
const BOW = '<svg viewBox="0 0 44 30" aria-hidden="true"><path d="M18 11L2 2v22l16-7zM26 11l16-9v22l-16-7z" fill="#dc2626"/><path d="M18 11L6 7v12l12-2zM26 11l12-4v12l-12-2z" fill="#991b1b"/><path d="M18 9h8v10h-8z" fill="#facc15"/><path d="M19 19l-6 11h6l4-9 4 9h5l-7-11z" fill="#dc2626"/></svg>';
function timeline(c) {
  const t = c.el.querySelector('.tl'); if (!t) return; t.classList.add('sx-rib');
  const l = [...t.querySelectorAll('.tl-g')].map(g => { const e = el('em', 'sx-bow', BOW); g.append(e); return e }); return () => { t.classList.remove('sx-rib'); l.forEach(e => e.remove()) };
}
const ROOM = '<svg viewBox="0 0 40 56" aria-hidden="true"><path d="M17 46h6v8h-6z" fill="#78350f"/><path d="M20 6l12 16h-5l8 12h-5l8 13H2l8-13H5l8-12H8z" fill="#16a34a"/><path d="M12 28h4v4h-4zM25 38h4v4h-4z" fill="#e11d48"/><path d="M22 17h4v4h-4zM11 40h4v4h-4z" fill="#facc15"/><path d="M18 0h4v9h-4zM15 3h10v3H15z" fill="#facc15"/></svg>';
function playground(c) {
  const room = document.getElementById('c'), v = c.el.querySelector('.pgv');
  if (room && room._room) return room._room.add(roomThing(c, TREE), { x: -3.45, y: .82, z: -3.86, size: .5 });
  if (!v) return; const e = el('i', 'sx-pt', ROOM); v.append(e); return () => e.remove();
}
// the free corner of Contact, beside the form's answer: the card and the tree share it
const yard = () => { const box = document.querySelector('#contact .contact'); if (!box) return null; let y = box.querySelector('.sx-y'); if (!y) { y = document.createElement('div'); y.className = 'sx-y'; box.append(y) } return y };
const leave = e => { const y = e.parentNode; e.remove(); if (y && !y.children.length) y.remove() };
const CARD = '<svg viewBox="0 0 96 70" aria-hidden="true"><path d="M2 4h92v62H2z" fill="#7f1d1d"/><path d="M6 8h84v54H6z" fill="#b91c1c"/><path d="M48 14l9 13h-5l7 11h-6l7 11H36l7-11h-6l7-11h-5z" fill="#15803d"/><path d="M46 49h4v6h-4z" fill="#78350f"/><path d="M47 10h2v6h-2zM45 12h6v2h-6z" fill="#facc15"/><g fill="#f8fafc"><path d="M14 16h3v3h-3zM24 30h3v3h-3zM15 44h3v3h-3zM76 18h3v3h-3zM68 32h3v3h-3zM80 46h3v3h-3z"/><path d="M6 57q12-6 24-2t26 0 34-1v8H6z"/></g></svg>';
const contact = () => { const y = yard(); if (!y) return; const e = el('div', 'sx-cd', CARD); y.prepend(e); return () => leave(e) };

// ---------- the page's game: seven ornaments for the tree
const BALL = i => `<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M12 1h4v5h-4z" fill="#a16207"/><path d="M9 6h10v3h4v4h3v10h-3v4h-4v3H9v-3H5v-4H2V13h3V9h4z" fill="${C[i % 5]}"/><path d="M8 11h5v3H8zM7 14h3v4H7z" fill="#fff" opacity=".6"/><path d="M2 17h24v3H2z" fill="#fff" opacity=".35"/></svg>`;
const ON = [[60, 42], [44, 62], [76, 68], [32, 94], [62, 90], [90, 96], [58, 112]]; // where they hang, in a box of 120 x 148
const BIG = `<svg viewBox="0 0 120 148" aria-hidden="true"><path d="M53 124h14v20H53z" fill="#78350f"/><path d="M44 140h32v8H44z" fill="#92400e"/><path d="M60 16l22 30h-9l22 32h-10l24 46H11l24-46H25l22-32h-9z" fill="#15803d"/><path d="M60 16l22 30H60zM60 46h13l22 32H60zM60 78h25l24 46H60z" fill="#166534"/><path d="M38 46h44v4H38zM25 78h70v4H25z" fill="#14532d" opacity=".5"/>${ON.map(([x, y], i) => `<g class="o" style="--i:${i}"><circle cx="${x}" cy="${y}" r="7" fill="${C[i % 5]}"/><path d="M${x - 4} ${y - 4}h3v3h-3z" fill="#fff" opacity=".7"/></g>`).join('')}<path class="s" d="M60 0l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/></svg>`;
export const year = c => c.season.date.slice(0, 4);
function toyPage(c) {
  const s = saved('natal-' + year(c), c, { got: [] }), offs = [], y = yard(), t = el('div', 'sx-tree', BIG); if (y) y.append(t); const all = HIDE.length, lane = [c.season.main, c.season.second].includes('ramadan') ? 1 : 0;
  const paint = () => { t.querySelectorAll('.o').forEach((o, i) => o.classList.toggle('on', s.v.got.includes(HIDE[i]))); t.classList.toggle('lit', s.v.got.length === all) }; paint();
  HIDE.forEach((k, i) => { if (!s.v.got.includes(k)) offs.push(hide(i, 'sx-o', BALL(i), 'Take the ornament for the tree', b => {
    s.v.got.push(k); s.save(); paint(); const n = s.v.got.length; if (n < all) return sign(b, `an ornament for the tree in Contact · ${n} of ${all}`);
    coins(10, c); const st = stampText(c.finish()); sign(b, `${n} of ${all}, the tree in Contact is lit${st ? ' · ' + st : ''}`, 6000);
  }, lane)) });
  return () => { offs.forEach(f => f()); leave(t) };
}

// ==================== the footer city ====================
const ROOF = url(50, 14, "<path d='M0 2q12 8 25 0t25 0' stroke='#334155' fill='none'/><g><path d='M4 4h5v6H4z' fill='#e11d48'/><path d='M14 5h5v6h-5z' fill='#facc15'/><path d='M27 3h5v6h-5z' fill='#38bdf8'/><path d='M38 5h5v6h-5z' fill='#22c55e'/></g>");
const LIGHTS = url(42, 8, "<path d='M0 1q10 5 21 0t21 0' stroke='#334155' fill='none'/><path d='M4 2h4v4H4z' fill='#e11d48'/><path d='M14 2h4v4h-4z' fill='#facc15'/><path d='M25 2h4v4h-4z' fill='#38bdf8'/><path d='M35 2h4v4h-4z' fill='#22c55e'/>");
const SNOW = url(64, 14, "<path d='M0 0h64v5q-5 7-10 2-6 9-13 1-5 5-10 0-7 10-14 1-6 5-10 0-4 4-7-1z' fill='#cbd5e1'/><path d='M0 0h64v3q-5 7-10 2-6 9-13 1-5 5-10 0-7 10-14 1-6 5-10 0-4 4-7-1z' fill='#fff'/>");
const STAR = url(16, 16, "<path d='M8 0l2 6 6 .5-5 4 2 5.500-5-3-5 3 2-5.500-5-4L6 6z' fill='#fde047'/>");
const PLAZA = `<svg viewBox="0 0 104 150" width="104" height="150" aria-hidden="true"><path d="M46 128h12v16H46z" fill="#78350f"/><path d="M34 140h36v10H34z" fill="#e2e8f0"/><path d="M52 14l18 26h-8l18 28h-8l20 30h-9l19 32H2l19-32h-9l20-30h-8l18-28h-8z" fill="#15803d"/><path d="M52 14l18 26H52zM52 40h10l18 28H52zM52 68h20l20 30H52zM52 98h31l19 32H52z" fill="#166534"/><path d="M36 44q16 10 32 0M26 74q26 14 52 0M18 106q34 16 68 0" stroke="#fde68a" stroke-width="2" stroke-dasharray="3 5" fill="none"/>${[[44, 34], [60, 54], [36, 62], [68, 80], [44, 88], [24, 112], [54, 116], [82, 116], [70, 100], [34, 98]].map(([x, y], i) => `<circle class="b" style="--i:${i}" cx="${x}" cy="${y}" r="4" fill="${C[i % 5]}"/>`).join('')}<path d="M52 0l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#facc15"/></svg>`;
const singer = (x, k, h) => `<g transform="translate(${x} ${h})"><path d="M3 0h9v4H3z" fill="${k}"/><path d="M3 4h9v8H3z" fill="#e8c39e"/><path d="M6 9h3v2H6z" fill="#7f1d1d"/><path d="M1 12h13v16H1z" fill="${k}"/><path d="M2 12h11v3H2zM9 15h3v7H9z" fill="#f8fafc"/><path d="M3 28h4v8H3zM8 28h4v8H8z" fill="#1f2937"/><path d="M2 18h11v7H2z" fill="#fde68a"/></g>`;
const CHOIR = `<svg viewBox="0 0 82 62" width="82" height="62" aria-hidden="true"><path d="M0 56h82v6H0z" fill="#475569"/>${['#b91c1c', '#15803d', '#1d4ed8', '#b45309', '#7e22ce'].map((k, i) => singer(1 + i * 16, k, i % 2 ? 18 : 20)).join('')}<g class="n" fill="#facc15"><path d="M14 2h7v2h-5v7a2 2 0 1 1-2-2zM46 0h7v2h-5v7a2 2 0 1 1-2-2z"/></g><g class="n n2" fill="#fff"><path d="M30 5h7v2h-5v7a2 2 0 1 1-2-2zM66 4h7v2h-5v7a2 2 0 1 1-2-2z"/></g></svg>`;
export const PLAZA_X = 556;

function street(c) {
  const K = c.city, offs = [garland(c, 'sx-g'), peak(c, ['natal carols', 'christmas lights'])]; let own = [], n = 0; c.el.classList.add('sx-mrt');
  const clear = () => { const b = own[0].getBoundingClientRect(); K.wd.querySelectorAll('.tree').forEach(t => { const r = t.getBoundingClientRect(), m = (r.left + r.right) / 2; if (m > b.left && m < b.right && r.bottom > b.top && r.bottom < b.bottom + 40) t.classList.add('sx-th') }); }; // the plain tree that stands in front of the big one
  offs.push(keep(() => { own = own.filter(e => e.isConnected); if (own.length) return clear(); if (K.life() < 3) return; own = [K.put('sx-big', PLAZA, PLAZA_X, 30), K.put('sx-ch szc-t', CHOIR, PLAZA_X + 112, 32)]; clear(); K.log('🎄 the big tree is up on the plaza, and the choir has found the right key') }));
  offs.push(onTap(c, '.sx-ch', () => { K.snd('chime'); K.log(['🎶 the choir takes it from the top', '🎶 the tall one is half a beat early, nobody minds', '🎶 one more verse, and then hot chocolate'][n++ % 3]) }));
  return () => { c.el.classList.remove('sx-mrt'); c.el.querySelectorAll('.sx-th').forEach(t => t.classList.remove('sx-th')); offs.forEach(f => f()); own.forEach(e => e.remove()) };
}
const people = wear((p, n) => { const e = el('i', 'sx-sc'); e.style.setProperty('--k', C[n % 5]); return e });
const sky = mark('sx-iss'); // the space station carries a star
// a snowman, as far as Mars allows
const MAN = '<svg viewBox="0 0 40 56" width="40" height="56"><circle cx="20" cy="42" r="13" fill="#c2653a"/><circle cx="20" cy="22" r="9" fill="#d97a4a"/><path d="M12 15h16v3H12zM14 6h12v10H14z" fill="#1f2937"/><path d="M14 12h12v3H14z" fill="#e11d48"/><path d="M16 20h2v2h-2zM22 20h2v2h-2zM19 36h2v2h-2zM19 42h2v2h-2z" fill="#1c0f0a"/><path d="M20 23h9v3h-9z" fill="#f97316"/><path d="M12 29h16v4H12zM24 32h4v9h-4z" fill="#16a34a"/><path d="M7 38L0 30M33 38l7-9" stroke="#8a8f98" stroke-width="2"/></svg>';
const mars = c => { const off = keep(() => { const v = c.el.querySelector('.wl-scn[data-w=mars] .wl-v'); if (v && !v.querySelector('.sx-man')) v.append(el('div', 'sx-man', MAN)) }, 1200); return () => { off(); c.el.querySelectorAll('.sx-man').forEach(e => e.remove()) } };

// the city's game: a train of gifts crosses the sky. Let one go above somebody who waves; the button lights up when the
// train is over them. Without motion the train waits and every gift finds somebody. A pair may take a drop over: it stops
// the 'sx-drop' event (pairs-december.js lights a firework instead)
const GIFT = i => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M1 5h14v11H1z" fill="${C[i % 5]}"/><path d="M0 3h16v4H0zM6.500 3h3v13h-3z" fill="${C[(i + 1) % 5]}"/><path d="M4 0h3v3H4zM9 0h3v3H9z" fill="${C[(i + 1) % 5]}"/></svg>`;
const wagon = (x, i) => `<path d="M${x} 16h40v12H${x}z" fill="${['#15803d', '#b91c1c', '#1d4ed8'][i]}"/><path d="M${x} 16h40v3H${x}z" fill="#facc15"/><g class="g"><path d="M${x + 3} 6h11v10h-11z" fill="${C[i]}"/><path d="M${x + 15} 2h11v14h-11z" fill="${C[i + 1]}"/><path d="M${x + 27} 7h10v9h-10z" fill="${C[(i + 3) % 5]}"/></g><g class="r"><path d="M${x + 7} 1h4v15h-4zM${x + 18} -2h4v18h-4zM${x + 29} 2h4v14h-4z" fill="#f8fafc"/><path d="M${x + 7} 1l2-5 2 5zM${x + 18} -2l2-5 2 5zM${x + 29} 2l2-5 2 5z" fill="#e11d48"/></g><circle cx="${x + 9}" cy="30" r="4" fill="#111827"/><circle cx="${x + 31}" cy="30" r="4" fill="#111827"/>`;
const TRAIN = `<svg viewBox="0 0 190 36" width="190" height="36" aria-hidden="true">${[0, 1, 2].map(i => wagon(2 + i * 44, i)).join('')}<path d="M134 28h4v2h-4z" fill="#64748b"/><path d="M136 10h18v18h-18z" fill="#b91c1c"/><path d="M134 7h22v4h-22z" fill="#7f1d1d"/><path d="M140 13h10v7h-10z" fill="#fde68a"/><path d="M154 15h26v13h-26z" fill="#dc2626"/><path d="M168 5h7v10h-7z" fill="#1f2937"/><path d="M180 19h5v6h-5z" fill="#facc15"/><path d="M134 26h50v3h-50z" fill="#facc15"/><circle cx="144" cy="30" r="5" fill="#111827"/><circle cx="162" cy="31" r="4" fill="#111827"/><circle cx="176" cy="31" r="4" fill="#111827"/></svg>`;
const POST = [262, 470, 790], NEED = 5;
function toyCity(c) {
  const K = c.city, T = timers(K), quiet = still(c), who = [], all = []; let train = null, n = 0, k = 0, told = 0, b = null;
  const run = () => {
    if (K.life() < 3 || K.paused()) return; POST.forEach((x, i) => { if (who[i] && who[i].isConnected) return; const p = who[i] = K.ped(K.X(x)); p.classList.add('sx-w'); p._t = K.say(p, '🙋'); all.push(p) });
    if (train && train.isConnected) return; const W = K.wd.clientWidth; train = K.act('sx-gt szc-t', TRAIN, quiet ? Math.max(10, W / 2 - 95) : -200, 168); all.push(train);
    if (!told++) K.log('🚂 the gift train is in the sky · let one go above somebody who waves'); if (quiet) return; const me = train; K.move(me, W + 20, 62).then(() => me.remove()).catch(() => me.remove());
  };
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.width / (e.offsetWidth || 1) || 1] };
  const under = () => { if (!train || !train.isConnected) return null; const [x, s] = mid(train); return who.filter(p => p && p.isConnected && !p._ok).map(p => [Math.abs(mid(p)[0] - x), p]).sort((a, q) => a[0] - q[0]).find(([d]) => quiet || d < 82 * s) || null };
  function thank(p) { p._ok = 1; if (p._t) p._t.remove(); K.say(p, ['🎁', '🥰', '🧦', '🧸'][n % 4], 1800); T.later(() => { p.classList.add('in'); T.later(() => p.remove(), 650) }, 1900) }
  function drop() {
    if (!train || !train.isConnected) return K.log('🎁 the gift train is on its way back to the depot'); const hit = under(), p = hit && hit[1], r = train.getBoundingClientRect();
    if (p) { n++; p._ok = 1 } const ev = new CustomEvent('sx-drop', { cancelable: true, detail: { x: r.left + r.width / 2, y: r.top, hit: !!p } }), taken = !K.wd.dispatchEvent(ev);
    if (!taken) { const [x, s] = mid(p && quiet ? p : train), box = K.wd.getBoundingClientRect(), g = K.act('sx-gf', GIFT(k++), (x - box.left) / s - 8, 34); all.push(g); if (!quiet) g.animate([{ translate: '0 -140px' }, { translate: '0 0' }], { duration: 700, easing: 'cubic-bezier(.5,0,.9,.6)' }); T.later(() => g.remove(), p ? 1700 : 5000) }
    T.later(() => { if (p) thank(p); K.snd(p ? 'chime' : 'pop') }, quiet || taken ? 0 : 680); if (!p) return taken ? 0 : K.log('🎁 a soft landing, but nobody was there · wait for somebody who waves');
    if (n < NEED) return K.log(`🎁 ${n} of ${NEED} · straight into the right arms`); n = 0; const st = stampText(c.finish()); T.later(() => K.snd('cheer'), 700); K.log(`🎁 five gifts, five happy people${st ? ' · 📮 ' + st : ''}`, '#facc15');
  }
  b = hudBtn(c, 'sx-hb', '🎁', 'Drop a gift from the train', drop); const tap = onTap(c, '.sx-gt', drop); T.later(run, 900); T.every(run, 3000);
  if (!quiet) T.every(() => b.classList.toggle('hit', !!under()), 140);
  return () => { T.stop(); tap(); b.remove(); all.forEach(e => e.remove()) };
}

const CSS = `.sx .sx-b{animation:sxGlow 2.4s steps(3) infinite alternate;animation-delay:calc(var(--i)*-.55s)}@keyframes sxGlow{to{opacity:.45}}
#work.sx-snow .vis::before{content:"";position:absolute;inset:0 0 auto;height:14px;z-index:3;background:${SNOW} repeat-x;pointer-events:none}
#more.sx-snow .card{position:relative}#more.sx-snow .card::before{content:"";position:absolute;left:14px;right:14px;top:-3px;height:14px;z-index:3;background:${SNOW} repeat-x;pointer-events:none;filter:drop-shadow(0 1px 0 #94a3b8)}
.sx-rib .tl-line{box-shadow:0 0 0 3px #dc2626,0 0 0 4px #facc15}.sx-bow{display:inline-block;width:40px;margin-left:10px;vertical-align:middle;line-height:0}.sx-bow svg{width:100%;height:auto}
.sx-pt{position:absolute;left:16px;bottom:12px;pointer-events:none}.sx-pt svg{display:block;width:46px;height:64px}
.sx-th{visibility:hidden}@media (min-width:861px){.contact:has(.sx-y)>:nth-child(2){grid-column:2;grid-row:1}}.sx-y{grid-column:2;grid-row:1;align-self:end;justify-self:end;display:flex;align-items:flex-end;gap:18px;padding:0 24px 22px 0}.sx-cd{width:120px;transform:rotate(-6deg);line-height:0}.sx-tree{width:128px;line-height:0}.sx-cd svg,.sx-tree svg{display:block;width:100%;height:auto}
.sx-tree .o circle{opacity:.16}.sx-tree .o.on circle{opacity:1}.sx-tree .o path{opacity:0}.sx-tree .o.on path{opacity:.7}.sx-tree .o.up{opacity:.15}.sx-tree .s{fill:#64748b}.sx-tree.lit .s{fill:#facc15;filter:drop-shadow(0 0 8px #facc15)}.sx-tree.lit .o{animation:sxOn 2.2s steps(3) infinite alternate;animation-delay:calc(var(--i)*-.4s)}@keyframes sxOn{to{filter:brightness(1.7)}}
.sx-g{background-image:${ROOF};background-size:50px 14px}.wd.night .sx-g{filter:drop-shadow(0 0 4px #facc15)}
.sx-big{position:absolute;width:104px;height:150px;z-index:3;pointer-events:none}.wd.night .sx-big{filter:drop-shadow(0 0 12px #fde68a88)}.sx-big .b{animation:sxGlow 1.8s steps(2) infinite alternate;animation-delay:calc(var(--i)*-.37s)}
.sx-ch{position:absolute;width:82px;height:62px;z-index:4}.sx-ch .n{animation:sxNote 2.6s ease-in-out infinite}.sx-ch .n2{animation-delay:-1.3s}@keyframes sxNote{0%{transform:translateY(4px);opacity:0}30%,70%{opacity:1}100%{transform:translateY(-8px);opacity:0}}
.sx-mrt .train::after{content:"";position:absolute;left:2px;right:2px;top:1px;height:8px;background:${LIGHTS} 0 0/42px 8px repeat-x}
.sx-iss .iss::before{content:"";position:absolute;left:50%;top:-20px;width:16px;height:16px;margin-left:-8px;background:${STAR};filter:drop-shadow(0 0 6px #fde047)}
.sx-sc{position:absolute;left:4px;top:10px;width:10px;height:4px;border-radius:2px;background:var(--k)}.sx-sc::after{content:"";position:absolute;right:0;top:3px;width:3px;height:8px;background:var(--k)}
.sx-man{position:absolute;left:62%;bottom:56px;width:40px;height:56px;pointer-events:none}
.sx-gt{width:190px;height:36px;z-index:6;filter:drop-shadow(0 6px 8px #0006)}.sx-gt .r{display:none}.sx-gf{width:16px;height:16px;z-index:7}
.fx-low :is(.sx-b,.sx-tree.lit .o,.sx-big .b,.sx-ch .n),.site.off :is(.sx-big .b,.sx-ch .n){animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.sx .sx-b,.sx-tree.lit .o,.sx-big .b,.sx-ch .n{animation:none!important}}
@media (max-width:860px){.sx-y{grid-column:1;grid-row:auto;padding:0;gap:14px}.sx-cd{width:88px}.sx-tree{width:96px}.sx-bow{width:32px;margin-left:6px}.sx-rib .tl-line{box-shadow:0 0 0 2px #dc2626}.sx-pt svg{width:36px;height:50px}}
@media print{.sx-y,.sx-bow{display:none}}`;
if (!document.getElementById('sx-css')) { const s = document.createElement('style'); s.id = 'sx-css'; s.textContent = CSS; document.head.append(s) }

export default { slots: { cable, stickers: sticker(TREE), desk: onDesk(TREE), monitor, terminal, timeline, carousel: c => c.look && c.look.dry ? undefined : mark('sx-snow')(c), contact, playground, street: inStreet(street), people, sky, mars, toyPage, toyCity } };
