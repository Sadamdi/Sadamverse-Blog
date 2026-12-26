// The special days of April to June: April Fools, Songkran, Earth Day, Vesak, the Islamic new year and World Music Day. Each
// has a sticker, something on the desk, a small game and a scene in the city. season.js loads this file on those days only.
import { say, sfx } from '../sfx.js';
import { shape, sticker, hang, onDesk, withHero, still, sign, stampText, saved, rowBtn, shelf, turn } from '../season-kit.js';
import { keep, wear, timers, hudBtn, onTap, roofs, release, dayCity, tinted } from '../season-city.js';
import lanterns from '../lanterns.js';

const year = c => c.season.date.slice(0, 4);
const done = st => st ? ' ' + st[0].toUpperCase() + st.slice(1) + '.' : '';
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e };

// ==================== April Fools ====================
const DUCK = shape((add, box) => {
  box(-4, 0, -3, 9, 4, 7, '#facc15'); box(-3, 4, -2, 7, 1, 5, '#facc15'); box(-5, 3, -1, 1, 3, 3, '#facc15'); box(1, 4, -2, 5, 5, 5, '#fde047'); box(2, 9, -1, 3, 1, 3, '#fde047');
  box(6, 5, -1, 2, 1, 3, '#f97316'); add(5, 7, 2, '#111827'); add(5, 7, -2, '#111827'); add(4, 7, 3, '#111827'); box(-3, 1, 4, 4, 2, 1, '#eab308'); box(-3, 1, -4, 4, 2, 1, '#eab308');
});
const DUCKS = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 26'><path d='M2 13h4v3h12v-3h2V9h-3V3h2V1h7v2h2v10h-1v7h-3v3H6v-3H3v-3H2z' fill='%23facc15'/><path d='M27 7h3v3h-3z' fill='%23f97316'/><path d='M23 5h2v2h-2z' fill='%23111827'/><path d='M8 14h8v4H8z' fill='%23eab308'/></svg>";
// the desk hangs upside down until somebody taps it (or uses the button); the picture that stands in for the 3D desk too.
// And a button that only wants to be left alone: it is a copy, the page's own buttons never move
const CATCH = [['Free coins, one click', 'Just press the button.', 'There were never any free coins.'], ['A peeled banana', 'One click and it is yours.', 'It was a drawing of a banana.'], ['Open the box', 'Nothing can jump out. Promise.', 'The spring was on the button all along.'],
  ['Turn it over', 'There is a fish on the back of this page. Press to look.', 'The fish is on your back, not on the page.'], ['Stop the snow', 'One click and it falls down again.', 'It stops by itself, tomorrow.']];
function fools(c) {
  const s = saved('aprilfools-' + year(c), c, { up: 0 }), offs = [], cv = document.getElementById('scene'), hero = document.querySelector('.hero');
  if (!s.v.up && cv && hero) {
    const b = rowBtn('so-ub', '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 9h22v3H3zM5 12h3v11H5zM20 12h3v11h-3z" fill="currentColor" transform="rotate(180 14 15)"/><path d="M14 2l5 5h-3v5h-4V7H9z" fill="#f97316"/></svg>', 'Turn the desk the right way up'); cv.classList.add('so-flip');
    const up = () => { cv.classList.remove('so-flip'); s.v.up = 1; s.save(); say(sfx.toggle); if (b) { sign(b, 'april fools', 3000); b.remove() } hero.removeEventListener('pointerdown', tap, true) };
    const tap = e => { if (e.button > 0 || e.target.closest('a,button,.copy,.legend')) return; e.stopPropagation(); up() };
    if (b) b.onclick = up; hero.addEventListener('pointerdown', tap, true);
    offs.push(() => { cv.classList.remove('so-flip'); hero.removeEventListener('pointerdown', tap, true); if (b) b.remove() });
  }
  const trick = turn(c, CATCH), p = shelf('so-run', trick[0], `<p role="status">${trick[1]}</p><div><button type="button">${turn(c, ['Claim now', 'Take it', 'Open', 'Turn over', 'Stop'])}</button></div>`);
  if (p) {
    const b = p.querySelector('button'), msg = p.querySelector('p'), SAY = ['Almost.', 'So close.', 'It saw you coming.', 'Try from the other side.', 'It is getting tired.', 'One more.']; let n = 0, last = 0;
    const away = () => { const now = performance.now(); if (now - last < 260) return; last = now; n++; b.style.left = [62, 8, 70, 30, 74, 4][(n + c.edition - 1) % 6] + '%'; b.style.top = [62, 8, 34, 66, 6, 46][(n + c.edition - 1) % 6] + 'px'; msg.textContent = SAY[Math.min(n, SAY.length) - 1]; say(sfx.click) };
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && n < 6) away() });
    b.onclick = () => { if (n < 6) return away(); if (b.disabled) return; b.disabled = true; b.textContent = 'fine, you win'; say(sfx.open); msg.textContent = `Caught. ${trick[2]}` + done(stampText(c.finish())) };
    offs.push(() => p.remove());
  }
  return () => offs.forEach(f => f());
}
// ducks instead of satellites, and everyone walks backwards
function duckCity(c) {
  const K = c.city, T = timers(K); c.el.classList.add('so-ducks'); let n = 0;
  const fly = () => { if (still(c) || K.paused() || K.life() < 3) return; const d = K.act('so-duck', '', -60, 215); if (!n++) K.log('🦆 tracking: one of the satellites is a duck'); K.move(d, K.wd.clientWidth + 60, 60).then(() => d.remove()).catch(() => d.remove()) };
  T.later(fly, 6000); T.every(fly, 40e3); return () => { T.stop(); c.el.classList.remove('so-ducks'); c.el.querySelectorAll('.so-duck').forEach(e => e.remove()) };
}
const backwards = wear(p => { p.classList.add('so-back') });

// ==================== Songkran ====================
const DROP = '#38bdf8';
const BUCKET = shape((add, box) => { for (let y = 0; y < 7; y++) { const r = 3 + (y > 3 ? 1 : 0); for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const q = x * x + z * z; if (q <= r * r + 1 && (y === 0 || q >= (r - 1) * (r - 1))) add(x, y, z, y === 5 ? '#fde047' : '#ec4899'); else if (y === 5 && q < (r - 1) * (r - 1)) add(x, y, z, '#7dd3fc') } } box(-4, 7, 0, 1, 3, 1, '#9ca3af'); box(4, 7, 0, 1, 3, 1, '#9ca3af'); box(-3, 10, 0, 7, 1, 1, '#9ca3af'); box(0, 7, 2, 1, 2, 1, DROP); box(2, 9, -1, 1, 1, 1, DROP) });
// drops on the hero's monitor and the same wet glass under the terminal: wipe it by hand, or a strip at a time from the keyboard
function wipe(c) {
  const X = 14, Y = 5, seen = new Set(), p = shelf('so-wet', 'Someone splashed the monitor', `<p role="status">Wipe it dry. From the keyboard: Enter.</p><canvas tabindex="0" role="button" aria-label="Wipe a strip of the wet monitor"></canvas>`); if (!p) return;
  const cv = p.querySelector('canvas'), g = cv.getContext('2d'), msg = p.querySelector('p'); let W = 0, H = 0, over = false, hero = null; const dry = () => seen.size / (X * Y);
  const drops = Array.from({ length: 46 }, () => [c.random(), c.random(), 3 + c.random() * 8]);
  function wet() {
    W = cv.clientWidth; H = cv.clientHeight; if (!W) return; const r = Math.min(devicePixelRatio || 1, 2); cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#7dd3fc88'; g.fillRect(0, 0, W, H); for (const [x, y, s] of drops) { g.fillStyle = '#e0f2fe'; g.fillRect(x * W, y * H, s, s * 1.5); g.fillStyle = '#38bdf8'; g.fillRect(x * W, y * H + s, s, s * .5) }
    g.globalCompositeOperation = 'destination-out'; for (const k of seen) g.fillRect((k % X) * W / X - 1, Math.floor(k / X) * H / Y - 1, W / X + 2, H / Y + 2);
  }
  function rub(x, y, r = 24) {
    if (over) return; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    for (let i = 0; i < X; i++) for (let j = 0; j < Y; j++) if (Math.hypot((i + .5) * W / X - x, (j + .5) * H / Y - y) < r + 8) seen.add(j * X + i); after();
  }
  function after() { if (hero) hero.draw(); if (dry() < .92) { if (seen.size % 7 === 0) msg.textContent = `${Math.round(dry() * 100)}% dry`; return } over = true; g.clearRect(0, 0, W, H); for (let i = 0; i < X * Y; i++) seen.add(i); if (hero) hero.draw(); say(sfx.open); msg.textContent = 'Dry again. The keyboard is another story.' + done(stampText(c.finish())) }
  const at = e => { const r = cv.getBoundingClientRect(); rub(e.clientX - r.left, e.clientY - r.top) };
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.pressure > 0) at(e) }); cv.addEventListener('pointerdown', at);
  cv.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (over) return; const i = [...Array(X).keys()].find(i => [...Array(Y).keys()].some(j => !seen.has(j * X + i))); for (let d = 0; d < 2; d++) for (let j = 0; j < Y; j++) if (i + d < X) seen.add(j * X + i + d); wet(); after() });
  const ro = new ResizeObserver(() => { if (!over) wet() }); ro.observe(cv); wet();
  const off = withHero(H2 => {
    if (H2.screen) return () => {}; hero = H2; // a big theme that has the monitor keeps it
    const f = H2.screen = (g2, w, h) => { const left = drops.slice(0, Math.ceil(drops.length * (1 - dry()))); for (const [x, y, s] of left) { g2.fillStyle = '#7dd3fccc'; g2.fillRect(x * w, y * h, s * 2.6, s * 4); g2.fillStyle = '#e0f2fe'; g2.fillRect(x * w + 3, y * h + 3, s * .8, s * 1.4) } };
    H2.draw(); return () => { if (H2.screen === f) { H2.screen = null; H2.draw() } };
  })(c);
  return () => { ro.disconnect(); off(); p.remove() };
}
// a water fight on the main road, and buckets that run dry
function waterCity(c) {
  const K = c.city, T = timers(K), NEED = 5, all = []; let wait = [], n = 0;
  const splash = p => { if (still(c)) return; for (let i = 0; i < 7; i++) { const e = K.act('so-dr', '', p._x + 10, 58); e.animate([{ translate: '0 0', opacity: 1 }, { translate: `${20 + i * 7}px ${-16 - (i % 3) * 8}px`, offset: .5 }, { translate: `${36 + i * 11}px 22px`, opacity: .2 }], { duration: 620 + i * 30, easing: 'ease-out' }).onfinish = () => e.remove() } };
  const off = keep(() => {
    if (K.life() < 3 || K.paused()) return; wait = wait.filter(p => p.isConnected);
    if (n < NEED && wait.length < 3) { const p = K.ped(K.X([230, 430, 560, 700, 820][(n + wait.length) % 5])); p.classList.add('so-w', 'szc-t'); const e = document.createElement('i'); e.className = 'so-b'; p.append(e); wait.push(p); all.push(p); K.say(p, '🪣?', 1e6) }
  }, 2000);
  T.every(() => { const l = [...K.wd.querySelectorAll('.ac.ped:not(.so-w)')]; if (l.length) { const p = l[Math.random() * l.length | 0]; K.say(p, '💦', 900); splash(p) } }, 2600);
  function fill(p) {
    if (n >= NEED) { n = 0; K.log('💦 empty again, that was quick'); return } if (!p) return K.log('💦 the buckets come out once the main road is busy'); n++; wait = wait.filter(x => x !== p); K.snd('water', .5); p.classList.remove('szc-t', 'so-w'); p.querySelectorAll('.bub').forEach(b => b.remove()); p.querySelector('.so-b').classList.add('on'); K.say(p, '💦', 1300); splash(p);
    T.later(() => K.move(p, -40, 60).then(() => p.remove()).catch(() => p.remove()), 1800); if (n < NEED) return K.log(`💦 ${n} of ${NEED} buckets filled`); const st = stampText(c.finish()); K.snd('cheer'); K.log(`💦 five full buckets, and nobody on the main road is dry${st ? ' · 📮 ' + st : ''}`, DROP);
  }
  const b = hudBtn(c, 'so-hb', '🪣', 'Fill a bucket', () => fill(wait[0])), t = onTap(c, '.so-w', fill);
  return () => { T.stop(); off(); t(); b.remove(); all.forEach(p => p.remove()) };
}
const wetPeople = wear((p, n) => { p.style.setProperty('--c', ['#38bdf8', '#f472b6', '#facc15'][n % 3]); return el('i', 'so-gun') });

// ==================== Earth Day ====================
const SPROUT = shape((add, box) => { box(-3, 0, -3, 7, 4, 7, '#b45309'); box(-4, 4, -4, 9, 1, 9, '#92400e'); box(-3, 5, -3, 7, 1, 7, '#422006'); box(0, 6, 0, 1, 6, 1, '#16a34a'); box(1, 9, 0, 3, 1, 2, '#4ade80'); box(3, 10, 0, 2, 1, 2, '#4ade80'); box(-3, 11, -1, 3, 1, 2, '#22c55e'); box(-4, 12, -1, 2, 1, 2, '#22c55e') });
const STAGE = ['<path d="M38 62h4v6h-4z" fill="#a16207"/>', '<path d="M39 52h3v16h-3z" fill="#16a34a"/><path d="M42 52h8v4h-8z" fill="#4ade80"/>', '<path d="M39 40h3v28h-3z" fill="#16a34a"/><path d="M42 48h11v5H42zM28 54h11v5H28z" fill="#4ade80"/>', '<path d="M39 26h3v42h-3z" fill="#16a34a"/><path d="M42 44h13v6H42zM25 50h14v6H25zM42 30h9v5h-9z" fill="#4ade80"/>', '<path d="M39 22h3v46h-3z" fill="#16a34a"/><path d="M42 44h14v6H42zM24 50h15v6H24z" fill="#4ade80"/><path d="M34 14h13v14H34z" fill="#86efac"/>', '<path d="M39 22h3v46h-3z" fill="#16a34a"/><path d="M42 44h14v6H42zM24 50h15v6H24z" fill="#4ade80"/><path d="M28 10h8v8h-8zM45 10h8v8h-8zM28 24h8v8h-8zM45 24h8v8h-8zM36 5h9v9h-9zM36 28h9v8h-9z" fill="#f9a8d4"/><path d="M36 14h9v14h-9z" fill="#facc15"/>'];
// a seedling at the edge of the page grows with the scroll; the pot under the terminal is watered until it flowers
function grow(c) {
  const v = el('div', 'so-vine', '<i></i>'); v.setAttribute('aria-hidden', 'true'); document.body.append(v); const s = saved('earthday-' + year(c), c, { n: 0 });
  const fit = () => { const m = document.documentElement.scrollHeight - innerHeight; v.style.setProperty('--g', still(c) ? 1 : Math.min(1, .04 + scrollY / Math.max(1, m)).toFixed(3)) }; fit(); addEventListener('scroll', fit, { passive: true });
  const p = shelf('so-pot', 'Grow something', '<p role="status"></p><div><svg viewBox="0 0 80 100" aria-hidden="true"><g></g><path d="M22 68h36v7H22z" fill="#92400e"/><path d="M25 75h30l-4 23H29z" fill="#b45309"/></svg><button type="button">Water it</button></div>');
  if (p) {
    const b = p.querySelector('button'), msg = p.querySelector('p'), TXT = ['One seed, dry soil.', 'Something green.', 'Two leaves.', 'It leans towards the monitor.', 'A bud.', turn(c, ['It flowers.', 'It flowers, and the first bee is already here.', 'It flowers, on nothing but sun.', 'It flowers in the front basket of a bicycle.', 'It flowers by the river.'])];
    const show = st => { const n = s.v.n; const f = p.querySelector('g'); f.innerHTML = STAGE[n]; f.style.filter = n === 5 ? `hue-rotate(${(c.edition - 1) * 62}deg)` : ''; msg.textContent = TXT[n] + done(st); v.classList.toggle('bloom', n === 5); b.disabled = n === 5 }; show('');
    b.onclick = () => { if (s.v.n >= 5) return; s.v.n++; s.save(); say(sfx.paper); show(s.v.n === 5 ? stampText(c.finish()) : '') };
  }
  return () => { removeEventListener('scroll', fit); v.remove(); if (p) p.remove() };
}
const TREE = '<svg viewBox="0 0 26 34" width="26" height="34" aria-hidden="true"><path d="M11 20h4v14h-4z" fill="#92400e"/><path d="M5 6h16v14H5z" fill="#16a34a"/><path d="M8 1h10v6H8zM2 10h4v7H2zM20 10h4v7h-4z" fill="#22c55e"/><path d="M8 8h4v4H8zM15 13h4v4h-4z" fill="#4ade80"/></svg>';
function plant(c) {
  const K = c.city, NEED = 5; let n = 0; const mine = []; c.el.classList.add('so-green'); K.log('🌱 earth day · wind and solar run at full power');
  function put(b) {
    if (!b) return K.log('🌱 the trees need a roof first'); if (b.querySelector('.so-tree')) { const o = roofs(K).find(x => !x.querySelector('.so-tree')); if (!o) return K.log('🌳 every roof has its tree'); b = o }
    const e = el('b', 'so-tree', TREE); b.append(e); mine.push(e); n++; K.snd('chime'); if (n < NEED) return K.log(`🌱 ${n} of ${NEED} roofs have a tree`);
    if (n > NEED) return K.log('🌳 one more roof turns green'); const st = stampText(c.finish()); K.snd('cheer'); K.log(`🌳 five green roofs, and the server room is two degrees cooler${st ? ' · 📮 ' + st : ''}`, '#22c55e');
  }
  // small stages have fewer than five roofs: then every roof that stands is enough
  const go = b => { put(b); const l = roofs(K); if (n && n < NEED && l.length && l.every(x => x.querySelector('.so-tree'))) { n = NEED - 1; const e = l[l.length - 1].querySelector('.so-tree'); e.remove(); put(l[l.length - 1]) } };
  const b = hudBtn(c, 'so-eb', '🌱', 'Plant a tree on a roof', () => go(roofs(K).find(x => !x.querySelector('.so-tree')) || roofs(K)[0])), t = onTap(c, '.bld.door-on:not(.far)', go);
  return () => { t(); b.remove(); mine.forEach(e => e.remove()); c.el.classList.remove('so-green') };
}
const leafy = wear((p, n) => { p.style.setProperty('--c', n % 2 ? '#22c55e' : '#0ea5e9'); return el('i', 'so-leaf') });

// ==================== Vesak ====================
const LOTUS = shape((add, box) => { box(-1, 1, -1, 3, 4, 3, '#fde68a'); [[-4, 0, '#f472b6'], [4, 0, '#f472b6'], [0, -4, '#f9a8d4'], [0, 4, '#f9a8d4']].forEach(([x, z, k]) => { box(x - 1, 1, z - 1, 3, 3, 3, k); add(x + Math.sign(x), 4, z + Math.sign(z), k) }); [[-3, -3], [3, -3], [-3, 3], [3, 3]].forEach(([x, z]) => box(x - 1, 0, z - 1, 2, 3, 2, '#ec4899')); box(-5, 0, -5, 11, 1, 11, '#15803d'); box(0, 5, 0, 1, 2, 1, '#fb923c') });
// small lanterns drift over the hero, one at a time, and a button lets another one go. There is no score and no stamp here
function vesak(c) {
  const hero = document.querySelector('.hero'), cv = document.getElementById('scene'); if (!hero) return; const F = lanterns(hero, { reduce: c.reduce, before: cv }); let t = 0;
  const go = p => F.launch(F.W() * (innerWidth > 860 ? .55 + Math.random() * .38 : .15 + Math.random() * .7), F.H() * (.14 + Math.random() * .2), p);
  const b = rowBtn('so-vb', '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M8 5h12l3 5v9l-3 4H8l-3-4v-9z" fill="#fbbf24"/><path d="M11 5h2v18h-2zM16 5h2v18h-2z" fill="#f59e0b"/><path d="M11 23h6v3h-6z" fill="#92400e"/><path d="M12 12h4v5h-4z" fill="#fff7ed"/></svg>', 'Let a lantern go');
  if (b) b.onclick = () => { go(.05); sign(b, turn(c, ['a lantern, for a quiet evening', 'and one more, for the street', 'a small light, passed on', 'light as a leaf', 'up to the full moon']), 2600) };
  if (!still(c)) t = setInterval(() => { if (!document.hidden && scrollY < innerHeight) go(0) }, 9000); go(0);
  return () => { clearInterval(t); if (b) b.remove(); F.remove() };
}
const vesakCity = c => release(c, 'so-up', '🪷 vesak · the neighbours let their lanterns go together');
const white = wear(p => { p.style.setProperty('--c', '#f8fafc'); return null });

// ==================== Islamic new year ====================
const TORCH = shape((add, box) => { box(0, 0, 0, 2, 9, 2, '#a16207'); box(-1, 9, -1, 4, 2, 4, '#78350f'); box(-1, 11, -1, 4, 2, 4, '#f97316'); box(0, 13, 0, 2, 2, 2, '#facc15'); add(0, 15, 0, '#fef9c3'); add(1, 9, 3, '#fbbf24') });
const FLAME = '<path class="fl" d="M14 1l5 6v6l-3 3h-4l-3-3V8z" fill="#f97316"/><path class="fl" d="M14 6l3 4v3l-2 2h-2l-2-2v-3z" fill="#fde047"/>';
const torch = i => `<svg viewBox="0 0 28 44" class="so-to" style="--i:${i}" aria-hidden="true">${FLAME}<path d="M10 16h8v5h-8z" fill="#78350f"/><path d="M12 21h4v22h-4z" fill="#a16207"/></svg>`;
// pass the flame on: only the torch beside a burning one catches, and every look starts it somewhere else. The row on the cable lights up with it
function chain(c) {
  const N = 9, p = shelf('so-ob', 'Pass the flame along', `<p role="status">${turn(c, ['The first torch is lit. Tap the next one.', 'The last torch is lit. Tap the one before it.', 'The one in the middle is lit. It can go both ways.', 'Both ends are lit. Let them meet.', 'Two torches are lit. Tap one beside them.'])}</p><div>${Array.from({ length: N }, (_, i) => `<button type="button" aria-label="torch ${i + 1}">${torch(i)}</button>`).join('')}</div>`); if (!p) return;
  const l = [...p.querySelectorAll('button')], msg = p.querySelector('p'), lit = new Set(turn(c, [[0], [8], [4], [0, 8], [2, 6]])); let n = lit.size;
  const show = () => { l.forEach((b, i) => { b.classList.toggle('on', lit.has(i)); b.setAttribute('aria-pressed', lit.has(i)) }); document.documentElement.style.setProperty('--so-n', Math.round(n / N * 16)); document.querySelectorAll('#work .szk-h.so').forEach(e => e.classList.toggle('on', +e.style.getPropertyValue('--i') < n / N * 16)) };
  l.forEach((b, i) => b.onclick = () => { if (lit.has(i)) return; if (!lit.has(i - 1) && !lit.has(i + 1)) { msg.textContent = 'Too far for the flame. Take the one beside it.'; return } lit.add(i); n++; say(sfx.click); show(); msg.textContent = n < N ? `${n} of ${N} are burning.` : 'The whole road is lit. A happy new year.' + done(stampText(c.finish())) });
  show(); const iv = setInterval(show, 1500); return () => { clearInterval(iv); document.documentElement.style.removeProperty('--so-n'); p.remove() };
}
function parade(c) {
  const K = c.city, T = timers(K); let n = 0;
  const go = () => {
    const h = K.hr(), q = still(c), day = h > 5 && h < 17.5; if (day && q) c.el.querySelectorAll('.so-kid').forEach(e => e.remove()); if (day || K.paused() || K.life() < 3 || c.el.querySelector('.so-kid')) return;
    if (!n++) K.log('🔥 the islamic new year · children carry torches down the main road', '#fb923c'); // without motion they stand by the road
    for (let i = 0; i < 7; i++) { const p = K.ped(q ? K.X(430) + i * 26 : -30 - i * 26); p.classList.add('so-kid'); p.append(el('i', 'so-t')); if (!q) K.move(p, K.wd.clientWidth + 40, 44).then(() => p.remove()).catch(() => p.remove()) }
  };
  T.later(go, 5000); T.every(go, 32e3); return () => { T.stop(); c.el.querySelectorAll('.so-kid').forEach(e => e.remove()) };
}

// ==================== World Music Day ====================
const PIANO = shape((add, box) => { box(-7, 0, -2, 15, 2, 6, '#1f2937'); for (let i = 0; i < 7; i++) box(-7 + i * 2, 2, 0, 2, 1, 4, i % 2 ? '#e5e7eb' : '#f8fafc'); [0, 1, 3, 4, 5].forEach(i => box(-6 + i * 2, 3, 0, 1, 1, 2, '#111827')); box(-7, 2, -2, 15, 3, 2, '#374151'); box(-5, 5, -2, 3, 5, 1, '#f8fafc'); box(-4, 7, -1, 1, 1, 1, '#111827') });
const NOTES = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3], NAMES = 'CDEFGABC', KEYS = 'asdfghjk', 
  // look 1 has a tune of its own; the others are old ones that belong to everybody: Twinkle Twinkle, Ode to Joy, Frère Jacques and Au clair de la lune
  TUNES = [[0, 2, 4, 2, 5, 4, 2, 1, 0, 4, 7], [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0], [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1], [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4], [0, 0, 0, 1, 2, 1, 0, 2, 1, 1, 0]];
// the desk's keyboard as a piano: eight keys, and a short tune that lights up key by key. The button in the hero plays the next note too
function piano(c) {
  const p = shelf('so-pi', 'Desk piano', `<p role="status">Follow the lit key, or play what you like. Keys A to K work too.</p><div>${NOTES.map((_, i) => `<button type="button" aria-label="note ${NAMES[i]}${i === 7 ? ', high' : ''}"><i>${NAMES[i]}</i></button>`).join('')}</div>`); const TUNE = turn(c, TUNES); let at = 0;
  const l = p ? [...p.querySelectorAll('button')] : [], msg = p && p.querySelector('p');
  const show = () => l.forEach((b, i) => b.classList.toggle('next', i === TUNE[at]));
  const hit = i => { say(sfx.note, NOTES[i]); const b = l[i]; if (b) { b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 160) } if (i !== TUNE[at]) return; at++; if (at < TUNE.length) return show(); at = 0; show(); const st = stampText(c.finish()); if (msg) msg.textContent = 'That was the whole tune. Once more?' + done(st); return st };
  l.forEach((b, i) => { b.addEventListener('pointerdown', e => { if (!e.button) { b._p = 1; hit(i) } }); b.onclick = () => { if (b._p) { b._p = 0; return } hit(i) } });
  if (p) p.addEventListener('keydown', e => { const i = KEYS.indexOf(e.key.toLowerCase()); if (i >= 0 && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) hit(i) }); show();
  const h = rowBtn('so-mb', '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 6h22v16H3z" fill="#f8fafc" stroke="#374151" stroke-width="2"/><path d="M9.5 6v16M14 6v16M18.5 6v16" stroke="#374151" stroke-width="1.5"/><path d="M8 6h3v9H8zM17 6h3v9h-3z" fill="#111827"/></svg>', 'Play the next note'); if (h) h.onclick = () => { const st = hit(TUNE[at]); if (st) sign(h, st) };
  return () => { if (p) p.remove(); if (h) h.remove() };
}
const GEAR = ['🎸', '🥁', '🎺', '🎻'];
function band(c) {
  const K = c.city, T = timers(K); let play = [], cand = [], on = false; const all = [];
  const off = keep(() => {
    if (K.life() < 3 || K.paused()) return; play = play.filter(p => p.isConnected); cand = cand.filter(p => p.isConnected);
    if (!on && play.length + cand.length < 4) { const p = K.ped(K.X([210, 395, 700, 850][(play.length + cand.length) % 4])); p.classList.add('so-ca', 'szc-t'); cand.push(p); all.push(p); K.say(p, '🎵?', 1e6) }
  }, 1800);
  T.every(() => play.forEach((p, i) => { if ((Date.now() / 1500 | 0) % 2 === i % 2) K.say(p, ['🎵', '🎶'][i % 2], 1100) }), 1500);
  function join(p) {
    if (on) return K.log('🎶 they are still playing'); if (!p) return K.log('🎵 musicians turn up once the street is busy'); cand = cand.filter(x => x !== p); p.classList.remove('szc-t', 'so-ca'); p.querySelectorAll('.bub').forEach(b => b.remove()); const g = el('i', 'so-in', GEAR[play.length]); p.append(g); play.push(p); K.snd('chime'); K.move(p, K.X(560) + play.length * 26, 80).catch(() => {});
    if (play.length < 4) return K.log(`🎵 ${GEAR[play.length - 1]} joins · ${play.length} of 4`);
    on = true; const st = stampText(c.finish()); K.snd('cheer'); K.log(`🎶 four strangers, one song${st ? ' · 📮 ' + st : ''}`, '#a78bfa'); if (!still(c)) play.forEach(p2 => p2.classList.add('po-dance'));
    T.later(() => { play.forEach(q => { q.classList.remove('po-dance'); K.move(q, -40, 60).then(() => q.remove()).catch(() => q.remove()) }); play = []; on = false }, 14e3);
  }
  const b = hudBtn(c, 'so-bb', '🎵', 'Ask someone to join the band', () => join(cand[0])), t = onTap(c, '.so-ca', join);
  return () => { T.stop(); off(); t(); b.remove(); all.forEach(p => p.remove()) };
}
const phones = wear((p, n) => { p.style.setProperty('--c', ['#a78bfa', '#f472b6', '#38bdf8'][n % 3]); return el('i', 'so-ph') });

const CSS = `#scene{transition:scale .8s cubic-bezier(.3,1.4,.6,1)}#scene.so-flip{scale:1 -1}
.so-run div{position:relative;height:118px;border-radius:10px;background:repeating-linear-gradient(45deg,#0000 0 10px,color-mix(in srgb,var(--tx) 5%,#0000) 10px 20px)}.so-run button{position:absolute;left:34%;top:38px;min-height:44px;padding:0 16px;border:0;border-radius:10px;background:#facc15;color:#111827;font:700 13px var(--mono);cursor:pointer;transition:left .22s,top .22s}
.so-duck{width:44px;height:38px;z-index:3;background:url("data:image/svg+xml,${DUCKS}") center/contain no-repeat}.so-ducks .sat{width:22px!important;height:18px!important;background:url("data:image/svg+xml,${DUCKS}") center/contain no-repeat!important}.ped.so-back .bd{scale:-1 1}
.so-wet canvas{display:block;width:100%;height:150px;border-radius:10px;cursor:grab;touch-action:pan-y;background:radial-gradient(circle at 20% 30%,#2dd4bf 0 5px,#0000 6px),radial-gradient(circle at 44% 62%,#facc15 0 5px,#0000 6px),radial-gradient(circle at 74% 34%,#a78bfa 0 5px,#0000 6px),repeating-linear-gradient(#0000 0 16px,#1f2937 16px 18px),#0b0f14}.so-wet canvas:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.so-dr{width:4px;height:5px;background:#38bdf8;z-index:7}.so-b{position:absolute;right:-8px;bottom:6px;width:10px;height:9px;background:#ec4899;clip-path:polygon(0 0,100% 0,82% 100%,18% 100%)}.so-b.on{background:linear-gradient(#7dd3fc 0 3px,#ec4899 3px)}.so-gun{position:absolute;right:-6px;top:15px;width:9px;height:4px;background:#22c55e;box-shadow:3px 3px 0 -1px #15803d}
.so-vine{position:fixed;left:2px;bottom:0;width:12px;height:min(46vh,360px);z-index:8;pointer-events:none}.so-vine i{position:absolute;left:4px;bottom:0;width:4px;height:calc(var(--g)*100%);background:linear-gradient(#4ade80,#15803d)}.so-vine i::after{content:"";position:absolute;inset:6px -4px 0;background:linear-gradient(90deg,#22c55e 0 4px,#0000 4px 8px,#4ade80 8px) 0 0/12px 5px repeat-y;-webkit-mask:linear-gradient(#000 0 5px,#0000 5px) 0 0/12px 34px;mask:linear-gradient(#000 0 5px,#0000 5px) 0 0/12px 34px}.so-vine i::before{content:"";position:absolute;left:-3px;top:-6px;width:10px;height:7px;border-radius:5px 5px 1px 1px;background:#86efac}.so-vine.bloom i::before{left:-4px;top:-10px;width:12px;height:12px;border-radius:50%;background:radial-gradient(#facc15 0 3px,#f9a8d4 3px)}
.so-pot div{display:flex;align-items:center;justify-content:center;gap:24px}.so-pot svg{width:104px;height:130px}.so-pot button{min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--tx);font:600 13px var(--mono);cursor:pointer}.so-pot button:disabled{opacity:.5;cursor:default}
.so-tree{position:absolute;left:50%;top:-33px;margin-left:-13px;width:26px;height:34px;z-index:2;line-height:0;pointer-events:none}.so-green .tb.eg .bl{animation-duration:1s!important}.so-green .pv{box-shadow:0 0 8px #38bdf8}.so-leaf{position:absolute;left:6px;top:-6px;width:6px;height:5px;background:#4ade80;border-radius:0 5px}
.szk-h.so .fl{opacity:0}.szk-h.so.on .fl{opacity:1}.so-ob div{display:flex;justify-content:space-between;padding:10px 4px 0;border-radius:10px;background:linear-gradient(#0b1230,#1e293b)}.so-ob button{flex:1;min-width:0;height:84px;padding:0;border:0;background:none;cursor:pointer}.so-ob svg{width:28px;max-width:100%;height:72px}.so-ob .fl{opacity:0}.so-ob .on .fl{opacity:1}
.so-to .fl{animation:soFl 1.1s steps(3) infinite alternate;animation-delay:calc(var(--i)*-.27s);transform-origin:14px 16px}@keyframes soFl{to{transform:scale(.88,1.12)}}#work .so-to .fl{animation:none}
.so-kid .bd{scale:.78;transform-origin:50% 100%}.so-t{position:absolute;right:-3px;top:0;width:3px;height:22px;background:#a16207}.so-t::before{content:"";position:absolute;left:-3px;top:-9px;width:9px;height:10px;border-radius:50% 50% 40% 40%;background:radial-gradient(#fef08a 0 30%,#f97316 60%);box-shadow:0 0 12px #fb923c}
.so-pi div{display:flex;gap:3px;height:120px;padding:8px 8px 10px;border-radius:10px;background:#1f2937}.so-pi button{flex:1;min-width:0;padding:0 0 8px;display:grid;place-items:end center;border:0;border-radius:0 0 6px 6px;background:#f8fafc;color:#334155;font:700 12px var(--mono);cursor:pointer;touch-action:manipulation}.so-pi i{font-style:normal}.so-pi .next{background:linear-gradient(#f8fafc 40%,#2dd4bf)}.so-pi .on{background:#cbd5e1;transform:translateY(3px)}
.so-in{position:absolute;right:-9px;top:12px;font-size:13px;font-style:normal;line-height:1}.so-ph{position:absolute;left:1px;top:-2px;width:15px;height:9px;border:2px solid #111827;border-bottom:0;border-radius:8px 8px 0 0}
.fx-low .so-to .fl{animation-play-state:paused}@media (max-width:860px){.so-vine{left:0;width:8px}.so-vine i{left:2px}}
@media (prefers-reduced-motion:reduce){#scene,.so-run button{transition:none}.so-to .fl{animation:none}}`;
if (!document.getElementById('so-css')) { const s = document.createElement('style'); s.id = 'so-css'; s.textContent = CSS; document.head.append(s) }

export default {
  aprilfools: { slots: { stickers: sticker(DUCK), desk: onDesk(DUCK), people: tinted(backwards), toyPage: fools, toyCity: dayCity(duckCity) } },
  songkran: { slots: { stickers: sticker(BUCKET), desk: onDesk(BUCKET), people: tinted(wetPeople), toyPage: wipe, toyCity: dayCity(waterCity) } },
  earthday: { slots: { stickers: sticker(SPROUT), desk: onDesk(SPROUT), people: tinted(leafy), toyPage: grow, toyCity: dayCity(plant) } },
  waisak: { slots: { stickers: sticker(LOTUS), desk: onDesk(LOTUS), people: white, toyPage: vesak, toyCity: dayCity(vesakCity) } },
  muharram: { slots: { cable: hang(torch, 'so'), stickers: sticker(TORCH), desk: onDesk(TORCH), toyPage: chain, toyCity: dayCity(parade) } },
  musicday: { slots: { stickers: sticker(PIANO), desk: onDesk(PIANO), people: tinted(phones), toyPage: piano, toyCity: dayCity(band) } },
};
