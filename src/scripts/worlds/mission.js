// A mission on a world: the clock (days on the Moon, sols on Mars), the suit battery, the job board, the HUD, saving,
// the back button, and the end with the reward. What the jobs are, and the things on the ground, come from the world's
// own file (moon.js, mars.js), which hands in a "def":
//
//   key, tag, title, DAY (s), DAYS, unit ('day'|'sol'), SUIT (s), g, jump, rover {x, body, dust}, door (x), notes
//   setup(M)        add the things on the ground (M.P.add), keep them on M
//   fresh(M)        the jobs' part of a new run, merged into {t, bat, x, rescues}
//   jobs(M)         [{ok, hud, text}] for the HUD and the board
//   paint(M)        show and mark things from M.R
//   tick(M, dt, x)  every frame during a run (carry samples home, fill a tank...)
//   reward(M, why)  coins for what got done
//   leave(M)        null if the crew can fly home now, or a line saying why not yet
//   late(M)         at the end of the last day: a line, and whether the crew still flies (Mars waits if the tank is low)
//   events          [{k, p, dur, ok(M), start(M, again), tick(M, dt), end(M), hud(M)}]: from the second day on, each new
//                   day may bring one event (chance p); only one runs at a time, it is saved, and dur 0 means it ends
//                   itself; hud(M) adds a bit to the HUD while it runs
//
// The crew is the one the city flew up (crew.js): you play the commander, M.cs(i, text) puts crew member i's name in
// front of a line, M.crew() lists the names.
//
// The crew is always safe: an empty suit battery walks the astronaut back to the door (half a day is lost and the
// reward shrinks), and when time runs out the crew comes home with the reward for the jobs done so far.
import play from './play.js';
import { ASTRO } from './art.js';
import { crewOf, crewLine } from '../crew.js';
import * as eng from '../events/engine.js';

const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') } catch { return {} } };

export default function mission(sc, { def: D, ft, worlds, reduce, home }) {
  const S = Object.assign({ built: {}, runs: 0, best: 0 }, read(D.key));
  const P = play(sc, { g: D.g, jump: D.jump, reduce, rover: D.rover });
  const hud = sc.el.querySelector('.wl-tag');
  const M = { S, P, sc, R: S.run || null, worlds, reduce, save, paint, say: P.say, done: () => M.jobs().every(j => j.ok), jobs: () => M.R ? D.jobs(M) : [],
    ft, ach: id => ft.dispatchEvent(new CustomEvent('city', { detail: { type: 'ach', id } })), note,
    drain: 1, chg: 1, crew: () => (M.R && M.R.crew) || crewOf(sc.w), cs: (i, t) => `🧑‍🚀 ${M.crew()[i] || 'crew'}: ${t}`, evk: () => M.R && M.R.ev ? M.R.ev.k : '', end: evEnd, bonus: n => { if (M.R) M.R.bonus = (M.R.bonus || 0) + n } };
  const EV = D.events || [], evOf = k => EV.find(e => e.k === k);
  let warned = false, hudT = 0, saveT = 0, ending = false, leaveT = 0, homeAsk = 0;
  D.setup(M);
  // the rest of the crew stands around the base; walk up to one to hear what they think you should do next
  const mates = (D.mates || []).map((x, i) => P.add({ x, w: 18, h: 30, cls: 'wl-mate' + (i % 2 ? '' : ' wl-lft'), html: ASTRO + '<span class="wl-nm"></span>',
    label: 'talk', act: () => M.say(M.cs(i + 1, (D.talk && D.talk(M, i + 1)) || (P.chat && P.chat(i)) || hint()), 3400) }));
  function hint() { const j = M.R && M.jobs().find(j => !j.ok); return !M.R ? 'press 📋 for the mission board when you are ready' : j ? `next up: ${j.text}` : 'all jobs done, let’s fly home' }
  function paintMates() { const c = M.crew(); mates.forEach((t, i) => { t.el.querySelector('.wl-nm').textContent = c[i + 1] || ''; t.label = `talk to ${c[i + 1]}` }) }

  const day = () => Math.min(D.DAYS, Math.floor(M.R.t / D.DAY) + 1), U = D.unit;
  function save() { if (M.R) M.R.x = Math.round(P.x()); S.run = M.R; try { localStorage.setItem(D.key, JSON.stringify(S)) } catch {} }
  function paint() { D.paint(M); paintMates(); paintHud() }
  function paintHud() {
    if (!M.R) { hud.innerHTML = `${D.tag}<small>free walk · <button type="button" class="wl-mb">📋 mission</button></small>`; return }
    const e = M.R.ev && evOf(M.R.ev.k);
    hud.innerHTML = `${D.tag} · ${U} ${day()} of ${D.DAYS}<small class="wl-jobs"><b class="${M.R.bat <= 25 ? 'wl-low' : ''}">🔋 ${Math.ceil(M.R.bat)}%</b>`
      + (e && e.hud ? e.hud(M) : '') + M.jobs().map(j => `<b class="${j.ok ? 'wl-ok' : ''}">${j.hud}</b>`).join('') + ` <button type="button" class="wl-mb" aria-label="mission jobs">📋</button></small>`;
  }

  // project files: each sample brought in carries a short note on one of the portfolio projects (window.PROJECTS)
  function note() {
    const P = window.PROJECTS || [], N = read('city-notes'), f = N.found || []; if (!P.length) return '';
    const i = P.findIndex((p, k) => !f.includes(k) && p.desc); if (i < 0) return '';
    f.push(i); N.found = f; try { localStorage.setItem('city-notes', JSON.stringify(N)) } catch {}
    if (f.length >= 10) M.ach('files');
    const d = P[i].desc.length > 64 ? P[i].desc.slice(0, 62).replace(/\s+\S*$/, '') + '…' : P[i].desc;
    return `<br>📁 project file ${f.length} of ${P.filter(p => p.desc).length}: <b>${P[i].name}</b>, ${d}`;
  }

  // the board: the mission and its jobs; it pauses the walk while it is open
  const brd = document.createElement('div'); brd.className = 'wl-brd'; brd.hidden = true; sc.el.appendChild(brd);
  function board() {
    const js = M.R ? M.jobs() : D.jobs(Object.assign({}, M, { R: Object.assign({ t: 0, bat: 100, rescues: 0 }, D.fresh(M)) }));
    brd.innerHTML = `<b>${D.title} · ${D.DAYS} ${U}s</b><ul>${js.map(j => `<li class="${M.R && j.ok ? 'wl-ok' : ''}">${M.R && j.ok ? '✅' : '◻️'} ${j.text}</li>`).join('')}</ul>`
      + `<p>A ${U} lasts ${D.DAY >= 90 ? 'a minute and a half' : 'a minute'}. ${D.notes} Your suit battery lasts about ${D.SUIT} s outside and charges at the door. The rover has its own battery.</p>`
      + `<p>🧑‍🚀 ${M.R ? 'crew' : 'the crew that flew up'}: you are commander ${M.crew()[0]}, with ${crewLine(sc.w, M.crew(), true).split(', ').slice(1).join(', ').replace(/^and /, '')}.</p>`
      + files()
      + `<div>${M.R ? `<button type="button" data-b="go">▶ carry on (${U} ${day()})</button><button type="button" data-b="quit">end the mission</button>` : `<button type="button" data-b="start">▶ start the mission</button><button type="button" data-b="free">just walk around</button>`}</div>`;
    brd.hidden = false; P.pause(true);
  }
  function files() {
    const P = window.PROJECTS || [], f = read('city-notes').found || []; if (!P.length || !f.length) return '';
    return `<p>📁 project files found in the rocks (${f.length}): ${f.filter(i => P[i]).map(i => `<button type="button" class="wl-pf" data-p="${i}">${P[i].name}</button>`).join(' ')}</p>`;
  }
  brd.onclick = e => {
    const pf = e.target.closest('[data-p]'); if (pf && window.__open) { window.__open(+pf.dataset.p); return }
    const el = e.target.closest('[data-b]'), k = el && el.dataset.b; if (!k) return;
    if (k === 'start') { M.R = Object.assign({ t: 0, bat: 100, x: D.door, rescues: 0, crew: crewOf(sc.w) }, D.fresh(M)); S.runs++; P.place(D.door); warned = false; save(); P.say(`${D.tag.split(' ')[0]} ${U} 1 of ${D.DAYS} · the jobs are marked ◆`, 2600) }
    if (k === 'quit') { if (brd.dataset.q) { delete brd.dataset.q; brd.hidden = true; P.pause(false); finish('quit'); return } brd.dataset.q = 1; el.textContent = 'press again to end it'; return }
    brd.hidden = true; delete brd.dataset.q; paint(); P.pause(false);
  };
  hud.addEventListener('click', e => { if (e.target.closest('.wl-mb')) board() });

  // flying home: with jobs left, the first press asks and the second goes; some worlds also need a full tank
  M.fly = () => {
    if (!M.R || ending) return;
    const no = D.leave(M); if (no) { P.say(no, 3000); return }
    const n = M.jobs().filter(j => !j.ok).length;
    if (n && Date.now() - homeAsk > 4000) { homeAsk = Date.now(); P.say(`${n} job${n > 1 ? 's' : ''} left · press again to fly home now`, 3600); return }
    finish('home');
  };
  function finish(why, line) {
    if (!M.R || ending) return; ending = true; P.lock(true);
    const js = M.jobs(), all = js.every(j => j.ok), done = js.filter(j => j.ok).length, days = day(), crew = M.crew();
    if (M.R.ev) evEnd(true);
    const sci = why === 'quit' ? 0 : (D.sci ? D.sci(M) : 0);
    const c = why === 'quit' ? 0 : Math.round((D.reward(M, why, all) + (M.R.bonus || 0)) * Math.max(.5, 1 - .1 * M.R.rescues));
    S.best = Math.max(S.best, done); M.R = null; S.run = null; try { localStorage.setItem(D.key, JSON.stringify(S)) } catch {}
    P.say(line || (why === 'quit' ? 'mission ended · the crew flies home' : all ? '🚀 all jobs done · lifting off' : '🚀 lifting off early'), 2600);
    if (why !== 'quit') ft.dispatchEvent(new CustomEvent('city', { detail: { type: 'mission', w: sc.w, coins: c, done, total: js.length, full: all && why === 'home', days, unit: U, sci, crew } }));
    setTimeout(() => { ending = false; home() }, reduce ? 900 : 2200);
  }

  // every frame: the clock, the suit battery, and the world's own jobs
  P.on(dt => {
    const R = M.R; if (!R || ending) return;
    R.t += dt;
    if (R.t >= D.DAYS * D.DAY) { const l = D.late(M); if (l.fly) finish('time', l.line); else { R.t = D.DAYS * D.DAY - D.DAY / 2; P.say(l.line, 3600) } return }
    const x = P.x(), atDoor = Math.abs(x - D.door) < 40 && !P.ride();
    if (atDoor) { R.bat = Math.min(100, R.bat + 30 * M.chg * dt); if (R.bat > 40) warned = false }
    else if (!P.ride() && !P.st.auto) R.bat = Math.max(0, R.bat - 100 / D.SUIT * M.drain * dt);
    if (R.bat <= 25 && !warned) { warned = true; P.say('🔋 suit battery at 25% · head back to the door', 3200) }
    if (R.bat <= 0 && !P.st.auto) {
      R.rescues++; P.say(M.cs(1, 'your suit battery is empty, walk back slowly on reserve, I have the door open'), 3400);
      P.walkTo(D.door, 80).then(() => { if (!M.R) return; M.R.t = Math.min(D.DAYS * D.DAY - 1, M.R.t + D.DAY / 2); M.R.bat = 100; warned = false; P.say(`safe inside · half a ${U} lost`, 2400); save() });
    }
    D.tick(M, dt, x);
    events(dt);
    if ((hudT += dt) > .25) { hudT = 0; paintHud() }
    if ((saveT += dt) > 2) { saveT = 0; save() }
  });

  // events: a solar storm, a dust devil, a broken rover... at most one at a time
  function events(dt) {
    const R = M.R; if (!R || !EV.length) return;
    if (R.ev) { const e = evOf(R.ev.k); if (!e) { R.ev = null; return } e.tick && e.tick(M, dt); if (e.dur && (R.ev.left -= dt) <= 0) evEnd(); return }
    const d = Math.floor(R.t / D.DAY); if (d < 1 || R.ed === d) return; R.ed = d;
    const can = EV.filter(e => !e.ok || e.ok(M)).sort(() => Math.random() - .5);
    for (const e of can) if (Math.random() < e.p * Math.min(1.5, eng.factor(sc.w, e.k, e))) { eng.drawn(sc.w, e.k, { ...e, n: EV.length }); evStart(e); break }
  }
  function evStart(e, again) {
    if (!again) { M.R.ev = { k: e.k, left: e.dur || 0 }; ft.dispatchEvent(new CustomEvent('city', { detail: { type: 'wev', w: sc.w, k: e.k } })) }
    sc.el.classList.add('wl-ev-' + e.k); e.start(M, again); paint(); if (!again) save();
  }
  function evEnd(quiet) {
    const R = M.R; if (!R || !R.ev) return; const e = evOf(R.ev.k); R.ev = null;
    if (e) { sc.el.classList.remove('wl-ev-' + e.k); e.end && e.end(M, quiet); if (!quiet && e.storm) M.ach('storm') }
    M.drain = 1; M.chg = 1; P.st.mul = 1; if (!quiet) { paint(); save() }
  }

  // leaving during a mission: the back button asks once; progress is kept either way
  const back = sc.el.querySelector('.wl-back');
  back.addEventListener('click', e => {
    if (!M.R || ending) return;
    if (Date.now() - leaveT < 4000) { save(); return }
    e.stopImmediatePropagation(); leaveT = Date.now(); back.textContent = '↩ again to leave · saved';
    setTimeout(() => { back.textContent = '🏙️ back to the city' }, 4000);
  }, true);

  if (M.R) { P.place(M.R.x || D.door); if (M.R.ev && evOf(M.R.ev.k)) evStart(evOf(M.R.ev.k), true); else M.R.ev = null; paint(); P.say(`welcome back · ${U} ${day()} of ${D.DAYS}`, 2400) }
  else { paint(); board() }
  return { P, destroy() { save(); P.destroy() } };
}
