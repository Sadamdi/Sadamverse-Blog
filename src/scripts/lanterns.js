// Paper lanterns that rise slowly, on a small canvas like fireworks.js and with the same calls, for a new year that falls
// in Ramadan: no bangs and no flashes. Under reduced motion or on a weak device they hang still for a moment.
import { lite } from './events/perf.js';
import { cells } from './fireworks.js';

const PAPER = ['#fbbf24', '#fb923c', '#fde68a', '#f59e0b'];
export default function lanterns(host, { reduce, before } = {}) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'fwk'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  before ? before.after(cv) : host.append(cv);
  const still = () => reduce || lite(), list = [], M = 90;
  let W = 0, H = 0, run = false, last = 0, vis = true, gone = false;
  const size = () => { const r = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * r); cv.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0) };
  const ro = new ResizeObserver(() => { size(); kick() }); ro.observe(cv); size();
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (!vis) { list.length = 0; g.clearRect(0, 0, W, H) } }); io.observe(host);
  const kick = () => { if (!run && vis && !gone && !document.hidden && list.length) { run = true; last = performance.now(); requestAnimationFrame(frame) } };
  function draw(x, y, s, c, a) {
    g.globalAlpha = a * .22; g.fillStyle = '#fbbf24'; g.fillRect(x - s, y - s, s * 2, s * 2.2);
    g.globalAlpha = a; g.fillStyle = c; g.fillRect(x - s * .5, y - s * .6, s, s * 1.2); g.fillStyle = '#fff7ed'; g.fillRect(x - s * .2, y + s * .1, s * .4, s * .4); g.fillStyle = '#92400e'; g.fillRect(x - s * .5, y + s * .5, s, s * .16);
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; g.clearRect(0, 0, W, H);
    for (let i = list.length - 1; i >= 0; i--) {
      const l = list[i]; l.t += dt; const up = Math.min(1, l.t / l.rise), e = 1 - Math.pow(1 - up, 2), over = Math.max(0, l.t - l.rise - l.hold);
      if (over > 4) { list.splice(i, 1); continue }
      draw(l.x0 + (l.x - l.x0) * e + Math.sin(l.t * 1.1 + l.ph) * (l.still ? 0 : 7 * (1 - up) + 1.5), l.y0 + (l.y - l.y0) * e - over * over * 5, l.s, l.c, l.still ? 1 : Math.min(1, l.t * 2, (4 - over) / 2));
      if (up >= 1 && l.done) { l.done(); l.done = null }
    }
    g.globalAlpha = 1; if (list.length && vis && !gone && !document.hidden) requestAnimationFrame(frame); else run = false;
  }
  const add = (x, y, s, o = {}) => { if (list.length >= M) return; const q = still(); list.push({ x, y, x0: q ? x : x + (o.dx || 0), y0: q ? y : o.from ?? H, s, c: PAPER[list.length % 4], t: 0, rise: q ? .01 : o.rise || 5, hold: o.hold ?? 1.5, ph: Math.random() * 6, still: q, done: o.done }); kick() };
  const launch = (x, y, p = .3, from = H, done) => { const n = still() ? 1 : 1 + Math.round(p * 4); for (let i = 0; i < n; i++) add(x + (i ? (Math.random() - .5) * 120 : 0), y + (i ? Math.random() * 60 : 0), 11 + p * 9 - i, { from, dx: (Math.random() - .5) * 60, rise: 4 + Math.random() * 2, done: i ? null : done }) };
  // a number written in lanterns; it hangs there for a while and then drifts away
  const number = (text, x, y, w) => { const u = w / (text.length * 4 - 1); for (const q of cells(text)) add(x + q[0] * u, y + q[1] * u, Math.max(7, u * .72), { dx: (Math.random() - .5) * 160, rise: 3.5 + Math.random() * 1.8, hold: 5 }) };
  const wake = () => kick(); document.addEventListener('visibilitychange', wake);
  return { burst: launch, launch, number, W: () => W, H: () => H, still, charge() {}, uncharge() {}, remove() { gone = true; ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', wake); cv.remove() } };
}
