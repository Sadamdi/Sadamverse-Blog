// The game layer on top of the footer city (src/scripts/city/index.js).
// The city module (./city/) keeps the story; this file adds a HUD, coins, a small shop, achievements, a saved stage and fullscreen.
// It talks to the city only through ft._city and the 'city' events that the city dispatches on the footer.
import * as book from './events/book.js';
import { progress as campaigns } from './events/campaigns.js';
import * as perf from './events/perf.js';
import { EVN } from './worlds/evnames.js';
import * as season from './season.js';
const KEY = 'city-save';
const ACH = [
  ['ping1', '🏓', 'First ping', 'ping the rack once'],
  ['ping100', '📡', 'Persistent', '100 pings'],
  ['st1', '🔥', 'It crashed', 'overheat the rack'],
  ['st2', '🏗️', 'Building-grade', 'reach stage 2'],
  ['st3', '🏢', 'Sadamverse Inc.', 'reach stage 3'],
  ['st5', '🌆', 'Enterprise', 'reach stage 5'],
  ['st7', '🌬️', 'Green power', 'reach stage 7'],
  ['st9', '🛰️', 'To orbit', 'reach stage 9'],
  ['st10', '🎂', 'Ten years', 'reach stage 10'],
  ['st11', '🪐', 'Unbreakable', 'open the spaceport (stage 11)'],
  ['ev1', '🎪', 'Something happened', 'see a city event'],
  ['ev25', '🗓️', 'Busy city', 'see 25 city events'],
  ['shot1', '🎯', 'Sharpshooter', 'shoot down something yourself'],
  ['shot25', '🛡️', 'Air defence', 'shoot down 25 things yourself'],
  ['dome', '🫧', 'Under the dome', 'the shield stops a hit'],
  ['launch', '🚀', 'Liftoff', 'watch a rocket launch'],
  ['c100', '🪙', 'Pocket money', 'earn 100 coins'],
  ['c500', '💰', 'Venture capital', 'earn 500 coins'],
  ['shop', '🛒', 'Mayor', 'spend coins in the shop'],
  ['broke', '📉', 'Too big to fail?', 'go bankrupt'],
  ['fs', '🖥️', 'Big screen', 'play in fullscreen'],
  ['moon1', '🌕', 'One small step', 'land the first crew on the Moon'],
  ['mars1', '🔴', 'Red Line', 'land the first crew on Mars'],
  ['moonwalk', '👣', 'Moonwalker', 'fly home from a Moon mission'],
  ['moonall', '🧊', 'Ice to spare', 'do every job on one Moon mission'],
  ['marswalk', '🥔', 'The Martian', 'fly home from a Mars mission'],
  ['marsall', '📡', 'Mission control', 'do every job on one Mars mission'],
  ['three', '🪐', 'Three worlds', 'fly home from both the Moon and Mars'],
  ['rise', '🌍', 'Earthrise', 'photograph the Earth rising over the Moon'],
  ['storm', '🌪️', 'Weathered it', 'ride out a storm on the Moon or Mars'],
  ['lab', '🔬', 'Lab partners', 'send 20 samples to the ISS'],
  ['files', '📁', 'Data archaeologist', 'find 10 project files in the rocks'],
  ['night', '🔦', 'Night shift', 'keep luna-1 powered and lit through a lunar night'],
  ['museum', '🏛️', 'Curator', 'open the Moon rock museum on the plaza'],
  ['book10', '📖', 'Field notes', 'see 10 different events'],
  ['book50', '📚', 'Chronicler', 'see 50 different events'],
  ['book3', '🗺️', 'Three-world diarist', 'see an event on Earth, the Moon and Mars'],
  ['camp-stars', '🚀', 'Road to the stars', 'finish the campaign from the launch pad to Mars'],
  ['camp-out', '👽', 'Believer', 'finish the campaign about the strange lights'],
  ['camp-home', '🏡', 'Homesick', 'finish the campaign about home, seen from far away'],
];
const SHOP = [
  ['event', '🎪', 'Host an event', 20, 'pick one that fits the hour'],
  ['shield', '🛡️', 'Raise the shield', 15, 'needs the shield generator'],
  ['repair', '🏗️', 'Rush repairs', 25, 'put out fires, rebuild ruins'],
  ['launch', '🚀', 'Launch a mission', 40, 'needs the ground station'],
];

export default function cityGame({ reduce }) {
  const ft = document.querySelector('.ft'), C = ft && ft._city;
  if (!C || ft.querySelector('.chud')) return;
  const TOP = C.STG.length - 1; // the last stage (11, the spaceport)
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } };
  const sv = Object.assign({ stage: 0, best: 0, coins: 0, earned: 0, pings: 0, events: 0, shots: 0, sci: 0, ach: {} }, load());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)) } catch {} };

  const hud = document.createElement('div');
  hud.className = 'chud';
  hud.innerHTML = `<div class="chud-bar">
<span class="chip" data-o="stage"></span><span class="chip" data-o="coins" title="coins"><span></span></span><span class="chip" data-o="pop" title="people on the street"></span><span class="chip" data-o="sats" title="satellites" hidden></span><span class="chip cq" data-o="q" title="events waiting their turn" hidden></span><span class="chip" data-o="time" title="city time"></span>
<button type="button" data-a="wld" aria-expanded="false" title="Worlds" hidden>🌍</button><button type="button" data-a="shop" aria-expanded="false" title="Shop">🛒</button><button type="button" data-a="ach" aria-expanded="false" title="Achievements"></button><button type="button" data-a="book" aria-expanded="false" title="Event Book">📖</button><button type="button" data-a="act" title="Give someone in the street something to do" aria-label="Give a passer-by something to do">👆</button><button type="button" data-a="gfx" aria-expanded="false" title="Graphics">🎚️</button><button type="button" data-a="zout" title="Zoom out" aria-label="Zoom out" disabled>－</button><button type="button" data-a="zin" title="Zoom in (or pinch, or ctrl + scroll); drag to look around" aria-label="Zoom in">＋</button><button type="button" data-a="fs" title="Fullscreen">⛶</button>
</div>
<div class="chud-cont" hidden><span></span><button type="button" data-a="cont"></button><button type="button" data-a="new">start over</button></div>
<div class="chud-pop" data-p="shop" hidden><h5>shop</h5>${SHOP.map(([k, i, t, c, n]) => `<button type="button" data-s="${k}"><span>${i} ${t}<small>${n}</small></span><b>🪙 ${c}</b></button>`).join('')}<label class="chud-ev" hidden>event <select></select><button type="button" data-a="evgo">run ▶</button></label></div>
<div class="chud-pop" data-p="wld" hidden><h5>worlds</h5><div class="chud-w"></div><div class="chud-rm" hidden>ride <button type="button" data-rm="full">full</button><button type="button" data-rm="short">short</button><button type="button" data-rm="skip">skip</button></div></div>
<div class="chud-pop" data-p="ach" hidden><h5>achievements</h5><ul></ul><h5 class="szs-h">seasonal stamps</h5><ul class="szs"></ul><h5 class="szs-h">album of looks</h5><ul class="szs-a"></ul></div>
<div class="chud-pop" data-p="book" hidden><h5>event book</h5><div class="eb"></div></div>
<div class="chud-pop" data-p="gfx" hidden><h5>graphics</h5><div class="chud-fx" role="group" aria-label="Graphics"><input type="range" min="1" max="${perf.LEVELS.length}" step="1" data-fxr aria-label="graphics level"><button type="button" data-fx="auto">auto</button></div><p class="chud-fxn"></p><label class="chud-ev">season <select data-sz></select></label><label class="chud-ev" data-szl hidden>look <select></select></label></div>
<div class="chud-toast" aria-live="polite"></div>`;
  ft.appendChild(hud);
  const q = s => hud.querySelector(s), o = k => q(`[data-o=${k}]`);

  // on a phone the row scrolls sideways; fade the edge that has more chips behind it so that reads as scrollable
  { const bar = q('.chud-bar'), edge = () => { const m = bar.scrollWidth - bar.clientWidth; bar.classList.toggle('ml', bar.scrollLeft > 2); bar.classList.toggle('mr', m - bar.scrollLeft > 2) };
    bar.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge, { passive: true }); new ResizeObserver(edge).observe(bar); edge() }

  // ---------- toasts: coins float up from the coin chip, achievements slide in
  const toast = (html, ms = 2600) => { const t = document.createElement('div'); t.className = 'ct'; t.innerHTML = html; q('.chud-toast').appendChild(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400) }, ms) };
  const coinFx = n => { const c = o('coins'); if (reduce || !c.offsetParent) return; const f = document.createElement('i'); f.className = 'cplus'; f.textContent = (n > 0 ? '+' : '') + n; c.appendChild(f); f.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-22px)', opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = () => f.remove() };
  const unlock = id => { if (sv.ach[id]) return; const a = ACH.find(x => x[0] === id); if (!a) return; sv.ach[id] = Date.now(); save(); toast(`<b>${a[1]} ${a[2]}</b><span>${a[3]}</span>`); paintAch() };
  const coins = n => { sv.coins = Math.max(0, sv.coins + n); if (n > 0) { sv.earned += n; if (sv.earned >= 100) unlock('c100'); if (sv.earned >= 500) unlock('c500') } coinFx(n); save(); paint() };

  // ---------- what the city reports
  const REW = { ping: 1, event: 5, blocked: 2, launch: 10 };
  ft.addEventListener('city', ({ detail: d }) => {
    if (d.type === 'ping') { sv.pings++; coins(1); unlock('ping1'); if (sv.pings >= 100) unlock('ping100') }
    else if (d.type === 'stage') {
      sv.stage = d.n; sv.best = Math.max(sv.best, d.n);
      if (!d.jump) coins(25 + d.n * 5);
      [1, 2, 3, 5, 7, 9, 10, 11].forEach(k => { if (d.n >= k) unlock('st' + k) });
      save(); paint();
    }
    else if (d.type === 'story') { if (book.markVar(d.w || 'earth', d.id) && !q('[data-p=book]').hidden) paintBook() }
    else if (d.type === 'event') { sv.events++; coins(REW.event); unlock('ev1'); if (sv.events >= 25) unlock('ev25'); if (d.name && !/^cheat|^act:/.test(d.name)) seenEv('earth', d.name) }
    else if (d.type === 'wev') seenEv(d.w, d.k);
    else if (d.type === 'shot') { if (d.me) { sv.shots++; coins(3); unlock('shot1'); if (sv.shots >= 25) unlock('shot25') } else coins(1) }
    else if (d.type === 'blocked') { coins(REW.blocked); unlock('dome') }
    else if (d.type === 'launch') { coins(REW.launch); unlock('launch') }
    else if (d.type === 'queue') { const c = o('q'); c.hidden = !d.q; c.textContent = `⏳ ${d.q} queued` }
    else if (d.type === 'world') { coins(30); unlock(d.w + '1'); paintW(); if (d.n === 1) toast(`<b>${d.w === 'moon' ? '🌕 Moon' : '🔴 Mars'} world open</b><span>fly there with 🌍 worlds</span>`, 3400) }
    else if (d.type === 'mission') { // a walk on the Moon or Mars ended with the crew home (worlds/mission.js)
      // the samples go up to the ISS; every 10 of them is a research level, worth +10% on later missions (up to +50%)
      const lvl = Math.min(5, Math.floor(sv.sci / 10)), c = Math.round(d.coins * (1 + lvl / 10));
      sv.sci += d.sci || 0; const up = Math.min(5, Math.floor(sv.sci / 10)) > lvl;
      if (c > 0) coins(c); unlock(d.w + 'walk'); if (d.full) unlock(d.w + 'all'); if (sv.ach.moonwalk && sv.ach.marswalk) unlock('three'); if (sv.sci >= 20) unlock('lab'); save();
      toast(`<b>${d.w === 'moon' ? '🌕' : '🔴'} ${d.crew && d.crew[0] ? d.crew[0] + '’s crew' : 'crew'} home · ${d.done}/${d.total} jobs</b><span>+${c} coins${lvl ? ` (research +${lvl * 10}%)` : ''} · ${d.days} ${d.unit || 'day'}${d.days > 1 ? 's' : ''} on the surface</span>`
        + (d.sci ? `<span>🔬 ${d.sci} sample${d.sci > 1 ? 's' : ''} to the ISS${up ? ` · research level ${Math.min(5, Math.floor(sv.sci / 10))}` : ''}</span>` : ''), 4200) }
    else if (d.type === 'gift') coins(d.n); // coins found in a seasonal game (season-kit.js)
    else if (d.type === 'ach') unlock(d.id);
    else if (d.type === 'bankrupt') { sv.stage = 0; unlock('broke'); save(); paint() }
  });

  // ---------- HUD values, refreshed once a second while the footer is on screen
  const paint = () => {
    const n = C.stage(), name = (C.STG[Math.min(n, C.STG.length - 1)] || '').replace(/^\d+ · /, '');
    o('stage').innerHTML = `stage ${Math.min(n, TOP)}/${TOP}<span class="sn"> · ${C.god() ? 'unbreakable' : name}</span>`;
    o('coins').firstChild.textContent = `🪙 ${sv.coins}`;
    o('pop').textContent = `👥 ${C.people()}`;
    const s = C.sats(); o('sats').hidden = !(C.life() >= 9); o('sats').textContent = `🛰️ ${s}`;
    o('time').textContent = `🕒 ${C.time() || '--:--'}`;
    q('[data-a=ach]').textContent = `🏆 ${Object.keys(sv.ach).length}/${ACH.length}`;
    const cont = q('.chud-cont'), show = sv.stage > C.stage() && sv.stage > 0 && !C.busy() && !cont.dataset.off;
    cont.hidden = !show;
    if (show) { cont.firstChild.textContent = `saved city at stage ${sv.stage}`; q('[data-a=cont]').textContent = `▶ continue`; }
    paintShop();
  };
  let vis = false;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting }).observe(ft);
  setInterval(() => { if (vis && !document.hidden) paint() }, 1000);

  // ---------- continue / start over
  q('[data-a=cont]').onclick = async () => { q('.chud-cont').dataset.off = 1; q('.chud-cont').hidden = true; await C.goTo(Math.min(sv.stage, TOP)); paint() };
  q('[data-a=new]').onclick = () => { sv.stage = 0; sv.coins = 0; save(); q('.chud-cont').dataset.off = 1; paint(); C.log('$ new city · coins back to 0, achievements kept') };

  // ---------- popovers
  const pops = [...hud.querySelectorAll('.chud-pop')];
  const toggle = k => { pops.forEach(p => { const on = p.dataset.p === k && p.hidden; p.hidden = !on; q(`[data-a=${p.dataset.p}]`).setAttribute('aria-expanded', on) }); paint() };
  q('[data-a=shop]').onclick = () => toggle('shop');
  q('[data-a=ach]').onclick = () => toggle('ach');
  q('[data-a=wld]').onclick = () => { paintW(); toggle('wld') };
  q('[data-a=book]').onclick = () => { toggle('book'); paintBook() };
  // the same as tapping a person in the street, for keyboards and for anyone who has not found that yet
  q('[data-a=act]').onclick = () => { if (!(C.acTap && C.acTap())) toast('<b>👆 nobody is walking by right now</b><span>try again in a moment</span>') };
  q('[data-a=gfx]').onclick = () => { toggle('gfx'); paintFx() };
  document.addEventListener('pointerdown', e => { if (!hud.contains(e.target)) pops.forEach(p => { p.hidden = true; q(`[data-a=${p.dataset.p}]`).setAttribute('aria-expanded', false) }) });
  addEventListener('keydown', e => { if (e.key === 'Escape') pops.forEach(p => p.hidden = true) });
  const paintAch = () => { q('[data-p=ach] ul:not(.szs)').innerHTML = ACH.map(([id, i, t, n]) => `<li class="${sv.ach[id] ? 'on' : ''}"><span>${sv.ach[id] ? i : '🔒'}</span><b>${t}</b><small>${n}</small></li>`).join('') };
  paintAch();
  // seasonal stamps (season.js): one per theme and year, kept apart from the achievements above
  const paintStamps = () => { const l = season.stamps(); q('.szs').innerHTML = l.length ? l.map(s => `<li class="on"><span>${s.icon}</span><b>${s.text}</b><small>stamp</small></li>`).join('') : '<li><span>📮</span><b>No stamps yet</b><small>finish a seasonal game while its season is on</small></li>' };
  // the album: which of a theme's editions had their game finished
  const paintAlbum = () => { q('.szs-a').innerHTML = Object.entries(season.EDITIONS).map(([id, n]) => { const a = season.album(id); return `<li class="${a.length ? 'on' : ''}"><span>${season.iconOf(id)}</span><b>${season.nameOf(id)}</b><small>${a.length} of ${n}${a.length ? ' · look ' + [...a].sort().join(', ') : ''}</small></li>` }).join('') };
  // the season menu: auto follows the calendar in Jakarta, off hides every theme, or pick one of the themes that are ready
  const paintSz = () => { const c = season.choice(); q('[data-sz]').innerHTML = season.choices().map(k => `<option value="${k}"${k === c ? ' selected' : ''}>${k === 'auto' || k === 'off' ? k : season.nameOf(k)}</option>`).join('') };
  q('[data-sz]').onchange = e => season.choose(e.target.value);
  const paintLook = () => { const { season: s, ed } = season.current(), l = q('[data-szl]'), n = season.EDITIONS[s.main]; l.hidden = !n; if (n) l.lastElementChild.innerHTML = Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${i + 1 === ed[s.main] ? ' selected' : ''}>${i + 1} of ${n}</option>`).join('') };
  q('[data-szl] select').onchange = e => season.pickLook(season.current().season.main, +e.target.value);
  const paintSeason = () => { paintStamps(); paintAlbum(); paintSz(); paintLook() }; season.onSeason(paintSeason); paintSeason(); season.cityReady(C);

  // ---------- the Event Book (events/book.js): every event on every world, seen ones by name
  const NAMES = { earth: ['🌍', 'Earth'], moon: ['🌕', 'Moon'], mars: ['🔴', 'Mars'] };
  let bookTab = 'earth', stories = null, stWait = null;
  // the crew's stories on the Moon and Mars (worlds/stories.js) come from their own packs, downloaded when the book opens
  const wst = {}, wWait = {};
  // the actions you can give a passer-by (tap someone in the street): their own tab, counted apart from the events
  let acts = null, acWait = null;
  function seenEv(w, k) {
    if (!book.mark(w, k)) return;
    const n = book.total(); if (n >= 10) unlock('book10'); if (n >= 50) unlock('book50');
    const ws = book.worlds(); if (ws.has('earth') && ws.has('moon') && ws.has('mars')) unlock('book3');
    for (const p of campaigns(book.seen)) if (p.got === p.c.ch.length && !sv.ach['camp-' + p.c.id]) { unlock('camp-' + p.c.id); coins(50) }
    if (!q('[data-p=book]').hidden) paintBook();
  }
  function paintBook() {
    const el = q('[data-p=book] .eb'), cur = el.querySelector('[aria-selected=true]'); if (cur) bookTab = cur.dataset.eb;
    const tabs = [{ w: 'earth', icon: NAMES.earth[0], name: NAMES.earth[1], list: C.all().map(([n, t]) => ({ k: n, n, kind: t.startsWith('x:') ? 'city' : t })) }];
    // the stories come from the event packs: the first paint lists what is loaded, then the book paints again
    if (C.stories) { if (stories) { tabs[0].list.push(...stories.map(x => ({ k: x.k, n: x.k, i: x.i, kind: x.kind }))); tabs[0].vt = stories.reduce((a, x) => a + x.v, 0) } else if (!stWait) stWait = C.stories().then(l => { stories = l; paintBook() }).catch(() => {}) }
    for (const w of ['moon', 'mars']) {
      const t = { w, icon: NAMES[w][0], name: NAMES[w][1], list: Object.entries(EVN[w]).map(([k, [i, n]]) => ({ k, n, i, kind: w })) }, l = wst[w];
      if (l) { t.list.push(...l.map(x => ({ k: x.k, n: x.k, i: x.i, kind: w }))); t.vt = l.reduce((a, x) => a + x.v, 0) }
      else if (C.wstories && !wWait[w]) wWait[w] = C.wstories(w).then(l => { wst[w] = l; paintBook() }).catch(() => {});
      tabs.push(t);
    }
    if (C.acts) {
      const t = { w: 'acts', icon: '👆', name: 'Actions', list: [] };
      if (acts) { t.list = acts.map(x => ({ k: x.k, n: x.n, i: x.i, kind: x.kind })); t.vt = acts.reduce((a, x) => a + x.v, 0) }
      else if (!acWait) acWait = C.acts().then(l => { acts = l; paintBook() }).catch(() => {});
      tabs.push(t);
    }
    // the campaigns sit over the list, one bar each, with the world of the next chapter as the only hint
    const cps = campaigns(book.seen).map(({ c, got, next }) => `<div class="eb-sum eb-cp"><span>${c.i} ${c.n} · ${got}/${c.ch.length} · ${next ? `next chapter ${next}` : 'done ✓'}</span><i style="--p:${got / c.ch.length}"></i></div>`).join('');
    book.render(el, tabs, bookTab, cps);
  }
  // events seen before the book existed still count as seen once they run again

  // ---------- graphics: auto picks by device, or a level on the slider (events/perf.js)
  function paintFx() {
    q('[data-fx]').setAttribute('aria-pressed', perf.mode() === 'auto');
    q('[data-fxr]').value = perf.level();
    q('.chud-fxn').textContent = perf.label();
  }
  q('[data-fxr]').addEventListener('input', e => { perf.set(e.target.value); paintFx() });
  q('.chud-fx').addEventListener('click', e => { const b = e.target.closest('[data-fx]'); if (!b) return; perf.set(b.dataset.fx); paintFx() });
  perf.on(() => { if (!q('[data-p=gfx]').hidden) paintFx() });

  // ---------- shop
  const can = k => {
    if (C.busy() && k !== 'shield') return 'the city is busy';
    if (k === 'shield' && !C.canShield()) return 'no shield generator yet';
    if (k === 'repair' && !C.damage()) return 'nothing to repair';
    if (k === 'launch' && (C.life() < 9 || !C.events().includes('rocket launch'))) return 'needs the ground station';
    if (k === 'event' && !C.events().length) return 'nothing fits this hour';
    return '';
  };
  function paintShop() {
    if (q('[data-p=shop]').hidden) return;
    hud.querySelectorAll('[data-s]').forEach(b => { const k = b.dataset.s, it = SHOP.find(x => x[0] === k), why = can(k); b.disabled = !!why || sv.coins < it[3]; b.title = why || (sv.coins < it[3] ? 'not enough coins' : '') });
  }
  const refund = k => { sv.coins += SHOP.find(x => x[0] === k)[3]; save(); paint() };
  const pay = k => { const it = SHOP.find(x => x[0] === k); if (sv.coins < it[3]) return false; coins(-it[3]); unlock('shop'); return true };
  hud.querySelector('[data-p=shop]').addEventListener('click', async e => {
    const b = e.target.closest('[data-s]'); if (!b || b.disabled) return; const k = b.dataset.s;
    if (k === 'event') { const l = q('.chud-ev'), s = l.querySelector('select'); s.innerHTML = C.events().map(n => `<option>${n}</option>`).join(''); l.hidden = false; return }
    if (!pay(k)) return; toggle(null);
    if (k === 'shield') C.shield();
    else if (k === 'repair') { C.log('🏗️ rush order: every crew on the repairs', '#f59e0b'); await C.repair() }
    else if (k === 'launch') { if (!(await C.run('rocket launch'))) refund('launch') }
  });
  q('[data-a=evgo]').onclick = async () => { const n = q('.chud-ev select').value; if (!n || !pay('event')) return; q('.chud-ev').hidden = true; toggle(null); C.log(`🎪 you booked: ${n}`, '#22d3ee'); if (!(await C.run(n))) refund('event') };

  // ---------- worlds: once a crew has landed on the Moon or Mars, 🌍 opens a list of worlds. The worlds code
  // (src/scripts/worlds/) is a separate chunk, downloaded the first time the visitor switches worlds.
  const WN = { city: ['🏙️', 'Sadamverse', 'the city'], moon: ['🌕', 'Moon', 'luna-1'], mars: ['🔴', 'Mars', 'mars-1'] };
  const WLOCK = { moon: 'land the first Silver Line crew', mars: 'land the first Red Line crew' };
  const ws = () => { try { return Object.assign({ moon: 0, mars: 0 }, JSON.parse(localStorage.getItem('city-worlds') || '{}')) } catch { return { moon: 0, mars: 0 } } };
  const rp = () => { try { return JSON.parse(localStorage.getItem('city-ride') || '{}') } catch { return {} } };
  let W = null, wcur = 'city', wload = null;
  function paintW() {
    const w = ws(), any = w.moon > 0 || w.mars > 0, r = rp();
    q('[data-a=wld]').hidden = !any;
    q('.chud-w').innerHTML = Object.keys(WN).map(k => { const [i, t, sub] = WN[k], open = k === 'city' || w[k] > 0, here = k === wcur;
      return `<button type="button" data-w="${k}"${open && !here ? '' : ' disabled'}><span>${open ? i : '🔒'} ${t}<small>${here ? 'you are here' : open ? (k === 'city' ? sub : `${sub} · ${w[k]} crew${w[k] > 1 ? 's' : ''} landed`) : WLOCK[k]}</small></span><b>${here ? '●' : open ? '▶' : ''}</b></button>` }).join('');
    const rm = q('.chud-rm'); rm.hidden = !(r.seen && Object.keys(r.seen).length);
    rm.querySelectorAll('[data-rm]').forEach(b => b.setAttribute('aria-pressed', (r.mode || 'short') === b.dataset.rm));
  }
  async function goWorld(k) {
    if (W && W.busy()) return;
    toggle(null);
    if (!W) { wload = wload || import('./worlds/index.js'); try { const m = await wload; W = m.default({ ft, C, reduce, onChange: c => { wcur = c; paintW(); paint() } }) } catch (e) { wload = null; C.log('could not load the worlds, try again', '#f87171'); return } }
    await W.go(k);
  }
  q('.chud-w').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b && !b.disabled) goWorld(b.dataset.w) });
  q('.chud-rm').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; const r = rp(); r.mode = b.dataset.rm; try { localStorage.setItem('city-ride', JSON.stringify(r)) } catch {} paintW() });
  paintW();

  // ---------- fullscreen
  // ---------- zoom: the city does the work (pinch, ctrl + wheel and drag live in city/index.js); these buttons step it
  const zin = q('[data-a=zin]'), zout = q('[data-a=zout]');
  const zpaint = () => { const z = C.zoom(); zout.disabled = z <= 1; zin.disabled = z >= C.zmax() - .01; zout.title = z > 1 ? `Zoom out (${Math.round(z * 100)}%)` : 'Zoom out' };
  zin.onclick = () => { C.zoom(C.zoom() * 1.25); zpaint() };
  zout.onclick = () => { C.zoom(C.zoom() / 1.25); zpaint() };
  ft.addEventListener('city', ({ detail: d }) => { if (d.type === 'zoom') zpaint() });
  const fsb = q('[data-a=fs]');
  if (!document.fullscreenEnabled) fsb.hidden = true;
  fsb.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else ft.requestFullscreen().then(() => unlock('fs')).catch(() => {}) };
  document.addEventListener('fullscreenchange', () => { const on = document.fullscreenElement === ft; ft.classList.toggle('fs', on); fsb.textContent = on ? '✕' : '⛶'; fsb.title = on ? 'Exit fullscreen' : 'Fullscreen'; setTimeout(C.fit, 60) });

  paint();
}
