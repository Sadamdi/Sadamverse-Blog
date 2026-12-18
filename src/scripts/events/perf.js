// How much animation this device can take. Every world's events read their limits from here, so a phone or a weak
// laptop runs fewer events at once, with fewer people and sparks, and the city never drops below a smooth frame rate.
//
//   pc   60 fps, 3 events at once, 120 elements per event, all particles
//   hp   30 fps, 2 events at once,  60 elements per event, 60% particles   (phones)
//   low  30 fps, 1 event at once,   30 elements per event, 25% particles   (power saver: no blur, shadows or parallax)
//
// The visitor picks Auto, Saver or Full in the city's ⚙️ menu (saved in localStorage 'sv-saver'). Auto takes "low" on
// a device with 2 GB of memory or less, on a phone with 4 GB or less or 4 cores or less, with reduced motion on, or
// when the frames measured while the city is on screen average more than 25 ms over two seconds.
const KEY = 'sv-saver';
export const LIM = {
  pc: { fps: 60, active: 3, els: 120, fx: 1, people: 64 },
  hp: { fps: 30, active: 2, els: 60, fx: .6, people: 36 },
  low: { fps: 30, active: 1, els: 30, fx: .25, people: 20 },
};
const subs = new Set();
let slow = false, measuring = false;
const rd = () => { try { return localStorage.getItem(KEY) || 'auto' } catch { return 'auto' } };
const phone = () => matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const weak = () => {
  const n = navigator, mem = n.deviceMemory || 8, cores = n.hardwareConcurrency || 8;
  return mem <= 2 || (phone() && (mem <= 4 || cores <= 4)) || matchMedia('(prefers-reduced-motion:reduce)').matches;
};
export const mode = () => rd();
// what Auto would pick on this device right now
export const auto = () => weak() || slow ? 'low' : phone() ? 'hp' : 'pc';
export function tier() { const m = rd(); return m === 'on' ? 'low' : m === 'off' ? (phone() ? 'hp' : 'pc') : auto() }
export const lim = () => LIM[tier()];
export function set(m) { try { localStorage.setItem(KEY, m) } catch {} paint() }
export function on(fn) { subs.add(fn); return () => subs.delete(fn) }
let last = '';
function paint() {
  const t = tier(), c = document.documentElement.classList;
  c.toggle('fx-low', t === 'low'); c.toggle('fx-hp', t === 'hp');
  if (t !== last) { last = t; subs.forEach(f => f(t)) }
}
// two seconds of frames: if they average more than 25 ms, Auto drops to "low" for the rest of the visit
export function measure() {
  if (measuring || slow || rd() !== 'auto' || document.hidden) return;
  measuring = true;
  let n = 0, t0 = 0, prev = 0, sum = 0;
  const f = t => {
    if (!t0) { t0 = prev = t; return requestAnimationFrame(f) }
    sum += t - prev; prev = t; n++;
    if (t - t0 < 2000) return requestAnimationFrame(f);
    measuring = false;
    if (!document.hidden && n > 10 && sum / n > 25) { slow = true; paint() }
  };
  requestAnimationFrame(f);
}
addEventListener('resize', paint, { passive: true });
paint();
