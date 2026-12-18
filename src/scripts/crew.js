// Named crews for the Moon and Mars flights. Every Silver Line (Moon) or Red Line (Mars) flight from the city picks a
// new crew, and that same crew is the one you play on the Moon or on Mars: you are the commander, the others run the
// base and talk to you. Kept with the worlds in localStorage 'city-worlds' as {crew:{moon:[…],mars:[…]}, flown:[…]}.
// The city (city/index.js) and the worlds (worlds/*.js) both read this file.
const NAMES = ['Rina', 'Bayu', 'Sora', 'Dimas', 'Laila', 'Arga', 'Nadia', 'Kenji', 'Maya', 'Tomas', 'Ayu', 'Raka',
  'Ines', 'Yusuf', 'Mira', 'Leo', 'Dewi', 'Hana', 'Omar', 'Sari', 'Elio', 'Putri', 'Jonas', 'Wulan'];
export const ROLES = { moon: ['commander', 'pilot', 'engineer'], mars: ['commander', 'pilot', 'botanist', 'engineer'] };
const KEY = 'city-worlds';

const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') } catch { return {} } };
const ok = (c, w) => Array.isArray(c) && c.length === ROLES[w].length && c.every(n => typeof n === 'string' && NAMES.includes(n));

// the crew that flew last to a world (or a fixed first crew for a world opened before crews had names)
export function crewOf(w, ws = read()) {
  const c = ws.crew && ws.crew[w];
  if (ok(c, w)) return c.slice();
  return w === 'moon' ? ['Rina', 'Bayu', 'Sora'] : ['Dimas', 'Laila', 'Kenji', 'Maya'];
}

// pick a new crew for the next flight: nobody who is on the other world right now, and as few repeats as possible
export function newCrew(w, ws = read()) {
  const other = crewOf(w === 'moon' ? 'mars' : 'moon', ws), last = crewOf(w, ws);
  const pool = NAMES.filter(n => !other.includes(n)).sort(() => Math.random() - .5);
  const fresh = pool.filter(n => !last.includes(n)), c = fresh.concat(pool.filter(n => last.includes(n))).slice(0, ROLES[w].length);
  return c;
}

// save a crew for a world, and add it to the list of crews that flew (the museum's crew wall shows the latest)
export function setCrew(w, c, ws) {
  const s = Object.assign(read(), ws || {});
  s.crew = Object.assign({}, s.crew, { [w]: c });
  s.flown = (Array.isArray(s.flown) ? s.flown : []).concat([{ w, c }]).slice(-8);
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {}
  return s;
}
export const flown = (ws = read()) => (Array.isArray(ws.flown) ? ws.flown : []).filter(f => f && ROLES[f.w] && ok(f.c, f.w));

// "commander Rina, pilot Bayu and engineer Sora"
export function crewLine(w, c, roles = true) {
  const p = c.map((n, i) => roles ? `${ROLES[w][i]} ${n}` : n);
  return p.length > 1 ? p.slice(0, -1).join(', ') + ' and ' + p[p.length - 1] : p[0];
}
