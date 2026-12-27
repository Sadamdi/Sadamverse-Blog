// Letter pictures: draw them from an image, look at them, check them, save them. They are how the themes, the arrival and the
// characters are drawn (ART and THING in season-looks.js, DRAW in season-days.js).
//
//   node agents/tools/pixel.mjs from <image> --width 12 [--name lamp]    an image as rows of letters, in the colours of PAL
//   node agents/tools/pixel.mjs show lamp,gift                           pictures of the site, big and at their real size, light and dark
//   node agents/tools/pixel.mjs show ".rr.|rwwr|.rr."                    rows typed here, | between them
//   node agents/tools/pixel.mjs flip gift | mirror | outline             the picture turned round, made symmetrical, or with an edge (--edge k)
//   node agents/tools/pixel.mjs check                                    every picture of the site: same length of rows, known letters
//   node agents/tools/pixel.mjs save gift --as svg|png --scale 8         one file in agents/work/out/
//   node agents/tools/pixel.mjs palette                                  the letters and their colours
//
// --c1 and --c2 set the two free colours (1 and 2). from keeps clear pixels empty; --ground "#ffffff" also empties that colour.
import fs from 'node:fs';
import sharp from 'sharp';
import { args, code, fail, launch, looks, OUT, problems, sheet, size, svg, usage } from './lib.mjs';

const a = args(), [cmd, what] = a._, { PAL, ART, THINGS } = await looks(), pal = { ...PAL, 1: a.c1 || PAL.t, 2: a.c2 || PAL.w }, all = { ...ART, ...THINGS };
const get = k => /[|]/.test(k) ? [k.split('|'), pal] : THINGS[k] ? [THINGS[k], pal] : ART[k] ? [ART[k], pal] : fail(`no picture called ${k}. There are: ${Object.keys(all).join(' ')}`);
const print = (name, rows) => { console.log(rows.map(r => r.replaceAll('.', '·')).join('\n') + '\n\n' + code(name, rows)); const p = problems(rows, pal); if (p.length) fail(p.join('\n')) };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

if (cmd === 'from') {
  if (!what || !fs.existsSync(what)) fail('which image?'); const w = +(a.width || 12), ground = a.ground && rgb(a.ground), keys = Object.keys(PAL);
  const trimmed = await sharp(what).ensureAlpha().trim({ threshold: 12 }).toBuffer(), m = await sharp(trimmed).metadata(), h = Math.max(1, Math.round(m.height / m.width * w));
  // every cell takes the colour most of its pixels have, so an edge doesn't turn into a mix of two colours
  const k = 8, { data } = await sharp(trimmed).resize(w * k, h * k, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true }), rows = [];
  const near = c => { let best, d = 1e9; for (const l of keys) { const q = rgb(PAL[l]), e = 2 * (q[0] - c[0]) ** 2 + 4 * (q[1] - c[1]) ** 2 + 3 * (q[2] - c[2]) ** 2; if (e < d) d = e, best = l } return best };
  for (let y = 0; y < h; y++) { let r = ''; for (let x = 0; x < w; x++) { const n = {}; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const p = ((y * k + j) * w * k + x * k + i) * 4, c = [...data.subarray(p, p + 3)], l = data[p + 3] < 128 || (ground && c.every((v, q) => Math.abs(v - ground[q]) < 24)) ? '.' : near(c); n[l] = (n[l] || 0) + 1 } r += Object.entries(n).sort((p, q) => q[1] - p[1])[0][0] } rows.push(r) }
  print(a.name || 'picture', rows); const b = await launch(); await sheet(b, [[a.name || 'picture', svg(rows, pal, Math.max(4, 160 / w | 0)), size(rows).join(' x ')], ['real size', svg(rows, pal, 3)]], { out: 'pixel', cols: 2 }); await b.close();
} else if (cmd === 'show') {
  const list = (what || fail('which picture?')).split(','), b = await launch();
  for (const dark of [false, true]) await sheet(b, list.flatMap(k => { const [rows, p] = get(k); return [[k.length > 20 ? 'typed' : k, svg(rows, p, Math.max(4, 150 / Math.max(...size(rows)) | 0)), size(rows).join(' x ')], ['real size', svg(rows, p, 3)]] }), { out: 'pixel-' + (dark ? 'dark' : 'light'), cols: Math.min(6, list.length * 2), dark }); await b.close();
} else if (['flip', 'mirror', 'outline'].includes(cmd)) {
  let [rows] = get(what || fail('which picture?')); const e = a.edge || 'k', back = r => [...r].reverse().join('');
  if (cmd === 'flip') rows = rows.map(back); if (cmd === 'mirror') rows = rows.map(r => { const half = r.slice(0, Math.ceil(r.length / 2)); return half + back(r.length % 2 ? half.slice(0, -1) : half) });
  if (cmd === 'outline') { const w = rows[0].length + 2, g = ['.'.repeat(w), ...rows.map(r => `.${r}.`), '.'.repeat(w)], full = (y, x) => g[y]?.[x] && g[y][x] !== '.'; rows = g.map((r, y) => [...r].map((c, x) => c === '.' && (full(y - 1, x) || full(y + 1, x) || full(y, x - 1) || full(y, x + 1)) ? e : c).join('')) }
  print(what.includes('|') ? 'picture' : what, rows);
} else if (cmd === 'check') {
  const bad = Object.entries(all).flatMap(([k, r]) => problems(r, pal).map(p => `${k}: ${p}`)); console.log(bad.join('\n') || `${Object.keys(all).length} pictures, all fine`); process.exit(bad.length ? 1 : 0);
} else if (cmd === 'save') {
  const [rows, p] = get(what || fail('which picture?')), s = svg(rows, p, +(a.scale || 8)), as = a.as || 'svg', file = `${OUT}/${what.includes('|') ? 'picture' : what}.${as}`; if (as === 'svg') fs.writeFileSync(file, s); else await sharp(Buffer.from(s)).png().toFile(file); console.log(file);
} else if (cmd === 'palette') {
  console.log(Object.entries(PAL).map(([k, c]) => `${k}  ${c}`).join('\n')); const b = await launch(); await sheet(b, Object.entries(PAL).map(([k, c]) => [`${k}  ${c}`, `<i style="display:block;width:80px;height:44px;border-radius:6px;background:${c}"></i>`]), { out: 'palette', cols: 8, width: 110 }); await b.close();
} else usage(import.meta.url);
