// Ramadan, look 2 to 6: a game for each, about the evening, the kitchen and the street. Look 1 has the takjil card (ramadan.js).
// Worship itself is never part of a game. Tools: season-games.js.
import { game, pic, rnd, shuffle, note, css, PAD } from '../season-games.js';
import { now } from '../events/calendar.js';
import { phase, moonAge } from './ramadan.js';

// ---------- 2, lantern village: carry one flame to every house, each house once. The houses come from a walk that works
const COLS = 4, ROWS = 3, near = (a, b) => Math.abs(a % COLS - b % COLS) + Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS)) === 1;
const walk = len => { for (;;) { const w = [rnd(COLS * ROWS)]; for (;;) { const l = shuffle([...Array(COLS * ROWS).keys()]).filter(i => near(i, w[w.length - 1]) && !w.includes(i)); if (!l.length || w.length === len) break; w.push(l[0]) } if (w.length === len) return w } };
const HOUSE = '<svg viewBox="0 0 48 44" width="48" height="44" aria-hidden="true"><path d="M24 2L46 18H2z" fill="#92400e"/><path d="M6 18h36v26H6z" fill="#fdf6e3"/><path d="M20 28h9v16h-9z" fill="#78350f"/><path class="w" d="M10 24h7v8h-7zM32 24h7v8h-7z"/><path d="M24 14v4" stroke="#475569" stroke-width="2"/><path class="l" d="M20 18h8l2 4-3 6h-6l-3-6z"/></svg>';
const village = game('Light the village', 'Carry the flame from house to house, always to the one next door, and never twice. Tap the last house to step back.', g => {
  const all = walk(10), way = [all[0]];
  g.html(`<div class="szg-vi">${Array.from({ length: COLS * ROWS }, (_, i) => all.includes(i) ? `<button type="button" data-i="${i}">${HOUSE}</button>` : `<i>${pic('frond', 30, '#16a34a', '#92400e')}</i>`).join('')}</div>`);
  const paint = () => g.all('[data-i]').forEach(b => { const k = way.indexOf(+b.dataset.i); b.classList.toggle('on', k >= 0); b.classList.toggle('pick', k === way.length - 1); b.setAttribute('aria-label', `house in row ${Math.floor(b.dataset.i / COLS) + 1}, column ${b.dataset.i % COLS + 1}, ${k === way.length - 1 ? 'the flame is here' : k >= 0 ? 'lit' : 'dark'}`) }); paint();
  g.on('[data-i]', (b, i) => {
    const last = way[way.length - 1]; if (i === last) { if (way.length > 1) { way.pop(); note(262); paint() } return }
    if (way.includes(i)) { while (way[way.length - 1] !== i) way.pop(); paint(); note(262); return g.say(`Back at house ${way.length} of 10.`) } if (!near(i, last)) { note(165); return g.say('Too far, the wind would blow it out. Only to the house next door.') }
    way.push(i); paint(); note(330 + way.length * 24); if (way.length === 10) return g.win('Every door has its lantern. The whole village is lit.');
    g.say(all.some(k => !way.includes(k) && near(k, i)) ? `${way.length} of 10 houses are lit.` : `${way.length} of 10, and no dark house next door. Tap an earlier one to go back.`);
  });
});

// ---------- 3, sahur kitchen: three pans at their own speed, each off the fire while its bar is in the green
const PAN = [['rice', '#cbd5e1', 5.2], ['eggs', '#facc15', 3.6], ['soup', '#fb923c', 4.4]], LO = .62, HI = .86;
const kitchen = game('The sahur kitchen', 'Half past three, and everybody is still asleep. Take each pan off the fire while its bar is in the green.', g => {
  const at = [0, 0, 0], off = [false, false, false];
  g.html(`<div class="szg-ki">${PAN.map(([n, k], i) => `<div><svg viewBox="0 0 72 52" width="72" height="52" aria-hidden="true"><path d="M8 18h48v18H8z" fill="#334155"/><path d="M4 14h56v6H4z" fill="#475569"/><path d="M56 20h16v5H56z" fill="#1f2937"/><path d="M12 10h40v5H12z" fill="${k}"/><path class="f" d="M14 50l5-12 5 7 5-9 5 9 5-9 5 7 5-5 1 12z" fill="#f97316"/></svg><s><u></u></s><button type="button" data-i="${i}">Take the ${n} off</button></div>`).join('')}</div>`);
  const bar = g.all('u'), b = g.all('button'), put = i => { bar[i].style.width = at[i] * 100 + '%' };
  g.on('[data-i]', (e, i) => {
    if (off[i]) return; if (!g.quiet && (at[i] < LO || at[i] > HI)) { const early = at[i] < LO; at[i] = early ? at[i] : 0; note(165); put(i); return g.say(early ? `The ${PAN[i][0]} needs a little longer.` : `The ${PAN[i][0]} got too much. A new pan goes on.`) }
    off[i] = true; b[i].disabled = true; b[i].parentNode.classList.add('ok'); note(440 + i * 80); const n = off.filter(Boolean).length; if (n === 3) return g.win('Rice, eggs and soup, all in time. Now wake the others.'); g.say(`The ${PAN[i][0]} is just right. ${n} of 3.`);
  });
  if (g.quiet) { at.fill(.74); at.forEach((_, i) => put(i)); g.say('Everything is just right. Take the three pans off the fire.') } else g.loop(dt => at.forEach((v, i) => { if (off[i]) return; at[i] = v + dt / PAN[i][2]; if (at[i] >= 1.12) at[i] = 0; put(i) }));
});

// ---------- 4, sahur patrol: knock where it is still dark, and leave the ones who are up in peace
const patrol = game('The sahur patrol', 'Knock on the windows that are still dark. Ten sleepers, and mind the ones who are awake already.', g => {
  const dark = Array(9).fill(false); let n = 0, wrong = 0; g.html(`<div class="szg-pa">${dark.map((_, i) => `<button type="button" data-i="${i}"><i></i><b>z</b></button>`).join('')}</div>`); const b = g.all('button');
  const paint = i => { b[i].classList.toggle('dark', dark[i]); b[i].setAttribute('aria-label', `window ${i + 1}, ${dark[i] ? 'dark' : 'light on'}`) }, nap = () => { const l = [...dark.keys()].filter(i => !dark[i]); if (l.length < 5) return; const i = l[rnd(l.length)]; dark[i] = true; paint(i) }; dark.forEach((_, i) => paint(i)); nap(); nap();
  g.on('[data-i]', (e, i) => {
    if (!dark[i]) { note(165); return g.say(++wrong % 2 ? 'They are up already. Sorry!' : 'Light on means awake.') } dark[i] = false; paint(i); note(n % 2 ? 392 : 523); if (++n === 10) return g.win('Ten sleepers up, and nobody missed sahur.'); g.say(`Tok tok tok. ${n} of 10 are up.`); if (g.quiet || dark.filter(Boolean).length < 2) nap();
  }); if (!g.quiet) g.every(nap, 950);
});

// ---------- 5, night rooftop: a telescope over a sky that is wider than its view. A tap in the view looks there
const SW = 900, SH = 460, R = 110;
const roof = game('The rooftop telescope', 'Tap in the round view to look further that way, or use the arrows.', g => {
  const spot = shuffle([[130, 110], [450, 90], [770, 120], [180, 350], [480, 360], [760, 340]]).map(([x, y]) => [x + rnd(60) - 30, y + rnd(40) - 20]), age = moonAge(now()), T = [
    ['the Moon', `<circle r="30" fill="#1e2a4a"/><path d="${phase(age, 30)}" fill="#fef3c7" transform="rotate(38)"/>`], ['three stars in a row', '<g fill="#e0f2fe"><circle cx="-26" cy="9" r="5"/><circle r="5"/><circle cx="26" cy="-9" r="5"/></g>'],
    ['a planet with a ring', '<circle r="13" fill="#fcd34d"/><ellipse rx="25" ry="7" fill="none" stroke="#fde68a" stroke-width="3" transform="rotate(-18)"/>'], ['the space station', '<path d="M-7-5h14v10H-7z" fill="#e2e8f0"/><path d="M-32-9h20v18h-20zM12-9h20v18H12z" fill="#60a5fa"/><path d="M-12-1h24v2h-24z" fill="#94a3b8"/>'],
  ]; let x = SW / 2, y = SH / 2, n = 0;
  g.html(`<div class="szg-te"><button type="button" class="eye" aria-label="the telescope, tap to look that way"><svg viewBox="0 0 220 220" aria-hidden="true"><g class="sky"><path d="M-200-200h1300v860h-1300z" fill="#0b1230"/>${Array.from({ length: 150 }, () => `<circle cx="${rnd(SW + 200) - 100}" cy="${rnd(SH + 200) - 100}" r="${1 + rnd(3) * .6}" fill="#fef3c7" opacity="${.3 + rnd(5) / 10}"/>`).join('')}${T.map(([, d], i) => `<g transform="translate(${spot[i]})">${d}</g>`).join('')}</g><path d="M104 110h12M110 104v12" stroke="#2dd4bf" stroke-width="1.500"/></svg></button>${PAD}</div>`); const sky = g.q('.sky');
  const seek = () => { const [a, b] = spot[n], h = a - x > 42 ? 'to the right' : x - a > 42 ? 'to the left' : '', v = b - y > 42 ? 'lower' : y - b > 42 ? 'higher' : ''; return `Look for ${T[n][0]}${h || v ? ': ' + [h, v].filter(Boolean).join(' and ') : ''}.` };
  const put = () => { sky.style.transform = `translate(${R - x}px,${R - y}px)` }, look = (a, b) => { x = Math.max(60, Math.min(SW - 60, a)); y = Math.max(50, Math.min(SH - 50, b)); put(); if (Math.max(Math.abs(spot[n][0] - x), Math.abs(spot[n][1] - y)) > 42) { /* wide enough for the steps of the arrows */ note(262); return g.say(seek()) } note(440 + n * 70); const f = T[n][0]; if (++n === T.length) return g.win(`Found ${f}. All four, on one clear night.`); g.say(`Found ${f}. ${seek()}`) };
  put(); g.say(`Tap in the round view to look that way. ${seek()}`); const by = [[0, -80], [-80, 0], [0, 80], [80, 0]], nudge = i => look(x + by[i][0], y + by[i][1]);
  g.listen(g.q('.eye'), 'click', e => { if (n >= T.length) return; const r = e.currentTarget.getBoundingClientRect(); if (!e.detail) return; look(x + (e.clientX - r.left - r.width / 2) * 220 / r.width, y + (e.clientY - r.top - r.height / 2) * 220 / r.height) });
  g.on('.szg-k button', (b, i) => nudge(i)); g.keys({ ArrowUp: () => nudge(0), ArrowLeft: () => nudge(1), ArrowDown: () => nudge(2), ArrowRight: () => nudge(3) });
});

// ---------- 6, date palm garden: bunches of different sizes, and baskets that want an exact number. There is always a way
const garden = game('The date harvest', 'Pick bunches until the basket holds exactly what the neighbours asked for. Three baskets.', g => {
  let l = [], need = 0, n = 0; const on = new Set();
  g.html('<div class="szg-da"></div><div class="szg-row szg-ba"><b></b><span></span></div>');
  const deal = () => { on.clear(); l = shuffle([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6); need = shuffle(l).slice(0, 3).reduce((a, b) => a + b); g.q('.szg-da').innerHTML = l.map((v, i) => `<button type="button" data-i="${i}" aria-pressed="false" aria-label="a bunch of ${v} dates">${pic('date', 34)}<b>${v}</b></button>`).join(''); show() };
  const sum = () => [...on].reduce((a, i) => a + l[i], 0), show = () => { g.q('.szg-ba b').textContent = `${sum()} of ${need} dates`; g.q('.szg-ba span').textContent = `basket ${n + 1} of 3` }; deal();
  g.on('[data-i]', (b, i) => {
    on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); note(294 + l[i] * 24); show(); const s = sum(); if (s > need) return g.say(`${s - need} too many. Put a bunch back.`); if (s < need) return g.say(`${need - s} more.`);
    if (++n === 3) return g.win('Three baskets, filled to the last date.'); g.say(`Exactly ${need}. The next basket, please.`); const had = b === document.activeElement; deal(); if (had) g.q('[data-i]').focus({ preventScroll: true });
  });
});

css('szg-r', `.szg-vi{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:12px;border-radius:10px;background:linear-gradient(#0b1230,#24305c)}.szg .szg-vi button{min-width:0;height:62px;padding:0;display:grid;place-items:center;border:0;background:none}.szg-vi i{display:grid;place-items:center;opacity:.6}.szg-vi button>svg{filter:brightness(.55)}.szg-vi .w{fill:#1e293b}.szg-vi .l{fill:#475569}.szg-vi .on>svg{filter:none}.szg-vi .on .w{fill:#fde68a}.szg-vi .on .l{fill:#fbbf24}
.szg-ki{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.szg-ki>div{display:grid;justify-items:center;gap:8px;min-width:0}.szg-ki svg{max-width:100%}.szg-ki s{position:relative;width:100%;height:14px;border-radius:7px;overflow:hidden;background:linear-gradient(90deg,#94a3b855 62%,#22c55e 62% 86%,#ef4444 86%)}.szg-ki u{position:absolute;left:0;top:0;bottom:0;border-right:4px solid var(--tx)}.szg .szg-ki button{width:100%;padding:4px;font-size:12px;line-height:1.3}.szg-ki .ok .f{opacity:0}
.szg-pa{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:330px;padding:12px;border-radius:10px;background:#7c4a2d}.szg .szg-pa button{position:relative;height:62px;padding:0;border:4px solid #fdf6e3;border-radius:4px;background:#fde68a}.szg-pa i{position:absolute;left:50%;top:0;bottom:0;width:4px;margin-left:-2px;background:#fdf6e3}.szg-pa b{display:none}.szg .szg-pa .dark{background:#1e293b}.szg-pa .dark b{display:inline;position:absolute;right:8px;top:4px;color:#cbd5e1;font-size:18px}
.szg-te{display:flex;gap:20px;align-items:center;flex-wrap:wrap}.szg .szg-te .eye{width:230px;height:230px;padding:0;border:5px solid #334155;border-radius:50%;overflow:hidden;background:#0b1230;cursor:crosshair}.szg-te .eye svg{width:100%;height:100%}.szg-te .sky{transition:transform .35s ease-out}
.szg-da{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:12px}.szg .szg-da button{min-width:0;height:84px;padding:6px 0;display:grid;justify-items:center;align-content:space-between}.szg-da b{font-size:16px}.szg .szg-da [aria-pressed=true]{background:#fde68a;color:#111;border-color:#d97706}.szg-ba{justify-content:space-between}.szg-ba b{font-size:16px}.szg-ba span{color:var(--mu)}`);
export default { 2: village, 3: kitchen, 4: patrol, 5: roof, 6: garden };
