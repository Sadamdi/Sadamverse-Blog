// Voxel layer: one three.js canvas of small cubes, shared by three moments.
//  - intro: on the first page of a visit, after the boot log, the cubes fly in and spell SADAM, then the camera pushes through them (#m3i)
//  - scroll: the cubes regroup into each section's object while you scroll: the same objects as the stickers
//    beside the section titles (Sticker.astro). The object turns as the page scrolls, and
//    a drag on it (mouse or finger) spins it any way you like, all the way round, with a little momentum. Not on phones
//    (860 px and below): there it covered the text, so only the intro and the playground burst play
//  - leaving for the playground: the cubes burst out from where you clicked; the playground builds a cube from them while it loads
// It draws only while cubes move or the page scrolls, stops in hidden tabs, and main.js never loads it under reduced motion,
// on a weak device or on graphics level 1 (lite() in events/perf.js).
import * as THREE from 'three';
import { lite, on as onLevel } from './events/perf.js';
import { SHAPES } from './voxel-shapes.js';

const N = 420;
const cache = {}; const shape = k => cache[k] || (cache[k] = SHAPES[k]());

// colours for the intro while a yearly theme is on (season.js); afterwards every cube goes back to its teal
const PARTY = { newyear: [0xfacc15, 0xf472b6, 0x2dd4bf, 0x60a5fa, 0xfb923c], natal: [0xf8fafc, 0xe2e8f0, 0xf8fafc, 0xe11d48, 0x22c55e] };

export default function voxelFx({ reduce, theme }) {
 if (reduce || lite()) return null;
 const coarse = matchMedia('(pointer:coarse)').matches;
 // the scroll layer: wide screens show the object in the margin, narrower windows let it peek in the corner (see pick)
 const bgOK = true;
 const canvas = document.createElement('canvas'); canvas.className = 'm3-vx'; canvas.setAttribute('aria-hidden', 'true'); document.body.prepend(canvas);
 let renderer;
 try { renderer = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, alpha: true, powerPreference: 'low-power' }) } catch { canvas.remove(); return null }
 renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.25 : 1.5));
 const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, 1, .1, 300); cam.position.set(0, 0, 60);
 scene.add(new THREE.HemisphereLight(0xffffff, 0x1f3b37, 1.6)); const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(5, 9, 12); scene.add(sun);
 const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.86, .86, .86), new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
 mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false;
 const group = new THREE.Group(); group.add(mesh); scene.add(group);
 // every cube keeps its own teal shade, so a shape always reads as one family; flame and glass override it per shape
 const own = [], col = new THREE.Color(), PAL = [0x2dd4bf, 0x2dd4bf, 0x14b8a6, 0x0f766e, 0x5eead4];
 const paint = pal => { for (let i = 0; i < N; i++) { own[i] = new THREE.Color(pal[(i * 7 + (i >> 3)) % pal.length]); mesh.setColorAt(i, own[i]) } };
 const party = document.getElementById('m3i') && PARTY[theme], snow = party && theme === 'natal'; paint(party || PAL); // at Christmas the cubes come down like snow
 const OVR = [null, 0xf59e0b, 0xe7fdf8, 0x3a4048, 0x5b636d, 0xfacc15, 0xf1efe8, 0xa0703f, 0x0f1514, 0x2dd4bf, 0x0f766e].map(c => c == null ? null : new THREE.Color(c));
 const P = new Float32Array(N * 3), T = new Float32Array(N * 3), S = new Float32Array(N), ST = new Float32Array(N), K = new Float32Array(N), D = new Float64Array(N), AX = [];
 const rnd = (a, b) => a + Math.random() * (b - a);
 for (let i = 0; i < N; i++) { const u = rnd(0, 6.283), v = Math.acos(rnd(-1, 1)), r = rnd(30, 70); P[i * 3] = r * Math.sin(v) * Math.cos(u); P[i * 3 + 1] = r * Math.cos(v); P[i * 3 + 2] = r * Math.sin(v) * Math.sin(u) - 20; if (snow) { P[i * 3] = rnd(-34, 34); P[i * 3 + 1] = rnd(26, 70); P[i * 3 + 2] = rnd(-10, 14) } AX.push(new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize()); K[i] = rnd(3, 5.5) }
 const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v3 = new THREE.Vector3(), sc = new THREE.Vector3();
 // send the cubes to a shape; cubes the shape doesn't need shrink away where they are
 let order = [...Array(N).keys()];
 function morph(key, { delay = 0, wave = 0, rate = 1, burst = null } = {}) {
  const pts = key ? shape(key) : [], now = performance.now() / 1000;
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
  const xs = pts.length ? [Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0]))] : [0, 1];
  order.forEach((i, n) => { const p = pts[n]; K[i] = rnd(3, 5.5) * rate;
   if (p) { T[i * 3] = p[0]; T[i * 3 + 1] = p[1]; T[i * 3 + 2] = p[2]; ST[i] = 1; D[i] = now + delay + (wave ? (p[0] - xs[0]) / (xs[1] - xs[0] || 1) * wave : rnd(0, .25)); mesh.setColorAt(i, p[3] ? OVR[p[3]] : own[i]) }
   else if (burst) { T[i * 3] = burst.x + rnd(-40, 40); T[i * 3 + 1] = burst.y + rnd(-30, 30); T[i * 3 + 2] = rnd(20, 58); ST[i] = rnd(.4, 1.6); D[i] = now + rnd(0, .08); mesh.setColorAt(i, own[i]) }
   else { ST[i] = 0; D[i] = now + rnd(0, .3) } });
  mesh.instanceColor.needsUpdate = true; kick() }
 // put every cube at a point at once (for the burst, which starts from the click)
 function jump(x, y, z, s = 1) { for (let i = 0; i < N; i++) { P[i * 3] = x + rnd(-1.5, 1.5); P[i * 3 + 1] = y + rnd(-1.5, 1.5); P[i * 3 + 2] = z + rnd(-1.5, 1.5); S[i] = s } }

 // ---- layout: 'top' sits above the page for the intro and the burst, 'bg' sits behind the sections
 let mode = 'bg', vw = 1, vh = 1, visH = 1, visW = 1;
 const size = () => { vw = innerWidth; vh = innerHeight; renderer.setSize(vw, vh, false); cam.aspect = vw / vh; cam.updateProjectionMatrix(); visH = 2 * 60 * Math.tan(THREE.MathUtils.degToRad(17.5)); visW = visH * cam.aspect; place(); if (narrow() && mode === 'bg' && canvas.classList.contains('on')) { key = null; canvas.classList.remove('on'); grab.hidden = true } kick() };
 const narrow = () => vw <= 860;
 let key = null, prog = 0, lean = 0;
 // hand spin: uy/ux are the turns added by dragging, vy/vx their speed after the finger lets go (radians per second)
 let uy = 0, ux = 0, vy = 0, vx = 0, drag = false;
 // the object sits under a fixed canvas that lets clicks through, so a small handle over it takes the drag
 const grab = document.createElement('div'); grab.className = 'vx-grab'; grab.setAttribute('aria-hidden', 'true'); grab.hidden = true; document.body.appendChild(grab);
 // the shape stands in the free margin beside the content on wide screens. Without a margin (phones, narrow windows)
 // the same figure peeks in at the bottom-right corner when a new section arrives, then fades out (see pick)
 const wide = () => (vw - Math.min(1200, vw - 48)) / 2 >= 150;
 function place() {
  if (mode === 'top') return;
  const gut = (vw - Math.min(1200, vw - 48)) / 2, k = visH / vh;
  let px, cx, cy;
  if (wide()) { px = Math.min(210, gut * .72); cx = vw - gut / 2; cy = Math.max(84 + px * .75, vh * .6 - (key === 'rocket' ? prog * vh * .8 : 0)) }
  else { px = narrow() ? 70 : 96; cx = vw - px * .72 - 12; cy = vh - px * .8 - (narrow() ? 20 : 28) }
  group.visible = true;
  group.scale.setScalar(px * k / 14); group.position.set((cx - vw / 2) * k, (vh / 2 - cy) * k, 0);
  const on = canvas.classList.contains('on') && mode === 'bg'; if (grab.hidden === on) grab.hidden = !on;
  if (on) { const g = px * 1.25; grab.style.cssText = `left:${cx - g / 2}px;top:${cy - g / 2}px;width:${g}px;height:${g}px` } }
 // every object starts from a three-quarter view; the scroll and the hand turn it from there
 const ISO_X = .52, ISO_Y = -.72;
 const setMode = m => { mode = m; group.visible = true; canvas.classList.toggle('top', m === 'top'); if (m === 'top') grab.hidden = true; if (m === 'bg') { group.rotation.set(ISO_X, ISO_Y, 0); place() } };

 // ---- frame loop: runs only while something moves
 let running = false, last = 0, moving = true, until = 0, onFrame = null;
 const kick = (ms = 0) => { until = Math.max(until, performance.now() + ms); if (!running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame) } };
 function frame(nowMs) {
  const dt = Math.min(.05, (nowMs - last) / 1000), now = nowMs / 1000; last = nowMs; moving = false;
  for (let i = 0; i < N; i++) {
   const o = i * 3;
   if (now >= D[i]) { const a = 1 - Math.exp(-dt * K[i]); for (let k = 0; k < 3; k++) P[o + k] += (T[o + k] - P[o + k]) * a; S[i] += (ST[i] - S[i]) * a }
   const dx = T[o] - P[o], dy = T[o + 1] - P[o + 1], dz = T[o + 2] - P[o + 2], dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
   if (dist > .01 || Math.abs(ST[i] - S[i]) > .004) moving = true;
   q.setFromAxisAngle(AX[i], Math.min(dist, 40) * .12); v3.set(P[o], P[o + 1], P[o + 2]); sc.setScalar(Math.max(S[i], 0)); m4.compose(v3, q, sc); mesh.setMatrixAt(i, m4) }
  mesh.instanceMatrix.needsUpdate = true;
  if (onFrame) onFrame(now, dt);
  if (mode === 'bg') { lean += (0 - lean) * (1 - Math.exp(-dt * 4));
   if (!drag && (Math.abs(vy) + Math.abs(vx)) > .02) { uy += vy * dt; ux += vx * dt; const f = Math.exp(-dt * 2.2); vy *= f; vx *= f; moving = true }
   group.rotation.y = ISO_Y + scrollY * .0022 + uy + (key === 'rocket' ? prog * 2 : 0); group.rotation.x = ISO_X + lean + ux; place() }
  renderer.render(scene, cam);
  if (moving || onFrame || nowMs < until) requestAnimationFrame(frame); else running = false }
 addEventListener('resize', size); size();
 document.addEventListener('visibilitychange', () => { if (!document.hidden) kick() });

 // ---- scroll layer: the section across the middle of the screen picks the shape; the hero and the footer city have their own scenes
 const SEC = { stats: 'chart', skills: 'rack', work: 'desk', more: 'floppy', resume: 'printer', contact: 'mail', playground: 'rocket' };
 let active = null, intro = !!document.getElementById('m3i');
 let peekT = 0;
 const pick = id => { active = id; if (intro || mode !== 'bg' || !bgOK || lite()) return; const k = narrow() ? null : SEC[id] || null;
  if (wide()) { clearTimeout(peekT); canvas.classList.toggle('on', !!k); if (k && k !== key) { key = k; morph(k) } else if (!k) kick(700); return }
  // no margin: show the new shape for a moment, then let it fade and the loop stop. It never covers a title: if one sits
  // in the corner right now the figure waits for the next section
  if (k && k !== key && overText()) return;
  if (!k || k === key) { if (!k) { key = null; canvas.classList.remove('on'); kick(700) } return }
  key = k; morph(k); canvas.classList.add('on'); clearTimeout(peekT); peekT = setTimeout(() => { if (mode === 'bg') { canvas.classList.remove('on'); kick(700) } }, 2600) };
 // level 1 picked while the page is open: the figure leaves and stays away until another level is picked
 onLevel(() => { if (mode !== 'bg' || intro) return; if (lite()) { clearTimeout(peekT); key = null; canvas.classList.remove('on'); grab.hidden = true; kick(700) } else if (active) pick(active) });
 // the corner the peeking figure uses on phones, and whether any title's text lines are in it
 const TXT = [...document.querySelectorAll('main h2, section h2, .kicker, .work h3')], rg = document.createRange();
 const overText = () => { const px = narrow() ? 70 : 96, cx = vw - px * .72 - 12, cy = vh - px * .8 - (narrow() ? 20 : 28), h = px * .62, b = [cx - h, cy - h, cx + h, cy + h];
  return TXT.some(el => { const r = el.getBoundingClientRect(); if (r.bottom < b[1] || r.top > b[3]) return false; rg.selectNodeContents(el); return [...rg.getClientRects()].some(q => q.right > b[0] && q.left < b[2] && q.bottom > b[1] && q.top < b[3]) }) };
 if (bgOK) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) pick(e.target.id || 'ft') }), { rootMargin: '-50% 0px -50% 0px' });
  ['top', ...Object.keys(SEC)].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el) });
  const ft = document.querySelector('.ft'); if (ft) io.observe(ft);
  let ly = scrollY; addEventListener('scroll', () => { if (mode !== 'bg' || !canvas.classList.contains('on')) return;
   if (!wide() && overText()) { clearTimeout(peekT); canvas.classList.remove('on'); kick(700); return } const dy = scrollY - ly; ly = scrollY; lean = Math.max(-.25, Math.min(.25, lean + dy * .0015));
   if (key === 'rocket') { const pg = document.getElementById('playground'), r = pg && pg.getBoundingClientRect(); prog = active === 'playground' && r ? Math.min(1, Math.max(0, (vh * .5 - r.top) / r.height)) : 0 }
   kick(250) }, { passive: true }) }

 // ---- hand spin: drag the object to turn it round any axis; it keeps turning a moment after you let go
 if (bgOK) {
  let lx = 0, lyp = 0, lt = 0;
  grab.addEventListener('pointerdown', e => { if (mode !== 'bg') return; drag = true; vy = vx = 0; lx = e.clientX; lyp = e.clientY; lt = performance.now(); clearTimeout(peekT); grab.classList.add('dg'); try { grab.setPointerCapture(e.pointerId) } catch {} e.preventDefault(); kick() });
  grab.addEventListener('pointermove', e => { if (!drag) return; const now = performance.now(), dt = Math.max(8, now - lt) / 1000, dx = (e.clientX - lx) * .014, dy = (e.clientY - lyp) * .014;
   uy += dx; ux += dy; vy = vy * .5 + dx / dt * .5; vx = vx * .5 + dy / dt * .5; lx = e.clientX; lyp = e.clientY; lt = now; kick(120) });
  const up = () => { if (!drag) return; drag = false; grab.classList.remove('dg'); if (performance.now() - lt > 90) vy = vx = 0;
   vy = Math.max(-14, Math.min(14, vy)); vx = Math.max(-14, Math.min(14, vx)); kick(300);
   // phones: the figure in the corner goes away a little after the hand lets go, like after a section change
   if (!wide()) { clearTimeout(peekT); peekT = setTimeout(() => { if (mode === 'bg') { canvas.classList.remove('on'); kick(700) } }, 2600) } };
  grab.addEventListener('pointerup', up); grab.addEventListener('pointercancel', up); grab.addEventListener('lostpointercapture', up);
 }

 // ---- intro: the boot log (Intro.astro) types first, then SADAM in cubes, then the camera flies through the letters into the page
 function runIntro() {
  const ov = document.getElementById('m3i'); if (!ov) return;
  // the log started when the overlay came on screen (window.__m3at); the cubes wait until it has typed out
  const bootEnd = (window.__m3at || performance.now()) + (window.__m3boot || 0);
  let t0 = 0, push = null, done = false, started = false;
  const begin = () => { started = true; t0 = performance.now() / 1000;
   setMode('top'); canvas.classList.add('on'); group.position.set(0, 0, 0); group.rotation.set(0, 0, 0);
   const s = Math.min(visW * .8 / 58, visH * .3 / 14); group.scale.setScalar(s);
   ov.classList.add('m3go'); morph('text', snow ? { delay: .02, wave: .35, rate: .8 } : { delay: .05, wave: .55 }) };
  const finish = () => { if (done) return; done = true; onFrame = null; ov.remove(); document.documentElement.classList.remove('m3i-on'); cam.position.z = 60;
   const h1 = document.getElementById('h1'), r = h1 && h1.getBoundingClientRect(), land = !(push && push.skip) && r && r.width && r.bottom > 0 && r.top < vh;
   const end = () => { for (let i = 0; i < N; i++)S[i] = ST[i] = 0; if (party) paint(PAL); intro = false; canvas.classList.remove('on'); setMode('bg'); dispatchEvent(new Event('m3-intro')); if (active) pick(active); kick() };
   if (!land) return end();
   // the letters land on the name: the cubes burst out of the heading as it lights up
   h1.classList.add('m3land'); setTimeout(() => h1.classList.remove('m3land'), 1300);
   const x = r.left + r.width / 2, y = r.top + r.height / 2, wx = (x / vw - .5) * visW, wy = (.5 - y / vh) * visH;
   group.position.set(0, 0, 0); group.rotation.set(0, 0, 0); group.scale.setScalar(1); jump(wx, wy, 0, .2); morph(null, { burst: { x: wx, y: wy }, rate: .55 }); kick(); setTimeout(end, 520) };
  // a tap during the log skips straight to the page; a tap once the cubes are up flies through them fast
  const go = (fast) => { if (push) return; ov.classList.add('out'); if (!started) { push = { skip: 1 }; setTimeout(finish, 460); return } push = { t: performance.now() / 1000, d: fast ? .45 : .8 } };
  onFrame = now => { if (push && push.skip) return;
   if (!started) { if (now * 1000 >= bootEnd) begin(); return }
   const t = now - t0; if (!push && t > 1.55) go(false);
   if (push) { const p = Math.min(1, (now - push.t) / push.d), e = p * p * p; cam.position.z = 60 - e * 66; if (p >= 1) finish() }
   else { group.rotation.y = Math.sin(t * 1.3) * .08; group.rotation.x = Math.sin(t * .9) * .05 } };
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => go(true), { once: true, passive: true }));
  kick() }
 // start only once the page is on screen (Intro.astro's helper), so a prerendered page or a background tab doesn't play it unseen
 const start = () => { if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 400))]).then(runIntro); else runIntro() };
 if (intro) (window.__m3shown || (f => f()))(start)

 let leaveT = 0;
 // ---- leaving for the playground (nav link, teaser or the monitor dive): the cubes burst out of the click
 addEventListener('sv-leave', e => {
  const { x, y } = e.detail || { x: vw / 2, y: vh / 2 }; setMode('top'); canvas.classList.add('on');
  group.position.set(0, 0, 0); group.rotation.set(0, 0, 0); group.scale.setScalar(1); onFrame = null;
  const wx = (x / vw - .5) * visW, wy = (.5 - y / vh) * visH; jump(wx, wy, 0, .2); morph(null, { burst: { x: wx, y: wy }, rate: .55 }); clearTimeout(leaveT); leaveT = setTimeout(() => canvas.classList.remove('on'), 400) });
 addEventListener('pageshow', e => { if (e.persisted && mode === 'top') { clearTimeout(leaveT); canvas.classList.remove('on'); for (let i = 0; i < N; i++)S[i] = ST[i] = 0; setMode('bg'); key = null; kick(100) } });
 return { morph, setMode, kick, group, frame: f => { onFrame = f; kick() } };
}

// ---- the way back to the portfolio: the same burst as the way in
export function leave({ reduce, x, y }) {
 if (reduce || !voxelFx({ reduce })) return;
 const cv = document.querySelector('.m3-vx'); cv.classList.add('pg');
 dispatchEvent(new CustomEvent('sv-leave', { detail: { x, y } }));
}

// ---- the playground's loading screen: cubes gather into a spinning cube, then blow apart as the room appears
export function arrive({ reduce, screen }) {
 if (reduce || !screen) return;
 const fx = voxelFx({ reduce }); if (!fx) return;
 const cv = document.querySelector('.m3-vx'); cv.classList.add('top', 'on', 'pg');
 fx.setMode('top'); fx.group.scale.setScalar(1.3); fx.morph('cube', { rate: .9 });
 fx.frame((now, dt) => { fx.group.rotation.y += dt * .9; fx.group.rotation.x = .5 + Math.sin(now) * .1 });
 const off = () => { fx.frame(null); fx.morph(null, { burst: { x: 0, y: 0 }, rate: .7 }); cv.classList.remove('on'); setTimeout(() => cv.remove(), 1200) };
 new MutationObserver((_, o) => { if (screen.classList.contains('done')) { o.disconnect(); off() } }).observe(screen, { attributes: true, attributeFilter: ['class'] });
 if (screen.classList.contains('done')) off();
}
