// Size budget from the rework plan (section 4), checked after `npm run build`. All sizes are gzip bytes.
//   initial   the scripts the home page loads before anything is scrolled: no event work may land here
//   city      the city core (src/scripts/city/), at most 30 kB more than before the event packs
//   pack-*    one event pack (src/scripts/events/packs/pack-*.js), loaded when its world is on screen
//   packs     all packs together
//   season    what every visit loads for the yearly themes: the counting and the calendar (src/scripts/season.js), 11.5 kB
//   seasons/  one theme's pack (src/scripts/seasons/<id>.js) 60 kB, the special days of a quarter (special-q<n>.js) 45 kB;
//             a pack is only downloaded while its theme is on
import fs from 'node:fs';
import zlib from 'node:zlib';

const BUDGET = { initial: 48_000, city: 107_000, 'city-game': 14_000, worlds: 30_000, pack: 45_000, packs: 200_000, season: 11_500, theme: 60_000, special: 45_000 };
const dir = 'dist/_astro';
const gz = f => zlib.gzipSync(fs.readFileSync(f)).length;
const html = fs.readFileSync('dist/index.html', 'utf8');
const initial = [...new Set([...html.matchAll(/(?:src|href)="\/?(_astro\/[^"]+\.js)"/g)].map(m => m[1]))].reduce((a, f) => a + gz('dist/' + f), 0);
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
const by = p => files.filter(f => f.startsWith(p + '.')).reduce((a, f) => a + gz(`${dir}/${f}`), 0);
const packs = files.filter(f => f.startsWith('pack-')).map(f => [f, gz(`${dir}/${f}`)]);
const sdir = 'src/scripts/seasons', themes = fs.existsSync(sdir) ? fs.readdirSync(sdir).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3)) : [];
const rows = [['initial', initial, BUDGET.initial], ['city', by('city'), BUDGET.city], ['city-game', by('city-game'), BUDGET['city-game']], ['worlds', by('worlds'), BUDGET.worlds],
  ['season', by('season') + by('calendar'), BUDGET.season], ...themes.map(n => [`seasons/${n}`, by(n), n.startsWith('special-') ? BUDGET.special : BUDGET.theme]),
  ...packs.map(([f, n]) => [f, n, BUDGET.pack]), ['packs', packs.reduce((a, [, n]) => a + n, 0), BUDGET.packs]];
let bad = 0;
for (const [k, n, max] of rows) { const over = n > max; bad += over; console.log(`${over ? '✗' : '✓'} ${k.padEnd(28)} ${(n / 1000).toFixed(1).padStart(6)} kB of ${(max / 1000).toFixed(0)} kB`) }
if (bad) { console.error(`${bad} over budget`); process.exit(1) }
