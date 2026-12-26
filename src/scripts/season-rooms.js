// The 3D room (playground.html) dressed for each yearly theme: the light, the view in the window, the rug, a few big things,
// a hat for the robot and one thing to use. The tools are in room-kit.js; season.js calls the default export when the room is
// open. A special day without a big theme puts its own object on a stand.
import { shape, flat, stampText } from './season-kit.js';
import { PAL } from './season-looks.js';
import { moonAge, phase } from './seasons/ramadan.js';

const U = .67; // turned to where the camera stands
const T = [-3, .75], TS = [-2.15, 1.2]; // the toy's place, and where Adam stands at it. It lies between the ways to the corners
const TAU = Math.PI * 2, { sin, cos, floor, round, min, max, random, hypot } = Math;
const pics = new Map(), pic = (key, rows, d = 2) => pics.get(key) || pics.set(key, flat(rows, PAL, d)).get(key);

// ---------- drawing the window, in small steps so it looks as blocky as everything else
const sky = (g, w, h, a, b, n = 9) => { for (let i = 0; i < n; i++) { g.fillStyle = mix(a, b, i / (n - 1)); g.fillRect(0, floor(i * h / n), w, Math.ceil(h / n)) } };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, k) => { a = hex(a); b = hex(b); return `rgb(${a.map((x, i) => round(x + (b[i] - x) * k)).join()})` };
const dot = (g, c, x, y, s = 4) => { g.fillStyle = c; g.fillRect(round(x / 2) * 2, round(y / 2) * 2, s, s) };
const starry = (g, w, t, n = 26) => { for (let i = 0; i < n; i++) dot(g, (i + floor(t * 1.5)) % 7 ? '#cbd5e1' : '#64748b', i * 67 % w, i * 41 % 90, 2) };
const roofs = (g, w, h, c, lit, seed = 3, y0 = 118) => { for (let i = 0; i < 9; i++) { const x = i * 34 - 6, y = y0 + (i * seed * 13) % 34; g.fillStyle = c; g.fillRect(x, y, 32, h); if (lit) for (let k = 0; k < 6; k++) if ((i * 5 + k * 3) % 4) dot(g, lit, x + 5 + k % 2 * 13, y + 7 + floor(k / 2) * 14, 6) } };
const houses = (g, w, h, wall, roof, lit) => { for (let i = 0; i < 5; i++) { const x = i * 62 - 8, y = 128 + i * 7 % 13; g.fillStyle = wall; g.fillRect(x, y, 46, 60); for (let k = 0; k < 7; k++) { g.fillStyle = roof; g.fillRect(x - 6 + k * 4, y - 2 - k * 4, 58 - k * 8, 4) } dot(g, lit, x + 8, y + 12, 10); dot(g, lit, x + 28, y + 12, 10) } };
const hill = (g, w, h, c, y, a, s) => { g.fillStyle = c; for (let x = 0; x < w; x += 6) { const k = round((y + sin(x / s) * a) / 4) * 4; g.fillRect(x, k, 6, h - k) } };
const cloud = (g, x, y, c = '#ffffff') => { g.fillStyle = c; g.fillRect(x, y, 44, 8); g.fillRect(x + 8, y - 8, 26, 8) };

// a rug: two rings of a colour, and small marks around
const rug = (a, b, mark, n = 12) => g => {
  g.fillStyle = a; g.beginPath(); g.ellipse(0, 0, 126, 126, 0, 0, 7); g.fill(); g.strokeStyle = b; g.lineWidth = 7; for (const r of [116, 58]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke() }
  if (mark) for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * TAU); g.translate(0, -87); mark(g, i); g.restore() }
};
const diamond = c => g => { g.fillStyle = c; g.rotate(.785); g.fillRect(-9, -9, 18, 18) };
const disc = l => (g, i) => { g.fillStyle = l[i % l.length]; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill() };

// the game is done: say so, throw some paper and give the stamp
const won = (k, c, text, colors, at = [T[0], 1.2, T[1]]) => { const s = stampText(c.finish()); k.say(text + (s ? ' · ' + s : ''), 5200, true); k.snd('open'); k.burst(...at, colors); k.wave() };
const pop = (k, g, s = 1) => { g.visible = true; return k.anim(320, q => g.scale.setScalar(max(.01, s * (q < .7 ? q / .7 * 1.18 : 1.18 - (q - .7) / .3 * .18)))) };
// a low round table with a cloth
const table = (k, [x, z], cloth, trim, r = .52) => { const g = k.group(x, 0, z); k.tube(r, .06, cloth, 0, .46, 0, g); k.tube(r + .015, .12, trim, 0, .39, 0, g, r - .02); k.tube(.09, .4, '#6b4a2f', 0, .2, 0, g, .22); k.block(x, z, r * .72); return g };

// ---------- things that stand around
const gift = (a, b) => shape((add, box) => { box(0, 0, 0, 7, 5, 7, a); box(3, 0, 0, 1, 5, 7, b); box(0, 0, 3, 7, 5, 1, b); box(-0, 5, 0, 7, 1, 7, a); box(3, 5, 0, 1, 1, 7, b); box(0, 5, 3, 7, 1, 1, b); box(2, 6, 3, 3, 1, 1, b); box(1, 7, 3, 2, 1, 1, b); box(4, 7, 3, 2, 1, 1, b) });
const pine = shape((add, box) => {
  box(-1, 0, -1, 3, 3, 3, '#5b3413');
  for (let y = 3; y < 20; y++) { const r = 6.4 - ((y - 3) % 6) * .55 - floor((y - 3) / 6) * 1.55; for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = hypot(x, z); if (d <= r && (d > r - 1.6 || (y - 3) % 6 > 4 || (y - 3) % 6 < 1)) add(x, y, z, (x * 3 + y + z * 5 + 50) % 4 ? '#15803d' : '#166534') } }
  box(0, 20, 0, 1, 1, 1, '#166534');
});
const hill3 = (c1, c2, fn) => shape((add, box) => { for (let x = -4; x <= 4; x++) for (let y = 0; y <= 8; y++) for (let z = -4; z <= 4; z++) if (hypot(x, y - 4, z) <= 4.3) add(x, y, z, (x + y * 3 + z + 40) % 5 ? c1 : c2); fn && fn(add, box) });
const PUMP = hill3('#f97316', '#ea580c', (add, box) => { box(0, 9, 0, 1, 2, 1, '#166534'); for (const s of [-2, 1]) { box(s, 5, 4, 2, 2, 1, '#1f2937') } box(-2, 2, 4, 5, 1, 1, '#1f2937'); add(-3, 3, 3, '#1f2937'); add(3, 3, 3, '#1f2937') });
const CITRUS = shape((add, box) => { box(-3, 0, -3, 7, 4, 7, '#b91c1c'); box(-3, 3, -3, 7, 1, 7, '#facc15'); box(0, 4, 0, 1, 4, 1, '#5b3413'); for (let x = -5; x <= 5; x++) for (let y = 0; y <= 10; y++) for (let z = -5; z <= 5; z++) { const d = hypot(x, y - 5, z); if (d <= 5.3 && d > 3.8) add(x, y + 7, z, (x * 7 + y * 3 + z * 5 + 90) % 9 ? ((x + y + z + 30) % 3 ? '#16a34a' : '#15803d') : '#fb923c') } });
const LETTERS = shape((add, box) => { [0, 1, 2, 3].forEach(i => { box(i, 0, i * 2, 7, 10, 1, i % 2 ? '#b91c1c' : '#dc2626'); box(i + 2, 4, i * 2 + 1, 3, 3, 1, '#facc15'); box(i, 9, i * 2, 7, 1, 1, '#facc15') }) });
const HAY = shape((add, box) => { box(0, 0, 0, 12, 5, 7, '#d6a86c'); box(2, 5, 1, 9, 4, 6, '#facc15'); for (let i = 0; i < 22; i++) add(i * 5 % 12, i * 3 % 5, 6, '#b45309'); box(3, 0, 0, 1, 5, 7, '#92400e'); box(8, 0, 0, 1, 5, 7, '#92400e') });
const LEAF = shape((add, box) => { for (let i = 0; i < 4; i++) { box(0, i * 2, 0, 11, 2, 5, i % 2 ? '#16a34a' : '#15803d'); box(0, i * 2, 2, 11, 2, 1, '#a3e635') } });
const SHOES = shape((add, box) => { [['#92400e', 0], ['#2563eb', 5], ['#16a34a', 10], ['#dc2626', 15]].forEach(([c, x], i) => { for (const s of [0, 2]) { box(x + s, 0, i % 2, 1, 1, 4, c); add(x + s, 1, i % 2 + 2, '#f8fafc') } }) });
const TINS = shape((add, box) => { box(0, 0, 0, 9, 4, 9, '#dc2626'); box(0, 3, 0, 9, 1, 9, '#facc15'); box(1, 4, 1, 7, 4, 7, '#1d4ed8'); box(1, 7, 1, 7, 1, 7, '#e2e8f0'); box(2, 8, 2, 5, 3, 5, '#16a34a'); box(2, 10, 2, 5, 1, 5, '#facc15') });
const BOARD = pic('board', ['...tt...', '..tttt..', '..twwt..', '.ttwwtt.', '.ttwwtt.', '.yywwyy.', '.yywwyy.', '.yywwyy.', '.ttwwtt.', '.ttwwtt.', '.ttwwtt.', '..twwt..', '..tttt..', '...tt...'].map(r => r.slice(0, 8)), 1);
const PARASOL = shape((add, box) => { box(0, 0, 0, 1, 14, 1, '#f8fafc'); for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) { const d = hypot(x, z); if (d <= 7.3) add(x, 14 - floor(d / 2.4), z, (floor((Math.atan2(z, x) + Math.PI) / TAU * 8) % 2) ? '#f97316' : '#fdf6e3') } });
const POLE = shape((add, box) => { box(-1, 0, -1, 3, 1, 3, '#64748b'); box(0, 1, 0, 1, 21, 1, '#d6a86c'); box(1, 18, 0, 10, 3, 1, '#dc2626'); box(1, 15, 0, 10, 3, 1, '#f8fafc'); add(0, 22, 0, '#facc15') });
const TIN = shape((add, box) => { box(0, 0, 0, 7, 9, 7, '#dc2626'); box(1, 2, 6, 5, 5, 1, '#e0f2fe'); box(0, 8, 0, 7, 1, 7, '#e2e8f0'); [[1, 2], [3, 4], [4, 2], [2, 5]].forEach(([x, y]) => add(x, y, 6, '#fdf6e3')) });
const BARE = pic('bare', ['N......N...N', '.N..N..N..N.', '..N..N.N.N..', 'N..N..NNN...', '.NNNN.NN...N', '....NNNN..N.', '.....NNNNN..', '.....NNN....', '.....NNN....', '.....NNN....', '....NNNNN...', '...NN.NN.NN.'], 2);
const GHOST = pic('gh', ['..wwww..', '.wwwwww.', 'wwkwwkww', 'wwkwwkww', 'wwwwwwww', 'wwwkkwww', 'wwwwwwww', 'wwwwwwww', 'w.ww.ww.'], 3);
const SNOWMAN = shape((add, box) => { const b = (y, r) => { for (let x = -r; x <= r; x++) for (let Y = -r; Y <= r; Y++) for (let z = -r; z <= r; z++) if (hypot(x, Y, z) <= r + .3) add(x, y + Y, z, '#f8fafc') }; b(3, 4); b(9, 3); add(0, 9, 4, '#f97316'); add(-1, 10, 3, '#1f2937'); add(1, 10, 3, '#1f2937'); box(-3, 6, -3, 7, 1, 7, '#dc2626'); box(-3, 12, -3, 7, 1, 7, '#1f2937'); box(-2, 13, -2, 5, 3, 5, '#1f2937') });

// hats for the robot
const cone = (a, b, top) => shape((add, box) => { for (let y = 0; y < 8; y++) { const r = 3 - floor(y / 2.6); for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) add(x, y, z, floor(y / 2) % 2 ? a : b) } add(0, 8, 0, top) });
const HATS = {
  newyear: cone('#facc15', '#f472b6', '#2dd4bf'),
  natal: shape((add, box) => { box(-3, 0, -3, 7, 1, 7, '#f8fafc'); box(-2, 1, -2, 5, 2, 5, '#dc2626'); box(-1, 3, -1, 4, 1, 3, '#dc2626'); box(1, 4, 0, 3, 1, 1, '#dc2626'); box(4, 3, 0, 1, 1, 1, '#f8fafc') }),
  imlek: shape((add, box) => { box(-3, 0, -3, 7, 1, 7, '#1f2937'); box(-2, 1, -2, 5, 2, 5, '#dc2626'); add(0, 3, 0, '#facc15') }),
  peci: shape((add, box) => { box(-3, 0, -3, 7, 3, 7, '#1f2937') }), kopiah: shape((add, box) => { box(-3, 0, -3, 7, 2, 7, '#f8fafc'); box(-2, 2, -2, 5, 1, 5, '#e2e8f0') }),
  adha: shape((add, box) => { box(-5, 0, -5, 11, 1, 11, '#d6a86c'); box(-3, 1, -3, 7, 1, 7, '#c2925a'); box(-1, 2, -1, 3, 1, 3, '#d6a86c') }),
  liburan: shape((add, box) => { box(-5, 0, -5, 11, 1, 11, '#fde68a'); box(-2, 1, -2, 5, 1, 5, '#dc2626'); box(-2, 2, -2, 5, 2, 5, '#fde68a') }),
  merdeka: shape((add, box) => { box(-4, 0, -4, 9, 1, 9, '#f8fafc'); box(-4, 1, -4, 9, 1, 9, '#dc2626'); box(5, 0, -1, 1, 1, 3, '#f8fafc'); box(5, 1, -1, 1, 1, 3, '#dc2626') }),
  hantu: shape((add, box) => { box(-5, 0, -5, 11, 1, 11, '#312e81'); box(-2, 1, -2, 5, 2, 5, '#4c1d95'); box(-2, 1, -2, 5, 1, 5, '#f97316'); box(-1, 3, -1, 3, 2, 3, '#4c1d95'); box(0, 5, 0, 2, 1, 1, '#4c1d95') }),
};

// ==================== the nine rooms ====================
const ROOMS = {
  // a ball on a pole comes down as the seconds go, and the sky outside answers
  newyear(k, c) {
    const Y = +c.season.date.slice(0, 4) + (+c.season.date.slice(5, 7) > 6 ? 1 : 0), C = ['#facc15', '#f472b6', '#2dd4bf', '#60a5fa']; let show = 0; const fw = [];
    k.mood({ fairy: C, lamp: 0xffd27a, air: '#a5b4fc' }); k.bed('#1e3a8a'); k.rug(rug('#1e1b4b', '#facc15', disc(C))); k.hat(HATS.newyear, .24);
    k.window((g, w, h, t) => {
      sky(g, w, h, '#0b1026', '#3b2a5c'); starry(g, w, t);
      const now = performance.now(); if (now < show && fw.length < 7 && random() < .5 || (!fw.length && random() < .05)) fw.push([40 + random() * 210, 26 + random() * 60, now, C[floor(random() * 4)]]);
      for (let i = fw.length; i--;) { const [x, y, t0, col] = fw[i], q = (now - t0) / 1500; if (q > 1) { fw.splice(i, 1); continue } if (q < .3) dot(g, '#fde68a', x, h - 60 - (h - 60 - y) * q / .3); else for (let a = 0; a < 18; a++) { const r = (q - .3) * 56 * (a % 2 ? 1 : .6); if (q < .75 || (a + floor(q * 20)) % 2) dot(g, col, x + cos(a / 18 * TAU) * r, y + sin(a / 18 * TAU) * r + q * q * 12) } }
      roofs(g, w, h, '#0f172a', '#fbbf24');
    });
    const g = k.group(T[0], 0, T[1]); k.block(...T, .26); k.tube(.3, .08, '#1f2937', 0, .04, 0, g); k.tube(.035, 2.5, '#cbd5e1', 0, 1.3, 0, g);
    const ball = k.group(0, 2.45, 0); g.add(ball); k.add(shape(add => { for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) for (let z = -4; z <= 4; z++) { const d = hypot(x, y, z); if (d <= 4.4 && d > 3) add(x, y, z, C[(x + y * 2 + z * 3 + 60) % 4]) } }), { x: 0, y: -.25, z: 0, size: .5, to: ball, glow: '#fde68a' });
    const rope = k.box(.025, 1, .025, '#f8fafc', .22, 1.45, .12, g), knob = k.ball(.05, '#dc2626', .22, .93, .12, g);
    [['#f472b6', 0], ['#facc15', .3], ['#2dd4bf', .14]].forEach(([col, dx], i) => { k.ball(.2, col, 2.5 + dx, 1.35 + i * .24, -.45 - dx * .6); k.box(.012, 1.2 + i * .24, .012, '#94a3b8', 2.5 + dx, .6 + i * .12, -.45 - dx * .6) });
    k.add(pic('popper', ['..y.p..', 'p..y..t', '..ttt..', '..ppp..', '...t...', '...p...']), { x: -2.1, y: 0, z: 4.2, size: .55, ry: U });
    k.tick((dt, t) => { if (!k.reduce) ball.rotation.y = t * .6 });
    let busy = false;
    const s = k.use({ label: 'Pull the countdown rope', at: TS, tag: [T[0], 2.95, T[1]], parts: [g], async act() {
      if (busy) return; busy = true; k.snd('click'); await k.anim(220, q => { rope.position.y = 1.45 - q * .15; knob.position.y = .93 - q * .15 }); rope.position.y = 1.45; knob.position.y = .93;
      for (let i = 10; i > 0; i--) { k.say(String(i), 900); k.snd('note', i > 3 ? 392 : 523); await Promise.all([k.anim(k.reduce ? 1 : 640, q => { ball.position.y = 2.45 - (10 - i + q) * .155 }), k.wait(640)]) }
      show = performance.now() + 9000; k.focus(1.2, 1.4, -2.6, 6500); k.snd('boom', .7); k.burst(.3, .3, .6, C, 70); won(k, c, `Happy ${Y}!`, C, [1.6, .4, -1.6]);
      for (let i = 0; i < 3; i++) k.later(() => k.snd('boom', .4), 1200 + i * 1300);
      k.later(() => k.anim(1500, q => { ball.position.y = .9 + q * 1.55 }).then(() => { busy = false }), 7000);
    } });
  },

  // seven ornaments, one press each, then the star lights the tree
  natal(k, c) {
    const C = ['#dc2626', '#facc15', '#60a5fa', '#f472b6'], dry = !!(c.look && c.look.dry);
    k.mood({ fairy: ['#ef4444', '#22c55e', '#facc15'], lamp: 0xffb36b }); k.bed('#b91c1c'); k.rug(rug('#991b1b', '#fdf6e3', diamond('#16a34a'))); k.hat(HATS.natal, .2);
    k.window((g, w, h, t, night) => {
      sky(g, w, h, night ? '#0f1d3a' : '#93b4d4', night ? '#2b3f6b' : '#e2ecf5'); hill(g, w, h, night ? '#64748b' : '#f1f5f9', 128, 8, 38);
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { g.fillStyle = night ? '#14532d' : '#166534'; const x = 22 + i * 42, y = 92 + i * 11 % 17; g.fillRect(x - j * 2.5, y + j * 6, 5 + j * 5, 6) }
      for (let i = 0; i < 40; i++) dry ? dot(g, '#bfdbfe', i * 53 % w, (i * 37 + t * 150) % h, 2) : dot(g, '#ffffff', (i * 53 + sin(t + i) * 10 + w) % w, (i * 37 + t * (14 + i % 3 * 6)) % h);
    });
    const [x, z] = [-5.15, -4.15], tree = k.add(pine, { x, y: 0, z, size: 2.3, ry: .4 }); k.block(x, z, .65);
    const lamps = Array.from({ length: 7 }, (_, i) => { const y = .55 + i * .22, r = .74 * (1 - i / 9.5), a = U - .95 + i * 1.7 % 1.9, b = k.ball(.085, C[i % 4], x + sin(a) * r, y, z + cos(a) * r); b.visible = false; return b });
    const star = k.add(pic('star5', ['...y...', '...y...', 'yyyyyyy', '.yyyyy.', '..yyy..', '.yy.yy.', '.y...y.']), { x, y: 2.24, z, size: .36, ry: U }); star.visible = false; let l = null;
    k.add(gift('#16a34a', '#facc15'), { x: 2.55, y: 0, z: -.35, size: .55, ry: .3, block: .3 }); k.add(gift('#dc2626', '#fdf6e3'), { x: 2.95, y: 0, z: .2, size: .36, ry: .9 }); k.add(gift('#2563eb', '#f8fafc'), { x: -4.2, y: 0, z: -3.35, size: .3, ry: .2 });
    k.add(SNOWMAN, { x: T[0], y: 0, z: T[1], size: 1.05, ry: U, block: .32 });
    let n = 0; const s = k.use({ label: 'Decorate the tree', at: [-4.3, -2.95], tag: [x, 2.85, z], parts: [tree], act() {
      if (n > 7) { k.burst(x, 2.3, z, C, 24); k.snd('note', 784); return }
      if (n < 7) { pop(k, lamps[n]); k.snd('note', [392, 440, 494, 523, 587, 659, 698][n]); n++; k.say(`ornament ${n} of 7`); if (n === 7) s.name('Put the star on top'); return }
      n = 8; star.position.y = 2.7; star.visible = true; k.anim(500, q => { star.position.y = 2.7 - .46 * q }).then(() => { l = k.light('#ffd27a', x + .5, 1.6, z + .6, 9); won(k, c, 'The tree is ready. Merry Christmas!', C, [x + .4, 2.2, z + .5]) }); s.name('Shake the tree');
    } });
    k.tick((dt, t) => { if (l && !k.reduce) l.intensity = 8 + sin(t * 2.4) * 2 });
  },

  // five beats wake the lion on the rug
  imlek(k, c) {
    const C = ['#dc2626', '#facc15', '#f97316'];
    k.mood({ fairy: ['#ef4444', '#facc15'], lamp: 0xff8a5c, air: '#fca5a5' }); k.bed('#b91c1c'); k.rug(rug('#7f1d1d', '#facc15', diamond('#facc15'), 8)); k.hat(HATS.imlek, .15);
    k.window((g, w, h, t) => {
      sky(g, w, h, '#1e1b4b', '#b45309'); starry(g, w, t, 14); houses(g, w, h, '#450a0a', '#7f1d1d', '#fde68a');
      for (let i = 0; i < 7; i++) { const x = 20 + i * 42, y = 26 + sin(i / 6 * Math.PI) * 26 + sin(t * 1.6 + i) * 2; dot(g, '#facc15', x + 5, y - 5, 8); g.fillStyle = '#dc2626'; g.fillRect(x, y, 18, 16); g.fillStyle = '#f87171'; g.fillRect(x + 6, y, 5, 16); dot(g, '#facc15', x + 7, y + 17) }
    });
    const drum = k.group(T[0], 0, T[1]); k.block(...T, .32); k.tube(.4, .5, '#b91c1c', 0, .55, 0, drum, .32); k.tube(.42, .06, '#facc15', 0, .8, 0, drum); const skin = k.tube(.37, .03, '#fdf6e3', 0, .84, 0, drum);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .3; k.box(.06, .34, .06, '#5b3413', cos(a) * .3, .17, sin(a) * .3, drum) }
    const sticks = [-1, 1].map(s => { const b = k.box(.035, .035, .5, '#d6a86c', s * .13, .92, .16, drum); b.rotation.x = .3; return b });
    const lion = k.group(.3, 0, .6), body = k.group(0, 0, 0), head = k.group(0, .34, .42); lion.add(body); body.add(head);
    k.add(shape((add, box) => { box(-4, 0, 0, 9, 7, 5, '#dc2626'); box(-4, 6, 0, 9, 1, 6, '#facc15'); box(-3, 0, 5, 7, 3, 2, '#dc2626'); box(-3, 2, 5, 7, 1, 2, '#f8fafc'); for (const x of [-3, 2]) { box(x, 4, 5, 2, 2, 1, '#f8fafc'); add(x + (x < 0 ? 1 : 0), 4, 6, '#1f2937') } box(0, 3, 6, 1, 1, 2, '#16a34a'); box(0, 7, 2, 1, 3, 1, '#facc15'); box(-5, 5, 1, 1, 3, 2, '#facc15'); box(5, 5, 1, 1, 3, 2, '#facc15') }), { x: 0, y: 0, z: 0, size: .62, to: head });
    k.add(shape((add, box) => { for (let z = 0; z < 14; z++) { const c1 = z % 4 < 2 ? '#dc2626' : '#facc15'; box(-3, 3, -z, 7, 4, 1, c1) } box(0, 7, -14, 1, 4, 1, '#facc15'); for (const [x, z] of [[-3, 0], [2, 0], [-3, -12], [2, -12]]) { box(x, 0, z, 2, 3, 2, '#f8fafc'); box(x, 0, z, 2, 1, 2, '#1f2937') } }), { x: 0, y: 0, z: -.22, size: .56, to: body });
    lion.rotation.y = U; lion.scale.setScalar(1.05);
    k.add(CITRUS, { x: -5.15, y: 0, z: -4.2, size: 1.75, ry: U, block: .5 }); k.add(LETTERS, { x: 2.6, y: 0, z: -.3, size: .6, ry: U, block: .28 }); k.add(pic('oranges', ['...gg....', '..oooo...', '.oooooo..', '.oogooooo', 'oooooooo.', 'oooo.ooo.'], 4), { x: -2.1, y: 0, z: 4.2, size: .34, ry: U });
    let n = 0, busy = false; const s = k.use({ label: 'Beat the drum', at: TS, tag: [T[0], 1.45, T[1]], parts: [drum], act() {
      if (busy) return; n++; k.snd('boom', .2); k.snd('note', n % 2 ? 131 : 165);
      k.anim(200, q => { skin.position.y = .84 - sin(q * Math.PI) * .03; sticks[n % 2].rotation.x = .3 - sin(q * Math.PI) * .5 });
      if (n < 5) { k.say(n === 1 ? 'the lion opens an eye · keep the beat' : `beat ${n} of 5`); const h = .12 + n * .07; k.anim(420, q => { body.position.y = sin(q * Math.PI) * h; head.rotation.x = -sin(q * Math.PI) * .4 }); return }
      busy = true; n = 0; k.say('here comes the lion!'); for (let i = 0; i < 9; i++) k.later(() => { k.snd('note', i % 2 ? 165 : 131); k.anim(180, q => { sticks[i % 2].rotation.x = .3 - sin(q * Math.PI) * .5 }) }, i * 420);
      k.anim(k.reduce ? 1 : 3900, q => { const a = q * TAU; lion.position.set(.3 + sin(a) * .95, 0, .6 + (cos(a) - 1) * .95 * (q < .98 ? 1 : 0)); lion.rotation.y = U + a + (q < 1 ? 1.57 * min(1, q * 6, (1 - q) * 6) : 0); body.position.y = Math.abs(sin(q * 28)) * .34; head.rotation.x = -Math.abs(sin(q * 28)) * .5; head.rotation.z = sin(q * 40) * .15 })
        .then(() => { lion.position.set(.3, 0, .6); lion.rotation.y = U; body.position.y = 0; head.rotation.set(0, 0, 0); busy = false; won(k, c, 'Gong xi fa cai!', C, [.3, .9, .6]) });
    } });
  },

  // the table for breaking the fast: five dishes, and the evening comes while it fills
  ramadan(k, c) {
    let n = 0, dusk = 0, set = false; const age = moonAge(Date.now());
    k.mood({ fairy: ['#fde68a', '#fbbf24', '#5eead4'], lamp: 0xffc070, air: '#c4b5fd' }); k.bed('#115e59'); k.rug(rug('#134e4a', '#fbbf24', diamond('#fde68a'), 10)); k.hat(HATS.kopiah, .11);
    k.window((g, w, h, t) => {
      sky(g, w, h, mix2('#7dd3fc', '#1e1b4b', dusk), mix2('#fde68a', '#c2410c', dusk)); if (dusk > .6) starry(g, w, t, 16);
      dot(g, '#fef3c7', 226, 40 + dusk * 92, 20); if (dusk > .8) { g.save(); g.translate(70, 40); g.fillStyle = '#fef3c7'; g.fill(new Path2D(phase(age, 13))); g.restore() }
      const s = mix2('#475569', '#1c1917', dusk); g.fillStyle = s; g.fillRect(136, 96, 56, 84); for (let i = 0; i < 6; i++) g.fillRect(140 + i * 4, 92 - i * 4, 48 - i * 8, 4); g.fillRect(163, 60, 3, 12); g.fillRect(206, 62, 10, 118); g.fillRect(203, 58, 16, 5); g.fillRect(209, 46, 4, 14);
      houses(g, 130, h, s, mix2('#92400e', '#292524', dusk), dusk > .5 ? '#fde68a' : '#94a3b8'); g.fillStyle = s; g.fillRect(0, 164, w, 16);
    });
    const mat = k.group(T[0], 0, T[1]); k.box(1.9, .02, 1.5, '#0f766e', 0, .012, 0, mat); k.box(1.7, .022, 1.3, '#115e59', 0, .014, 0, mat); const tb = table(k, T, '#fdf6e3', '#0f766e');
    const D = [['dates', pic('dates', ['.nNnN.', 'nNnNnN', 'eeeeee', '.eeee.'], 5)], ['kolak, warm', pic('kolak', ['.yoyoy.', 'ggggggg', '.ggggg.', '..ggg..'], 6)], ['fritters', pic('gor', ['..yaY..', '.aYaya.', 'yayaYay', 'wwwwwww'], 6)], ['iced fruit', pic('es', ['.r.g...', 'pwrwpw.', 'PPrPPP.', 'PgPPrP.', '.PPPP..'], 5)], ['rice and chicken', pic('nasi', ['...w....', '..www.a.', '.wwwwaa.', 'gwwwwaag', '.ssssss.'], 6)]];
    const at = [[0, -.24], [.27, .02], [-.27, -.02], [.14, .27], [-.17, .27]], dish = D.map(([, p], i) => { const g = k.add(p, { x: at[i][0], y: .5, z: at[i][1], size: .2, ry: U, to: tb }); g.visible = false; return g });
    k.add(pic('kentong', ['.aaaaaa.', 'aaaaaaaa', 'aakkkkaa', 'aaaaaaaa', '.aaaaaa.'], 5), { x: 2.6, y: .34, z: -.3, size: .34, ry: U }); k.box(.08, .36, .08, '#5b3413', 2.42, .18, -.16); k.box(.08, .36, .08, '#5b3413', 2.78, .18, -.44); k.block(2.6, -.3, .3);
    k.add(SHOES, { x: -5.1, y: 0, z: 2.95, size: .1, ry: 1.57 }); const L = k.add(shape((add, box) => { box(-2, 0, -2, 5, 1, 5, '#b45309'); for (let y = 1; y < 6; y++) for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) add(x, y, z, '#d97706'); box(-1, 1, -1, 3, 4, 3, '#fde68a'); box(-2, 6, -2, 5, 1, 5, '#d97706'); box(-1, 7, -1, 3, 1, 3, '#d97706'); add(0, 8, 0, '#facc15') }), { x: -2.2, y: 0, z: 4.2, size: .6, glow: '#ffd27a' });
    const s = k.use({ label: 'Set the table', at: TS, tag: [T[0], 1.3, T[1]], parts: [tb, mat], act() {
      if (n >= 5) { if (set) k.say('Everything is ready. There is a plate for you too.'); return }
      pop(k, dish[n]); k.snd('note', [330, 370, 392, 440, 494][n]); k.say(`${D[n][0]} · ${++n} of 5`); const from = dusk, to = n / 5; k.anim(1200, q => { dusk = from + (to - from) * q; k.reduce && k.peek() });
      if (n === 5) { s.name('Look at the table'); k.later(() => { k.light('#ffd27a', T[0] + .3, 1.3, T[1] + .3, 7); k.focus(-.6, 1.1, -1.6, 4200); won(k, c, 'The sun is down. Come and sit, it is time to break the fast.', ['#fde68a', '#5eead4']); k.later(() => { set = true }, 5000) }, 1500) }
    } });
    k.tick((dt, t) => { if (!k.reduce) L.rotation.y = sin(t * .5) * .3 });
  },

  // guests at the door, and jars that empty as fast as they fill
  lebaran(k, c) {
    const C = ['#16a34a', '#facc15', '#fdf6e3'];
    k.mood({ fairy: ['#4ade80', '#fde68a'], lamp: 0xffd9a0 }); k.bed('#15803d'); k.rug(rug('#166534', '#fde68a', diamond('#a3e635'), 10)); k.hat(HATS.peci, .13);
    k.window((g, w, h, t, night) => {
      sky(g, w, h, night ? '#1e1b4b' : '#7dd3fc', night ? '#7c2d12' : '#fef3c7'); hill(g, w, h, night ? '#14532d' : '#4d9a5b', 122, 12, 44);
      [['#dc2626', 50, 60], ['#7c3aed', 130, 34], ['#f97316', 214, 70]].forEach(([col, x, y], i) => { x += sin(t * .3 + i) * 8; y += sin(t * .5 + i * 2) * 5; g.fillStyle = col; g.fillRect(x, y, 24, 22); g.fillRect(x + 4, y - 6, 16, 6); g.fillRect(x + 6, y + 22, 12, 6); g.fillStyle = '#fde68a'; g.fillRect(x + 9, y - 6, 6, 34) });
      houses(g, w, h, night ? '#57534e' : '#fdf6e3', '#b45309', night ? '#fde68a' : '#7dd3fc');
    });
    const tb = table(k, T, '#fdf6e3', '#16a34a'), fill = ['#d6a86c', '#facc15', '#92400e'].map((col, i) => { const x = -.26 + i * .26, z = i === 1 ? -.16 : .14, m = k.tube(.095, .2, col, x, .6, z, tb); k.mesh(m.geometry.clone(), '#e0f2fe', x, .61, z, tb, { transparent: true, opacity: .35 }).scale.set(1.18, 1.2, 1.18); k.tube(.115, .05, '#dc2626', x, .74, z, tb); return m });
    k.add(TINS, { x: 2.6, y: 0, z: -.3, size: .72, ry: U, block: .3 }); k.add(pic('ketupat', ['....l....', '...lgl...', '..lglgl..', '.lglglgl.', 'lglglglgl', '.lglglgl.', '..lglgl..', '...lgl...', '...l.l...', '..l...l..'], 3), { x: -5.2, y: 1.6, z: -4.2, size: 1.1, ry: U, hang: 1 }); k.add(SHOES, { x: -5.1, y: 0, z: 2.95, size: .1, ry: 1.57 });
    const WHO = [['a neighbour', { shirt: '#7c3aed', trousers: '#334155', pocket: '#5b21b6', cap: '#1f2937', glasses: false }], ['a cousin', { shirt: '#f97316', trousers: '#1e3a8a', pocket: '#c2410c' }], ['an uncle', { shirt: '#2563eb', trousers: '#44403c', pocket: '#1d4ed8', cap: '#1f2937', glasses: false }]];
    let n = 0, empty = false, busy = false; const level = (i, v) => { fill[i].scale.y = v; fill[i].position.y = .5 + .1 * v };
    const s = k.use({ label: 'Open the door for a guest', at: TS, tag: [T[0], 1.4, T[1]], parts: [tb], async act() {
      if (busy) return; busy = true; const i = n % 3;
      if (empty) { empty = false; k.snd('note', 523); await k.anim(700, q => level(i, .06 + .94 * q)); n++; busy = false; if (n === 3) won(k, c, 'Three guests, and every jar is full again.', C); else k.say(`jar ${n} of 3 is full again`); s.name('Open the door for a guest'); return }
      const [who, look] = WHO[i], p = k.person(look, -5.5, 3.7); k.snd('note', 659); k.later(() => k.snd('note', 523), 260); k.say('ding dong');
      await p.to(-3.5, 2, 2.4); p.face(k.me.x, k.me.z); k.say(`${who}: mohon maaf lahir dan batin!`, 3600); k.anim(900, q => { p.a.armL.rotation.x = p.a.armR.rotation.x = -1.2 * sin(q * Math.PI) }); await k.wait(1700);
      p.face(...T); await k.anim(1100, q => level(i, 1 - .94 * q)); k.say(`${who} loves these cookies`); await k.wait(900); await p.to(-5.5, 3.7, 2.6); p.g.visible = false; empty = true; busy = false; s.name('Fill the empty jar'); k.say('one jar is empty');
    } });
  },

  // six boxes of food for the neighbours: pack them, then take them to the door
  adha(k, c) {
    const C = ['#16a34a', '#a3e635', '#d6a86c'];
    k.mood({ fairy: ['#a3e635', '#fde68a'], lamp: 0xffe0a8 }); k.bed('#4d7c0f'); k.rug(rug('#3f6212', '#fde68a', disc(['#a3e635', '#fdf6e3']), 10)); k.hat(HATS.adha, .1);
    k.window((g, w, h, t, night) => {
      sky(g, w, h, night ? '#0f1d3a' : '#7dd3fc', night ? '#334155' : '#ecfccb'); if (!night) cloud(g, (t * 5) % 340 - 44, 40); hill(g, w, h, night ? '#14532d' : '#65a30d', 112, 10, 50); hill(g, w, h, night ? '#166534' : '#84cc16', 142, 6, 30);
      [[60, 118, '#f8fafc', '#1f2937'], [140, 128, '#92400e', '#5b3413'], [216, 116, '#e2e8f0', '#64748b']].forEach(([x, y, a, b], i) => { const e = sin(t * .8 + i * 2) > .3 ? 6 : 0; g.fillStyle = a; g.fillRect(x, y, 30, 16); g.fillRect(x + 28, y - 6 + e, 12, 12); g.fillStyle = b; g.fillRect(x + 6, y + 2, 8, 7); g.fillRect(x + 3, y + 16, 4, 9); g.fillRect(x + 23, y + 16, 4, 9) });
      for (let i = 0; i < 9; i++) { g.fillStyle = '#92400e'; g.fillRect(i * 34, 150, 5, 24) } g.fillRect(0, 156, w, 4);
    });
    const mat = k.group(T[0], 0, T[1]); k.block(...T, .42, .3); k.box(1.35, .02, 1, '#16a34a', 0, .015, 0, mat); k.box(1.35, .022, .06, '#a3e635', 0, .017, 0, mat);
    const stack = k.group(T[0], 0, T[1]), BOX = shape((add, box) => { box(0, 0, 0, 8, 4, 8, '#d6a86c'); for (let i = 0; i < 32; i++) add(i % 8, i * 3 % 4, 7, '#c2925a'); box(1, 4, 1, 6, 1, 6, '#5b3413') }), FULL = shape((add, box) => { box(1, 0, 1, 6, 1, 6, '#16a34a'); box(2, 1, 2, 4, 1, 4, '#f8fafc'); box(4, 1, 2, 2, 1, 3, '#92400e') }), LID = shape((add, box) => { box(0, 0, 0, 9, 2, 9, '#c2925a'); box(4, 2, 0, 1, 1, 9, '#16a34a') });
    const boxes = Array.from({ length: 6 }, (_, i) => { const g = k.group(-.42 + i % 3 * .42, .03, i < 3 ? -.22 : .22); stack.add(g); k.add(BOX, { x: 0, y: 0, z: 0, size: .2, to: g }); const f = k.add(FULL, { x: 0, y: .16, z: 0, size: .09, to: g }), l = k.add(LID, { x: 0, y: .22, z: 0, size: .1, to: g }); f.visible = l.visible = false; return { g, f, l } });
    k.add(HAY, { x: -5.1, y: 0, z: -4.1, size: .95, ry: U, block: .55 }); k.add(LEAF, { x: 2.6, y: 0, z: -.3, size: .42, ry: U, block: .28 }); k.add(pic('pot', ['...dd...', '..eeee..', 'd.eeee.d', 'eeeeeeee', 'eeeeeeee', 'eeeeeeee', '.eeeeee.'], 6), { x: -2.1, y: 0, z: 4.2, size: .5, ry: U });
    let n = 0, done = false, busy = false; const s = k.use({ label: 'Pack a food box', at: TS, tag: [T[0], 1.1, T[1]], parts: [stack, mat], async act() {
      if (busy || done) { if (done) k.say('The boxes are on their way to six houses.'); return }
      if (n < 6) { const b = boxes[n++]; pop(k, b.f); k.snd('fold'); k.later(() => pop(k, b.l), 260); k.say(`box ${n} of 6 · rice, meat, a banana leaf under it`); if (n === 6) s.name('Take the boxes to the door'); return }
      busy = true; const x = stack.position.x, z = stack.position.z; k.snd('paper'); boxes.forEach(({ g }, i) => { const p = g.position.clone(); k.anim(600, q => g.position.set(p.x + (-.2 + i % 2 * .4 - p.x) * q, .03 + floor(i / 2) * .27 * q, p.z * (1 - q))) }); await k.wait(700);
      await k.anim(1700, q => { stack.position.set(x + (-5.1 - x) * q, sin(q * Math.PI) * .5, z + (2.95 - z) * q) }); done = true; busy = false; s.name('Look at the boxes'); won(k, c, 'Six boxes by the door, one for each neighbour.', C, [-4.9, 1, 3]);
    } });
  },

  // a beach ball, and a robot that throws it back. Press again while it is in the air to keep it going
  liburan(k, c) {
    const C = ['#f97316', '#2dd4bf', '#facc15'], G = '#fdf6e3';
    k.mood({ fairy: ['#2dd4bf', '#f97316', '#facc15'], lamp: 0xffe2b0, air: '#a5f3fc' }); k.bed('#0891b2'); k.rug(rug('#0e7490', '#fde68a', disc(['#f97316', '#fdf6e3']))); k.hat(HATS.liburan, .15);
    k.window((g, w, h, t, night) => {
      sky(g, w, h, night ? '#0f1d3a' : '#38bdf8', night ? '#7c2d12' : '#bae6fd'); dot(g, night ? '#fef3c7' : '#fde047', 210, 30, 24); if (!night) cloud(g, (t * 6) % 340 - 44, 50);
      g.fillStyle = night ? '#164e63' : '#0891b2'; g.fillRect(0, 96, w, 50); for (let i = 0; i < 12; i++) { g.fillStyle = '#e0f2fe'; g.fillRect((i * 47 + t * 9) % (w + 20) - 20, 102 + i % 4 * 10, 16, 2) }
      g.fillStyle = '#fde68a'; g.fillRect(0, 140 + sin(t) * 3, w, 40); const x = 60 + sin(t * .2) * 40; g.fillStyle = '#f8fafc'; for (let i = 0; i < 6; i++) g.fillRect(x, 66 + i * 5, 4 + i * 4, 5); g.fillStyle = '#b91c1c'; g.fillRect(x - 10, 97, 36, 6);
      g.fillStyle = '#92400e'; for (let i = 0; i < 9; i++) g.fillRect(262 - i, 92 + i * 8, 6, 8); g.fillStyle = '#15803d'; for (const d of [-1, 1]) for (let i = 0; i < 6; i++) g.fillRect(262 + d * i * 6, 86 + i * i * .8, 8, 5);
    });
    const ball = k.group(1.5, .24, 2.75); k.add(shape(add => { for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) for (let z = -4; z <= 4; z++) { const d = hypot(x, y, z); if (d <= 4.5 && d > 3) add(x, y, z, ['#f97316', G, '#2dd4bf', G, '#facc15', G][floor((Math.atan2(z, x) + Math.PI) / TAU * 5.99)]) } }), { x: 0, y: -.21, z: 0, size: .42, to: ball });
    k.add(BOARD, { x: -5.35, y: 0, z: -4.45, size: 2.1, ry: U }).rotation.z = -.08; k.add(PARASOL, { x: T[0], y: 0, z: T[1], size: 1.9, block: .12 }); k.box(1.5, .02, .7, '#f472b6', T[0] - .2, .014, T[1] + .5).rotation.y = .2; k.box(1.5, .021, .12, '#fdf6e3', T[0] - .2, .015, T[1] + .5).rotation.y = .2;
    k.add(pic('bucket', ['..eee..', '.e...e.', 'rrrrrrr', '.ryyyr.', '.rrrrr.', '..rrr..'], 5), { x: 2.6, y: 0, z: -.3, size: .42, ry: U }); k.block(2.6, -.3, .2);
    const HOME = [1.5, .24, 2.75], BOT = [3.05, 1.1, 2.7]; let st = 'rest', run = 0, best = 0, armed = false, won1 = false;
    const fly = (a, b, ms, h) => k.anim(ms, q => { ball.position.set(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + sin(q * Math.PI) * h, a[2] + (b[2] - a[2]) * q); ball.rotation.z -= .12; ball.rotation.x += .07 });
    async function rally() {
      for (;;) {
        st = 'away'; armed = false; k.snd('note', 330 + run * 30); await fly(ball.position.toArray(), BOT, 720, .8); k.wave(); k.snd('note', 294);
        st = 'back'; k.say(run ? `${run} in a row · press when it comes back` : 'here it comes · press to hit it back', 1500); await fly(BOT, [k.me.x + .35, .95, k.me.z], 950, 1); // still in the air for a moment: a late press counts too
        if (!armed) { st = 'fall'; await k.wait(k.reduce ? 900 : 260) } if (!armed) break; run++;
        if (run === 5 && !won1) { won1 = true; won(k, c, 'Five in a row! The robot wants a rematch.', C, [ball.position.x, 1.2, ball.position.z]) }
      }
      st = 'drop'; const f = ball.position.toArray(); await k.anim(520, q => { ball.position.set(f[0] + (HOME[0] - f[0]) * q, HOME[1] + (f[1] - HOME[1]) * (1 - q) + Math.abs(sin(q * 9)) * .25 * (1 - q), f[2] + (HOME[2] - f[2]) * q) });
      best = max(best, run); if (run) k.say(`${run} in a row${best > run ? `, best ${best}` : ''}`); else k.say('it bounced away · press again when the ball comes back'); run = 0; st = 'rest'; s.name('Throw the beach ball');
    }
    const s = k.use({ label: 'Throw the beach ball', at: [1.05, 2.75], tag: [1.5, .95, 2.75], parts: [ball], act() { if (st === 'rest') { s.name('Hit it back'); rally() } else if (st === 'back' || st === 'fall') { if (!armed) { armed = true; k.snd('click') } } } });
  },

  // who finishes the crackers first, Adam or the robot
  merdeka(k, c) {
    const R = '#dc2626', W = '#f8fafc';
    k.mood({ fairy: [R, W], lamp: 0xffe0c0 }); k.bed(R); k.rug(rug(R, W, disc([W]))); k.hat(HATS.merdeka, .07, .06);
    k.window((g, w, h, t, night) => {
      sky(g, w, h, night ? '#0f1d3a' : '#60a5fa', night ? '#334155' : '#dbeafe'); if (!night) { cloud(g, (t * 5) % 340 - 44, 56); cloud(g, (t * 4 + 180) % 340 - 44, 30) } houses(g, w, h, night ? '#57534e' : '#fdf6e3', '#b45309', night ? '#fde68a' : '#7dd3fc');
      for (let r = 0; r < 2; r++) for (let i = 0; i < 13; i++) { const x = i * 24 - 6, y = 12 + r * 26 + sin(i / 12 * Math.PI) * 16 + sin(t * 3 + i) * 1.5; for (let j = 0; j < 4; j++) { g.fillStyle = (i + r) % 2 ? R : W; g.fillRect(x + j * 2, y + j * 4, 16 - j * 4, 4) } }
      g.fillStyle = '#d6a86c'; g.fillRect(140, 60, 4, 120); for (let j = 0; j < 8; j++) { const y = 62 + sin(t * 4 - j * .6) * 2; g.fillStyle = R; g.fillRect(144 + j * 6, y, 6, 14); g.fillStyle = W; g.fillRect(144 + j * 6, y + 14, 6, 14) }
    });
    const f = k.group(0, 0, 0); for (const x of [1.35, 3.95]) { k.box(.07, 2.3, .07, '#d6a86c', x, 1.15, 3.15, f); k.block(x, 3.15, .06) } k.box(2.75, .06, .06, '#d6a86c', 2.65, 2.28, 3.15, f); for (let i = 0; i < 11; i++) k.box(.15, .14, .02, i % 2 ? R : W, 1.5 + i * .23, 2.17, 3.15, f);
    const CR = shape(add => { for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) { const d = hypot(x, y); if (d <= 5.3 && ((x * 3 + y * 5 + 90) % 7 || d > 4)) add(x, y, 0, (x + y + 20) % 3 ? '#fdf6e3' : '#fde68a') } }), crisp = [[2.05, 1.5], [3.2, 1.28]].map(([x, y]) => { const g = k.group(x, 2.25, 2.98); f.add(g); k.box(.012, 2.05 - y, .012, '#f8fafc', 0, -(2.05 - y) / 2, 0, g); const p = k.group(0, y - 2.25, 0); g.add(p); k.add(CR, { x: 0, y: -.17, z: 0, size: .36, to: p }); return { g, p } });
    k.add(POLE, { x: -5.2, y: 0, z: -4.2, size: 2.5, ry: U, block: .3 }); k.add(TIN, { x: 2.6, y: 0, z: -.3, size: .62, ry: U, block: .28 }); k.add(pic('sack', ['.n....n.', 'aaaaaaaa', 'aaaaaaaa', 'aarrrraa', 'aawwwwaa', 'aaaaaaaa', 'aaaaaaaa', '.aaaaaa.'], 5), { x: T[0], y: 0, z: T[1], size: .75, ry: U, block: .3 });
    const NEED = 14; let on = false, me = 0, bot = 0, t1 = 0, rest = 0; const size = () => { crisp[0].p.scale.setScalar(max(.02, 1 - me / NEED)); crisp[1].p.scale.setScalar(max(.02, 1 - bot / NEED)) };
    k.tick((dt, t) => { if (!k.reduce) crisp.forEach((x, i) => { x.g.rotation.x = sin(t * 2 + i) * .05 + (on ? sin(t * 9 + i * 2) * .06 : 0) }); if (!on) return; t1 -= dt; if (t1 <= 0) { bot++; t1 = .42 + random() * .34; size(); k.wave(); if (bot >= NEED) end(false) } });
    // who is still pressing fast when it ends sees the result first, not a new race
    function end(ok) { on = false; rest = performance.now() + 1500; s.name('Race again'); if (ok) { won(k, c, `You finished first! ${bot} of ${NEED} bites for the robot.`, [R, W], [2, 1.5, 2.8]) } else { k.say('The robot ate it first. Again?', 4200, true); k.snd('close') } k.later(() => { if (!on) { me = bot = 0; size() } }, 2600) }
    const s = k.use({ label: 'Cracker race with the robot', at: [2.05, 2.5], tag: [2.65, 2.6, 3.1], parts: [f], act() {
      if (!on) { if (performance.now() < rest) return; me = bot = 0; size(); on = true; t1 = 1.2; k.say('no hands! press as fast as you can', 2200); k.snd('toggle'); s.name('Bite!'); return }
      me++; size(); k.snd('click'); if (me % 5 === 0) k.say(`${me} of ${NEED} bites, the robot has ${bot}`, 1400); if (me >= NEED) end(true);
    } });
  },

  // lights out, a torch, and three ghosts who only show in its beam
  hantu(k, c) {
    const C = ['#f97316', '#a78bfa', '#a3e635'], was = k.night();
    k.mood({ fairy: ['#f97316', '#7c3aed'], lamp: 0xff9a4a, air: '#a78bfa' }); k.bed('#4c1d95'); k.rug(rug('#2e1065', '#f97316', disc(['#f97316', '#a78bfa']))); k.hat(HATS.hantu, .24, .06);
    k.window((g, w, h, t) => {
      sky(g, w, h, '#1e1033', '#6b2f5f'); starry(g, w, t, 12); g.fillStyle = '#fde68a'; g.beginPath(); g.arc(204, 58, 30, 0, 7); g.fill(); g.fillStyle = '#fbbf24'; g.fillRect(190, 48, 8, 8); g.fillRect(210, 66, 10, 6); hill(g, w, h, '#1c1130', 140, 10, 36);
      g.fillStyle = '#120a20'; g.fillRect(56, 84, 9, 80); for (const [x, y, l, d] of [[60, 104, 30, 1], [60, 92, 24, -1], [62, 120, 34, 1], [58, 116, 26, -1]]) for (let i = 0; i < l; i += 4) g.fillRect(x + i * d, y - i * .8, 5, 4);
      for (let i = 0; i < 5; i++) { const x = (i * 71 + t * (16 + i * 4)) % (w + 40) - 20, y = 40 + i * 17 % 46 + sin(t * 3 + i) * 6, f = sin(t * 10 + i) > 0 ? -4 : 3; g.fillStyle = '#0b0614'; g.fillRect(x, y, 6, 5); g.fillRect(x - 9, y + f, 9, 4); g.fillRect(x + 6, y + f, 9, 4) }
    });
    k.add(BARE, { x: -5.2, y: 0, z: -4.2, size: 2.2, ry: U, block: .3 }); k.add(PUMP, { x: 2.6, y: 0, z: -.3, size: .62, ry: U, glow: '#fb923c', block: .3 }); k.add(PUMP, { x: 3.1, y: 0, z: .2, size: .36, ry: .3 }); k.add(PUMP, { x: -2.1, y: 0, z: 4.2, size: .44, ry: U + .2 });
    const g = k.group(T[0], 0, T[1]); k.block(...T, .24); k.tube(.24, .5, '#5b3413', 0, .25, 0, g); const torch = k.group(0, .56, 0); g.add(torch); const h = k.tube(.05, .3, '#1f2937', 0, 0, 0, torch), e = k.tube(.09, .1, '#facc15', .19, 0, 0, torch); h.rotation.z = e.rotation.z = 1.57; torch.rotation.y = .4;
    const beam = k.beam(), HIDE = [[-4.6, .1], [4.4, .4], [.6, 4.1], [-3.9, -2.9], [2.4, -1.6], [-1.2, -1.4], [4.6, 3.9], [-3.6, 2.9]], ghosts = [0, 1, 2].map(() => { const x = k.add(GHOST, { x: 0, y: .25, z: 0, size: .85, ry: U }); x.visible = false; return { x, seen: 0, found: false } });
    let on = false, n = 0;
    k.tick((dt, t) => {
      ghosts.forEach((q, i) => { if (!k.reduce) q.x.position.y = .25 + sin(t * 2 + i * 2) * .08 }); if (!on) return; beam.aim();
      ghosts.forEach((q, i) => { if (q.found) return; const dx = q.at[0] - k.me.x, dz = q.at[1] - k.me.z, d = hypot(dx, dz), a = Math.abs(Math.atan2(sin(Math.atan2(dx, dz) - k.yaw()), cos(Math.atan2(dx, dz) - k.yaw()))); const lit = d < 1.1 || (d < 3.4 && a < .42); q.x.visible = lit; q.seen = lit ? q.seen + dt : 0; if (q.seen > .35) { q.found = true; n++; k.snd('open'); k.burst(q.at[0], .8, q.at[1], ['#f8fafc', '#a78bfa'], 20); if (n < 3) k.say(`found one · ${3 - n} still in the dark`); else end() } });
    });
    function end() { on = false; beam.on(false); k.setNight(was); torch.visible = true; ghosts.forEach((q, i) => { q.x.visible = true; const a = i / 3 * TAU; k.anim(900, z => { q.x.position.x = q.at[0] + (.3 + sin(a) * .9 - q.at[0]) * z; q.x.position.z = q.at[1] + (.6 + cos(a) * .9 - q.at[1]) * z }) }); k.later(() => ghosts.forEach((q, i) => k.anim(3600, z => { const a = i / 3 * TAU + z * 9; q.x.position.x = .3 + sin(a) * .9; q.x.position.z = .6 + cos(a) * .9 })), 950); k.later(() => { ghosts.forEach(q => { q.x.visible = false }); s.name('Take the torch') }, 6800); won(k, c, 'All three found. They only wanted to dance.', C, [.3, .8, .6]) }
    const s = k.use({ label: 'Take the torch', at: TS, tag: [T[0], 1.15, T[1]], parts: [g], act() {
      if (on) { on = false; beam.on(false); torch.visible = true; ghosts.forEach(q => { q.x.visible = false }); k.setNight(was); s.name('Take the torch'); return }
      n = 0; const l = [...HIDE].sort(() => random() - .5); ghosts.forEach((q, i) => { q.at = l[i]; q.found = false; q.seen = 0; q.x.position.set(q.at[0], .25, q.at[1]); q.x.visible = false }); torch.visible = false; k.setNight(true); beam.on(true); on = true; k.snd('close'); s.name('Put the torch back'); k.say('Lights out. Walk around, three ghosts hide in the dark.', 4200);
    } });
    k.keep(() => { if (on) k.setNight(was) });
  },
};
function mix2(a, b, k) { a = hex(a); b = hex(b); return '#' + a.map((x, i) => round(x + (b[i] - x) * k).toString(16).padStart(2, '0')).join('') }

// a special day alone: its object on a stand in the middle of the way, and a rug in its colours
function stand(k, pts) {
  const n = {}; pts.forEach(p => { n[p[3]] = (n[p[3]] || 0) + 1 }); const top = Object.keys(n).sort((a, b) => n[b] - n[a]);
  const span = a => max(...pts.map(p => p[a])) - min(...pts.map(p => p[a])) + 1, size = min(.95, 1.05 * span(1) / max(span(0), span(2))); // wide ones stay on their stand
  k.box(.9, .34, .9, '#2f3b40', T[0], .17, T[1]).rotation.y = U; k.block(...T, .4); k.add(pts, { x: T[0], y: .34, z: T[1], size, ry: U, glow: '#ffe4b5' }); k.mood({ fairy: top.slice(0, 3) });
}

export default function dress(c, pack) {
  const el = document.getElementById('c'), kit = el && el._room; if (!kit || !c.first) return;
  const own = pack.slots.desk || pack.slots.stickers; if (!ROOMS[c.id] && !(own && own.pts)) return;
  const k = kit.open(); ROOMS[c.id] ? ROOMS[c.id](k, c) : stand(k, own.pts); return () => k.off();
}
