// Walking around a world: the astronaut, the rover, the camera, the keys and the touch buttons, and the things you
// can walk up to and use. It knows nothing about missions; a mission (moon.js, later mars.js) adds the things and
// decides what using them does.
//
//   const P = play(sc, { g, reduce })   sc is the world scene (scene.js), g the gravity in world units per s²
//   P.add({ x, html, cls, w, r, hold, label, act, hidden, mark })   a thing on the ground; act(P, thing) when used
//   P.on(dt => ...)                     called every frame while the world runs (not while paused or offscreen); returns off()
//   P.drop(thing)                       takes a thing away again; P.chat(i) is a yearly theme's line for crew member i
//   P.say(text, ms) / P.lock(on) / P.walkTo(x).then(...) / P.pause(on) / P.destroy()
//
// Keys only work while the world is open, the footer is on screen and focus is not in a form field:
// A/D or ←/→ to walk, W, ↑ or space to jump, E or Enter to use. On touch screens, buttons at the bottom corners.
import { lim as perfLim } from '../events/perf.js';
import { ROVER } from './art.js';
import { W } from './scene.js';

const WALK = 90, RIDE = 220, REACH = 26;

export default function play(sc, { g = 160, jump = 188, reduce = false, rover = null }) {
  const host = sc.el, l1 = sc.l1, me = sc.me;
  const st = { mul: 1, x: sc.b - 40, y: 0, vx: 0, vy: 0, dir: 1, ride: null, auto: null, locked: false };
  const keys = { l: 0, r: 0, j: 0 }, things = [], ticks = [];
  let held = null, holdT = 0, cam = st.x, run = true, vis = true, user = false, raf = 0, last = 0, foot = 0, fps = [];

  // ---------- things on the ground
  const tip = document.createElement('div'); tip.className = 'wl-tip'; tip.hidden = true; l1.appendChild(tip);
  function add(o) {
    const t = Object.assign({ w: 20, r: REACH, hold: 0, label: 'use', hidden: false, mark: false }, o);
    t.el = document.createElement('div'); t.el.className = 'wl-o wl-th ' + (t.cls || ''); t.el.style.left = (t.x - t.w / 2) + 'px';
    t.el.innerHTML = t.html + '<i class="wl-mk"></i>'; l1.insertBefore(t.el, me);
    t.show = (on = true) => { t.hidden = !on; t.el.hidden = !on }; t.mk = (on = true) => { t.mark = on; t.el.classList.toggle('wl-on', on) };
    t.move = x => { t.x = x; t.el.style.left = (x - t.w / 2) + 'px' };
    t.show(!t.hidden); t.mk(t.mark); things.push(t); return t;
  }
  // the rover, if this world has one: walk up to it and press use to get in or out
  const rv = rover && add({ x: rover.x, w: 64, r: 34, html: ROVER(rover.body, rover.dust), cls: 'wl-rov', label: 'drive the rover',
    act: () => { if (st.ride) { st.ride = null; me.hidden = false; rv.label = 'drive the rover'; say('out of the rover', 1200) } else { st.ride = rv; me.hidden = true; rv.label = 'get out'; st.y = 0; st.vy = 0 } } });
  const near = () => {
    let best = null, bd = 1e9;
    for (const t of things) { if (t.hidden || !t.act || (st.ride && t !== rv && !t.fromRover)) continue; const d = Math.abs(t.x - (st.ride ? st.ride.x : st.x + 9)); if (d < t.r && d < bd) { best = t; bd = d } }
    return best;
  };

  // ---------- a caption over the world
  const cap = document.createElement('div'); cap.className = 'wl-say'; host.appendChild(cap); let capT = 0;
  function say(text, ms = 2200) { cap.innerHTML = text; cap.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => cap.classList.remove('on'), ms) }

  // ---------- footprints, the oldest go first
  function print() {
    const f = document.createElement('i'); f.className = st.ride ? 'wl-fp wl-trk' : 'wl-fp'; f.style.left = (st.ride ? st.ride.x - 26 : st.x + 6) + 'px';
    l1.insertBefore(f, l1.firstChild.nextSibling); fps.push(f); while (fps.length > Math.round(60 * perfLim().fx)) fps.shift().remove();
  }

  // ---------- keys and touch buttons
  const fld = e => { const t = e.target; return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) };
  const map = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', KeyW: 'j', Space: 'j' };
  function down(e) {
    if (!vis || fld(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = map[e.code];
    if (k) { e.preventDefault(); keys[k] = 1; user = true; if (k === 'j') jumpNow(); return }
    if (e.code === 'KeyE' || e.code === 'Enter') { if (e.target.closest && e.target.closest('button,a')) return; e.preventDefault(); if (!e.repeat) useDown() }
  }
  function up(e) { const k = map[e.code]; if (k) keys[k] = 0; if (e.code === 'KeyE' || e.code === 'Enter') useUp() }
  addEventListener('keydown', down); addEventListener('keyup', up);
  const pad = document.createElement('div'); pad.className = 'wl-pad';
  pad.innerHTML = `<span><button type="button" data-k="l" aria-label="walk left">◀</button><button type="button" data-k="r" aria-label="walk right">▶</button></span>
<span><button type="button" data-k="u" aria-label="use">✋</button><button type="button" data-k="j" aria-label="jump">⤒</button></span>`;
  host.appendChild(pad);
  const keyhelp = document.createElement('div'); keyhelp.className = 'wl-keys'; keyhelp.textContent = '← → walk · ↑ jump · E use'; host.appendChild(keyhelp);
  pad.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); user = true; b.setPointerCapture && b.setPointerCapture(e.pointerId); b.classList.add('on');
    const k = b.dataset.k; if (k === 'u') useDown(); else { keys[k] = 1; if (k === 'j') jumpNow() }
    const end = () => { b.classList.remove('on'); if (k === 'u') useUp(); else keys[k] = 0; b.removeEventListener('pointerup', end); b.removeEventListener('pointercancel', end) };
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
  });
  pad.addEventListener('contextmenu', e => e.preventDefault());

  function jumpNow() { if (st.locked || st.auto) return; if (st.ride) { if (st.y === 0) st.vy = 60; return } if (st.y === 0) { st.vy = jump; st.y = .01 } }
  function useDown() {
    if (st.locked || st.auto) return; const t = near(); if (!t) return;
    if (t.hold) { held = t; holdT = 0 } else t.act(P, t);
  }
  function useUp() { held = null; holdT = 0; tipPaint() }

  // ---------- drawing
  const tipPaint = () => {
    const t = !st.locked && !st.auto && near();
    if (!t) { tip.hidden = true; return }
    tip.hidden = false; const c = sc.cam(), hw = sc.vw() / 2 - 80; tip.style.left = Math.max(c - hw, Math.min(c + hw, t.x)) + 'px'; tip.style.bottom = (66 + (t.h || 34) + 10) + 'px';
    const key = matchMedia('(pointer:coarse)').matches ? '✋' : 'E';
    const p = held === t ? Math.min(1, holdT / t.hold) : 0;
    tip.innerHTML = `<b>${key}</b>${t.hold ? 'hold to ' : ''}${t.label}${p ? `<s style="--p:${(p * 100).toFixed(0)}%"></s>` : ''}`;
  };
  function draw(dt) {
    const x = st.ride ? st.ride.x : st.x + 9;
    if (st.ride) { st.ride.el.style.transform = `translateY(${(-st.y).toFixed(1)}px) scaleX(${st.dir})`; }
    else me.style.transform = `translate(${st.x.toFixed(1)}px,${(-st.y).toFixed(1)}px)`;
    me.classList.toggle('wl-lft', st.dir < 0); me.classList.toggle('wl-wk', !st.ride && st.y === 0 && Math.abs(st.vx) > 1 && !reduce); me.classList.toggle('wl-air', st.y > 0);
    if (rv) { rv.el.classList.toggle('wl-in', !!st.ride); rv.el.classList.toggle('wl-drv', !!st.ride && Math.abs(st.vx) > 1) }
    // the camera trails the astronaut a little, and looks ahead the way they walk
    const want = x + st.dir * Math.min(120, sc.vw() * .12);
    cam = reduce ? want : cam + (want - cam) * Math.min(1, dt * 3);
    sc.look(cam);
    tipPaint();
  }

  // ---------- the loop
  function step(t) {
    raf = 0; if (!run || !vis || document.hidden) { last = 0; return }
    // phones and power saver draw at 30 fps (events/perf.js): skip a frame that comes too soon
    const fps = perfLim().fps, cap = fps < 60 ? 1000 / fps - 4 : 0;
    if (cap && last && t - last < cap) { raf = requestAnimationFrame(step); return }
    const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
    if (st.auto) { const d = st.auto.x - st.x; st.dir = Math.sign(d) || st.dir; st.vx = Math.sign(d) * Math.min(Math.abs(d) / dt || 0, st.auto.v); if (Math.abs(d) < 2) { const a = st.auto; st.auto = null; st.vx = 0; a.done() } }
    else if (!st.locked) {
      const want = (keys.r - keys.l) * (st.ride ? RIDE : WALK) * st.mul;
      if (want) st.dir = Math.sign(want);
      // on the ground you start and stop quickly; in the air you mostly keep the speed you jumped with
      const acc = st.y > 0 && !st.ride ? 1.5 : st.ride ? 3 : 10;
      st.vx += (want - st.vx) * Math.min(1, dt * acc);
      if (Math.abs(st.vx) < .5 && !want) st.vx = 0;
    } else st.vx = 0;
    const was = st.ride ? st.ride.x : st.x, lim = st.ride ? [40, W - 40] : [8, W - 30];
    if (st.ride) { st.ride.move(Math.max(lim[0], Math.min(lim[1], st.ride.x + st.vx * dt))); st.x = st.ride.x - 9 }
    else st.x = Math.max(lim[0], Math.min(lim[1], st.x + st.vx * dt));
    if (st.y > 0 || st.vy > 0) { st.vy -= g * dt; st.y = Math.max(0, st.y + st.vy * dt); if (st.y === 0) { st.vy = 0; if (!st.ride) print() } }
    foot += Math.abs((st.ride ? st.ride.x : st.x) - was);
    if (st.y === 0 && foot > (st.ride ? 34 : 15)) { foot = 0; print() }
    // a hold goes on while the thing stays in reach, even if another thing is now a little closer
    if (held) { if (held.hidden || !held.act || Math.abs(held.x - (st.ride ? st.ride.x : st.x + 9)) >= held.r || st.locked) useUp(); else { holdT += dt; if (holdT >= held.hold) { const h = held; held = null; holdT = 0; h.act(P, h); tipPaint() } } }
    for (const f of [...ticks]) f(dt);
    draw(dt);
    raf = requestAnimationFrame(step);
  }
  const go = () => { if (!raf && run && vis && !document.hidden) raf = requestAnimationFrame(step) };
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting && e.intersectionRatio > .25; if (!vis) { keys.l = keys.r = keys.j = 0; useUp() } go() }, { threshold: [0, .25, .5] });
  io.observe(host);
  const onVis = () => { if (document.hidden) { keys.l = keys.r = keys.j = 0; useUp() } go() };
  document.addEventListener('visibilitychange', onVis);

  const P = {
    st, things, add, say, rover: rv,
    on(f) { ticks.push(f); return () => { const i = ticks.indexOf(f); if (i >= 0) ticks.splice(i, 1) } },
    drop(t) { const i = things.indexOf(t); if (i < 0) return; if (held === t) useUp(); things.splice(i, 1); t.el.remove() },
    x: () => st.ride ? st.ride.x : st.x + 9,
    lock(on) { st.locked = on; if (on) { keys.l = keys.r = keys.j = 0; useUp() } },
    // walk (or drive) somewhere by itself, used when the suit battery runs out
    walkTo(x, v = 70) { return new Promise(done => { if (st.ride) { st.ride = null; me.hidden = false; if (rv) rv.label = 'drive the rover' } st.auto = { x: x - 9, v, done } }) },
    place(x) { st.x = x - 9; cam = x; draw(0) },
    ride: () => !!st.ride,
    played: () => user,
    pause(on) { run = !on; if (on) { keys.l = keys.r = keys.j = 0; useUp() } else { last = 0; go() } },
    paused: () => !run,
    destroy() { run = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('keydown', down); removeEventListener('keyup', up); document.removeEventListener('visibilitychange', onVis); clearTimeout(capT) }
  };
  draw(0); go();
  return P;
}
