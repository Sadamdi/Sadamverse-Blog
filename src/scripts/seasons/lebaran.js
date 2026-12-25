// Lebaran, from the night of takbiran to a week after. Ketupat on the cable, a biscuit tin that is never what it says, an
// envelope for Lebaran money, and a city that empties for mudik. The game: green lights for the buses, then THR for the kids.
import { dayNo, around } from '../events/calendar.js';
import { say, sfx } from '../sfx.js';
import { roomThing, flat, shape, sticker, hang, onDesk, still, sign, stampText, saved, coins, rowBtn } from '../season-kit.js';
import { inStreet, keep, garland, wear, timers, hudBtn, onTap, peak, url } from '../season-city.js';

const GREEN = '#22c55e', LEAF = '#15803d', GOLD = '#facc15';
// -1 the night of takbiran, 0 the day itself. A preview of the theme alone counts as the day itself
const past = c => { const n = dayNo(c.season.date), d = around('lebaran', n).find(x => n >= x - 1 && n <= x + 6); return d == null ? 0 : n - d };

const KETUPAT = flat(['....l....', '...dgd...', '..dglgd..', '.dglglgd.', 'dglglglgd', '.dglglgd.', '..dglgd..', '...dgd...', '...l.l...', '..l...l..', '.l.....l.'], { d: LEAF, g: GREEN, l: '#bef264' }, 3);
// a jar of nastar and a round tin of butter cookies
const TINS = shape((add, box) => {
  const disc = (X, Y, Z, r, h, c, top) => { for (let y = 0; y < h; y++) for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (x * x + z * z <= r * r + 1) add(X + x, Y + y, Z + z, top && y === h - 1 ? top : typeof c === 'function' ? c(x, y, z) : c) };
  disc(-4, 0, 0, 2, 6, (x, y, z) => (x + y + z + 9) % 3 ? '#fbbf24' : '#fde68a'); disc(-4, 6, 0, 2, 1, '#a5f3fc'); disc(-4, 7, 0, 2, 2, '#dc2626');
  disc(4, 0, 1, 4, 4, (x, y) => y === 1 ? '#e2e8f0' : '#1d4ed8'); disc(4, 4, 1, 4, 1, '#2563eb', '#1e40af'); box(3, 5, 0, 3, 1, 3, '#fde68a');
});
const JAR = shape((add) => { for (let y = 0; y < 9; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) if (x * x + z * z <= 5) add(x, y, z, y > 6 ? '#dc2626' : y === 6 ? '#a5f3fc' : (x + y + z + 9) % 3 ? '#fbbf24' : '#fde68a') });
const ketupat = () => '<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v7" stroke="#2a3734" stroke-width="3"/><path d="M14 6l11 11-11 11L3 17z" fill="#22c55e"/><path d="M8.5 11.5l11 11 2.7-2.7-11-11zM19.5 11.5l-11 11-2.7-2.7 11-11z" fill="#15803d"/><path d="M14 11.5l5.5 5.5-5.5 5.5L8.5 17z" fill="#86efac"/><path d="M12 27l-4 8M16 27l4 8" stroke="#a3e635" stroke-width="2.5"/></svg>';
const ENVELOPE = '<svg viewBox="0 0 96 64" aria-hidden="true"><path d="M2 6h92v56H2z" fill="#15803d"/><path d="M2 6h92L48 40z" fill="#166534"/><path d="M2 6h92v3H2zM2 59h92v3H2z" fill="#facc15"/><path d="M48 24l9 9-9 9-9-9z" fill="#22c55e"/><path d="M48 28l5 5-5 5-5-5z" fill="#bbf7d0"/><path d="M12 48h22v3H12z" fill="#facc15"/></svg>';

function terminal(c) {
  const last = c.el.querySelector('.cmd.last'); if (!last) return;
  const p = document.createElement('p'); p.className = 'cmd sz-l'; p.textContent = '# eid mubarak · please forgive me for any mistakes, in person and in production'; last.before(p); return () => p.remove();
}
function contact(c) { const box = c.el.querySelector('.contact'); if (!box) return; const e = document.createElement('div'); e.className = 'sl-e'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = ENVELOPE; box.append(e); return () => e.remove() }
const JARS = '<svg viewBox="0 0 40 52" aria-hidden="true"><path d="M6 4h28v9H6z" fill="#dc2626"/><path d="M4 14h32v36H4z" fill="#a5f3fc" opacity=".55"/><g fill="#fbbf24"><path d="M7 38h11v9H7zM21 38h12v9H21zM12 27h12v9H12zM26 27h8v9h-8z"/></g><path d="M8 17h3v28H8z" fill="#fff" opacity=".6"/></svg>';
function playground(c) {
  const room = document.getElementById('c'), v = c.el.querySelector('.pgv');
  if (room && room._room) return room._room.add(roomThing(c, JAR), { x: -3.45, y: .82, z: -3.86, size: .34 });
  if (!v) return; const e = document.createElement('i'); e.className = 'sl-jar'; e.innerHTML = JARS; v.append(e); return () => e.remove();
}

// ---------- the page's game: the biscuit tin. It holds cookies, coins or rengginang, and all three found once is the stamp
const TIN = open => `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 12h22v11q-11 5-22 0z" fill="#1d4ed8"/><path d="M3 15h22v3H3z" fill="#e2e8f0"/><g class="sl-lid" ${open ? 'transform="translate(3 -6) rotate(14 14 10)"' : ''}><path d="M2 8h24v5H2z" fill="#2563eb"/><path d="M5 6h18v2H5z" fill="#1e40af"/><path d="M11 9h6v3h-6z" fill="#fde68a"/></g></svg>`;
function toyPage(c) {
  const b = rowBtn('sl-b', TIN(0), 'Open the biscuit tin'); if (!b) return;
  const s = saved('lebaran-' + c.season.date.slice(0, 4), c, { seen: [], n: 0, paid: 0 }); let t = 0;
  const WHAT = { cookie: ['a real cookie, for once', 'nastar, still warm', 'kastengel, take two'], coins: ['5 coins under the paper'], rengginang: ['rengginang. of course', 'rengginang again', 'sewing needles? no, rengginang'] };
  b.onclick = () => {
    s.v.n++; let k = ['rengginang', 'cookie', 'rengginang', 'coins', 'rengginang', 'cookie'][Math.random() * 6 | 0];
    if (s.v.n % 4 === 0) k = ['rengginang', 'cookie', 'coins'].find(x => !s.v.seen.includes(x)) || k; // no one has to open it forever
    if (k === 'coins' && s.v.paid >= 5) k = 'rengginang'; if (k === 'coins') { s.v.paid++; coins(5, c) }
    const fresh = !s.v.seen.includes(k); if (fresh) s.v.seen.push(k); s.save(); say(k === 'coins' ? sfx.open : sfx.paper);
    b.innerHTML = TIN(1); clearTimeout(t); t = setTimeout(() => { b.innerHTML = TIN(0) }, 1500);
    const st = s.v.seen.length === 3 ? stampText(c.finish()) : ''; sign(b, (c.preview && k === 'coins' ? 'coins under the paper' : WHAT[k][Math.random() * WHAT[k].length | 0]) + (st ? ' · ' + st : ''), 3200);
  };
  return () => { clearTimeout(t); b.remove() };
}

// ==================== the footer city ====================
const ROOF = url(36, 14, "<path d='M0 1h36' stroke='#365314'/><path d='M9 1l5 5-5 5-5-5zM27 1l5 5-5 5-5-5z' fill='#22c55e'/><path d='M9 4l2 2-2 2-2-2zM27 4l2 2-2 2-2-2z' fill='#bbf7d0'/><path d='M8 11l-1 3M10 11l1 3M26 11l-1 3M28 11l1 3' stroke='#a3e635'/>");
const people = wear((p, n) => {
  const e = document.createElement('i'), gown = n % 2, col = ['#f8fafc', '#a7f3d0', '#fef3c7', '#c7d2fe', '#0f766e'][n % 5]; p.style.setProperty('--c', col);
  e.className = gown ? 'sl-gown' : 'sl-koko'; e.style.setProperty('--k', col); return e;
});
const BUS = '<svg viewBox="0 0 104 40" width="104" height="40" aria-hidden="true"><path d="M6 6h22v-6h44v6h20q8 0 10 14v12H2V10q0-4 4-4z" fill="#0ea5e9"/><path d="M30 1h12v5H30zM46 1h9v5h-9zM59 1h11v5H59z" fill="#b45309"/><path d="M8 11h12v9H8zM24 11h12v9H24zM40 11h12v9H40zM56 11h12v9H56zM72 11h12v9H72zM88 11h7l4 9H88z" fill="#e0f2fe"/><path d="M2 24h100v3H2z" fill="#facc15"/><circle cx="22" cy="33" r="7" fill="#111827"/><circle cx="22" cy="33" r="3" fill="#9ca3af"/><circle cx="82" cy="33" r="7" fill="#111827"/><circle cx="82" cy="33" r="3" fill="#9ca3af"/></svg>';

// ketupat along the roofs. After the first evening the street is half empty for a few days: everyone went home
function street(c) {
  const K = c.city, d = past(c), T = timers(K), off = garland(c, 'sl-g'), top = peak(c, d < 0 ? ['malam takbiran', 'takbiran parade'] : ['lebaran handshake', 'halal bihalal', 'ketupat delivery', 'empty city at lebaran']);
  if (d >= 0 && d < 4) K.hush(.55);
  let told = 0;
  T.every(() => { // travellers with their bags at the station
    if (still(c) || K.life() < 4 || K.paused() || K.people() > 22) return; const s = K.wd.querySelector('.stn'), h = K.hr(); if (!s || h < 6 || h > 21) return;
    const x = K.X(+s.dataset.x), home = d >= 4, p = K.ped(home ? x + 90 : K.X(300 + Math.random() * 300)), b = document.createElement('i'); b.className = 'sl-bag'; p.append(b); if (Math.random() < .3) K.say(p, home ? '👋' : '🧳', 2600);
    K.move(p, home ? K.X(300 + Math.random() * 500) : x + 40 + Math.random() * 50, 48).then(() => { p.classList.add('in'); setTimeout(() => p.remove(), 600) }).catch(() => p.remove());
    if (!told) { told = 1; K.log(home ? '🧳 back from mudik, with leftovers' : '🧳 the station is full of people on their way home') }
  }, 3400);
  return () => { T.stop(); off(); top(); K.hush(0) };
}
// on Mars the crew calls home
const CALL = '<svg viewBox="0 0 60 40" width="60" height="40" aria-hidden="true"><path d="M0 0h60v36H0z" fill="#0b0f14"/><path d="M2 2h56v32H2z" fill="#0f766e"/><g><circle cx="16" cy="16" r="6" fill="#e8b98a"/><path d="M6 34q0-11 10-11t10 11z" fill="#f8fafc"/><path d="M10 13q0-6 6-6t6 6z" fill="#111827"/></g><g><circle cx="34" cy="17" r="6" fill="#c68e5e"/><path d="M24 34q0-11 10-11t10 11z" fill="#a7f3d0"/><path d="M27 18q-1-9 7-9t7 9l1 6h-3q1-9-5-9t-5 9h-3z" fill="#34d399"/></g><g><circle cx="49" cy="23" r="4.5" fill="#e8b98a"/><path d="M42 34q0-7 7-7t7 7z" fill="#facc15"/></g><path d="M26 36h8v4h-8z" fill="#475569"/></svg>';
const mars = c => { const off = keep(() => { const h = c.el.querySelector('.wl-scn[data-w=mars] .wl-hab'); if (!h || h.querySelector('.sl-call')) return; const e = document.createElement('b'); e.className = 'sl-call'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = CALL + '<span>calling home · eid mubarak</span>'; h.append(e) }, 1200); return () => { off(); c.el.querySelectorAll('.sl-call').forEach(e => e.remove()) } };

// the city's game. The mudik buses need the main road, the side street needs its turn too: switch the light. After the
// last bus the children line up for their Lebaran money
const LIGHT = '<svg viewBox="0 0 22 74" width="22" height="74" aria-hidden="true"><path d="M9 34h4v40H9z" fill="#334155"/><path d="M2 0h18v36H2z" fill="#111827"/><circle class="r" cx="11" cy="9" r="6"/><circle class="g" cx="11" cy="26" r="6"/></svg>';
function toyCity(c) {
  const K = c.city, T = timers(K), NEED = 4, KIDS = 5; let el = null, green = false, run = '', home = 0, side = 0, buses = [], kids = [], cars = [], tick = 0;
  const show = () => { if (!el) return; el.classList.toggle('go', green); const s = el.querySelector('span'); s.textContent = run === 'bus' ? `side street ${side}` : ''; s.classList.toggle('hot', side > 4) };
  const off = keep(() => { if (el && el.isConnected || K.life() < 3) return; el = K.put('sl-tl szc-t', LIGHT + '<span class="szc-l"></span>', 412, 30); show() }, 1500);
  const stopX = () => K.X(412) + 34, tidy = () => { [...buses, ...kids, ...cars].forEach(e => e.remove()); buses = []; kids = []; cars = [] };
  function bus() { const W = K.wd.clientWidth, e = K.act('sl-bus fl', BUS, W + 20 + buses.length * 120, 6); buses.push(e); e._go = false; ride(e) }
  // each bus drives up to the light, or to the bus in front of it, and on to the station when it may
  async function ride(e) {
    try {
      for (;;) {
        if (!e.isConnected || run !== 'bus') return; const i = buses.indexOf(e);
        if (e._x <= stopX() + 4 && green) { buses.splice(i, 1); cars.push(e); await K.move(e, K.X(150), 170); if (!e.isConnected) return; home++; K.snd('horn'); K.log(`🚌 bus ${home} of ${NEED} reaches the station · ${['Solo', 'Kediri', 'Tegal', 'Blitar'][home - 1] || 'home'} next`); K.move(e, -140, 150).then(() => e.remove()).catch(() => {}); if (home >= NEED) thr(); else if (buses.length < 2 && home + buses.length < NEED) bus(); return }
        const to = stopX() + i * 116; if (e._x > to + 2) await K.move(e, to, 170); else await new Promise(r => T.later(r, 180));
      }
    } catch { e.remove() }
  }
  function begin() {
    if (K.life() < 3) { K.log('🚦 the traffic light comes with the main road'); return }
    tidy(); run = 'bus'; home = 0; side = 2; green = false; show(); K.log('🚦 mudik buses are coming · tap the light, and let the side street go now and then'); bus(); bus();
    tick = T.every(() => {
      if (run !== 'bus') return;
      if (green) { side++; if (side > 6) { green = false; K.log('👮 the side street waited too long, an officer turns the light', '#f59e0b') } }
      else if (side > 0) { side--; if (!still(c)) { const v = K.act('sl-side', '<i></i>', K.X(430), 0); cars.push(v); v.animate([{ translate: '0 0' }, { translate: '0 -46px' }], { duration: 650 }).onfinish = () => v.remove() } }
      show();
    }, 1100);
  }
  const flip = () => { if (run === 'thr') return give(kids[0]); if (run !== 'bus') return begin(); green = !green; K.snd('clank'); show() };
  function thr() {
    run = 'thr'; clearInterval(tick); green = true; show(); K.log('💌 everyone is home · the children line up, tap them to hand out THR');
    for (let i = 0; i < KIDS; i++) { const p = K.ped(K.X(720) + i * 40); p.classList.add('sl-kid', 'szc-t'); kids.push(p); K.move(p, K.X(520) + i * 24, 70).catch(() => {}) }
  }
  function give(p) {
    if (run !== 'thr' || !p || !kids.includes(p)) return; kids = kids.filter(k => k !== p); K.snd('chime'); K.say(p, '💌', 1400); p.classList.remove('szc-t'); p.classList.add('po-jump');
    T.later(() => { p.classList.remove('po-jump'); K.move(p, -40, 80).then(() => p.remove()).catch(() => p.remove()) }, 900);
    if (kids.length) { K.log(`💌 ${KIDS - kids.length} of ${KIDS} got their THR`); return }
    run = ''; show(); const st = stampText(c.finish()); K.snd('cheer'); K.log(`🕊️ all buses home, all THR handed out · selamat lebaran${st ? ' · 📮 ' + st : ''}`, GOLD);
  }
  const b = hudBtn(c, 'sl-hb', '🚦', 'Switch the traffic light for the mudik buses', flip), t1 = onTap(c, '.sl-tl', flip), t2 = onTap(c, '.sl-kid', give);
  return () => { run = ''; T.stop(); off(); t1(); t2(); tidy(); b.remove(); if (el) el.remove() };
}

const CSS = `.sl-e{position:absolute;right:72px;bottom:72px;width:132px;transform:rotate(-6deg);pointer-events:none}.sl-e svg{display:block;width:100%}
.sl-jar{position:absolute;left:16px;bottom:12px;pointer-events:none}.sl-jar svg{display:block;width:46px;height:60px}
.sl-g{background-image:${ROOF};background-size:36px 14px}
.sl-koko,.sl-gown,.sl-bag{position:absolute;pointer-events:none}.sl-koko{left:4px;top:-2px;width:9px;height:4px;background:#111827;border-radius:1px}.sl-gown{left:2.5px;top:10px;width:12px;height:24px;background:var(--k);clip-path:polygon(25% 0,75% 0,100% 100%,0 100%)}.sl-bag{right:-7px;bottom:1px;width:9px;height:12px;background:#b45309;border-top:3px solid #78350f;border-radius:1px}
.sl-bus{width:104px;height:40px;z-index:6}.sl-tl{position:absolute;width:22px;height:74px;z-index:5}.sl-tl .r{fill:#ef4444}.sl-tl .g{fill:#14532d}.sl-tl.go .r{fill:#450a0a}.sl-tl.go .g{fill:#22c55e}.sl-tl span{left:26px;top:8px}.sl-tl span:empty{display:none}.sl-tl span.hot{background:#b91c1c}
.sl-side{width:30px;height:24px;z-index:6}.sl-side i{position:absolute;inset:0;border-radius:6px 6px 3px 3px;background:linear-gradient(#e2e8f0 0 9px,#f59e0b 9px 19px,#111827 19px)}
.sl-kid .bd{scale:.76;transform-origin:50% 100%}
.sl-call{position:absolute;left:4px;bottom:calc(100% + 8px);width:60px;font:600 8px/1.3 var(--mono);color:#e7ecea}.sl-call span{display:block;width:max-content;padding:1px 5px;margin-left:-22px;border-radius:4px;background:#0b0d0d}
@media (max-width:860px){.sl-e{right:30px;bottom:28px;width:58px}.sl-jar svg{width:36px;height:46px}}`;
if (!document.getElementById('sl-css')) { const s = document.createElement('style'); s.id = 'sl-css'; s.textContent = CSS; document.head.append(s) }

export default { slots: { cable: hang(ketupat, 'sl'), stickers: sticker(KETUPAT), desk: onDesk(TINS), terminal, contact, playground, street: inStreet(street), people, mars, toyPage, toyCity } };
