// How much animation this device can take. Every world's events read their limits from here, so a phone or a weak
// laptop runs fewer events at once, with fewer people and sparks, and the city never drops below a smooth frame rate.
//
// Eight levels, picked with the graphics slider (saved in localStorage 'sv-saver' as '1'…'8', or 'auto'):
//   active  events the city runs on its own at once      every  seconds between two new ones
//   crowd   gathering events that may share the plaza    same   stories of one kind that may run together
// Places that only fit one scene (launch pad, railway, spaceport, sky) stay one at a time on every level.
// Level 1 is the power saver (no blur, shadows or parallax), 2 is what phones get, 3 what computers get.
// Auto takes 1 on a device with 2 GB of memory or less, on a phone with 4 GB or less or 4 cores or less, with reduced
// motion on, or when the frames measured while the city is on screen average more than 25 ms over two seconds.
const KEY = 'sv-saver';
const L = (name, fps, active, every, crowd, same, fx, people, els) => ({ name, fps, active, every, crowd, same, fx, people, els });
export const LEVELS = [
  L('safest', 30, 1, 12, 1, 1, .25, 20, 30),
  L('phone', 30, 2, 12, 1, 1, .6, 36, 60),
  L('normal', 60, 3, 12, 1, 1, 1, 64, 120),
  L('lively', 60, 5, 7, 2, 2, 1.1, 80, 150),
  L('busy', 60, 9, 4, 3, 2, 1.25, 110, 180),
  L('packed', 60, 15, 2, 4, 3, 1.4, 150, 220),
  L('wild', 60, 25, 1, 5, 4, 1.6, 200, 260),
  L('max', 60, 40, .5, 8, 7, 1.8, 260, 320),
];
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
export const auto = () => weak() || slow ? 1 : phone() ? 2 : 3;
// the level in use, 1…8 ('on' and 'off' are what the old Saver and Full buttons saved)
export function level() {
  const m = rd(), n = +m;
  if (n >= 1 && n <= LEVELS.length) return Math.round(n);
  return m === 'on' ? 1 : m === 'off' ? (phone() ? 2 : 3) : auto();
}
export function tier() { const n = level(); return n === 1 ? 'low' : n === 2 ? 'hp' : 'pc' }
export const lim = () => LEVELS[level() - 1];
export const label = () => { const n = level(), l = LEVELS[n - 1]; return `${n}/${LEVELS.length} ${l.name} · up to ${l.active} event${l.active > 1 ? 's' : ''} at once${mode() === 'auto' ? ' · auto' : ''}` };
export function set(m) { try { localStorage.setItem(KEY, m) } catch {} paint() }
export function on(fn) { subs.add(fn); return () => subs.delete(fn) }
let last = '';
function paint() {
  const t = tier(), c = document.documentElement.classList;
  c.toggle('fx-low', t === 'low'); c.toggle('fx-hp', t === 'hp');
  if (t + level() !== last) { last = t + level(); subs.forEach(f => f(t)) }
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
