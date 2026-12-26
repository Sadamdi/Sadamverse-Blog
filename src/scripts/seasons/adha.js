// Iduladha, the day before to three days after. Few decorations on purpose: straw on the cable and a woven box of food
// (besek) on the desk. On the page one cow has wandered off and is walked back to its pen; in the city the boxes are
// carried to the houses with a light on. The day's worship and the slaughter are never shown and never part of a game.
import { dayNo, around } from '../events/calendar.js';
import { byLook, mark, labels, corner, roomThing, shape, sticker, hang, onDesk, still, sign, stampText, saved, hide, HIDE, shelf } from '../season-kit.js';
import { inStreet, keep, garland, wear, timers, hudBtn, onTap, peak, url, roofs } from '../season-city.js';

const STRAW = '#eab308', DRY = '#ca8a04', REED = '#d6b36a', TWINE = '#92400e';
// -1 the day before, 0 the day itself. A preview of the theme alone counts as the day itself
const past = c => { const n = dayNo(c.season.date), d = around('adha', n).find(x => n >= x - 1 && n <= x + 3); return d == null ? 0 : n - d };

const COW = shape((add, box) => {
  box(-5, 3, -2, 9, 5, 5, '#f8fafc'); box(-4, 5, -2, 3, 3, 1, '#292524'); box(0, 3, 2, 3, 3, 1, '#292524'); box(-3, 7, -1, 3, 1, 3, '#292524');
  [[-5, -2], [-5, 2], [2, -2], [2, 2]].forEach(([x, z]) => { box(x, 1, z, 2, 2, 1, '#f8fafc'); box(x, 0, z, 2, 1, 1, '#44403c') });
  box(4, 5, -1, 3, 4, 3, '#f8fafc'); box(6, 5, -1, 1, 2, 3, '#fda4af'); add(4, 9, -2, '#fde68a'); add(4, 9, 2, '#fde68a'); add(5, 7, 2, '#111827'); add(5, 7, -2, '#111827'); box(-6, 4, 0, 1, 4, 1, '#292524');
});
// a woven bamboo box with a banana leaf under the lid
const BESEK = shape((add, box) => {
  for (let y = 0; y < 5; y++) for (let x = -5; x <= 4; x++) for (let z = -4; z <= 3; z++) if (x === -5 || x === 4 || z === -4 || z === 3 || !y) add(x, y, z, (x + y + z + 20) % 2 ? REED : '#b9934a');
  box(-4, 4, -3, 8, 1, 6, '#16a34a'); for (let x = -5; x <= 4; x++) for (let z = -4; z <= 3; z++) add(x, 6, z, (x + z + 20) % 2 ? '#e5c98a' : REED); box(-5, 5, -4, 10, 1, 1, REED); box(-1, 7, -4, 1, 1, 8, TWINE);
});
const straw = i => `<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v7" stroke="#2a3734" stroke-width="3"/><path d="M10 6h8l${i % 2 ? '4 26H6' : '5 24H5'}z" fill="${STRAW}"/><path d="M11 8L8 31M14 8v24M17 8l3 23" stroke="${DRY}" stroke-width="2"/><path d="M9 12h10v4H9z" fill="${TWINE}"/></svg>`;
const COWS = '<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M3 12h17v10H3z" fill="#f8fafc"/><path d="M5 12h5v5H5zM13 16h5v6h-5z" fill="#292524"/><path d="M4 22h3v6H4zM9 22h3v6H9zM13 22h3v6h-3zM17 22h3v6h-3z" fill="#e7e5e4"/><path d="M4 27h3v2H4zM9 27h3v2H9zM13 27h3v2h-3zM17 27h3v2h-3z" fill="#44403c"/><path d="M18 7h8v9h-8z" fill="#f8fafc"/><path d="M22 12h5v4h-5z" fill="#fda4af"/><path d="M17 5h2v3h-2zM24 5h2v3h-2z" fill="#eab308"/><path d="M21 9h2v2h-2z" fill="#111827"/><path d="M1 13h2v7H1z" fill="#292524"/></svg>';

function terminal(c) {
  const last = c.el.querySelector('.cmd.last'); if (!last) return;
  const p = document.createElement('p'); p.className = 'cmd sz-l'; p.textContent = '# eid al-adha mubarak · may what we share go a long way'; last.before(p); return () => p.remove();
}
const BOX = '<svg viewBox="0 0 48 36" aria-hidden="true"><path d="M4 12h40v22H4z" fill="#d6b36a"/><path d="M4 12h8v7H4zM20 12h8v7h-8zM36 12h8v7h-8zM12 19h8v8h-8zM28 19h8v8h-8zM4 27h8v7H4zM20 27h8v7h-8zM36 27h8v7h-8z" fill="#b9934a"/><path d="M2 5h44v8H2z" fill="#e5c98a"/><path d="M22 3h4v31h-4z" fill="#92400e"/><path d="M7 13h34v2H7z" fill="#16a34a"/></svg>';
function playground(c) {
  const room = document.getElementById('c'), v = c.el.querySelector('.pgv');
  if (room && room._room) return room._room.add(roomThing(c, BESEK), { x: -3.45, y: .82, z: -3.86, size: .26 });
  if (!v) return; const e = document.createElement('i'); e.className = 'sa-box'; e.innerHTML = BOX; v.append(e); return () => e.remove();
}

// ---------- the page's game: a cow got loose and stands by a title near the end of the page. Every nudge walks it one part
// further up, and the last one through the gate of its pen, under the terminal
const ROAD = [4, 3, 2, 1];
function toyPage(c) {
  const s = saved('adha-' + c.season.date.slice(0, 4), c, { at: 0 });
  const pen = shelf('sa-pen', 'The cow got out', `<p role="status"></p><div aria-hidden="true"><i class="sa-gate"></i><b>${COWS}</b></div>`); if (!pen) return;
  const msg = pen.querySelector('p'); let off = null;
  const show = () => { const home = s.v.at >= ROAD.length; pen.classList.toggle('home', home); msg.textContent = home ? 'Back in the pen, with fresh straw.' : `It was last seen near ${HIDE[ROAD[s.v.at]]}. Walk it home.` };
  const stand = () => { if (s.v.at >= ROAD.length) return; off = hide(ROAD[s.v.at], 'sa-cow', COWS, 'Walk the cow towards its pen', b => {
    s.v.at++; s.save(); show();
    if (s.v.at < ROAD.length) { sign(b, `it trots up to ${HIDE[ROAD[s.v.at]]} · ${s.v.at} of ${ROAD.length}`); stand() }
    else { const st = stampText(c.finish()); sign(b, `through the gate at last${st ? ' · ' + st : ''}`, 6000) }
  }) };
  show(); stand(); return () => { if (off) off(); pen.remove() };
}

// ==================== the footer city ====================
const ROOF = url(28, 14, "<path d='M0 2h28' stroke='#92400e' stroke-width='2'/><path d='M4 3h6l2 9H2zM18 3h6l2 9H16z' fill='#eab308'/><path d='M7 4v8M21 4v8' stroke='#ca8a04'/><path d='M4 5h6v2H4zM18 5h6v2h-6z' fill='#92400e'/>");
const GRASS = '<svg viewBox="0 0 60 46" width="60" height="46" aria-hidden="true"><path d="M4 12h3v34H4zM53 12h3v34h-3z" fill="#713f12"/><path d="M0 2h60l-4 11H4z" fill="#15803d"/><path d="M10 2h9l-2 11H8zM28 2h8v11h-8zM45 2h9l1 11h-8z" fill="#bbf7d0"/><path d="M4 32h52v14H4z" fill="#854d0e"/><path d="M9 20h12v12H9zM24 18h12v14H24zM39 21h12v11H39z" fill="#22c55e"/><path d="M9 25h12v2H9zM24 24h12v2H24zM39 26h12v2H39z" fill="#92400e"/><path d="M12 36h36v7H12z" fill="#fef9c3"/><text x="30" y="42" font-size="6" font-weight="800" text-anchor="middle" fill="#14532d" font-family="monospace">GRASS</text></svg>';
const BEAST = (goat, i = 0) => goat
  ? '<svg viewBox="0 0 22 18" width="22" height="18" aria-hidden="true"><path d="M3 6h12v7H3z" fill="#a8a29e"/><path d="M4 13h2v5H4zM7 13h2v5H7zM11 13h2v5h-2zM13 13h2v5h-2z" fill="#78716c"/><path d="M14 3h6v5h-6z" fill="#a8a29e"/><path d="M15 0h2v3h-2zM18 0h2v3h-2z" fill="#57534e"/><path d="M18 8h1v3h-1z" fill="#e7e5e4"/><path d="M17 4h1v1h-1z" fill="#111"/></svg>'
  : `<svg viewBox="0 0 30 22" width="30" height="22" aria-hidden="true"><path d="M3 5h18v10H3z" fill="${i % 2 ? '#92400e' : '#f8fafc'}"/>${i % 2 ? '' : '<path d="M5 5h5v5H5zM14 9h5v6h-5z" fill="#292524"/>'}<path d="M4 15h3v7H4zM8 15h3v7H8zM14 15h3v7h-3zM18 15h3v7h-3z" fill="${i % 2 ? '#78350f' : '#d6d3d1'}"/><path d="M20 2h8v8h-8z" fill="${i % 2 ? '#92400e' : '#f8fafc'}"/><path d="M25 6h4v4h-4z" fill="#fda4af"/><path d="M19 0h2v3h-2zM26 0h2v3h-2z" fill="#eab308"/><path d="M23 4h1v1h-1z" fill="#111"/></svg>`;
const TRUCK = `<svg viewBox="0 0 96 44" width="96" height="44" aria-hidden="true"><g transform="translate(6 6)">${BEAST(0, 1).replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(36 6)">${BEAST(0, 0).replace(/<\/?svg[^>]*>/g, '')}</g><path d="M2 16h66v18H2z" fill="#b45309"/><path d="M2 16h66v2H2zM2 22h66v2H2zM2 28h66v2H2z" fill="#78350f"/><path d="M70 12h16l8 10v12H70z" fill="#0284c7"/><path d="M75 15h9l5 7H75z" fill="#e0f2fe"/><path d="M0 34h95v3H0z" fill="#1f2937"/><circle cx="18" cy="37" r="7" fill="#111827"/><circle cx="18" cy="37" r="3" fill="#9ca3af"/><circle cx="80" cy="37" r="7" fill="#111827"/><circle cx="80" cy="37" r="3" fill="#9ca3af"/></svg>`;

// straw along a few roofs, a grass seller, and the animals waiting in a row in the park; from the day itself on, people
// come and go with boxes instead
function street(c) {
  const K = c.city, d = past(c), T = timers(K), offs = [garland(c, 'sa-g'), peak(c, d < 1 ? ['qurban queue', 'qurban cow escapes'] : ['qurban queue'])]; let own = [];
  offs.push(keep(() => {
    own = own.filter(e => e.isConnected); if (own.length || K.life() < 3) return; if (c.first) own.push(K.put('sa-st', GRASS, 262, 32));
    if (d < 1) { const row = K.put('sa-row', [0, 1, 1, 0, 1].map((g, i) => `<i style="left:${i * 30}px;--i:${i}">${BEAST(g, i)}</i>`).join('') + '<u></u>', 690, 32); own.push(row) }
  }));
  let told = 0;
  const truck = () => { if (still(c) || K.paused() || K.life() < 4 || c.el.querySelector('.sa-tr')) return; const h = K.hr(); if (h < 5 || h > 21) return; const t = K.act('sa-tr', TRUCK, -110, 6); if (!told) { told = 1; K.log('🚚 a truck from the village · four legs each, all of them calm') } K.move(t, K.wd.clientWidth + 120, 120).then(() => t.remove()).catch(() => t.remove()) };
  T.later(truck, 9000); T.every(truck, 47e3);
  return () => { T.stop(); offs.forEach(f => f()); own.forEach(e => e.remove()); c.el.querySelectorAll('.sa-tr').forEach(e => e.remove()) };
}
const people = wear((p, n) => { p.style.setProperty('--c', ['#f8fafc', '#a7f3d0', '#fde68a'][n % 3]); const e = document.createElement('i'); e.className = 'sa-b'; return e });

// the city's game: a house with its light on is waiting for its box. Tap it, or the button, before the light moves on
function toyCity(c) {
  const K = c.city, T = timers(K), NEED = 5; let at = null, mark = null, n = 0, busy = false, until = 0, last = null, came = [];
  const off = () => { if (mark) mark.remove(); mark = at = null };
  function next() {
    off(); const l = roofs(K).filter(b => b !== last); if (!l.length) return; at = last = l[Math.floor(Math.random() * l.length)];
    mark = document.createElement('b'); mark.className = 'sa-on szc-t'; mark.innerHTML = '<svg viewBox="0 0 22 24" width="22" height="24" aria-hidden="true"><path d="M11 0l11 9v15H0V9z" fill="#facc15"/><path d="M11 3l8 7v11H3V10z" fill="#854d0e"/><path d="M8 13h6v8H8z" fill="#fef9c3"/></svg>'; at.append(mark); until = performance.now() + 14e3;
  }
  const go = keep(() => { if (n >= NEED || busy || K.life() < 3 || K.paused()) return; if (!mark || !mark.isConnected || (performance.now() > until && !still(c))) next() }, 1500);
  function bring() {
    if (busy) return; if (n >= NEED) { n = 0; K.log('🧺 a new round of boxes is ready'); next(); return }
    if (!at || !at.isConnected) { K.log('🧺 the boxes go out once the first houses stand'); return }
    busy = true; const b = at, p = K.ped(K.X(500)), box = document.createElement('i'); box.className = 'sa-b'; p.append(box); came.push(p); K.log('🧺 on the way to the house with the light on');
    const done = () => {
      if (!p.isConnected) { busy = false; return } n++; K.snd('chime'); K.say(p, '🧺', 1300); box.remove(); off(); busy = false; T.later(() => K.move(p, -40, 60).then(() => p.remove()).catch(() => p.remove()), 900);
      if (n < NEED) { K.log(`🧺 ${n} of ${NEED} boxes delivered`); next(); return }
      const st = stampText(c.finish()); K.snd('cheer'); K.log(`🤍 five boxes, five houses, nobody left out${st ? ' · 📮 ' + st : ''}`, STRAW);
    };
    K.move(p, b._x + b._w / 2, 130).then(done).catch(done);
  }
  const b = hudBtn(c, 'sa-hb', '🧺', 'Bring a box to the house with the light on', bring), t = onTap(c, '.sa-on', bring);
  return () => { T.stop(); go(); t(); b.remove(); off(); came.forEach(p => p.remove()) };
}

const CSS = `.sa-mp #mpPc{box-shadow:0 0 0 2px #92400e,0 0 0 4px #eab308}.sa-cow svg{animation:saWalk 5s steps(2) infinite}@keyframes saWalk{25%{transform:translateX(4px)}50%{transform:translateX(7px) scaleX(-1)}75%{transform:translateX(2px) scaleX(-1)}}
.sa-pen div{position:relative;height:88px;overflow:hidden;border-radius:10px;background:linear-gradient(#bae6fd 0 52px,#84cc16 52px)}.sa-pen div::before{content:"";position:absolute;left:0;right:0;bottom:6px;height:44px;background:repeating-linear-gradient(90deg,#92400e 0 6px,#0000 6px 34px),linear-gradient(#0000 8px,#b45309 8px 13px,#0000 13px 24px,#b45309 24px 29px,#0000 29px);z-index:2}.sa-pen b{position:absolute;left:46%;bottom:14px;width:56px;opacity:0;transform:translateX(120px)}.sa-pen b svg{display:block;width:56px;height:64px}.sa-pen.home b{opacity:1;transform:none;transition:transform 1.6s linear,opacity .3s}
.sa-gate{position:absolute;right:18%;bottom:6px;width:62px;height:46px;z-index:3;background:linear-gradient(8deg,#0000 46%,#fde68a 46% 54%,#0000 54%),#0000;border:5px solid #ca8a04;transform-origin:0 50%;transform:rotate(-14deg)}.sa-pen.home .sa-gate{transform:none;transition:transform .6s 1.4s}
.sa-box{position:absolute;left:16px;bottom:12px;pointer-events:none}.sa-box svg{display:block;width:62px;height:46px}
.sa-g{background-image:${ROOF};background-size:28px 14px}.sa-st{position:absolute;width:60px;height:46px;z-index:4}.sa-tr{width:96px;height:44px;z-index:6}
.sa-row{position:absolute;width:156px;height:30px;z-index:4}.sa-row i{position:absolute;bottom:0;line-height:0;animation:saNod 6s ease-in-out infinite;animation-delay:calc(var(--i)*-1.3s);transform-origin:20% 100%}@keyframes saNod{0%,70%,100%{transform:none}80%{transform:rotate(3deg)}}.sa-row u{position:absolute;left:-8px;right:-8px;bottom:9px;height:3px;background:#92400e;box-shadow:0 8px #92400e}
.sa-b{position:absolute;left:14px;top:18px;width:11px;height:8px;pointer-events:none;background:linear-gradient(#e5c98a 0 3px,#d6b36a 3px);border-bottom:1px solid #92400e}
.sa-on{position:absolute;left:50%;top:-30px;margin-left:-11px;width:22px;height:24px;z-index:6;line-height:0;filter:drop-shadow(0 0 7px #facc15)}
.fx-low :is(.sa-cow svg,.sa-row i){animation-play-state:paused}@media (max-width:860px){.sa-box svg{width:46px;height:34px}}
@media (prefers-reduced-motion:reduce){.sa-cow svg,.sa-row i{animation:none}.sa-pen.home b,.sa-pen.home .sa-gate{transition:none}}`;
if (!document.getElementById('sa-css')) { const s = document.createElement('style'); s.id = 'sa-css'; s.textContent = CSS; document.head.append(s) }

export default { slots: { cable: hang(straw), stickers: sticker(COW), desk: onDesk(BESEK), terminal, timeline: labels(straw), contact: corner(BESEK), player: mark('sa-mp'), playground, street: inStreet(street), people, toyPage: byLook(toyPage, () => import('./games-adha.js')), toyCity } };
