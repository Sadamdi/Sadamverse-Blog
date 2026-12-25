// What drifts through the page while a theme is on: snow, petals, confetti, fireflies. One canvas over the page, never in
// the way of a finger or the mouse, with the pictures and lists from season-looks.js.
//   - at most 64 pieces on a computer and 26 on a phone; beside text it thins out to a third, and half a minute in it calms down
//   - snow, petals and leaves settle on the frames and cards; the pointer brushes them off, and pushes what is in the air aside
//   - it stops in a hidden tab, over the footer city (which has weather of its own) and when the visitor turns it off
//   - under reduced motion, on a weak device or at graphics level 1 a few pieces lie still in the hero and nothing moves
import { lite, lim, level } from './events/perf.js';
import { ART, tint } from './season-looks.js';

const LEDGES = '.hero .ctas .btn,#stats .term,#stats .wrp,#work .work .vis,#grid .card,#contact .contact', LAND = new Set(['flake', 'flake2', 'petal', 'blossom', 'leaf', 'bit', 'blade', 'strip', 'heart']);
// how each kind moves: [speed from, to (px/s, up is negative), sway, turns per second, how solid, cell size from, to]
const HOW = {
  fall: [26, 62, 16, .06, .95, 1.5, 2.6], flutter: [26, 54, 30, .22, .95, 1.8, 2.8], gust: [24, 46, 34, .26, .95, 1.8, 2.8], blow: [44, 92, 12, .1, .95, 1.4, 2.6], rain: [560, 760, 0, 0, .55, 1.6, 2.4],
  rise: [-16, -40, 14, 0, .9, 1.6, 2.6], glow: [-5, -16, 20, 0, .95, 1.4, 2.4], cruise: [2, 9, 10, 0, .9, 1.8, 2.8], twinkle: [0, 3, 3, 0, .95, 1.4, 2.4],
};
const dark = () => document.documentElement.dataset.theme === 'dark', rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0];
const sprites = new Map();
// a picture on its own little canvas, 8 px to a cell; white snow needs a bluish tone on the light page
function sprite(art, col) {
  const snow = col === 'snow', k = art + col + (snow && dark()); let c = sprites.get(k); if (c) return c;
  const rows = ART[art], pal = snow ? tint(dark() ? '#f8fafc' : '#9dbbd6') : tint(...col), W = Math.max(...rows.map(r => r.length)); c = document.createElement('canvas'); c.width = W * 8; c.height = rows.length * 8;
  const g = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((q, x) => { if (pal[q]) { g.fillStyle = pal[q]; g.fillRect(x * 8, y * 8, 8, 8) } })); c.tone = pal[1]; c.cells = W; sprites.set(k, c); return c;
}

export default function air(list, { reduce, strength = 3 } = {}) {
  if (!list.length) return () => {};
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), still = reduce || lite() || level() === 1, hero = document.querySelector('.hero'), pin = document.getElementById('top'), city = document.querySelector('.ft');
  cv.className = 'sza'; cv.setAttribute('aria-hidden', 'true');
  const total = list.reduce((a, q) => a + q.w, 0), kind = () => { let r = Math.random() * total; return list.find(q => (r -= q.w) <= 0) || list[0] };
  let W = 0, H = 0, r = 1; const size = () => { r = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * r); cv.height = Math.round(H * r) };
  const draw = (p, x, y, a, sx = 1) => { const s = p.s / 8, c = Math.cos(p.a) * s * r, n = Math.sin(p.a) * s * r; g.globalAlpha = a; g.setTransform(c * sx, n * sx, -n, c, x * r, y * r); g.drawImage(p.im, -p.im.width / 2, -p.im.height / 2) };
  const make = () => { const q = kind(), h = HOW[q.how], im = sprite(q.art, pick(q.col)), big = im.cells > 5, line = q.how === 'rain'; return { q, h, im, s: rnd(h[5], h[6]) * (big ? .82 : 1) * (q.art === 'dot' && q.how !== 'glow' ? 1.3 : 1), v: rnd(h[0], h[1]), a: line ? .08 : h[3] ? rnd(0, 6.28) : 0, spin: rnd(-1, 1) * h[3] * 6.28, ph: rnd(0, 6.28), f: rnd(.4, 1.1), t: 0, dx: 0, dy: 0, dir: Math.random() < .5 ? -1 : 1, near: rnd(.12, .5) } };

  if (still) { // a handful of pieces lying in the hero, drawn once
    if (!hero) return () => {}; cv.classList.add('q'); hero.append(cv);
    const paint = () => { size(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const n = W > 860 ? 26 : 14; for (let i = 0; i < n; i++) { const p = make(); draw(p, W * ((i * .618 + .07) % 1), H * (.1 + (i * .377) % .82), p.h[4] * .8) } };
    paint(); const ro = new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) paint() }); ro.observe(cv); return () => { ro.disconnect(); cv.remove() };
  }

  document.body.append(cv); size();
  const ps = [], piles = new Map(), born = performance.now(); let raf = 0, last = 0, wait = 0, wind = 0, gustAt = born + 6000, sy = scrollY, dead = false, zone = 1, look = 0, shelves = [], px = -999, py = -999, pvx = 0, pvy = 0, pt = 0, night = dark();
  // where the visitor is: 1 in the hero, a third beside text, nothing over the city
  const where = () => { const v = innerHeight; if (city && city.getBoundingClientRect().top < v * .6) return 0; return pin && pin.getBoundingClientRect().bottom > v * .55 ? 1 : .36 };
  const goal = () => (innerWidth > 860 ? 64 : 26) * [0, .4, .7, 1][strength] * zone * Math.min(1.3, Math.max(.5, lim().fx)) * (performance.now() - born > 3e4 ? .7 : 1);
  // beside text the pieces keep to the edges of a wide page
  const lane = () => zone < 1 && W > 1200 && Math.random() < .75 ? (Math.random() < .5 ? rnd(0, (W - 1080) / 2) : W - rnd(0, (W - 1080) / 2)) : rnd(-20, W + 20);
  function enter(p, first) {
    const how = p.q.how; p.x = lane(); p.t = 0;
    if (how === 'cruise') { p.x = first ? rnd(0, W) : p.dir > 0 ? -30 : W + 30; p.y = rnd(H * .08, H * .7); p.a = 0 } else if (how === 'twinkle' || how === 'glow') { p.y = rnd(H * .05, H * .95); p.life = rnd(4, 9) } else p.y = first ? rnd(0, H) : p.v > 0 ? -20 : H + 20;
    if (how === 'blow' && !first && Math.random() < .5) { p.x = -20; p.y = rnd(0, H * .8) }
    p.y0 = p.y; return p;
  }
  // ---- what has settled: a strip on top of each frame, drawn again only when something lands or is brushed off
  function shelf(el) {
    let s = piles.get(el);
    if (!s) { const c = document.createElement('canvas'), at = el.offsetParent; if (!at) return null; c.className = 'sza-p'; c.setAttribute('aria-hidden', 'true'); const inside = el.matches('.card'); (inside ? el : at).append(c); piles.set(el, s = { el, c, at, inside, w: 0, col: null, bits: [] }) }
    const w = el.offsetWidth; if (w !== s.w) { s.w = w; s.c.width = w; s.c.height = 16; s.col = new Float32Array(Math.ceil(w / 3)); s.bits = [] }
    place(s); return s;
  }
  // on top of the frame as it is drawn now: the ones in Selected work stand up while they scroll in
  function place(s) { if (s.inside) { s.c.style.cssText = `left:-1px;top:-14px;width:${s.w}px`; return } const b = s.el.getBoundingClientRect(), o = s.at.getBoundingClientRect(), k = o.width / s.at.offsetWidth || 1; s.c.style.cssText = `left:${(b.left - o.left) / k}px;top:${(b.top - o.top) / k - 14}px;width:${b.width / k}px` }
  function paintPile(s) {
    const c = s.c.getContext('2d'); c.clearRect(0, 0, s.w, 16); let any = 0;
    s.col.forEach((h, i) => { if (h < .4) return; any = 1; c.fillStyle = '#ffffff'; c.fillRect(i * 3, 16 - h, 3, h); c.fillStyle = dark() ? '#dbe7f3' : '#b7cde2'; c.fillRect(i * 3, 16 - h, 3, 1.4); c.fillRect(i * 3, 14.6, 3, 1.4) });
    s.bits.forEach(b => { any = 1; c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.scale(b.s / 8, b.s / 8 * .8); c.drawImage(b.im, -b.im.width / 2, -b.im.height / 2); c.restore() }); s.c.hidden = !any;
  }
  function settle(p, box) {
    const s = shelf(box.el); if (!s || !s.col) return; const x = (p.x - box.l) / (box.w / s.w || 1);
    if (/^flake/.test(p.q.art)) { const m = Math.floor(x / 3), top = 9 * Math.min(1, x / 18, (s.w - x) / 18); for (let k = -4; k <= 4; k++) if (m + k >= 0 && m + k < s.col.length) s.col[m + k] = Math.min(top, s.col[m + k] + 1.5 * (1 - Math.abs(k) / 5)) }
    else { if (s.bits.length > 22) s.bits.shift(); s.bits.push({ x: Math.max(6, Math.min(s.w - 6, x)), y: 12.5 - Math.random() * 2, a: rnd(-.5, .5), s: p.s * .8, im: p.im }) } paintPile(s);
  }
  // the pointer near a strip clears it there, and what lay there falls on
  function brush(x, y) {
    for (const b of shelves) { const s = piles.get(b.el); if (!s || Math.abs(y - b.t) > 24 || x < b.l - 20 || x > b.l + b.w + 20) continue; const k = b.w / s.w || 1, at = (x - b.l) / k; let gone = 0;
      const a = Math.max(0, Math.floor((at - 26) / 3)), z = Math.min(s.col.length, Math.ceil((at + 26) / 3)); for (let i = a; i < z; i++) { gone += s.col[i]; s.col[i] = 0 } const n = s.bits.length; s.bits = s.bits.filter(q => Math.abs(q.x - at) > 26); gone += (n - s.bits.length) * 9; if (!gone) continue; paintPile(s);
      for (let i = 0; i < Math.min(7, 1 + gone / 9) && ps.length < 90; i++) { const p = make(); if (!LAND.has(p.q.art)) continue; p.x = x + rnd(-24, 24); p.y = b.t + rnd(0, 6); p.y0 = p.y; p.t = 1; p.free = 1; p.dy = rnd(20, 60); p.dx = rnd(-50, 50) + pvx * .1; ps.push(p) } }
  }
  const move = e => { const n = performance.now(), d = Math.max(8, n - pt); pvx = pt && d < 120 ? (e.clientX - px) / d * 1000 : 0; pvy = pt && d < 120 ? (e.clientY - py) / d * 1000 : 0; px = e.clientX; py = e.clientY; pt = n; if (shelves.length) brush(px, py) };

  const step = p => {
    const { h, q } = p; p.t += wait; const sway = Math.sin(p.t * p.f * 2 + p.ph) * h[2];
    p.dx *= .94; p.dy *= .94; let vx = sway + wind * (q.how === 'rain' ? .5 : p.near + .5), vy = p.v;
    if (q.how === 'blow') vx += 90; else if (q.how === 'gust') { vx += 14 + wind; vy *= .8 } else if (q.how === 'cruise') { vx = p.dir * (18 + p.near * 50); vy = Math.cos(p.t * p.f + p.ph) * 9 } else if (q.how === 'rain') vx = -40;
    const ox = p.x - px, oy = p.y - py, d = Math.hypot(ox, oy); if (d < 90 && performance.now() - pt < 160 && q.how !== 'rain') { p.dx += pvx * .02 * (1 - d / 90) + ox / (d + 1) * 5; p.dy += pvy * .02 * (1 - d / 90) + oy / (d + 1) * 5 }
    const was = p.y; p.x += (vx + p.dx) * wait; p.y += (vy + p.dy) * wait; p.a += p.spin * wait;
    if (p.v > 0 && LAND.has(q.art) && !p.free) for (const b of shelves) if (was <= b.t && p.y > b.t && p.x > b.l + 4 && p.x < b.l + b.w - 4 && Math.random() < (q.how === 'rain' ? 1 : .7)) { if (q.how !== 'rain') settle(p, b); return false }
    return !(p.life && p.t > p.life || p.y > H + 26 || p.y < -30 && p.v < 0 || p.x < -44 || p.x > W + 44);
  };
  function frame(now) {
    raf = 0; if (dead || document.hidden) return;
    const gap = 1000 / Math.min(60, lim().fps); if (now - last < gap - 3) { raf = requestAnimationFrame(frame); return }
    wait = Math.min(.05, (now - last) / 1000); last = now;
    if (now > look) { look = now + 350; zone = where(); if (night !== dark()) { night = dark(); sprites.clear(); ps.forEach(p => { p.im = sprite(p.q.art, pick(p.q.col)) }); piles.forEach(paintPile) } if (zone) shelfs() }
    if (now > gustAt) gustAt = now + rnd(9000, 16000); const k = gustAt - now; wind = k < 3200 ? Math.sin((3200 - k) / 3200 * Math.PI) * 60 : 0;
    const dy = scrollY - sy; sy = scrollY; const want = goal(); while (ps.length < want) ps.push(enter(make(), ps.length < want - 4 || zone < 1));
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); const soft = zone < 1 ? .72 : 1;
    if (dy) for (const b of shelves) { b.t -= dy; const s = piles.get(b.el); if (s) place(s) }
    for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; if (dy && !p.free) p.y -= Math.max(-160, Math.min(160, dy)) * p.near; if (!step(p)) { if (p.free || ps.length > want) { ps.splice(i, 1); continue } p.im = sprite(p.q.art, pick(p.q.col)); enter(p) }
      const how = p.q.how, blink = how === 'twinkle' || how === 'glow'; let a = p.h[4] * soft * Math.min(1, p.t * 1.6); if (p.life) a *= Math.min(1, (p.life - p.t) * 1.2); if (blink) a *= .55 + .45 * Math.sin(p.t * (how === 'glow' ? 2 : 3.2) * p.f + p.ph);
      if (a <= 0) continue; if (how === 'glow') { const d = p.s * 7; g.setTransform(r, 0, 0, r, p.x * r, p.y * r); g.globalAlpha = a * .22; g.fillStyle = p.im.tone; g.beginPath(); g.arc(0, 0, d, 0, 6.3); g.fill() }
      if (how === 'cruise' && p.q.art === 'plane') draw(p, p.x, p.y, a, p.dir < 0 ? 1 : -1); else draw(p, p.x, p.y, a, how === 'flutter' || how === 'gust' ? Math.cos(p.t * p.f * 3.4 + p.ph) * .8 + .2 : 1) }
    g.globalAlpha = 1; if (zone || ps.length) raf = requestAnimationFrame(frame); else nap();
  }
  const shelfs = () => { shelves = []; for (const el of document.querySelectorAll(LEDGES)) { const b = el.getBoundingClientRect(); if (b.width > 60 && b.top > 70 && b.top < innerHeight && b.right > 0 && b.left < innerWidth) { shelves.push({ el, l: b.left, t: b.top, w: b.width }); const s = piles.get(el); if (s) place(s) } } };
  let sleep = 0; const nap = () => { clearInterval(sleep); sleep = setInterval(() => { if (!document.hidden && where()) wake() }, 900) };
  const wake = () => { clearInterval(sleep); sleep = 0; if (!raf && !dead && !document.hidden) { last = performance.now(); sy = scrollY; raf = requestAnimationFrame(frame) } };
  const ro = new ResizeObserver(size); ro.observe(cv); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerdown', move, { passive: true }); document.addEventListener('visibilitychange', wake); wake();
  return () => { dead = true; cancelAnimationFrame(raf); clearInterval(sleep); ro.disconnect(); removeEventListener('pointermove', move); removeEventListener('pointerdown', move); document.removeEventListener('visibilitychange', wake); piles.forEach(s => s.c.remove()); cv.remove() };
}
