// Lunar New Year, look 2 to 6: a game for each. Look 1 has the red envelopes (imlek.js). Tools: season-games.js.
import { game, pic, rnd, shuffle, note, css, PAD } from '../season-games.js';

// ---------- 2, liong dragon: steer it to the pearl; with every pearl it grows. It may cross itself and leaves on one side to
// come back on the other. Without motion it takes one step for each press
const W = 12, H = 7, WAYS = [[0, -1], [-1, 0], [0, 1], [1, 0]];
const liong = game('The dragon and the pearl', 'Steer the dragon to the pearl. Six pearls, and it grows with each one. The arrow keys work too.', g => {
  let body = [[4, 3], [3, 3], [2, 3], [1, 3]], way = 3, pearl = [8, 3], n = 0, on = false;
  g.html(`<svg class="szg-dr" viewBox="0 0 ${W * 20} ${H * 20}" role="img" aria-label="the dragon and its pearl"></svg>${PAD}`); const s = g.q('.szg-dr');
  const paint = () => {
    const [x, y] = body[0], [dx, dy] = WAYS[way]; s.dataset.at = [x, y, ...pearl].join();
    s.innerHTML = `<circle cx="${pearl[0] * 20 + 10}" cy="${pearl[1] * 20 + 10}" r="8" fill="#fef9c3" stroke="#facc15" stroke-width="3"/>` + body.slice(1).reverse().map(([a, b], i) => `<rect x="${a * 20 + 2}" y="${b * 20 + 2}" width="16" height="16" rx="5" fill="${i % 2 ? '#dc2626' : '#ef4444'}"/><path d="M${a * 20 + 7} ${b * 20 + 7}h6v6h-6z" fill="#facc15"/>`).join('')
      + `<g transform="translate(${x * 20 + 10} ${y * 20 + 10}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})"><path d="M-10-9h13l7 5v8l-7 5h-13z" fill="#b91c1c"/><path d="M-10-9l-5-5 9 2zM-10 9l-5 5 9-2z" fill="#facc15"/><path d="M4 3h6v2H4z" fill="#fde68a"/><circle cx="1" cy="-4" r="2.6" fill="#fff"/><circle cx="1" cy="4" r="2.6" fill="#fff"/><circle cx="2" cy="-4" r="1.200" fill="#111"/><circle cx="2" cy="4" r="1.200" fill="#111"/></g>`;
  };
  const step = () => {
    const [x, y] = body[0], [dx, dy] = WAYS[way]; body = [[(x + dx + W) % W, (y + dy + H) % H], ...body]; const got = body[0].join() === pearl.join();
    if (!got) body.pop(); else { note(392 + ++n * 44); if (n < 6) { const free = []; for (let a = 0; a < W; a++) for (let b = 1; b < H - 1; b++) if (!body.some(q => q[0] === a && q[1] === b)) free.push([a, b]); pearl = free[rnd(free.length)]; g.say(`${n} of 6 pearls.`) } }
    paint(); if (n === 6) g.win('Six pearls. The dragon is as long as the street.');
  };
  const steer = i => { if (!g.quiet && WAYS[i][0] === -WAYS[way][0] && WAYS[i][1] === -WAYS[way][1] && on) return; if (!on && i === 1) body.reverse(); way = i; if (g.quiet) { on = true; return step() } if (!on) { on = true; g.every(step, 240) } paint() };
  g.on('.szg-k button', (b, i) => steer(i)); g.keys({ ArrowUp: () => steer(0), ArrowLeft: () => steer(1), ArrowDown: () => steer(2), ArrowRight: () => steer(3) }); paint();
});

// ---------- 3, lantern market: riddles on lanterns, an old custom of the lantern festival
const RIDDLES = [
  ['I have many keys and open no door.', 'a piano', 'a lock', 'a letter'], ['The more of them you take, the more you leave behind.', 'footsteps', 'photos', 'coins'],
  ['I have rivers without water and cities without houses.', 'a map', 'a dream', 'a desert'], ['I get wetter the more I dry.', 'a towel', 'the sun', 'a sponge cake'],
  ['I go up when the rain comes down.', 'an umbrella', 'a kite', 'a river'], ['I have hands but cannot clap.', 'a clock', 'a glove', 'a statue'],
  ['I follow you all day and am gone in the dark.', 'your shadow', 'your phone', 'the moon'],
];
const riddles = game('Lantern riddles', 'Every lantern carries a riddle. Answer five and the market is bright.', g => {
  const l = shuffle(RIDDLES).slice(0, 5); let n = 0;
  g.html(`<div class="szg-row szg-lm" aria-hidden="true">${l.map(() => `<i>${pic('lamp', 44, '#dc2626', '#facc15')}</i>`).join('')}</div><b class="szg-q"></b><div class="szg-row"></div>`);
  const ask = () => { const [q, ok, ...no] = l[n]; g.q('.szg-q').textContent = q; g.all('.szg-row')[1].innerHTML = shuffle([ok, ...no]).map(t => `<button type="button" data-a="${t}">${t}</button>`).join('') }; ask();
  g.on('[data-a]', b => {
    if (b.dataset.a !== l[n][1]) { b.disabled = true; note(165); return g.say('The lantern stays dark. One of the others.') }
    g.all('.szg-lm i')[n].classList.add('on'); note(392 + n * 60); const a = l[n][1]; if (++n === 5) return g.win('Five riddles, five lanterns. The market is bright.'); g.say(`Yes, ${a}. ${n} of 5 lit.`); const had = b === document.activeElement; ask(); if (had) g.q('[data-a]').focus({ preventScroll: true });
  });
});

// ---------- 4, the year's animal: the twelve in the order they reached the river bank, the rat first
const ANIMAL = [['🐀', 'rat'], ['🐂', 'ox'], ['🐅', 'tiger'], ['🐇', 'rabbit'], ['🐉', 'dragon'], ['🐍', 'snake'], ['🐎', 'horse'], ['🐐', 'goat'], ['🐒', 'monkey'], ['🐓', 'rooster'], ['🐕', 'dog'], ['🐖', 'pig']];
const zodiac = game('The great race', 'Twelve animals raced across the river, and the years are named after them in that order. The rat came first. Who came next?', g => {
  const year = +g.c.season.date.slice(0, 4), own = ((year - 2020) % 12 + 12) % 12; let n = 0, miss = 0; // 2020 was a year of the rat
  g.html(`<div class="szg-zo">${shuffle(ANIMAL.map((_, i) => i)).map(i => `<button type="button" data-i="${i}" aria-label="${ANIMAL[i][1]}"><span>${ANIMAL[i][0]}</span><small></small></button>`).join('')}</div>`);
  g.on('[data-i]', (b, i) => {
    if (b.classList.contains('on')) return; if (i !== n) { note(165); if (++miss % 2) return g.say(`Not the ${ANIMAL[i][1]} yet.`); return g.say(`Not yet. Look for the ${ANIMAL[n][1]}.`) }
    b.classList.add('on'); b.querySelector('small').textContent = n + 1; b.setAttribute('aria-label', `${ANIMAL[i][1]}, number ${n + 1}`); note(294 + n * 26); miss = 0;
    if (++n === 12) return g.win(`All twelve are across. ${year} is the year of the ${ANIMAL[own][1]}.`); g.say(`The ${ANIMAL[i][1]} is number ${n}.`);
  });
});

// ---------- 5, plum blossom garden: two buds of a kind bloom together
const BUD = [['blossom', '#f472b6', '#fbcfe8', 'pink blossom'], ['blossom', '#f8fafc', '#fecdd3', 'white blossom'], ['lamp', '#dc2626', '#facc15', 'lantern'], ['coin', '', '', 'coin'], ['letter', '', '', 'red envelope'], ['leaf', '#a3e635', '#16a34a', 'leaf']];
const garden = game('The plum garden', 'Open two buds at a time. When they are the same, they bloom. Six pairs.', g => {
  const l = shuffle([...BUD.keys(), ...BUD.keys()]), show = (b, i) => { b.innerHTML = pic(BUD[l[i]][0], 34, BUD[l[i]][1], BUD[l[i]][2]); b.setAttribute('aria-label', BUD[l[i]][3]) }, hide = b => { b.innerHTML = '<i></i>'; b.setAttribute('aria-label', 'a closed bud') }; let open = [], n = 0, t = 0;
  g.html(`<div class="szg-me">${l.map((_, i) => `<button type="button" data-i="${i}" aria-label="a closed bud"><i></i></button>`).join('')}</div>`); const close = () => { g.stop(t); open.forEach(hide); open = [] };
  g.on('[data-i]', (b, i) => {
    if (b.classList.contains('on') || open.includes(b)) return; if (open.length === 2) close(); show(b, i); note(330 + l[i] * 40); open.push(b); if (open.length < 2) return;
    if (l[+open[0].dataset.i] === l[i]) { open.forEach(x => x.classList.add('on')); open = []; if (++n === 6) return g.win('The whole garden is in bloom.'); return g.say(`${n} of 6 pairs are in bloom.`) } g.say(`${BUD[l[+open[0].dataset.i]][3]} and ${BUD[l[i]][3]}, not the same.`); t = g.later(close, 1300);
  });
});

// ---------- 6, potehi puppets: watch the show and play it again, one bow longer each round
const PUPPET = [['#dc2626', '#facc15', 'the general', 262], ['#0d9488', '#fde68a', 'the scholar', 330], ['#f472b6', '#f8fafc', 'the princess', 392], ['#7c3aed', '#facc15', 'the monkey king', 523]];
const doll = ([a, b], i) => `<svg viewBox="0 0 44 64" width="44" height="64" aria-hidden="true"><path d="M8 30h28l6 34H2z" fill="${a}"/><path d="M18 30h8v34h-8zM2 58h40v6H2z" fill="${b}"/><path d="M12 10h20v20H12z" fill="${i === 3 ? '#b45309' : '#f1d0ad'}"/><path d="${['M10 4h24v8H10zM14 0h4v4h-4zM26 0h4v4h-4z', 'M8 8h28v4H8zM12 2h20v6H12z', 'M8 6h28v6H8zM20 0h4v6h-4zM8 12h4v14H8zM32 12h4v14h-4z', 'M10 8h24v4H10zM6 0h4v12H6zM34 0h4v12h-4z'][i]}" fill="${b}"/><path d="M16 18h3v4h-3zM25 18h3v4h-3zM19 25h6v2h-6z" fill="#111827"/></svg>`;
const potehi = game('The potehi stage', 'Watch who bows, then repeat it in the same order. Three rounds.', g => {
  g.html(`<div class="szg-po"><u></u><div>${PUPPET.map((p, i) => `<button type="button" data-i="${i}" aria-label="${p[2]}">${doll(p, i)}</button>`).join('')}</div></div><div class="szg-row"><button type="button" class="go">Start the show</button></div>`);
  const b = g.all('[data-i]'), go = g.q('.go'); let seq = [], at = 0, round = 0, mine = false; const bow = i => { note(PUPPET[i][3]); b[i].classList.add('up'); g.later(() => b[i].classList.remove('up'), 420) };
  const show = () => { mine = false; at = 0; go.disabled = true; g.say('Watch.'); seq.forEach((k, j) => g.later(() => bow(k), 500 + j * 680)); g.later(() => { mine = true; go.disabled = false; go.textContent = 'Show it again'; g.say(`Your turn, ${seq.length} bows.`) }, 600 + seq.length * 680) };
  const more = () => { while (seq.length < 3 + round) { const k = rnd(4); if (k !== seq[seq.length - 1]) seq.push(k) } };
  g.on('.go', () => { more(); show() });
  g.on('[data-i]', (e, i) => { if (!mine) return g.say(seq.length ? 'Watch first, they are still playing.' : 'Start the show first.'); bow(i); if (i !== seq[at]) { mine = false; g.say('Not quite. Once more from the start.'); return g.later(show, 900) } if (++at < seq.length) return; mine = false; if (++round === 3) return g.win('The whole hall claps. The general bows twice.'); g.say(`Round ${round} of 3 done.`); more(); g.later(show, 1100) });
});

css('szg-i', `.szg-dr{width:100%;height:auto;border-radius:10px;background:repeating-conic-gradient(#fdf3d8 0 25%,#f9e8bf 0 50%) 0 0/calc(100%/6) calc(100%/3.5)}
.szg-lm i{filter:brightness(.4) saturate(.4)}.szg-lm i.on{filter:drop-shadow(0 0 8px #fb923c)}.szg-q{display:block;margin:12px 0 10px;font-size:15px;line-height:1.45}
.szg-zo{display:grid;grid-template-columns:repeat(auto-fill,minmax(62px,1fr));gap:6px}.szg .szg-zo button{position:relative;height:60px;padding:0}.szg-zo span{font-size:28px;line-height:1}.szg-zo small{position:absolute;right:6px;top:3px;font-size:11px;color:#111}.szg .szg-zo .on{background:#facc15;border-color:#ca8a04}
.szg-me{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.szg .szg-me button{min-width:0;height:58px;padding:0;display:grid;place-items:center}.szg-me button>i{width:16px;height:20px;border-radius:50% 50% 45% 45%;background:linear-gradient(#f472b6 60%,#15803d 60%)}.szg .szg-me .on{background:#fce7f3;border-color:#f472b6}@media (max-width:860px){.szg-me{grid-template-columns:repeat(4,1fr)}}
.szg-po{margin-bottom:10px;border:6px solid #991b1b;border-radius:8px;background:#1f1147;overflow:hidden}.szg-po u{display:block;height:16px;background:radial-gradient(circle at 50% 0,#dc2626 14px,#0000 15px) 0 0/30px 16px}.szg-po div{display:grid;grid-template-columns:repeat(4,1fr);background:linear-gradient(#0000 78px,#facc15 78px)}.szg .szg-po button{border:0;background:none;height:86px;padding:0;display:grid;place-items:end center;min-width:0}.szg-po svg{transition:transform .16s}.szg-po .up svg{transform:translateY(-10px) rotate(-5deg);filter:drop-shadow(0 0 7px #fde68a)}`);
export default { 2: liong, 3: riddles, 4: zodiac, 5: garden, 6: potehi };
