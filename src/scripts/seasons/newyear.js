// New Year, 28 December to 3 January. The hero's monitor counts down to midnight in Jakarta, a tap on the hero sends up a
// firework (hold for a bigger one), and the same in the city from the roofs. The first two minutes of the year write
// its number in the sky, in both places. When the new year falls in Ramadan, both send up lanterns instead (lanterns.js).
import { now, dayNo } from '../events/calendar.js';
import { sfx, say } from '../sfx.js';
import fireworks from '../fireworks.js';
import lanterns from '../lanterns.js';
import { shape, sticker, hang, onDesk, withHero, still, sign, stampText } from '../season-kit.js';
import { roofs, keep } from '../season-city.js';

const C = ['#facc15', '#f472b6', '#2dd4bf', '#60a5fa'];
// the year this season welcomes, and the moment it starts
const yearOf = c => +c.season.date.slice(0, 4) + (c.season.date.slice(5, 7) === '12' ? 1 : 0);
const startOf = c => dayNo(yearOf(c) + '-01-01') * 864e5 - 7 * 36e5;
const calm = c => [c.season.main, c.season.second, ...c.season.guests].includes('ramadan');
const two = n => String(n).padStart(2, '0');
const left = c => { const s = Math.max(0, Math.ceil((startOf(c) - now()) / 1000)); return { s, d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, sec: s % 60 } };
const justNow = c => { const t = now() - startOf(c); return !c.preview && t >= 0 && t < 12e4 };

const HAT = shape((add, box) => {
  [4, 4, 3, 3, 2, 2, 1, 1, 0].forEach((r, y) => { for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) { const q = x * x + z * z; if (q <= r * r + 1 && (q >= (r - 1) * (r - 1) || r < 2)) add(x, y, z, C[(y + (x + z + 20 >> 1)) % 4]) } });
  box(-1, 9, -1, 3, 2, 3, '#fdf6e3');
});
const lamp = i => `<svg viewBox="0 0 28 36" aria-hidden="true"><path d="M14 0v8" stroke="#2a3734" stroke-width="3"/><g class="sn-l"><path d="M6 8h16v16H6z" fill="${C[i % 4]}"/><path d="M6 8h16v4H6zM6 16h16v4H6z" fill="#fff" opacity=".45"/></g><path d="M9 24h10v3H9z" fill="#3f4a48"/><path d="M13 27h2v7h-2z" fill="${C[(i + 1) % 4]}"/></svg>`;

// ---------- the monitor: a window over the running diagram, so the page's own screen is still there around it
const monitor = withHero((H, c) => {
  const quiet = still(c), Y = yearOf(c), F = '"JetBrains Mono Variable",Consolas,monospace';
  H.screen = (g, W, h) => {
    const t = left(c), x = 152, y = 128, w = 720, hh = 320;
    g.fillStyle = '#0b0f14'; g.fillRect(x, y, w, hh); g.strokeStyle = C[0]; g.lineWidth = 4; g.strokeRect(x, y, w, hh);
    C.forEach((k, i) => { g.fillStyle = k; for (let n = i; n < 24; n += 4) { g.fillRect(x + n * 30, y, 30, 10); g.fillRect(x + n * 30, y + hh - 10, 30, 10) } });
    g.textAlign = 'center'; g.fillStyle = '#e6edf3';
    if (t.s > 0) {
      g.font = `600 34px ${F}`; g.fillText(`${Y} starts in`, W / 2, y + 74);
      g.fillStyle = C[0]; g.font = `700 ${t.d || quiet ? 92 : 116}px ${F}`;
      g.fillText(quiet ? `${t.d}d ${two(t.h)}h ${two(t.m)}m` : (t.d ? t.d + 'd ' : '') + `${two(t.h)}:${two(t.m)}:${two(t.sec)}`, W / 2, y + 196);
      g.fillStyle = '#9ca3af'; g.font = `500 26px ${F}`; g.fillText('00:00 in Jakarta', W / 2, y + 262);
    } else { g.font = `600 34px ${F}`; g.fillText('happy new year', W / 2, y + 74); g.fillStyle = C[0]; g.font = `700 170px ${F}`; g.fillText(String(Y), W / 2, y + 248) }
    g.textAlign = 'left';
  };
  H.draw(); const iv = c.reduce ? setInterval(() => H.draw(), 30e3) : 0; // nothing redraws the desk by itself under reduced motion
  return () => { clearInterval(iv); H.screen = null; H.draw() };
});

// ---------- the terminal: how long is left, refreshed twice a minute
function terminal(c) {
  const last = c.el.querySelector('.cmd.last'); if (!last) return;
  const p = document.createElement('p'); p.className = 'cmd sz-l sn-t'; last.before(p);
  const put = () => { const t = left(c); p.textContent = t.s ? `# ${yearOf(c)} starts in ${t.d ? t.d + 'd ' : ''}${t.h}h ${two(t.m)}m, Jakarta time` : `# happy new year ${yearOf(c)}` };
  put(); const iv = setInterval(put, 30e3); return () => { clearInterval(iv); p.remove() };
}

// ---------- Resume: a stop for the new year on the rail line, beside the Experience label
function timeline(c) {
  const g = [...c.el.querySelectorAll('.tl-g')].find(e => /experience/i.test(e.textContent)); if (!g) return;
  const e = document.createElement('em'); e.className = 'sn-y'; e.setAttribute('aria-hidden', 'true'); e.textContent = left(c).s ? `next stop ${yearOf(c)}` : `now at ${yearOf(c)}`; g.append(e); return () => e.remove();
}

// ---------- the curtain to and from the playground drops confetti
function curtain(c) {
  const drop = () => {
    if (still(c)) return;
    const box = document.createElement('div'); box.className = 'sn-c'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
    for (let i = 0; i < 70; i++) { const b = document.createElement('i'); b.style.cssText = `left:${Math.random() * 100}%;background:${C[i % 4]}`; box.append(b); b.animate([{ transform: `translateY(-10vh) rotate(0)` }, { transform: `translate(${(Math.random() - .5) * 20}vw,110vh) rotate(${Math.random() * 720}deg)` }], { duration: 900 + Math.random() * 900, delay: Math.random() * 250, fill: 'both', easing: 'cubic-bezier(.3,.1,.7,1)' }) }
    setTimeout(() => box.remove(), 2200);
  };
  addEventListener('sv-leave', drop); return () => removeEventListener('sv-leave', drop);
}

// ---------- the page's game: tap the hero, or the button beside the links, and hold for a bigger burst. The fifth one writes the year
function toyPage(c) {
  const hero = document.querySelector('.hero'), cv = document.getElementById('scene'), row = hero && hero.querySelector('.social'); if (!row) return;
  const soft = calm(c), F = (soft ? lanterns : fireworks)(hero, { reduce: c.reduce, before: cv }), Y = String(yearOf(c)); let n = 0, held = null;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sn-b'; b.title = soft ? 'Let a lantern go, hold for more of them' : 'Tap for a firework, hold for a bigger one'; b.setAttribute('aria-label', soft ? 'Let a lantern go, hold for more of them' : 'Launch a firework, hold for a bigger one');
  b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M9 1h2v4H9zM9 15h2v4H9zM1 9h4v2H1zM15 9h4v2h-4zM4 4h2v2H4zM14 4h2v2h-2zM4 14h2v2H4zM14 14h2v2h-2zM8 8h4v4H8z" fill="currentColor"/></svg>'; row.append(b);
  const wide = () => innerWidth > 860, year = () => F.number(Y, F.W() * (wide() ? .7 : .5), F.H() * (wide() ? .24 : .2), Math.min(F.W() * (wide() ? .3 : .62), 420));
  const power = () => held ? Math.min(1, (performance.now() - held.t) / 1100) : 0;
  const start = (x, y, by) => { held = { x, y, by, t: performance.now() }; F.charge(x, y, power) };
  const stop = () => { held = null; F.uncharge() };
  function go() {
    if (!held) return; const p = power(), { x, y } = held; stop();
    if (!soft) say(sfx.boom, p); F.launch(x, Math.min(y, F.H() * .8), .15 + p * .85);
    if (++n === 5) { setTimeout(year, F.still() ? 950 : 900); const s = stampText(c.finish()); if (s) sign(b, s) } else if (n > 5 && n % 5 === 0) setTimeout(year, 900);
  }
  const spot = () => [F.W() * (wide() ? .56 + Math.random() * .36 : .2 + Math.random() * .6), F.H() * (.14 + Math.random() * .22)];
  // the hero: a tap on the scene itself, never on text, links or something on the desk that already does something
  const down = e => { if (e.button > 0 || e.target.closest('a,button,.copy,.legend') || (cv && cv._hero && cv._hero.busy())) return; const r = hero.getBoundingClientRect(); start(e.clientX - r.left, e.clientY - r.top, e) };
  const move = e => { if (held && held.by && e.pointerId === held.by.pointerId && Math.hypot(e.clientX - held.by.clientX, e.clientY - held.by.clientY) > 12) stop() };
  const up = e => { if (held && held.by && e.pointerId === held.by.pointerId) go() }, cancel = () => stop();
  hero.addEventListener('pointerdown', down); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', cancel);
  let used = 0; // a press by pointer or key has already launched; a click without either comes from assistive technology
  b.addEventListener('pointerdown', e => { if (!e.button) { used = 1; start(...spot(), e) } });
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { used = 1; start(...spot(), null) } });
  b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') go() }); b.addEventListener('blur', () => { if (held && !held.by) stop() });
  b.addEventListener('click', () => { if (used) { used = 0; return } start(...spot(), null); go() });
  let t = 0; if (justNow(c)) { year(); t = setInterval(() => { if (!justNow(c)) return clearInterval(t); const [x, y] = spot(); F.launch(x, y, .5 + Math.random() * .5) }, 1300) }
  return () => { clearInterval(t); hero.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); b.remove(); F.remove() };
}

// ==================== the footer city ====================
const GRILL = '<svg viewBox="0 0 44 40" width="44" height="40" aria-hidden="true"><g class="sn-sm"><circle cx="16" cy="8" r="3" fill="#e5e7eb" opacity=".6"/><circle cx="24" cy="4" r="4" fill="#e5e7eb" opacity=".4"/></g><path d="M4 18h36v8H4z" fill="#3f3f46"/><path d="M6 19h32v3H6z" fill="#f97316"/><path d="M8 26v14M36 26v14" stroke="#27272a" stroke-width="2"/><g fill="#facc15"><rect x="7" y="13" width="9" height="4" rx="2"/><rect x="18" y="13" width="9" height="4" rx="2"/><rect x="29" y="13" width="9" height="4" rx="2"/></g><path d="M5 14h3M16 14h3M27 14h3" stroke="#65a30d" stroke-width="2"/></svg>';

// lights along the roofs (each building has two halves, so two themes can share a street), and corn on the grill by the road
function street(c) {
  const mine = new Set(c.mine), K = c.city; let grills = [];
  const off = keep(() => {
    roofs(K).forEach((b, i) => { if (b.querySelector('.sn-g')) return; [0, 1].forEach(h => { if (!mine.has((i * 2 + h) % 12)) return; const e = document.createElement('i'); e.className = 'sn-g'; e.style[h ? 'right' : 'left'] = '0'; b.append(e) }) });
    grills = grills.filter(g => g.isConnected);
    if (K.life() >= 3 && !grills.length) [455, 725].slice(0, mine.size > 5 ? 2 : 1).forEach(x => { grills.push(K.put('sn-gr', GRILL, x, 32)); if (!still(c)) for (const d of [-22, 40, 58]) { const p = K.ped(-30); p.classList.add('sn-p'); K.move(p, K.X(x + d), 46).catch(() => {}); grills.push(p) } });
  });
  return () => { off(); grills.forEach(g => g.remove()); c.el.querySelectorAll('.sn-g').forEach(e => e.remove()) };
}
// party hats on this theme's share of the people
function people(c) {
  let n = 0; const mine = new Set(c.mine), put = p => { if (!mine.has(n++ % c.plan.people.length) || p.querySelector('.sn-h')) return; const h = document.createElement('i'); h.className = 'sn-h'; h.style.setProperty('--hc', C[n % 4]); p.append(h) };
  c.city.dress.add(put); return () => { c.city.dress.delete(put); c.el.querySelectorAll('.sn-h').forEach(e => e.remove()) };
}
function sky(c) { c.el.classList.add('sn-iss'); return () => c.el.classList.remove('sn-iss') }
// slow confetti over the Moon base, for as long as that world is open
function moon(c) {
  const off = keep(() => { const v = c.el.querySelector('.wl-scn[data-w=moon] .wl-v'); if (!v || v.querySelector('.sn-m')) return; const e = document.createElement('div'); e.className = 'sn-m'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = Array.from({ length: still(c) ? 14 : 22 }, (_, i) => `<i style="left:${(i * 37 + 11) % 100}%;--t:${i % 7};background:${C[i % 4]};top:${still(c) ? (i * 53) % 80 + 4 + '%' : '-4%'}"></i>`).join(''); v.append(e) }, 1200);
  return () => { off(); c.el.querySelectorAll('.sn-m').forEach(e => e.remove()) };
}
// the city's game: every roof has a firework; light seven in a row and the whole city joins in, the launch pad too
function toyCity(c) {
  const K = c.city, site = c.el.querySelector('.site'), bar = c.el.querySelector('.chud-bar'), soft = calm(c), F = (soft ? lanterns : fireworks)(site, { reduce: c.reduce }), Y = String(yearOf(c)); let row = 0, last = null, at = 0, next = 0, show = false; const ts = new Set();
  const later = (f, ms) => { const t = setTimeout(() => { ts.delete(t); f() }, ms); ts.add(t) };
  const top = b => { const s = site.getBoundingClientRect(), r = b.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top, r.width] };
  const shoot = (b, p) => { const [x, y] = top(b); F.launch(x + (Math.random() - .5) * 30, Math.max(24, y - 60 - Math.random() * 90), p, y); soft ? K.snd('chime') : K.boom() };
  function finale() {
    show = true; K.log(soft ? `🏮 seven roofs in a row · the whole city lets its lanterns go for ${Y}` : `🎆 seven roofs in a row · the whole city joins in for ${Y}`, '#facc15');
    const l = roofs(K), pad = K.wd.querySelector('.pad'); if (pad) l.push(pad, pad);
    for (let i = 0; i < 14; i++) later(() => l.length && shoot(l[i % l.length], .3 + Math.random() * .5), i * 260);
    later(() => F.number(Y, F.W() / 2, F.H() * .28, Math.min(F.W() * .5, 380)), 2200);
    later(() => { show = false; row = 0; const s = stampText(c.finish()); if (s) K.log('📮 ' + s, '#facc15') }, 5200);
  }
  function light(b) {
    if (show || !b) return; if (b === last && roofs(K).length > 1) { K.log(soft ? '🏮 that roof is lighting its next lantern · try another' : '🎇 that roof is reloading · try the next one'); return }
    row = performance.now() - at < 9000 ? row + 1 : 1; at = performance.now(); last = b; shoot(b, .3);
    if (row >= 7) finale(); else K.log(soft ? `🏮 a lantern from the roof · ${row} of 7 in a row` : `🎇 firework from the roof · ${row} of 7 in a row`);
  }
  const click = e => { const t = e.target.closest('.sn-r'); if (!t) return; e.stopPropagation(); light(t.closest('.bld')) }; site.addEventListener('click', click, true);
  const off = keep(() => roofs(K).forEach(b => { let e = b.querySelector('.sn-r'); if (!e) { e = document.createElement('i'); e.className = 'sn-r'; b.append(e) } const k = b.getBoundingClientRect().width / b.offsetWidth || 1; e.style.setProperty('--hit', Math.min(b.offsetWidth, 72, Math.round(40 / k)) + 'px') }), 1500);
  const btn = document.createElement('button'); btn.type = 'button'; btn.title = btn.ariaLabel = soft ? 'Let a lantern go from the next roof' : 'Light the firework on the next roof'; btn.textContent = soft ? '🏮' : '🎆'; btn.className = 'sn-hb'; if (bar) bar.append(btn);
  btn.onclick = () => { const l = roofs(K); if (!l.length) { K.log((soft ? '🏮' : '🎆') + ' no roofs yet · the city has to grow first'); return } light(l[next++ % l.length]) };
  if (justNow(c)) { later(finale, 600) }
  return () => { off(); ts.forEach(clearTimeout); site.removeEventListener('click', click, true); c.el.querySelectorAll('.sn-r').forEach(e => e.remove()); btn.remove(); F.remove() };
}

const CSS = `.sn-l{animation:snOn 1.6s steps(2) infinite;animation-delay:calc(var(--i)*-.4s)}@keyframes snOn{50%{opacity:.35}}
.sn-y{display:inline-block;margin-left:10px;padding:5px 12px;border-radius:20px;background:#0b0d0d;color:#facc15;font:700 13px var(--mono);font-style:normal;text-transform:none;letter-spacing:0}
.sn-c{position:fixed;inset:0;z-index:301;overflow:hidden;pointer-events:none}.sn-c i{position:absolute;top:0;width:9px;height:14px}
.sn-b{width:44px;height:44px;border-radius:12px;border:1px solid var(--line);background:var(--panel);color:var(--tx);display:grid;place-items:center;padding:0;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:color .2s,border-color .2s}.sn-b svg{width:22px;height:22px}.sn-b:hover{color:var(--ac);border-color:var(--ac)}
.sn-g{position:absolute;top:-3px;width:50%;height:9px;pointer-events:none;background:radial-gradient(circle at 5px 4px,#facc15 2.4px,transparent 3px) 0 0/40px 9px repeat-x,radial-gradient(circle at 15px 6px,#f472b6 2.4px,transparent 3px) 0 0/40px 9px repeat-x,radial-gradient(circle at 25px 6px,#2dd4bf 2.4px,transparent 3px) 0 0/40px 9px repeat-x,radial-gradient(circle at 35px 4px,#60a5fa 2.4px,transparent 3px) 0 0/40px 9px repeat-x}
.sn-gr{position:absolute;width:44px;height:40px;z-index:4}.sn-sm{animation:snSmoke 2.2s ease-out infinite}@keyframes snSmoke{from{transform:translateY(5px);opacity:.9}to{transform:translateY(-7px);opacity:0}}
.sn-h{position:absolute;left:50%;top:-7px;width:9px;height:11px;margin-left:-4.5px;background:var(--hc);clip-path:polygon(50% 0,100% 100%,0 100%)}
.sn-r{position:absolute;right:0;bottom:100%;width:var(--hit,34px);height:var(--hit,34px);cursor:pointer;pointer-events:auto;z-index:3}.sn-r::after{content:"";position:absolute;right:10px;bottom:0;width:7px;height:15px;background:linear-gradient(#facc15 0 4px,#e11d48 4px 8px,#f8fafc 8px 11px,#e11d48 11px)}
.sn-iss .iss svg{animation:snBlink 1.8s steps(2) infinite}@keyframes snBlink{50%{filter:brightness(1.9)}}
.sn-m{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:6}.sn-m i{position:absolute;width:6px;height:9px;animation:snFall 26s linear infinite;animation-delay:calc(var(--t)*-3.7s)}@keyframes snFall{to{transform:translate(40px,420px) rotate(400deg)}}
.fx-low .sn-m i,.fx-low .sn-l,.fx-low .sn-sm,.fx-low .sn-iss .iss svg,.site.off :is(.sn-m i,.sn-sm,.iss svg){animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.sn-l,.sn-sm,.sn-m i,.sn-iss .iss svg{animation:none}}
@media (max-width:860px){.sn-y{margin-left:6px;padding:4px 9px;font-size:12px}}`;
if (!document.getElementById('sn-css')) { const s = document.createElement('style'); s.id = 'sn-css'; s.textContent = CSS; document.head.append(s) }

export default { slots: { cable: hang(lamp), stickers: sticker(HAT), desk: onDesk(HAT), monitor, terminal, timeline, playground: curtain, street, people, sky, moon, toyPage, toyCity } };
