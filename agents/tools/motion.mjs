// Ready movements for the page: look at them, compare them, and take the CSS. transform and opacity only, so they stay smooth
// while the page is busy, and each comes with its rule for reduced motion.
//
//   node agents/tools/motion.mjs list                          all movements with what they are for
//   node agents/tools/motion.mjs sheet pop,land,wiggle         eight frames of each, on a picture of the site (--on gift)
//   node agents/tools/motion.mjs film pop --as gif             one as a moving picture, --on a picture, a character or "text"
//   node agents/tools/motion.mjs css pop --name xmPop          the CSS, with a name that no other @keyframes has (it checks)
//   node agents/tools/motion.mjs sheet agents/work/my.css      your own: a file with one @keyframes and, in a comment, "ms: 400; ease: ease-out; loop"
//
// --ms 300 changes the length. In and out: OUT. Across the screen: IO. A thing of pixels moves in steps, not smoothly.
import fs from 'node:fs';
import path from 'node:path';
import { args, clip, drop, fail, launch, looks, sheet, svg, tmp, usage, repoPage } from './lib.mjs';

const OUT = 'cubic-bezier(.23,1,.32,1)', IO = 'cubic-bezier(.77,0,.175,1)', BACK = 'cubic-bezier(.34,1.4,.64,1)';
const M = { // for: when to use it, ms, ease, loop, k: keyframes, o: transform-origin
  fade: { for: 'something appears where it stays', ms: 200, ease: OUT, k: 'from{opacity:0}' },
  rise: { for: 'text and cards arrive', ms: 300, ease: OUT, k: 'from{opacity:0;transform:translateY(10px)}' },
  pop: { for: 'a small answer to a tap: a stamp, a coin, a bubble', ms: 220, ease: BACK, k: 'from{opacity:0;transform:scale(.9)}' },
  leave: { for: 'something goes, faster than it came', ms: 160, ease: OUT, k: 'to{opacity:0;transform:translateY(6px) scale(.97)}' },
  land: { for: 'a thing drops into the street and gives a little', ms: 620, ease: 'linear', o: '50% 100%', k: '0%{transform:translateY(-120%);animation-timing-function:cubic-bezier(.55,0,1,.45)}55%{transform:none;animation-timing-function:ease-out}68%{transform:scale(1.12,.84)}84%{transform:scale(.97,1.05)}100%{transform:none}' },
  hop: { for: 'joy: a win, a tap on a character', ms: 480, ease: 'linear', o: '50% 100%', k: '0%,100%{transform:none}18%{transform:scale(1.1,.86)}50%{transform:translateY(-34%) scale(.95,1.06)}82%{transform:scale(1.08,.9)}' },
  wiggle: { for: 'no, or look here. Once, never in a loop', ms: 380, ease: 'ease-in-out', k: '0%,100%{transform:none}20%{transform:rotate(-7deg)}45%{transform:rotate(6deg)}70%{transform:rotate(-3deg)}' },
  press: { for: 'a button under the finger (use a transition for real buttons)', ms: 140, ease: 'ease-out', k: '50%{transform:scale(.96)}' },
  swing: { for: 'hangs on the cable', ms: 2600, ease: 'ease-in-out', loop: true, o: '50% 0', k: '0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}' },
  bob: { for: 'floats: a boat, a balloon, someone in space', ms: 2800, ease: 'ease-in-out', loop: true, k: '0%,100%{transform:none}50%{transform:translateY(-8%)}' },
  breathe: { for: 'alive but quiet: someone waits', ms: 2400, ease: 'ease-in-out', loop: true, o: '50% 100%', k: '0%,100%{transform:none}50%{transform:scale(1.015,.975)}' },
  step: { for: 'pixel walk on the spot: two heights, no in-between', ms: 320, ease: 'steps(1)', loop: true, k: '50%{transform:translateY(-6%)}' },
  blink: { for: 'a caret, a lamp', ms: 1000, ease: 'steps(1)', loop: true, k: '50%{opacity:0}' },
  glint: { for: 'a lamp or star that comes and goes', ms: 1800, ease: 'ease-in-out', loop: true, k: '0%,100%{opacity:.35}50%{opacity:1}' },
  turn: { for: 'a coin or a card turns round', ms: 900, ease: 'linear', loop: true, k: 'to{transform:perspective(400px) rotateY(360deg)}' },
};
const a = args(), [cmd, what] = a._, { PAL, ART, THINGS } = await looks();
const get = k => { if (/\.css$/.test(k) && fs.existsSync(k)) { const s = fs.readFileSync(k, 'utf8'), at = s.search(/@keyframes/), from = s.indexOf('{', at); if (at < 0) fail('no @keyframes in ' + k); let n = 0, i = from; do { if (s[i] === '{') n++; if (s[i] === '}') n--; i++ } while (n && i < s.length); return { name: path.basename(k, '.css'), for: k, k: s.slice(from + 1, i - 1), ms: +(s.match(/ms:\s*(\d+)/)?.[1] || 400), ease: s.match(/ease:\s*([^;*]+)/)?.[1].trim() || OUT, loop: /\bloop\b/.test(s), o: s.match(/origin:\s*([^;*]+)/)?.[1].trim() } } return M[k] ? { name: k, ...M[k] } : fail(`no movement called ${k}. There are: ${Object.keys(M).join(', ')}`) };
async function subject(k = 'gift') { if (k === 'text') return '<b style="font:700 30px Inter,sans-serif">sadamverse</b>'; const pal = { ...PAL, 1: a.c1 || PAL.t, 2: a.c2 || PAL.w }; if (fs.existsSync(`agents/characters/${k}.mjs`)) { const c = (await import(`../characters/${k}.mjs`)).default, g = Array.from({ length: c.size[1] }, () => Array(c.size[0]).fill('.')); Object.values(c.parts).filter(p => !p.hidden).forEach(p => p.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') g[p.at[1] + y][p.at[0] + x] = ch }))); return svg(g.map(r => r.join('')), { ...pal, ...c.colours }, 4) } const r = THINGS[k] || ART[k] || fail('no picture called ' + k); return svg(r, pal, Math.max(4, 64 / Math.max(r.length, r[0].length) | 0)) }
const style = (m, at) => `<div style="height:110px;display:grid;place-items:center"><div class="x-${m.name}" style="${at === undefined ? '' : `animation-delay:-${at}ms;animation-play-state:paused`}">${m.on}</div></div>`;
const css = m => `@keyframes tool-${m.name}{${m.k}}.x-${m.name}{animation:tool-${m.name} ${m.ms}ms ${m.ease} ${m.loop ? 'infinite' : 'both'}${m.o ? `;transform-origin:${m.o}` : ''}}`;

if (cmd === 'list') console.log(Object.entries(M).map(([k, m]) => `${k.padEnd(9)} ${String(m.ms).padStart(4)} ms ${m.loop ? 'loop' : 'once'}  ${m.for}`).join('\n'));
else if (cmd === 'css') {
  const m = get(what || fail('which movement?')), name = a.name || fail('--name: its @keyframes name. Start it with the prefix of your part of the page'), used = [];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(d + '/' + e.name) : /\.(css|js|astro)$/.test(e.name) && new RegExp(`@keyframes\\s+${name}\\b`).test(fs.readFileSync(d + '/' + e.name, 'utf8')) && used.push(d + '/' + e.name)); walk('src'); walk('public/js'); if (used.length) fail(`${name} is taken: ${used.join(', ')}`);
  const ms = +(a.ms || m.ms); console.log(`.${name}{animation:${name} ${ms}ms ${m.ease} ${m.loop ? 'infinite' : 'both'}${m.o ? `;transform-origin:${m.o}` : ''}}\n@keyframes ${name}{${m.k}}\n@media (prefers-reduced-motion:reduce){.${name}{animation:none}}`); if (m.loop) console.log('/* a loop: stop it off screen with an IntersectionObserver */');
} else if (cmd === 'sheet' || cmd === 'film') {
  const list = (what || Object.keys(M).join()).split(',').map(get).map(m => ({ ...m, ms: +(a.ms || m.ms) })); for (const m of list) m.on = await subject(a.on); const b = await launch();
  if (cmd === 'sheet') await sheet(b, list.flatMap(m => Array.from({ length: 8 }, (_, i) => { const t = Math.round(m.ms * i / (m.loop ? 8 : 7)); return [i ? `${t} ms` : m.name, style(m, Math.min(t, m.ms - 1))] })), { out: 'motion', cols: 8, width: 150, dark: !!a.dark, css: list.map(css).join('') });
  else { const m = list[0], page = await repoPage(b, { width: 320, height: 240 }), dir = tmp('motion'), n = Math.min(90, Math.ceil(m.ms / 40)), frames = []; await page.setContent(`<style>body{margin:0;height:240px;display:grid;place-items:center;background:${a.ground || '#f7f5ef'}}${css(m)}</style>${style(m)}`);
    for (let i = 0; i < n; i++) { await page.evaluate(t => document.getAnimations().forEach(x => { x.pause(); x.currentTime = t }), m.ms * i / (m.loop ? n : n - 1)); await page.screenshot({ path: `${dir}/${i}.png` }); frames.push({ file: `${dir}/${i}.png`, ms: !m.loop && i === n - 1 ? 700 : m.ms / n }) } clip(frames, `motion-${m.name}`, a.as || 'gif', { fps: 25 }); drop(dir) }
  await b.close();
} else usage(import.meta.url);
