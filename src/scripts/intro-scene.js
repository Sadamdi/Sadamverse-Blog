// The world behind the letters of the arrival animation (Intro.astro): a small pixel town that rises, turns its lights on and
// sinks again when the page opens. On an ordinary day it follows the visitor's clock and the page's theme; while a yearly theme
// or a special day is on it uses that look's own pictures from season-looks.js: the thing in the street, what hangs on the
// string and what drifts by, so every edition gets another picture without anything to draw here.
//   - everything is drawn once on small canvases, one pixel to a cell, and only moved with transforms and opacity after that,
//     so it stays smooth while the 3D desk is being built
//   - Nyepi and the days of remembrance (season.quiet) get no town, only the log and the letters
import { ART, THINGS, PAL, airOf, introOf, tint } from './season-looks.js';
import { lite } from './events/perf.js';

const rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.random() * l.length | 0], int = (a, b) => Math.round(rnd(a, b));
const OUT = 'cubic-bezier(.23,1,.32,1)', IO = 'cubic-bezier(.77,0,.175,1)';
// a sky: its bands from the top down, then the colours of the far town, the near town, the street and the windows
const SKY = {
  day: [['#7cc6f2', '#97d3f5', '#b5e0f7', '#d3edf8', '#ecf7f6'], '#a5cfe2', '#5f97ae', '#28505e', '#fff3c4'],
  dawn: [['#eba79c', '#f3bda3', '#f8d0ae', '#fbe2c2', '#fdf0da'], '#e0aea2', '#a4727e', '#4f3b4e', '#fff0bd'],
  dusk: [['#46386e', '#6d4a83', '#a85c8c', '#e0807f', '#f7b080'], '#8d5789', '#513865', '#271d3e', '#ffd27a'],
  night: [['#060a16', '#09101f', '#0d182b', '#122338', '#183046'], '#172c40', '#0e1d2d', '#050b13', '#fbd46d'],
  winter: [['#a9cce4', '#bdd9eb', '#d1e5f1', '#e3eff6', '#f1f7fa'], '#b7ccd9', '#7f9caf', '#dfeaf1', '#ffe08a'],
  snowy: [['#08101f', '#0c1930', '#122541', '#1a3454', '#254766'], '#1d3a57', '#12283f', '#c9d8e6', '#ffd873'],
  haunt: [['#0f0a1e', '#1b1032', '#301848', '#54274f', '#8a3d3f'], '#331a48', '#190e2a', '#08050f', '#f59e0b'],
  lantern: [['#3d0c18', '#66131f', '#992029', '#cf4433', '#f29a4e'], '#8c2430', '#4a1020', '#24070f', '#ffd76a'],
  fasting: [['#0a1c36', '#103050', '#1a4968', '#2f6f7d', '#7db09a'], '#1f5068', '#0e2c42', '#061521', '#fcd98a'],
  festive: [['#8ed0b9', '#a9ddc6', '#c6e9d4', '#e0f3de', '#f7f7dd'], '#a3d0b4', '#4f9078', '#22513f', '#fff3c4'],
  beach: [['#2fb0e3', '#5cc5ea', '#8dd8ee', '#c0ebf0', '#fdf1c8'], '#7fc4cf', '#2f8c8c', '#e2c48a', '#fff3c4'],
};
// per theme: the sky by light and dark page, the far and the near town, and the colours the letters take in turn with their edge
const L = (f, e) => [f, e], TOWN = [['tower'], ['tower', 'rack', 'tower', 'gable', 'rack']], KAMPUNG = [['tower', 'hill'], ['gable', 'dome', 'gable', 'palm', 'gable']];
const LOOK = {
  natal: [['winter', 'snowy'], [['tower', 'pine'], ['gable', 'pine', 'pine', 'gable', 'pine']], L([PAL.r, PAL.g], '#ffffff')],
  newyear: [['dusk', 'night'], TOWN, L([PAL.y, PAL.p, PAL.t, '#60a5fa', PAL.o], '#1e1b4b')],
  imlek: [['lantern', 'lantern'], [['tower', 'pagoda'], ['pagoda', 'gable', 'pagoda', 'gable']], L([PAL.y], '#7c2d12')],
  ramadan: [['fasting', 'fasting'], KAMPUNG, L([PAL.Y], '#92400e')],
  lebaran: [['festive', 'fasting'], KAMPUNG, L(['#ffffff', PAL.Y], '#166534')],
  adha: [['festive', 'fasting'], [['hill'], ['gable', 'tree', 'hill', 'tree']], L(['#ffffff'], '#166534')],
  liburan: [['beach', 'dusk'], [['hill'], ['palm', 'gable', 'palm', 'palm']], L(['#ffffff', PAL.Y], '#0e7490')],
  merdeka: [['day', 'dusk'], [['tower', 'hill'], ['gable', 'flag', 'gable', 'palm', 'flag']], L([PAL.r, '#ffffff'], '#7f1d1d')],
  hantu: [['haunt', 'haunt'], [['bare', 'hill'], ['crooked', 'bare', 'crooked', 'bare']], L([PAL.o], '#431407')],
  valentine: [['dawn', 'dusk'], TOWN, L(['#ffffff', '#fecdd3'], '#9f1239')], diwali: [['dusk', 'dusk'], TOWN, L([PAL.y], '#7c2d12')], moonfest: [['dusk', 'night'], [['tower'], ['pagoda', 'gable', 'pagoda', 'tree']], L([PAL.Y], '#78350f')],
  ...Object.fromEntries(['isra', 'maulid', 'muharram'].map(k => [k, [['fasting', 'fasting'], KAMPUNG, L([PAL.Y], '#92400e')]])), easter: [['festive', 'dusk'], [['hill'], ['gable', 'tree', 'gable', 'hill']], L(['#ffffff'], '#166534')], earthday: [['festive', 'night'], [['hill'], ['tree', 'gable', 'tree', 'hill']], L(['#ffffff'], '#166534')],
};
// the first look of a theme is its own pack, which keeps its drawings to itself: [the thing, what hangs, it flies]
const FIRST = {
  natal: [['tree'], [['bell'], ['star', PAL.y], ['ball']]], newyear: ['tower', [['star', PAL.y], ['ribbon', PAL.p, PAL.t], ['star', PAL.t]]], imlek: [['drum', PAL.r, PAL.y], [['lamp', PAL.r, PAL.y]]], ramadan: [['lamp', PAL.o, PAL.Y], [['lamp', PAL.o, PAL.Y], ['moon'], ['star', PAL.Y]]],
  lebaran: [['ketupat'], [['ketupat'], ['blossom', PAL.w, PAL.y]]], adha: [['cow'], [['leaf', PAL.g, PAL.l], ['blossom', PAL.w, PAL.y]]], liburan: [['kite', PAL.r, PAL.y], [['shell'], ['fish', PAL.o], ['ball']], true], merdeka: [['crisp'], [['pennon', PAL.r, PAL.w]]], hantu: [['pump'], [['bat', PAL.v], ['ghost'], ['pump']]],
  valentine: [['heart', PAL.r, PAL.p]], leap: ['lily'], easter: [['egg', PAL.p, PAL.w]], aprilfools: ['jack'], songkran: [['pistol', PAL.t, PAL.o]], earthday: [['tulip', PAL.r, PAL.y]], waisak: ['bodhi'], muharram: [['moon']], musicday: ['guitar'], games: [['shoe', PAL.r, PAL.w]], moonlanding: ['rocket'], sysadmin: ['rack'], cat: [['cat', PAL.o, PAL.Y]],
  programmer: ['bug'], moonfest: ['full', null, true], batik: ['canting'], diwali: [['candle']], sale11: [['tag', PAL.r, PAL.w]], sale12: ['trolley'], isra: [['moon']], maulid: ['book'], labour: ['wrench'], ascension: ['cloud', null, true], pancasila: ['shield'],
};
const ordinary = () => pick([['rocket'], [['robot', PAL.e, PAL.d]], ['rack'], [['cat', PAL.o, PAL.Y]], [['cup', PAL.t, PAL.w]]]);

// ---------- the town. Each building draws itself from the ground up and notes where its windows are
const BUILD = {
  tower: (R, h, w, lit) => { const W = int(9, 17), H = h * rnd(.55, 1) | 0; R(0, 0, W, H); if (Math.random() < .5) R(2, H, W - 4, 3); if (Math.random() < .5) R(W >> 1, H, 1, 9); for (let y = 4; y < H - 3; y += 4) for (let x = 2; x < W - 2; x += 3) if (Math.random() < .55) lit(x, y); return W },
  rack: (R, h, w, lit) => { const W = 13, H = h * rnd(.4, .7) | 0; R(0, 0, W, H); R(-1, H, W + 2, 1); R(3, H + 1, 1, 4); for (let y = 3; y < H - 2; y += 3) { lit(2, y, PAL.t); lit(4, y, Math.random() < .4 ? PAL.y : PAL.t); if (Math.random() < .6) lit(9, y, PAL.t) } return W },
  gable: (R, h, w, lit) => { const W = int(13, 19), H = h * rnd(.18, .3) | 0; R(1, 0, W - 2, H); for (let i = 0; i < W / 2; i++) R(i - 1, H + (i >> 1), W + 2 - i * 2, 1); R(W - 5, H, 2, 6); lit(3, H - 5); lit(W - 6, H - 5); return W },
  dome: (R, h, w, lit) => { const W = 21, H = h * .3 | 0; R(0, 0, W, H); for (let y = 0; y < 8; y++) { const r = Math.sqrt(64 - y * y) | 0; R(10 - r, H + y, r * 2 + 1, 1) } R(10, H + 8, 1, 4); for (const x of [-4, 23]) { R(x, 0, 3, H + 14); R(x - 1, H + 9, 5, 1); R(x + 1, H + 14, 1, 3) } for (const x of [4, 9, 14]) lit(x, H - 6); return W + 6 },
  pagoda: (R, h, w, lit) => { let y = 0, W = 19; for (let k = 0; k < 3; k++) { const s = k * 3, H = Math.max(5, h * .1 | 0); R(2 + s, y, W - 4 - s * 2, H); y += H; R(s - 1, y, W + 2 - s * 2, 1); R(s, y + 1, W - s * 2, 1); R(s - 2, y + 1, 1, 1); R(W + 1 - s, y + 1, 1, 1); lit(6 + (k > 1 ? 1 : 0), y - 4); if (k < 2) lit(11, y - 4); y += 2 } R(W >> 1, y, 1, 4); return W },
  pine: (R, h) => { const H = h * rnd(.25, .45) | 0, W = 13; R(5, 0, 2, 4); for (let i = 0; i < H; i++) { const r = Math.round((1 - i / H) * 6 * (.62 + .38 * (1 - i % 6 / 6))); R(6 - r, 3 + i, r * 2 + 1, 1) } return W - 2 },
  palm: (R, h) => { const H = h * rnd(.28, .42) | 0; R(6, 0, 1, H); R(7, 0, 1, H >> 1); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { R(6 + s * i, H + 1 - (i * i >> 4) + (i < 3 ? 1 : 0), 1, 2); if (i < 6) R(6 + s * i, H - (i * i >> 2), 1, 2) } return 13 },
  tree: (R, h) => { const H = h * rnd(.12, .2) | 0; R(6, 0, 2, H + 2); for (let y = 0; y < 10; y++) { const r = Math.round(Math.sqrt(30 - (y - 5) ** 2)); R(7 - r, H + y, r * 2, 1) } return 14 },
  bare: (R, h) => { const H = h * rnd(.25, .4) | 0; R(6, 0, 2, H); for (const [y, s, n] of [[.45, -1, 5], [.62, 1, 6], [.8, -1, 4], [.95, 1, 3]]) for (let i = 1; i < n; i++) { R(6 + s * i + (s > 0 ? 1 : 0), H * y + i | 0, 1, 1); if (i === n - 1) R(6 + s * i + (s > 0 ? 1 : 0), H * y + i | 0, 1, 3) } return 14 },
  crooked: (R, h, w, lit) => { const W = int(12, 16), H = h * rnd(.3, .5) | 0; for (let y = 0; y < H; y++) R(1 + (y >> 4), y, W - 2, 1); const o = H >> 4; for (let i = 0; i < W / 2; i++) R(i - 1 + o, H + i, W + 2 - i * 2, 1); R(W - 3 + o, H, 2, 9); lit(4, H - 7); lit(W - 6, H - 7); if (Math.random() < .6) lit(5, H >> 1); return W + 2 },
  hill: (R, h) => { const W = int(46, 80), H = h * rnd(.14, .3); for (let x = 0; x < W; x++) R(x, 0, 1, H * Math.sin(Math.PI * x / W) | 0); return W * .6 | 0 },
  flag: (R, h) => { const H = h * .42 | 0; R(4, 0, 1, H); R(5, H - 4, 8, 3, PAL.r); R(5, H - 7, 8, 3, '#ffffff'); return 13 },
};
const canvas = (w, h, cls, box, u) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); c.style.width = c.width * u + 'px'; c.style.height = c.height * u + 'px'; if (cls) c.className = cls; if (box) box.append(c); return c };
function picture([rows, pal], u, cls, box) { const c = canvas(Math.max(...rows.map(r => r.length)), rows.length, cls, box, u), g = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) { g.fillStyle = pal[k]; g.fillRect(x, y, 1, 1) } })); return c }
// the sky runs from one band into the next through a 4 x 4 dither, down to the roofs
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function sky(bands, c) { const g = c.getContext('2d'), im = g.createImageData(c.width, c.height), rgb = bands.map(b => [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16))), end = c.height * .86;
  for (let y = 0; y < c.height; y++) { const t = Math.min(.9999, y / end) * (bands.length - 1), k = t | 0, f = Math.round((t - k) * 16) - .5; for (let x = 0; x < c.width; x++) { const v = rgb[f > BAYER[(y & 3) * 4 + (x & 3)] ? k + 1 : k], i = (y * c.width + x) * 4; im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = 255 } } g.putImageData(im, 0, 0) }
const art = p => { const [n, a, b] = [].concat(p); return [ART[n] || THINGS[n], tint(a || PAL.e, b || a || PAL.d)] };

export default function introScene(ov, { season: s, ed }, nameOf) {
  const year = +s.date.slice(0, 4), note = ov.querySelector('.m3i-n'); if (note) note.firstChild.textContent = '[ ok ]', note.lastElementChild.textContent = [s.main || s.special[0], s.second].filter(Boolean).map(nameOf).join(' + ').toLowerCase() || (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const box = ov.querySelector('.m3i-b'); if (s.quiet || !box || ov.classList.contains('out')) return false;
  const W = innerWidth, H = innerHeight, small = W <= 860, u = small ? Math.max(3, Math.round(W / 125)) : Math.max(4, Math.round(W / 290)), cw = Math.ceil(W / u), ch = Math.ceil(H / u);
  const dark = document.documentElement.dataset.theme === 'dark', hr = new Date().getHours();
  const id = s.main || s.special[0], own = LOOK[id] || [], hour = hr < 5 || hr >= 20 ? 'dusk' : hr < 7 ? 'dawn' : hr >= 17 ? 'dusk' : 'day';
  const pal = SKY[own[0] ? own[0][+dark] : dark ? 'night' : hour], [bands, far, mid, near, win] = pal, [farB, midB] = own[1] || TOWN, gloom = /^#[0-6]/.test(bands[0]) && pal !== SKY.beach;
  const parts = (k => { const l = k && introOf(k, ed[k] || 1, year), f = k ? FIRST[k] : ordinary(); return l && l.thing ? { charms: f && f[1] && f[1].map(art), ...l } : f ? { thing: art(f[0]), charms: f[1] && f[1].map(art), fly: f[2] } : {} })(id);
  const extra = s.second && (introOf(s.second, ed[s.second] || 1, year)?.charms || (FIRST[s.second]?.[1] || []).map(art)), hang = parts.charms && (extra ? parts.charms.flatMap((c, i) => [c, extra[i % extra.length]]) : parts.charms);
  const face = own[2] || L([dark ? PAL.t : hour === 'day' ? '#ffffff' : PAL.Y], dark ? '#0f766e' : hour === 'day' ? '#0f766e' : '#7c2d12');
  // a reload has no town: its bar takes the colours of the day, and the thing of the day walks on it. Kept for the next reload in this tab
  const again = ov.classList.contains('again'), k = [s.date, id, ed[id], dark].join(); let old; try { old = JSON.parse(sessionStorage.getItem('sv-bar')) } catch {}
  if (again && old && old.k === k) return true; // on an ordinary day the thing is picked by chance: not another one halfway
  const bar = { k, c: face[0].map(c => c === '#ffffff' ? face[1] : c), p: parts.thing ? picture(parts.thing, 1).toDataURL() : '' }; try { sessionStorage.setItem('sv-bar', JSON.stringify(bar)) } catch {}
  if (again) { ov._bar(bar); return true }
  const w = document.createElement('div'); w.className = 'm3w'; sky(bands, canvas(cw, ch, 'm3w-s', w, u));
  const outs = [], show = (el, from, ms, delay, ease = OUT) => el.animate([{ transform: from, opacity: from ? 1 : 0 }, { transform: 'none', opacity: 1 }], { duration: ms, delay: delay, easing: ease, fill: 'backwards' });

  // the sky: stars at night, the sun or the moon, and clouds by day
  if (gloom) { const c = canvas(cw, ch * .6 | 0, 'm3w-s', w, u), g = c.getContext('2d'); for (let i = cw * .22 | 0; i--;) { g.fillStyle = pick(['#ffffffcc', '#ffffff66', '#ffffff44', '#fde68a88']); g.fillRect(rnd(0, c.width) | 0, rnd(0, c.height) | 0, 1, 1) } show(c, '', 500, 0) }
  { const r = small ? 8 : 11, c = canvas(r * 2 + 1, r * 2 + 1, 'm3w-m', w, u), g = c.getContext('2d'); g.fillStyle = gloom ? '#fdf1cf' : '#fff6d6'; for (let y = -r; y <= r; y++) { const x = Math.sqrt(r * r + r - y * y) | 0; g.fillRect(r - x, y + r, x * 2 + 1, 1) }
    if (gloom) { g.fillStyle = '#e8d6a6'; for (const [x, y, k] of [[.7, .6, 3], [1.3, 1.1, 4], [.8, 1.5, 2]]) g.fillRect(r * x | 0, r * y | 0, k, k) } show(c, `translateY(${H * .3}px)`, 1100, 0) }
  if (!gloom) for (let i = 0; i < (small ? 2 : 4); i++) { const c = picture([THINGS.cloud, { ...tint('#ffffff', '#e6f2f7'), w: '#ffffff', e: '#eef6f9', d: '#dcebf2', s: '#e6f2f7' }], u * (1 + i % 2), 'm3w-c', w); c.style.left = rnd(2, 88) + '%'; c.style.top = 8 + i * 9 + '%'; c.animate([{ transform: 'none' }, { transform: `translateX(${rnd(30, 90) * (i % 2 ? 1 : -1)}px)` }], { duration: 6000, fill: 'forwards' }) }

  // the far town, the near town with its lights in three rounds, and the street
  const layer = (kinds, col, h, z, cap) => { const hold = document.createElement('div'); hold.className = 'm3w-l'; w.append(hold); const c = canvas(cw, h + 16, '', hold, u), g = c.getContext('2d'), wins = [[], [], []]; let x = -int(0, 8), n = int(0, 4), domes = 0;
    while (x < cw) { let k = kinds[n++ % kinds.length]; if (k === 'dome' && domes++) k = 'gable'; const X = x + (k === 'dome' ? 5 : 0), R = (a, y, b, t, f) => { g.fillStyle = f || col; g.fillRect(X + a | 0, c.height - y - t, b, t) }; x += BUILD[k](R, h, cw, (a, y, f) => wins[Math.random() * 3 | 0].push([X + a, c.height - y - 2, f])) + int(1, z ? 7 : 3) + (k === 'dome' ? 5 : 0) }
    if (cap) { const d = g.getImageData(0, 0, c.width, c.height).data; g.fillStyle = cap; for (let i = 0; i < c.width; i++) for (let y = 0; y < c.height; y++) if (d[(y * c.width + i) * 4 + 3]) { g.fillRect(i, y, 1, y % 3 ? 1 : 2); break } }
    return [hold, wins, c] };
  const snow = id === 'natal' && !(parts.dry) && '#f8fbfd', street = small ? 13 : 14, tall = small ? ch * .34 : ch * .42, [a] = layer(farB, far, tall | 0, 0), [b, wins, bc] = layer(midB, mid, tall * .8 | 0, 1, snow);
  a.style.bottom = (street + (small ? 6 : 8)) * u + 'px'; b.style.bottom = (street - 1) * u + 'px'; show(a, `translateY(${H * .5}px)`, 900, 0); show(b, `translateY(${H * .5}px)`, 900, 120);
  wins.forEach((l, i) => { const c = canvas(bc.width, bc.height, '', b, u), g = c.getContext('2d'); l.forEach(([x, y, f]) => { g.fillStyle = f || win; g.fillRect(x, y, 1, 2) }); show(c, '', 60, 620 + i * 170) });
  const road = canvas(cw, street, 'm3w-r', w, u), g = road.getContext('2d'); g.fillStyle = near; g.fillRect(0, 0, cw, street); g.fillStyle = mid; g.fillRect(0, 0, cw, 1); for (let x = 3; x < cw; x += 12) g.fillRect(x, street - 5, 6, 1); show(road, `translateY(${street * u}px)`, 500, 0);
  outs.push([a, H * .35], [b, H * .5], [road, street * u + 20]);

  // the thing of the day in the street (or in the air)
  if (parts.thing) { const k = u * 3, c = picture(parts.thing, k, 'm3w-t', w), size = c.height * k; c.style.left = `calc(${parts.fly ? 20 : small ? 72 : 78}% - ${c.width * k / 2}px)`; c.style[parts.fly ? 'top' : 'bottom'] = parts.fly ? '16%' : (street - 5) * u + 'px';
    if (parts.fly) { show(c, `translate(${-W * .3}px,${-H * .2}px)`, 1000, 250); outs.push([c, -H * .5]) } else { c.animate([{ transform: `translateY(${size + street * u}px)`, easing: OUT }, { transform: `translateY(${-6 * u}px)`, offset: .6, easing: 'cubic-bezier(.55,0,1,.45)' }, { transform: 'none' }], { duration: 620, delay: 480, fill: 'backwards' }); outs.push([c, H * .5]) } }

  // a string across the top with what the look hangs on its cable
  if (hang) { const n = small ? 5 : 11, dip = small ? 9 : 14, y = x => Math.round(4 * dip * (x / cw) * (1 - x / cw)) + 3, hold = document.createElement('div'); hold.className = 'm3w-h'; w.append(hold); const c = canvas(cw, dip + 6, '', hold, u), g = c.getContext('2d'); g.fillStyle = gloom ? '#e8dcc0' : '#3b4a4f'; for (let x = 0; x < cw; x++) g.fillRect(x, y(x), 1, 1);
    for (let i = 0; i < n; i++) { const p = picture(hang[i % hang.length], u, '', hold), x = Math.round((i + .5) * cw / n); p.style.left = (x - (p.width >> 1)) * u + 'px'; p.style.top = (y(x) + 1) * u + 'px'; p.animate([{ transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }], { duration: rnd(1100, 1600), delay: -rnd(0, 1500), direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' }) }
    show(hold, 'translateY(-100%)', 700, 200); outs.push([hold, -H * .3]) }

  // what drifts by; on New Year fireworks too
  const air = lite() ? [] : id ? airOf(s, ed) : []; if (air.length) { const sum = air.reduce((t, x) => t + x.w, 0), sky = document.createElement('div'); sky.className = 'm3w-a'; w.append(sky);
    for (let i = small ? 18 : 38; i--;) { let k = rnd(0, sum), x = air[0]; for (const y of air) if ((k -= y.w) <= 0) { x = y; break } const [c1, c2] = pick(x.col) === 'snow' || x.col[0] === 's' ? ['#ffffff'] : pick(x.col), el = picture([ART[x.art], tint(c1, c2)], x.art === 'bit' || x.art === 'dot' ? u : Math.max(2, u - 1), '', sky), m = x.how, up = m === 'rise' || m === 'glow' ? -1 : 1, still = m === 'twinkle', side = m === 'cruise' || m === 'blow' || m === 'gust' ? rnd(.3, .7) * W : rnd(-60, 60);
      el.style.left = rnd(m === 'cruise' ? -40 : -5, 100) + '%'; el.style.top = still ? rnd(2, 60) + '%' : '0'; let y0 = up > 0 ? -60 : H + 60; const y1 = up > 0 ? H + 60 : -60, turn = m === 'flutter' || m === 'gust' ? rnd(180, 540) : 0;
      el.animate(still ? [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }] : m === 'cruise' ? [{ transform: `translate(0,${y0 = rnd(.05, .5) * H}px)` }, { transform: `translate(${side}px,${y0 - 20}px)` }] : [{ transform: `translate(0,${y0}px)` }, { transform: `translate(${side}px,${y1}px) rotate(${turn}deg)` }], { duration: still ? rnd(700, 1600) : rnd(3200, 6500) / (m === 'rain' ? 5 : 1), delay: -rnd(0, 6500), iterations: Infinity }) }
    show(sky, '', 400, 150); outs.push([sky, 0]) }
  if (id === 'newyear' || s.second === 'newyear') for (let i = 0; i < (small ? 4 : 7); i++) { const r = int(9, 15), c = canvas(r * 2 + 1, r * 2 + 1, 'm3w-f', w, u), g = c.getContext('2d'); g.fillStyle = pick([PAL.y, PAL.p, PAL.t, '#60a5fa', PAL.o]); for (let k = 0; k < 12; k++) for (let d = 3; d <= r; d += k % 2 ? 2 : 3) g.fillRect(Math.round(r + Math.cos(k * Math.PI / 6) * d), Math.round(r + Math.sin(k * Math.PI / 6) * d), 1, 1); c.style.left = rnd(4, 82) + '%'; c.style.top = rnd(4, 30) + '%'; c.animate([{ transform: 'scale(.15)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: .6 }, { transform: 'scale(1.08) translateY(8px)', opacity: 0 }], { duration: 900, delay: 300 + i * 230, easing: OUT, fill: 'both' }) }

  // the letters take the colours of the day; the page's own caret goes on blinking
  [...ov.querySelectorAll('.m3i-w span')].forEach((e, i) => { e.style.color = face[0][i % face[0].length] }); ov.style.setProperty('--m3e', face[1]); ov.style.setProperty('--m3c', face[0][0]); ov.classList.add('town');
  box.append(w); show(w, '', 260, 0);
  // the page opens: the town sinks, the string goes up
  ov._exit = T => outs.forEach(([el, y]) => el.animate([{ transform: 'none' }, { transform: `translateY(${y}px)` }], { duration: T, easing: IO, fill: 'forwards' }));
  // everything stands still until the boot log is over
  const all = w.getAnimations({ subtree: true }), start = () => { ov._start = null; all.forEach(x => x.play()); ov._hold = performance.now() + 1800 };
  if (ov._on) start(); else { all.forEach(x => x.pause()); ov._start = start }
  return true;
}
