// The shared event engine: how every world picks its next event. The worlds keep their own scenes and timing; this
// file only decides which of the events that fit right now gets to run.
//
//   deck      every world draws from a shuffled deck: an event that already ran this round is ten times less likely
//             until 80% of what fits has run, then the round starts over (saved in localStorage 'sv-evdeck')
//   unseen    an event that is not in the Event Book yet is 2.5 times more likely
//   cooldown  an event can say how long its kind of scene (fire, storm...) must rest before another one: cool (ms)
//   rare      an event with rare: 300 runs about once in 300 chances
//   calendar  cal() is the real date in Jakarta, with Ramadan, Lebaran, Imlek, 17 Agustus, the rainy season and more,
//             so an event can ask for "only during Ramadan" or "only in the rainy season"
import { seen } from './book.js';

const KEY = 'sv-evdeck';
const rd = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch { return {} } };
let D = rd(), saveT = 0;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(D)) } catch {} }, 500) };
const cool = {};

// how much more or less likely this event is than its base weight
export function factor(w, k, o = {}) {
  const r = D[w] || [];
  let f = r.includes(k) ? .1 : 1;
  if (!seen(w, k)) f *= 2.5;
  if (o.kind && o.cool && cool[w + ':' + o.kind] > Date.now()) return 0;
  if (o.rare) f /= o.rare;
  return f;
}
// an event ran: put it on this round's pile, start its kind's cooldown, and start a new round once 80% of n ran
export function drawn(w, k, o = {}) {
  const r = D[w] || (D[w] = []);
  if (!r.includes(k)) r.push(k);
  if (o.n && r.length >= Math.ceil(o.n * .8)) D[w] = [k];
  if (o.kind && o.cool) cool[w + ':' + o.kind] = Date.now() + o.cool;
  save();
}
// weighted pick: items [{k, w (base weight), kind, cool, rare}]
export function pick(w, items) {
  const ws = items.map(x => (x.w == null ? 1 : x.w) * factor(w, x.k, x));
  let t = ws.reduce((a, b) => a + b, 0);
  if (!(t > 0)) return null;
  let r = Math.random() * t;
  for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i] }
  return items[items.length - 1];
}

// the calendar itself is its own file, so the page can read it without the Event Book
export { cal } from './calendar.js';
