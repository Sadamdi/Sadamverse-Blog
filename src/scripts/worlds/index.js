// The Moon and Mars worlds. city-game.js imports this file the first time the visitor switches worlds, so a visitor
// who only reads the portfolio never downloads it. It draws over the footer city's frame (.site) and pauses the city
// while a world is open; the city goes on where it was when the visitor comes back.
import './worlds.css';
import ride from './ride.js';
import scene from './scene.js';
import moon from './moon.js';
import mars from './mars.js';
import stories from './stories.js';
import { crewOf } from '../crew.js';

const RKEY = 'city-ride'; // {seen:{moon:1,mars:1}, mode:'short'|'full'|'skip'}
export const readWorlds = () => { try { return Object.assign({ moon: 0, mars: 0 }, JSON.parse(localStorage.getItem('city-worlds') || '{}')) } catch { return { moon: 0, mars: 0 } } };
export const rideMode = (m) => { let r = {}; try { r = JSON.parse(localStorage.getItem(RKEY) || '{}') } catch {} if (m) { r.mode = m; try { localStorage.setItem(RKEY, JSON.stringify(r)) } catch {} } return r };

export default function worlds({ ft, C, reduce, onChange }) {
  const site = ft.querySelector('.site');
  let cur = 'city', busy = false, wrap = null, sc = null, ms = null, st = null, th = null;
  const emit = () => onChange && onChange(cur);
  // phones give a world a taller frame (worlds.css), which moves the page's bottom; keep the frame in view while it grows
  const keep = () => { if (innerWidth > 860) return; const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 140; if (!atEnd) return;
    let n = 0; const f = () => { scrollTo({ top: document.documentElement.scrollHeight }); if (++n < 10) setTimeout(f, 100) }; f() };

  async function go(to) {
    if (busy || to === cur) return false;
    const ws = readWorlds();
    if (to !== 'city' && !ws[to]) return false;
    busy = true; const from = cur;
    const r = rideMode(), seen = r.seen || {};
    // the first trip to a world plays in full; after that the visitor's choice (short by default)
    let mode = to === 'city' ? (r.mode || 'short') : seen[to] ? (r.mode || 'short') : 'full';
    if (mode === 'skip') mode = 'fade';
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'wl-w'; site.appendChild(wrap) }
    if (from === 'city') { if (C.zoom() > 1) C.zoom(1); C.pause(true); ft.classList.add('inw'); document.documentElement.classList.add('wl-in'); keep() }
    try { await ride(wrap, { from, to, mode, reduce }) } catch (e) { console.warn('ride', e) }
    if (th) { th.destroy(); th = null }
    if (st) { st.destroy(); st = null }
    if (ms) { ms.destroy(); ms = null }
    if (sc) { sc.destroy(); sc = null }
    if (to === 'city') { wrap.remove(); wrap = null; ft.classList.remove('inw'); document.documentElement.classList.remove('wl-in'); keep(); C.pause(false); C.log(from === 'city' ? '🏙️ back in Sadamverse' : `🏙️ back in Sadamverse · ${crewOf(from).join(', ')} are home`) }
    else {
      sc = scene(wrap, { w: to, worlds: ws, onBack: () => go('city') });
      // both worlds can be walked: a mission (moon.js: 7 days, mars.js: 10 sols) or a free walk
      ms = (to === 'moon' ? moon : mars)(sc, { ft, worlds: ws, reduce, home: () => go('city') });
      // the crew's small scenes from the world's event pack (stories.js), between the mission's own events
      st = stories(sc, { ft, reduce, n: ws[to] });
      // the yearly theme's things to look at and play with, its own chunk
      const here = ms; import('../season-worlds.js').then(m => { if (ms === here) th = m.default(sc, here.P, { reduce }) }).catch(() => {});
      if (!seen[to]) { seen[to] = 1; r.seen = seen; try { localStorage.setItem(RKEY, JSON.stringify(r)) } catch {} }
    }
    cur = to; busy = false; emit(); return true;
  }
  return { go, cur: () => cur, busy: () => busy };
}
