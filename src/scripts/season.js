// Yearly themes. The first half only counts: seasonOf(day) says what a day looks like, plan(season) shares the places
// between the themes. No DOM there, so tests/season.spec.ts runs it in Node. The second half puts it on the page: it
// marks <html>, writes the terminal lines and fills each place from the theme's own pack. See "Seasons" in docs/seasons.md.
import { dayNo, iso, dayAt, now, pretend, calDay, around, imlek } from './events/calendar.js';
import personal from './personal-days.js';

// ---------- the themes, in the order that wins a tie. win(n) lists the windows near day n: [first, peak from, peak to, last];
// a window without a peak is at full strength from start to end
const years = (n, f) => { const y = +iso(n).slice(0, 4); return [y - 1, y, y + 1].map(f) };
const fixed = (a, p, q, b) => n => years(n, y => [a, p, q, b].map(s => s && dayNo(y + '-' + s)));
const feast = (kind, a, p, q, b) => n => around(kind, n).map(d => [d + a, d + p, d + q, d + b]);
const THEMES = {
  lebaran: ['eid al-fitr', '🌙', feast('lebaran', -1, -1, 1, 6)],
  natal: ['christmas', '🎄', fixed('12-18', '12-24', '12-25', '12-31')],
  newyear: ['new year', '🎆', n => years(n, y => [dayNo(y + '-12-28'), dayNo(y + '-12-31'), dayNo(y + 1 + '-01-01'), dayNo(y + 1 + '-01-03')])],
  imlek: ['lunar new year', '🏮', n => imlek(n).map(d => [d - 5, d - 1, d, d + 14])],
  ramadan: ['ramadan', '🌙', n => { const l = around('lebaran', n + 30); return around('ramadan', n).map(a => [a, null, null, Math.min(...l.filter(x => x > a)) - 2]) }],
  adha: ['eid al-adha', '🐄', feast('adha', -1, 0, 0, 3)],
  merdeka: ['independence day', '🇮🇩', fixed('08-10', '08-16', '08-17', '08-20')],
  liburan: ['summer break', '🪁', fixed('06-20', null, null, '07-14')],
  hantu: ['halloween', '👻', fixed('10-25', '10-30', '10-31', '10-31')],
};
export const ORDER = Object.keys(THEMES);
// special days: a sticker, a thing on the desk, a small game, a city scene. The key is the calendar flag (events/calendar.js)
const SPECIAL = {
  nyepi: ['nyepi, day of silence', '🌌'], valentine: ['valentine’s day', '💌'], leap: ['leap day', '🐸'], easter: ['easter', '🥚'], aprilfools: ['april fools', '🃏'],
  songkran: ['songkran', '💦'], earthday: ['earth day', '🌱'], waisak: ['vesak', '🪷'], muharram: ['islamic new year', '🔥'], musicday: ['world music day', '🎹'],
  games: ['summer games', '🏅'], moonlanding: ['moon landing day', '👣'], sysadmin: ['sysadmin day', '🧰'], cat: ['cat day', '🐈'], programmer: ['programmers’ day', '💾'],
  moonfest: ['mid-autumn festival', '🥮'], batik: ['batik day', '🧵'], diwali: ['diwali', '🪔'], sale11: ['11.11', '📦'], sale12: ['12.12', '📦'],
  isra: ['isra mikraj', '🌠'], maulid: ['the prophet’s birthday', '🌙'], goodfriday: ['good friday', '🕯️'], labour: ['labour day', '🛠️'], ascension: ['ascension day', '☁️'], pancasila: ['birth of pancasila', '🌾'],
};
// mini days: a city scene and a name in the terminal
const MINI = Object.fromEntries(Object.entries({
  press: 'national press day', womensday: 'international women’s day', musiknas: 'national music day', pi: 'pi day', water: 'world water day', backup: 'world backup day',
  malang: 'malang’s birthday', spaceflight: 'human spaceflight day', kartini: 'kartini day', book: 'world book day', hardiknas: 'national education day', passday: 'world password day',
  harkitnas: 'national awakening day', environment: 'world environment day', ocean: 'world ocean day', koperasi: 'cooperatives day', emoji: 'world emoji day',
  anak: 'national children’s day', kebaya: 'national kebaya day', friendship: 'day of friendship', hakteknas: 'national technology day', perseid: 'perseid meteor shower', pramuka: 'scouts day',
  linux: 'linux’s birthday', haornas: 'national sports day', peace: 'day of peace', sakti: 'pancasila sanctity day', coffee: 'coffee day', spaceweek: 'world space week', tni: 'armed forces day', ada: 'ada lovelace day',
  santri: 'santri day', sumpah: 'youth pledge day', internet: 'internet day', pahlawan: 'heroes’ day', ayah: 'father’s day', fibonacci: 'fibonacci day', guru: 'teachers’ day', disability: 'day of persons with disabilities',
  geminid: 'geminid meteor shower', ibu: 'mother’s day', galungan: 'galungan', kuningan: 'kuningan', kasada: 'yadnya kasada', privacy: 'data privacy day', womenscience: 'women in science day', stpatrick: 'st. patrick’s day',
  earthhour: 'earth hour', nowruz: 'nowruz', holi: 'holi', film: 'national film day', towel: 'towel day', jakarta: 'jakarta’s birthday', bhayangkara: 'national police day', tanabata: 'tanabata', tani: 'farmers’ day', food: 'world food day',
  listrik: 'national electricity day', muertos: 'día de los muertos', wayang: 'national wayang day', thanksgiving: 'thanksgiving', pohon: 'tree planting day', nusantara: 'nusantara day', hanukkah: 'hanukkah', sunclipse: 'solar eclipse', moonclipse: 'lunar eclipse',
}).map(([k, t]) => [k, [t]]));
const CALM = ['goodfriday', 'sakti', 'pahlawan']; // quiet scenes only, nothing to play with
const HUNG = ['muharram', 'moonfest']; // special days that also hang something on the cable, when no big theme is there
export const nameOf = id => (THEMES[id] || SPECIAL[id] || MINI[id] || [id])[0];
export const iconOf = id => (THEMES[id] || SPECIAL[id] || [0, '📅'])[1];
export const MINIS = Object.keys(MINI), SPECIALS = Object.keys(SPECIAL);
export const known = id => !!(THEMES[id] || SPECIAL[id] || MINI[id]);

// pairs with a game of their own
const COMBOS = [['natal', 'newyear'], ['imlek', 'ramadan'], ['lebaran', 'imlek'], ['ramadan', 'natal'], ['ramadan', 'newyear'], ['hantu', 'diwali'], ['merdeka', 'perseid'], ['easter', 'aprilfools']];

const round = x => Math.round(x * 1e6) / 1e6;
const strengthOn = (n, [a, p, q, b]) => n < a || n > b ? 0 : p == null || (n >= p && n <= q) ? 1 : round(n < p ? .2 + .8 * (n - a) / (p - a) : 1 - .8 * (n - q) / (b - q));
const windowOf = (id, n) => THEMES[id] && THEMES[id][2](n).find(w => n >= w[0] && n <= w[3]);

// what one day looks like. day: 'YYYY-MM-DD', a day number, or nothing for today in Jakarta
//   main, second   theme ids or null; share is main's part of the two (1 when it is alone), strength is main's own
//   guests         themes past the first two: one sticker, and their game
//   special, mini  lists, because two small days can meet; personal: names from personal-days.js
//   quiet          'full' on Nyepi, 'calm' on a day of remembrance, or null
//   combos         ids of the pairs of this day that have their own game, like 'natal+newyear'
export function seasonOf(day = dayAt(now())) {
  const n = typeof day === 'string' ? dayNo(day) : day, c = calDay(n), date = iso(n);
  const on = ORDER.map(id => { const w = windowOf(id, n); return { id, k: w ? strengthOn(n, w) : 0 } }).filter(x => x.k > 0).sort((a, b) => b.k - a.k); // the sort is stable, so ORDER settles a tie
  const [a, b] = on, special = Object.keys(SPECIAL).filter(k => c[k]), mini = Object.keys(MINI).filter(k => c[k]);
  const has = new Set([a && a.id, b && b.id, ...special, ...mini]);
  return {
    date, main: a ? a.id : null, second: b ? b.id : null, share: a ? (b ? round(a.k / (a.k + b.k)) : 1) : 0, strength: a ? a.k : 0, guests: on.slice(2).map(x => x.id), special, mini,
    personal: personal.filter(([d]) => d === date || d === date.slice(5)).map(x => x[1]),
    quiet: c.nyepi ? 'full' : [...special, ...mini].some(k => CALM.includes(k)) ? 'calm' : null,
    combos: COMBOS.filter(([x, y]) => has.has(x) && has.has(y)).map(p => p.join('+')),
  };
}
// one theme, special or mini day alone at full strength: the settings menu and #season-<id>
export const only = id => ({
  date: iso(dayAt(now())), main: THEMES[id] ? id : null, second: null, share: THEMES[id] ? 1 : 0, strength: THEMES[id] ? 1 : 0, guests: [], special: SPECIAL[id] ? [id] : [], mini: MINI[id] ? [id] : [],
  personal: [], quiet: id === 'nyepi' ? 'full' : CALM.includes(id) ? 'calm' : null, combos: [],
});
export const NONE = { date: '', main: null, second: null, share: 0, strength: 0, guests: [], special: [], mini: [], personal: [], quiet: null, combos: [] };
// whole percents that always add up to 100: [63, 37]
export const percent = s => { const p = Math.round(s.share * 100); return [p, s.second ? 100 - p : 0] };

// the same day always gives the same numbers, so a reload never moves the decorations
export function seeded(date) {
  let h = 2166136261; for (const c of String(date)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
}
// n places for two themes by share, spread evenly: 16 places at 75% give 12 and 4, never 12 in a row
export function deal(n, s) {
  const k = s.second ? Math.round(n * (1 - s.share)) : 0, out = Array(n).fill(s.main), off = Math.floor(seeded(s.date)() * (n / (k || 1)));
  for (let i = 0; i < k; i++) out[Math.floor(i * n / k) + off] = s.second;
  return out;
}

// ---------- which theme fills which place. Every pack uses these same names, so two themes on one day need no code of their own
export const SLOTS = ['cable', 'stickers', 'desk', 'monitor', 'terminal', 'timeline', 'carousel', 'contact', 'player', 'playground', 'sky', 'street', 'people', 'pad', 'moon', 'mars', 'toyPage', 'toyCity'];
export const COUNT = { cable: 16, stickers: 6, street: 12, people: 20 }; // the places that are shared out; people is a pattern of 20 that repeats
// how much a theme that is alone shows: 1 a hint, 2 more, 3 everything. Two themes together always show everything
export const levelOf = s => !s.main ? 0 : s.second ? 3 : s.strength < .4 ? 1 : s.strength <= .8 ? 2 : 3;
export function plan(s) {
  const P = Object.fromEntries(SLOTS.map(k => [k, []])), L = levelOf(s), full = s.quiet === 'full';
  const main = full ? null : s.main, toys = full ? s.special.filter(k => k === 'nyepi') : [...new Set([s.main, s.second, ...s.guests, ...s.special.filter(k => !CALM.includes(k)), ...s.combos])].filter(Boolean);
  P.toyPage = toys; P.toyCity = toys;
  P.level = full ? 0 : L; P.peak = !full && L === 3 && s.strength > .8;
  P.lines = []; // what the terminal says
  if (main) {
    const stick = deal(COUNT.stickers, s), thin = (l, keep) => l.map((x, i) => keep(i) ? x : null);
    P.cable = deal(COUNT.cable, s); P.stickers = L === 3 ? stick : thin(stick, i => i < 2); P.street = L === 3 ? deal(COUNT.street, s) : thin(deal(COUNT.street, s), i => i % 2 === 0);
    if (L >= 2) { P.playground = P.moon = P.mars = [main]; P.people = deal(COUNT.people, s); P.desk = [main, s.second].filter(Boolean); P.terminal = [main, s.second].filter(Boolean); P.timeline = [main] }
    if (L === 3) for (const k of ['monitor', 'carousel', 'contact', 'player', 'sky', 'pad']) P[k] = [main];
    if (s.combos.includes('natal+newyear')) P.monitor = ['newyear']; // the monitor counts down from 28 December, whichever is stronger
    if (L >= 2) P.lines.push('season: ' + (s.second ? percent(s).map((p, i) => `${nameOf(i ? s.second : main)} ${p}%`).join(' + ') : nameOf(main)));
  }
  const small = full ? s.special.filter(k => k === 'nyepi') : s.special;
  if (!full) {
    // a guest and a special day each take one sticker, from the last one up; a special day also dresses one person in five
    [...s.guests, ...small].forEach((id, i) => { if (!P.stickers.length) P.stickers = Array(COUNT.stickers).fill(null); P.stickers[COUNT.stickers - 1 - i] = id });
    if (small.length) { if (!P.people.length) P.people = Array(COUNT.people).fill(null); for (let i = 0; i < COUNT.people; i += 5) P.people[i + 2] = small[(i / 5) % small.length] }
    if (!main && small.length) P.desk = P.playground = [small[0]];
    for (const k of HUNG) if (!main && small.includes(k)) P.cable = Array(COUNT.cable).fill(k);
  }
  const names = [...[...small, ...(full ? [] : s.mini)].map(nameOf), ...s.personal];
  if (names.length) P.lines.push('today: ' + names.join(', '));
  return P;
}

// ---------- stamps: finishing a theme's game while it is on gives a stamp with its year; both games of a shared day give one for the pair
// a season keeps one year even when it runs over New Year: the year it starts in, and for new year the one it welcomes
export function stampsFor(id, s) {
  if (!s.main && !s.special.length) return null;
  const n = dayNo(s.date), y = s.date.slice(0, 4), start = k => iso(windowOf(k, n)[0]);
  if (s.special.includes(id)) return { own: `${id}-${y}`, pair: null };
  if (![s.main, s.second, ...s.guests].includes(id)) return null;
  const own = `${id}-${id === 'newyear' ? iso(windowOf(id, n)[2]).slice(0, 4) : start(id).slice(0, 4)}`;
  const pair = s.second && (id === s.main || id === s.second) ? [s.main, s.second].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)) : null;
  return { own, pair: pair && `${pair.join('+')}-${pair.map(start).sort()[1].slice(0, 4)}` };
}

// ---------- editions: every big theme has five or six looks (season-looks.js), and every special day five lighter ones (season-days.js). A device draws a number once, and the year does the
// rest: another look every year, none of them twice before all have been, and two devices usually differ. A season keeps its look
// over New Year. The visitor may pick another one, for that season only (year 0 keeps a pick for good, which the tests use)
export const EDITIONS = { lebaran: 6, natal: 6, newyear: 6, imlek: 6, ramadan: 6, adha: 5, merdeka: 6, liburan: 6, hantu: 6, ...Object.fromEntries(SPECIALS.map(k => [k, 5])) };
const EKEY = 'sv-ed';
export const startYear = (id, date) => { const w = windowOf(id, dayNo(date)); return +(w ? iso(w[0]) : date).slice(0, 4) };
export const editionFor = (id, date, n) => 1 + (n + startYear(id, date)) % EDITIONS[id];
const own = () => { const e = read(EKEY, {}); if (!Number.isInteger(e.n)) { e.n = Math.floor(Math.random() * 60); write(EKEY, e); if (read(EKEY, {}).n !== e.n) e.n = 0 } return e };
function editionsOf(s, v) {
  const e = own(), asked = +(v.match(/^[a-z]+\d*-(\d)$/) || [])[1];
  return Object.fromEntries([s.main, s.second, ...s.guests, ...s.special].filter(Boolean).map(id => { const p = (e.pick || {})[id]; return [id, asked || (p && (!p[0] || p[0] === startYear(id, s.date)) ? p[1] : editionFor(id, s.date, e.n))] }));
}
export function pickLook(id, n) {
  if (/^[a-z]/.test(cur.preview)) return go(`#season-${id}-${n}`);
  const e = own(); e.pick = { ...e.pick, [id]: [startYear(id, cur.season.date), n] }; write(EKEY, e); refresh();
}

// ==================== the page ====================
// the packs, each its own chunk, downloaded only while its theme is on. A big theme is seasons/<id>.js, the special days
// of one quarter share seasons/special-q<n>.js, and pairs share seasons/pairs-<n>.js. Each resolves to { slots: { cable(ctx) {}, … } };
// a slot function draws its part and returns a function that takes it away again.
const pack = m => m.default, q1 = k => () => import('./seasons/special-q1.js').then(m => m.default[k]), q2 = k => () => import('./seasons/special-q2.js').then(m => m.default[k]), q3 = k => () => import('./seasons/special-q3.js').then(m => m.default[k]), q4 = k => () => import('./seasons/special-q4.js').then(m => m.default[k]), red = k => () => import('./seasons/special-holidays.js').then(m => m.default[k]),
  pair = k => () => import('./seasons/pairs-lunar.js').then(m => m.default[k]), fall = k => () => import('./seasons/pairs-autumn.js').then(m => m.default[k]), dec = k => () => import('./seasons/pairs-december.js').then(m => m.default[k]);
const PACKS = {
  natal: () => import('./seasons/natal.js').then(pack),
  newyear: () => import('./seasons/newyear.js').then(pack),
  imlek: () => import('./seasons/imlek.js').then(pack),
  ramadan: () => import('./seasons/ramadan.js').then(pack),
  lebaran: () => import('./seasons/lebaran.js').then(pack),
  adha: () => import('./seasons/adha.js').then(pack),
  liburan: () => import('./seasons/liburan.js').then(pack),
  merdeka: () => import('./seasons/merdeka.js').then(pack),
  hantu: () => import('./seasons/hantu.js').then(pack),
  ...Object.fromEntries([...['valentine', 'leap', 'nyepi', 'easter'].map(k => [k, q1(k)]), ...['aprilfools', 'songkran', 'earthday', 'waisak', 'muharram', 'musicday'].map(k => [k, q2(k)]), ...['games', 'moonlanding', 'sysadmin', 'cat', 'programmer', 'moonfest'].map(k => [k, q3(k)]), ...['batik', 'diwali', 'sale11', 'sale12'].map(k => [k, q4(k)]), ...['isra', 'maulid', 'goodfriday', 'labour', 'ascension', 'pancasila'].map(k => [k, red(k)])]),
  ...Object.fromEntries(['imlek+ramadan', 'lebaran+imlek', 'ramadan+natal'].map(k => [k, pair(k)])), ...Object.fromEntries(['merdeka+perseid', 'hantu+diwali'].map(k => [k, fall(k)])), 'natal+newyear': dec('natal+newyear'),
};
const KEY = 'sv-season', SKEY = 'sv-stamps';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const subs = new Set();
export const onSeason = f => { subs.add(f); return () => subs.delete(f) };
let cur = { season: NONE, plan: plan(NONE), preview: '', ed: {} }, opt = {}, city = null, timer = 0, running = false, extra = false;
export const current = () => cur;

// the visitor's choice: auto, off, or one theme
export const choices = () => ['auto', 'off', ...ORDER.filter(id => PACKS[id])];
export const choice = () => { const c = read(KEY, 'auto'); return choices().includes(c) ? c : 'auto' };
export function choose(c) { write(KEY, c); refresh() }

// #season-natal shows one theme, #season-2027-12-28 the whole site as on that day
export function previewOf(hash) {
  const v = (hash.match(/^#season-([\w-]+)$/) || [])[1];
  if (!v) return '';
  if (/^\d{4}-\d\d-\d\d$/.test(v)) return Number.isFinite(dayNo(v)) && iso(dayNo(v)) === v ? v : '';
  const [, id, n] = v.match(/^([a-z]+\d*)-([1-9])$/) || []; if (id) return EDITIONS[id] >= n ? v : ''; // #season-natal-3: its third edition
  return known(v) ? v : '';
}

// ---- stamps
export const stamps = () => Object.entries(read(SKEY, {}).got || {}).sort((a, b) => a[1] - b[1]).map(([k]) => {
  const i = k.lastIndexOf('-'), ids = k.slice(0, i).split('+'); return { id: k, icon: ids.map(iconOf).join(''), text: `${ids.map(nameOf).join(' + ')} ${k.slice(i + 1)}` } });
// a game was finished: returns the new stamps (a preview, or a theme picked out of its season, gives none)
export function finish(id) {
  if (cur.preview) return [];
  const f = stampsFor(id, seasonOf()); if (!f) return [];
  const b = Object.assign({ got: {}, half: {} }, read(SKEY, {})), add = [];
  const give = k => { if (!b.got[k]) { b.got[k] = Date.now(); add.push(k) } };
  give(f.own);
  const n = cur.ed[id], a = (b.alb ||= {})[id] ||= []; if (n && !a.includes(n)) a.push(n); // the album: the looks whose game was finished
  if (f.pair) { const h = b.half[f.pair] || (b.half[f.pair] = []); if (!h.includes(id)) h.push(id); if (h.length > 1) { give(f.pair); delete b.half[f.pair] } }
  write(SKEY, b); if (add.length) subs.forEach(fn => fn(cur));
  return stamps().filter(s => add.includes(s.id));
}

export const album = id => (read(SKEY, {}).alb || {})[id] || [];

// ---- places on the page. A pack fills its place when the visitor gets near it; after a change of day the old decoration
// stays until its place is off screen, so nothing jumps (New Year's midnight is the exception)
const AT = { cable: '#work', desk: '#top', monitor: '#top', terminal: '#stats', timeline: '#resume', carousel: '#more', contact: '#contact', player: '#mpPill', playground: '#playground', toyPage: 'body' };
const units = new Map();
const io = typeof IntersectionObserver === 'function' && new IntersectionObserver(es => es.forEach(e => { for (const u of units.values()) if (u.el === e.target) { u.near = e.isIntersecting; settle(u) } }), { rootMargin: '400px 0px' });
function unit(key, slot, el, ids, i, own) {
  let u = units.get(key);
  if (!el) return;
  if (!u) { if (!ids.length && !own) return; units.set(key, u = { key, slot, el, i, near: [...units.values()].some(x => x.el === el && x.near), /* an element that is watched already isn't reported again */ have: '', offs: [], run: 0 }); io.observe(el) }
  u.ids = ids; u.own = own; u.want = ids.length || own ? [cur.plan.level, ids, own || '', cur.season.date, ids.map(k => cur.ed[k])].join('|') : '';
  settle(u);
}
const clear = u => { u.run++; u.offs.splice(0).forEach(f => { try { f() } catch {} }); u.have = '' };
async function settle(u, force) {
  if (u.want === u.have) return;
  if (u.have && (force || !u.near)) clear(u);
  if (u.have || !u.want || !u.near) return;
  u.have = u.want; const run = ++u.run, { season, plan: p, preview, ed } = cur;
  if (u.own) u.offs.push(lines(u.own));
  // in the 3D room itself a theme does a lot more than beside its picture on the page
  const room = u.slot === 'playground' && opt.page === 'playground' ? await import('./season-rooms.js').catch(() => null) : null; if (run !== u.run) return;
  for (const id of new Set(u.ids.filter(k => k && PACKS[k]))) {
    let pack, look = null; try { [pack, look] = await Promise.all([PACKS[id](), ed[id] > 1 ? import('./season-looks.js').then(m => m.lookOf(id, ed[id], +season.date.slice(0, 4))) : null]) } catch { continue }
    if (run !== u.run) return;
    const f = pack.slots && pack.slots[u.slot]; if (!f && !room) continue;
    const ctx = { el: u.el, id, i: u.i, season, plan: p, preview, edition: ed[id] || 1, look, city, reduce: !!opt.reduce, first: u.ids[0] === id, mine: u.ids.map((k, j) => k === id ? j : -1).filter(j => j >= 0), random: seeded(season.date + u.key + id + (SPECIAL[id] && ed[id] > 1 ? ed[id] : '')), finish: () => finish(id) };
    for (const off of [f && f(ctx), room && room.default(ctx, pack)]) if (typeof off === 'function') u.offs.push(off);
  }
}
function fill(force) {
  const P = cur.plan, q = s => document.querySelector(s);
  for (const [slot, sel] of Object.entries(AT)) unit(slot, slot, q(opt.page === 'playground' && slot === 'playground' ? 'body' : sel), P[slot], 0, slot === 'terminal' && P.lines.join('\n'));
  document.querySelectorAll('.stkh').forEach((el, i) => unit('stickers:' + i, 'stickers', el, P.stickers[i] ? [P.stickers[i]] : [], i));
  if (city) for (const slot of ['sky', 'street', 'people', 'pad', 'moon', 'mars', 'toyCity']) unit(slot, slot, q('.ft'), P[slot]);
  if (force) for (const u of units.values()) settle(u, true);
}
// city-game.js calls this once the footer city runs; its places are filled from then on
export function cityReady(c) { city = c; fill() }

// ---- the terminal: '# season: christmas 75% + new year 25%' under the numbers
function lines(text) {
  const last = document.querySelector('#stats .cmd.last');
  const ps = text.split('\n').map(t => { const p = document.createElement('p'); p.className = 'cmd sz-l'; p.textContent = '# ' + t; if (last) last.before(p); return p });
  return () => ps.forEach(p => p.remove());
}
// ---- the preview's label, with a day back and a day on. It only exists on a #season- address
function label() {
  let b = document.getElementById('szP'); const v = cur.preview;
  if (!v) { if (b) b.remove(); return }
  if (!b) {
    b = document.createElement('div'); b.id = 'szP'; b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'season preview');
    b.innerHTML = '<button type="button" aria-label="one day back">‹</button><span aria-live="polite"></span><button type="button" aria-label="one day on">›</button><button type="button" aria-label="close the preview">✕</button>';
    b.addEventListener('click', e => { const k = [...b.querySelectorAll('button')].indexOf(e.target.closest('button')); if (k === 2) go(''); else if (k >= 0) go('#season-' + iso(dayNo(cur.season.date) + (k ? 1 : -1))) });
    document.body.append(b);
  }
  const s = cur.season, day = /^\d/.test(v), d = new Date(s.date + 'T00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
  const th = s.second ? percent(s).map((p, i) => `${nameOf(i ? s.second : s.main)} ${p}%`).join(' + ') : s.main ? nameOf(s.main) + (day ? ` · strength ${+s.strength.toFixed(2)}` : '') : '';
  b.querySelectorAll('button').forEach((x, i) => { if (i < 2) x.hidden = !day });
  b.querySelector('span').textContent = [day ? d : 'preview', th, s.guests.length && 'guest ' + s.guests.map(nameOf).join(', '), ...[...s.special, ...s.mini].map(nameOf), ...s.personal].filter(Boolean).join(' · ') + (s.main || s.special.length || s.mini.length || s.personal.length ? '' : ' · no season');
}
const go = h => { history.replaceState(history.state, '', location.pathname + location.search + h); refresh() };

// ---- work out what today is and show it; called at the start, at midnight in Jakarta, when the tab comes back and when the choice changes
// what the page should show now: [season, preview]
function today() {
  const v = previewOf(location.hash), day = /^\d/.test(v), c = choice();
  pretend(day ? v : null);
  return [v ? (day ? seasonOf(v) : only(v.replace(/-\d$/, ''))) : c === 'off' ? NONE : c === 'auto' ? seasonOf() : only(c), v];
}
// the arrival animation plays before anything else is ready, so main.js asks what today is
export function introToday() { const [s, v] = today(); return { season: s, ed: editionsOf(s, v) } }
// on screen, a midnight change waits until each place is out of view; anything the visitor picked shows at once
export function refresh(gentle) {
  const was = cur, [s, v] = today(), ed = editionsOf(s, v);
  clearTimeout(timer); timer = setTimeout(() => refresh(true), Math.min(864e5 - (Date.now() + 7 * 36e5) % 864e5 + 50, 36e5)); // midnight, and at least once an hour: a sleeping laptop loses timers
  if (running && JSON.stringify([s, v, ed]) === JSON.stringify([was.season, was.preview, was.ed])) return;
  running = true; cur = { season: s, plan: plan(s), preview: v, ed };
  const d = document.documentElement.dataset, set = (k, x) => { if (x) d[k] = x; else delete d[k] };
  set('season', s.main); set('season-2', s.second); set('quiet', s.quiet);
  try { sessionStorage.setItem('sv-quiet', s.quiet || '') } catch {} // the music player reads it: on Nyepi nothing starts by itself
  label(); fill(!gentle || (s.date.endsWith('-01-01') && s.main === 'newyear'));
  subs.forEach(f => f(cur));
  // the menu in the bar and what drifts through the page come last, and only while there is something to show
  const more = () => import('./season-menu.js').then(m => { extra = true; m.default(cur, opt) }).catch(() => {});
  if (opt.page !== 'playground' && (extra || s.main || s.special.length)) extra || !window.requestIdleCallback ? more() : requestIdleCallback(more, { timeout: 2500 }); // once it is there it answers at once, also on a busy page
}

const CSS = `.term .sz-l{color:#8a9894}
#szP{position:fixed;z-index:70;left:0;right:0;width:max-content;margin:auto;top:max(64px,calc(env(safe-area-inset-top) + 64px));display:flex;align-items:center;gap:4px;max-width:calc(100vw - 24px);padding:4px;border:1px solid #26302e;border-radius:12px;background:#0b0d0d;color:#d6dcda;font:600 12px/1.4 var(--mono)}
#szP span{padding:0 6px;min-width:0}#szP button{flex:none;width:40px;height:40px;border:0;border-radius:8px;background:#18201f;color:inherit;font:inherit;font-size:16px;cursor:pointer}#szP button[hidden]{display:none}#szP button:focus-visible{outline:2px solid #2dd4bf}`;
export default function start(o = {}) {
  opt = o; if (document.getElementById('sz-css')) return;
  const s = document.createElement('style'); s.id = 'sz-css'; s.textContent = CSS; document.head.append(s);
  // tests add a pack of their own through this; it only exists on a preview address
  if (previewOf(location.hash)) window.__season = { add: (id, slots) => { PACKS[id] = async () => ({ slots }); units.forEach(clear); fill() }, current, finish };
  refresh();
  addEventListener('hashchange', () => refresh()); addEventListener('storage', e => { if (e.key === KEY) refresh() });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(true) });
}
