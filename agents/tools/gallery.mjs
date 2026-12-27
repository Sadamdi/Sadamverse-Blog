// What is already drawn, with the names to use. Look here before you draw something new.
//
//   node agents/tools/gallery.mjs pixels      letter pictures (season-looks.js, season-days.js)
//   node agents/tools/gallery.mjs city        people, vehicles, machines and buildings of the city (city/data.js)
//   node agents/tools/gallery.mjs props       what a story can put down in the street (city/props.js)
//   node agents/tools/gallery.mjs worlds      Moon and Mars (worlds/art.js)
//   node agents/tools/gallery.mjs characters  the characters of agents/characters/
//   node agents/tools/gallery.mjs files       stickers, logos and covers
//   node agents/tools/gallery.mjs all         all of them, one sheet each
//
// Voxel shapes: node agents/tools/voxel.mjs sheet rack,chart,desk,floppy,printer,mail,rocket,mug,cube
import fs from 'node:fs';
import { args, launch, looks, sheet, svg, usage } from './lib.mjs';

const a = args(), KINDS = ['pixels', 'city', 'props', 'worlds', 'characters', 'files'], kind = a._[0]; if (!KINDS.includes(kind) && kind !== 'all') usage(import.meta.url);
const one = s => String(s).match(/<svg[\s\S]*?<\/svg>/)?.[0], fit = s => { const box = s.match(/viewBox="([\d.\s-]+)"/)?.[1].split(/\s+/).map(Number); return box ? s.replace(/<svg([^>]*)>/, (_, t) => `<svg${t.replace(/\s(width|height)="[^"]*"/g, '')} width="${Math.min(160, box[2] * 130 / box[3]) | 0}" height="${Math.min(130, box[3] * 160 / box[2]) | 0}">`) : s };
const ARG = { TRAINC: [3], ROCKET2: ['sats'], WRK: [false], SCAF: [60, 54], KAMPUNG: [6] }, SKIP = ['MTN', 'layers']; // the mountains and the ground of a world are as wide as the page
const drawings = m => Object.entries(m).filter(([k]) => !SKIP.includes(k)).flatMap(([k, v]) => { let s; try { s = one(typeof v === 'function' ? v(...(ARG[k] || [])) : v) } catch {} return s ? [[k, fit(s)]] : [] });
const make = {
  pixels: async () => { const { ART, THINGS, PAL } = await looks(), pal = { ...PAL, 1: PAL.t, 2: PAL.w }; return Object.entries({ ...ART, ...THINGS }).map(([k, r]) => [k, svg(r, pal, Math.max(3, 84 / Math.max(r.length, r[0].length) | 0)), `${r[0].length} x ${r.length}`]) },
  city: async () => drawings(await import('../../src/scripts/city/data.js')),
  props: async () => Object.entries((await import('../../src/scripts/city/props.js')).PROP).map(([k, v]) => [k, fit(one(v.find(x => typeof x === 'string' && x.includes('<svg'))) || '')]),
  worlds: async () => drawings(await import('../../src/scripts/worlds/art.js')),
  characters: async () => { const { PAL } = await looks(), out = []; for (const f of fs.readdirSync('agents/characters').filter(f => f.endsWith('.mjs'))) { const c = (await import('../characters/' + f)).default, g = Array.from({ length: c.size[1] }, () => Array(c.size[0]).fill('.')); Object.values(c.parts).filter(p => !p.hidden).forEach(p => p.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') g[p.at[1] + y][p.at[0] + x] = ch }))); out.push([f.slice(0, -4), svg(g.map(r => r.join('')), { ...PAL, 1: PAL.t, 2: PAL.w, ...c.colours }, 6), Object.keys(c.poses).join(' ')]) } return out },
  files: async () => ['src/assets/stickers', 'src/assets/icons', 'public/assets'].flatMap(d => fs.readdirSync(d).filter(f => /\.(webp|svg|jpg|png)$/.test(f)).map(f => [f, `<img src="http://repo.test/${d}/${f}" style="max-height:80px;max-width:140px">`, d])),
};
const b = await launch(), CSS = { '--c': '#3b82f6', '--p': '#1f2937', '--hr': '#1c1917', '--sk': '#e8b48c' };
for (const k of kind === 'all' ? KINDS : [kind]) { const cells = await make[k](); console.log(`${k}: ${cells.length}`); await sheet(b, cells, { out: 'gallery-' + k, cols: 9, width: 150, dark: !!a.dark, css: `:root{${Object.entries(CSS).map(x => x.join(':')).join(';')}}` }) } await b.close();
