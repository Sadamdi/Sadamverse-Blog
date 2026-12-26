// Six holidays of the Indonesian calendar: Isra Mikraj, the Prophet's birthday, Good Friday, Labour Day, Ascension Day and the
// birth of Pancasila. The decorations of the days of faith are plain ones (lamps, paper flowers, clouds), their games are about
// neighbours and the sky, and never about worship. Good Friday has no game at all. Prefix sj-. Tools: season-games.js.
import { sticker, onDesk, flat, stampText, seededOrder, turn } from '../season-kit.js';
import { keep, wear, tinted, timers, hudBtn, onTap, dayCity } from '../season-city.js';
import { rowsOf, PAL } from '../season-looks.js';
import { game, pic, note, css } from '../season-games.js';

const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e };
const shapeOf = (...p) => flat(...rowsOf(p), 3);

// ---------- Isra Mikraj: stars of seven sizes, from the smallest up
const SIZE = ['the smallest', 'a very small', 'a small', 'a middle-sized', 'a big', 'a very big', 'the biggest'];
const stars = game('From the smallest star up', 'A clear night. Tap the seven stars in order of size, the smallest one first.', g => {
  const at = seededOrder([0, 1, 2, 3, 4, 5, 6], g.c.random); let n = 0;
  g.html(`<div class="sj-sky">${at.map((s, i) => `<button type="button" data-i="${s}" aria-label="${SIZE[s]} star" style="--x:${7 + i * 14.3}%;--y:${(i * 47 + g.c.edition * 13) % 88}px;--s:${8 + s * 5}px"><i></i></button>`).join('')}</div>`);
  g.on('[data-i]', (b, i) => { if (b.classList.contains('on')) return; if (i !== n) { note(165); return g.say('There is a smaller one that is still waiting.') } b.classList.add('on'); note(294 + n * 44); n++; if (n < 7) return g.say(`${n} of 7.`); g.win('All seven, and the road home is bright enough.') });
});
// ---------- the Prophet's birthday: eggs on a banana stem, in three colours. No egg may touch one of its own colour
const DYE = [['red', PAL.r], ['yellow', PAL.y], ['green', PAL.g]], FIX = [[0, 7], [2, 5], [4, 6], [1, 8], [3, 9]];
const eggs = game('Eggs on the banana stem', 'Ten decorated eggs in three colours. Tap one to change it, until no egg sits next to one of its own colour. The ones with a ribbon stay as they are.', g => {
  const fix = turn(g.c, FIX), v = Array.from({ length: 10 }, (_, i) => i === fix[1] ? 1 : 0), near = i => [i % 5 ? i - 1 : -1, i % 5 < 4 ? i + 1 : -1, i - 5, i + 5].filter(k => k >= 0 && k < 10);
  g.html(`<div class="sj-eg">${v.map((_, i) => `<button type="button" data-i="${i}"${fix.includes(i) ? ' class="fix"' : ''}></button>`).join('')}</div>`); const b = g.all('button');
  const clash = i => near(i).some(k => v[k] === v[i]), paint = () => b.forEach((e, i) => { e.innerHTML = pic('egg', 38, DYE[v[i]][1], '#fff7ed'); e.classList.toggle('no', clash(i)); e.setAttribute('aria-label', `egg ${i + 1}, ${DYE[v[i]][0]}${fix.includes(i) ? ', it stays' : ''}${clash(i) ? ', next to the same colour' : ''}`) }); paint();
  g.on('[data-i]', (e, i) => { if (fix.includes(i)) { note(165); return g.say('That one has a ribbon, it stays.') } v[i] = (v[i] + 1) % 3; note(294 + v[i] * 60); paint(); const n = v.filter((_, k) => clash(k)).length; n ? g.say(`${n} still touch their own colour.`) : g.win('Not two alike side by side. The stem can go on its walk through the village.') });
});
// ---------- Labour Day: the right tool for the next shift
const JOBS = [['the builder', 'hat', PAL.y, PAL.o], ['the mechanic', 'wrench'], ['the tailor', 'sew', PAL.r, PAL.y], ['the farmer', 'caping'], ['the programmer', 'keys'], ['the batik maker', 'canting'], ['the barista', 'cup', PAL.t, PAL.w], ['the packer', 'tape']];
const TOOL = ['hard hat', 'wrench', 'sewing machine', 'straw hat', 'keyboard', 'canting', 'cup', 'roll of tape'];
const shift = game('The next shift', 'Six people start work. Hand each of them the right thing.', g => {
  const list = seededOrder(JOBS.map((_, i) => i), g.c.random).slice(0, 6), own = i => pic(JOBS[i][1], 40, JOBS[i][2], JOBS[i][3]); let n = 0, ask = 0;
  const next = () => { ask = list[n]; const o = seededOrder([ask, ...seededOrder(JOBS.map((_, i) => i).filter(i => i !== ask), g.c.random).slice(0, 3)], g.c.random); g.box.dataset.ask = ask; g.html(`<div class="sj-to">${o.map(i => `<button type="button" data-i="${i}" aria-label="${TOOL[i]}">${own(i)}</button>`).join('')}</div>`); g.say(`Here comes ${JOBS[ask][0]}. ${n} of 6 at work.`) }; next();
  g.on('[data-i]', (b, i) => { const had = document.activeElement === b; if (i !== ask) { note(165); return g.say(`A ${TOOL[i]}? Not for ${JOBS[ask][0]}.`) } note(330 + n * 40); if (++n === 6) return g.win('Everybody is at work, and at four everybody goes home.'); next(); if (had) g.q('button').focus({ preventScroll: true }) });
});
// ---------- Ascension Day: find the shape among the clouds that drift by
const SHAPES = [['fish', 'fish'], ['heart', 'heart'], ['bird', 'bird'], ['duck', 'duck'], ['star', 'star'], ['cat', 'cat'], ['cup', 'cup'], ['rabbit', 'bunny']];
const white = name => pic(name, 40).replace(/fill="#[0-9a-f]+"/gi, 'fill="currentColor"');
const clouds = game('Shapes in the clouds', 'Lie down in the grass and look up. Four clouds to find.', g => {
  const l = seededOrder(SHAPES.map((_, i) => i), g.c.random).slice(0, 6); let n = 0, x = 0;
  g.html(`<div class="sj-cl">${l.map((s, i) => `<button type="button" data-i="${s}" aria-label="a cloud like a ${SHAPES[s][0]}" style="top:${i % 2 ? 78 : 14}px">${white(SHAPES[s][1])}</button>`).join('')}</div>`);
  const b = g.all('button'), put = () => b.forEach((e, i) => { e.style.left = `calc(${((i / 6 + x) % 1) * 100}% - ${((i / 6 + x) % 1) * 64}px)` }), ask = () => { g.box.dataset.ask = l[n]; g.say(`Where is the ${SHAPES[l[n]][0]}? ${n} of 4.`) }; put(); ask();
  g.on('[data-i]', (e, i) => { if (i !== l[n]) { note(165); return g.say(`More like a ${SHAPES[i][0]}. Look for the ${SHAPES[l[n]][0]}.`) } e.classList.add('on'); note(330 + n * 50); if (++n === 4) return g.win('Four shapes, and the clouds have already changed.'); ask() });
  if (!g.quiet) g.loop(dt => { x = (x + dt * .012) % 1; put() });
});
// ---------- the birth of Pancasila: its five symbols in their order
const FIVE = [['the star', 'star', 'belief in the one and only God', PAL.y], ['the chain', 'chain', 'a just and civilised humanity'], ['the banyan', 'banyan', 'the unity of Indonesia'], ['the bull', 'bull', 'democracy led by wisdom, in deliberation and representation'], ['rice and cotton', 'rice', 'social justice for all the people of Indonesia']];
const five = game('The five, in order', 'Star, chain, banyan, bull, rice and cotton: they are all here, but not in their order. Tap the first one first.', g => {
  const o = seededOrder([0, 1, 2, 3, 4], g.c.random); if (o.every((k, i) => k === i)) o.reverse(); let n = 0;
  g.html(`<div class="sj-fi">${o.map(i => `<button type="button" data-i="${i}" aria-label="${FIVE[i][0]}">${pic(FIVE[i][1], 42, FIVE[i][3])}<b></b></button>`).join('')}</div>`);
  g.on('[data-i]', (b, i) => { if (b.classList.contains('on')) return; if (i !== n) { note(165); return g.say(`Not yet. Number ${n + 1} comes first.`) } b.classList.add('on'); b.querySelector('b').textContent = ++n; note(262 + n * 44); if (n === 5) return g.win(`5, ${FIVE[4][0]}: ${FIVE[4][2]}. That is all five.`); g.say(`${n}, ${FIVE[i][0]}: ${FIVE[i][2]}.`) });
});

// ==================== in the city ====================
const done = (c, K, icon, text) => { const st = stampText(c.finish()); K.snd('cheer'); K.log(`${icon} ${text}${st ? ' · 📮 ' + st : ''}`, '#facc15') };
// five things along the road, each set going by a tap; the button in the bar takes the next one
const row = ({ cls, html, icon, label, wait, each, end, y = 32 }) => c => {
  const K = c.city, AT = turn(c, [[120, 270, 440, 590, 760], [150, 250, 470, 640, 800], [100, 240, 420, 560, 720], [140, 280, 500, 660, 820], [110, 260, 450, 610, 780]]); let l = [], n = 0;
  const off = keep(() => { if (K.life() < 3 || (l.length && l[0].isConnected)) return; n = 0; l = AT.map((x, i) => { const e = K.put(`${cls} szc-t`, html(i), x, y); return e }) }, 2000);
  const go = e => { if (!e) return K.log(`${icon} ${wait}`); if (n === 5) { n = 0; l.forEach(x => x.classList.remove('on')); return } if (e.classList.contains('on')) return; e.classList.add('on'); K.snd('chime'); if (++n < 5) K.log(`${icon} ${n} of 5 ${each}`); else done(c, K, icon, end) };
  const b = hudBtn(c, 'sj-b', icon, label, () => go(l.find(e => !e.classList.contains('on')) || l[0])), t = onTap(c, '.' + cls, go); return () => { off(); t(); b.remove(); l.forEach(e => e.remove()) };
};
// four people who wait for something, and walk on when they have it
const folk = ({ icon, bub, thanks, label, wait, each, end, dress }) => c => {
  const K = c.city, T = timers(K), AT = turn(c, [[230, 430, 600, 780], [780, 260, 520, 420], [560, 240, 720, 440], [420, 700, 230, 590], [640, 460, 800, 250]]), all = []; let l = [], n = 0;
  const off = keep(() => { if (K.life() < 3 || K.paused()) return; l = l.filter(p => p.isConnected); if (n < 4 && l.length < Math.min(2, 4 - n)) { const p = K.ped(K.X(AT[(n + l.length) % 4])); p.classList.add('sj-w', 'szc-t'); if (dress) p.append(el('i', dress)); l.push(p); all.push(p); K.say(p, bub, 1e6) } }, 2000);
  const give = p => {
    if (n === 4) { n = 0; return } if (!p) return K.log(`${icon} ${wait}`); n++; l = l.filter(x => x !== p); p.classList.remove('szc-t', 'sj-w'); p.querySelectorAll('.bub').forEach(e => e.remove()); K.say(p, thanks, 1800); K.snd('chime'); T.later(() => K.move(p, -40, 50).then(() => p.remove()).catch(() => p.remove()), 2000);
    if (n < 4) K.log(`${icon} ${n} of 4 ${each}`); else done(c, K, icon, end);
  };
  const b = hudBtn(c, 'sj-b', icon, label, () => give(l[0])), t = onTap(c, '.sj-w', give); return () => { T.stop(); off(); t(); b.remove(); all.forEach(p => p.remove()) };
};
const LANTERN = '<svg viewBox="0 0 22 46" width="22" height="46" aria-hidden="true"><path d="M10 14h3v32h-3zM10 6h9v3h-9z" fill="#475569"/><path d="M3 9h12v14H3z" fill="#334155"/><path class="g" d="M5 11h8v10H5z" fill="#64748b"/></svg>';
const FLAG = '<svg viewBox="0 0 34 66" width="34" height="66" aria-hidden="true"><path d="M4 0h3v66H4z" fill="#cbd5e1"/><g class="g"><path d="M7 3h24v9H7z" fill="#dc2626"/><path d="M7 12h24v9H7z" fill="#f8fafc"/></g></svg>'; // red is on top
const KITE = i => `<svg viewBox="0 0 30 60" width="30" height="60" aria-hidden="true"><path d="M15 30v30" stroke="#94a3b8"/><path d="M15 0l12 15-12 16L3 15z" fill="${['#f8fafc', '#7dd3fc', '#fde68a', '#fbcfe8', '#bbf7d0'][i]}"/><path d="M15 0v31M3 15h24" stroke="#64748b"/></svg>`;
const nightRoad = row({ cls: 'sj-la', html: () => LANTERN, icon: '🏮', label: 'Light the next lantern', wait: 'the lanterns come with the road', each: 'lanterns are lit', end: 'the whole road is lit, everybody gets home' });
const flags = row({ cls: 'sj-fl', html: () => FLAG, icon: '🇮🇩', label: 'Raise the next flag', wait: 'the flags come with the road', each: 'flags are up', end: 'five flags for the first of June' });
const kites = row({ cls: 'sj-ki', html: KITE, icon: '🪁', label: 'Let the next kite up', wait: 'the kites come with the park', each: 'kites are up', end: 'five kites over the roofs, and a day off to watch them', y: 34 });
const trays = folk({ icon: '🍱', bub: '🍱?', thanks: '🙏', label: 'Hand out a box of food', wait: 'the neighbours come by in a moment', each: 'boxes handed out', end: 'four neighbours, four boxes, and one more for whoever comes late' });
const dayOff = folk({ icon: '🛠️', bub: '⏰?', thanks: '🎉', label: 'Give somebody the afternoon off', wait: 'the shift is still at work', each: 'go home early', end: 'the whole shift has the afternoon off', dress: 'sj-ha' });

const thing = cls => tinted(wear(() => el('i', cls)));
css('sj-css', `.sj-sky{position:relative;height:150px;border-radius:10px;background:linear-gradient(#0b1230,#1e2a52)}.szg .sj-sky button{position:absolute;left:var(--x);top:var(--y);translate:-50% 0;width:44px;height:56px;padding:0;border:0;background:none;display:grid;place-items:center}.sj-sky i{width:var(--s);height:var(--s);background:#64748b;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)}.sj-sky .on i{background:#fde68a}
.sj-eg{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:8px;border-radius:10px;background:repeating-linear-gradient(90deg,#4d7c0f 0 12px,#65a30d 12px 24px)}.szg .sj-eg button{height:58px;padding:0;display:grid;place-items:center;background:#f7fee7}.szg .sj-eg .no{box-shadow:inset 0 -5px #dc2626}.szg .sj-eg .fix{border:3px solid #1d4ed8}
.sj-to{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.szg .sj-to button{height:76px;padding:0;display:grid;place-items:center;background:#e2e8f0}
.sj-cl{position:relative;height:150px;border-radius:10px;overflow:hidden;background:linear-gradient(#38bdf8,#bae6fd)}.szg .sj-cl button{position:absolute;width:64px;height:58px;padding:0;border:0;background:none;color:#fff;display:grid;place-items:center}.szg .sj-cl .on{color:#fde68a}
.sj-fi{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.szg .sj-fi button{height:88px;padding:6px 0;display:grid;justify-items:center;align-content:space-between;background:#f1f5f9;color:#0f172a}.szg .sj-fi svg{max-width:100%}.szg .sj-fi .on{background:#fef3c7}.sj-fi b{min-height:1.4em}
.sj-la,.sj-fl,.sj-ki{position:absolute;z-index:3;line-height:0}.sj-la.on .g{fill:#fde047}.sj-la.on{filter:drop-shadow(0 0 7px #fbbf24)}.sj-fl .g{transform:translateY(38px);transition:transform 1.4s}.sj-fl.on .g{transform:none}.sj-ki{transition:translate 2.2s ease-out}.sj-ki.on{translate:26px -120px}
.sj-ha{position:absolute;left:1px;top:-4px;width:15px;height:6px;border-radius:6px 6px 0 0;background:#facc15}.sj-hl{position:absolute;right:-6px;top:18px;width:7px;height:9px;border-radius:2px;background:var(--c,#f59e0b);box-shadow:0 0 6px #fbbf24}.sj-pf{position:absolute;right:-6px;top:6px;width:7px;height:7px;border-radius:50%;background:#f472b6;box-shadow:0 0 0 2px #fbcfe8}.sj-rw{position:absolute;left:4px;top:15px;width:5px;height:6px;background:linear-gradient(#dc2626 50%,#fff 50%)}
@media (prefers-reduced-motion:reduce){.sj-fl .g,.sj-ki{transition:none}}`);

const day = (pts, people, toyPage, toyCity) => ({ slots: { stickers: sticker(pts), desk: onDesk(pts), ...(people && { people }), ...(toyPage && { toyPage, toyCity: dayCity(toyCity) }) } });
export default {
  isra: day(shapeOf('post'), thing('sj-hl'), stars, nightRoad),
  maulid: day(shapeOf('paper'), thing('sj-pf'), eggs, trays),
  goodfriday: day(shapeOf('candle')),
  labour: day(shapeOf('hat', PAL.y, PAL.o), thing('sj-ha'), shift, dayOff),
  ascension: day(shapeOf('cloud'), null, clouds, kites),
  pancasila: day(shapeOf('shield'), thing('sj-rw'), five, flags),
};
