// Iduladha, look 2 to 5: a game for each, about the animals in the meadow and the boxes for the neighbours. Look 1 walks a cow
// home (adha.js). The worship of the day and the slaughter are never shown and never part of a game. Tools: season-games.js.
import { game, pic, rnd, shuffle, note, css } from '../season-games.js';

// ---------- 2, the meadow: the old riddle of the boat. The goat eats the leaves, and the dog chases the goat
const CREW = [['dog', 'dog'], ['goat', 'goat'], ['leaves', 'frond']];
const river = game('Across the stream', 'The boat takes you and one more. Left alone, the dog chases the goat, and the goat eats the leaves. Bring all three across.', g => {
  const side = [0, 0, 0], own = i => i === 2 ? pic('frond', 40, '#16a34a', '#92400e') : pic(CREW[i][1], 46); let me = 0, on = -1, n = 0;
  g.html(`<div class="szg-ri"><div></div><div class="w"><i>${pic('boat', 40)}</i></div><div></div></div><button type="button" class="szg-w go">Row across</button>`); const [L, , R] = g.box.firstChild.children, boat = g.q('.w');
  const paint = () => { [L, R].forEach((e, s) => { e.innerHTML = CREW.map(([name], i) => side[i] === s && on !== i ? `<button type="button" data-i="${i}" aria-label="the ${name}, on the ${s ? 'far' : 'near'} side">${own(i)}</button>` : '').join('') }); boat.classList.toggle('far', me === 1); boat.dataset.me = me; boat.dataset.on = on; boat.querySelectorAll('button').forEach(b => b.remove()); if (on >= 0) boat.insertAdjacentHTML('beforeend', `<button type="button" data-i="${on}" aria-label="the ${CREW[on][0]}, in the boat">${own(on)}</button>`) }; paint();
  g.on('[data-i]', (b, i) => {
    if (on === i) { on = -1; paint(); note(294); if (side.every(Boolean)) return g.win(`All across in ${n} trips, and still friends.`); return g.say(`The ${CREW[i][0]} steps out.`) }
    if (side[i] !== me) return g.say('The boat is on the other side.'); on = i; paint(); note(392); g.say(`The ${CREW[i][0]} is in the boat.`);
  });
  g.listen(g.q('.go'), 'click', () => {
    const left = [0, 1, 2].filter(i => i !== on && side[i] === me), bad = left.includes(1) && (left.includes(0) ? 'the dog would chase the goat' : left.includes(2) ? 'the goat would eat the leaves' : ''); if (bad) { note(165); return g.say(`Not like this: ${bad}.`) }
    me = 1 - me; n++; if (on >= 0) side[on] = me; note(330); paint(); g.say(on >= 0 ? `On the ${me ? 'far' : 'near'} side with the ${CREW[on][0]}. Tap it to let it out.` : `Back on the ${me ? 'far' : 'near'} side.`);
  });
});

// ---------- 3, the delivery truck: the same weight on both sides, or it leans in every bend. There is always a way
const truck = game('Load the truck', 'Seven piles of boxes. Tap a pile to put it on the other side, until both sides weigh the same.', g => {
  let v, best; do { v = Array.from({ length: 7 }, () => 2 + rnd(8)); const s = v.reduce((a, b) => a + b); best = s % 2 ? 0 : Array.from({ length: 128 }, (_, k) => k).filter(k => v.reduce((a, x, i) => a + (k >> i & 1 ? x : 0), 0) * 2 === s).length } while (!best);
  const right = v.map(() => false), sum = r => v.reduce((a, x, i) => a + (right[i] === r ? x : 0), 0); do right.forEach((_, i) => { right[i] = !!rnd(2) }); while (sum(true) === sum(false) || right.filter(Boolean).length < 2 || right.filter(Boolean).length > 5);
  g.html(`<div class="szg-tk"><div class="bed"><span></span><span></span></div><u></u><u></u></div><p class="szg-kg"></p>`); const bed = g.q('.bed'), [L, R] = bed.children;
  const paint = () => { [L, R].forEach((e, s) => { e.innerHTML = v.map((x, i) => right[i] === !!s ? `<button type="button" data-i="${i}" style="--h:${x}" aria-label="${x} boxes, on the ${s ? 'right' : 'left'}">${x}</button>` : '').join('') }); bed.style.transform = `rotate(${Math.max(-5, Math.min(5, (sum(true) - sum(false)) * .45))}deg)`; g.q('.szg-kg').textContent = `left ${sum(false)} · right ${sum(true)}` }; paint();
  g.on('[data-i]', (b, i) => { const had = b === document.activeElement; right[i] = !right[i]; note(262 + v[i] * 24); paint(); if (had) g.q(`[data-i="${i}"]`).focus({ preventScroll: true }); const d = sum(false) - sum(true); d ? g.say(`It leans to the ${d > 0 ? 'left' : 'right'}, by ${Math.abs(d)}.`) : g.win('Level. The truck can take the long way round, not one box moves.') });
});

// ---------- 4, food for the neighbours: hear what goes into the tiffin, then fill it from memory, from the bottom up
const DISH = [['rice', '#f8fafc'], ['greens', '#22c55e'], ['sambal', '#dc2626'], ['egg', '#facc15'], ['tempeh', '#b45309']], HOME = ['number 4', 'number 7', 'the corner house'];
const tiffin = game('Fill the tiffin', 'Read what the neighbour likes, from the bottom up. Then it is up to your memory. Three neighbours.', g => {
  let n = 0, want = [], have = [], ask = true; const row = k => `<i style="background:${DISH[k][1]}"></i><b>${DISH[k][0]}</b>`;
  g.html(`<div class="szg-ti"><div class="can" role="img"></div><div class="szg-row">${DISH.map(([t, k], i) => `<button type="button" data-i="${i}"><i style="background:${k}"></i>${t}</button>`).join('')}</div></div><button type="button" class="szg-w ok">I know it now</button>`); const can = g.q('.can'), ok = g.q('.ok');
  const paint = () => { const l = ask ? want : have; can.innerHTML = Array.from({ length: want.length }, (_, i) => `<span>${l[want.length - 1 - i] == null ? '' : row(l[want.length - 1 - i])}</span>`).join(''); can.setAttribute('aria-label', `From the bottom up: ${l.map(k => DISH[k][0]).join(', ') || 'empty'}`); ok.hidden = !ask; g.all('[data-i]').forEach(b => { b.disabled = ask }); g.box.firstChild.dataset.want = want.join('') };
  const next = () => { want = Array.from({ length: 3 + n }, () => rnd(5)); have = []; ask = true; paint(); g.say(`For ${HOME[n]}, from the bottom up: ${want.map(k => DISH[k][0]).join(', ')}.`) }; next();
  g.listen(ok, 'click', () => { ask = false; paint(); g.say(`${want.length} layers, from the bottom up. What goes in first?`); g.q('[data-i]').focus({ preventScroll: true }) });
  g.on('[data-i]', (b, i) => {
    if (want[have.length] !== i) { note(165); have = []; ask = true; paint(); return g.say(`Not ${DISH[i][0]} there. Have another look: ${want.map(k => DISH[k][0]).join(', ')}.`) }
    have.push(i); note(330 + have.length * 50); paint(); if (have.length < want.length) return g.say(`${have.length} of ${want.length} layers.`); if (++n === 3) return g.win('Three tiffins, three neighbours, and one comes back full of cake.'); next();
  });
});

// ---------- 5, the village pen: a cow in the middle of the field. After every piece of fence it takes one step to the nearest gap
const S = 7, WAYS = [[0, -1], [-1, 0], [1, 0], [0, 1]], edge = i => i % S === 0 || i % S === S - 1 || i < S || i >= S * (S - 1);
const nextTo = i => WAYS.map(([a, b]) => [i % S + a, Math.floor(i / S) + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < S && y < S).map(([x, y]) => y * S + x);
// the way out for the cow: the first step of a shortest walk to the edge, or null when it is fenced in
const wayOut = (at, wall) => { const from = { [at]: at }, q = [at]; while (q.length) { const i = q.shift(); if (edge(i)) { let k = i; while (from[k] !== at) k = from[k]; return k } for (const j of shuffle(nextTo(i))) if (!wall.has(j) && !(j in from)) { from[j] = i; q.push(j) } } return null };
const pen = game('Round the cow up', 'Tap a square to put up a piece of fence. The cow takes a step after each one. Close it in before it reaches the edge.', g => {
  let wall, at, n = 0; g.html(`<div class="szg-co">${Array.from({ length: S * S }, (_, i) => `<button type="button" data-i="${i}"></button>`).join('')}</div>`); const b = g.all('[data-i]');
  const paint = () => b.forEach((e, i) => { e.className = wall.has(i) ? 'f' : ''; e.innerHTML = i === at ? pic('cow', 30) : ''; e.setAttribute('aria-label', `row ${Math.floor(i / S) + 1}, column ${i % S + 1}, ${i === at ? 'the cow' : wall.has(i) ? 'fence' : 'grass'}`) });
  const deal = () => { at = 24; n = 0; do { wall = new Set(shuffle([...Array(S * S).keys()].filter(i => i !== at)).slice(0, 13)) } while (wayOut(at, wall) == null || nextTo(at).filter(i => wall.has(i)).length > 1); paint() }; deal();
  g.on('[data-i]', (e, i) => {
    if (i === at) return g.say('That is the cow.'); if (wall.has(i)) return g.say('There is a fence already.'); wall.add(i); n++; note(294 + n * 12); const to = wayOut(at, wall);
    if (to == null) { paint(); return g.win(`Closed in after ${n} pieces of fence. It was only after the grass.`) }
    at = to; if (edge(at)) { note(165); deal(); return g.say('Over the edge and up the hill it goes. Here is another one.') } paint(); g.say(`${n} ${n === 1 ? 'piece' : 'pieces'} of fence so far.`);
  });
});

css('szg-a', `.szg-ri{display:grid;grid-template-columns:1fr 1.300fr 1fr;height:200px;border-radius:10px;overflow:hidden;background:#84cc16}.szg-ri>div{position:relative;display:grid;align-content:center;justify-items:center;gap:4px}.szg-ri .w{background:repeating-linear-gradient(#38bdf8 0 12px,#0ea5e9 12px 24px);display:block}.szg-ri .w>i{position:absolute;left:4px;bottom:44px;transition:translate .3s}.szg-ri .w>button{position:absolute;left:2px;bottom:88px;transition:translate .3s}.szg-ri .far>i,.szg-ri .far>button{left:auto;right:4px}.szg .szg-ri button{width:62px;height:58px;padding:0;display:grid;place-items:center;border-color:#0000;background:#fff6}
.szg-tk{position:relative;height:200px;border-radius:10px;overflow:hidden;background:linear-gradient(#bae6fd 0 166px,#64748b 166px)}.szg-tk .bed{position:absolute;left:14px;right:14px;bottom:58px;height:118px;display:grid;grid-template-columns:1fr 1fr;border-bottom:10px solid #ca8a04;transform-origin:50% 100%;transition:transform .3s}.szg-tk .bed::after{content:"";position:absolute;left:50%;bottom:0;width:4px;height:70px;margin-left:-2px;background:#a16207}.szg-tk span{display:flex;flex-wrap:wrap-reverse;align-content:flex-start;align-items:flex-end;justify-content:center;gap:2px;padding:0 6px}.szg .szg-tk button{width:44px;min-height:44px;height:calc(40px + var(--h)*1.500px);padding:0;border:2px solid #92400e;border-radius:3px;background:repeating-linear-gradient(#e5c98a 0 7px,#d6b36a 7px 14px);color:#111;font-size:15px}.szg-tk u{position:absolute;bottom:10px;width:34px;height:34px;border-radius:50%;border:9px solid #1f2937;background:#cbd5e1;left:18%}.szg-tk u+u{left:auto;right:18%}.szg p.szg-kg{margin:8px 0 0;text-align:center;font-weight:700;color:var(--tx)}
.szg-ti{display:flex;gap:18px;align-items:flex-end}.szg-ti .can{flex:none;width:112px;padding:6px;border:4px solid #64748b;border-top-width:14px;border-radius:12px 12px 6px 6px;background:#e2e8f0}.szg-ti .can span{display:flex;align-items:center;gap:6px;height:30px;padding:0 6px;border-bottom:3px solid #94a3b8;color:#111;font:600 12px var(--mono)}.szg-ti i{display:inline-block;flex:none;width:16px;height:16px;border-radius:4px;border:1px solid #0004}.szg .szg-ti button{display:inline-flex;align-items:center;gap:8px}
.szg-co{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;max-width:340px;padding:4px;border-radius:10px;background:#4d7c0f}.szg .szg-co button{height:44px;padding:0;display:grid;place-items:center;border:0;border-radius:3px;background:#84cc16}.szg .szg-co button:nth-child(even){background:#7cc011}.szg .szg-co button.f.f{background:repeating-linear-gradient(90deg,#92400e 0 6px,#0000 6px 13px),linear-gradient(#0000 10px,#b45309 10px 16px,#0000 16px 28px,#b45309 28px 34px,#0000 34px),#65a30d}`);
export default { 2: river, 3: truck, 4: tiffin, 5: pen };
