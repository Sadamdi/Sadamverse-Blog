// The Moon mission at luna-1: seven days on the surface (a day is a minute), four jobs, a suit battery, and a ride
// home on the lander. Progress is saved in localStorage 'city-moon' and picks up where it stopped. The ice mine and
// the sample depot, once built, stay at the base for later missions.
//
// The crew is always safe: an empty suit battery walks the astronaut back to the dome (half a day is lost, and the
// reward shrinks a little), and when day 7 ends the crew flies home with the reward for the jobs done so far.
import play from './play.js';
import { ROCK, MINE, ICE, DEPOT, LOOK } from './art.js';

const KEY = 'city-moon', DAY = 60, DAYS = 7, SUIT = 90;
const SPOTS = [170, 420, 640, 1560, 1760, 2050, 2190, 2340]; // where samples can lie; each mission picks five
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } };
const write = s => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} };

export default function moon(sc, { ft, worlds, reduce, home }) {
  const S = Object.assign({ built: {}, runs: 0, best: 0 }, read());
  const b = sc.b, nPan = Math.min(Math.max(1, worlds.moon || 1), 4);
  const LANDER = b - 80, DOOR = b + 25, CRATER = 1880, RIM = 2300;
  const P = play(sc, { g: 160, jump: 165, reduce, rover: { x: b + 290 } });
  const hud = sc.el.querySelector('.wl-tag');
  let R = S.run || null, warned = false, lowT = 0, saveT = 0, ending = false, leaveT = 0, homeAsk = 0;

  // ---------- the things at the base and around it
  const panels = [...sc.l1.querySelectorAll('.wl-pnl')];
  const depot = P.add({ x: b - 190, w: 54, html: DEPOT, h: 34, hidden: !S.built.depot });
  const mine = P.add({ x: CRATER, w: 70, html: MINE, h: 70, hidden: !S.built.mine, hold: 2, label: 'fill a tank of ice', act: () => gotIce() });
  const ice = P.add({ x: CRATER, w: 90, html: ICE, h: 18, cls: 'wl-ice', hidden: !!S.built.mine, hold: 3, r: 46, label: 'build the ice mine', act: () => {
    S.built.mine = 1; ice.show(false); mine.show(true); P.say('⛏️ ice mine built · it stays at luna-1', 2600); gotIce() } });
  const look = P.add({ x: RIM, w: 20, html: LOOK, h: 40, label: 'photograph the Earth', act: () => photo() });
  const lander = P.add({ x: LANDER, w: 60, html: '', h: 64, r: 40, label: 'fly home', act: () => flyHome() });
  const rocks = SPOTS.map((x, i) => P.add({ x, w: 16, html: ROCK(i % 2 ? '#a8a29e' : '#9ca3af'), h: 10, cls: 'wl-rk', hidden: true, label: 'pick up the rock', act: t => pick(t, i) }));
  const pans = panels.map((el, i) => { const x = parseFloat(el.style.left) + 17; return P.add({ x, w: 34, html: '', h: 40, hold: 1.5, label: 'wipe the dust off', hidden: true, act: () => wipe(i) }) });

  // ---------- the mission itself
  function fresh() {
    const pick5 = SPOTS.map((x, i) => i).sort((a, c) => ((a * 7 + S.runs * 3) % 8) - ((c * 7 + S.runs * 3) % 8)).slice(0, 5);
    return { t: 0, bat: 100, x: DOOR, rocks: pick5, got: [], carry: 0, stored: 0, pan: Array(nPan).fill(0), ice: 0, photo: 0, rescues: 0 };
  }
  const jobs = () => R ? [R.stored >= 5, R.pan.every(Boolean), !!R.ice, !!R.photo] : [];
  const left = () => jobs().filter(j => !j).length;
  function paintWorld() {
    rocks.forEach((t, i) => { const on = !!R && R.rocks.includes(i) && !R.got.includes(i); t.show(on); t.mk(on) });
    pans.forEach((t, i) => { const dusty = !!R && !R.pan[i]; t.show(dusty); t.mk(dusty); panels[i] && panels[i].classList.toggle('wl-dust', dusty) });
    const iceJob = !!R && !R.ice; ice.mk(iceJob); mine.mk(iceJob); mine.el.classList.toggle('wl-run', !!R && !!R.ice);
    look.mk(!!R && !R.photo); look.show(true);
    lander.show(!!R); lander.mk(!!R && !left());
    depot.show(!!S.built.depot);
    paintHud();
  }
  function paintHud() {
    if (!R) { hud.innerHTML = `🌕 Moon · luna-1<small>free walk · <button type="button" class="wl-mb">📋 mission</button></small>`; return }
    const d = Math.min(DAYS, Math.floor(R.t / DAY) + 1), j = jobs(), low = R.bat <= 25;
    hud.innerHTML = `🌕 luna-1 · day ${d} of ${DAYS}<small class="wl-jobs"><b class="${low ? 'wl-low' : ''}">🔋 ${Math.ceil(R.bat)}%</b>`
      + `<b class="${j[0] ? 'wl-ok' : ''}">🪨 ${R.stored}/5${R.carry ? ` (+${R.carry})` : ''}</b><b class="${j[1] ? 'wl-ok' : ''}">☀️ ${R.pan.filter(Boolean).length}/${nPan}</b>`
      + `<b class="${j[2] ? 'wl-ok' : ''}">🧊 ${R.ice}/1</b><b class="${j[3] ? 'wl-ok' : ''}">📷 ${R.photo}/1</b> <button type="button" class="wl-mb" aria-label="mission jobs">📋</button></small>`;
  }
  const save = () => { if (R) R.x = Math.round(P.x()); S.run = R; write(S) };

  function pick(t, i) {
    R.got.push(i); R.carry++; paintWorld(); P.say(`🪨 sample ${R.got.length} of 5 · take it to the lander${S.built.depot ? ' or the depot' : ''}`, 2200); save();
  }
  function store() {
    if (!R || !R.carry) return; R.stored += R.carry; R.carry = 0;
    if (R.stored >= 5 && !S.built.depot) { S.built.depot = 1; P.say('📦 5 samples in · the crew builds a sample depot', 2800) }
    else P.say(`📦 samples stored: ${R.stored} of 5`, 1800);
    paintWorld(); save();
  }
  function wipe(i) { R.pan[i] = 1; paintWorld(); P.say(R.pan.every(Boolean) ? '☀️ panels clean · full power at the dome' : '☀️ panel clean', 1800); save() }
  function gotIce() { if (!R) return; R.ice = 1; paintWorld(); P.say('🧊 a tank of ice for water and oxygen', 2200); save() }
  function photo() {
    if (!R) { P.say('📷 nice view of the Earth', 1600); return }
    if (R.photo) { P.say('📷 already got that one', 1400); return }
    R.photo = 1; sc.el.classList.add('wl-snap'); setTimeout(() => sc.el.classList.remove('wl-snap'), 450);
    P.say('📷 the Earth from the east rim · photo sent to the city', 2400); paintWorld(); save();
  }

  // the board: what the mission is, and the jobs; it pauses the walk while it is open
  const brd = document.createElement('div'); brd.className = 'wl-brd'; brd.hidden = true; sc.el.appendChild(brd);
  function board() {
    const j = jobs(), row = (ok, t) => `<li class="${ok ? 'wl-ok' : ''}">${ok ? '✅' : '◻️'} ${t}</li>`;
    brd.innerHTML = `<b>🌕 Mission luna-1 · ${DAYS} days</b>`
      + `<ul>${row(j[0], 'bring 5 rock samples to the lander')}${row(j[1], `wipe the dust off ${nPan > 1 ? `the ${nPan} solar panels` : 'the solar panel'} (hold)`)}`
      + `${row(j[2], S.built.mine ? 'fill a tank at the ice mine (hold)' : 'build an ice mine in the east crater (hold)')}${row(j[3], 'photograph the Earth from the east rim')}</ul>`
      + `<p>A day lasts a minute. Your suit battery lasts about ${SUIT} s outside and charges at the dome door. The rover has its own battery. When the jobs are done, board the lander to fly home.</p>`
      + `<div>${R ? `<button type="button" data-b="go">▶ carry on (day ${Math.floor(R.t / DAY) + 1})</button><button type="button" data-b="quit">end the mission</button>` : `<button type="button" data-b="start">▶ start the mission</button><button type="button" data-b="free">just walk around</button>`}</div>`;
    brd.hidden = false; P.pause(true);
  }
  brd.onclick = e => {
    const k = e.target.closest('[data-b]') && e.target.closest('[data-b]').dataset.b; if (!k) return;
    if (k === 'start') { R = fresh(); S.runs++; P.place(DOOR); warned = false; save(); P.say(`🌕 day 1 of ${DAYS} · the jobs are marked ◆`, 2600) }
    if (k === 'quit') { if (brd.dataset.q) { finish('quit'); delete brd.dataset.q; return } brd.dataset.q = 1; e.target.textContent = 'press again to end it'; return }
    brd.hidden = true; delete brd.dataset.q; paintWorld(); P.pause(false);
  };
  hud.addEventListener('click', e => { if (e.target.closest('.wl-mb')) board() });

  // the lander: with jobs left, pressing once asks, pressing again flies home anyway
  function flyHome() {
    if (!R || ending) return;
    const n = left();
    if (n && Date.now() - homeAsk > 4000) { homeAsk = Date.now(); P.say(`${n} job${n > 1 ? 's' : ''} left · press again to fly home now`, 3600); return }
    finish('home');
  }
  // the end of a mission: the reward for what got done, then the ride home
  function finish(why) {
    if (!R || ending) return; ending = true; P.lock(true);
    const j = jobs(), all = j.every(Boolean);
    let c = R.stored * 8 + Math.round(20 * R.pan.filter(Boolean).length / nPan) + R.ice * 40 + R.photo * 20 + (all && why === 'home' ? 40 : 0);
    c = why === 'quit' ? 0 : Math.round(c * Math.max(.5, 1 - .1 * R.rescues));
    const done = j.filter(Boolean).length;
    S.best = Math.max(S.best, done); S.run = null; write(S);
    const msg = why === 'time' ? `day ${DAYS} is over · the crew flies home` : why === 'quit' ? 'mission ended · the crew flies home' : all ? '🚀 all jobs done · lifting off' : '🚀 lifting off early';
    P.say(msg, 2600);
    if (why !== 'quit') ft.dispatchEvent(new CustomEvent('city', { detail: { type: 'mission', w: 'moon', coins: c, done, total: 4, full: all, days: Math.min(DAYS, Math.floor(R.t / DAY) + 1) } }));
    R = null;
    setTimeout(() => { ending = false; home() }, reduce ? 900 : 2200);
  }

  // ---------- every frame: the clock, the suit battery, storing samples near the lander or depot
  P.on(dt => {
    if (!R || ending) return;
    R.t += dt;
    if (R.t >= DAYS * DAY) { finish('time'); return }
    const x = P.x(), atDoor = Math.abs(x - DOOR) < 40 && !P.ride();
    if (atDoor) { R.bat = Math.min(100, R.bat + 30 * dt); if (R.bat > 40) warned = false }
    else if (!P.ride() && !P.st.auto) R.bat = Math.max(0, R.bat - 100 / SUIT * dt);
    if (R.bat <= 25 && !warned) { warned = true; P.say('🔋 suit battery at 25% · head back to the dome door', 3200) }
    if (R.carry && (Math.abs(x - LANDER) < 44 || (S.built.depot && Math.abs(x - depot.x) < 40))) store();
    if (R.bat <= 0 && !P.st.auto) {
      R.rescues++; P.say('🔋 suit battery empty · walking back to the dome on reserve', 3400);
      P.walkTo(DOOR, 80).then(() => { if (!R) return; R.t = Math.min(DAYS * DAY - 1, R.t + DAY / 2); R.bat = 100; warned = false; P.say('safe inside · half a day lost', 2400); save() });
    }
    if ((lowT += dt) > .25) { lowT = 0; paintHud() }
    if ((saveT += dt) > 2) { saveT = 0; save() }
  });

  // ---------- leaving: during a mission the back button asks once; progress is kept either way
  const back = sc.el.querySelector('.wl-back');
  back.addEventListener('click', e => {
    if (!R || ending) return;
    if (Date.now() - leaveT < 4000) { save(); return } // second press: let the world go back to the city
    e.stopImmediatePropagation(); leaveT = Date.now(); back.textContent = '↩ again to leave · saved';
    setTimeout(() => { back.textContent = '🏙️ back to the city' }, 4000);
  }, true);

  if (R) { P.place(R.x || DOOR); paintWorld(); P.say(`🌕 welcome back · day ${Math.floor(R.t / DAY) + 1} of ${DAYS}`, 2400) }
  else { paintWorld(); board() }
  return { destroy() { save(); P.destroy() } };
}
