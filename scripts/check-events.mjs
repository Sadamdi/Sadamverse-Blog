// Checks every story in the event packs (src/scripts/events/packs/pack-*.js) and counts stories and variants.
//   - each story passes events/story.js check(): known steps, roles, places, effects; no words about dying
//   - keys are unique in their world, and no story takes the name of an event the city already has
//   - every campaign chapter (events/campaigns.js) names a story of its world (or, on Earth, a city event)
//   - prints stories and variants per world and pack (the Event Book counts the same way)
//   - the city actions (pack-acts-*.js, p: 'acts') are counted apart, as "earth actions", with a button label each
//   - variants (events/story.js) count only what can be told apart on screen: per ending, a role counts only if it
//     shows up in the opening or that ending, and in an action the place counts only if the text names it
import fs from 'node:fs';
import { check, variants, KINDS } from '../src/scripts/events/story.js';
import { CAMP } from '../src/scripts/events/campaigns.js';

const dir = 'src/scripts/events/packs';
const files = fs.readdirSync(dir).filter(f => /^pack-.*\.js$/.test(f)).sort();
const city = fs.readFileSync('src/scripts/city/index.js', 'utf8');
const old = new Set([...city.matchAll(/\['([^'\n]{2,60})',(?:\(\)|\(?h|\(h,d\)|async|\(\)=>)/g)].map(m => m[1]));
const keys = {}, tot = {};
let bad = 0;
for (const f of files) {
  const { default: P } = await import('../' + dir + '/' + f);
  const isAct = P.p === 'acts', g = isAct ? 'earth actions' : P.w, w = P.w;
  const seen = keys[g] || (keys[g] = new Set()), t = tot[g] || (tot[g] = { s: 0, v: 0 });
  let s = 0, v = 0;
  for (const st of P.list) {
    const probs = check(st, w);
    if (seen.has(st.k)) probs.push('key used twice in ' + w);
    if (old.has(st.k)) probs.push('the city already has an event called this');
    if (st.kd && !KINDS.includes(st.kd)) probs.push('unknown kind ' + st.kd);
    if (isAct && !(typeof st.n === 'string' && st.n.length >= 3 && st.n.length <= 24)) probs.push('an action needs a button label n of 3 to 24 characters');
    if (isAct && !/^passer-by$/.test((st.c.a || [])[0] || '')) probs.push('role a of an action is the tapped passer-by');
    seen.add(st.k);
    if (probs.length) { bad += probs.length; console.error(`✗ ${f} · ${st.k}: ${probs.join('; ')}`) }
    s++; v += variants(st, w);
  }
  t.s += s; t.v += v;
  console.log(`  ${f.padEnd(24)} ${w.padEnd(6)} ${String(s).padStart(5)} ${isAct ? 'actions' : 'stories'} ${String(v).padStart(7)} variants`);
}
for (const c of CAMP) {
  const miss = c.ch.filter(([w, k]) => !keys[w]?.has(k) && !(w === 'earth' && old.has(k)));
  if (miss.length) { bad += miss.length; console.error(`✗ campaign ${c.id}: no story ${miss.map(([w, k]) => w + '/' + k).join(', ')}`) }
  else console.log(`✓ campaign ${c.id.padEnd(21)} ${String(c.ch.length).padStart(5)} chapters`);
}
for (const [w, t] of Object.entries(tot)) console.log(`✓ ${w.padEnd(30)} ${String(t.s).padStart(5)} ${w.endsWith('actions') ? 'actions' : 'stories'} ${String(t.v).padStart(7)} variants`);
const all = Object.values(tot).reduce((a, t) => [a[0] + t.s, a[1] + t.v], [0, 0]);
console.log(`  ${'all (stories + actions)'.padEnd(30)} ${String(all[0]).padStart(5)} items   ${String(all[1]).padStart(7)} variants`);
if (bad) { console.error(`${bad} problem(s) in the event packs`); process.exit(1) }
