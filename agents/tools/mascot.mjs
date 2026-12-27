// Characters that move: built from letter pictures (a head, eyes, arms …) in agents/characters/<name>.mjs, with poses made of frames.
//
//   node agents/tools/mascot.mjs new owl                      a new character, copied from the robot, to change
//   node agents/tools/mascot.mjs check [owl]                  parts, letters, sizes, and whether anything sticks out of the picture
//   node agents/tools/mascot.mjs sheet owl                    every frame of every pose, and the real size on light and dark
//   node agents/tools/mascot.mjs film owl walk --as gif       one pose as a moving picture (gif, webp, webm, mp4), --scale 8, --ground "#f7f5ef"
//   node agents/tools/mascot.mjs still owl wave --frame 1     one frame as SVG and PNG
//   node agents/tools/mascot.mjs export owl --poses idle,walk --prefix ow     what goes into the site: owl.js with the frames and a small player
//
// --c1 and --c2 give it other colours. The export has no dependencies, stops off screen, and stands still under reduced motion.
import fs from 'node:fs';
import sharp from 'sharp';
import { args, clip, drop, fail, launch, looks, OUT, problems, sheet, svg, tmp, usage } from './lib.mjs';

const a = args(), [cmd, name, pose] = a._, DIR = 'agents/characters', { PAL } = await looks();
const there = () => fs.readdirSync(DIR).filter(f => f.endsWith('.mjs')).map(f => f.slice(0, -4));
const load = async n => { if (!there().includes(n)) fail(`no character called ${n}. There are: ${there().join(', ')}`); const c = (await import(`../characters/${n}.mjs`)).default; return { ...c, pal: { ...PAL, 1: PAL.t, 2: PAL.w, ...c.colours, ...(a.c1 && { 1: a.c1 }), ...(a.c2 && { 2: a.c2 }) } } };

// one frame as rows of letters. Returns what sticks out too
export function draw(c, frame = {}) {
  const [w, h] = c.size, g = Array.from({ length: h }, () => Array(w).fill('.')), all = frame.all || [0, 0], out = [];
  for (const [k, p] of Object.entries(c.parts)) { const f = frame[k]; if (f === false || (p.hidden && !f)) continue;
    const group = frame.up && c.up?.includes(k) ? frame.up : [0, 0], own = Array.isArray(f) ? f : [0, 0], X = p.at[0] + all[0] + group[0] + own[0], Y = p.at[1] + all[1] + group[1] + own[1];
    p.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; if (g[Y + y]?.[X + x] === undefined) out.push(k); else g[Y + y][X + x] = ch })) }
  return { rows: g.map(r => r.join('')), out: [...new Set(out)] };
}
function wrong(c) {
  const e = [], names = [...Object.keys(c.parts), 'all', 'up'];
  for (const [k, p] of Object.entries(c.parts)) problems(p.rows, c.pal).forEach(x => e.push(`part ${k}: ${x}`));
  for (const [k, p] of Object.entries(c.poses)) { if (!(p.ms > 0)) e.push(`pose ${k} has no ms`); p.frames.forEach((f, i) => { Object.keys(f).filter(x => !names.includes(x)).forEach(x => e.push(`pose ${k}, frame ${i}: no part called ${x}`)); const { out } = draw(c, f); if (out.length) e.push(`pose ${k}, frame ${i}: ${out.join(', ')} sticks out of the picture`) }) }
  return e;
}
const poseOf = (c, k) => c.poses[k] || fail(`no pose called ${k}. There are: ${Object.keys(c.poses).join(', ')}`);

if (cmd === 'new') {
  if (!/^[a-z][\w-]*$/.test(name || '')) fail('a name in small letters'); if (there().includes(name)) fail(name + ' is there already');
  fs.writeFileSync(`${DIR}/${name}.mjs`, fs.readFileSync(`${DIR}/robot.mjs`, 'utf8').replace(/^\/\/.*\n/, `// ${name}: say here who it is and where it lives.\n`)); console.log(`${DIR}/${name}.mjs, now change its parts and poses`);
} else if (cmd === 'check') {
  let bad = 0; for (const n of name ? [name] : there()) { const c = await load(n), e = wrong(c); bad += e.length; console.log(e.length ? e.map(x => `${n}: ${x}`).join('\n') : `${n}: ${Object.keys(c.parts).length} parts, ${Object.entries(c.poses).map(([k, p]) => `${k} ${p.frames.length}`).join(', ')}`) } process.exit(bad ? 1 : 0);
} else if (cmd === 'sheet') {
  const c = await load(name), e = wrong(c); if (e.length) console.error(e.join('\n')); const b = await launch(), k = Math.max(3, 130 / Math.max(...c.size) | 0), cells = Object.entries(c.poses).flatMap(([p, { frames, ms }]) => frames.map((f, i) => [`${p} ${i}`, svg(draw(c, f).rows, c.pal, k), `${ms} ms`]));
  for (const dark of [false, true]) await sheet(b, [...cells, ['real size x2', svg(draw(c).rows, c.pal, 2)], ['real size x3', svg(draw(c).rows, c.pal, 3)]], { out: `${name}-${dark ? 'dark' : 'light'}`, cols: 6, width: 160, dark }); await b.close();
} else if (cmd === 'film') {
  const c = await load(name), p = poseOf(c, pose || 'idle'), k = +(a.scale || 8), dir = tmp('mascot'), ground = a.ground || (['webm', 'mp4'].includes(a.as) ? '#f7f5ef' : null), frames = [];
  for (const [i, f] of p.frames.entries()) { let im = sharp(Buffer.from(svg(draw(c, f).rows, c.pal, k))); if (ground) im = im.flatten({ background: ground }); await im.png().toFile(`${dir}/${i}.png`); frames.push({ file: `${dir}/${i}.png`, ms: p.ms }) }
  clip(['webm', 'mp4'].includes(a.as) ? Array(Math.ceil(3000 / (p.ms * frames.length))).fill(frames).flat() : frames, `${name}-${pose || 'idle'}`, a.as || 'gif', { fps: 25 }); drop(dir);
} else if (cmd === 'still') {
  const c = await load(name), s = svg(draw(c, poseOf(c, pose || 'idle').frames[+(a.frame || 0)] || fail('no such frame')).rows, c.pal, +(a.scale || 8)), f = `${OUT}/${name}-${pose || 'idle'}`; fs.writeFileSync(f + '.svg', s); await sharp(Buffer.from(s)).png().toFile(f + '.png'); console.log(f + '.svg', f + '.png');
} else if (cmd === 'export') {
  const c = await load(name), e = wrong(c); if (e.length) fail(e.join('\n')); const list = a.poses ? a.poses.split(',') : Object.keys(c.poses), x = a.prefix || fail('--prefix: two or three letters for its class names that nothing on the page uses yet, see AGENTS.md');
  // the same frame twice is kept once
  const frames = [], poses = Object.fromEntries(list.map(k => [k, { ms: poseOf(c, k).ms, f: c.poses[k].frames.map(f => { const r = draw(c, f).rows.join('/'), i = frames.indexOf(r); return i < 0 ? frames.push(r) - 1 : i }) }])), used = new Set(frames.join('')), colours = Object.fromEntries(Object.entries(c.pal).filter(([k]) => used.has(k)));
  const file = `${OUT}/${name}.js`; fs.writeFileSync(file, `// ${name}, a small character. Made with agents/tools/mascot.mjs from agents/characters/${name}.mjs: change it there and export it again.
//   import ${name.replace(/-(\w)/g, (_, l) => l.toUpperCase())} from './${name}.js'; const it = ${name.replace(/-(\w)/g, (_, l) => l.toUpperCase())}(box, { unit: 4 }); it.pose('walk'); it.stop();
const PAL = ${JSON.stringify(colours)}, W = ${c.size[0]}, H = ${c.size[1]};
const FRAMES = [\n${frames.map(f => `  '${f}',`).join('\n')}\n].map(f => f.split('/'));
const POSES = ${JSON.stringify(poses)};
export default function character(box, { unit = 4, pose = '${list[0]}' } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)'); let p = POSES[pose], i = 0, t = 0, seen = false;
  c.width = W; c.height = H; c.className = '${x}-c'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = \`width:\${W * unit}px;height:\${H * unit}px;image-rendering:pixelated\`; box.append(c);
  const draw = () => { g.clearRect(0, 0, W, H); FRAMES[p.f[i]].forEach((r, y) => [...r].forEach((k, x) => { if (PAL[k]) { g.fillStyle = PAL[k]; g.fillRect(x, y, 1, 1) } })) };
  // only while it is on screen, and one still frame under reduced motion
  const run = () => { clearInterval(t); t = 0; draw(); if (seen && !still.matches && p.f.length > 1) t = setInterval(() => { i = (i + 1) % p.f.length; draw() }, p.ms) };
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() }); io.observe(c); still.addEventListener('change', run); draw();
  return { el: c, pose(k) { if (!POSES[k]) return; p = POSES[k]; i = 0; run() }, stop() { clearInterval(t); io.disconnect(); still.removeEventListener('change', run); c.remove() } };
}
`); console.log(file, `${(fs.statSync(file).size / 1024).toFixed(1)} KB, ${frames.length} frames. Put it in src/scripts/ and import it where it is needed`);
} else usage(import.meta.url);
