// The Moon and Mars dressed for each yearly theme: lamps along the base, a hat for everyone in the crew, something to look at
// and one thing to play with, put on the ground with P.add() (worlds/play.js). worlds/index.js calls the default export when a
// world opens. The things stand on free ground (west of the base, or past the rover), never over the lander, the crew or the
// buttons. The class names start with szw-.
import './season-worlds.css';
import { current, onSeason, finish } from './season.js';
import { stampText, saved, coins } from './season-kit.js';
import { rowsOf, flatSvg } from './season-looks.js';
import { ASTRO, DOME } from './worlds/art.js';
import { moonAge, phase } from './seasons/ramadan.js';
import { say as sound, sfx } from './sfx.js';

const S = (w, h, b) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${b}</svg>`;
const px = (art, w, h, u = 2) => S(w * u, h * u, flatSvg(...rowsOf(art), 0, 0, u)); // one of the small pictures of season-looks.js
const { max, min, abs, floor, random, round, hypot } = Math;
const R = '#dc2626', Y = '#facc15', G = '#16a34a', W = '#f8fafc', K = '#1f2937', O = '#f97316', V = '#7c3aed';

// ---------- hats, 14 wide, over a helmet
const HAT = {
  newyear: S(14, 13, `<path d="M7 0 12 12H2z" fill="${Y}"/><path d="M5 5h4l1 3H4z" fill="#f472b6"/><circle cx="7" cy="1" r="1.6" fill="#2dd4bf"/>`),
  natal: S(14, 13, `<path d="M2 10Q4 1 9 2l4 5-2 1-2-2 2 4z" fill="${R}"/><rect x="1" y="9" width="11" height="3.4" rx="1.6" fill="${W}"/><circle cx="12.4" cy="7.4" r="1.5" fill="${W}"/>`),
  imlek: S(14, 13, `<path d="M2 10a5 6 0 0 1 10 0z" fill="${R}"/><rect x="1.4" y="9" width="11.2" height="3" fill="${K}"/><circle cx="7" cy="3.6" r="1.4" fill="${Y}"/>`),
  peci: S(14, 13, `<path d="M2.2 5.6 11.8 5l.6 7H1.6z" fill="${K}"/>`), kopiah: S(14, 13, `<path d="M2 12V8a5 3.4 0 0 1 10 0v4z" fill="${W}" stroke="#cbd5e1" stroke-width=".6"/>`),
  adha: S(18, 13, '<path d="M0 12 9 4l9 8z" fill="#d6a86c"/><path d="M4 9h10M6.6 6.8h4.8" stroke="#92400e" stroke-width=".7"/>'),
  liburan: S(18, 13, `<rect x="0" y="9.6" width="18" height="2.4" rx="1.2" fill="#fde68a"/><path d="M4 10V6a5 3 0 0 1 10 0v4z" fill="#fde68a"/><rect x="4" y="7.6" width="10" height="2.2" fill="${R}"/>`),
  merdeka: S(14, 13, `<rect x="1.4" y="8" width="11.2" height="2" fill="${R}"/><rect x="1.4" y="10" width="11.2" height="2" fill="${W}"/><path d="M1.6 9-1.5 7v3l3 1z" fill="${R}"/>`),
  hantu: S(18, 13, `<rect x="0" y="10" width="18" height="2.2" rx="1" fill="#312e81"/><path d="M4 10 8 1l5 2-2 1 3 6z" fill="#4c1d95"/><rect x="4" y="8" width="10" height="2" fill="${O}"/>`),
};
// ---------- lamps along the roof of the base
const lamps = (moon, colors) => { const n = 11, p = Array.from({ length: n }, (_, i) => { const a = Math.PI * (.1 + .8 * i / (n - 1)); return moon ? [45 - 41 * Math.cos(a), 46 - 40 * Math.sin(a)] : [10 + 76 * i / (n - 1), 10 + (i % 2 ? 3 : 0) + (i % (n - 1) ? 0 : 4)] });
  return S(moon ? 90 : 96, moon ? 48 : 46, `<path d="M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#1f2937" stroke-width=".9"/>` + p.map(([x, y], i) => `<circle class="szw-lt" style="--i:${i}" cx="${x.toFixed(1)}" cy="${(y + 1.6).toFixed(1)}" r="2.1" fill="${colors[i % colors.length]}"/>`).join('')) };

const BOXSVG = S(34, 26, '<rect x="1" y="9" width="32" height="17" fill="#d6a86c"/><path d="M1 13h32M1 18h32M1 23h32M7 9v17M14 9v17M21 9v17M28 9v17" stroke="#b07d3f" stroke-width=".8"/><rect x="0" y="5" width="34" height="5" rx="1" fill="#c2925a"/><rect x="14" y="4" width="6" height="7" fill="#16a34a"/>');
const POST = (c, t = '') => S(20, 40, `<path d="M4 0v40" stroke="#cbd5e1" stroke-width="2"/><path d="M5 2h15l-4 5 4 5H5z" fill="${c}"/>${t}`);
const GHOST = S(26, 34, '<path d="M3 34V13a10 11 0 0 1 20 0v21l-4-4-3 4-3-4-3 4-3-4z" fill="#f8fafc"/><circle cx="10" cy="14" r="2" fill="#1f2937"/><circle cx="17" cy="14" r="2" fill="#1f2937"/><ellipse cx="13.5" cy="20" rx="2" ry="2.6" fill="#1f2937"/>');
const flag = h => `<i class="szw-fl" style="bottom:${h}px"></i>`;

// what a theme gets to work with in one world
function tools(sc, P, c) {
  const offs = [], ts = new Set(), el = sc.el, moon = sc.w === 'moon', b = sc.b; let gone = false, told = 0, held = 0;
  const z = {
    moon, b, P, el, reduce: c.reduce, W0: moon ? b - 245 : b - 280, // the free ground west of the base
    keep: f => { offs.push(f); return f },
    node(cls, html = '', to = el) { const e = document.createElement('div'); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; to.append(e); offs.push(() => e.remove()); return e },
    // something that just stands there, at x on the ground, behind everybody
    put(x, w, html, cls = '') { const e = z.node('wl-o szw-o ' + cls, html, sc.l1); e.style.left = x - w / 2 + 'px'; e.at = X => { e.style.left = X - w / 2 + 'px' }; return e },
    thing(o) { const t = P.add({ ...o, cls: 'szw-th ' + (o.cls || ''), act: o.act && (() => o.act(t)) }); offs.push(() => P.drop(t)); return t },
    tick(f) { offs.push(P.on(f)) },
    // the last line of a game (won) stays for a moment, also when the visitor presses on
    say(text, ms) { if (performance.now() > held) P.say(text, ms) },
    later(f, ms) { const t = setTimeout(() => { ts.delete(t); if (!gone) f() }, ms); ts.add(t) },
    wait: ms => new Promise(f => z.later(f, ms)),
    snd: (n, ...a) => sound(sfx[n], ...a),
    // everyone, also those who come out later for one of the crew's stories (worlds/stories.js)
    hat(svg) {
      const on = e => { const h = document.createElement('span'); h.className = 'szw-hat'; h.innerHTML = svg; e.append(h); offs.push(() => h.remove()) }; [sc.me, ...sc.l1.querySelectorAll('.wl-mate')].forEach(on);
      const mo = new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(e => { if (e.classList.contains('wl-np') && e.classList.contains('wl-mate')) on(e) }))); mo.observe(sc.l1, { childList: true }); offs.push(() => mo.disconnect());
    },
    lamps(colors) { const h = sc.l1.querySelector(moon ? '.wl-dome' : '.wl-hab'); if (h) z.node('szw-gl', lamps(moon, colors), h) },
    // what the crew says about the day, every other time somebody talks to them
    chat(lines) { let n = 0; P.chat = i => n++ % 2 ? '' : lines[(i + (n >> 1)) % lines.length]; offs.push(() => { P.chat = null }) },
    // said once the visitor is really walking (the mission board pauses the world)
    hello(text) { let t = 0; z.tick(dt => { if (told || (t += dt) < 1.4) return; told = 1; P.say(text, 4200) }) },
    // silent fireworks: rings of light in the sky, at x and y in percent
    spark(x, y, col, r = 60) { const e = z.node('szw-fw', Array.from({ length: 16 }, (_, i) => `<i style="--a:${i * 22.5}deg;--r:${i % 2 ? r : r * .62}px"></i>`).join('')); e.style.cssText = `left:${x}%;top:${y}%;color:${col}`; z.later(() => e.remove(), z.reduce ? 1400 : 1900) },
    show(n, colors) { for (let i = 0; i < n; i++) z.later(() => z.spark(18 + random() * 64, 14 + random() * 26, colors[i % colors.length], 40 + random() * 34), i * 380) },
    // the game is done: the stamp, and coins for the city the first time each year
    won(text) { const s = stampText(c.finish()), d = saved(`w-${c.id}-${sc.w}-${c.season.date.slice(0, 4)}`, c, { n: 0 }); if (!d.v.n++) coins(15, c); d.save(); held = performance.now() + 3500; P.say(text + (s ? ' · ' + s : ''), 5200); z.snd('open') },
    best(key, v, low) { const d = saved('w-best-' + key, c, {}); if (d.v.b == null || (low ? v < d.v.b : v > d.v.b)) { d.v.b = v; d.save() } return d.v.b },
    // carry something from one place to another with the rover: it loads when the rover stands beside it (E in the rover always means get out), then drive to x
    haul(from, x, label, near, there) {
      let on = false; const cargo = z.node('szw-cargo', '', P.rover.el); cargo.hidden = true;
      const t = z.thing({ x: from, w: 34, h: 26, html: BOXSVG, label, act() { P.say('three crates of food, too much to carry · drive the rover up to them', 3000) } });
      z.tick(() => {
        if (!on && !t.hidden && P.ride() && abs(P.x() - from) < 26) { on = true; t.show(false); cargo.hidden = false; cargo.innerHTML = BOXSVG; z.snd('fold'); P.say(near, 3000) }
        if (on && P.ride() && abs(P.x() - x) < 44) { on = false; cargo.hidden = true; z.snd('note', 523); there(); z.later(() => t.show(true), 20000) }
      });
    },
    off() { gone = true; ts.forEach(clearTimeout); offs.splice(0).reverse().forEach(f => { try { f() } catch {} }) },
  };
  return z;
}

// ==================== the Moon ====================
const MOON = {
  newyear(z, c) {
    const C = [Y, '#f472b6', '#2dd4bf', '#60a5fa'], year = +c.season.date.slice(0, 4) + (+c.season.date.slice(5, 7) > 6 ? 1 : 0), v = z.el.querySelector('.wl-v');
    z.hat(HAT.newyear); z.lamps(C); z.node('sn-m szw-cf', Array.from({ length: z.reduce ? 14 : 22 }, (_, i) => `<i style="left:${(i * 37 + 11) % 100}%;--t:${i % 7};background:${C[i % 4]};top:${z.reduce ? (i * 53) % 80 + 4 + '%' : '-4%'}"></i>`).join(''), v);
    z.chat(['which midnight do we count, luna-1 has none', 'the confetti takes a whole minute to land up here', 'I can see the lights of the city from here']); z.hello('🎆 a firework battery stands west of the lander');
    let busy = false; z.thing({ x: z.W0, w: 34, h: 24, html: S(34, 24, `<rect x="1" y="8" width="32" height="16" rx="1.5" fill="#334155"/>${C.map((k, i) => `<rect x="${4 + i * 7}" y="0" width="5" height="12" rx="1" fill="${k}"/>`).join('')}<path d="M4 17h26" stroke="${Y}" stroke-width="1.4"/>`), hold: 1, label: 'light the fireworks', act() {
      if (busy) return; busy = true; const p = z.el.querySelector('.wl-planet'); p.classList.add('szw-turn'); z.show(10, C); z.say('no air, so not a sound · and down there midnight goes round the Earth', 4200);
      z.later(() => { p.classList.remove('szw-turn'); busy = false; z.won(`Happy ${year} from the Moon!`) }, 5200) } }); z.keep(() => z.el.querySelector('.wl-planet').classList.remove('szw-turn'));
  },
  natal(z) {
    z.hat(HAT.natal); z.lamps([R, G, Y]); const SL = S(64, 38, `<path d="M4 34h50q7 0 7-7" fill="none" stroke="${Y}" stroke-width="2.4"/><path d="M12 34v-6M44 34v-6" stroke="${Y}" stroke-width="2"/><path d="M4 8q2 20 14 20h30q6 0 6-12H24Q14 16 12 6z" fill="${R}"/><path d="M4 8h9" stroke="${W}" stroke-width="3"/><g class="szw-gf"><rect x="22" y="4" width="12" height="12" fill="${G}"/><path d="M28 4v12M22 10h12" stroke="${Y}" stroke-width="2"/><rect x="36" y="7" width="10" height="9" fill="#2563eb"/><path d="M41 7v9" stroke="${W}" stroke-width="2"/></g>`);
    z.chat(['did you hear hooves on the roof? there is no air, so no', 'a white Christmas, if you count the dust']); z.hello('🎁 a sleigh with presents landed west of the lander');
    let have = 0; const got = new Set(), who = [[z.b - 150, 'by the lander'], [z.b + 246, 'by the rover'], [z.b + 25, 'at the door']];
    const t = z.thing({ x: z.W0, w: 64, h: 38, html: SL, cls: z.reduce ? '' : 'szw-land', r: 34, label: 'take the presents', act() { if (have) { z.say('you already carry the presents · bring them to the crew'); return } got.clear(); have = 1; t.el.classList.add('szw-empty'); bag.hidden = false; z.snd('fold'); z.say('three presents · one at the lander, one at the door, one by the rover', 3600) } });
    const bag = z.node('szw-bag', px(['gift', R, Y], 7, 7, 1.6), z.el.querySelector('.wl-me')); bag.hidden = true;
    z.tick(() => { if (!have || z.P.ride()) return; who.forEach(([x, n], i) => { if (got.has(i) || abs(z.P.x() - x) > 20) return; got.add(i); const g = z.put(x + 14, 14, px(['gift', [R, G, '#2563eb'][i], Y], 7, 7, 2)); z.later(() => g.remove(), 24000); z.snd('note', 523 + i * 90); if (got.size < 3) z.say(`a present ${n} · ${3 - got.size} to go`); else { have = 0; bag.hidden = true; z.won('Everyone at luna-1 has a present. Merry Christmas!'); z.later(() => t.el.classList.remove('szw-empty'), 12000) } }) });
  },
  imlek(z) {
    z.hat(HAT.imlek); z.lamps([R, Y]); z.chat(['they say a rabbit lives up here, I have looked', 'my family sent oranges with the last cargo']); z.hello('🏮 there is a basket of lanterns west of the lander');
    const L = S(16, 24, `<rect x="5" y="0" width="6" height="2" fill="${Y}"/><rect x="1" y="2" width="14" height="14" rx="5" fill="${R}"/><path d="M5.6 2v14M10.4 2v14" stroke="#f87171"/><rect x="5" y="16" width="6" height="2" fill="${Y}"/><path d="M8 18v6" stroke="${Y}"/>`); let n = 0, up = 0;
    z.thing({ x: z.W0, w: 36, h: 26, html: S(36, 26, `<path d="M3 12h30l-4 14H7z" fill="#b07d3f"/><path d="M4 17h28M6 22h24" stroke="#92400e"/><rect x="7" y="3" width="9" height="11" rx="4" fill="${R}"/><rect x="19" y="1" width="9" height="13" rx="4" fill="${R}"/><path d="M11 3v11M23 1v13" stroke="${Y}"/>`), label: 'let a lantern go', act() {
      if (up >= 12) { z.say('the sky is full · wait for one to drift away'); return } up++; n++; const e = z.put(z.W0 + (random() - .5) * 26, 16, L, 'szw-lan'); e.style.setProperty('--dx', (random() - .5) * 150 + 'px'); e.style.setProperty('--h', 200 + random() * 70 + 'px'); z.later(() => { e.remove(); up-- }, 26000);
      z.snd('note', 330 + n % 8 * 40); if (n === 8) z.won('Eight lanterns over luna-1. Gong xi fa cai!'); else if (n < 8) z.say(n === 1 ? 'it hardly weighs a thing here, so it takes its time' : `${n} of 8 lanterns`, 1800) } });
  },
  ramadan(z) {
    z.hat(HAT.kopiah); z.lamps(['#fde68a', '#5eead4']); z.chat(['we keep the hours of home, the Sun here is up for two weeks', 'dates came with the cargo lander, we share them tonight']); z.hello('🔭 the telescope west of the lander points at home');
    let ph = null; z.thing({ x: z.W0, w: 40, h: 40, html: S(40, 40, '<path d="M10 40 20 20l10 20M20 20v18" stroke="#94a3b8" stroke-width="2" fill="none"/><g transform="rotate(-28 20 16)"><rect x="4" y="11" width="30" height="9" rx="2" fill="#0f766e"/><rect x="32" y="9.500" width="5" height="12" rx="1.500" fill="#fbbf24"/><rect x="1" y="13" width="4" height="5" fill="#1f2937"/></g>'), label: 'look at home', act() {
      if (ph) { ph.remove(); ph = null; return } const a = (moonAge(Date.now()) + 14.765) % 29.530588, lit = round((1 - Math.cos(a / 29.530588 * Math.PI * 2)) / 2 * 100); // the Earth seen from the Moon is always the other half of the month
      ph = z.node('szw-eye', `<svg viewBox="-50 -50 100 100"><circle r="40" fill="#0f2350"/><g clip-path="url(#szwE)"><circle r="40" fill="#2563eb"/><path d="M-30-14q10-16 24-12l4 10-8 8-4 14-10-4zM6 6l16-6 10 8-6 18-14 2zM-20 22l12 4-4 10-8-4z" fill="${G}"/><path d="M-34 0q20 6 40-2t28 4M-24-26q16-4 40 0" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/></g><clipPath id="szwE"><path d="${phase(a, 40)}"/></clipPath></svg><p>${lit}% of the Earth in the sun tonight</p>`); z.snd('note', 440);
      z.later(() => { z.won('At home they look up for the moon. From here you look back.') }, 2600); z.later(() => { if (ph) { ph.remove(); ph = null } }, 8000) } });
  },
  lebaran(z) {
    z.hat(HAT.peci); z.lamps([G, '#fde68a']); z.chat(['mohon maaf lahir dan batin, commander', 'there is ketupat in the dome, vacuum packed']); z.hello('📷 the camera west of the lander is ready for a crew photo'); let busy = false;
    z.thing({ x: z.W0, w: 28, h: 38, html: S(28, 38, `<path d="M6 38 14 18l8 20M14 18v18" stroke="#94a3b8" stroke-width="2" fill="none"/><rect x="4" y="6" width="20" height="13" rx="2" fill="${K}"/><circle cx="14" cy="12.500" r="4.400" fill="#38bdf8" stroke="#e2e8f0" stroke-width="1.400"/><rect x="8" y="3" width="6" height="4" fill="${K}"/><circle class="wl-led" cx="21" cy="9" r="1.200" fill="#ef4444"/>`), label: 'take the crew photo', async act() {
      if (busy) return; busy = true; for (const n of [3, 2, 1]) { z.say(`everyone together · ${n}`, 900); z.snd('note', 392); await z.wait(800) }
      z.el.classList.add('wl-snap'); z.later(() => z.el.classList.remove('wl-snap'), 450); z.snd('click');
      const e = z.node('szw-pho', `<div><i></i>${[0, 1, 2].map(i => `<span style="left:${22 + i * 24}%">${ASTRO}<b>${HAT.peci}</b></span>`).join('')}</div><p>luna-1, eid al-fitr ${c4(z)}</p>`); await z.wait(900); z.won('Sent home, the Earth is in it too. Selamat Lebaran!'); await z.wait(5200); e.remove(); busy = false } });
  },
  adha(z) {
    z.hat(HAT.adha); z.lamps([G, '#fde68a', W]); z.put(1655, 90, DOME); z.put(1655, 40, '<b class="szw-tag">luna-2</b>', 'szw-up'); z.chat(['half of the food goes to luna-2, that is the best part of the day', 'the crates are heavy, take the rover']); z.hello('📦 crates of food west of the lander are for the dome next door');
    z.haul(z.W0, 1640, 'look at the food crates', 'loaded · luna-2 is far to the east, past the rover’s place', () => z.won('luna-2 opens the door: enough for everyone. Eid mubarak!'));
  },
  // keep the ball up: it only comes down slowly here. Hitting it in a jump counts double
  liburan(z) {
    z.hat(HAT.liburan); z.lamps(['#2dd4bf', O, Y]); z.chat(['longest beach I have ever seen, just no water', 'jump before you hit it, it counts double']); z.hello('🏐 a beach ball lies west of the lander');
    const net = z.put(z.W0 - 74, 6, S(6, 60, '<path d="M3 0v60" stroke="#e2e8f0" stroke-width="2.4"/><path d="M0 4h6M0 14h6M0 24h6" stroke="#f472b6" stroke-width="1.6"/>')); let on = false, x = z.W0, y = 0, vx = 0, vy = 0, n = 0;
    const t = z.thing({ x, w: 22, h: 22, html: S(22, 22, `<circle cx="11" cy="11" r="10.500" fill="#fdf6e3"/><path d="M11 .5A10.500 10.500 0 0 1 20 6L11 11zM20 16a10.500 10.500 0 0 1-9 5.500V11zM2 16a10.500 10.500 0 0 1 0-10l9 5z" fill="${O}"/>`), cls: 'szw-ball', label: 'serve the ball', act() { on = true; n = 0; y = 34; vy = 128; vx = (random() - .5) * 30; t.label = ''; t.r = 0; z.snd('note', 330); z.say('stay under it · a hit in the air counts double', 2600) } });
    z.tick(dt => {
      if (!on) return; vy -= 62 * dt; y += vy * dt; x += vx * dt; if (x < 560 || x > z.W0 + 20) { vx = -vx; x = max(560, min(z.W0 + 20, x)) }
      const me = z.P.x(), top = 30 + z.P.st.y; if (vy < 0 && !z.P.ride() && abs(x - me) < 26 && y < top + 8 && y > top - 26) { const air = z.P.st.y > 4; n += air ? 2 : 1; vy = 112 + (air ? 22 : 0); vx = (random() - .5) * 64; z.snd('note', 330 + min(n, 12) * 36); z.say(`${n}${air ? ' · in the air!' : ''}`, 900); if (n >= 8 && !t.done) { t.done = 1; z.won('Eight up! Beach day on the Moon.') } }
      if (y <= 0) { y = 0; on = false; t.r = 26; t.label = 'serve the ball'; const b = z.best('volley', n); if (n) z.say(`${n} in a row · your best is ${b}`, 2600) }
      t.move(x); t.el.style.transform = `translateY(${-y}px) rotate(${x * 3}deg)`;
    });
  },
  // hopping race west to the post: you hardly move while your feet are on the ground
  merdeka(z) {
    const A = z.W0, B = 470, C = [R, W]; z.hat(HAT.merdeka); z.lamps(C); z.put(1476, 34, `<i class="szw-pl"></i>${flag(44)}`, 'sm-wf'); z.put(B, 20, POST(R)); z.chat(['hop, do not walk, that is the rule', 'after this: cracker race, with the helmet on']); z.hello('🏁 a hopping race starts west of the lander'); let on = false, t0 = 0, rs = [];
    const t = z.thing({ x: A, w: 20, h: 40, html: POST(W, `<path d="M5 2h4v5H5zM13 2h4v5h-4zM9 7h4v5H9z" fill="${R}"/>`), label: 'start the hopping race', async act() {
      if (on || z.P.ride()) return; rs.forEach(r => r.e.remove()); rs = [0, 1].map(i => ({ x: A + 14 + i * 10, v: 52 + random() * 16, ph: random(), e: z.put(A, 18, ASTRO + `<span class="szw-hat">${HAT.merdeka}</span>`, 'szw-run') })); z.P.place(A); z.P.lock(true); for (const n of [3, 2, 1]) { z.say(String(n), 800); z.snd('note', 392); await z.wait(650) } z.P.lock(false); z.say('hop west to the red flag!', 1800); z.snd('note', 659); on = true; t0 = 0 } });
    z.tick(dt => { if (!on) return; t0 += dt; const me = z.P; me.st.mul = me.st.y > 0 ? 1.15 : .4; if (me.ride()) { on = false; me.st.mul = 1; z.say('no rovers in the hopping race'); return }
      rs.forEach(r => { if (r.x > B) r.x -= r.v * dt; r.ph += dt / 1.5; const y = r.x > B ? abs(Math.sin(r.ph * Math.PI)) * 40 : 0; r.e.at(r.x); r.e.style.transform = `translateY(${-y}px) scaleX(-1)` });
      if (me.x() <= B + 6) { on = false; me.st.mul = 1; const p = 1 + rs.filter(r => r.x <= B).length, b = z.best('hop', +t0.toFixed(1), true); const line = `${['first', 'second', 'third'][p - 1]} place in ${t0.toFixed(1)} s · best ${b} s`; p < 3 ? z.won(line) : z.say(line + ' · once more?', 3600); z.later(() => rs.forEach(r => r.e.remove()), 5000) } });
    z.keep(() => { z.P.st.mul = 1; z.P.lock(false) });
  },
  // footprints nobody makes, one by one, away from the base
  hantu(z) {
    z.hat(HAT.hantu); z.lamps([O, V]); z.chat(['there are four of us and five sets of footprints', 'I counted the suits. Do not ask']); z.hello('👣 fresh footprints lead west from the lander. Nobody went out'); let n = 0, x = z.W0 + 14, done = 0; const step = () => { const e = z.put(x - n * 30, 16, S(16, 5, '<ellipse cx="4" cy="2.500" rx="3.600" ry="1.800" fill="#1f2937"/><ellipse cx="12" cy="3" rx="3.600" ry="1.800" fill="#1f2937"/>'), 'szw-step'); n++; if (n > 1) z.snd('note', 140); return e }; step();
    const g = z.put(x - 300, 26, GHOST, 'szw-gh'); g.hidden = true;
    z.tick(() => { if (done) return; if (n < 10 && z.P.x() < x - (n - 1) * 30 + 34) { step(); if (n === 3) z.say('there is another one', 1500); if (n === 7) z.say('they stop just ahead', 1500) } else if (n >= 10 && z.P.x() < x - 266) { done = 1; g.hidden = false; z.snd('close'); z.say('boo.', 1600); z.later(() => z.won('Only a ghost, and it waves. It likes the low gravity.'), 1700); z.later(() => { g.hidden = true }, 9000) } });
  },
};
const c4 = () => current().season.date.slice(0, 4);

// ==================== Mars ====================
const MARS = {
  newyear(z, c) {
    const C = [Y, '#f472b6', '#2dd4bf', '#60a5fa'], year = +c.season.date.slice(0, 4) + (+c.season.date.slice(5, 7) > 6 ? 1 : 0); z.hat(HAT.newyear); z.lamps(C); z.chat(['a year here is 687 days, so we party less often', 'the message from home will be late, let us start without it']); z.hello('🕛 a clock stands west of the base · wind it up'); let busy = false;
    const clock = S(30, 48, `<rect x="13" y="24" width="4" height="24" fill="#94a3b8"/><rect x="7" y="45" width="16" height="3" fill="#64748b"/><circle cx="15" cy="14" r="13.500" fill="${W}" stroke="#c2410c" stroke-width="2"/><path d="M15 3v3M15 22v3M4 14h3M23 14h3" stroke="${K}" stroke-width="1.600"/><g class="szw-hand"><path d="M15 14V5" stroke="${R}" stroke-width="2" stroke-linecap="round"/></g><circle cx="15" cy="14" r="1.600" fill="${K}"/>`);
    const t = z.thing({ x: z.W0, w: 30, h: 48, html: clock, hold: 1.2, label: 'wind up the clock', async act() {
      if (busy) return; busy = true; const l = [...z.el.querySelectorAll('.szw-gl .szw-lt')]; t.el.classList.add('szw-wind');
      for (let n = 10; n > 0; n--) { z.say(`${n}`, 700); z.snd('note', n > 3 ? 392 : 523); if (l[n]) l[n].style.opacity = .12; await z.wait(620) } l.forEach(e => { e.style.opacity = '' }); t.el.classList.remove('szw-wind'); z.show(8, C); z.won(`Midnight at mars-1. Happy ${year}!`); z.later(() => { busy = false }, 4000) } });
  },
  natal(z) {
    z.hat(HAT.natal); z.lamps([R, G, Y]); z.chat(['no snow, so we make do with sand', 'it needs a carrot. I grew one']); z.hello('⛄ somebody started a sandman west of the base');
    const D = [['a bigger head', '<circle cx="22" cy="21" r="8.500" fill="#d97b4a"/>'], ['two eyes', '<circle cx="19" cy="20" r="1.300" fill="#1c0a03"/><circle cx="25" cy="20" r="1.300" fill="#1c0a03"/>'], ['a carrot from the greenhouse', '<path d="M22 22.500l8 1.500-8 1z" fill="#fb923c"/>'], ['arms made of tent poles', '<path d="M12 36 2 28M32 36l10-8" stroke="#cbd5e1" stroke-width="2"/>'], ['a scarf and a helmet', `<path d="M14 28h16v3.400H14z" fill="${R}"/><path d="M24 31h4v9h-4z" fill="${R}"/><path d="M13.500 16a8.500 8.500 0 0 1 17 0z" fill="${W}" stroke="#94a3b8"/>`]]; let n = 0;
    const draw = () => S(44, 60, '<circle cx="22" cy="49" r="11" fill="#c2623a"/><circle cx="22" cy="36" r="8" fill="#cf6f43"/>' + D.slice(0, n).map(d => d[1]).join(''));
    const t = z.thing({ x: z.W0, w: 44, h: 58, html: draw(), hold: .6, label: 'build on', act() { if (n >= 5) { z.say('he looks happy here'); return } n++; t.el.firstElementChild.outerHTML = draw(); z.snd('note', 392 + n * 50); if (n < 5) z.say(`${D[n - 1][0]} · ${n} of 5`); else { t.hold = 0; t.label = 'say hello'; z.won('The sandman of mars-1 is ready. Merry Christmas!') } } });
  },
  // the rover becomes a lion: put the head on, then drive it round
  imlek(z) {
    z.hat(HAT.imlek); z.lamps([R, Y]); z.chat(['a lion with six wheels, why not', 'drive it past the hab, for luck']); z.hello('🦁 the rover can wear a lion’s head · it hangs east of the base');
    const H = S(34, 32, `<path d="M4 8Q2 26 12 30h12q10-6 6-22Q18-2 4 8z" fill="${R}"/><path d="M4 9q12-7 26 0l1-5Q18-3 3 5z" fill="${Y}"/><circle cx="11" cy="14" r="4" fill="${W}"/><circle cx="23" cy="14" r="4" fill="${W}"/><circle cx="12" cy="14" r="1.800" fill="${K}"/><circle cx="24" cy="14" r="1.800" fill="${K}"/><path d="M9 22h17v4q-8 5-17 0z" fill="${K}"/><path d="M9 22h17" stroke="${W}" stroke-width="2.400"/><path d="M17 1V-3" stroke="${Y}" stroke-width="2.400"/>`), hd = z.node('szw-lion', H, z.P.rover.el); hd.hidden = true; let on = 0, x0 = 0, d = 0, won = 0;
    const t = z.thing({ x: z.b + 425, w: 34, h: 50, html: S(34, 50, '<path d="M17 28v22M8 50h18" stroke="#94a3b8" stroke-width="2.400"/>') + `<span class="szw-on">${H}</span>`, r: 40, label: 'put the head on the rover', act() { on = 1; hd.hidden = false; t.show(false); x0 = z.P.x(); z.snd('boom', .2); z.say('now drive the lion round the base', 2600) } });
    z.tick(() => { if (!on || !z.P.ride()) return; const x = z.P.x(); if (abs(x - x0) < 80) d += abs(x - x0); x0 = x; if (d > 160 * (won + 1) && won < 4) { won++; z.snd('note', won % 2 ? 131 : 165); z.spark(30 + random() * 40, 40, won % 2 ? R : Y, 30); if (won === 4) z.won('The lion has danced all the way round. Gong xi fa cai!') } });
  },
  // the wait before breaking the fast, on a sundial
  ramadan(z) {
    z.hat(HAT.kopiah); z.lamps(['#fde68a', '#5eead4']); z.chat(['on Mars the evening is blue, right around the Sun', 'the table is set, we wait for the sundial']); z.hello('🌅 a sundial stands west of the base · wait for the evening there'); let h = 0; const v = z.node('szw-eve', '', z.el.querySelector('.wl-sk'));
    const t = z.thing({ x: z.W0, w: 46, h: 30, html: S(46, 30, '<rect x="19" y="20" width="8" height="10" fill="#a8a29e"/><ellipse cx="23" cy="19" rx="22" ry="6.500" fill="#e7e5e4" stroke="#78716c"/><g class="szw-shade"><path d="M23 19 41 17" stroke="#1c1917" stroke-width="2.400" opacity=".7"/></g><path d="M23 19V4l9 14z" fill="#d97706"/>') + '<b class="szw-lamp" hidden></b>', hold: 1, label: 'wait an hour', act() {
      if (h >= 4) { z.say('the lantern is lit · sit down with us'); return } h++; t.el.style.setProperty('--h', h); v.style.opacity = h / 4; z.snd('note', 440 - h * 30);
      if (h < 4) z.say(`${14 + h}:00 at mars-1 · the shadow grows longer`); else { t.hold = 0; t.label = 'sit down'; t.el.querySelector('.szw-lamp').hidden = false; z.won('The Sun is down. The crew breaks the fast together.') } } });
  },
  lebaran(z) {
    z.hat(HAT.peci); z.lamps([G, '#fde68a']); z.chat(['minal aidin wal faizin, commander', 'my mother asked twice whether I eat enough']); z.hello('📞 there is a call from home · the screen stands west of the base');
    const SAY = [['Mohon maaf lahir dan batin', 'home: all forgiven, long ago. Come back safe'], ['Save me some opor', 'home: a whole pot, in the freezer with your name on it'], ['I miss you all', 'home: we set your chair at the table anyway']]; let p = null, n = 0; const close = () => { p && p.remove(); p = null; z.P.lock(false) }; z.keep(close);
    z.thing({ x: z.W0, w: 40, h: 40, html: S(40, 40, `<path d="M20 26v14M12 40h16" stroke="#94a3b8" stroke-width="2.400"/><rect x="1" y="2" width="38" height="25" rx="2.500" fill="${K}" stroke="#94a3b8"/><rect x="4" y="5" width="32" height="19" fill="#0f766e"/><circle cx="14" cy="13" r="3.400" fill="#e2b48f"/><circle cx="26" cy="13" r="3.400" fill="#c98f66"/><path d="M8 24q0-7 6-7t6 7zM20 24q0-7 6-7t6 7z" fill="${G}"/><circle class="wl-led" cx="35" cy="7" r="1.400" fill="#ef4444"/>`), label: 'answer the call', act() {
      if (p) return; z.P.lock(true); p = document.createElement('div'); p.className = 'szw-call'; p.setAttribute('role', 'group'); p.setAttribute('aria-label', 'what do you say'); p.innerHTML = '<b>the whole family is on the line. You say:</b>' + SAY.map(([a], i) => `<button type="button" data-i="${i}">${a}</button>`).join(''); z.el.append(p); p.querySelector('button').focus({ preventScroll: true });
      p.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const [a, r] = SAY[b.dataset.i]; close(); z.say(`you: ${a}`, 2200); z.snd('note', 523); await z.wait(2300); z.say('📡 the answer needs a few minutes to cross space…', 2000); await z.wait(2100); z.say(r, 4200); z.snd('note', 659); if (!n++) { await z.wait(4300); z.won('Selamat Lebaran from mars-1!') } } } });
  },
  adha(z) {
    z.hat(HAT.adha); z.lamps([G, '#fde68a', W]); z.chat(['the crates go to the greenhouse, everyone cooks there today', 'the rover carries it in one trip']); z.hello('📦 crates of food west of the base go to the greenhouse');
    z.haul(z.W0, z.b + 240, 'look at the food crates', 'loaded · the greenhouse is east of the hab', () => z.won('Rice, meat and fresh greens in the greenhouse. Eid mubarak!'));
  },
  // a kite in the thin wind: tug the string when it sinks
  liburan(z) {
    z.hat(HAT.liburan); z.lamps(['#2dd4bf', O, Y]); z.chat(['the air is thin, so the kite has to be huge', 'tug when it sinks']); z.hello('🪁 a kite lies west of the base'); let on = false, h = 0, t0 = 0, won = 0;
    const kite = z.node('szw-kite', `${S(46, 60, `<path d="M23 0 44 24 23 56 2 24z" fill="${O}"/><path d="M23 0v56M2 24h42" stroke="#7c2d12"/><path d="M23 0 44 24H23zM23 24v32L2 24z" fill="#2dd4bf"/>`)}`, sc1(z)), str = z.node('szw-str', '', sc1(z)); kite.hidden = str.hidden = true; const put = t => { const x = z.W0 - 40 - h * 90 + Math.sin(t * 1.3) * 8, y = 70 + h * 190 + Math.sin(t * 2.1) * 5; kite.style.transform = `translate(${x - 23}px,${-y}px) rotate(${18 + Math.sin(t * 1.7) * 9}deg)`; const dx = z.W0 - x, dy = y - 6; str.style.cssText = `left:${z.W0}px;width:${hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, -dx) * -1}rad)` };
    const t = z.thing({ x: z.W0, w: 22, h: 26, html: S(22, 26, '<rect x="9" y="10" width="4" height="16" fill="#92400e"/><rect x="3" y="4" width="16" height="10" rx="2" fill="#f472b6"/><path d="M3 7h16M3 10h16" stroke="#fdf6e3"/>'), label: 'launch the kite', act() { if (!on) { on = true; h = .3; t0 = 0; kite.hidden = str.hidden = false; t.label = 'tug the string'; z.say('up it goes · tug when it sinks, for 15 seconds', 3000) } else h = min(1, h + .2); z.snd('note', 330 + h * 300) } });
    z.tick(dt => { if (!on) return; t0 += dt; h -= (.075 + (Math.sin(t0 * .9) > .6 ? .11 : 0)) * dt * (won ? .35 : 1); put(z.reduce ? 0 : t0); if (t0 > 15 && !won) { won = 1; z.won('Fifteen seconds in the wind of Mars, and still up!') } if (h <= 0) { on = false; kite.hidden = str.hidden = true; t.label = 'launch the kite'; if (!won) z.say('it came down softly · once more?', 2400) } });
  },
  merdeka(z) {
    z.hat(HAT.merdeka); z.lamps([R, W]); z.chat(['we practised raising it the whole week', 'stand still when it reaches the top']); z.hello('🇮🇩 the flag is ready to go up west of the base'); let n = 0;
    const t = z.thing({ x: z.W0, w: 34, h: 74, html: `<span class="szw-pole">${S(34, 92, '<path d="M4 0v92" stroke="#e2e8f0" stroke-width="2.400"/><rect x="0" y="88" width="9" height="4" fill="#94a3b8"/><circle cx="4" cy="1.500" r="2" fill="#facc15"/>')}${flag(8)}</span>`, cls: 'sm-wf', hold: .7, label: 'raise the flag', act() { if (n >= 5) { z.say('the flag stands · for everyone who worked for it'); return } n++; t.el.querySelector('.szw-fl').style.bottom = 8 + n * 11.6 + 'px'; z.snd('note', [330, 370, 392, 440, 494][n - 1]); if (n < 5) z.say(n === 1 ? 'slowly, and evenly' : `${n} of 5`, 1400); else { t.hold = 0; t.label = 'look at the flag'; z.won('Red and white over mars-1. Dirgahayu Indonesia!') } } });
  },
  hantu(z) {
    z.hat(HAT.hantu); z.lamps([O, V]); z.chat(['I saw something in the dust, and it was humming', 'the broom is gone from the airlock. Just saying']); const d = z.node('szw-dust'); z.hello('🌫️ dust in the air, and a shadow west of the base'); let done = 0;
    const bot = S(40, 50, `<rect x="8" y="16" width="20" height="22" rx="4" fill="#e2e8f0" stroke="#64748b"/><rect x="10" y="4" width="16" height="11" rx="3" fill="#cbd5e1" stroke="#64748b"/><circle cx="15" cy="9.500" r="1.900" fill="#2dd4bf"/><circle cx="21" cy="9.500" r="1.900" fill="#2dd4bf"/><circle cx="12" cy="43" r="5" fill="${K}"/><circle cx="24" cy="43" r="5" fill="${K}"/><path d="M28 22l8-14" stroke="#92400e" stroke-width="2"/><path d="M33 9l6-8 1 9z" fill="${Y}"/>`);
    const t = z.thing({ x: z.W0, w: 40, h: 50, html: bot, cls: 'szw-sil', label: 'see what it is', act() { if (done) { z.say('🤖: bzzt. the dust never ends', 2200); return } done = 1; z.snd('close'); t.el.classList.remove('szw-sil'); d.classList.add('szw-out'); t.label = 'talk to the robot'; z.say('…it is the cleaning robot', 2200); z.later(() => z.won('It has been sweeping Mars all night. Happy Halloween!'), 2300) } });
  },
};
const sc1 = z => z.el.querySelector('.wl-l1');

// P is the walking part of a world (worlds/play.js), sc its scene. Follows the day: a theme that ends takes its things along
export default function dress(sc, P, { reduce }) {
  let z = null, key = '';
  const show = cur => {
    const id = (cur.plan[sc.w] || [])[0], f = (sc.w === 'moon' ? MOON : MARS)[id], k = f ? [id, cur.season.date.slice(0, 4), cur.preview].join() : ''; if (k === key) return;
    key = k; if (z) z.off(); z = null; if (!f) return;
    const c = { id, season: cur.season, preview: cur.preview, reduce, finish: () => finish(id) }; f(z = tools(sc, P, c), c);
  };
  show(current()); const un = onSeason(show); return { destroy() { un(); if (z) z.off(); z = null } };
}
