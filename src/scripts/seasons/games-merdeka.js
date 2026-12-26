// Independence Day, look 2 to 6: a game for each. Look 1 has the sack race (merdeka.js). Tools: season-games.js.
import { game, lanes, pic, rnd, shuffle, note, css } from '../season-games.js';

const RED = '#dc2626', WHITE = '#f8fafc';
// ---------- 2, decorated bikes: keep it upright to the end of the street. Without motion it leans one way at a time
const bike = game('The bicycle parade', 'The bike is full of paper flags and wants to fall over. Push left or right to keep it up, all the way down the street.', g => {
  g.html(`<div class="szg-bi"><u></u><i>${pic('parade', 92)}</i><s><b></b></s></div><div class="szg-row"><button type="button" data-i="-1">◀ left</button><button type="button" data-i="1">right ▶</button></div>`);
  const e = g.q('i'), road = g.q('u'), bar = g.q('b'); let a = 0, v = 0, d = 0, on = false, push = 0, side = 1, n = 0; const put = () => { e.style.transform = `rotate(${a}deg)`; bar.style.width = Math.min(1, d) * 100 + '%'; road.style.backgroundPositionX = -d * 900 + 'px' };
  const lean = () => { side = rnd(2) ? 1 : -1; a = side * 16; put(); g.say(`It leans to the ${side > 0 ? 'right' : 'left'}. Push the other way. ${n} of 8.`) };
  const hit = i => {
    if (g.quiet) { if (!on) { on = true; return lean() } if (i === side) { note(165); return g.say('That makes it lean more. The other way.') } n++; d = n / 8; note(330 + n * 24); return n === 8 ? (a = 0, put(), g.win('All the way down the street, with every flag still on.')) : lean() }
    if (!on) { on = true; a = i * 2; v = 0; d = 0; g.say('Off you go. Small pushes.') } push = i; note(294);
  };
  g.on('[data-i]', (b, i) => hit(i)); g.keys({ ArrowLeft: () => hit(-1), ArrowRight: () => hit(1) }); put();
  if (!g.quiet) g.loop(dt => {
    if (!on) return; v += a * 1.8 * dt + (Math.random() - .5) * 60 * dt + push * 16; push = 0; v *= 1 - .9 * dt; /* slow enough for half a second of thinking */ a += v * dt; const was = d; d += dt / 14;
    if (Math.abs(a) > 42) { on = false; a = a > 0 ? 78 : -78; put(); note(147); return g.say(`Down it goes, after ${Math.round(d * 100)} metres of 100. Push to try again.`) } if (d >= 1) { a = 0; put(); return g.win('A hundred metres, with every flag still on.') } if (was < .5 && d >= .5) g.say('Halfway. Keep it up.'); put();
  });
});

// ---------- 3, the greased pole: hold to climb, let go to get your grip back
const pole = game('Up the greased pole', 'Hold the button to climb, let go to rest. When your grip is gone, down you slide.', g => {
  g.html(`<div class="szg-pl"><div class="p"><i class="top">${pic('gift', 24, RED, '#facc15')}${pic('ball', 22)}${pic('gift', 24, '#3b82f6', WHITE)}</i><i class="m"><svg viewBox="0 0 30 40" width="30" height="40" aria-hidden="true"><path d="M10 2h10v10H10z" fill="#e8b98a"/><path d="M9 3h12v3H9z" fill="${RED}"/><path d="M8 12h14v14H8z" fill="#0d9488"/><path d="M20 13h8v4h-8zM8 26h5v12H8zM17 26h5v12h-5z" fill="#1f2937"/></svg></i></div><div class="g"><b>grip</b><s><u></u></s><button type="button" class="up">Hold to climb</button></div></div>`);
  const m = g.q('.m'), u = g.q('u'), b = g.q('.up'); let h = 0, grip = 1, hold = false, half = false, slip = 0; const put = () => { m.style.bottom = 4 + h * 66 + '%'; u.style.width = grip * 100 + '%'; u.style.background = grip < .3 ? '#ef4444' : '#22c55e' }; put();
  const top = () => { hold = false; h = 1; put(); g.win('At the top. The whole village gets a share of the prizes.') };
  const step = () => { h += .125; note(294 + h * 200); if (h >= .99) return top(); put(); g.say(`${Math.round(h * 8)} of 8 metres.`) }; // one press, one metre: without motion, and for assistive technology
  const go = v => { if (hold === v) return; hold = v; b.classList.toggle('pick', v); if (v) note(262) };
  if (g.quiet) return g.on('.up', step); let used = false;
  g.listen(b, 'pointerdown', e => { if (e.button) return; used = true; go(true) }); for (const ev of ['pointerup', 'pointercancel']) g.listen(window, ev, () => go(false)); g.listen(b, 'contextmenu', e => e.preventDefault()); g.listen(b, 'blur', () => go(false));
  g.listen(b, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); used = true; go(true) } }); g.listen(b, 'keyup', () => go(false)); g.on('.up', () => { if (used) { used = false; return } step() });
  g.loop(dt => {
    if (slip > 0) { slip -= dt; h = Math.max(0, h - dt * .7); if (slip <= 0) g.say('Slid down a bit. Rest before the grip is gone.') } else if (hold) { h += dt * .17; grip -= dt * .34; if (grip <= 0) { grip = .15; slip = .55; go(false); note(147) } } else { grip = Math.min(1, grip + dt * .55); h = Math.max(0, h - dt * .018) }
    if (h >= 1) return top(); if (!half && h > .5) { half = true; g.say('Halfway up. They are cheering down there.') } put();
  });
});

// ---------- 4, boats with flags: down the river, always through the gap
const BOAT = pic('flagboat', 54), LOG = '<svg viewBox="0 0 74 24" width="74" height="24" aria-hidden="true"><path d="M4 4h62v16H4z" fill="#78350f"/><path d="M4 4h62v5H4z" fill="#92400e"/><circle cx="66" cy="12" r="8" fill="#d6a86c"/><circle cx="66" cy="12" r="4" fill="#92400e"/></svg>';
const boats = game('The flag boat race', 'Logs in the river. Tap the open side to steer the boat through. Ten rows to the finish.', lanes({
  need: 10, cls: 'boat', others: true, at: .7, names: ['left side', 'middle', 'right side'], me: BOAT, drop: LOG, where: n => `The gap is at the ${n}.`, hit: 'Through the gap.', miss: 'Bump. The boat is fine, the log is not.', end: 'Over the finish, and the flag is still dry.',
}));

// ---------- 5, open-air cinema: the film fell out of its can. Six frames of a flag going up, in the wrong order
const FRAME = i => `<svg viewBox="0 0 60 64" aria-hidden="true"><path d="M0 0h60v64H0z" fill="${['#1e3a8a', '#1d4ed8', '#3b82f6', '#60a5fa', '#93c5fd', '#bae6fd'][i]}"/><path d="M0 52h60v12H0z" fill="#166534"/><path d="M18 6h3v48h-3z" fill="#e2e8f0"/><g transform="translate(21 ${38 - i * 6.4})"><path d="M0 0h26v7H0z" fill="${RED}"/><path d="M0 7h26v7H0z" fill="${WHITE}"/></g><path d="M44 ${60 - i}h6v-10h-6z" fill="#0f172a"/></svg>`;
const film = game('Repair the film', 'The film fell out of its can. Put the six frames in order, so the flag goes up. Tap one frame, then the one it should swap with.', g => {
  let l; do l = shuffle([0, 1, 2, 3, 4, 5]); while (l.filter((v, i) => v === i).length > 1); let from = -1;
  g.html(`<div class="szg-sc"><i>${pic('cinema', 40)}</i></div><div class="szg-fi">${l.map((_, i) => `<button type="button" data-i="${i}"></button>`).join('')}</div>`); const b = g.all('.szg-fi button'), sc = g.q('.szg-sc');
  const paint = () => b.forEach((e, i) => { e.innerHTML = FRAME(l[i]); e.classList.toggle('pick', i === from); e.setAttribute('aria-label', `frame ${i + 1}, the flag is ${['at the bottom', 'just off the ground', 'below the middle', 'above the middle', 'nearly at the top', 'at the top'][l[i]]}`) }); paint();
  g.on('[data-i]', (e, i) => {
    if (from < 0) { from = i; note(330); paint(); return g.say('Now tap the frame it should swap with.') } if (from !== i) [l[from], l[i]] = [l[i], l[from]]; from = -1; note(440); paint(); const n = l.filter((v, k) => v === k).length; if (n < 6) return g.say(`${n} of 6 frames are in place.`);
    g.lock(); g.say('Lights out, here it comes.'); const end = 'The flag goes up, and the whole field stands and claps.', show = k => { sc.innerHTML = `<i>${FRAME(k)}</i>` }; if (g.quiet) { show(5); return g.win(end) } l.forEach((_, k) => g.later(() => { show(k); note(262 + k * 52) }, 300 + k * 380)); g.later(() => g.win(end), 2900);
  });
});

// ---------- 6, the alley gate: stack it straight. The part that hangs over falls off; the sign says how old the republic is
const gate = game('Raise the alley gate', 'Drop each beam on the one below. What hangs over falls off. Six beams, then the sign goes up.', g => {
  const age = g.c.season.date.slice(0, 4) - 1945, H = 24; let l = [[25, 50]], x = 0, w = 50, dir = 1, on = true;
  g.html('<div class="szg-ga"><i class="mv"></i></div><div class="szg-row"><button type="button" class="dr">Drop the beam</button></div>'); const box = g.q('.szg-ga'), mv = g.q('.mv');
  const col = i => i % 2 ? WHITE : RED, put = () => { mv.style.cssText = `left:${x}%;width:${w}%;bottom:${l.length * H + 8}px;background:${col(l.length)}` };
  const lay = ([a, b], i) => { const e = document.createElement('i'); e.style.cssText = `left:${a}%;width:${b}%;bottom:${i * H}px;background:${col(i)}`; box.append(e) }; lay(l[0], 0); if (g.quiet) x = 25; put();
  g.on('.dr', () => {
    const [a, b] = l[l.length - 1], from = Math.max(a, x), to = Math.min(a + b, x + w); if (to - from < 5) { note(147); g.say('Past it. The beam goes back up, try again.'); w = Math.max(w, 14); x = 0; return put() }
    if (w - (to - from) < 3) { x = a; l.push([a, w]) } else { l.push([from, to - from]); w = to - from; x = from } lay(l[l.length - 1], l.length - 1); note(294 + l.length * 40);
    if (l.length < 7) { if (g.quiet) x = 25; g.say(`${l.length - 1} of 6 beams.`); return put() } mv.remove(); on = false; const s = document.createElement('b'); s.textContent = `${age} years`; s.style.bottom = 7 * H + 6 + 'px'; s.style.left = l[6][0] + l[6][1] / 2 + '%'; box.append(s); g.win(`The gate stands. ${age} years of independence, painted on the sign.`);
  });
  if (!g.quiet) g.loop(dt => { if (!on) return; x += dir * dt * (38 + l.length * 5); if (x > 100 - w) { x = 100 - w; dir = -1 } if (x < 0) { x = 0; dir = 1 } put() });
});

css('szg-m', `.szg-bi{position:relative;height:150px;margin-bottom:10px;border-radius:10px;overflow:hidden;background:linear-gradient(#bae6fd 0 112px,#64748b 112px)}.szg-bi u{position:absolute;left:0;right:0;bottom:14px;height:5px;background:repeating-linear-gradient(90deg,#f8fafc 0 30px,#0000 30px 60px)}.szg-bi i{position:absolute;left:50%;bottom:24px;margin-left:-58px;transform-origin:50% 100%}.szg-bi s{position:absolute;left:12px;right:12px;top:10px;height:8px;border-radius:4px;background:#0003}.szg-bi b{display:block;height:100%;border-radius:4px;background:${RED}}.szg-bi+.szg-row button{flex:1}
.szg-pl{display:flex;gap:18px;align-items:flex-end}.szg-pl .p{position:relative;width:130px;height:250px;flex:none;border-radius:10px;background:linear-gradient(90deg,#0000 60px,#a16207 60px 70px,#0000 70px),linear-gradient(#bae6fd 88%,#65a30d 88%)}.szg-pl .top{position:absolute;left:8px;right:8px;top:8px;display:flex;justify-content:space-between;border-top:5px solid #78350f;padding-top:4px}.szg-pl .m{position:absolute;left:34px}.szg-pl .g{flex:1;display:grid;gap:8px;max-width:220px}.szg-pl s{height:14px;border-radius:7px;overflow:hidden;background:#94a3b855}.szg-pl u{display:block;height:100%}.szg .szg-pl .up{height:64px;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.szg-sc{display:grid;place-items:center;height:150px;margin-bottom:10px;border:8px solid #1f2937;border-radius:6px;background:#f8fafc;overflow:hidden}.szg-sc svg{height:134px;width:auto}.szg-fi{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;padding:10px 6px;background:radial-gradient(circle,#f8fafc 2.500px,#0000 3px) 0 0/12px 9px repeat-x,radial-gradient(circle,#f8fafc 2.500px,#0000 3px) 0 100%/12px 9px repeat-x,#111827;border-radius:6px}.szg .szg-fi button{min-width:0;padding:0;border:0;border-radius:2px;overflow:hidden}.szg-fi svg{width:100%;height:auto}
.szg-ga{position:relative;height:232px;margin-bottom:10px;border-radius:10px;overflow:hidden;background:linear-gradient(#dbeafe,#f8fafc 90%,#94a3b8 90%)}.szg-ga i{position:absolute;height:22px;border-radius:2px;box-shadow:inset 0 0 0 2px #0002}.szg-ga b{position:absolute;translate:-50% 0;padding:4px 10px;border-radius:6px;background:${RED};color:#fff;font-size:15px}`);
export default { 2: bike, 3: pole, 4: boats, 5: film, 6: gate };
