// The night of ghosts, look 2 to 6: a game for each, with friendly ghosts only and nothing that jumps out. Look 1 has the torch
// (hantu.js). Tools: season-games.js.
import { game, pic, rnd, shuffle, note, css } from '../season-games.js';

// ---------- 2, the empty house: in every row of the hall one board keeps quiet. Remember which, and start again after a creak
const LANE = ['left', 'middle', 'right'], ROWS = 5;
const hall = game('The creaking hall', 'Cross the hall without a sound. In every row one board keeps quiet. After a creak you start again, so remember.', g => {
  const ok = Array.from({ length: ROWS }, () => rnd(3)), bad = new Set(); let at = 0, n = 0;
  g.html(`<div class="szg-ha"><i>${pic('candle', 40)}</i>${Array.from({ length: ROWS }, (_, k) => ROWS - 1 - k).map(r => LANE.map((t, i) => `<button type="button" data-i="${r * 3 + i}"></button>`).join('')).join('')}</div>`);
  const paint = () => g.all('[data-i]').forEach(b => { const i = +b.dataset.i, r = Math.floor(i / 3), on = r < at && ok[r] === i % 3; b.disabled = r !== at; b.classList.toggle('on', on); b.classList.toggle('mk', n >= 7 && bad.has(i)); b.setAttribute('aria-label', `row ${r + 1}, ${LANE[i % 3]} board${on ? ', quiet' : n >= 7 && bad.has(i) ? ', it creaks' : ''}`) }); paint();
  g.on('[data-i]', (b, i) => {
    const had = b === document.activeElement, r = Math.floor(i / 3), to = () => { paint(); if (had) g.q(`[data-i="${at * 3 + i % 3}"]`).focus({ preventScroll: true }) };
    if (ok[r] !== i % 3) { bad.add(i); n++; at = 0; note(110); to(); return g.say(`Creak. The ${LANE[i % 3]} board in row ${r + 1}. ${n === 7 ? 'Back to the door, but now you know the loud ones: they are marked.' : 'Back to the door.'}`) }
    at++; note(294 + at * 40); if (at === ROWS) { paint(); return g.win('Not a sound. The ghost at the end of the hall never even looked up from its book.') } to(); g.say(`Quiet. Row ${at + 1} of ${ROWS}.`);
  });
});

// ---------- 3, the ghost market: a coin under one of three pumpkins, and a seller with quick hands
const market = game('Where is the coin?', 'The ghost puts a coin under one of three pumpkins and moves them about. Find it three times.', g => {
  g.html(`<div class="szg-mk">${[0, 1, 2].map(i => `<button type="button" data-i="${i}"><i>${pic('coin', 26)}</i>${pic('pump', 54)}</button>`).join('')}</div><button type="button" class="szg-w go">Show me the coin</button>`); const b = g.all('.szg-mk button'), go = g.q('.go'), box = g.q('.szg-mk');
  let at = [0, 1, 2], coin = 0, n = 0, pick = false; // at[k]: the place of pumpkin k; coin: the pumpkin that has it
  const put = () => { b.forEach((e, k) => { e.style.left = at[k] * 100 / 3 + '%'; e.disabled = !pick; e.setAttribute('aria-label', `the ${LANE[at[k]]} pumpkin`) }); go.hidden = pick || busy; box.dataset.pick = pick ? 1 : 0; box.dataset.coin = coin }; let busy = false; put();
  const lift = (k, on) => b[k].classList.toggle('up', on);
  g.listen(go, 'click', () => {
    coin = rnd(3); busy = true; b.forEach((_, k) => lift(k, k === coin)); put(); const PAIR = [[0, 1], [1, 2], [0, 2]], l = Array.from({ length: 3 + n * 2 }, () => PAIR[rnd(3)]); const swap = ([p, q]) => { at = at.map(v => v === p ? q : v === q ? p : v) };
    const ask = () => { busy = false; pick = true; put() };
    if (g.quiet) { const from = LANE[at[coin]]; g.say(`The coin is under the ${from} pumpkin. Then these change places: ${l.map(([p, q]) => `${LANE[p]} and ${LANE[q]}`).join(', then ')}. Where is it now?`); l.forEach(swap); lift(coin, false); return ask() }
    g.say(`Under the ${LANE[at[coin]]} one. Keep looking at it.`); const ms = [520, 420, 340][n]; g.later(() => { lift(coin, false); let k = 0; const step = () => { if (k === l.length) { g.say('Where is it now?'); return ask() } swap(l[k++]); put(); note(240 + k * 14); g.later(step, ms) }; g.later(step, 420) }, 1100);
  });
  g.on('.szg-mk button', (e, k) => { if (!pick) return; pick = false; lift(coin, true); if (k === coin) { note(523 + n * 80); if (++n === 3) { put(); return g.win('Three times right. The ghost pays up, in coins that are only a little see-through.') } g.say(`There it is. ${n} of 3, and the next one is quicker.`) } else { note(165); g.say(`It was under the ${LANE[at[coin]]} one. ${n} of 3 so far.`) } busy = true; put(); g.later(() => { lift(coin, false); busy = false; put(); go.textContent = 'Once more'; go.focus({ preventScroll: true }) }, g.quiet ? 0 : 900) });
});

// ---------- 4, the pumpkin field: one half of the face is carved. The other half is its mirror image
const FACES = [['...', '.#.', '.##', '...', '#.#', '.##'], ['#..', '.#.', '..#', '...', '.##', '#..'], ['...', '##.', '##.', '..#', '#..', '.##'], ['.#.', '#.#', '...', '..#', '##.', '.#.'], ['..#', '.##', '...', '#..', '##.', '.##']];
const carve = game('Carve the other half', 'Half of the face is done. Tap the squares on the right until it is a mirror image of the left.', g => {
  const f = FACES[rnd(FACES.length)], have = new Set(), want = new Set(f.flatMap((r, y) => [...r].map((c, x) => c === '#' ? y * 3 + 2 - x : -1)).filter(i => i >= 0)); // column 0 on the right is beside the middle
  g.html(`<div class="szg-cv"><u></u>${f.map((r, y) => [...r].map((c, x) => `<i class="${c === '#' ? 'on' : ''}"></i>`).join('') + [0, 1, 2].map(x => `<button type="button" data-i="${y * 3 + x}" aria-pressed="false" aria-label="row ${y + 1}, ${['beside the middle', 'one further', 'at the edge'][x]}. On the left this one is ${c0(f, y, x) ? 'carved' : 'whole'}"></button>`).join('')).join('')}</div>`);
  g.on('[data-i]', (b, i) => {
    have.has(i) ? have.delete(i) : have.add(i); b.classList.toggle('on', have.has(i)); b.setAttribute('aria-pressed', have.has(i)); note(have.has(i) ? 392 : 294); const miss = [...want].filter(k => !have.has(k)).length, over = [...have].filter(k => !want.has(k)).length;
    if (!miss && !over) { g.q('.szg-cv').classList.add('lit'); return g.win('Both halves match. Candle in, lid on, and the whole field glows.') } g.say(over ? `${over} ${over === 1 ? 'square' : 'squares'} too many${miss ? `, ${miss} to go` : ''}.` : `${miss} to go.`);
  });
});
const c0 = (f, y, x) => f[y][2 - x] === '#';

// ---------- 5, the ghost train: three points and four stops. The train looks at each point only when it gets there
const HALT = ['the well', 'the old school', 'the banyan tree', 'the last platform'], PT = [[84, 110], [168, 58], [168, 162]], ENDS = [[262, 30], [262, 84], [262, 136], [262, 190]];
const rail = game('Points for the ghost train', 'Every passenger names a stop. Tap the three points so the train goes there. Five trips.', g => {
  const sw = [0, 0, 0]; let want = 0, n = 0, t = -1, way = null;
  const seg = (a, b, k, s) => `<path data-s="${k}${s}" d="M${a}C${(a[0] + b[0]) / 2} ${a[1]} ${(a[0] + b[0]) / 2} ${b[1]} ${b}"/>`;
  g.html(`<div class="szg-gt"><svg viewBox="0 0 330 220" aria-hidden="true"><path d="M0 110H84"/>${seg(PT[0], PT[1], 0, 0) + seg(PT[0], PT[2], 0, 1) + seg(PT[1], ENDS[0], 1, 0) + seg(PT[1], ENDS[1], 1, 1) + seg(PT[2], ENDS[2], 2, 0) + seg(PT[2], ENDS[3], 2, 1)}${ENDS.map(([x, y], i) => `<g class="en" transform="translate(${x} ${y})"><circle r="16"/><text y="6" text-anchor="middle">${i + 1}</text></g>`).join('')}<g class="gt"><path d="M-15-11h22q9 2 10 18h-32z" fill="#a5f3fc"/><path d="M-10-6h7v7h-7zM1-6h6q3 2 4 7H1z" fill="#0b1020"/><circle cx="-8" cy="9" r="4" fill="#5eead4"/><circle cx="9" cy="9" r="4" fill="#5eead4"/></g></svg>${PT.map(([x, y], i) => `<button type="button" data-i="${i}" style="left:${x / 3.3}%;top:${y / 2.2}%"><i></i></button>`).join('')}</div><div class="szg-row"><button type="button" class="go">Send the train</button><b></b></div>`);
  const box = g.q('.szg-gt'), car = g.q('.gt'), tag = g.q('.szg-row b'), paths = Object.fromEntries(g.all('[data-s]').map(p => [p.dataset.s, p])), go = g.q('.go');
  const paint = () => { sw.forEach((s, i) => { paths[`${i}0`].classList.toggle('on', !s); paths[`${i}1`].classList.toggle('on', !!s); const b = g.all('[data-i]')[i]; b.classList.toggle('dn', !!s); b.setAttribute('aria-label', `${['first', 'upper', 'lower'][i]} points, set ${s ? 'down' : 'up'}`) }); g.all('.en').forEach((e, i) => e.classList.toggle('w', i === want)); tag.textContent = `to ${want + 1}, ${HALT[want]}`; box.dataset.want = want; box.dataset.sw = sw.join('') };
  const spot = () => { if (t < 1) { const x = 14 + Math.max(0, t) * 70; return [x, 110] } const p = t < 2 ? paths[`0${way[0]}`] : paths[`${1 + way[0]}${way[1]}`], q = p.getPointAtLength(p.getTotalLength() * Math.min(1, t - (t < 2 ? 1 : 2))); return [q.x, q.y] };
  const put = () => { const [x, y] = spot(); car.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - 12).toFixed(1)})`) };
  const next = () => { let k; do k = rnd(4); while (k === want); want = k; t = 0; way = []; paint(); put() }, there = () => { const e = way[0] * 2 + way[1]; if (e === want) { note(392 + n * 60); if (++n === 5) return g.win('Five passengers home before midnight. Not one of them opened the door to get out.') || true; g.say(`${HALT[e][0].toUpperCase() + HALT[e].slice(1)}, everybody out. ${n} of 5.`) } else { note(165); g.say(`This is ${HALT[e]}, not ${HALT[want]}. ${n} of 5.`) } next() };
  next(); t = -1; let run = false; put();
  g.on('.szg-gt [data-i]', (b, i) => { sw[i] = 1 - sw[i]; note(262 + i * 60); paint(); if (g.quiet) g.say(`The ${['first', 'upper', 'lower'][i]} points are ${sw[i] ? 'down' : 'up'} now. The passenger wants to go to ${HALT[want]}.`) });
  g.listen(go, 'click', () => { if (g.quiet) { way = [sw[0], sw[1 + sw[0]]]; t = 3; put(); return there() } if (run) return; run = true; t = 0; go.hidden = true; g.say(`First passenger: ${HALT[want]}.`) });
  if (!g.quiet) g.loop(dt => { if (!run) return; t += dt / (1.35 - n * .08); if (t >= 1 && way.length < 1) way.push(sw[0]); if (t >= 2 && way.length < 2) way.push(sw[1 + way[0]]); if (t >= 3) return there(); put() });
});

// ---------- 6, the laboratory: three of five colours in the right order. Each try tells how close it was
const JUICE = [['green', '#84cc16'], ['pink', '#f472b6'], ['blue', '#38bdf8'], ['yellow', '#facc15'], ['violet', '#a78bfa']];
const tube = (k, h = 40) => `<svg viewBox="0 0 22 40" width="${h * .55}" height="${h}" aria-hidden="true"><path d="M5 2h12v3h-2v23q0 8-4 8t-4-8V5H5z" fill="#e2e8f0"/><path d="M8 ${k == null ? 34 : 14}h6v14q0 6-3 6t-3-6z" fill="${k == null ? '#0000' : JUICE[k][1]}"/></svg>`;
const lab = game('The secret mixture', 'Three different colours, in the right order. Pour a try and read how close it is.', g => {
  const code = shuffle([0, 1, 2, 3, 4]).slice(0, 3); let now = [], n = 0;
  g.html(`<ol class="szg-lo"></ol><div class="szg-row szg-lb"><span></span></div><div class="szg-row">${JUICE.map(([t], i) => `<button type="button" data-i="${i}" aria-label="${t}">${tube(i)}</button>`).join('')}</div>`); const log = g.q('ol'), cur = g.q('.szg-lb span');
  const paint = () => { cur.innerHTML = [0, 1, 2].map(i => tube(now[i], 52)).join(''); g.all('[data-i]').forEach((b, i) => { b.disabled = now.includes(i) }) }; paint();
  g.on('[data-i]', (b, i) => {
    const had = b === document.activeElement; now.push(i); note(330 + now.length * 60); if (now.length < 3) { paint(); if (had) g.q('[data-i]:not(:disabled)').focus({ preventScroll: true }); return g.say(`${now.map(k => JUICE[k][0]).join(', ')}. ${3 - now.length} more.`) }
    const at = now.filter((k, p) => code[p] === k).length, in_ = now.filter(k => code.includes(k)).length - at; n++; const li = document.createElement('li'); li.dataset.r = `${now.join('')}:${at}${in_}`; li.innerHTML = now.map(k => tube(k, 26)).join('') + `<b>${at} in place, ${in_} elsewhere</b>`; li.setAttribute('aria-label', `${now.map(k => JUICE[k][0]).join(', ')}: ${at} in place, ${in_} elsewhere`); log.prepend(li); while (log.children.length > 5) log.lastChild.remove();
    if (at === 3) { paint(); return g.win(`It glows, after ${n} ${n === 1 ? 'try' : 'tries'}. And the ghost by the door turns out to be a robot under a sheet.`) }
    g.say(`${at} in the right place, ${in_} right but in the wrong place.`); now = []; paint(); if (had) g.q('[data-i]').focus({ preventScroll: true });
  });
});

css('szg-g6', `.szg-ha{position:relative;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;max-width:300px;padding:48px 8px 8px;border-radius:10px;background:#292524}.szg-ha>i{position:absolute;left:50%;top:5px;translate:-50% 0}.szg .szg-ha button{height:46px;padding:0;border:0;border-radius:3px;background:linear-gradient(#0000 45%,#0003 45% 50%,#0000 50%),#8b5e34;opacity:1;filter:brightness(.55)}.szg .szg-ha button:enabled{filter:none}.szg .szg-ha .on{background:#facc15;filter:none}.szg .szg-ha .mk{background:repeating-linear-gradient(45deg,#8b5e34 0 8px,#4a2f18 8px 14px)}
.szg-mk{position:relative;height:124px;border-radius:10px;background:linear-gradient(#312e81 0 84px,#92400e 84px)}.szg .szg-mk button{position:absolute;bottom:12px;width:33.333%;height:100px;padding:0;border:0;background:none;opacity:1;display:grid;place-items:end center;transition:left .28s ease-in-out}.szg-mk button>svg{transition:translate .2s}.szg-mk .up>svg{translate:0 -36px}.szg-mk button>i{position:absolute;bottom:2px;visibility:hidden}.szg-mk .up>i{visibility:visible}
.szg-cv{position:relative;display:grid;grid-template-columns:repeat(6,1fr);max-width:312px;padding:16px 14px 14px;margin-top:14px;border-radius:36px;background:#f97316}.szg-cv u{position:absolute;left:50%;top:-14px;width:22px;height:22px;translate:-50% 0;border-radius:4px;background:#166534}.szg-cv i,.szg .szg-cv button{height:46px;min-width:0;border:0;border-radius:0;background:#fb923c;box-shadow:inset 0 0 0 1px #ea580c}.szg-cv i{background:#f97316;box-shadow:none}.szg-cv i.on,.szg .szg-cv button.on{background:#431407}.szg-cv.lit i.on,.szg .szg-cv.lit button.on{background:#fde047}.szg-cv i:nth-of-type(3n){border-right:2px dashed #7c2d12}
.szg-gt{position:relative;margin-bottom:10px;border-radius:10px;background:linear-gradient(#0b1020,#1e293b)}.szg-gt svg{width:100%;height:auto}.szg-gt svg>path{fill:none;stroke:#475569;stroke-width:5}.szg-gt svg>path.on,.szg-gt svg>path:first-child{stroke:#5eead4}.en circle{fill:#334155}.en text{fill:#f8fafc;font:800 16px var(--mono)}.en.w circle{fill:#facc15}.en.w text{fill:#111}.szg .szg-gt button{position:absolute;translate:-50% -50%;width:46px;height:46px;padding:0;border-radius:50%;border:3px solid #5eead4;background:#0f172a;display:grid;place-items:center}.szg-gt button i{width:20px;height:5px;border-radius:3px;background:#facc15;rotate:-32deg;transition:rotate .15s}.szg-gt button.dn i{rotate:32deg}
.szg-lo{margin:0 0 8px;padding:0;list-style:none;display:grid;gap:4px}.szg-lo li{display:flex;align-items:center;gap:4px}.szg-lo b{margin-left:8px;font:600 12px var(--mono)}.szg-lb{margin-bottom:10px}.szg-lb span{display:flex;gap:10px;padding:8px 16px;border-radius:8px;background:#1f2937}`);
export default { 2: hall, 3: market, 4: carve, 5: rail, 6: lab };
