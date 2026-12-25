// 8-bit interface sounds, made with WebAudio (no files). The CV envelope also gets paper sounds, made from
// filtered noise the same way, so there are still no audio files. On by default; the speaker button in the nav turns
// them off (the dock holds it on phones), and the choice is remembered. Clicks inside the music player and the footer
// city are left alone, since those have their own sound.
const KEY = 'sv-sfx';
let ac = null, on = localStorage.getItem(KEY) !== '0', last = 0;
const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)() } catch { return null } } if (ac.state === 'suspended') ac.resume(); return ac };
// one square-wave note; notes is a list of [frequency, start, length] in seconds
function play(notes, vol = .045, type = 'square') {
 const c = ctx(); if (!c) return; const t0 = c.currentTime + .005, g = c.createGain(); g.gain.value = 0; g.connect(c.destination);
 for (const [f, s, d] of notes) {
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0 + s);
  g.gain.setValueAtTime(vol, t0 + s); g.gain.exponentialRampToValueAtTime(.0005, t0 + s + d);
  o.connect(g); o.start(t0 + s); o.stop(t0 + s + d + .02);
 }
}
// paper: short bursts of noise through a band filter. A rustle is many tiny grains spread over a moment,
// a fold is one crisp grain with a little low thump under it
let noise = null;
function grain(c, t, d, f, vol, q = .9) {
 if (!noise) { noise = c.createBuffer(1, c.sampleRate * .5, c.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 }
 const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
 s.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
 g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + d);
 s.connect(bp); bp.connect(g); g.connect(c.destination); s.start(t, Math.random() * .4); s.stop(t + d + .02);
}
function rustle(len = .42, vol = .09) {
 const c = ctx(); if (!c) return; const t0 = c.currentTime + .005;
 for (let i = 0; i < 14; i++) { const k = i / 13; grain(c, t0 + k * len + Math.random() * .02, .03 + Math.random() * .05, 1800 + Math.random() * 3200, vol * (.5 + .5 * Math.sin(Math.PI * k))) }
}
function fold(vol = .12) {
 const c = ctx(); if (!c) return; const t0 = c.currentTime + .005;
 grain(c, t0, .07, 3200, vol, .7); grain(c, t0 + .012, .11, 1400, vol * .6, 1.2); grain(c, t0, .09, 260, vol * .5, 1.5);
}
export const sfx = {
 click: () => play([[988, 0, .045], [1319, .035, .05]]),
 open: () => play([[523, 0, .06], [659, .05, .06], [784, .1, .06], [1047, .15, .09]], .04),
 close: () => play([[784, 0, .05], [523, .045, .07]], .04),
 toggle: () => play([[392, 0, .06], [523, .06, .06], [784, .12, .1]], .05),
 paper: () => rustle(),
 fold: () => fold(),
 // one soft note, for the desk piano
 note: f => play([[f, 0, .5]], .07, 'triangle'),
 // a paper trumpet; p is how hard it is blown
 toot: (p = .3) => play([[330, 0, .09], [440, .08, .25 + p * .4]], .035, 'sawtooth'),
 // a firework far away: a low thump and a crackle; p is its size, 0 to 1
 boom: (p = .3) => { const c = ctx(); if (!c) return; const t0 = c.currentTime + .5; grain(c, t0, .3 + p * .3, 160, .12 + p * .1, .6); for (let i = 0; i < 9; i++) grain(c, t0 + .12 + Math.random() * .5, .04, 3000 + Math.random() * 2500, .02 + p * .03) },
};
// play one of them, unless the visitor switched the sounds off
export const say = (f, ...a) => { if (on) f(...a) };
export default function initSfx() {
 // the speaker button sits in the top nav on wide screens and in the floating dock on phones; both stay in step
 const bs = ['sfx', 'sfxM'].map(id => document.getElementById(id)).filter(Boolean); if (!bs.length) return;
 const show = () => bs.forEach(b => { b.setAttribute('aria-pressed', on); b.title = on ? 'Sound effects: on' : 'Sound effects: off' });
 show();
 bs.forEach(b => b.addEventListener('click', () => { on = !on; localStorage.setItem(KEY, on ? '1' : '0'); show(); if (on) sfx.toggle() }));
 document.addEventListener('click', e => {
  if (!on || e.target.closest('#sfx,#sfxM,.mp,.mp-pill,.ft')) return;
  if (!e.target.closest('a,button,.card,.chip,summary,[role=button]')) return;
  const now = performance.now(); if (now - last < 60) return; last = now; sfx.click();
 }, true);
 const d = document.querySelector('dialog');
 if (d) { new MutationObserver(() => { if (on) (d.open ? sfx.open : sfx.close)() }).observe(d, { attributes: true, attributeFilter: ['open'] }) }

 // CV envelope: the flap opens and the letter slides out (a rustle), then the letter unfolds in three folds
 // (main.js times them: a 600ms flight, then folds at 600, 900 and 1240ms). Closing it stops the timers.
 const env = document.getElementById('env'), cvx = document.getElementById('cvx');
 if (env && cvx) {
  let ts = [], wasOpen = false, wasUnf = false;
  const stop = () => { ts.forEach(clearTimeout); ts = [] };
  new MutationObserver(() => {
   const o = env.classList.contains('open'); if (o && !wasOpen && on && !cvx.hidden) sfx.paper(); wasOpen = o;
  }).observe(env, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => {
   if (cvx.hidden) { stop(); wasUnf = false; return }
   const u = cvx.classList.contains('unf');
   if (u && !wasUnf && on) { stop(); ts = [600, 900, 1240].map(ms => setTimeout(() => { if (on && !cvx.hidden && cvx.classList.contains('unf')) sfx.fold() }, ms)) }
   if (!u) stop(); wasUnf = u;
  }).observe(cvx, { attributes: true, attributeFilter: ['class', 'hidden'] });
 }
}
