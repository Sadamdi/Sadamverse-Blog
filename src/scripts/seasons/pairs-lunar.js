// The pairs around Ramadan and Lunar New Year that have something of their own. Their symbols stand side by side, one is
// never drawn into the other. The rest of a shared day needs no code: season.js deals the places out.
//   imlek+ramadan    a red envelope also holds a takjil (imlek.js tells, ramadan.js counts); here is the shared market
//   lebaran+imlek    match ketupat and kue keranjang to send to the neighbours; the two parades meet at the crossing
//   ramadan+natal    light the houses of the street one by one; after maghrib people bring each other food
//   ramadan+newyear  has no code here: newyear.js sends up lanterns instead of fireworks when it is Ramadan
import { say, sfx } from '../sfx.js';
import { still, shelf, coins, seededOrder } from '../season-kit.js';
import { keep, timers, onTap, roofs } from '../season-city.js';
import { LION, WAY } from './imlek.js';
import { stall } from './ramadan.js';

// ---------- lebaran + imlek
const KETUPAT = c => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l16 16-16 16L4 19z" fill="#22c55e"/><path d="M12 11l16 16 4-4L16 7zM28 11L12 27l-4-4L24 7z" fill="#15803d"/><path d="M17 34l-4 6M23 34l4 6" stroke="#a3e635" stroke-width="2.5"/><path d="M4 17h32v5H4z" fill="${c}"/></svg>`;
const CAKE = c => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 14h30v18q-15 6-30 0z" fill="#92400e"/><ellipse cx="20" cy="14" rx="15" ry="6" fill="#b45309"/><path d="M15 11h10v6H15z" fill="#dc2626"/><path d="M5 21q15 6 30 0v5q-15 6-30 0z" fill="${c}"/></svg>`;
const TIES = ['#ef4444', '#facc15', '#38bdf8', '#f8fafc'], DOOR = ['the bakery next door', 'number 12', 'the family upstairs', 'grandma across the road'];
function match(c) {
  const deck = seededOrder([...TIES.keys()].flatMap(i => [[i, 0], [i, 1]]), c.random), p = shelf('sp-m', 'Trade a parcel with the neighbours', '<p role="status">Find the ketupat and the kue keranjang with the same ribbon.</p><div></div>'); if (!p) return;
  const box = p.querySelector('div'), msg = p.querySelector('p'); let open = [], done = 0, t = 0;
  box.innerHTML = deck.map((_, i) => `<button type="button" data-i="${i}" aria-label="parcel ${i + 1}, closed"></button>`).join('');
  const put = (b, up) => { const [k, cake] = deck[b.dataset.i]; b.innerHTML = up ? (cake ? CAKE : KETUPAT)(TIES[k]) + `<i>${k + 1}</i>` : ''; b.classList.toggle('up', up); b.setAttribute('aria-label', up ? `${cake ? 'kue keranjang' : 'ketupat'}, ribbon ${k + 1}` : `parcel ${+b.dataset.i + 1}, closed`) };
  const shut = () => { clearTimeout(t); open.forEach(b => put(b, false)); open = [] };
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('up')) return; if (open.length === 2) shut();
    put(b, true); open.push(b); say(sfx.paper); if (open.length < 2) return;
    const [x, y] = open.map(q => deck[q.dataset.i]);
    if (x[0] !== y[0]) { msg.textContent = x[1] === y[1] ? 'Two of the same. A parcel needs one of each.' : 'Different ribbons, look again.'; t = setTimeout(shut, 1300); return }
    open.forEach(q => { q.disabled = true; q.classList.add('ok') }); open = []; msg.textContent = `One parcel goes to ${DOOR[done++]}.`; say(sfx.open);
    if (done === TIES.length) { coins(10, c); msg.textContent = `All four parcels are on their way${c.preview ? '' : ', and the neighbours send 10 coins back'}.` }
  };
  return () => { clearTimeout(t); p.remove() };
}
// a lantern parade from the left, the barongsai from the right. They meet at the crossing, one waits, the other goes first
function meet(c) {
  const K = c.city, T = timers(K); let cast = [], turn = 0;
  const lamp = p => { const e = document.createElement('i'); e.className = 'sp-l'; p.append(e); return p };
  async function go() {
    if (cast.length || K.life() < 3 || K.paused() || still(c)) return; const x = K.X(420), W = K.wd.clientWidth, first = turn++ % 2;
    const walk = Array.from({ length: 5 }, (_, i) => lamp(K.ped(-30 - i * 26))), lion = K.act('sp-lion fl', LION, W + 20, 26); cast = [...walk, lion]; K.log('🏮 the takbiran parade and the barongsai come down the same road');
    try {
      await Promise.all([...walk.map((p, i) => K.move(p, x - 60 - i * 26, 52)), K.move(lion, x + 50, 90)]);
      lion.classList.add('bow'); K.snd('chime'); K.say(first ? walk[0] : lion, first ? 'after you' : '🙇', 2200); K.log(first ? '🤝 the parade stops and lets the barongsai through' : '🤝 the barongsai bows and lets the parade through');
      await new Promise(r => T.later(r, 1700)); lion.classList.remove('bow'); if (first) await K.move(lion, -90, 100);
      await Promise.all(walk.map((p, i) => K.move(p, W + 30 + i * 26, 60))); if (!first) await K.move(lion, -90, 100);
    } catch {} cast.forEach(e => e.remove()); cast = [];
  }
  T.later(go, 6000); T.every(go, 70e3); return () => { T.stop(); cast.forEach(e => e.remove()) };
}

// ---------- ramadan + natal
const YARD = [
  '<path d="M30 40h12v3H30zM32 43h8v12h-8zM30 55h12v3H30z" fill="#d97706"/><path d="M33 44h6v10h-6z" fill="#fde68a"/>', '<path d="M36 34l9 11h-5l7 9H25l7-9h-5z" fill="#16a34a"/><path d="M34 54h4v5h-4z" fill="#78350f"/><path d="M35 31h2v4h-2z" fill="#facc15"/>',
  '<path d="M39 36a11 11 0 1 0 6 17a9 9 0 0 1-6-17z" fill="#fbbf24"/>', '<circle cx="36" cy="47" r="9" fill="none" stroke="#15803d" stroke-width="5"/><path d="M32 53h8v4h-8z" fill="#dc2626"/>',
  '<path d="M26 34v9M36 34v12M46 34v9" stroke="#64748b"/><path d="M26 41l5 5-5 5-5-5zM36 44l5 5-5 5-5-5zM46 41l5 5-5 5-5-5z" fill="#22c55e"/>', '<path d="M36 34l3.5 8 8.5 .5-6.5 5.5 2 8.5-7.5-4.5-7.5 4.5 2-8.5-6.5-5.5 8.5-.5z" fill="#fde047"/>',
];
const OF = ['a lantern', 'a tree', 'a crescent', 'a wreath', 'ketupat', 'a star'];
function houses(c) {
  const p = shelf('sp-h', 'One street, one evening', '<p role="status">Light the houses one by one.</p><div></div>'); if (!p) return; const box = p.querySelector('div'), msg = p.querySelector('p'); let n = 0;
  box.innerHTML = YARD.map((d, i) => `<button type="button" aria-label="Light house ${i + 1}" aria-pressed="false"><svg viewBox="0 0 72 84" aria-hidden="true"><path d="M4 32L36 6l32 26z" fill="${['#b45309', '#475569', '#0f766e'][i % 3]}"/><path d="M8 32h56v50H8z" fill="#334155"/><path class="w" d="M16 32h40v30H16z"/><g class="d">${d}</g><path d="M31 66h10v16H31z" fill="#1e293b"/></svg></button>`).join('');
  box.onclick = e => { const b = e.target.closest('button'); if (!b || b.getAttribute('aria-pressed') === 'true') return; b.setAttribute('aria-pressed', 'true'); const i = [...box.children].indexOf(b); say(sfx.open); msg.textContent = ++n < 6 ? `${OF[i][0].toUpperCase() + OF[i].slice(1)} in window ${i + 1}. ${6 - n} still dark.` : 'The whole street is lit, every house in its own way.'; if (n === 6) coins(10, c) };
  return () => p.remove();
}
// after maghrib, boxes of food go from door to door
function visits(c) {
  const K = c.city, T = timers(K); let told = 0;
  T.every(() => {
    const h = K.hr(), l = roofs(K); if (h < 18 || h > 21 || l.length < 2 || still(c) || K.paused() || K.people() > 24) return;
    const door = b => K.X(b._x) + b._w / 2 - 9, a = Math.random() * l.length | 0, b = (a + 1 + (Math.random() * (l.length - 1) | 0)) % l.length, p = K.ped(door(l[a])), e = document.createElement('i'); e.className = 'sp-box'; p.append(e);
    K.move(p, door(l[b]), 44).then(() => { K.say(p, ['🍲', '🍪', '🙏', '🥧'][Math.random() * 4 | 0], 1800); T.later(() => { p.classList.add('in'); T.later(() => p.remove(), 600) }, 1600) }).catch(() => p.remove());
    if (!told) { told = 1; K.log('🍲 after maghrib the neighbours bring each other food') }
  }, 3600);
  return () => T.stop();
}

// ---------- imlek + ramadan: one market, kue keranjang on sale beside the kolak, red lanterns over both
function market(c) {
  const K = c.city; let own = [];
  const off = keep(() => { own = own.filter(e => e.isConnected); if (own.length || K.life() < 3) return; own = [K.put('sp-way', '', 322, 32), K.put('sr-st szc-t sp-buy', stall('#b45309', '#fde68a', 'KOLAK'), 330, 32), K.put('sr-st szc-t sp-buy', stall('#dc2626', '#facc15', 'KERANJANG'), 398, 32)] });
  let n = 0; const tap = onTap(c, '.sp-buy', () => { K.snd('clank'); K.log(['🥣 a cup of kolak, and a slice of kue keranjang for the road', '🏮 the two sellers share one row of lanterns', '🤝 kolak for the kue keranjang seller, on the house until maghrib'][n++ % 3]) });
  return () => { off(); tap(); own.forEach(e => e.remove()) };
}

const CSS = `.sp-m div,.sp-h div{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:8px;max-width:640px}.sp-m div{grid-template-columns:repeat(4,minmax(0,1fr));max-width:420px}@media (max-width:860px){.sp-h div{grid-template-columns:repeat(3,minmax(0,1fr))}}
.sp-m button,.sp-h button{position:relative;min-height:64px;padding:4px;border:1px solid var(--line);border-radius:10px;background:var(--panel);cursor:pointer;display:grid;place-items:center;font:inherit;color:var(--tx)}.sp-m button:not(.up){background:linear-gradient(90deg,#0000 44%,#f8fafc 0 56%,#0000 0),linear-gradient(#0000 43%,#f8fafc 0 57%,#0000 0),#c49a6c;border-color:#8a6440}
.sp-m svg{width:44px;height:44px}.sp-m button i{position:absolute;right:6px;bottom:3px;font:700 12px var(--mono);font-style:normal}.sp-m button.ok{border-color:var(--ac);opacity:.75;cursor:default}
.sp-h svg{width:100%;max-width:84px;display:block}.sp-h .w{fill:#0f172a;transition:fill .4s}.sp-h .d{opacity:.12;transition:opacity .4s}.sp-h [aria-pressed=true] .w{fill:#f59e0b55}.sp-h [aria-pressed=true] .d{opacity:1}
.sp-l{position:absolute;left:14px;top:-6px;width:9px;height:12px;border-radius:2px;background:linear-gradient(#22c55e,#fde68a);box-shadow:0 0 8px #fde68a}.sp-l::before{content:"";position:absolute;left:4px;top:12px;width:1px;height:14px;background:#78350f}
.sp-lion{width:62px;height:40px;z-index:6}.ac.sp-lion>svg{transform:scaleX(-1)}.ac.sp-lion.fl>svg{transform:none}.sp-lion.bow{rotate:-7deg}.sp-box{position:absolute;left:12px;top:21px;width:11px;height:8px;background:#f8fafc;border-top:3px solid #0f766e;border-radius:1px}
.sp-way{position:absolute;width:150px;height:84px;z-index:3;background:${WAY} 0 0/120px 84px repeat-x}
@media (prefers-reduced-motion:reduce){.sp-h .w,.sp-h .d{transition:none}}`;
if (!document.getElementById('sp-css')) { const s = document.createElement('style'); s.id = 'sp-css'; s.textContent = CSS; document.head.append(s) }

export default {
  'imlek+ramadan': { slots: { toyCity: market } },
  'lebaran+imlek': { slots: { toyPage: match, toyCity: meet } },
  'ramadan+natal': { slots: { toyPage: houses, toyCity: visits } },
};
