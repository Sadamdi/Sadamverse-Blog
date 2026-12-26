// The summer break, look 2 to 6: a game for each. Look 1 flies a kite (liburan.js). Tools: season-games.js.
import { game, pic, rnd, shuffle, note, css, PAD } from '../season-games.js';

// ---------- 2, mountain camp: draw a picture between the stars in one line. Every line once; some pictures only work from the right star
const FIGURE = [
  ['the tent', [[50, 12], [10, 86], [50, 86], [90, 86]], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]]],
  ['the cabin', [[20, 90], [80, 90], [80, 46], [20, 46], [50, 10]], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 2]]],
  ['the big star', [[50, 8], [92, 40], [76, 90], [24, 90], [8, 40]], [[0, 2], [2, 4], [4, 1], [1, 3], [3, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 0]]],
];
const camp = game('Draw between the stars', 'Three pictures in the night sky, each in one line without lifting. Tap a star to start, then the next one.', g => {
  let n = 0, way = []; g.html('<div class="szg-sk"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg></div><button type="button" class="szg-w new">Start this one again</button>'); const box = g.q('.szg-sk');
  const lines = () => way.slice(1).map((b, k) => [way[k], b]), is = (l, a, b) => l.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const paint = () => {
    const [, P, E] = FIGURE[n], done = lines(), last = way[way.length - 1]; box.firstChild.innerHTML = E.map(([a, b]) => `<path d="M${P[a]}L${P[b]}" vector-effect="non-scaling-stroke" class="${is(done, a, b) ? 'on' : ''}"/>`).join(''); box.dataset.n = n; box.dataset.way = way.join('');
    box.querySelectorAll('button').forEach((b, i) => { b.classList.toggle('pick', i === last); b.setAttribute('aria-label', `star ${i + 1}, lines to ${E.filter(e => e.includes(i)).map(e => (e[0] === i ? e[1] : e[0]) + 1).sort().join(', ')}${i === last ? ', you are here' : ''}`) });
  };
  const open = () => { way = []; box.querySelectorAll('button').forEach(b => b.remove()); box.insertAdjacentHTML('beforeend', FIGURE[n][1].map(([x, y], i) => `<button type="button" data-i="${i}" style="left:${x}%;top:${y}%"><b>${i + 1}</b></button>`).join('')); paint() }; open();
  g.listen(g.q('.new'), 'click', () => { way = []; paint(); g.say(`${FIGURE[n][0][0].toUpperCase() + FIGURE[n][0].slice(1)}, from the start. Try another star.`) });
  g.on('[data-i]', (b, i) => {
    const E = FIGURE[n][2], last = way[way.length - 1], done = lines(); if (!way.length) { way = [i]; paint(); note(330); return g.say(`From star ${i + 1}. ${E.length} lines to draw.`) }
    if (i === last) { way.pop(); paint(); note(262); return g.say('One step back.') } if (!is(E, last, i)) { note(165); return g.say('There is no line between those two.') } if (is(done, last, i)) { note(165); return g.say('That line is there already.') }
    way.push(i); paint(); note(330 + way.length * 30); if (way.length <= E.length) return g.say(E.some(e => e.includes(i) && !is(lines(), ...e)) ? `${way.length - 1} of ${E.length} lines.` : `Stuck after ${way.length - 1} of ${E.length} lines. Step back, or start again.`);
    const name = FIGURE[n][0]; if (++n === 3) return g.win('Three pictures in one line each, and the fire is still going.'); g.say(`${name[0].toUpperCase() + name.slice(1)} is up there. Next: ${FIGURE[n][0]}.`); open();
  });
});

// ---------- 3, the swimming pool: the duck glides until it bumps into something. Only pools where no move can spoil it are used
const PW = 6, PH = 5, DIR = [[0, -1], [-1, 0], [0, 1], [1, 0]];
const glide = (at, d, wall) => { let x = at % PW, y = Math.floor(at / PW); for (;;) { const a = x + DIR[d][0], b = y + DIR[d][1]; if (a < 0 || b < 0 || a >= PW || b >= PH || wall.has(b * PW + a)) return y * PW + x; x = a; y = b } };
const reach = (from, wall) => { const far = new Map([[from, 0]]), q = [from]; while (q.length) { const i = q.shift(); for (let d = 0; d < 4; d++) { const j = glide(i, d, wall); if (!far.has(j)) { far.set(j, far.get(i) + 1); q.push(j) } } } return far };
const makePool = min => { for (;;) { const s = shuffle([...Array(PW * PH).keys()]), wall = new Set(s.slice(0, 6)), at = s[6], far = reach(at, wall), l = [...far].filter(([, n]) => n >= min); if (!l.length) continue; const to = l[rnd(l.length)][0]; if ([...far.keys()].every(i => reach(i, wall).has(to))) return { wall, at, to } } };
const pool = game('The duck in the pool', 'One push and the duck glides until it bumps into something. Let it stop in the swim ring. Three pools.', g => {
  let p, n = 0, k = 0; g.html(`<div class="szg-pl"></div>${PAD}`); const box = g.q('.szg-pl');
  const put = () => { const e = g.q('.dk'); e.style.left = (p.at % PW) / PW * 100 + '%'; e.style.top = Math.floor(p.at / PW) / PH * 100 + '%'; box.dataset.at = p.at; box.setAttribute('aria-label', `The duck is in row ${Math.floor(p.at / PW) + 1}, column ${p.at % PW + 1}. The ring is in row ${Math.floor(p.to / PW) + 1}, column ${p.to % PW + 1}.`) };
  const open = () => { p = makePool(3 + n); k = 0; box.setAttribute('role', 'img'); box.dataset.to = p.to; box.dataset.wall = [...p.wall].join(); box.innerHTML = Array.from({ length: PW * PH }, (_, i) => `<i class="${p.wall.has(i) ? 'm' : i === p.to ? 'r' : ''}"></i>`).join('') + `<b class="dk">${pic('duck', 30)}</b>`; put() }; open();
  const push = d => { const to = glide(p.at, d, p.wall); if (to === p.at) { note(165); return g.say('It can’t go that way.') } p.at = to; k++; put(); note(330 + d * 40); if (to !== p.to) return g.say(`${k} ${k === 1 ? 'push' : 'pushes'}.`); if (++n === 3) return g.win('Three pools, three rings, one very proud duck.'); g.say(`In the ring after ${k} pushes. Pool ${n + 1} of 3.`); open() };
  g.on('.szg-k button', (b, i) => push(i)); g.keys({ ArrowUp: () => push(0), ArrowLeft: () => push(1), ArrowDown: () => push(2), ArrowRight: () => push(3) });
});

// ---------- 4, the holiday train: a train needs room to stop. The dotted outline shows where it would come to a halt
const STOP = ['the lake', 'the tea hills', 'the coast'], ENGINE = '<svg viewBox="0 0 72 34" width="72" height="34" aria-hidden="true"><path d="M0 4h54q14 2 18 22H0z" fill="#ea580c"/><path d="M6 9h10v9H6zM20 9h10v9H20zM34 9h10v9H34zM50 9h6q6 2 8 9H50z" fill="#e0f2fe"/><path d="M0 22h71v4H0z" fill="#fde68a"/><circle cx="14" cy="29" r="5" fill="#1f2937"/><circle cx="54" cy="29" r="5" fill="#1f2937"/></svg>';
const train = game('Stop at the platform', 'A train needs room to stop. The dotted outline shows where it would halt. Brake when that is at the platform.', g => {
  g.html(`<div class="szg-rl"><s></s><u></u><em></em><i>${ENGINE}</i></div><div class="szg-row"><button type="button" class="br">Brake</button>${g.quiet ? '<button type="button" class="on">Roll on a little</button>' : ''}</div>`);
  const e = g.q('i'), out = g.q('em'), plat = g.q('s'), box = g.q('.szg-rl'); let n = 0, x = 0, goal = .7, to = null, wait = 0; const need = () => .16 + n * .05, at = v => `calc((100% - 72px)*${v})`;
  const put = () => { e.style.left = at(x); out.style.left = at(Math.min(1, to == null ? x + need() : to)); out.hidden = to != null; box.dataset.gap = to == null ? (x + need() - goal).toFixed(3) : '' };
  const next = () => { x = 0; to = null; goal = .52 + rnd(40) / 100; plat.style.left = at(goal); put() }; next();
  const halt = () => { const d = x - goal; if (Math.abs(d) > .055) { note(165); g.say(`${d < 0 ? 'Too early' : 'Too late'}, nobody can get off. Back for another try at ${STOP[n]}.`); return next() } note(440 + n * 80); const s = STOP[n]; if (++n === 3) return g.win('Three stops, right at the platform. Mind the step, and enjoy the coast.'); g.say(`Doors open at ${s}. Next: ${STOP[n]}, a little faster.`); next() };
  g.listen(g.q('.br'), 'click', () => { if (to != null) return; to = Math.min(1.02, x + need()); if (g.quiet) { x = to; put(); halt() } else put() });
  if (g.quiet) g.listen(g.q('.on'), 'click', () => { x += .05; if (x + need() > 1) { x = 0; g.say('Past the station, and round again.') } put(); const d = goal - x - need(); g.say(Math.abs(d) < .05 ? 'It would stop right at the platform now.' : d > 0 ? 'It would stop before the platform.' : 'It would stop past the platform.') });
  else g.loop(dt => {
    if (wait > 0) { wait -= dt; return } const v = .2 + n * .05; if (to == null) { x += v * dt; if (x >= 1) { g.say(`Past ${STOP[n]}, and round again.`); return next() } put() }
    else { x += Math.max(.015, Math.min(v, (to - x) * 2.4)) * dt; if (x >= to - .004) { x = to; put(); wait = .5; halt() } else put() }
  });
});

// ---------- 5, the night fair: everybody has a ticket for one cabin of the big wheel. Open the gate when it is at the bottom
const CAB = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#a78bfa', '#f472b6'];
const wheel = game('Let them on the big wheel', 'Everybody has a ticket for one cabin. Open the gate when that number is at the bottom. Five guests.', g => {
  g.html(`<div class="szg-fw"><svg viewBox="0 0 220 220" aria-hidden="true"><path d="M110 104L70 214M110 104l40 110" stroke="#64748b" stroke-width="7"/><g class="sp"><circle cx="110" cy="104" r="78" fill="none" stroke="#e2e8f0" stroke-width="4"/>${CAB.map((_, i) => `<path d="M110 104L${110 + 78 * Math.sin(i * Math.PI / 3)} ${104 + 78 * Math.cos(i * Math.PI / 3)}" stroke="#cbd5e1" stroke-width="3"/>`).join('')}</g>${CAB.map((k, i) => `<g class="cb"><path d="M-15-8h30v22h-30z" fill="${k}"/><path d="M-19-13h38v6h-38z" fill="#f8fafc"/><text y="9" text-anchor="middle" font-size="15" font-weight="800" fill="#111">${i + 1}</text></g>`).join('')}<path d="M80 212h60v8H80z" fill="#92400e"/></svg><div><b></b><button type="button" class="op">Open the gate</button>${g.quiet ? '<button type="button" class="tn">Turn the wheel</button>' : ''}</div></div>`);
  const cab = g.all('.cb'), sp = g.q('.sp'), tag = g.q('b'), box = g.q('.szg-fw'); let a = rnd(6) * 60 + 30, want = 0, n = 0, hold = 0; if (g.quiet) a -= 30;
  const low = () => { const i = Math.round(a / 60), off = Math.abs(a - i * 60); return off <= 19 ? ((-i % 6) + 6) % 6 : -1 }; // cabin i is at the bottom when the wheel has turned -60 i
  const put = () => { sp.setAttribute('transform', `rotate(${-a} 110 104)`); cab.forEach((e, i) => { const r = (i * 60 + a) * Math.PI / 180; e.setAttribute('transform', `translate(${(110 + 78 * Math.sin(r)).toFixed(1)} ${(104 + 78 * Math.cos(r)).toFixed(1)})`) }); box.dataset.low = low() };
  const next = () => { let k; do k = rnd(6); while (k === want); want = k; tag.textContent = `ticket for cabin ${k + 1}`; tag.style.background = CAB[k]; box.dataset.want = k }; next(); put();
  g.listen(g.q('.op'), 'click', () => { const l = low(); if (l !== want) { note(165); return g.say(l < 0 ? 'Wait until a cabin is at the bottom.' : `That is cabin ${l + 1}, the ticket is for ${want + 1}.`) } note(392 + n * 60); hold = .5; if (++n === 5) return g.win('Five guests up in the air, and the whole fair below them.'); g.say(`Cabin ${want + 1}, please hold on. ${n} of 5.`); next() });
  if (g.quiet) g.listen(g.q('.tn'), 'click', () => { a = (a + 60) % 360; put(); g.say(`Cabin ${low() + 1} is at the bottom.`) }); else g.loop(dt => { if (hold > 0) { hold -= dt; return } a = (a + dt * (30 + n * 5)) % 360; put() });
});

// ---------- 6, the small island: three shells under the sand. A hole tells how many steps away the nearest one is
const IW = 6, IH = 5;
const island = game('Three shells on the beach', 'Dig anywhere. An empty hole tells how many steps it is to the nearest shell, never diagonal.', g => {
  const hid = new Set(shuffle([...Array(IW * IH).keys()]).slice(0, 3)), far = (a, b) => Math.abs(a % IW - b % IW) + Math.abs(Math.floor(a / IW) - Math.floor(b / IW)); let n = 0, k = 0; const dug = new Map();
  g.html(`<div class="szg-is">${Array.from({ length: IW * IH }, (_, i) => `<button type="button" data-i="${i}" aria-label="row ${Math.floor(i / IW) + 1}, column ${i % IW + 1}, sand"></button>`).join('')}</div>`); const b = g.all('[data-i]'), name = i => `row ${Math.floor(i / IW) + 1}, column ${i % IW + 1}`;
  // once a shell is out, the older holes point to the ones that are left
  const paint = () => dug.forEach((shell, i) => { const d = shell || !hid.size ? 0 : Math.min(...[...hid].map(h => far(h, i))); b[i].className = shell ? 'sh' : 'dg'; b[i].innerHTML = shell ? pic('shell', 26) : d || ''; b[i].setAttribute('aria-label', `${name(i)}, ${shell ? 'a shell' : `${d} ${d === 1 ? 'step' : 'steps'} away`}`) });
  g.on('[data-i]', (e, i) => {
    if (dug.has(i)) return g.say('There is a hole already.'); k++; const hit = hid.delete(i); dug.set(i, hit); paint(); if (!hit) { const d = Math.min(...[...hid].map(h => far(h, i))); note(196 + Math.max(0, 6 - d) * 30); return g.say(`${d} ${d === 1 ? 'step' : 'steps'} to the nearest shell.`) }
    note(523 + n * 80); if (++n === 3) return g.win(`Three shells with ${k} holes. The tide will fill them again.`); g.say(`A shell. ${n} of 3, and the numbers now point to the ${n === 2 ? 'last one' : 'other two'}.`);
  });
});

css('szg-h', `.szg-sk{position:relative;height:270px;max-width:360px;border-radius:10px;background:linear-gradient(#0b1230,#1e2f57 74%,#14532d 74%)}.szg-sk svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.szg-sk path{stroke:#94a3b8;stroke-width:2;stroke-dasharray:3 6;fill:none}.szg-sk path.on{stroke:#fde047;stroke-width:4;stroke-dasharray:none}.szg .szg-sk button{position:absolute;translate:-50% -50%;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:radial-gradient(circle,#fef3c7 0 12px,#fef3c733 13px 18px,#0000 19px);color:#1f2937}
.szg-pl{position:relative;display:grid;grid-template-columns:repeat(6,1fr);max-width:330px;border:8px solid #e2e8f0;border-radius:10px;overflow:hidden;background:#38bdf8}.szg-pl i{aspect-ratio:1;box-shadow:inset 0 0 0 1px #0ea5e9}.szg-pl .m{background:repeating-linear-gradient(0deg,#f43f5e 0 8px,#fda4af 8px 16px);border-radius:8px;box-shadow:inset 0 0 0 3px #38bdf8}.szg-pl .r{background:radial-gradient(circle,#38bdf8 28%,#f8fafc 30% 44%,#ef4444 46% 60%,#38bdf8 62%)}.szg-pl .dk{position:absolute;width:calc(100%/6);height:20%;display:grid;place-items:center;transition:left .26s ease-out,top .26s ease-out}
.szg-rl{position:relative;height:128px;margin-bottom:10px;border-radius:10px;overflow:hidden;background:linear-gradient(#bae6fd 0 60px,#65a30d 60px 98px,#475569 98px)}.szg-rl u{position:absolute;left:0;right:0;bottom:16px;height:12px;border-top:3px solid #e2e8f0;background:repeating-linear-gradient(90deg,#92400e 0 8px,#0000 8px 20px)}.szg-rl i{position:absolute;bottom:28px}.szg-rl em{position:absolute;bottom:28px;width:72px;height:34px;border:2px dashed #111827;border-radius:4px 20px 4px 4px}.szg-rl s{position:absolute;bottom:28px;width:72px;height:48px;border-bottom:6px solid #facc15;background:linear-gradient(#b91c1c 0 8px,#fef3c780 8px)}
.szg-fw{display:flex;gap:16px;align-items:center}.szg-fw>svg{flex:none;width:220px;height:220px;border-radius:10px;background:linear-gradient(#1e1b4b,#4c1d95)}.szg-fw div{display:grid;gap:10px;min-width:0}.szg-fw b{padding:8px 10px;border-radius:6px;color:#111;font-size:13px;line-height:1.35}@media (max-width:860px){.szg-fw{gap:10px}.szg-fw>svg{width:58%;height:auto}}
.szg-is{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;max-width:330px;padding:8px;border-radius:14px;background:#38bdf8}.szg .szg-is button{height:48px;padding:0;display:grid;place-items:center;border:0;border-radius:4px;background:#fde68a;color:#111;font-size:16px}.szg .szg-is button:nth-child(even){background:#fce08a}.szg .szg-is button.dg.dg{background:#c79a4b}.szg .szg-is button.sh.sh{background:#fef9c3}`);
export default { 2: camp, 3: pool, 4: train, 5: wheel, 6: island };
