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

// ---------- the real calendar in Jakarta (UTC+7, no daylight saving)
// Ramadan, Idulfitri (Lebaran), Iduladha and Imlek move every year; these are the Indonesian government dates.
const RAMADAN = { 2026: ['02-18', '03-19'], 2027: ['02-08', '03-09'], 2028: ['01-28', '02-25'], 2029: ['01-16', '02-13'], 2030: ['01-06', '02-04'] };
const LEBARAN = { 2026: '03-20', 2027: '03-10', 2028: '02-26', 2029: '02-14', 2030: '02-05' };
const ADHA = { 2026: '05-27', 2027: '05-16', 2028: '05-05', 2029: '04-24', 2030: '04-13' };
const IMLEK = { 2026: '02-17', 2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03' };
const md = (m, d) => String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
const near = (a, b, from, to) => { if (!b) return false; const x = Date.UTC(2000, +a.slice(0, 2) - 1, +a.slice(3)), y = Date.UTC(2000, +b.slice(0, 2) - 1, +b.slice(3)), d = (x - y) / 864e5; return d >= from && d <= to };
export function cal(t = Date.now()) {
  const z = new Date(t + 7 * 36e5), y = z.getUTCFullYear(), m = z.getUTCMonth() + 1, d = z.getUTCDate(), s = md(m, d), rm = RAMADAN[y];
  const c = { y, m, d, dow: z.getUTCDay(), h: z.getUTCHours(), s };
  c.ramadan = !!rm && s >= rm[0] && s <= rm[1];
  c.takbiran = near(s, LEBARAN[y], -1, -1);
  c.mudik = near(s, LEBARAN[y], -7, -2);
  c.lebaran = near(s, LEBARAN[y], 0, 6);
  c.adha = near(s, ADHA[y], 0, 3);
  c.imlek = near(s, IMLEK[y], -1, 14); // through Cap Go Meh
  c.merdeka = m === 8 && d >= 10 && d <= 20; // lomba week around 17 Agustus
  c.sumpah = s === '10-28';
  c.kartini = s === '04-21';
  c.natal = m === 12 && d >= 24 && d <= 26;
  c.newyear = s >= '12-31' || s <= '01-01';
  c.geminid = m === 12 && d >= 12 && d <= 15;
  c.perseid = m === 8 && d >= 11 && d <= 13;
  c.rainy = m >= 11 || m <= 3;
  c.dry = m >= 6 && m <= 9;
  c.school = !(m === 7 && d <= 14) && !(m === 12 && d >= 20) && !c.lebaran;
  c.holiday = !c.school; // school break
  c.payday = d >= 25 || d <= 2; // gajian
  c.jumat = c.dow === 5;
  c.senin = c.dow === 1;
  c.ibu = s === '12-22'; // Hari Ibu
  c.guru = s === '11-25'; // Hari Guru
  c.pahlawan = s === '11-10'; // Hari Pahlawan
  c.batik = s === '10-02'; // Hari Batik
  c.anak = s === '07-23'; // Hari Anak
  c.valentine = s === '02-14';
  c.harbolnas = s === '12-12' || s === '11-11'; // big online sale days
  c.graduation = m === 6;
  c.newterm = m === 7 && d >= 13;
  c.exams = (m === 6 || m === 12) && d <= 14;
  c.durian = m === 12 || m <= 2;
  c.mango = m >= 9 && m <= 11;
  return c;
}
