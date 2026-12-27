// Writes agents/knowledge/map.md: every file of the project with what it is for, the keys kept in the browser, the page's own events, the
// tests and the commands. It reads the comment at the top of each file, so a new file is in it as soon as it says what it does.
//
// Only files that git knows are in it: git add a new one first. Whatever else lies in the folder belongs to the owner and stays out.
//
//   node agents/tools/map.mjs            write it
//   node agents/tools/map.mjs --check    is it up to date? (exit code 1 if not, or if a file doesn't say what it is for)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { args, fail } from './lib.mjs';

const OUTF = 'agents/knowledge/map.md', read = f => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const files = [...new Set(execFileSync('git', ['ls-files'], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n').filter(f => f && fs.existsSync(f)))].sort();
// files that can't say it themselves
const SAY = {
  'src/pages/index.astro': 'The home page: puts the sections together', 'src/layouts/Base.astro': 'Head, fonts, share tags and the scripts every page needs', 'src/styles/site.css': 'All CSS of the home page, the city, the Moon and Mars. One namespace for class names and keyframes',
  'src/components/Contact.astro': 'Contact: form, links, the mailbox', 'src/components/Curtain.astro': 'The curtain to and from the playground', 'src/components/CvViewer.astro': 'The CV as a letter that comes out of an envelope', 'src/components/Footer.astro': 'The footer with the city and its buttons',
  'src/components/Hero.astro': 'Hero: the 3D desk, the name, the first links', 'src/components/Intro.astro': 'The arrival animation and the reload bar (markup and the script that decides who gets which)', 'src/components/MusicPlayer.astro': 'The music player', 'src/components/Nav.astro': 'The bar at the top and the dock at the side',
  'src/components/PlaygroundTeaser.astro': 'The door to the 3D room', 'src/components/Projects.astro': 'All projects: search, filters, cards and the details dialog', 'src/components/Resume.astro': 'Timeline of work, study and organisations', 'src/components/Skills.astro': 'Skills as a system diagram with logos', 'src/components/Stats.astro': 'Numbers in a terminal, and the panel of the theme games',
  'src/components/Sticker.astro': 'A voxel sticker beside a title', 'src/components/Work.astro': 'Selected work: five screens on a cable', 'src/pages/playground.astro': 'The 3D room: markup, style and its three.js scene', 'src/assets/icons/sizes.json': 'How big each logo is drawn, written by scripts/vendor-icons.mjs', 'public/js/player.css': 'CSS of the music player',
  'public/music/tracks.js': 'The list of songs. Not deployed: the one on the server is kept by hand', 'public/assets/projects.js': 'Generated: all projects', 'public/assets/media.js': 'Generated: screenshots and clips per project', 'public/assets/readmes.js': 'Generated: the README of every project', 'public/hosts.txt': 'The two addresses, filled in by the deploy', 'public/robots.txt': 'For search engines', 'public/sitemap.xml': 'For search engines',
  'package.json': 'Packages and commands', 'package-lock.json': 'Exact versions', 'tsconfig.json': 'Types for the editor', '.gitignore': 'What stays out of git', 'LICENSE': 'Licence', 'README.md': 'The project for visitors on GitHub', 'AGENTS.md': 'Rules and where to start', 'CLAUDE.md': 'Points to AGENTS.md', 'GEMINI.md': 'Points to AGENTS.md', 'astro.config.mjs': 'How the site is built', 'share/index.html': 'Template of the share pages',
};
const strip = s => s.replace(/`/g, '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
function says(f) {
  if (SAY[f]) return SAY[f]; const s = read(f).replace(/^#!.*\n/, ''); let t = '';
  if (/SKILL\.md$/.test(f)) t = s.match(/^description:\s*(.*)$/m)?.[1] || ''; else if (/\.md$/.test(f)) t = s.match(/^# (.*)$/m)?.[1] || '';
  else if (/\.py$/.test(f)) t = (s.match(/^"""([\s\S]*?)"""/) || s.match(/^((?:#.*\n)+)/))?.[1]?.replace(/^# ?/gm, '') || '';
  else if (/\.html$/.test(f)) t = s.match(/<!--([\s\S]*?)-->/)?.[1] || '';
  else if (/\.(ya?ml)$|\.htaccess$/.test(f)) t = s.match(/^((?:#.*\n)+)/m)?.[1].replace(/^# ?/gm, '') || '';
  else t = (s.match(/^\s*(?:<\?php\s*)?((?:\s*\/\/.*\n)+)/) || s.match(/^\s*\/\*([\s\S]*?)\*\//) || s.match(/((?:^\s*\/\/.*\n)+)/m))?.[1].replace(/^\s*\/\/ ?-*/gm, '') || '';
  t = strip(t); const end = t.slice(0, 230).search(/[.:](\s|$)(?=[^a-z]|$)/); return (end > 25 ? t.slice(0, end) : t.length > 200 ? t.slice(0, 197).replace(/\s\S*$/, '') + ' …' : t).replace(/[.:]$/, '');
}
const BIN = /\.(webp|png|jpe?g|svg|pdf|mp3|mp4|webm|woff2?|ico)$/, text = files.filter(f => !BIN.test(f) && f !== OUTF && !/^public\/music\/lyrics\//.test(f)), dirs = {}; for (const f of text) (dirs[f.includes('/') ? f.slice(0, f.lastIndexOf('/')) : '.'] ||= []).push(f);
const silent = text.filter(f => !says(f)); let md = '# Map\n\nEvery file and what it is for. Written by `node agents/tools/map.mjs` from the comment at the top of each file: change it there, not here.\n';
for (const d of Object.keys(dirs).sort()) md += `\n## ${d === '.' ? 'Top folder' : `\`${d}/\``}\n\n| File | For |\n|---|---|\n${dirs[d].map(f => `| \`${f.slice(f.lastIndexOf('/') + 1)}\` | ${says(f) || '?'} |`).join('\n')}\n`;
const kinds = {}; for (const f of files.filter(f => BIN.test(f) || /^public\/music\/lyrics\//.test(f))) { const d = f.slice(0, f.lastIndexOf('/')), e = f.split('.').pop(); ((kinds[d] ||= {})[e] ||= []).push(f) }
md += `\n## Pictures, clips, songs and fonts\n\n| Folder | Files |\n|---|---|\n${Object.entries(kinds).sort().map(([d, k]) => `| \`${d}/\` | ${Object.entries(k).map(([e, l]) => `${l.length} ${e}`).join(', ')} |`).join('\n')}\n`;
// what the page keeps in the browser: names written out, and names in a constant that goes into storage
const code = text.filter(f => /^(src|public)\/.*\.(js|astro)$/.test(f) && !/assets\/|tracks\.js/.test(f)), keys = {}, events = {};
for (const f of code) { const s = read(f), put = (k, where) => ((keys[k] ||= { in: new Set(), where: new Set() }).in.add(f), keys[k].where.add(where));
  for (const m of s.matchAll(/(local|session)Storage\s*(?:\.(?:get|set|remove)Item\(|\[)\s*(?:(['"`])([\w-]+)\2|([A-Z_]\w*))/g)) { const k = m[3] || s.match(new RegExp(`\\b${m[4]}\\s*=\\s*['"]([\\w-]+)['"]`))?.[1]; if (k) put(k, m[1]) }
  for (const m of s.matchAll(/new (?:Custom)?Event\(\s*['"]([a-z0-9]+(?:-[a-z0-9]+)+|city|world)['"]/g)) (events[m[1]] ||= { from: new Set(), to: new Set() }).from.add(f); }
// names that reach the storage through a helper or a table
for (const f of code) { const s = read(f); if (!/Storage/.test(s) && !/key: 'city-/.test(s)) continue; for (const m of s.matchAll(/(?<![\w.#-])(['"])((?:sv|city|pg|mp)-[a-z0-9-]+)\1(?!\s*\+)/g)) if (!keys[m[2]] && !events[m[2]] && !/^(mp-rz)$/.test(m[2])) (keys[m[2]] = { in: new Set([f]), where: new Set(['local']) }) }
for (const f of code) for (const m of read(f).matchAll(/addEventListener\(\s*['"]([\w-]+)['"]/g)) if (events[m[1]]) events[m[1]].to.add(f);
const names = s => [...s].map(f => `\`${f.replace(/^src\/(scripts\/)?/, '')}\``).join(', ');
md += `\n## Kept in the visitor's browser\n\n| Key | Storage | Used in |\n|---|---|---|\n${Object.entries(keys).sort().map(([k, v]) => `| \`${k}\` | ${[...v.where].join(', ')} | ${names(v.in)} |`).join('\n')}\n`;
md += `\n## The page's own events\n\n| Event | Sent by | Heard by |\n|---|---|---|\n${Object.entries(events).sort().map(([k, v]) => `| \`${k}\` | ${names(v.from)} | ${names(v.to) || 'nobody here'} |`).join('\n')}\n`;
md += `\n## Tests\n\n| File | Tests | The first ones |\n|---|---|---|\n${files.filter(f => /^tests\/.*\.spec\.ts$/.test(f)).map(f => { const t = [...read(f).matchAll(/^\s*test\(\s*(['"`])(.*?)\1/gm)].map(m => strip(m[2])); return `| \`${f.slice(6, -8)}\` | ${t.length} | ${t.slice(0, 2).join('; ')} |` }).join('\n')}\n`;
md += `\n## Commands\n\n${Object.entries(JSON.parse(read('package.json')).scripts).map(([k, v]) => `- \`npm run ${k}\`: \`${v}\``).join('\n')}\n`;
if (silent.length) console.log('these files don\'t say what they are for:\n  ' + silent.join('\n  '));
if (args().check) { const same = fs.existsSync(OUTF) && read(OUTF) === md; console.log(same ? 'the map is up to date' : 'the map is old: node agents/tools/map.mjs'); process.exit(same && !silent.length ? 0 : 1) }
fs.writeFileSync(OUTF, md); console.log(`${OUTF}: ${text.length} files, ${Object.keys(keys).length} keys, ${Object.keys(events).length} events`);
