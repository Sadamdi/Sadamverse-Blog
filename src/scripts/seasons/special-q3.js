// The special days of July to September: the summer games, Moon landing day, Sysadmin Day, Cat Day, Programmers' Day and the
// Mid-Autumn Festival. season.js loads this file on those days only. No logo, ring or name of an event.
import { say, sfx } from '../sfx.js';
import { shape, sticker, onDesk, still, stampText, shelf, hang, withHero, turn } from '../season-kit.js';
import { keep, wear, timers, hudBtn, onTap, moment, roofs, dayCity, tinted } from '../season-city.js';

const done = st => st ? ' ' + st[0].toUpperCase() + st.slice(1) + '.' : '';
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e };

// ==================== the summer games ====================
const PODIUM = shape((add, box) => { box(-3, 0, -2, 6, 7, 5, '#e2e8f0'); box(-9, 0, -2, 6, 5, 5, '#cbd5e1'); box(3, 0, -2, 6, 3, 5, '#cbd5e1'); box(-1, 3, 3, 2, 3, 1, '#0d9488'); box(-1, 7, -1, 2, 1, 3, '#a16207'); box(-2, 8, -1, 4, 4, 3, '#facc15'); box(-3, 9, 0, 1, 2, 1, '#eab308'); box(2, 9, 0, 1, 2, 1, '#eab308') });
const RUNNER = '<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M12 1h8v8h-8z" fill="#e8b98a"/><path d="M12 1h8v3h-8z" fill="#1f2937"/><path d="M10 10h11v13H10z" fill="#0ea5e9"/><g class="a"><path d="M20 12h7v4h-7zM4 14h6v4H4z" fill="#e8b98a"/><path d="M17 23h5v6h5v4h-9zM10 23h5v9H6v-4h4z" fill="#1f2937"/><path d="M24 33h5v3h-5zM3 29h4v5H3z" fill="#f43f5e"/></g></svg>';
// a running track goes under the timeline, and six hurdles to clear in the panel. A touched hurdle just doesn't count
function hurdles(c) {
  const NEED = turn(c, [6, 7, 5, 8, 6]), pace = turn(c, [1, .94, 1.08, 1, 1.12]), tl = document.querySelector('#resume .tl'), tr = el('div', 'su-track', '<i></i><i></i><i></i>'); tr.setAttribute('aria-hidden', 'true'); if (tl) tl.after(tr);
  const p = shelf('su-run', turn(c, ['110 metres, more or less', 'For gold: seven hurdles', 'The last bend', 'New shoes, eight hurdles', 'On sand, and quick']), `<p role="status">Tap the track or press space to jump.</p><button type="button" aria-label="Jump"><b aria-hidden="true">${RUNNER}</b><u></u></button>`); if (!p) return () => tr.remove();
  const t = p.querySelector('button'), me = p.querySelector('b'), msg = p.querySelector('p'); let on = false, x = 1.1, n = 0, y = 0, v = 0, raf = 0, last = 0, vis = false, hitIt = false; const h = p.querySelector('u');
  const draw = () => { h.style.transform = `translateX(${(x * t.clientWidth).toFixed(1)}px)`; me.style.transform = `translateY(${-y.toFixed(1)}px)` };
  const over = () => { n++; say(sfx.click); if (n < NEED) { msg.textContent = `${n} of ${NEED} hurdles`; return } on = false; msg.textContent = `${['Five', 'Six', 'Seven', 'Eight'][NEED - 5]} clean hurdles. The crowd is on its feet.` + done(stampText(c.finish())); n = 0; t.classList.remove('go') };
  function frame(now) {
    raf = 0; if (!on || !vis || document.hidden) { t.classList.remove('go'); return } const dt = Math.min(.04, (now - last) / 1000 || .016), w = t.clientWidth; last = now; x -= dt * pace * (w > 600 ? .42 : .62); v -= 900 * dt; y = Math.max(0, y + v * dt); if (!y) v = 0;
    const a = x * w; if (a < 78 && a > 38 && y < 26 && !hitIt) { hitIt = true; h.classList.add('down'); msg.textContent = 'Clipped it. The next one counts.' }
    if (x < -.06) { if (!hitIt) over(); hitIt = false; h.classList.remove('down'); x = 1.05 + Math.random() * .25 } draw(); if (on) raf = requestAnimationFrame(frame); else { x = 1.1; y = 0; draw() }
  }
  const kick = () => { if (!raf && on && vis && !still(c)) { t.classList.add('go'); last = performance.now(); raf = requestAnimationFrame(frame) } };
  const jump = () => { if (still(c)) { x = .3; draw(); return over() } if (!on) { on = true; x = 1.1; hitIt = false; msg.textContent = 'On your marks.'; return kick() } if (!y) v = 330; kick() }; // without motion every press clears one
  t.addEventListener('pointerdown', e => { if (!e.button) { t._p = 1; jump() } }); t.onclick = () => { if (t._p) { t._p = 0; return } jump() };
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; kick() }); io.observe(t); if (still(c)) x = .3; draw();
  return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); p.remove(); tr.remove() };
}
const SCREEN = '<svg viewBox="0 0 110 86" width="110" height="86" aria-hidden="true"><path d="M14 62h6v24h-6zM90 62h6v24h-6z" fill="#475569"/><path d="M0 0h110v64H0z" fill="#111827"/><path d="M4 4h102v56H4z" fill="#15803d"/><path d="M4 30h102v30H4z" fill="#b45309"/><path d="M4 38h102v2H4zM4 48h102v2H4z" fill="#fde68a"/><g class="su-r"><path d="M20 24h6v6h-6zM18 31h10v9H18zM17 40h4v8h-4zM25 40h4v8h-4z" fill="#f8fafc"/></g><g class="su-r b"><path d="M8 34h6v6H8zM6 41h10v9H6zM5 50h4v8H5zM13 50h4v8h-4z" fill="#facc15"/></g><path d="M78 8h24v10H78z" fill="#0b0d0d"/><text x="90" y="16" font-size="8" font-weight="800" text-anchor="middle" fill="#5eead4" font-family="monospace">LIVE</text></svg>';
// a big screen by the road, and the wave: five groups stand up one after the other, on the visitor's signal
function crowd(c) {
  const K = c.city, T = timers(K), NEED = 5; let own = null, on = false, n = 0, miss = 0; const COL = ['#f43f5e', '#facc15', '#0ea5e9', '#22c55e', '#a78bfa'];
  const off = keep(() => { if (own && own.isConnected || K.life() < 3) return; own = K.put('su-sc szc-t', SCREEN + `<span>${COL.map((k, i) => `<i style="--k:${k};--i:${i}"><s></s><s></s><s></s><s></s></i>`).join('')}</span>`, 596, 32) }, 1500);
  const b = hudBtn(c, 'su-wb', '🙌', 'Lead the wave', hit), t = onTap(c, '.su-sc', hit), row = i => own && own.querySelectorAll('span i')[i], M = moment(c, T, b, v => { const r = row(n); if (r) r.classList.toggle('rdy', v) }, 1500);
  const stop = () => { on = false; M.stop() };
  function hit() {
    if (!own || !own.isConnected) return K.log('📺 the big screen comes with the main road'); if (!on) { on = true; n = miss = 0; own.querySelectorAll('span i').forEach(r => r.classList.remove('up')); K.log('🙌 lead the wave · press when the next group is ready'); return M.start() }
    const ok = M.press(); if (ok === null) return; if (!ok) { if (++miss > 5) { stop(); K.log('🙌 the wave got lost somewhere in row three · try again') } else K.log('🙌 a little early, wait for their arms'); return }
    row(n).classList.add('up'); K.snd('cheer'); if (++n < NEED) return K.log(`🙌 ${n} of ${NEED} groups are up`); stop(); const st = stampText(c.finish()); K.log(`🏅 the wave goes all the way round${st ? ' · 📮 ' + st : ''}`, '#facc15'); T.later(() => own && own.querySelectorAll('span i').forEach(r => r.classList.remove('up')), 3500);
  }
  return () => { stop(); T.stop(); off(); t(); b.remove(); if (own) own.remove() };
}
const fans = wear((p, n) => { const e = el('i', 'su-sf'); e.style.setProperty('--k', ['#f43f5e', '#facc15', '#0ea5e9'][n % 3]); return e });

// ==================== Moon landing day ====================
const MODULE = shape((add, box) => { box(-3, 3, -3, 7, 3, 7, '#d4a017'); box(-2, 6, -2, 5, 4, 5, '#cbd5e1'); box(0, 7, 3, 1, 2, 1, '#0f172a'); box(0, 10, 0, 1, 2, 1, '#94a3b8'); add(1, 11, 0, '#f43f5e'); [[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(([x, z]) => { box(x, 0, z, 1, 4, 1, '#94a3b8'); add(x + Math.sign(x), 0, z, '#64748b') }); box(-1, 1, -1, 3, 2, 3, '#475569') });
const LAND = '<svg viewBox="0 0 40 38" aria-hidden="true"><path class="fl" d="M16 28h8l-4 10z" fill="#f97316"/><path d="M12 4h16v12H12z" fill="#cbd5e1"/><path d="M17 7h6v5h-6z" fill="#0f172a"/><path d="M7 16h26v8H7z" fill="#d4a017"/><path d="M9 24L3 33M31 24l6 9" stroke="#94a3b8" stroke-width="2.5"/><path d="M0 33h7v2H0zM33 33h7v2h-7z" fill="#e2e8f0"/><path d="M16 24h8v4h-8z" fill="#475569"/></svg>';
// land the module on the pad that lies on top of the project cards. Fuel never runs out; only a hard landing starts over
function lander(c) {
  const grid = document.getElementById('grid'); if (!grid) return; const NAME = { l: ['◀', 'Left'], u: ['▲', 'Thrust'], r: ['▶', 'Right'] };
  const p = el('section', 'su-moon', `<h3>Land on the project card</h3><p role="status">Slow is good. Arrow keys work too.</p><div class="sky" aria-hidden="true"><b>${LAND}</b><i></i></div><div class="keys">${Object.entries(NAME).map(([k, [s, n]]) => `<button type="button" data-k="${k}" aria-label="${n}">${s}</button>`).join('')}</div>`); p.setAttribute('aria-label', 'Moon landing game'); grid.before(p);
  const sky = p.querySelector('.sky'), m = p.querySelector('b'), pad = p.querySelector('i'), msg = p.querySelector('p'), held = new Set(); let x, y, vx, vy, on = false, over = false, raf = 0, last = 0, vis = false;
  const reset = () => { x = .12 + c.random() * .2; y = .08; vx = .05; vy = 0; over = false; pad.style.left = turn(c, [64, 76, 52, 82, 44]) + '%'; draw() };
  const draw = () => { m.style.transform = `translate(${(x * sky.clientWidth - 20).toFixed(1)}px,${(y * (sky.clientHeight - 44)).toFixed(1)}px)`; m.classList.toggle('f', held.has('u')) };
  function step(dt) {
    vy += .16 * dt; if (held.has('u')) vy -= .46 * dt; if (held.has('l')) vx -= .2 * dt; if (held.has('r')) vx += .2 * dt; x = Math.max(.04, Math.min(.96, x + vx * dt)); y = Math.max(0, y + vy * dt); if (!y && vy < 0) vy = 0;
    if (y < 1) return; y = 1; on = false; over = true; const r = pad.getBoundingClientRect(), s = sky.getBoundingClientRect(), k = (x * s.width - (r.left - s.left)) / r.width, soft = vy < .26;
    if (k > 0 && k < 1 && soft) { say(sfx.open); msg.textContent = 'Touchdown. The card is fine, and so are you.' + done(stampText(c.finish())) } else { say(sfx.fold); msg.textContent = soft ? 'Down safely, beside the pad. Once more.' : 'A bit fast. Everyone is fine, once more.' }
    vx = vy = 0; held.clear();
  }
  function frame(now) { raf = 0; if (!on || !vis || document.hidden) return; step(Math.min(.04, (now - last) / 1000 || .016)); last = now; draw(); if (on) raf = requestAnimationFrame(frame) }
  const kick = () => { if (!raf && on && vis && !still(c)) { last = performance.now(); raf = requestAnimationFrame(frame) } };
  const press = k => { if (over) reset(); on = true; held.add(k); if (still(c)) { for (let i = 0; i < 8 && on; i++) step(.05); held.clear(); draw() } else kick() }, free = k => held.delete(k); // without motion each press moves it on by one step
  p.querySelectorAll('button').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { if (e.button) return; b._p = 1; try { b.setPointerCapture(e.pointerId) } catch {} press(k) }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, () => free(k))); b.onclick = () => { if (b._p) { b._p = 0; return } press(k); setTimeout(() => free(k), 220) }; b.addEventListener('contextmenu', e => e.preventDefault()) });
  const K = { ArrowLeft: 'l', ArrowUp: 'u', ArrowRight: 'r' }; p.addEventListener('keydown', e => { if (!K[e.key]) return; e.preventDefault(); if (!e.repeat) press(K[e.key]) }); p.addEventListener('keyup', e => { if (K[e.key]) free(K[e.key]) });
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) draw(); kick() }); io.observe(sky); reset(); return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); p.remove() };
}
// a flight to the Moon leaves from the pad, and on the Moon the first footprints get a sign
function apollo(c) {
  const K = c.city, T = timers(K); let told = 0;
  const go = () => { if (K.paused() || K.busy()) return; if (!told) { told = 1; K.log('👣 moon landing day · today’s launch is for the ones who went first', '#e2e8f0') } K.run('rocket launch') }; T.later(go, 12e3); T.every(go, 120e3);
  const off = keep(() => { const v = c.el.querySelector('.wl-scn[data-w=moon] .wl-v'); if (!v || v.querySelector('.su-fp')) return; const e = el('div', 'su-fp', '<i></i><i></i><i></i><i></i><i></i><span>the first footprints</span>'); e.setAttribute('aria-hidden', 'true'); v.append(e) }, 1200);
  return () => { T.stop(); off(); c.el.querySelectorAll('.su-fp').forEach(e => e.remove()) };
}
const helmets = wear(() => el('i', 'su-he'));

// ==================== Sysadmin Day ====================
const TOOLBOX = shape((add, box) => { box(-6, 0, -3, 13, 5, 7, '#dc2626'); box(-6, 5, -3, 13, 1, 7, '#991b1b'); box(-2, 6, 0, 1, 3, 1, '#9ca3af'); box(2, 6, 0, 1, 3, 1, '#9ca3af'); box(-2, 8, 0, 5, 1, 1, '#9ca3af'); box(-1, 3, 4, 3, 2, 1, '#facc15'); box(5, 6, -1, 1, 6, 1, '#94a3b8'); box(4, 11, -1, 3, 2, 1, '#94a3b8') });
const WIRES = ['#2dd4bf', '#facc15', '#f43f5e', '#38bdf8', '#a78bfa'], PORT = ['db', 'api', 'web', 'cache', 'mail'];
// the cables behind the PC: swap two plugs at a time until none of them cross
function cables(c) {
  const term = document.querySelector('#stats .cmd.last'), li = term && el('p', 'cmd sz-l'); if (li) { li.textContent = '# thank you to everyone who got the call at 3 a.m.'; term.before(li) }
  const p = shelf('su-cab', 'Behind the PC', `<p role="status">Pick two plugs to swap them. No cable should cross another.</p><div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${WIRES.map(k => `<path fill="none" stroke="${k}" stroke-width="5" vector-effect="non-scaling-stroke"/>`).join('')}</svg><ul>${PORT.map((n, i) => `<li style="--k:${WIRES[i]}">${n}</li>`).join('')}</ul><ol>${PORT.map((_, i) => `<li><button type="button" data-i="${i}"></button></li>`).join('')}</ol></div>`); if (!p) return () => li && li.remove();
  let order = [...turn(c, [[3, 0, 4, 1, 2], [4, 2, 0, 3, 1], [1, 4, 2, 0, 3], [2, 0, 3, 4, 1], [4, 1, 3, 0, 2]])], pick = -1, win = false; const l = [...p.querySelectorAll('button')], paths = p.querySelectorAll('path'), msg = p.querySelector('p'); // order[slot] is the cable that ends there
  const crossings = () => { let k = 0; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) if (order[a] > order[b]) k++; return k };
  const show = () => { order.forEach((w, s) => { const a = 10 + w * 20, b = 10 + s * 20; paths[w].setAttribute('d', `M0 ${a}C45 ${a} 55 ${b} 100 ${b}`); l[s].style.setProperty('--k', WIRES[w]); l[s].setAttribute('aria-label', `socket ${s + 1}, ${PORT[w]} cable`); l[s].setAttribute('aria-pressed', s === pick) }) };
  l.forEach((b, s) => b.onclick = () => { if (win) { win = false; order = [2, 4, 1, 0, 3]; msg.textContent = 'Somebody moved the desk. Again, please.'; return show() } say(sfx.click); if (pick < 0) { pick = s; return show() } if (pick !== s) [order[pick], order[s]] = [order[s], order[pick]]; pick = -1; show(); const k = crossings(); win = !k; msg.textContent = k ? `${k} crossing${k > 1 ? 's' : ''} left.` : 'Tidy enough for a photo. It stays that way until Monday.' + done(stampText(c.finish())) });
  show(); return () => { p.remove(); if (li) li.remove() };
}
const CAKE = '<svg viewBox="0 0 40 34" width="40" height="34" aria-hidden="true"><path d="M2 24h36v4H2zM8 28h3v6H8zM29 28h3v6h-3z" fill="#92400e"/><path d="M8 12h24v12H8z" fill="#fde68a"/><path d="M8 12h24v4H8zM8 19h24v2H8z" fill="#f472b6"/><path d="M14 6h2v6h-2zM19 6h2v6h-2zM24 6h2v6h-2z" fill="#38bdf8"/><path d="M14 3h2v3h-2zM19 3h2v3h-2zM24 3h2v3h-2z" fill="#f97316"/></svg>';
// cake for the people of the server room, and coffee before the pager goes off: three cups in twenty seconds
function coffee(c) {
  const K = c.city, T = timers(K), NEED = 3; let cake = null, crew = [], on = false, n = 0, end = 0; const all = [];
  const off = keep(() => {
    if (K.life() < 3 || K.paused()) return; if (!cake || !cake.isConnected) { cake = K.put('su-ck', CAKE, 668, 32); K.log('🎂 sysadmin day · there is cake outside the server room') }
    crew = crew.filter(p => p.isConnected); if (!on && !n && crew.length < NEED) { const p = K.ped(K.X(690 + crew.length * 28)); p.classList.add('su-ad', 'szc-t'); p.style.setProperty('--c', '#0f766e'); crew.push(p); all.push(p); K.say(p, '🥱', 1e6) }
  }, 1500);
  const wait = () => crew.filter(p => !p._cup);
  function start() { on = true; n = 0; end = performance.now() + 20e3; K.log('☕ three tired admins, twenty seconds until the pager · bring coffee'); T.later(check, 20e3) }
  function check() { if (!on || performance.now() < end - 50) return; on = false; n = 0; crew.forEach(p => { p._cup = 0; p.querySelectorAll('.su-cu').forEach(e => e.remove()); K.say(p, '📟!', 2200) }); K.snd('siren', 1); K.log('📟 the pager won this time · tap an admin to start again', '#f59e0b') }
  function pour(p) {
    if (crew.length < NEED) return K.log('☕ the night shift is still on its way'); if (!on) { if (n >= NEED) return K.log('☕ everyone has a cup, let them enjoy it'); start() } if (!p || p._cup) p = wait()[0]; if (!p) return; p._cup = 1; n++; K.snd('chime'); p.querySelectorAll('.bub').forEach(b => b.remove()); p.append(el('i', 'su-cu')); K.say(p, '☕', 1500);
    if (n < NEED) return K.log(`☕ ${n} of ${NEED} cups`); on = false; const st = stampText(c.finish()); K.snd('cheer'); K.log(`☕ all awake, and the alarm turns out to be a full log disk${st ? ' · 📮 ' + st : ''}`, '#2dd4bf');
    T.later(() => { crew.forEach(q => K.move(q, -40, 50).then(() => q.remove()).catch(() => q.remove())); crew = []; n = 0 }, 9000);
  }
  const b = hudBtn(c, 'su-cb', '☕', 'Bring coffee to an admin', () => pour(wait()[0])), t = onTap(c, '.su-ad', pour);
  return () => { T.stop(); off(); t(); b.remove(); if (cake) cake.remove(); all.forEach(p => p.remove()) };
}
const lanyard = wear(p => { p.style.setProperty('--c', '#334155'); return el('i', 'su-la') });

// ==================== Cat Day ====================
const CAT = shape((add, box) => { box(-5, 0, -3, 11, 4, 7, '#f59e0b'); box(-4, 4, -2, 9, 1, 5, '#f59e0b'); box(-7, 0, -2, 4, 5, 5, '#fbbf24'); [[-7, -2], [-7, 2]].forEach(([x, z]) => add(x, 5, z, '#d97706')); [-2, 1, 4].forEach(x => box(x, 4, -2, 1, 1, 5, '#b45309')); box(-7, 2, 3, 2, 1, 1, '#1f2937'); box(-4, 0, 4, 9, 2, 1, '#d97706') });
const NAP = '<svg viewBox="0 0 56 26" aria-hidden="true"><g class="br"><path d="M10 10h34v14H10z" fill="#f59e0b"/><path d="M14 7h26v4H14z" fill="#f59e0b"/><path d="M22 7h3v8h-3zM30 7h3v8h-3zM38 8h3v8h-3z" fill="#b45309"/></g><path d="M2 11h15v13H2z" fill="#fbbf24"/><path d="M2 7h4v5H2zM13 7h4v5h-4z" fill="#d97706"/><path d="M4 17h4v1.500H4zM11 17h4v1.500h-4z" fill="#1f2937"/><path d="M8 19h3v2H8z" fill="#fb7185"/><path d="M18 21h28v4H18z" fill="#d97706"/></svg>';
const RUN = '<svg viewBox="0 0 44 34" aria-hidden="true"><path d="M8 12h24v11H8z" fill="#f59e0b"/><path d="M14 12h3v7h-3zM21 12h3v7h-3z" fill="#b45309"/><path d="M28 5h14v13H28z" fill="#fbbf24"/><path d="M28 1h4v5h-4zM38 1h4v5h-4z" fill="#d97706"/><path d="M32 9h2v4h-2zM38 9h2v4h-2z" fill="#1f2937"/><path d="M2 4h4v10H2zM4 11h6v4H4z" fill="#d97706"/><g class="lg"><path d="M10 23h4v9h-4zM16 23h4v7h-4zM23 23h4v9h-4zM29 21h4v9h-4z" fill="#d97706"/></g></svg>';
// it sleeps on a heading, and in the panel it wakes up for a red dot: the pointer, a finger or the arrow keys move it
function laser(c) {
  const NEED = turn(c, [5, 6, 4, 7, 5]), h = document.querySelector('#more h2'), nap = el('div', 'su-nap', NAP); nap.setAttribute('aria-hidden', 'true'); if (h) h.before(nap);
  const p = shelf('su-las', turn(c, ['A red dot, five times', 'Out of the box, six times', 'Better than yarn, four times', 'Before supper, seven times', 'A dot in the dark, five times']), `<p role="status">Move the dot, and let the cat catch it.</p><button type="button" aria-label="Laser dot, arrow keys move it"><b aria-hidden="true">${RUN}</b><u></u></button>`); if (!p) return () => nap.remove();
  const f = p.querySelector('button'), me = p.querySelector('b'), dot = p.querySelector('u'), msg = p.querySelector('p'); let W = 1, H = 1, x = .1, y = .7, tx = .7, ty = .4, n = 0, raf = 0, last = 0, vis = false, safe = 0, on = false;
  const draw = () => { me.style.transform = `translate(${(x * (W - 44)).toFixed(1)}px,${(y * (H - 34)).toFixed(1)}px) scaleX(${tx < x ? -1 : 1})`; dot.style.transform = `translate(${(tx * (W - 10)).toFixed(1)}px,${(ty * (H - 10)).toFixed(1)}px)` };
  const got = () => { n++; safe = performance.now() + 700; say(sfx.click); if (n < NEED) msg.textContent = `Pounce. ${n} of ${NEED}.`; else { n = 0; say(sfx.open); msg.textContent = `${['Four', 'Five', 'Six', 'Seven'][NEED - 4]} catches. The cat goes back to sleep, very pleased.` + done(stampText(c.finish())) } };
  function step(dt) { const dx = tx - x, dy = ty - y, d = Math.hypot(dx * W, dy * H); if (d < 20) { if (performance.now() > safe) { got(); tx = (tx + .35 + c.random() * .3) % 1; ty = c.random() * .8 + .1 } return } const v = 190 * dt / d; x += dx * Math.min(1, v); y += dy * Math.min(1, v) }
  function frame(t) { raf = 0; if (!on || !vis || document.hidden) return me.classList.remove('go'); step(Math.min(.04, (t - last) / 1000 || .016)); last = t; draw(); raf = requestAnimationFrame(frame) }
  const kick = () => { if (still(c) && on) { x = tx; y = ty; got(); draw(); return } if (!raf && on && vis) { me.classList.add('go'); last = performance.now(); raf = requestAnimationFrame(frame) } }; // without motion the cat is there at once
  const aim = (a, b) => { on = true; tx = Math.max(0, Math.min(1, a)); ty = Math.max(0, Math.min(1, b)); if (!still(c)) kick(); draw() }, at = e => { const r = f.getBoundingClientRect(); aim((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height) };
  f.addEventListener('pointermove', e => { if (!still(c)) at(e) }); f.addEventListener('pointerdown', e => { f._p = 1; at(e); if (still(c)) kick() }); f.onclick = () => { if (f._p) { f._p = 0; return } aim((tx + .4) % 1, (ty + .3) % 1); if (still(c)) kick() };
  f.addEventListener('keydown', e => { const d = { ArrowLeft: [-.09, 0], ArrowRight: [.09, 0], ArrowUp: [0, -.14], ArrowDown: [0, .14] }[e.key]; if (!d) return; e.preventDefault(); aim(tx + d[0], ty + d[1]); if (still(c)) kick() });
  const ro = new ResizeObserver(() => { W = f.clientWidth; H = f.clientHeight; draw() }), io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (!still(c)) kick() }); ro.observe(f); io.observe(f);
  return () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); p.remove(); nap.remove() };
}
// cats on the roofs and on the benches: find them all. The button points at the next one
const COATS = ['#f59e0b', '#1f2937', '#94a3b8', '#f8fafc', '#a16207'], SITS = k => `<svg viewBox="0 0 22 20" width="22" height="20" aria-hidden="true"><path d="M3 8h12v11H3z" fill="${k}"/><path d="M1 2h12v9H1z" fill="${k}"/><path d="M1 0h3v3H1zM10 0h3v3h-3zM15 14h6v3h-6zM19 9h3v7h-3z" fill="${k}"/><path d="M3 5h2v2H3zM9 5h2v2H9z" fill="${k === '#1f2937' ? '#facc15' : '#111827'}"/></svg>`;
function cats(c) {
  const K = c.city, T = timers(K); let l = [], n = 0, told = 0; const spots = () => [...roofs(K).filter((b, i) => i % 2 === 0).slice(0, 4), ...[...K.wd.querySelectorAll('.sbench')].slice(0, 2)];
  const off = keep(() => {
    if (K.life() < 3 || K.paused()) return; l = l.filter(e => e.isConnected); if (l.length && !l.every(e => e._ok)) return; if (l.length) return;
    spots().forEach((s, i) => { const e = el('b', 'su-cat szc-t', SITS(COATS[i % 5])); e.style.cssText = s.classList.contains('sbench') ? 'left:4px;bottom:9px' : `left:${18 + (i * 23) % 44}%;top:-18px`; s.append(e); l.push(e) }); n = 0; if (!told++ && l.length) K.log(`🐈 cat day · ${l.length} cats have picked a roof or a bench, find them all`);
  }, 1500);
  const pet = e => { if (!e || !e._ok && !l.includes(e)) return; if (e._ok) return; e._ok = 1; n++; K.snd('pop'); e.classList.remove('szc-t'); e.append(el('i', 'szc-l su-hi', '♥')); if (n < l.length) return K.log(`🐈 ${n} of ${l.length} cats found`); const st = stampText(c.finish()); K.snd('cheer'); K.log(`🐈 every cat has been found, none of them got up${st ? ' · 📮 ' + st : ''}`, '#facc15'); T.later(() => { l.forEach(x => x.remove()); l = [] }, 14e3) };
  const b = hudBtn(c, 'su-kb', '🐈', 'Find the next cat', () => { const e = l.find(x => !x._ok); e ? pet(e) : K.log('🐈 all of them are asleep now') }), t = onTap(c, '.su-cat', pet);
  return () => { T.stop(); off(); t(); b.remove(); l.forEach(e => e.remove()) };
}
const ears = wear((p, n) => { const e = el('i', 'su-ce'); e.style.setProperty('--k', COATS[n % 5]); return e });

// ==================== Programmers' Day ====================
const FLOPPY = shape((add, box) => { box(-5, 0, 0, 11, 11, 2, '#2563eb'); box(-3, 0, 2, 7, 4, 1, '#e2e8f0'); box(-3, 7, 2, 7, 4, 1, '#94a3b8'); box(1, 8, 3, 2, 3, 1, '#1e3a8a'); box(-2, 1, 3, 5, 1, 1, '#0d9488') });
// the monitor fills with binary, and in the panel four switches have to add up to the number that is asked for
function bits(c) {
  let H2 = null; const cols = Array.from({ length: 22 }, () => [c.random(), .4 + c.random() * .8]);
  const off = withHero(H => { if (H.screen) return () => {}; H2 = H; const f = H.screen = (g, w, h, t) => { g.fillStyle = '#04120fe6'; g.fillRect(0, 0, w, h); g.font = `700 ${h / 14 | 0}px monospace`; const s = still(c) ? 0 : t; cols.forEach(([a, v], i) => { for (let r = 0; r < 14; r++) { const k = (r / 14 + a + s * v * .05) % 1, on = Math.sin(i * 13.7 + r * 7.1 + Math.floor(s * v) * 3.3) > 0; g.fillStyle = `rgba(45,212,191,${(.25 + .75 * k).toFixed(2)})`; g.fillText(on ? '1' : '0', (i + .3) * w / 22, (r + 1) * h / 14) } }) }; H.draw(); return () => { if (H.screen === f) { H.screen = null; H.draw() } } })(c);
  const p = shelf('su-bit', turn(c, ['Day 256', 'Debug by hand', 'Four keys', 'Teach the robot to count', '$ count --binary']), `<p role="status"></p><div><output aria-hidden="true"></output>${[8, 4, 2, 1].map(v => `<button type="button" role="switch" aria-checked="false" aria-label="${v}"><i aria-hidden="true"></i><b>${v}</b></button>`).join('')}</div>`); if (!p) return off;
  const msg = p.querySelector('p'), out = p.querySelector('output'), sw = [...p.querySelectorAll('button')], NEED = 3; let goal = 0, n = 0, lock = false; const pick = () => { let g; do g = 3 + Math.floor(c.random() * 12); while (g === goal); goal = g; msg.textContent = `Make ${goal} with four switches.` }, val = () => sw.reduce((a, b, i) => a + (b.getAttribute('aria-checked') === 'true' ? 8 >> i : 0), 0), show = () => { out.textContent = val().toString(2).padStart(4, '0') + ' = ' + val() };
  sw.forEach(b => b.onclick = () => { if (lock) return; b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); say(sfx.toggle); show(); if (val() !== goal) return; say(sfx.open); if (++n < NEED) { lock = true; msg.textContent = `${goal} is ${goal.toString(2).padStart(4, '0')}. ${n} of ${NEED}.`; setTimeout(() => { lock = false; sw.forEach(x => x.setAttribute('aria-checked', 'false')); show(); pick() }, 1300) } else { n = 0; lock = true; msg.textContent = 'Three numbers, four switches, no calculator.' + done(stampText(c.finish())); setTimeout(() => { lock = false; sw.forEach(x => x.setAttribute('aria-checked', 'false')); show(); goal = 0; pick() }, 6000) } });
  pick(); show(); return () => { off(); p.remove() };
}
const BUG = '<svg viewBox="0 0 26 18" width="26" height="18" aria-hidden="true"><g class="lg"><path d="M5 13h2v5H5zM12 13h2v5h-2zM18 13h2v5h-2z" fill="#111827"/></g><path d="M3 4h16v10H3z" fill="#dc2626"/><path d="M18 5h6v8h-6z" fill="#111827"/><path d="M11 4h1v10h-1z" fill="#111827"/><path d="M6 6h3v3H6zM14 9h3v3h-3z" fill="#111827"/><path d="M21 7h2v2h-2zM22 1h1v4h-1z" fill="#facc15"/></svg>';
// bugs walk about in the street, and somebody has to catch them before the release
function bugs(c) {
  const K = c.city, T = timers(K), NEED = 5, NAMES = ['off by one', 'null pointer', 'race condition', 'wrong time zone', 'missing semicolon']; let l = [], n = 0, told = 0;
  const go = () => {
    if (K.life() < 3 || K.paused()) return; l = l.filter(e => e.isConnected); if (l.length > 2) return; if (!told++) K.log('🐛 programmers’ day · somebody left the lid open, catch the bugs'); const W = K.wd.clientWidth, r = Math.random() < .5, e = K.act('su-bug szc-t', BUG, still(c) ? K.X(480 + l.length * 70) : r ? W + 20 : -30, 33); l.push(e); if (still(c)) return; (async () => { try { let s = !r; while (e.isConnected) { await K.move(e, s ? W - 40 : 20, 46 + Math.random() * 30); s = !s } } catch {} })();
  };
  const grab = e => { e = e && e.nodeType ? e : l.find(x => x.isConnected && !x._ok); if (!e || e._ok) return K.log('🐛 none in sight · that is when it gets suspicious'); e._ok = 1; const nm = NAMES[n % 5]; n++; K.snd('pop'); K.say(e, 'fixed', 900); T.later(() => e.remove(), 1000); l = l.filter(x => x !== e); if (n < NEED) return K.log(`🐛 ${nm}, fixed · ${n} of ${NEED}`); n = 0; const st = stampText(c.finish()); K.snd('cheer'); K.log(`🐛 ${nm}, fixed · zero known bugs, ship it${st ? ' · 📮 ' + st : ''}`, '#2dd4bf') };
  const b = hudBtn(c, 'su-gb', '🐛', 'Catch a bug', () => grab()), t = onTap(c, '.su-bug', grab); T.later(go, 1200); T.every(go, 2600); return () => { T.stop(); t(); b.remove(); K.wd.querySelectorAll('.su-bug').forEach(e => e.remove()) };
}
const shirts = wear((p, n) => { p.style.setProperty('--c', '#0f172a'); return el('i', 'su-bs', n % 2 ? '10<br>01' : '01<br>11') });

// ==================== the Mid-Autumn Festival ====================
const MOONCAKE = shape((add, box) => { for (let y = 0; y < 4; y++) for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (x * x + z * z <= 28) add(x, y, z, y === 3 && (Math.abs(x) + Math.abs(z)) % 4 === 0 ? '#92400e' : y === 1 ? '#b45309' : '#d97706'); box(-1, 4, -1, 3, 1, 3, '#92400e') });
const RABBIT = i => `<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v7" stroke="#2a3734" stroke-width="3"/><path d="M8 3h4v11H8zM16 3h4v11h-4z" fill="${i % 3 ? '#fef3c7' : '#fecaca'}"/><path d="M9.500 5h1.500v8H9.500zM17.500 5H19v8h-1.500z" fill="#fb7185"/><path d="M5 13h18v15H5z" fill="${i % 3 ? '#fef3c7' : '#fecaca'}"/><path d="M9 18h2v3H9zM17 18h2v3h-2z" fill="#1f2937"/><path d="M13 22h2v2h-2z" fill="#fb7185"/><path d="M11 28h6v2h-6zM13 30h2v5h-2z" fill="#f59e0b"/></svg>`;
const MOTIF = { osmanthus: '<path d="M50 24c8 12 8 16 0 26-8-10-8-14 0-26zM50 76c8-12 8-16 0-26-8 10-8 14 0 26zM24 50c12-8 16-8 26 0-10 8-14 8-26 0zM76 50c-12-8-16-8-26 0 10 8 14 8 26 0z"/><circle cx="50" cy="50" r="6"/>', rabbit: '<path d="M38 22h8v24h-8zM54 22h8v24h-8z"/><path d="M34 44h32v28H34z"/><path d="M42 54h4v6h-4zM54 54h4v6h-4z" fill="#f6c56b"/>', 'full moon': '<circle cx="50" cy="50" r="25" fill="none" stroke-width="6"/><circle cx="50" cy="50" r="12"/>', clouds: '<path d="M24 58h52v8H24zM30 50h14v8H30zM42 40h18v18H42zM58 48h12v10H58zM34 34h10v6H34z"/>' };
// a box of four mooncakes: pick a pattern, press the mould
function cakes(c) {
  const K = Object.keys(MOTIF), N = K.map((_, i) => K[(i + c.edition - 1) % K.length]), p = shelf('su-mc', turn(c, ['A box of four', 'Four for the rabbit', 'Four for the river', 'Four with osmanthus', 'Four with the tea']), `<p role="status">Pick a pattern, then press the mould.</p><div class="m" role="radiogroup" aria-label="Pattern">${N.map((k, i) => `<button type="button" role="radio" aria-checked="${!i}" aria-label="${k}"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" stroke="currentColor" stroke-width="0">${MOTIF[k].replace('fill="#f6c56b"', 'fill="var(--panel)"')}</g></svg></button>`).join('')}</div><div class="r"><button type="button" class="go">press</button><ul>${'<li></li>'.repeat(4)}</ul></div>`); if (!p) return;
  const msg = p.querySelector('p'), pat = [...p.querySelectorAll('[role=radio]')], li = [...p.querySelectorAll('li')]; let k = 0, n = 0;
  const choose = i => { k = i; pat.forEach((b, j) => { b.setAttribute('aria-checked', j === i); b.tabIndex = j === i ? 0 : -1 }) }; choose(0); pat.forEach((b, i) => { b.onclick = () => { choose(i); say(sfx.click) }; b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); choose((k + d + N.length) % N.length); pat[k].focus() } });
  p.querySelector('.go').onclick = () => { if (n > 3) { n = 0; li.forEach(l => l.innerHTML = '') } li[n++].innerHTML = `<svg viewBox="0 0 100 100" role="img" aria-label="mooncake, ${N[k]}"><path d="M50 4l12 7 14-1 6 12 12 7-1 14 5 12-8 11-2 14-13 5-9 11-14-3-14 3-9-11-13-5-2-14-8-11 5-12-1-14 12-7 6-12 14 1z" fill="#d97706"/><circle cx="50" cy="51" r="36" fill="#f6c56b"/><g fill="#92400e" stroke="#92400e" stroke-width="0">${MOTIF[N[k]]}</g></svg>`; say(sfx.paper); msg.textContent = n < 4 ? `${N[k][0].toUpperCase() + N[k].slice(1)}. ${4 - n} more to fill the box.` : 'A full box, best shared under the moon.' + done(stampText(c.finish())) };
  return () => p.remove();
}
// lanterns float down the river in front of the road, and a rabbit hops about on the Moon
function river(c) {
  const K = c.city, r = el('div', 'su-riv', Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 7.3 + 2).toFixed(1)}%;--i:${i};--k:${['#f43f5e', '#fbbf24', '#fb923c'][i % 3]}"></i>`).join('')); let told = 0;
  const off = keep(() => { if (!r.isConnected) K.wd.append(r); if (!told && K.life() >= 3) { told = 1; K.log('🏮 mid-autumn festival · lanterns float down the river, and everyone looks up', '#fbbf24') } const v = c.el.querySelector('.wl-scn[data-w=moon] .wl-v'); if (v && !v.querySelector('.su-rab')) { const e = el('div', 'su-rab', '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M17 0h4v11h-4zM23 1h4v10h-4z" fill="#f8fafc"/><path d="M15 9h14v11H15z" fill="#f8fafc"/><path d="M3 14h19v13H3z" fill="#e2e8f0"/><path d="M24 13h2v3h-2z" fill="#111827"/><path d="M0 17h4v5H0z" fill="#fff"/><path d="M5 26h9v4H5zM17 26h6v4h-6z" fill="#cbd5e1"/></svg>'); e.setAttribute('aria-hidden', 'true'); v.append(e) } }, 1200);
  return () => { off(); r.remove(); c.el.querySelectorAll('.su-rab').forEach(e => e.remove()) };
}
const lamps = wear((p, n) => { const e = el('i', 'su-lt'); e.style.setProperty('--k', ['#f43f5e', '#fbbf24', '#fb923c'][n % 3]); return e });

const BTN = 'border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--tx);font:700 15px var(--mono);cursor:pointer;touch-action:manipulation';
const CSS = `.su-track{position:relative;height:54px;margin:26px 0 0;border-radius:27px;background:#b45309;overflow:hidden}.su-track i{position:absolute;left:0;right:0;height:2px;background:#fde68a;opacity:.8}.su-track i:nth-child(1){top:13px}.su-track i:nth-child(2){top:26px}.su-track i:nth-child(3){top:39px}
.su-run button{position:relative;display:block;width:100%;height:150px;padding:0;border:0;border-radius:10px;overflow:hidden;background:linear-gradient(#7dd3fc 0 92px,#15803d 92px 104px,#b45309 104px);cursor:pointer;touch-action:manipulation}.su-run button::after{content:"";position:absolute;left:0;right:0;bottom:16px;height:2px;background:#fde68a}.su-run button:focus-visible,.su-moon button:focus-visible{outline:2px solid var(--ac);outline-offset:2px}.su-run b{position:absolute;left:42px;bottom:20px;width:33px;height:44px}.su-run svg{display:block;width:33px;height:44px}.su-run .go .a{animation:suRun .32s steps(1) infinite}@keyframes suRun{50%{transform:scaleX(-1);transform-origin:15px 0}}
.su-run u{position:absolute;left:0;bottom:20px;width:7px;height:30px;border:solid #f8fafc;border-width:5px 2px 0;transform-origin:50% 100%}.su-run u.down{opacity:.45}
.su-sc{position:absolute;width:110px;height:86px;z-index:3}.su-sc .su-r{animation:suGo 5s linear infinite}.su-sc .b{animation-duration:6s}@keyframes suGo{from{transform:none}to{transform:translateX(78px)}}.su-sc span{position:absolute;left:-20px;right:-20px;bottom:-4px;display:flex;justify-content:space-between}.su-sc span i{display:flex;gap:1px;transition:transform .25s}.su-sc s{width:6px;height:15px;border-radius:3px 3px 0 0;background:linear-gradient(#e8b98a 0 5px,var(--k) 5px)}.su-sc i.rdy{transform:translateY(-3px)}.su-sc i.up{transform:translateY(-9px)}.su-sc i.up s{box-shadow:0 -5px 0 -1px #e8b98a}
.su-sf{position:absolute;left:4px;top:9px;width:10px;height:4px;background:var(--k);border-radius:2px;box-shadow:5px 4px 0 -1px var(--k)}
.su-moon{margin:0 0 26px;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--tx);font:13px/1.5 var(--mono)}.su-moon h3{margin:0 0 4px;font:700 14px/1.4 var(--mono);letter-spacing:0}.su-moon p{margin:0 0 10px;color:var(--mu)}.su-moon .sky{position:relative;height:190px;overflow:hidden;border-radius:10px;background:radial-gradient(circle at 20% 30%,#fff 0 1px,#0000 2px),radial-gradient(circle at 48% 16%,#fff 0 1px,#0000 2px),radial-gradient(circle at 80% 38%,#fff 0 1px,#0000 2px),radial-gradient(circle at 66% 60%,#fff 0 1px,#0000 2px),linear-gradient(#05070f calc(100% - 10px),#9ca3af calc(100% - 10px))}.su-moon b{position:absolute;left:0;top:0;width:40px;height:38px}.su-moon b svg{display:block;width:40px;height:38px}.su-moon .fl{opacity:0}.su-moon .f .fl{opacity:1}.su-moon i{position:absolute;bottom:4px;width:22%;min-width:76px;height:7px;background:repeating-linear-gradient(90deg,#facc15 0 10px,#111827 10px 20px)}
.su-moon .keys{display:flex;justify-content:center;gap:10px;margin-top:10px}.su-moon button{width:64px;height:46px;${BTN};user-select:none;-webkit-user-select:none}
.su-fp{position:absolute;left:44%;bottom:58px;width:120px;height:40px;pointer-events:none}.su-fp i{position:absolute;bottom:0;width:7px;height:4px;border-radius:2px;background:#475569}.su-fp i:nth-child(1){left:6px}.su-fp i:nth-child(2){left:22px;bottom:5px}.su-fp i:nth-child(3){left:38px}.su-fp i:nth-child(4){left:54px;bottom:5px}.su-fp i:nth-child(5){left:70px}.su-fp span{position:absolute;left:0;bottom:16px;padding:1px 6px;border-radius:4px;background:#0b0d0d;color:#e7ecea;font:600 8px/1.5 var(--mono);white-space:nowrap}
.su-he{position:absolute;left:1px;top:-3px;width:15px;height:14px;border:2px solid #e2e8f0;border-radius:7px;background:#38bdf844}
.su-cab div{position:relative;display:grid;grid-template-columns:64px 1fr 52px;height:240px;border-radius:10px;background:#0b0f14;overflow:hidden}.su-cab svg{grid-column:2;grid-row:1;width:100%;height:100%}.su-cab ul,.su-cab ol{list-style:none;margin:0;padding:0;display:grid;grid-template-rows:repeat(5,1fr)}.su-cab ul{grid-column:1;grid-row:1}.su-cab ol{grid-column:3;grid-row:1}.su-cab ul li{display:flex;align-items:center;padding-left:10px;color:#e7ecea;border-right:6px solid var(--k);font-weight:600}.su-cab ol li{display:grid}.su-cab button{min-height:44px;border:0;background:linear-gradient(90deg,var(--k) 0 16px,#0000 16px),radial-gradient(circle,#475569 0 7px,#0000 8px) 6px 0/100% 100%;cursor:pointer}.su-cab button[aria-pressed=true]{background-color:#334155}.su-cab button:focus-visible{outline:2px solid #2dd4bf;outline-offset:-3px}
.su-ck{position:absolute;width:40px;height:34px;z-index:4}.su-cu{position:absolute;right:-6px;top:17px;width:7px;height:8px;border-radius:0 0 2px 2px;background:#f8fafc;box-shadow:inset 0 2px 0 #78350f}.su-la{position:absolute;left:6px;top:11px;width:6px;height:8px;border:1px solid #facc15;border-top:0;border-bottom:3px solid #f8fafc}
.su-nap{position:relative;height:0;line-height:0;pointer-events:none}.su-nap svg{position:absolute;left:min(250px,56%);bottom:-8px;width:54px}.su-nap .br{animation:suBr 3.6s ease-in-out infinite alternate;transform-origin:28px 24px}@keyframes suBr{to{transform:scaleY(1.09)}}
.su-las button{position:relative;display:block;width:100%;height:170px;padding:0;border:0;border-radius:10px;overflow:hidden;background:repeating-linear-gradient(90deg,#d6a56b 0 46px,#cf9c60 46px 48px);cursor:none;touch-action:pan-y}.su-las button:focus-visible,.su-bit button:focus-visible,.su-mc button:focus-visible{outline:2px solid var(--ac);outline-offset:2px}.su-las b{position:absolute;left:0;top:0;width:44px;height:34px}.su-las u{position:absolute;left:0;top:0;width:10px;height:10px;border-radius:50%;background:#ef4444;box-shadow:0 0 10px 3px #ef4444aa}.su-las .go .lg,.su-bug .lg{animation:suLeg .24s steps(2) infinite}@keyframes suLeg{to{transform:translateY(-3px)}}
.su-cat{position:absolute;width:22px;height:20px;line-height:0;z-index:4}.su-hi{left:4px;top:-14px;color:#fb7185}.su-ce{position:absolute;left:2px;top:-4px;width:14px;height:5px;background:linear-gradient(90deg,var(--k) 0 4px,#0000 4px 10px,var(--k) 10px)}
.su-bit div{display:flex;flex-wrap:wrap;align-items:center;gap:10px}.su-bit output{flex:1 1 130px;font:700 20px var(--mono);color:var(--tx)}.su-bit button{width:56px;height:64px;padding:6px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--tx);display:grid;justify-items:center;gap:4px;cursor:pointer;font:700 13px var(--mono);touch-action:manipulation}.su-bit button i{position:relative;width:20px;height:32px;border-radius:10px;background:var(--line)}.su-bit button i::after{content:"";position:absolute;left:3px;bottom:3px;width:14px;height:14px;border-radius:50%;background:var(--mu);transition:transform .15s}.su-bit [aria-checked=true] i{background:#0d9488}.su-bit [aria-checked=true] i::after{transform:translateY(-12px);background:#f8fafc}
.su-bug{width:26px;height:18px;z-index:7}.su-bs{position:absolute;left:5px;top:12px;color:#5eead4;font:700 5px/5px monospace;font-style:normal;letter-spacing:1px}
.su-mc .m{display:flex;gap:8px;margin-bottom:12px}.su-mc .m button{width:56px;height:56px;padding:6px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--tx);cursor:pointer}.su-mc .m [aria-checked=true]{border-color:var(--ac);box-shadow:inset 0 0 0 1px var(--ac)}.su-mc .m svg{width:100%;height:100%;display:block}.su-mc .r{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.su-mc .go{min-width:84px;height:48px;${BTN}}.su-mc ul{display:flex;gap:8px;list-style:none;margin:0;padding:6px;border:1px solid var(--line);border-radius:10px}.su-mc li{width:48px;height:48px;border-radius:8px;background:color-mix(in srgb,var(--line) 45%,transparent)}.su-mc li svg{width:48px;height:48px;display:block}
.su-riv{position:absolute;left:0;right:0;bottom:0;height:11px;z-index:9;background:repeating-linear-gradient(90deg,#0000 0 34px,#7dd3fc55 34px 52px,#0000 52px 90px),#0c4a6e;pointer-events:none}.su-riv i{position:absolute;bottom:4px;width:10px;height:11px;border-radius:3px 3px 5px 5px;background:linear-gradient(var(--k),#fde68a);box-shadow:0 0 9px var(--k);animation:suFlo 9s ease-in-out infinite alternate;animation-delay:calc(var(--i)*-1.3s)}@keyframes suFlo{to{transform:translate(42px,-1px)}}
.su-rab{position:absolute;left:36%;bottom:56px;width:28px;height:28px;pointer-events:none;animation:suRab 7s linear infinite}@keyframes suRab{0%{transform:none}12%{transform:translate(22px,-46px)}25%{transform:translate(44px,0)}37%{transform:translate(66px,-46px)}50%{transform:translate(88px,0)}50.1%{transform:translate(88px,0) scaleX(-1)}62%{transform:translate(66px,-46px) scaleX(-1)}75%{transform:translate(44px,0) scaleX(-1)}87%{transform:translate(22px,-46px) scaleX(-1)}99.9%{transform:scaleX(-1)}100%{transform:none}}.su-lt{position:absolute;left:15px;top:20px;width:7px;height:9px;border-radius:2px;background:var(--k);box-shadow:0 0 6px var(--k)}
.fx-low :is(.su-r,.su-run .a,.su-nap .br,.su-las .lg,.su-bug .lg,.su-riv i,.su-rab){animation-play-state:paused}@media (max-width:860px){.su-moon .sky{height:170px}.su-track{height:42px}}
@media (max-width:860px){.su-bit output{flex-basis:100%}}
@media (prefers-reduced-motion:reduce){.su-sc .su-r,.su-run .go .a,.su-nap .br,.su-las .go .lg,.su-bug .lg,.su-riv i,.su-rab{animation:none}.su-bit button i::after{transition:none}.su-sc span i{transition:none}}`;
if (!document.getElementById('su-css')) { const s = document.createElement('style'); s.id = 'su-css'; s.textContent = CSS; document.head.append(s) }

export default {
  games: { slots: { stickers: sticker(PODIUM), desk: onDesk(PODIUM), people: tinted(fans), toyPage: hurdles, toyCity: dayCity(crowd) } },
  moonlanding: { slots: { stickers: sticker(MODULE), desk: onDesk(MODULE), people: tinted(helmets), toyPage: lander, toyCity: dayCity(apollo) } },
  sysadmin: { slots: { stickers: sticker(TOOLBOX), desk: onDesk(TOOLBOX), people: tinted(lanyard), toyPage: cables, toyCity: dayCity(coffee) } },
  cat: { slots: { stickers: sticker(CAT), desk: onDesk(CAT), people: tinted(ears), toyPage: laser, toyCity: dayCity(cats) } },
  programmer: { slots: { stickers: sticker(FLOPPY), desk: onDesk(FLOPPY), people: tinted(shirts), toyPage: bits, toyCity: dayCity(bugs) } },
  moonfest: { slots: { cable: hang(RABBIT, 'su'), stickers: sticker(MOONCAKE), desk: onDesk(MOONCAKE), people: tinted(lamps), toyPage: cakes, toyCity: dayCity(river) } },
};
