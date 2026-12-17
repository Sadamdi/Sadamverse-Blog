// 8-bit interface sounds, made with WebAudio (no files). On by default; the speaker button in the nav turns
// them off, and the choice is remembered. Clicks inside the music player and the footer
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
export const sfx = {
 click: () => play([[988, 0, .045], [1319, .035, .05]]),
 open: () => play([[523, 0, .06], [659, .05, .06], [784, .1, .06], [1047, .15, .09]], .04),
 close: () => play([[784, 0, .05], [523, .045, .07]], .04),
 toggle: () => play([[392, 0, .06], [523, .06, .06], [784, .12, .1]], .05),
};
export default function initSfx() {
 const b = document.getElementById('sfx'); if (!b) return;
 const show = () => { b.setAttribute('aria-pressed', on); b.title = on ? 'Sound effects: on' : 'Sound effects: off' };
 show();
 b.addEventListener('click', () => { on = !on; localStorage.setItem(KEY, on ? '1' : '0'); show(); if (on) sfx.toggle() });
 document.addEventListener('click', e => {
  if (!on || e.target.closest('#sfx,.mp,.mp-pill,.ft')) return;
  if (!e.target.closest('a,button,.card,.chip,summary,[role=button]')) return;
  const now = performance.now(); if (now - last < 60) return; last = now; sfx.click();
 }, true);
 const d = document.querySelector('dialog');
 if (d) { new MutationObserver(() => { if (on) (d.open ? sfx.open : sfx.close)() }).observe(d, { attributes: true, attributeFilter: ['open'] }) }
}
