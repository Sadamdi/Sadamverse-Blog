// The ride between worlds, seen from the cabin: a capsule window, a sky that turns from blue to black, clouds,
// stars, and the Earth, Moon or Mars growing or shrinking outside. Everything is CSS and a small star canvas.
// ride(host, {from, to, mode, reduce}) resolves when the ride ends or the visitor skips it.
//   from / to: 'city' | 'moon' | 'mars'
//   mode: 'full' (about 10 s, the first time), 'short' (about 3 s) or 'fade' (no motion: reduced motion or "skip")

const NAME = { city: 'Sadamverse', moon: 'luna-1', mars: 'mars-1' };
const SKY = { city: '#7dd3fc', moon: '#000', mars: '#c79a6b' };

// a short cabin sound, only when the site's sounds are on (the speaker button in the nav, localStorage 'sv-sfx')
let ac = null;
const snd = () => { if (localStorage.getItem('sv-sfx') === '0') return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac } catch { return null } };
function rumble(ms, vol = .16) {
  const c = snd(); if (!c) return;
  const n = c.createBuffer(1, c.sampleRate * (ms / 1000), c.sampleRate), d = n.getChannelData(0); let l = 0;
  for (let i = 0; i < d.length; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5 }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
  s.buffer = n; f.type = 'lowpass'; f.frequency.value = 180;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .25); g.gain.setValueAtTime(vol, t + ms / 1000 * .6); g.gain.linearRampToValueAtTime(0, t + ms / 1000);
  s.connect(f).connect(g).connect(c.destination); s.start(t);
}
function klak() {
  const c = snd(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.type = 'square'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + .12);
  g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); o.connect(g).connect(c.destination); o.start(t); o.stop(t + .16);
}

import { lim as perfLim } from '../events/perf.js';

// the stars outside: drawn once on a canvas a bit larger than the window, then moved with transforms
function stars(cv) {
  const w = cv.width = Math.round(cv.parentNode.clientWidth * 1.3), h = cv.height = Math.round(cv.parentNode.clientHeight * 1.3), x = cv.getContext('2d');
  const n = Math.round(w * h / (innerWidth < 860 ? 2600 : 1600) * perfLim().fx);
  for (let i = 0; i < n; i++) { const r = Math.random(); x.fillStyle = r > .92 ? '#fde68a' : r > .84 ? '#bfdbfe' : '#f8fafc'; x.globalAlpha = .35 + Math.random() * .65; x.fillRect(Math.random() * w, Math.random() * h, r > .96 ? 2 : 1, r > .96 ? 2 : 1) }
}

export default function ride(host, { from, to, mode = 'full', reduce = false }) {
  if (reduce) mode = 'fade';
  const el = document.createElement('div');
  el.className = 'wl-ride';
  el.innerHTML = `<div class="wl-rsh"><div class="wl-out">
<div class="wl-sky"></div><canvas class="wl-st"></canvas>
<div class="wl-cl">${Array.from({ length: 7 }, (_, i) => `<i style="left:${(i * 37 + 11) % 92}%;top:${i * 13 + 4}%;--cs:${.6 + (i % 3) * .3}"></i>`).join('')}</div>
<div class="wl-b wl-e"></div><div class="wl-b wl-d" data-w="${to === 'city' ? from : to}"></div>
<div class="wl-gnd"></div><div class="wl-fl"></div><div class="wl-pl"></div><div class="wl-du"></div>
</div><div class="wl-win"></div></div>
<div class="wl-pan"><span>MET <b data-n="t">00:00</b></span><span><b data-n="v">0.0</b> km/s</span><span><b data-n="d">0</b> km</span><i></i><i></i></div>
<div class="wl-cap" aria-live="polite"></div><div class="wl-flash"></div>
<button type="button" class="wl-skip">skip ▸</button>`;
  host.appendChild(el);
  const $ = s => el.querySelector(s), sh = $('.wl-rsh'), sky = $('.wl-sky'), cv = $('.wl-st'), cl = $('.wl-cl'), E = $('.wl-e'), D = $('.wl-d'),
    G = $('.wl-gnd'), FL = $('.wl-fl'), PL = $('.wl-pl'), DU = $('.wl-du'), cap = $('.wl-cap'), fl = $('.wl-flash');
  const say = (t, big) => { cap.textContent = t; cap.classList.toggle('big', !!big) };
  const shake = px => sh.style.setProperty('--sk', reduce ? 0 : px);
  let skipped = false; const waits = [], anims = [];
  const wait = ms => new Promise(r => { if (skipped) return r(); const t = setTimeout(r, ms); waits.push(() => { clearTimeout(t); r() }) });
  const an = (e, kf, ms, ease = 'ease-in-out') => { if (skipped) return; const a = e.animate(kf, { duration: Math.max(1, ms), easing: ease, fill: 'forwards' }); anims.push(a) };
  // the numbers on the cabin panel ease from where they are to the next phase's values
  const N = { t: 0, v: 0, d: 0 }, NE = { t: $('[data-n=t]'), v: $('[data-n=v]'), d: $('[data-n=d]') };
  let numA = null, lastF = null;
  const num = (to, ms, fmt = lastF) => { lastF = fmt; const f = { ...N }, t0 = performance.now(); cancelAnimationFrame(numA);
    const step = now => { const p = Math.min(1, (now - t0) / ms); for (const k in to) N[k] = f[k] + (to[k] - f[k]) * p;
      NE.t.textContent = fmt ? fmt(N.t) : `${String(Math.floor(N.t / 60)).padStart(2, '0')}:${String(Math.floor(N.t % 60)).padStart(2, '0')}`;
      NE.v.textContent = N.v.toFixed(1); NE.d.textContent = N.d >= 1e6 ? (N.d / 1e6).toFixed(1) + 'M' : Math.round(N.d).toLocaleString('en');
      if (p < 1 && !skipped) numA = requestAnimationFrame(step) };
    numA = requestAnimationFrame(step) };
  const days = n => v => `day ${Math.min(n, 1 + Math.floor(v))}`;

  el.dataset.from = from; el.dataset.to = to;
  sky.style.background = SKY[from];
  G.dataset.w = from;
  const S = mode === 'short' ? .32 : 1; // every phase scales by this; short skips the countdown
  const far = to === 'mars' || from === 'mars';

  async function leave() { // countdown and climb out of the city, or lift-off from the Moon or Mars
    if (from === 'city') {
      if (mode === 'full') { shake(1); for (const n of [3, 2, 1]) { say('T-' + n, 1); await wait(500) } }
      say('lift-off'); rumble(2600 * S + 900); shake(5);
      const ms = 2600 * S;
      an(G, [{ transform: 'translateY(0)' }, { transform: 'translateY(160%)' }], ms, 'ease-in');
      an(cl, [{ transform: 'translateY(-110%)' }, { transform: 'translateY(160%)' }], ms * .75, 'linear');
      an(sky, [{ background: '#7dd3fc' }, { background: '#1e3a8a', offset: .45 }, { background: '#000' }], ms);
      an(cv, [{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], ms);
      num({ t: 160, v: 7.8, d: 210 }, ms);
      await wait(ms * .62); fl.className = 'wl-flash on'; klak(); say('stage 1 sep'); shake(9); await wait(120); fl.className = 'wl-flash'; shake(3);
      await wait(ms * .38 - 120); shake(1); say('orbit reached'); await wait(450 * S);
    } else {
      say(`lift-off from ${NAME[from]}`); rumble(1600 * S + 600); shake(4);
      const ms = 1600 * S;
      an(FL, [{ opacity: 1 }, { opacity: 0 }], ms);
      an(G, [{ transform: 'translateY(0)' }, { transform: 'translateY(160%)' }], ms, 'ease-in');
      an(DU, [{ opacity: .9 }, { opacity: 0 }], ms * .5);
      an(sky, [{ background: SKY[from] }, { background: '#000' }], ms);
      an(cv, [{ opacity: from === 'mars' ? 0 : 1 }, { opacity: 1 }], ms);
      num({ t: 90, v: from === 'mars' ? 4.1 : 1.7, d: 60 }, ms);
      await wait(ms); shake(0);
    }
  }
  async function cruise() { // the long coast, sped up: the world you left shrinks, the one ahead grows a little
    const ms = 2200 * S, home = to === 'city';
    say(home ? 'burn for home' : to === 'moon' ? 'trans-lunar burn' : 'Red Line burn · leaving Earth'); shake(2); await wait(ms * .22); shake(0);
    say(far ? (home ? 'coasting home · 7 months' : 'Red Line cruise · 7 months') : (home ? 'coasting home · 3 days' : 'coasting to the Moon · 3 days'));
    an(cv, [{ transform: 'translate(0,0)' }, { transform: 'translate(-6%,2%)' }], ms, 'linear');
    const left = home ? D : E, ahead = home ? E : D;
    an(left, [{ opacity: 1, transform: 'translate(-30%,40%) scale(1.7)' }, { opacity: 1, transform: 'translate(-120%,70%) scale(.45)' }], ms, 'ease-out');
    an(ahead, [{ opacity: 0, transform: 'translate(160%,-90%) scale(.12)' }, { opacity: 1, transform: 'translate(120%,-70%) scale(.3)' }], ms);
    N.t = 0; num({ t: far ? 7 : 3, v: far ? 21.5 : 1.1, d: far ? 225e6 : 384400 }, ms, far ? v => `month ${Math.min(7, 1 + Math.floor(v))}` : days(3));
    await wait(ms * .3); say(home ? 'course correction · Earth ahead' : 'course correction burn'); await wait(ms * .48);
  }
  async function arrive() { // approach and land on the Moon or Mars, or come home through the air and under chutes
    if (to === 'city') {
      const ms = 1300 * S; say('Earth approach');
      an(E, [{ transform: 'translate(120%,-70%) scale(.3)' }, { transform: 'translate(0,10%) scale(3.4)' }], ms, 'ease-in');
      an(D, [{ opacity: 1 }, { opacity: 0 }], ms * .4);
      num({ v: 11, d: 120 }, ms, () => 'entry'); await wait(ms);
      say('entry interface · 1,600 °C outside'); shake(7); rumble(1800 * S + 400, .2);
      const re = 1800 * S;
      an(PL, [{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .7 }, { opacity: 0 }], re);
      an(E, [{ opacity: 1 }, { opacity: 0 }], re * .4);
      an(sky, [{ background: '#000' }, { background: '#1e3a8a', offset: .6 }, { background: '#7dd3fc' }], re);
      an(cv, [{ opacity: 1 }, { opacity: 0 }], re * .6);
      num({ v: .3, d: 8 }, re); await wait(re);
      fl.className = 'wl-flash on'; klak(); say('chutes out'); shake(10); await wait(120); fl.className = 'wl-flash'; shake(1);
      const ch = 1800 * S; G.dataset.w = 'city';
      an(cl, [{ transform: 'translateY(160%)' }, { transform: 'translateY(-110%)' }], ch, 'linear');
      an(G, [{ transform: 'translateY(160%)' }, { transform: 'translateY(0)' }], ch, 'ease-out');
      num({ v: 0, d: 0 }, ch); await wait(ch); say('touchdown beside the pad'); shake(0); klak();
    } else {
      const ms = 1500 * S; say(to === 'moon' ? 'lunar orbit' : 'Mars entry · the heat shield glows');
      an(D, [{ transform: 'translate(120%,-70%) scale(.3)' }, { transform: 'translate(0,20%) scale(3.6)' }], ms, 'ease-in');
      an(E, [{ opacity: 1 }, { opacity: 0 }], ms * .5);
      if (to === 'mars') { an(PL, [{ opacity: 0 }, { opacity: 1, offset: .6 }, { opacity: .2 }], ms); shake(5) }
      num({ v: to === 'mars' ? 5.6 : 1.6, d: 100 }, ms, () => 'final'); await wait(ms);
      const ld = 1800 * S; say(to === 'moon' ? 'powered descent · no air, no chutes' : 'chutes, then the engines'); rumble(ld + 300); shake(3);
      G.dataset.w = to;
      an(D, [{ opacity: 1 }, { opacity: 0 }], ld * .35);
      an(sky, [{ background: '#000' }, { background: SKY[to] }], ld * .6);
      an(cv, [{ opacity: 1 }, { opacity: to === 'mars' ? 0 : 1 }], ld * .6);
      an(G, [{ transform: 'translateY(160%)' }, { transform: 'translateY(0)' }], ld, 'ease-out');
      an(FL, [{ opacity: 0 }, { opacity: 1, offset: .4 }, { opacity: 1, offset: .85 }, { opacity: 0 }], ld);
      an(DU, [{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1, offset: .9 }, { opacity: .5 }], ld);
      num({ v: 0, d: 0 }, ld); await wait(ld); shake(0); klak(); say('contact light');
    }
    await wait(500 * S);
  }

  return new Promise(res => {
    const done = () => { if (el._done) return; el._done = 1; cancelAnimationFrame(numA); anims.forEach(a => { try { a.finish() } catch {} });
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = () => el.remove(); res() };
    $('.wl-skip').onclick = () => { skipped = true; waits.splice(0).forEach(f => f()); done() };
    if (mode === 'fade') { // no motion: one still frame with a caption, then a cross-fade
      el.classList.add('wl-still'); $('.wl-skip').hidden = true; say(to === 'city' ? 'back in Sadamverse' : `arriving at ${NAME[to]}`);
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'forwards' }); setTimeout(done, 900); return;
    }
    requestAnimationFrame(() => { stars(cv); el.classList.add('on');
      (async () => { await leave(); await cruise(); await arrive(); fl.className = 'wl-flash out'; await wait(260); done() })() });
  });
}
