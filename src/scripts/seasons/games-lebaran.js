// Lebaran, look 2 to 6: a game for each, about the house, the kitchen and the visits. Look 1 has the biscuit tin (lebaran.js).
// Tools: season-games.js.
import { game, pic, rnd, shuffle, note, css } from '../season-games.js';

// ---------- 2, the living room: three kinds of biscuits got mixed up in four jars. The top one of a jar goes to any jar with room
const KIND = [['nastar', '#fbbf24', '<circle cx="14" cy="9" r="8" fill="#fbbf24"/><circle cx="14" cy="7" r="3" fill="#b45309"/>'], ['kastengel', '#d97706', '<path d="M3 3h22v12H3z" fill="#d97706"/><path d="M6 6h4v3H6zM13 9h4v3h-4zM19 5h3v3h-3z" fill="#fde68a"/>'], ['putri salju', '#e2e8f0', '<path d="M4 15Q2 3 14 2q12 1 10 13-4-6-10-6T4 15z" fill="#f8fafc" stroke="#94a3b8"/>']], ROOM = 4;
const jars = game('Sort the biscuit jars', 'Somebody mixed up the jars. Tap a jar to take the top biscuit, then the jar it goes into. One kind in each.', g => {
  const tidy = l => l.filter(j => j.length === 3 && j.every(k => k === j[0])).length; let l, from = -1, n = 0; do { const s = shuffle([0, 0, 0, 1, 1, 1, 2, 2, 2]); l = [s.slice(0, 3), s.slice(3, 6), s.slice(6), []] } while (tidy(l));
  g.html(`<div class="szg-ja">${l.map((_, i) => `<button type="button" data-i="${i}"></button>`).join('')}</div>`);
  const paint = () => g.all('[data-i]').forEach((b, i) => { b.innerHTML = `<span>${[...l[i]].reverse().map(k => `<svg viewBox="0 0 28 18" width="38" height="24" aria-hidden="true">${KIND[k][2]}</svg>`).join('')}</span>`; b.classList.toggle('pick', i === from); b.setAttribute('aria-label', `jar ${i + 1}, ${l[i].length ? 'from the top: ' + [...l[i]].reverse().map(k => KIND[k][0]).join(', ') : 'empty'}${i === from ? ', open' : ''}`) }); paint();
  g.on('[data-i]', (b, i) => {
    if (from < 0) { if (!l[i].length) return g.say('That jar is empty.'); from = i; paint(); return g.say(`One ${KIND[l[i][l[i].length - 1]][0]}. Which jar?`) }
    if (i === from) { from = -1; paint(); return g.say('Back in its jar.') } if (l[i].length >= ROOM) { note(165); return g.say('That jar is full.') }
    l[i].push(l[from].pop()); from = -1; n++; paint(); note(330 + l[i].length * 50); const k = tidy(l); if (k === 3) return g.win(`Three jars, three kinds, in ${n} moves. The guests can come.`); g.say(`${k} of 3 jars sorted.`);
  });
});

// ---------- 3, the ketupat kitchen: the strips go over and under in turn. Some lie the wrong way, a tap puts one right
const W = 5 /* odd, so that every second one makes the pattern */, STRIP = (over, a) => { const v = '<path d="M9 0h26v44H9z" fill="#65a30d"/><path d="M13 0h3v44h-3z" fill="#a3e635"/>', h = '<path d="M0 9h44v26H0z" fill="#16a34a"/><path d="M0 13h44v3H0z" fill="#86efac"/>'; return `<svg viewBox="0 0 44 44" aria-hidden="true">${over ? v + h : h + v}</svg>` };
const weave = game('Weave the ketupat', 'Over, under, over, under. Some strips lie the wrong way. Tap one to swap which is on top.', g => {
  const good = Array.from({ length: W * W }, (_, i) => i % 2 === 0), have = [...good]; shuffle([...have.keys()]).slice(0, 8).forEach(i => { have[i] = !have[i] });
  g.html(`<div class="szg-we">${have.map((_, i) => `<button type="button" data-i="${i}"></button>`).join('')}</div>`); const b = g.all('[data-i]');
  // the other way round is just as well woven, so whichever is nearer counts
  const wrong = () => { const n = have.filter((h, i) => h !== good[i]).length; return Math.min(n, W * W - n) };
  const paint = i => { b[i].innerHTML = STRIP(have[i]); b[i].setAttribute('aria-label', `row ${Math.floor(i / W) + 1}, column ${i % W + 1}: the ${have[i] ? 'flat' : 'upright'} strip is on top`) }; have.forEach((_, i) => paint(i));
  g.on('[data-i]', (e, i) => { have[i] = !have[i]; paint(i); const n = wrong(); note(n ? 330 + (12 - n) * 20 : 660); n ? g.say(`${n} ${n === 1 ? 'strip is' : 'strips are'} still the wrong way.`) : g.win('Tight enough to hold rice for four hours. Into the pot.') });
});

// ---------- 4, the old village: everybody is inside and the sandals are on the porch. Find the other one of the pair
const SOLE = [['brown', '#92400e'], ['blue', '#2563eb'], ['green', '#15803d'], ['black', '#1f2937']], TOP = [['a red strap', '#ef4444'], ['a yellow strap', '#facc15'], ['a white strap', '#f8fafc']];
const FORM = [['crossed', (k) => `<path d="M5 13l18 11M23 13L5 24" stroke="${k}" stroke-width="4"/>`], ['plain', k => `<path d="M4 17q10-8 20 0v7q-10-8-20 0z" fill="${k}"/>`], ['thong', k => `<path d="M14 9L5 25M14 9l9 16" stroke="${k}" stroke-width="4" fill="none"/>`]];
const sandal = ([s, t, f], turn = 0) => `<svg viewBox="0 0 28 52" width="28" height="52" aria-hidden="true" style="rotate:${turn}deg"><path d="M14 1q12 0 12 16 0 8-3 15t0 12q-2 7-9 7t-9-7q3-5 0-12T2 17Q2 1 14 1z" fill="${SOLE[s][1]}" stroke="#0005"/>${FORM[f][1](TOP[t][1])}</svg>`, named = ([s, t, f]) => `${SOLE[s][0]} with ${TOP[t][0]}, ${FORM[f][0]}`;
const porch = game('Whose sandals?', 'Forty guests and one porch. Find the other sandal of the pair. Five guests want to go home.', g => {
  const every = SOLE.flatMap((_, s) => TOP.flatMap((_, t) => FORM.map((_, f) => [s, t, f]))); let want, n = 0, l = [];
  g.html('<div class="szg-row szg-sa"><b></b><span></span></div><div class="szg-po2"></div>');
  const next = () => {
    want = every[rnd(every.length)]; const like = shuffle(every.filter(x => x !== want && x.filter((v, i) => v === want[i]).length === 2)).slice(0, 5), rest = shuffle(every.filter(x => x !== want && !like.includes(x))).slice(0, 4); l = shuffle([want, ...like, ...rest]);
    g.q('.szg-sa b').innerHTML = sandal(want); g.q('.szg-sa span').textContent = named(want); g.q('.szg-po2').innerHTML = l.map((x, i) => `<button type="button" data-i="${i}" aria-label="${named(x)}">${sandal(x, g.quiet ? 0 : rnd(70) - 35)}</button>`).join('');
  }; next();
  g.on('.szg-po2 button', (b, i) => {
    if (l[i] !== want) { note(165); const k = l[i].findIndex((v, j) => v !== want[j]); return g.say(`Close, but not the same ${['sole', 'colour of strap', 'kind of strap'][k]}.`) }
    note(392 + n * 60); if (++n === 5) return g.win('Five guests, five pairs, and nobody walks home on two left ones.'); g.say(`That is the pair. ${n} of 5.`); const had = b === document.activeElement; next(); if (had) g.q('.szg-po2 button').focus({ preventScroll: true });
  });
});

// ---------- 5, paper balloons: they stay on their rope, as they should. A puff of heat lifts it, and it has to stay between the lines
const AIR = `<svg viewBox="0 0 60 78" width="60" height="78" aria-hidden="true"><path d="M30 0q28 0 28 28 0 16-18 34H20Q2 44 2 28 2 0 30 0z" fill="#dc2626"/><path d="M30 0q10 6 10 28 0 18-5 34h-10q-5-16-5-34Q20 6 30 0z" fill="#facc15"/><path d="M3 24h54v7H3z" fill="#16a34a"/><path d="M22 62h16v4H22z" fill="#92400e"/><path d="M27 67h6l-3 9z" fill="#f97316"/></svg>`;
const balloon = game('Keep the balloon level', 'The balloon is tied down, so it can’t drift off. Tap for heat, and keep it between the two lines for ten seconds.', g => {
  g.html(`<div class="szg-bl"><s></s><u></u><i>${AIR}</i><em><q></q></em></div><button type="button" class="szg-w heat">A little heat</button>`);
  const e = g.q('i'), rope = g.q('u'), bar = g.q('q'), LO = .42, HI = .74; let y = .12, v = 0, t = 0, on = false, k = 0, was = null;
  const put = () => { e.style.bottom = `calc((100% - 86px)*${y})`; rope.style.height = `calc((100% - 86px)*${y} + 8px)`; bar.style.width = Math.min(1, t / 10) * 100 + '%'; g.q('.szg-bl').classList.toggle('in', y >= LO && y <= HI); g.q('.szg-bl').dataset.y = y.toFixed(3) }; put();
  const end = () => g.win('Ten seconds as steady as a lamp, and still on its rope.');
  // without motion every puff is a step, and the balloon sinks one step after it: five times in the right place is enough
  const puff = () => { note(262 + y * 240); if (!g.quiet) { on = true; v = Math.min(.5, v + .2); return } y = Math.min(.95, y + .2); if (y > HI) { y = .3; k = 0; put(); return g.say('A little too high, let it cool. From the start.') } if (y >= LO) { k++; t = k * 2; put(); if (k === 5) return end(); y -= .16; put(); return g.say(`Right between the lines. ${k} of 5.`) } put(); g.say('Still too low. A little more.') };
  g.listen(g.q('.heat'), 'click', puff); g.keys({ ArrowUp: puff });
  if (!g.quiet) g.loop(dt => {
    if (!on) return; v -= .42 * dt; v *= 1 - .8 * dt; y += v * dt; if (y < 0) { y = 0; v = 0 } if (y > 1) { y = 1; v = 0 } const ok = y >= LO && y <= HI; t = ok ? t + dt : Math.max(0, t - dt * .5); put(); if (t >= 10) return end();
    const s = ok ? 'Good, hold it there.' : y < LO ? 'Too low, more heat.' : 'Too high, let it cool.'; if (s !== was) { was = s; g.say(s) }
  });
});

// ---------- 6, the family photo: somebody always looks away. Press while all five look at the camera, three times
const FACE = (i, how) => { const skin = ['#e8c39e', '#d9a77c', '#f1d3b3', '#c98f62', '#e8c39e'][i], hair = ['#1f2937', '#64748b', '#0f766e', '#1f2937', '#a21caf'][i], top = ['#0f766e', '#a16207', '#0f766e', '#15803d', '#a21caf'][i], big = [0, -4, 2, 10, 22][i]; return `<svg viewBox="0 0 56 96" aria-hidden="true"><g transform="translate(0 ${big})"><path d="M10 48q18-14 36 0v60H10z" fill="${top}"/><path d="M14 10h28v30q-14 14-28 0z" fill="${skin}"/><path d="${i === 2 || i === 4 ? 'M10 8q18-14 36 0v34h-6V18H16v24h-6z' : 'M13 6h30v10H13z'}" fill="${hair}"/>${how === 1 ? '<path d="M18 25h7v2h-7zM31 25h7v2h-7z" fill="#1f2937"/><path d="M24 34h8v2h-8z" fill="#7f1d1d"/>' : how === 2 ? '<path d="M15 22h5v5h-5zM27 22h5v5h-5z" fill="#1f2937"/><path d="M17 34h8v2h-8z" fill="#7f1d1d"/>' : '<path d="M19 22h5v5h-5zM32 22h5v5h-5z" fill="#1f2937"/><path d="M20 32h16q-3 6-8 6t-8-6z" fill="#7f1d1d"/>'}</g></svg>` };
const WHO = ['your uncle', 'grandpa', 'your aunt', 'your cousin', 'the little one'];
const photo = game('The family photo', 'Somebody always blinks or looks away. Press while all five look at the camera. Three good ones for the wall.', g => {
  const how = Array(5).fill(0); let n = 0, age = 0;
  g.html(`<div class="szg-fo">${WHO.map((_, i) => `<i data-k="${i}">${FACE(i, 0)}</i>`).join('')}<b></b></div><button type="button" class="szg-w snap">Take the photo</button>`); const f = g.all('.szg-fo i'), box = g.q('.szg-fo');
  const set = (i, h) => { if (how[i] !== h) { how[i] = h; f[i].innerHTML = FACE(i, h) } }, tell = () => { const l = how.map((h, i) => h ? `${WHO[i]} ${h === 1 ? 'blinks' : 'looks away'}` : '').filter(Boolean); box.dataset.ok = l.length ? 0 : 1; return l };
  // each turn somebody else is not ready; every third or fourth turn all of them are
  const turn = () => { age++; const calm = age >= 3 && rnd(2) || age > 4; if (calm) age = 0; const l = calm ? [] : shuffle([0, 1, 2, 3, 4]).slice(0, 1 + rnd(2)); how.forEach((_, i) => set(i, l.includes(i) ? 1 + rnd(2) : 0)); const s = tell(); if (g.quiet) g.say(`${s.length ? s.join(', ') : 'All five look at the camera'}. ${n} of 3 photos.`) };
  const snap = () => { const l = tell(); if (l.length) { note(165); if (g.quiet) { turn(); return } return g.say(`Oh no, ${l[0]}. Once more.`) } note(523 + n * 80); if (!g.quiet) box.animate([{ filter: 'brightness(2.6)' }, { filter: 'none' }], 380); if (++n === 3) return g.win('Three photos where everybody looks good. That has never happened before.'); g.say(`Got it. ${n} of 3.`); turn() };
  g.listen(g.q('.snap'), 'click', snap); turn(); if (!g.quiet) g.every(turn, 1150); else { const b = document.createElement('button'); b.type = 'button'; b.className = 'szg-w wait'; b.textContent = 'Wait a moment'; g.box.append(b); g.listen(b, 'click', turn) }
});

css('szg-l', `.szg-ja{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:360px}.szg .szg-ja button{position:relative;height:138px;padding:18px 4px 6px;border:3px solid #94a3b8;border-radius:8px 8px 14px 14px;background:#a5f3fc33}.szg-ja button::before{content:"";position:absolute;left:4px;right:4px;top:-9px;height:12px;border-radius:4px;background:#dc2626}.szg-ja .pick::before{transform:translateY(-9px) rotate(-7deg)}.szg-ja span{display:grid;gap:3px;height:100%;align-content:end;justify-items:center}
.szg-we{display:grid;grid-template-columns:repeat(5,1fr);max-width:260px;padding:6px;border-radius:8px;background:#14532d}.szg .szg-we button{min-width:44px;height:auto;aspect-ratio:1;padding:0;border:0;border-radius:0;background:#14532d}.szg-we svg{width:100%;height:100%}.szg .szg-we button:focus-visible{outline:3px solid #facc15;outline-offset:-3px}
.szg-sa{margin-bottom:10px}.szg-po2{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:8px;border-radius:10px;background:repeating-linear-gradient(#b98a5a 0 22px,#a87a4c 22px 24px)}.szg .szg-po2 button{height:76px;padding:0;display:grid;place-items:center;border-color:#0000;background:#fff3}
.szg-bl{position:relative;height:250px;overflow:hidden;border-radius:10px;background:linear-gradient(#7dd3fc,#e0f2fe 86%,#84cc16 86%)}.szg-bl s{position:absolute;left:0;right:0;bottom:calc(43px + (100% - 86px)*.42);height:calc((100% - 86px)*.32);border:dashed #0f766e;border-width:2px 0;background:#fff5}.szg-bl.in s{background:#bbf7d0b0}.szg-bl i{position:absolute;left:50%;margin-left:-30px}.szg-bl u{position:absolute;left:50%;bottom:0;width:2px;background:#78350f}.szg-bl em{position:absolute;left:10px;right:10px;top:10px;height:8px;border-radius:4px;background:#0f172a40}.szg-bl q{display:block;quotes:none;width:0;height:100%;border-radius:4px;background:#0f766e}
.szg-fo{position:relative;display:grid;grid-template-columns:repeat(5,1fr);padding:14px 8px 0;border:8px solid #92400e;border-radius:4px;background:linear-gradient(#fef3c7,#fde68a);overflow:hidden}.szg-fo svg{width:100%;height:auto}.szg-fo i{margin-bottom:-4px}`);
export default { 2: jars, 3: weave, 4: porch, 5: balloon, 6: photo };
