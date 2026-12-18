// One world's landscape (the Moon or Mars): a sky, three layers of ground that move at different speeds when the
// camera pans, and the base. Drawn in world units (380 tall) and scaled to the footer frame, like the city street.
import { GY, ASTRO, LANDER, DOME, PANEL, FLAG, HAB, DISH, layers } from './art.js';

export const W = 2400; // a world is about three screens wide
const H = 380;
export const BASE = { moon: 1080, mars: 1080 }; // where the base stands, and where the camera starts

export default function scene(host, { w, worlds, onBack }) {
  const el = document.createElement('div');
  el.className = 'wl-scn';
  el.dataset.w = w;
  const L = layers(w, W), n = Math.max(1, worlds[w] || 1), b = BASE[w];
  const at = (x, html, cls = '') => `<div class="wl-o ${cls}" style="left:${x}px">${html}</div>`;
  const base = w === 'moon'
    ? at(b - 110, LANDER(), 'wl-ldr') + at(b - 20, DOME, 'wl-dome') + Array.from({ length: Math.min(n, 4) }, (_, i) => at(b + 84 + i * 30, PANEL, 'wl-pnl')).join('') + at(b + 210, FLAG)
    : at(b - 110, LANDER('#a0522d'), 'wl-ldr') + at(b - 20, HAB, 'wl-hab') + at(b + 96, DISH) + at(b + 150, FLAG);
  el.innerHTML = `<div class="wl-v">
<div class="wl-sk"><i class="wl-sun"></i><i class="wl-planet"></i></div>
<div class="wl-ly wl-l3">${L.l3}</div><div class="wl-ly wl-l2">${L.l2}</div>
<div class="wl-ly wl-l1">${L.l1}${base}<div class="wl-me" style="transform:translateX(${b - 40}px)">${ASTRO}</div></div>
</div>
<div class="wl-hud"><span class="wl-tag">${w === 'moon' ? '🌕 Moon · luna-1' : '🔴 Mars · mars-1'}<small>${n} crew${n > 1 ? 's' : ''} landed</small></span>
<button type="button" class="wl-back">🏙️ back to the city</button></div>`;
  host.appendChild(el);
  const v = el.querySelector('.wl-v'), ly = [...el.querySelectorAll('.wl-ly')], F = [.3, .6, 1];
  let k = 1, vw = 1000, cam = b;
  // the camera: x is the world unit at the centre of the frame; far layers move less
  function fit() {
    k = (host.clientHeight || 300) / H; vw = (host.clientWidth || 800) / k;
    v.style.width = vw + 'px'; v.style.transform = `scale(${k})`;
    look(cam);
  }
  function look(x) {
    cam = Math.max(vw / 2, Math.min(W - vw / 2, x));
    ly.forEach((l, i) => l.style.transform = `translateX(${(-(cam - vw / 2) * F[i]).toFixed(1)}px)`);
  }
  const ro = new ResizeObserver(fit); ro.observe(host); fit();
  el.querySelector('.wl-back').onclick = () => onBack && onBack();
  // l1 is the ground layer that objects stand on (world units, left = x); me is the astronaut
  return { el, look, cam: () => cam, k: () => k, vw: () => vw, l1: el.querySelector('.wl-l1'), me: el.querySelector('.wl-me'), b, w,
    destroy() { ro.disconnect(); el.remove() } };
}
export { GY };
