// Everything that can be checked in a minute, before a pull request. The browser tests are apart (check-page skill).
//
//   node agents/tools/check.mjs            all of it
//   node agents/tools/check.mjs --quick    without the build's sizes
//
// Private words (names of clients, the host, the live addresses) can't be written in a public repo. Put them, one per line, in
// agents/work/private.txt, which git ignores, and this looks for them too.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { args } from './lib.mjs';

const git = (...a) => { try { return execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1e9, stdio: ['ignore', 'pipe', 'ignore'] }) } catch { return '' } }, node = (...a) => { const r = spawnSync(process.execPath, a, { encoding: 'utf8' }); return r.status ? (r.stdout + r.stderr).trim().split('\n').slice(-8) : [] };
const base = git('merge-base', 'HEAD', 'origin/main').trim() || 'HEAD', added = [], news = git('ls-files', '-o', '--exclude-standard').split('\n').filter(f => f && !/\.(webp|png|jpe?g|mp3|mp4|webm|zip|pdf|woff2?)$/.test(f));
{ let f = ''; for (const l of git('diff', '-U0', base).split('\n')) { if (l.startsWith('+++ b/')) f = l.slice(6); else if (l[0] === '+' && !l.startsWith('+++')) added.push([f, l.slice(1)]) } for (const f of news) if (fs.statSync(f).size < 1e6) fs.readFileSync(f, 'utf8').split('\n').forEach(l => added.push([f, l])) }
const find = (re, skip = () => false) => [...new Set(added.filter(([f, l]) => re.test(l) && !skip(f, l)).map(([f, l]) => `${f}: ${l.trim().slice(0, 90)}`))].slice(0, 8);
const self = f => /^agents\/tools\/check\.mjs$/.test(f), rule = l => /\bno\b|never|don't|rule/i.test(l);
const checks = {
  'keyframes have names of their own': () => node('scripts/check-keyframes.mjs'),
  'stories': () => node('scripts/check-events.mjs'),
  'letter pictures': () => node('agents/tools/pixel.mjs', 'check'),
  'characters': () => node('agents/tools/mascot.mjs', 'check'),
  'text copies of pictures': () => node('agents/tools/picture_to_php.mjs', '--check'),
  'the map is up to date': () => node('agents/tools/map.mjs', '--check'),
  'links in the notes': () => ['AGENTS.md', ...git('ls-files', '-co', '--exclude-standard', 'agents', '.agents', 'docs').split('\n').filter(f => f.endsWith('.md'))].flatMap(f => { const s = fs.readFileSync(f, 'utf8'), at = m => path.join(path.dirname(f), m);
    return [...[...s.matchAll(/\]\((?!https?:|#)([^)#\s]*[./][^)#\s]*)/g)].filter(m => !fs.existsSync(at(m[1]))).map(m => `${f}: ${m[1]}`), ...[...s.matchAll(/(?:node|python) ((?:agents|tools|scripts)\/[\w/.-]+\.(?:mjs|py))/g)].filter(m => !fs.existsSync(m[1])).map(m => `${f}: ${m[1]}`)] }),
  'size of the scripts': () => args().quick ? null : !fs.existsSync('dist/index.html') ? ['no dist/: npm run build first'] : node('scripts/check-size.mjs').filter(l => /✗|over/.test(l)),
  'no AI named in commits or files': () => [...git('log', `${base}..HEAD`, '--format=%an <%ae>%n%B').split('\n').filter(l => /co-authored-by|noreply@anthropic|cursoragent|generated with/i.test(l)), ...find(/co-authored-by:|noreply@anthropic|cursoragent@|generated with \[/i, (f, l) => self(f) || rule(l))],
  'no keys': () => find(/(AKIA[0-9A-Z]{16}|AIza[\w-]{30,}|gh[pousr]_\w{30,}|sk-[\w-]{24,}|-----BEGIN [A-Z ]*PRIVATE KEY|mongodb(\+srv)?:\/\/[^\s'"]*:[^\s'"]*@)/, self),
  'no emails or IP addresses': () => find(/[\w.+-]+@(?!example\.|repo\.)[\w-]+\.(com|id|net|org|dev)\b|\b(?!127\.0\.0\.1|0\.0\.0\.0)(\d{1,3}\.){3}\d{1,3}\b/, (f, l) => self(f) || rule(l) || /package-lock|noreply|\d(\.\d+){4}|git@github|Chrome\/|viewBox|svg/.test(f + l)),
  'no private words': () => { const f = 'agents/work/private.txt'; if (!fs.existsSync(f)) return null; const w = fs.readFileSync(f, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean); return w.length ? find(new RegExp(w.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i')) : null },
  'the owner\'s song list is not in the branch': () => git('diff', '--name-only', `${base}..HEAD`).split('\n').filter(f => f === 'public/music/tracks.js'),
};
let bad = 0; for (const [k, f] of Object.entries(checks)) { const r = f(); bad += !!r?.length; console.log(`${r === null ? '–' : r.length ? '✗' : '✓'} ${k}${r === null ? ' (skipped)' : ''}`); r?.forEach(l => console.log('    ' + l)) }
console.log(bad ? `\n${bad} to fix` : '\nready'); process.exit(bad ? 1 : 0);
