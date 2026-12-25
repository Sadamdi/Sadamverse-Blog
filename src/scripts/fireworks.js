// Fireworks on a small 2D canvas laid over a place (the hero, the footer city). It draws only while something is in the
// air and stops when its place leaves the screen. With reduced motion, on a weak device or at graphics level 1 a burst is
// a still star that shows for a moment, without rockets or falling sparks. With paper: true it blows curly paper ribbons instead.
import { lite, lim } from './events/perf.js';

const FONT = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };
export const COLORS = ['#facc15', '#f472b6', '#2dd4bf', '#60a5fa', '#fb923c', '#a78bfa'];
// the lit cells of a number, 3 by 5 per digit, centred on 0,0
export const cells = text => { const w = text.length * 4 - 1, out = []; [...text].forEach((ch, k) => [...(FONT[ch] || '')].forEach((b, i) => { if (b === '1') out.push([k * 4 + i % 3 - (w - 1) / 2, Math.floor(i / 3) - 2]) })); return out };

export default function fireworks(host, { reduce, before, paper } = {}) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.className = 'fwk'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  before ? before.after(cv) : host.append(cv);
  const still = () => reduce || lite(), sparks = [], rockets = [], stars = [];
  let W = 0, H = 0, run = false, last = 0, vis = true, ring = null, gone = false;
  const size = () => { const r = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * r); cv.height = Math.round(H * r); g.setTransform(r, 0, 0, r, 0, 0) };
  const ro = new ResizeObserver(() => { size(); kick() }); ro.observe(cv); size();
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (!vis) { sparks.length = rockets.length = stars.length = 0; g.clearRect(0, 0, W, H) } }); io.observe(host);
  const kick = () => { if (!run && vis && !gone && !document.hidden && (sparks.length || rockets.length || stars.length || ring)) { run = true; last = performance.now(); requestAnimationFrame(frame) } };
  const dot = (x, y, s, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s) };

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; g.clearRect(0, 0, W, H);
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]; r.t += dt; const k = Math.min(1, r.t / r.d), e = 1 - (1 - k) * (1 - k), x = r.x0 + (r.x - r.x0) * e, y = r.y0 + (r.y - r.y0) * e;
      for (let j = 0; j < 4; j++) dot(x, y + 5 + j * 6, 4 - j * .7, r.c, .9 - j * .22);
      if (k >= 1) { rockets.splice(i, 1); burst(r.x, r.y, r.p, r.c); r.done && r.done() }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.t += dt; if (s.t >= s.d) { sparks.splice(i, 1); continue }
      if (s.tx != null && s.t < s.hold) { const a = 1 - Math.exp(-dt * 6); s.x += (s.tx - s.x) * a; s.y += (s.ty - s.y) * a }
      else { const f = Math.exp(-dt * 1.7); s.vx *= f; s.vy = s.vy * f + 95 * dt; s.x += s.vx * dt; s.y += s.vy * dt }
      if (s.curl) { for (let k = 0; k < 7; k++) dot(s.x - s.vx * .012 * k + Math.sin(s.t * 7 + s.curl + k * .9) * 5, s.y - (s.vy * .012 + 3) * k, 4, k % 3 ? s.c : '#fff', Math.min(1, (s.d - s.t) * 1.6)); continue }
      dot(s.x, s.y, s.s, s.c, Math.min(1, (s.d - s.t) * 1.6));
    }
    for (let i = stars.length - 1; i >= 0; i--) { const s = stars[i]; if (now > s.end) { stars.splice(i, 1); continue } s.pts.forEach(p => dot(p[0], p[1], p[2], p[3], 1)) }
    if (ring) { const p = ring.power(); g.globalAlpha = .9; g.strokeStyle = COLORS[0]; g.lineWidth = 3; g.beginPath(); g.arc(ring.x, ring.y, 10 + p * 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); g.stroke() }
    g.globalAlpha = 1;
    if ((sparks.length || rockets.length || stars.length || ring) && vis && !gone && !document.hidden) requestAnimationFrame(frame); else run = false;
  }
  // p is the size, 0 to 1
  function burst(x, y, p = .3, c = COLORS[Math.random() * COLORS.length | 0]) {
    const c2 = COLORS[(COLORS.indexOf(c) + 2) % COLORS.length];
    if (still()) { const pts = []; for (let k = 1; k <= 3; k++) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + k * .26, r = k * (14 + p * 26); pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r, 5 - k, k % 2 ? c : c2]) } stars.push({ pts, end: performance.now() + 900 }); return kick() }
    if (paper) { for (let i = 0; i < Math.min(8 + p * 14, 120 - sparks.length); i++) { const a = -1.57 + (Math.random() - .5) * 1.9, v = (170 + p * 170) * (.5 + Math.random() * .6); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 1.9 + Math.random() * .9, s: 4, c: COLORS[i % 6], curl: 1 + Math.random() * 6 }) } return kick() }
    const n = Math.round((26 + p * 80) * Math.min(1, lim().fx)), room = 420 - sparks.length;
    for (let i = 0; i < Math.min(n, room); i++) { const a = Math.random() * 6.283, v = (60 + p * 190) * (.35 + Math.random() * .65); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: .9 + Math.random() * .7 + p * .5, s: Math.random() < .3 ? 5 : 3, c: Math.random() < .35 ? c2 : c }) }
    kick();
  }
  const launch = (x, y, p = .3, from = H, done) => { const c = COLORS[Math.random() * COLORS.length | 0]; if (still() || paper) { burst(x, y, p, c); done && done(); return } rockets.push({ x0: x + (Math.random() - .5) * 40, y0: from, x, y, t: 0, d: .45 + Math.abs(from - y) / 1600, p, c, done }); kick() };
  // a number written in sparks, w wide; it stays readable for a moment and then falls
  function number(text, x, y, w) {
    const list = cells(text), u = w / (text.length * 4 - 1);
    if (still()) { stars.push({ pts: list.map((q, i) => [x + q[0] * u, y + q[1] * u, u * .8, COLORS[i % 3]]), end: performance.now() + 3200 }); return kick() }
    for (const [i, q] of list.entries()) for (let k = 0; k < 2; k++) sparks.push({ x, y, vx: (Math.random() - .5) * 60, vy: (Math.random() - .5) * 60, tx: x + (q[0] + (k ? .22 : -.22)) * u, ty: y + (q[1] + (k ? -.2 : .2)) * u, hold: 2.8 + Math.random() * .4, t: 0, d: 4.2, s: Math.max(3, u * .42), c: COLORS[i % 3] });
    kick();
  }
  const wake = () => kick(); document.addEventListener('visibilitychange', wake);
  return {
    burst, launch, number, W: () => W, H: () => H, still,
    // the ring that fills while the visitor holds; power() says how full
    charge: (x, y, power) => { ring = still() ? null : { x, y, power }; kick() }, uncharge: () => { ring = null },
    remove() { gone = true; ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', wake); cv.remove() },
  };
}
