// Stories: the small scenes that make up most of the events. A story is plain data in a pack
// (src/scripts/events/packs/pack-*.js); this file reads it and plays it with the tools a world hands in (the host).
//
// A story looks like this:
//   day: 1 marks a story of a small holiday: on its day it comes first, once a visit
//   { k: 'lost kitten', i: '🐈', kd: 'city', h: [7, 21], need: 3, cal: 'rainy', d: 'we',
//     c: { a: ['student', 'grandma'], b: ['satpam', 'courier'] },     the cast: one pick per role
//     at: ['bus stop', 'park'],                                       where it happens: one pick
//     s: ['a+', 'a: has anyone seen a grey kitten?', '# {A} lost a kitten by the {at}'],
//     e: [['b+', 'b: under the bench!', '+ the kitten is back with {a}', 'a>off', 'b>off'], [...]] }   endings: one pick
//
// One variant is one pick of every role, one place and one ending, so the story above has 2 × 2 × 2 × e.length
// variants, counting only roles that show up in each ending. The Event Book counts stories and variants apart.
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
//   a~wave          role a strikes a pose for a moment: wave, dance, jump, cheer, clap, photo, sit, point, bow, shrug, phone, eat
//   p:kite  p:kite@40   a prop appears at the place (or the place +40): see PROPS; p>off takes the props away
// Lines also move people on their own: a line that ends in ! comes with a gesture, and a good or bad news line
// ends with the cast cheering or shrugging (hosts without poses just skip these).
// Text can use {a} {b} {c} {d} (the cast), {A} (a with a capital), {at} (the place).

export const ROLES = ['a', 'b', 'c', 'd'];
const SPOT = { a: 0, b: 28, c: -28, d: 56 };
export const FX = ['rain', 'dark', 'flash', 'shake', 'siren', 'cheer', 'chime', 'horn', 'bell', 'boom', 'confetti'];
export const VEH = ['police', 'ambulance', 'taxi', 'ojol', 'van', 'firetruck', 'bus'];
export const POSES = ['wave', 'dance', 'jump', 'cheer', 'clap', 'photo', 'sit', 'point', 'bow', 'shrug', 'phone', 'eat'];
// props a world can put down at a place (each world draws its own)
export const PROPS = {
  earth: ['balloon', 'kite', 'stall', 'stage', 'ball', 'umbrella', 'gift', 'guitar', 'cart', 'flowers', 'easel', 'tent', 'ogoh', 'pie', 'fountain', 'angkot', 'flag', 'whale', 'plane', 'gunungan', 'penguins', 'doves', 'chute', 'engine', 'campfire', 'rebana', 'rod', 'ramp',
    'penjor', 'kelir', 'bamboo', 'ofrenda', 'hanukkiah', 'haftsin', 'scope', 'sapling'],
  moon: ['flag', 'telescope', 'sample', 'antenna', 'cake', 'ball'],
  mars: ['flag', 'telescope', 'sample', 'antenna', 'cake', 'ball', 'plant'],
};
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
// the calendar flags a story may ask for (events/calendar.js); '!flag' means the flag is off
export const CAL = ['ramadan', 'takbiran', 'mudik', 'lebaran', 'adha', 'imlek', 'merdeka', 'sumpah', 'kartini', 'natal', 'newyear',
  'geminid', 'perseid', 'rainy', 'dry', 'school', 'holiday', 'payday', 'jumat', 'senin', 'ibu', 'guru', 'pahlawan', 'batik', 'anak',
  'valentine', 'harbolnas', 'graduation', 'newterm', 'exams', 'durian', 'mango',
  'leap', 'nyepi', 'goodfriday', 'easter', 'ascension', 'aprilfools', 'songkran', 'earthday', 'waisak', 'muharram', 'isra', 'musicday', 'games',
  'moonlanding', 'sysadmin', 'cat', 'programmer', 'moonfest', 'sakti', 'diwali', 'sale11', 'sale12', 'press', 'womensday', 'musiknas',
  'pi', 'water', 'backup', 'malang', 'spaceflight', 'book', 'labour', 'hardiknas', 'passday', 'harkitnas', 'pancasila', 'environment', 'ocean', 'koperasi', 'emoji', 'kebaya', 'friendship', 'hakteknas', 'pramuka', 'maulid', 'linux', 'haornas', 'peace', 'coffee', 'spaceweek', 'tni', 'ada', 'santri', 'internet', 'ayah', 'fibonacci', 'disability', 'ogoh',
  'galungan', 'kuningan', 'kasada', 'privacy', 'womenscience', 'stpatrick', 'earthhour', 'nowruz', 'holi', 'film', 'towel', 'jakarta', 'bhayangkara', 'tanabata', 'tani', 'food', 'listrik', 'muertos',
  'wayang', 'thanksgiving', 'pohon', 'nusantara', 'hanukkah', 'sunclipse', 'moonclipse'];
// words a story may never use: injuries are fine, deaths are not
export const BANNED = /\b(die|dies|died|dying|dead|death|deaths|kill|kills|killed|killing|corpse|murder\w*|suicide|blood\w*|fatal\w*)\b/i;

const STEP = /^(?:([abcd])(?:\+[LR]?|=|>(?:off|@-?\d+|[abcd])?|: .+)|[#!+-] .+|~\d+(?:\.\d+)?|\*(?: ?\d+|: .+|off)|v(?::(?:\w+)|: .+|>off)|fx:\w+|=>.+|[abcd]~\w+|p:\w+(?:@-?\d+)?|p>off)$/;

const roles = s => ROLES.filter(r => s.c && s.c[r] && s.c[r].length);
// an action (it has a button label n) plays where the tapped person stands, so its place counts only if the text names it
const atx = new WeakMap(), atUsed = s => { if (!s.n) return true; if (!atx.has(s)) atx.set(s, JSON.stringify([s.s, s.e]).includes('{at}')); return atx.get(s) };
const places = (s, w) => (s.at && s.at.length && atUsed(s) ? s.at : [Object.keys(PLACES[w] || { street: 0 })[0]]);
const ends = s => (s.e && s.e.length ? s.e : [[]]);
// does role r show up (walk in, speak, pose, get named) in the opening or in ending e?
const uses = (s, e) => { const all = [...s.s, ...e].join('\n'); return r => new RegExp('(^|\\n)' + r + '[+=>:~]|\\{' + (r === 'a' ? '[aA]' : r) + '\\}|>' + r + '(\\n|$)').test(all) };

// how many variants a story has: only picks you can tell apart count, so per ending only the roles that show up in it
export function variants(s, w = 'earth') { const rs = roles(s), np = places(s, w).length; return ends(s).reduce((n, e) => { const u = uses(s, e); return n + np * rs.reduce((m, r) => m * (u(r) ? s.c[r].length : 1), 1) }, 0) }
// a variant is one index per role, then the place, then the ending
export const varId = (s, v) => s.k + '#' + v.join('.');
export function randVar(s, w = 'earth', seen = () => false) {
  // a role that does not show up in the picked ending keeps pick 0, so the same scene never counts as two variants
  const mk = () => { const ei = Math.floor(Math.random() * ends(s).length), u = uses(s, ends(s)[ei]); return [...roles(s).map(r => u(r) ? Math.floor(Math.random() * s.c[r].length) : 0), Math.floor(Math.random() * places(s, w).length), ei] };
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
    const r = t.match(/^([abcd])[+=>:~]/), to = t.match(/^[abcd]>([abcd])$/);
    if (/^[abcd]~/.test(t) && !POSES.includes(t.slice(2))) bad.push('unknown pose ' + t);
    if (/^p:/.test(t) && !(PROPS[w] || []).includes(t.slice(2).replace(/@-?\d+$/, ''))) bad.push('unknown prop ' + t);
    if (r && !rs.includes(r[1])) bad.push('role ' + r[1] + ' not in the cast: ' + t);
    if (to && !rs.includes(to[1])) bad.push('role ' + to[1] + ' not in the cast: ' + t);
    for (const m of t.matchAll(/\{(\w+)\}/g)) if (!(m[1] === 'at' || m[1] === 'A' || rs.includes(m[1]))) bad.push('unknown {' + m[1] + '} in ' + t);
    if (t.startsWith('fx:') && !FX.includes(t.slice(3)) && !(WFX[w] || []).includes(t.slice(3))) bad.push('unknown effect ' + t);
    if (t.startsWith('v:') && !t.startsWith('v: ') && !(w === 'earth' ? VEH : WVEH[w] || []).includes(t.slice(2))) bad.push('unknown vehicle ' + t);
  }
  for (const r of rs) if (!all.some(t => t[0] === r && /^[abcd][+=>:~]/.test(t) || t.includes('{' + r + '}') || (r === 'a' && t.includes('{A}')) || new RegExp('^[abcd]>' + r + '$').test(t))) bad.push('role ' + r + ' is cast but never used');
  const text = [s.n, ...all, ...rs.flatMap(r => s.c[r])].join(' ');
  if (BANNED.test(text)) bad.push('uses a word about dying: ' + text.match(BANNED)[0]);
  return bad;
}

const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
// play one variant. host: { place(name) → x, ped(x, label, side) → el, move(el, x, speed), off(el), say(el, text, ms),
//   log(text, tone), wait(ms), crowd(n, x) → [els], talk(els, emoji), bye(els), vehicle(kind, x) → Promise<el> (once it has arrived), fx(name), chain(key), W,
//   and if it has them: pose(el, name, ms) → Promise, prop(name, x) → el }
// bound: people already on screen who play a role (a tapped passer-by plays a in an action); they are not removed at the end
export async function play(s, v, host, w = 'earth', bound = {}) {
  const rs = roles(s), pick = {}; rs.forEach((r, i) => pick[r] = s.c[r][v[i]]);
  const at = places(s, w)[v[rs.length]], steps = [...s.s, ...ends(s)[v[rs.length + 1]]];
  const x0 = host.place(at), cast = { ...bound }, made = [], props = [];
  let g = [], car = null;
  const pose = (e, k, ms = 1600) => host.pose && e && e.isConnected ? host.pose(e, k, ms) : Promise.resolve();
  const everyone = () => Object.values(cast).filter(e => e && e.isConnected);
  const fill = t => t.replace(/\{(\w+)\}/g, (_, k) => k === 'at' ? at : k === 'A' ? cap(pick.a || '') : pick[k] || '');
  const spot = r => x0 + SPOT[r];
  const who = r => { if (!cast[r] || !cast[r].isConnected) { cast[r] = host.ped(spot(r), pick[r]); made.push(cast[r]) } return cast[r] };
  try {
    for (const raw of steps) {
      const t = fill(raw), r = raw[0];
      if (/^[abcd]\+/.test(raw) && bound[r] && bound[r].isConnected) await host.move(bound[r], spot(r), 42);
      else if (/^[abcd]\+/.test(raw)) { const side = raw[2] === 'L' ? -1 : raw[2] === 'R' ? 1 : (Math.random() < .5 ? -1 : 1); cast[r] = host.ped(side < 0 ? -30 : host.W + 10, pick[r]); made.push(cast[r]); await host.move(cast[r], spot(r), 42) }
      else if (/^[abcd]=$/.test(raw)) who(r);
      else if (/^[abcd]>off$/.test(raw)) { if (cast[r] && cast[r].isConnected) { await host.off(cast[r]); cast[r] = null } }
      else if (/^[abcd]>/.test(raw)) { const q = raw.slice(2), e = who(r); await host.move(e, !q ? spot(r) : q[0] === '@' ? x0 + +q.slice(1) : (who(q)._x ?? spot(q)) + 22, 42) }
      else if (/^[abcd]~/.test(raw)) await pose(who(r), raw.slice(2), 2000);
      else if (/^[abcd]: /.test(raw)) { const e = who(r); host.say(e, t.slice(3), 2200); if (/!\s*\S*$/.test(t)) pose(e, Math.random() < .5 ? 'wave' : 'point', 1200); await host.wait(1500) }
      else if ('#!+-'.includes(r) && raw[1] === ' ') { host.log(t.slice(2), { '#': '', '!': 'warn', '+': 'good', '-': 'bad' }[r]); if (r === '+' || r === '-') everyone().forEach((e, i) => setTimeout(() => pose(e, r === '+' ? (i % 2 ? 'clap' : 'cheer') : 'shrug', 1400), i * 120)); await host.wait(600) }
      else if (raw === 'p>off') { props.splice(0).forEach(e => e && e.isConnected && host.off(e, true)) }
      else if (raw.startsWith('p:')) { if (host.prop) { const [k, dx] = raw.slice(2).split('@'), e = host.prop(k, x0 + (+dx || 40)); if (e) props.push(e), made.push(e) } await host.wait(700) }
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
  } finally { for (const e of made) if (e && e.isConnected && !Object.values(bound).includes(e)) host.off(e, true) }
}
