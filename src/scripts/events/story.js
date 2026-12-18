// Stories: the small scenes that make up most of the events. A story is plain data in a pack
// (src/scripts/events/packs/pack-*.js); this file reads it and plays it with the tools a world hands in (the host).
//
// A story looks like this:
//   { k: 'lost kitten', i: '🐈', kd: 'city', h: [7, 21], need: 3, cal: 'rainy', d: 'we',
//     c: { a: ['student', 'grandma'], b: ['satpam', 'courier'] },     the cast: one pick per role
//     at: ['bus stop', 'park'],                                       where it happens: one pick
//     s: ['a+', 'a: has anyone seen a grey kitten?', '# {A} lost a kitten by the {at}'],
//     e: [['b+', 'b: under the bench!', '+ the kitten is back with {a}', 'a>off', 'b>off'], [...]] }   endings: one pick
//
// One variant is one pick of every role, one place and one ending, so the story above has 2 × 2 × 2 × e.length
// variants. The Event Book counts stories and variants apart.
//
// Steps (strings):
//   a+  a+L  a+R    role a walks in (from a random side, the left or the right) to its spot at the place
//   a=              role a is already standing at its spot
//   a>  a>@40  a>b  a walks to its spot, to the place +40, or next to b
//   a>off           a walks away and is gone
//   a: text         a says something (a speech bubble)
//   # ! + - text    a line in the city log: plain, warning, good news, bad news (injuries only, nobody ever dies)
//   ~2              wait 2 s
//   *6  *: 🎉 🍢  *off   a crowd of 6 gathers at the place, chats with these emoji, leaves
//   v:police  v: text  v>off   a vehicle (police, ambulance, taxi, ojol, van, firetruck, bus) comes to the place
//   fx:rain         a host effect: rain, dark, flash, shake, siren, cheer, chime, horn, bell, boom, confetti
//   =>key           when this ending plays, the story `key` follows a little later (a chain)
// Text can use {a} {b} {c} {d} (the cast), {A} (a with a capital), {at} (the place).

export const ROLES = ['a', 'b', 'c', 'd'];
const SPOT = { a: 0, b: 28, c: -28, d: 56 };
export const FX = ['rain', 'dark', 'flash', 'shake', 'siren', 'cheer', 'chime', 'horn', 'bell', 'boom', 'confetti'];
export const VEH = ['police', 'ambulance', 'taxi', 'ojol', 'van', 'firetruck', 'bus'];
// what else a world has: vehicles and effects that only make sense there (the city treats them as nothing)
export const WVEH = { moon: ['rover', 'hopper'], mars: ['rover', 'drone'] };
export const WFX = { moon: ['dust', 'quake'], mars: ['dust', 'quake', 'wind'] };
// the kinds the Event Book knows (events/book.js KIND)
export const KINDS = ['city', 'crowd', 'mrt', 'sky', 'sp', 'pad', 'moon', 'mars', 'wx', 'road', 'help', 'cal', 'food', 'work', 'kids', 'pets'];
// where things happen, in world units, and from which city stage the place exists
export const PLACES = {
  earth: {
    street: [500, 0], crossing: [420, 0], HQ: [640, 0], 'food stalls': [150, 3], 'MRT station': [175, 4],
    'bus stop': [300, 5], fountain: [588, 8], park: [630, 8], bench: [560, 8],
    'ground station': [360, 9], 'launch pad': [905, 10],
  },
  // the Moon and Mars bases (worlds/scene.js, the base at 1080); a place is there from the first crew on
  moon: {
    lander: [980, 1], dome: [1060, 1], 'solar panels': [1190, 1], flag: [1290, 1], 'rover tracks': [1400, 1], depot: [890, 1],
    'sample field': [620, 1], crater: [1880, 1], 'east rim': [2290, 1], 'west plain': [300, 1],
  },
  mars: {
    'ascent vehicle': [1000, 1], hab: [1060, 1], dish: [1194, 1], flag: [1230, 1], greenhouse: [1320, 1], 'oxygen plant': [860, 1],
    'rock field': [470, 1], 'dune ridge': [1820, 1], 'lava tube': [2300, 1], 'west outcrop': [220, 1],
  },
};
// the calendar flags a story may ask for (events/engine.js cal()); '!flag' means the flag is off
export const CAL = ['ramadan', 'takbiran', 'mudik', 'lebaran', 'adha', 'imlek', 'merdeka', 'sumpah', 'kartini', 'natal', 'newyear',
  'geminid', 'perseid', 'rainy', 'dry', 'school', 'holiday', 'payday', 'jumat', 'senin', 'ibu', 'guru', 'pahlawan', 'batik', 'anak',
  'valentine', 'harbolnas', 'graduation', 'newterm', 'exams', 'durian', 'mango'];
// words a story may never use: injuries are fine, deaths are not
export const BANNED = /\b(die|dies|died|dying|dead|death|deaths|kill|kills|killed|killing|corpse|murder\w*|suicide|blood\w*|fatal\w*)\b/i;

const STEP = /^(?:([abcd])(?:\+[LR]?|=|>(?:off|@-?\d+|[abcd])?|: .+)|[#!+-] .+|~\d+(?:\.\d+)?|\*(?: ?\d+|: .+|off)|v(?::(?:\w+)|: .+|>off)|fx:\w+|=>.+)$/;

const roles = s => ROLES.filter(r => s.c && s.c[r] && s.c[r].length);
const places = (s, w) => (s.at && s.at.length ? s.at : [Object.keys(PLACES[w] || { street: 0 })[0]]);
const ends = s => (s.e && s.e.length ? s.e : [[]]);

// how many variants a story has
export function variants(s, w = 'earth') { return roles(s).reduce((n, r) => n * s.c[r].length, 1) * places(s, w).length * ends(s).length }
// a variant is one index per role, then the place, then the ending
export const varId = (s, v) => s.k + '#' + v.join('.');
export function randVar(s, w = 'earth', seen = () => false) {
  const mk = () => [...roles(s).map(r => Math.floor(Math.random() * s.c[r].length)), Math.floor(Math.random() * places(s, w).length), Math.floor(Math.random() * ends(s).length)];
  let v = mk();
  for (let i = 0; i < 6 && seen(varId(s, v)); i++) v = mk();
  return v;
}
// does the story fit right now? ctx: { h (city hour), d (0 Mon..6 Sun), life, cal (engine.cal()) }
export function fits(s, ctx, w = 'earth') {
  if (s.need && ctx.life < s.need) return false;
  if (s.h) { const [a, b] = s.h, h = ctx.h; if (a <= b ? h < a || h >= b : h < a && h >= b) return false }
  if (s.d === 'we' && ctx.d < 5) return false;
  if (s.d === 'wd' && ctx.d >= 5) return false;
  if (s.cal) { const neg = s.cal[0] === '!', f = !!(ctx.cal && ctx.cal[neg ? s.cal.slice(1) : s.cal]); if (neg ? f : !f) return false }
  const P = PLACES[w] || {};
  return places(s, w).some(p => !P[p] || ctx.life >= P[p][1]);
}

// the problems in one story, for the CI check (scripts/check-events.mjs); empty when it is fine
export function check(s, w = 'earth') {
  const bad = [], rs = roles(s);
  if (!s.k || typeof s.k !== 'string') bad.push('no key');
  if (!Array.isArray(s.s) || !s.s.length) bad.push('no steps');
  if (s.cal && !CAL.includes(s.cal.replace(/^!/, ''))) bad.push('unknown calendar flag ' + s.cal);
  if (s.kd && !KINDS.includes(s.kd)) bad.push('unknown kind ' + s.kd);
  for (const p of places(s, w)) if (PLACES[w] && !PLACES[w][p]) bad.push('unknown place ' + p);
  const all = [...(s.s || []), ...ends(s).flat()];
  for (const t of all) {
    if (typeof t !== 'string' || !STEP.test(t)) { bad.push('bad step ' + JSON.stringify(t)); continue }
    const r = t.match(/^([abcd])[+=>:]/), to = t.match(/^[abcd]>([abcd])$/);
    if (r && !rs.includes(r[1])) bad.push('role ' + r[1] + ' not in the cast: ' + t);
    if (to && !rs.includes(to[1])) bad.push('role ' + to[1] + ' not in the cast: ' + t);
    for (const m of t.matchAll(/\{(\w+)\}/g)) if (!(m[1] === 'at' || m[1] === 'A' || rs.includes(m[1]))) bad.push('unknown {' + m[1] + '} in ' + t);
    if (t.startsWith('fx:') && !FX.includes(t.slice(3)) && !(WFX[w] || []).includes(t.slice(3))) bad.push('unknown effect ' + t);
    if (t.startsWith('v:') && !t.startsWith('v: ') && !(w === 'earth' ? VEH : WVEH[w] || []).includes(t.slice(2))) bad.push('unknown vehicle ' + t);
  }
  for (const r of rs) if (!all.some(t => t[0] === r && /^[abcd][+=>:]/.test(t) || t.includes('{' + r + '}') || (r === 'a' && t.includes('{A}')) || new RegExp('^[abcd]>' + r + '$').test(t))) bad.push('role ' + r + ' is cast but never used');
  const text = [s.n, ...all, ...rs.flatMap(r => s.c[r])].join(' ');
  if (BANNED.test(text)) bad.push('uses a word about dying: ' + text.match(BANNED)[0]);
  return bad;
}

const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
// play one variant. host: { place(name) → x, ped(x, label, side) → el, move(el, x, speed), off(el), say(el, text, ms),
//   log(text, tone), wait(ms), crowd(n, x) → [els], talk(els, emoji), bye(els), vehicle(kind, x) → Promise<el> (once it has arrived), fx(name), chain(key), W }
export async function play(s, v, host, w = 'earth') {
  const rs = roles(s), pick = {}; rs.forEach((r, i) => pick[r] = s.c[r][v[i]]);
  const at = places(s, w)[v[rs.length]], steps = [...s.s, ...ends(s)[v[rs.length + 1]]];
  const x0 = host.place(at), cast = {}, made = [];
  let g = [], car = null;
  const fill = t => t.replace(/\{(\w+)\}/g, (_, k) => k === 'at' ? at : k === 'A' ? cap(pick.a || '') : pick[k] || '');
  const spot = r => x0 + SPOT[r];
  const who = r => { if (!cast[r] || !cast[r].isConnected) { cast[r] = host.ped(spot(r), pick[r]); made.push(cast[r]) } return cast[r] };
  try {
    for (const raw of steps) {
      const t = fill(raw), r = raw[0];
      if (/^[abcd]\+/.test(raw)) { const side = raw[2] === 'L' ? -1 : raw[2] === 'R' ? 1 : (Math.random() < .5 ? -1 : 1); cast[r] = host.ped(side < 0 ? -30 : host.W + 10, pick[r]); made.push(cast[r]); await host.move(cast[r], spot(r), 42) }
      else if (/^[abcd]=$/.test(raw)) who(r);
      else if (/^[abcd]>off$/.test(raw)) { if (cast[r] && cast[r].isConnected) { await host.off(cast[r]); cast[r] = null } }
      else if (/^[abcd]>/.test(raw)) { const q = raw.slice(2), e = who(r); await host.move(e, !q ? spot(r) : q[0] === '@' ? x0 + +q.slice(1) : (who(q)._x ?? spot(q)) + 22, 42) }
      else if (/^[abcd]: /.test(raw)) host.say(who(r), t.slice(3), 2200), await host.wait(1500);
      else if ('#!+-'.includes(r) && raw[1] === ' ') host.log(t.slice(2), { '#': '', '!': 'warn', '+': 'good', '-': 'bad' }[r]), await host.wait(600);
      else if (r === '~') await host.wait(+raw.slice(1) * 1000);
      else if (raw === '*off') { host.bye(g); g = [] }
      else if (raw.startsWith('*: ')) await host.talk(g, t.slice(3).split(' '));
      else if (r === '*') { g = host.crowd(+raw.slice(1), x0); made.push(...g); await host.wait(1800) }
      else if (raw === 'v>off') { if (car) await host.off(car), car = null }
      else if (raw.startsWith('v: ')) { if (car) host.say(car, t.slice(3), 2200), await host.wait(1200) }
      else if (raw.startsWith('v:')) { car = await host.vehicle(raw.slice(2), x0 + 60); made.push(car) }
      else if (raw.startsWith('fx:')) host.fx(raw.slice(3));
      else if (raw.startsWith('=>')) host.chain(raw.slice(2));
    }
    await host.wait(800);
  } finally { for (const e of made) if (e && e.isConnected) host.off(e, true) }
}
