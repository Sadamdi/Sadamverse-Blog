// Scroll scenes that need a script (main.js loads this when the visitor gets near the first section below the hero):
//  - the voxel stickers beside the section titles. They travel inside this file as text: the host often cuts new picture
//    uploads off, and a script always arrives whole
//  - the network cable in Selected work. It comes down with the page and switches each project's screen on
// Everything else (sections sliding under the next one, screens standing up, stickers drifting) is plain CSS on scroll
// timelines, see "scroll scenes" in site.css.
import rack from '../assets/stickers/rack.webp?inline';
import desk from '../assets/stickers/desk.webp?inline';
import floppy from '../assets/stickers/floppy.webp?inline';
import printer from '../assets/stickers/printer.webp?inline';
import mail from '../assets/stickers/mail.webp?inline';
import mug from '../assets/stickers/mug.webp?inline';
import { lite, on as onLevel } from './events/perf.js';

const PIC = { rack, desk, floppy, printer, mail, mug };
const clamp = v => Math.max(0, Math.min(1, v));

export default function scrollScenes({ reduce }) {
 document.querySelectorAll('.stk').forEach(i => { i.src = PIC[i.dataset.s] });
 const sec = document.getElementById('work'), unit = sec && sec.querySelector('.unit');
 if (unit) cable({ sec, unit, reduce });
}

function cable({ sec, unit, reduce }) {
 const cards = [...sec.querySelectorAll('.work')].map(e => ({ e, v: e.querySelector('.vis'), lit: false }));
 const box = document.createElement('div'); box.className = 'cab'; box.setAttribute('aria-hidden', 'true');
 box.innerHTML = `<svg class="cab-l"><path fill="none" stroke="#2a3734" stroke-width="3" stroke-dasharray="3 9"/></svg>
<div class="cab-c"><div><svg class="cab-l"><path fill="none" stroke="#0f766e" stroke-width="9"/><path fill="none" stroke="#5eead4" stroke-width="2.5"/></svg></div></div>
<svg class="cab-p" width="22" height="38" viewBox="-11 -13 22 38"><rect x="-11" y="-6" width="22" height="30" rx="3" fill="#dff7f2"/><rect x="-5" y="-13" width="10" height="9" fill="#9fb8b3"/><path d="M-7 16v7M-3.5 16v7M0 16v7M3.5 16v7M7 16v7" stroke="#d9a514" stroke-width="2"/></svg>`;
 unit.prepend(box); sec.classList.add('cabled');
 const paths = [...box.querySelectorAll('path')].slice(0, 3), cut = box.querySelector('.cab-c'), plug = box.querySelector('.cab-p'), wire = cut.firstChild;
 const N = 600; let tab = [], len = 1, H = 1, tip = 0, last = 0, run = false, vis = false, still = false, packets = [];
 // offsets inside the section: transforms (the screens standing up, the section sliding away) don't count
 const at = e => { let x = 0, y = 0; while (e && e !== unit) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent } return { x, y } };

 // The cable only ever runs downwards, so how far down it is and how long it is map one to one (tab holds N points of it)
 function measure() {
  H = unit.offsetHeight; const first = at(cards[0].e), W = unit.offsetWidth, pts = [], stk = sec.querySelector('.stk');
  if (innerWidth <= 860) { // phones: down the left margin, with a dip to each screen
   const x = first.x + 9; pts.push([x, first.y - 6]);
   for (const c of cards) { const p = at(c.v), m = p.y + c.v.offsetHeight / 2; pts.push([x, m - 76], [p.x + 8, m], [x, m + 76]) }
   pts.push([x, H]);
  } else { // from the desk sticker to the top of each screen and out at its foot, crossing in the gaps
   const s = at(stk); pts.push([s.x + stk.offsetWidth * .5, s.y + stk.offsetHeight * .8]);
   for (const c of cards) { const p = at(c.v), x = p.x + c.v.offsetWidth / 2; pts.push([x, p.y + 24], [x, p.y + c.v.offsetHeight - 24]) }
   pts.push([W / 2, H]);
  }
  let d = 'M' + pts[0].join(' ');
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], m = (a[1] + b[1]) / 2; d += ` C${a[0]} ${m} ${b[0]} ${m} ${b[0]} ${b[1]}` }
  box.style.height = H + 'px'; paths.forEach(p => p.setAttribute('d', d)); len = paths[1].getTotalLength(); tab = [];
  for (let i = 0; i <= N; i++) { const p = paths[1].getPointAtLength(len * i / N); tab.push([p.x, p.y]) }
  for (const c of cards) { const p = at(c.v); c.y = p.y + c.v.offsetHeight * .3 }
  flow(); kick(true);
  // the yearly themes hang their lights here (season-kit.js hang): the uncovered layer, and the point at a part of the length
  sec._cable = { wire, at: f => { const p = point(len * f); return [p[0], p[1]] } }; sec.dispatchEvent(new Event('cabled'));
 }
 // Packets run the whole cable as plain transform animations, one every 420 px; the part not drawn yet hides them
 function flow() {
  packets.forEach(a => { a.cancel(); a.effect.target.remove() }); packets = []; if (still) return;
  const steps = tab.filter((_, i) => i % 5 === 0).map(p => ({ transform: `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0)` })), n = Math.max(1, Math.round(len / 420)), ms = len / .24;
  for (let i = 0; i < n; i++) { const b = document.createElement('b'); wire.append(b); const a = b.animate(steps, { duration: ms, iterations: Infinity, delay: -ms * i / n }); if (!vis) a.pause(); packets.push(a) }
 }
 const point = l => { const f = clamp(l / len) * N, i = Math.min(N - 1, f | 0), k = f - i, a = tab[i], b = tab[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3 - 90] };
 const lengthAt = y => { if (y <= tab[0][1]) return 0; let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; tab[m][1] <= y ? a = m : b = m } return Math.min(len, len * (a + clamp((y - tab[a][1]) / ((tab[b][1] - tab[a][1]) || 1))) / N) };

 // The drawn part is uncovered by two opposite shifts and the plug only moves: nothing is repainted
 function draw() {
  const l = still ? len : lengthAt(tip), e = point(l), up = e[1] - H;
  cut.style.transform = `translate3d(0,${up}px,0)`; wire.style.transform = `translate3d(0,${-up}px,0)`;
  plug.style.transform = `translate3d(${e[0]}px,${e[1]}px,0) rotate(${l > 2 ? e[2] : 0}deg)`;
  for (const c of cards) { const on = still || tip > c.y; if (on !== c.lit) { c.lit = on; c.e.classList.toggle('lit', on) } }
 }
 // the plug chases a line two thirds down the window; a long jump (a nav link) puts it there at once. The loop ends when it arrives
 const goal = () => innerHeight * .66 - sec.getBoundingClientRect().top;
 function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), g = goal(), gap = g - tip; last = now;
  tip = Math.abs(gap) < .5 || Math.abs(gap) > innerHeight * 2 ? g : tip + gap * (1 - Math.exp(-dt * 7));
  draw(); if (tip !== g && !document.hidden) requestAnimationFrame(frame); else run = false }
 const kick = force => { if (!tab.length || run) return; if (still) { draw(); return } if (!vis && !force) return; run = true; last = performance.now(); requestAnimationFrame(frame) };
 const power = () => { const was = still; still = reduce || lite(); if (tab.length && was !== still) flow(); kick(true) };

 new IntersectionObserver(([e]) => { vis = e.isIntersecting; packets.forEach(a => vis ? a.play() : a.pause()); if (vis) kick() }).observe(sec);
 addEventListener('scroll', () => kick(), { passive: true }); document.addEventListener('visibilitychange', () => kick());
 let q = 0; new ResizeObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; measure() }) }).observe(unit);
 onLevel(power); power(); measure();
}
