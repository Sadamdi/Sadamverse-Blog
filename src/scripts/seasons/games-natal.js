// Christmas, look 2 to 6: a game for each. Look 1 has the seven ornaments (natal.js). Tools: season-games.js.
import { game, lanes, pic, rnd, shuffle, note, css } from '../season-games.js';

// ---------- 2, gingerbread house: make the sweets on the house match the recipe
const SWEET = [['cane', 'candy cane'], ['star', 'star'], ['gift', 'gumdrop box'], ['bell', 'bell']], SPOT = [[50, 20, 'top of the roof'], [29, 40, 'roof, left'], [71, 40, 'roof, right'], [17, 76, 'wall, left'], [83, 76, 'wall, right'], [50, 62, 'above the door']];
const sweet = (i, h) => i < 0 ? '' : pic(SWEET[i][0], h, i === 1 ? '#facc15' : '#dc2626', i === 1 ? '#fde68a' : '#facc15');
const ginger = game('Decorate the gingerbread house', 'Tap a place to change its sweet, until the house looks like the recipe.', g => {
  const want = SPOT.map((_, i) => i < 4 ? i : rnd(4)), have = SPOT.map(() => -1), order = shuffle(want); let was = -1;
  g.html(`<div class="szg-gh"><div class="big">${pic('ginger', 250)}${SPOT.map(([x, y, n], i) => `<button type="button" data-i="${i}" style="left:${x}%;top:${y}%" aria-label="${n}: empty"></button>`).join('')}</div><figure role="img" aria-label="The recipe. ${SPOT.map(([, , n], i) => `${n}: ${SWEET[order[i]][1]}`).join('; ')}">${pic('ginger', 116)}${SPOT.map(([x, y], i) => `<i style="left:${x}%;top:${y}%">${sweet(order[i], 20)}</i>`).join('')}<b>the recipe</b></figure></div>`);
  g.on('[data-i]', (b, i) => {
    have[i] = (have[i] + 1) % 4; b.innerHTML = sweet(have[i], 30); b.setAttribute('aria-label', `${SPOT[i][2]}: ${SWEET[have[i]][1]}`); note(330 + have[i] * 60);
    const n = have.filter((h, k) => h === order[k]).length; if (n === SPOT.length) return g.win('Just like the recipe. Now nobody dares to eat it.'); if (n !== was) g.say(`${n} of ${SPOT.length} like the recipe.`); was = n;
  });
});

// ---------- 3, gift workshop: every present on the belt has a mark, and a chute with the same mark
const MARK = [['star', '#facc15', '#fde68a', 'star'], ['bell', '', '', 'bell'], ['cane', '', '', 'candy cane']], PAPER = ['#dc2626', '#16a34a', '#3b82f6', '#7c3aed'];
const shop = game('The gift workshop', 'Send every present down the chute with the same mark. Eight of them, before the sleigh leaves.', g => {
  g.html(`<div class="szg-bt"><span class="gf"></span><u></u></div><div class="szg-row szg-ch">${MARK.map(([n, a, b, t], i) => `<button type="button" data-i="${i}" aria-label="the ${t} chute">${pic(n, 28, a, b)}</button>`).join('')}</div>`);
  const e = g.q('.gf'); let k = 0, x = 0, n = 0;
  const put = () => { e.style.left = `calc((100% - 56px)*${Math.max(0, Math.min(1, x))})` };
  const next = () => { k = rnd(3); x = g.quiet ? .45 : 0; const [m, a, b] = MARK[k]; e.style.background = PAPER[rnd(4)]; e.dataset.k = k; e.innerHTML = pic(m, 26, a, b); put() }; next();
  g.on('.szg-ch button', (b, i) => {
    if (i !== k) { note(165); return g.say(`Wrong chute, that one has a ${MARK[k][3]} on it.`) }
    note(392 + n * 30); if (++n === 8) { e.hidden = true; return g.win('Eight presents, all in the right sack.') } g.say(`${n} of 8 are on their way.`); next();
  });
  if (!g.quiet) g.loop(dt => { x += dt / Math.max(2.6, 5 - n * .3); if (x >= 1) { x = 0; g.say(`That one goes round again. ${n} of 8.`) } put() });
});

// ---------- 4, snow train: turn the tracks until they make one loop round the tree. Ten tiles round a tree of two
const LOOP = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 1], [3, 1, 1], [3, 2, 2], [2, 2, 0], [1, 2, 0], [0, 2, 3], [0, 1, 1]], corner = i => i % 5 === 0 || i === 3 || i === 8;
const RAIL = c => `<svg viewBox="0 0 56 56" width="56" height="56" aria-hidden="true"><path d="${c ? 'M28 56V28H56' : 'M0 28H56'}" stroke="#92400e" stroke-width="24" stroke-dasharray="5 6" fill="none"/><path d="${c ? 'M20 56V20H56M36 56V36H56' : 'M0 20H56M0 36H56'}" stroke="#94a3b8" stroke-width="4" fill="none"/></svg>`;
const train = game('Lay the track for the snow train', 'Tap a piece of track to turn it. The train wants one loop round the tree.', g => {
  const turn = LOOP.map(([, , r], i) => corner(i) ? (r + 1 + rnd(3)) % 4 : (r + (i % 3 ? 1 : 0)) % 2), fits = i => corner(i) ? turn[i] % 4 === LOOP[i][2] : turn[i] % 2 === LOOP[i][2];
  g.html(`<div class="szg-tr">${LOOP.map(([x, y], i) => `<button type="button" data-i="${i}" style="grid-area:${y + 1}/${x + 1}">${RAIL(corner(i))}</button>`).join('')}<i class="tree">${pic('tree', 58)}</i><i class="go" hidden>${pic('loco', 34)}</i></div>`);
  const paint = i => { const b = g.all('button')[i]; b.firstChild.style.transform = `rotate(${turn[i] * 90}deg)`; b.setAttribute('aria-label', `track ${i + 1} of 10, ${fits(i) ? 'fits' : 'does not fit yet'}`) }; LOOP.forEach((_, i) => paint(i));
  g.on('[data-i]', (b, i) => {
    turn[i]++; paint(i); note(294 + turn[i] % 4 * 40); const n = LOOP.filter((_, k) => fits(k)).length; if (n < 10) return g.say(`${n} of 10 pieces fit.`);
    const end = 'All aboard. The snow train goes round the tree.', e = g.q('.go'); e.hidden = false; const at = t => { const a = Math.floor(t) % 10, b = (a + 1) % 10, f = t % 1, [x, y] = [0, 1].map(k => LOOP[a][k] + (LOOP[b][k] - LOOP[a][k]) * f); e.style.left = (x + .5) * 25 + '%'; e.style.top = (y + .5) / 3 * 100 + '%'; e.style.scale = LOOP[b][0] > LOOP[a][0] ? '-1 1' : '1 1' };
    g.lock(); at(0); if (g.quiet) return g.win(end); g.say('It fits. Here it comes.'); let t = 0; const stop = g.loop(dt => { t += dt * 3; at(Math.min(20, t)); if (t >= 20) { stop(); g.win(end) } });
  });
});

// ---------- 5, tropical christmas: it rains in Malang in December. Hold the umbrella over the present that gets wet
const BROLLY = '<svg viewBox="0 0 84 46" width="84" height="46" aria-hidden="true"><path d="M4 26q6-22 38-22t38 22z" fill="#dc2626"/><path d="M22 26q4-20 20-22 16 2 20 22z" fill="#f8fafc"/><path d="M36 26q2-18 6-22 4 4 6 22z" fill="#dc2626"/><path d="M41 26h3v14q0 5-6 5" stroke="#5b3413" stroke-width="3" fill="none"/></svg>';
const rain = game('Keep the presents dry', 'December in Malang means rain. Tap a present to hold the umbrella over it, before the drop lands.', lanes({
  need: 8, names: ['left present', 'middle present', 'right present'], me: BROLLY, item: i => pic('gift', 40, PAPER[i], '#facc15'), drop: pic('drop', 24, '#38bdf8', '#e0f2fe'), at: .44, where: n => `The next drop falls on the ${n}.`, hit: 'Dry.', miss: 'That one got wet, but it was only socks.', end: 'Eight drops, and every present is dry enough.',
}));

// ---------- 6, candle night: a candle takes its neighbours along. Six in a row always have an answer; after a while one gives a hint
const candles = game('Light the window', 'Six candles in the window. Each one you touch also changes its neighbours. Get all of them lit.', g => {
  const on = Array(6).fill(true), todo = new Set(), flip = i => { [i - 1, i, i + 1].forEach(k => { if (k in on) on[k] = !on[k] }); todo.has(i) ? todo.delete(i) : todo.add(i) }; shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3).forEach(flip); let n = 0;
  g.html(`<div class="szg-cd">${on.map((_, i) => `<button type="button" data-i="${i}">${pic('candle', 72)}</button>`).join('')}</div>`);
  const paint = () => g.all('button').forEach((b, i) => { b.classList.toggle('on', on[i]); b.setAttribute('aria-label', `candle ${i + 1}, ${on[i] ? 'lit' : 'out'}`); b.classList.remove('pick') }); paint();
  g.on('[data-i]', (b, i) => {
    flip(i); n++; paint(); note(on[i] ? 523 : 262); const l = on.filter(Boolean).length; if (l === 6) return g.win('All six are lit, and the whole street can see them.');
    if (n >= 8 && n % 4 === 0) { const h = [...todo][0]; g.all('button')[h].classList.add('pick'); return g.say(`${l} of 6 lit. Try candle ${h + 1}.`) } g.say(`${l} of 6 lit.`);
  });
});

css('szg-n', `.szg-gh{display:flex;gap:20px;align-items:flex-end}.szg-gh .big{width:250px}.szg-gh .big>svg{width:100%;height:auto}@media (max-width:860px){.szg-gh{gap:8px}.szg-gh .big{width:min(250px,calc(100% - 124px))}}.szg-gh>*{position:relative;margin:0}.szg-gh .big button{position:absolute;translate:-50% -50%;width:44px;height:44px;padding:0;display:grid;place-items:center;border-style:dashed;background:color-mix(in srgb,var(--panel) 70%,transparent)}.szg-gh .big button svg,.szg-gh i svg{filter:drop-shadow(0 1px 1px #0009)}.szg-gh i{position:absolute;translate:-50% -50%}.szg-gh b{display:block;text-align:center;font-weight:600;color:var(--mu)}
.szg-bt{position:relative;height:92px;margin-bottom:10px;border-radius:10px;overflow:hidden;background:linear-gradient(#0000 0 66px,#475569 66px 72px,#1f2937 72px)}.szg-bt u{position:absolute;left:0;right:0;bottom:4px;height:12px;background:radial-gradient(circle,#94a3b8 5px,#0000 5.5px) 0 0/22px 12px}.szg-bt .gf{position:absolute;bottom:26px;width:56px;height:52px;display:grid;place-items:center;border-radius:4px;box-shadow:inset 0 9px 0 #ffffff40}.szg-bt .gf svg{filter:drop-shadow(0 0 2px #000a)}.szg-ch svg{filter:drop-shadow(0 0 1px #000c)}.szg-ch button{flex:1;height:64px;display:grid;place-items:center;border-bottom-width:6px}
.szg-tr{position:relative;display:grid;grid-template:repeat(3,1fr)/repeat(4,1fr);gap:0;width:min(100%,260px);aspect-ratio:4/3;background:#e2e8f0;border-radius:10px;overflow:hidden}.szg .szg-tr button{min-width:0;min-height:0;width:100%;height:100%;padding:0;border:0;border-radius:0;background:none}.szg .szg-tr button:hover{background:#cbd5e1}.szg-tr button svg{width:100%;height:100%;transition:transform .16s}.szg-tr .tree{grid-area:2/2/3/4;place-self:center;pointer-events:none}.szg-tr .go{position:absolute;translate:-50% -50%;pointer-events:none;z-index:2}
.szg-cd{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;max-width:380px;padding:10px;border-radius:10px;background:linear-gradient(#0f1d3a,#1e2f57);border:4px solid #5b3413}.szg .szg-cd button{padding:4px 0;border:0;background:none;display:grid;place-items:center;min-width:0}.szg-cd button{filter:brightness(.42) saturate(.4)}.szg-cd button.on{filter:drop-shadow(0 0 9px #fbbf24)}.szg-cd svg{max-width:100%}`);
export default { 2: ginger, 3: shop, 4: train, 5: rain, 6: candles };
