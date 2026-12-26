// The page games of a theme's second look and up (seasons/games-<id>.js). Each is a panel under the terminal in Stats, so it
// covers nothing. game() makes the panel and hands the game its tools; whatever goes through them stops by itself when the
// panel is off screen, when the game is won and when the theme ends.
//   g.box, g.html(h)          the place to draw in
//   g.say(text)               the line above it, read out by screen readers
//   g.on(sel, f)              a press on a button in the box: f(button, its data-i)
//   g.keys({ ArrowLeft: f })  keys, only while the focus is in the panel
//   g.loop(f)                 f(dt) every frame; g.every(f, ms) and g.later(f, ms) for slower things
//   g.quiet                   no motion wanted: the game has to be playable without anything that moves
//   g.lock()                  no more presses, for an ending that plays by itself; g.win(text) ends it
import { still, shelf, stampText, saved, coins } from './season-kit.js';
import { ART, THINGS, tint, flatSvg } from './season-looks.js';
import { say, sfx } from './sfx.js';

export const rnd = n => Math.floor(Math.random() * n);
export const shuffle = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = rnd(i + 1); [l[i], l[j]] = [l[j], l[i]] } return l };
export const note = f => say(sfx.note, f);
// one of the pictures of season-looks.js as an SVG, h pixels tall
export const pic = (name, h = 32, a, b) => { const rows = ART[name] || THINGS[name], w = Math.max(...rows.map(r => r.length)); return `<svg viewBox="0 0 ${w} ${rows.length}" width="${Math.round(h * w / rows.length)}" height="${h}" shape-rendering="crispEdges" aria-hidden="true">${flatSvg(rows, tint(a, b))}</svg>` };

export const game = (title, text, build) => c => {
  const p = shelf('szg', title, '<p role="status"></p><div class="szg-g"></div><button type="button" class="szg-a" hidden>Play again</button>'); if (!p) return;
  const [, msg, box, again] = p.children, ts = new Set(), loops = new Set(), quiet = still(c); let offs = [], seen = false, raf = 0, last = 0, done = false;
  const awake = () => seen && !document.hidden;
  const frame = t => { raf = 0; const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t; loops.forEach(f => f(dt)); go() };
  const go = () => { if (!raf && loops.size && awake()) raf = requestAnimationFrame(frame); else if (!raf) last = 0 };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go() }); io.observe(p); document.addEventListener('visibilitychange', go);
  const rest = () => { ts.forEach(t => { clearTimeout(t); clearInterval(t) }); ts.clear(); loops.clear(); cancelAnimationFrame(raf); raf = last = 0 };
  const listen = (el, ev, f) => { el.addEventListener(ev, f); offs.push(() => el.removeEventListener(ev, f)) };
  const g = {
    c, box, quiet, q: s => box.querySelector(s), all: s => [...box.querySelectorAll(s)], html(h) { box.innerHTML = h }, say(t) { if (msg.textContent !== t) msg.textContent = t },
    listen, on: (sel, f) => listen(box, 'click', e => { const b = e.target.closest(sel); if (b && !done) f(b, +b.dataset.i) }),
    keys: map => listen(p, 'keydown', e => { const f = map[e.key]; if (!f || e.target === again) return; e.preventDefault(); if (!done && !e.repeat) f() }),
    later(f, ms) { const t = setTimeout(() => { ts.delete(t); f() }, ms); ts.add(t); return t }, every(f, ms) { const t = setInterval(() => { if (awake()) f() }, ms); ts.add(t); return t },
    loop(f) { loops.add(f); go(); return () => loops.delete(f) }, stop: t => { clearTimeout(t); clearInterval(t); ts.delete(t) }, lock() { done = true },
    win(t) {
      rest(); done = true; const s = saved('look-' + c.id, c, {}), y = c.season.date.slice(0, 4), k = String(c.edition); let extra = '';
      if (s.v[k] !== y) { s.v[k] = y; s.save(); coins(10, c); if (!c.preview) extra = ' 10 coins for the city.' }
      const st = stampText(c.finish()); say(sfx.open); g.say(t + extra + (st ? ` ${st[0].toUpperCase() + st.slice(1)}.` : '')); p.classList.add('won'); again.hidden = false;
    },
  };
  const start = () => { rest(); offs.splice(0).forEach(f => f()); done = false; again.hidden = true; p.classList.remove('won'); g.say(text); build(g) };
  again.onclick = () => { start(); const b = box.querySelector('button'); if (b) b.focus({ preventScroll: true }) };
  start(); return () => { rest(); offs.forEach(f => f()); io.disconnect(); document.removeEventListener('visibilitychange', go); p.remove() };
};

// ---------- games that two looks share, each with its own pictures
// three lanes, and the right one to be in changes. o: { need, need lanes' names, me (picture), item(i) (stands at the bottom of a
// lane), drop (what comes down), others (true: it comes down in the two wrong lanes), hit, miss, end } . Nothing moves when
// g.quiet: then what is coming waits for the visitor
export const lanes = o => g => {
  g.html(`<div class="szg-ln ${o.cls || ''}">${[0, 1, 2].map(i => `<button type="button" data-i="${i}" aria-label="${o.names[i]}">${o.item ? o.item(i) : ''}</button>`).join('')}<i class="me">${o.me}</i><i class="th">${o.drop}</i><i class="th">${o.drop}</i></div>`);
  const me = g.q('.me'), th = g.all('.th'), H = 190; let at = 1, want = 1, y = 0, n = 0, on = false; const x = i => `${(i + .5) / 3 * 100}%`;
  const put = () => { me.style.left = x(at); const l = o.others ? [0, 1, 2].filter(i => i !== want) : [want]; th.forEach((e, i) => { e.hidden = !on || l[i] == null; if (l[i] != null) e.style.left = x(l[i]); e.style.top = y * (H - 26) + 'px' }); if (on) g.box.firstChild.dataset.want = want };
  const next = () => { want = (at + 1 + rnd(2)) % 3; y = g.quiet ? .3 : -.12; put(); if (g.quiet) g.say(`${o.where(o.names[want])} ${n} of ${o.need}.`) };
  const land = () => { const ok = at === want; if (ok) { n++; note(392 + n * 30) } else note(165); if (n >= o.need) { on = false; put(); return g.win(o.end) } g.say(`${ok ? o.hit : o.miss} ${n} of ${o.need}.`); next() };
  const move = i => { at = Math.max(0, Math.min(2, i)); put(); if (!on) { on = true; return next() } if (g.quiet) land() };
  g.on('[data-i]', (b, i) => move(i)); g.keys({ ArrowLeft: () => move(at - 1), ArrowRight: () => move(at + 1) }); put();
  if (!g.quiet) g.loop(dt => { if (!on) return; y += dt / Math.max(1.25, 2.3 - n * .12); if (y >= (o.at || .62)) land(); else put() });
};

const CSS = `.szg .szg-g{max-width:440px}.szg button{min-width:44px;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--tx);font:600 13px var(--mono);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.szg button:hover{border-color:var(--ac)}.szg button:disabled{opacity:.45;cursor:default}.szg .szg-a{margin-top:12px}.szg .szg-a[hidden],.szg [hidden]{display:none}.szg svg{display:block}.szg p{min-height:1.5em}
.szg .szg-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.szg .szg-w{margin:10px 8px 0 0}.szg .pick{outline:3px solid var(--ac);outline-offset:1px}
.szg-ln{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;height:190px}.szg .szg-ln button{background:linear-gradient(#94a3b8,#dbe4ee)}.szg-ln button{height:100%;padding:0 0 6px;display:grid;align-items:end;justify-items:center}.szg-ln>i{position:absolute;pointer-events:none;translate:-50% 0;z-index:1}.szg-ln .me{bottom:52px;transition:left .14s}.szg .szg-ln.boat button{border-color:#155e75;background:repeating-linear-gradient(#0e7490 0 14px,#0f7f9d 14px 28px)}.szg-ln.boat .me{bottom:8px}
.szg .szg-k{display:grid;grid-template-columns:repeat(3,48px);gap:6px;margin-top:10px}.szg .szg-k button{padding:0;height:46px}.szg .szg-k [data-i="0"]{grid-column:2}.szg .szg-k [data-i="1"]{grid-column:1;grid-row:2}.szg .szg-k [data-i="2"]{grid-column:2;grid-row:2}.szg .szg-k [data-i="3"]{grid-column:3;grid-row:2}
@media (prefers-reduced-motion:reduce){.szg *{transition:none!important;animation:none!important}}`;
export const css = (id, text) => { if (typeof document === 'undefined' || document.getElementById(id)) return; const s = document.createElement('style'); s.id = id; s.textContent = text; document.head.append(s) };
css('szg-css', CSS);
// the four arrows of a game that steers
export const PAD = `<div class="szg-k">${['up', 'left', 'down', 'right'].map((n, i) => `<button type="button" data-i="${i}" aria-label="${n}">${'▲◀▼▶'[i]}</button>`).join('')}</div>`;
