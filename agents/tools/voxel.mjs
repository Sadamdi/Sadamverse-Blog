// Things made of cubes: turn a letter picture into one, and look at it from all sides without opening the site.
//
//   node agents/tools/voxel.mjs sheet rack,mug                 shapes of voxel-shapes.js from eight sides
//   node agents/tools/voxel.mjs sheet gift --deep 3            a letter picture, three cubes deep
//   node agents/tools/voxel.mjs sheet agents/work/lamp.mjs     your own: export default (add, box) => { box(0, 0, 0, 4, 1, 4, '#92400e'); add(1, 2, 1, '#facc15') }
//   node agents/tools/voxel.mjs sheet robot                    a character of agents/characters/
//   node agents/tools/voxel.mjs spin gift --as gif             one full turn as a moving picture (gif, webp, webm, mp4)
//   node agents/tools/voxel.mjs still gift --turn 0.6          one clear picture (WebP and PNG) with the light of the section stickers
//
// add(x, y, z, colour) sets a cube, box(x, y, z, w, h, d, colour) a block; y goes up. The same form works in a theme's pack (shape() in
// season-kit.js). It says how many cubes there are: a thing for the page should stay under about 600.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { args, clip, drop, fail, launch, looks, OUT, repoPage, ROOT, sheet, tmp, usage } from './lib.mjs';

const a = args(), [cmd, what] = a._; if (!['sheet', 'spin', 'still'].includes(cmd) || !what) usage(import.meta.url);
const { PAL, ART, THINGS } = await looks(), { SHAPES } = await import('../../src/scripts/voxel-shapes.js');
const TINT = ['#2dd4bf', '#f59e0b', '#e7fdf8', '#3a4048', '#7b8690', '#facc15', '#f1efe8', '#a0703f', '#0f1514', '#2dd4bf', '#0f766e']; // the numbers of voxel-shapes.js, as in build_stickers.mjs
const flat = (rows, pal, deep) => rows.flatMap((r, y) => [...r].flatMap((c, x) => pal[c] ? Array.from({ length: deep }, (_, z) => [x, rows.length - 1 - y, z, pal[c]]) : []));
async function points(k) {
  if (SHAPES[k]) return SHAPES[k]().map(p => [p[0], p[1], p[2], TINT[p[3]]]); const deep = +(a.deep || 2), pal = { ...PAL, 1: a.c1 || PAL.t, 2: a.c2 || PAL.w };
  if (fs.existsSync(`agents/characters/${k}.mjs`)) { // a solid body: its face in front, every part in its main colour behind
    const c = (await import(`../characters/${k}.mjs`)).default, all = { ...pal, ...c.colours }, front = new Map(), back = new Map();
    for (const p of Object.values(c.parts).filter(p => !p.hidden)) { const n = {}; for (const ch of p.rows.join('').replace(/\./g, '')) n[ch] = (n[ch] || 0) + 1; const main = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
      p.rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') return; const at = `${p.at[0] + x},${c.size[1] - 1 - p.at[1] - y}`; front.set(at, all[ch]); if (!back.has(at)) back.set(at, all[main]) })) }
    return [...front].flatMap(([at, col]) => { const [x, y] = at.split(',').map(Number); return Array.from({ length: deep }, (_, z) => [x, y, z, z === deep - 1 ? col : back.get(at)]) }) }
  if (THINGS[k] || ART[k]) return flat(THINGS[k] || ART[k], pal, deep);
  if (/\.m?js$/.test(k) && fs.existsSync(k)) { const m = new Map(), add = (x, y, z, c) => m.set([x, y, z].join(), [x, y, z, c]); (await import(pathToFileURL(path.resolve(ROOT, k)))).default(add, (x, y, z, w, h, d, c) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let l = 0; l < d; l++) add(x + i, y + j, z + l, c) }); return [...m.values()] }
  fail(`nothing called ${k}. Shapes: ${Object.keys(SHAPES).join(' ')}. Or a letter picture (pixel.mjs show), a character, or a file`);
}
const browser = await launch(), page = await repoPage(browser);
await page.evaluate(async () => { const T = await import('/node_modules/three/build/three.module.js');
  window.shot = (pts, turn, px, ground) => { const R = window.R ||= new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(px, px); R.setClearColor(ground || 0, ground ? 1 : 0); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const S = new T.Scene(), L = new T.DirectionalLight(0xffffff, 2.3), mid = [0, 1, 2].map(k => (Math.min(...pts.map(p => p[k])) + Math.max(...pts.map(p => p[k]))) / 2), far = Math.max(...pts.map(p => Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]))) + 1.2;
    S.add(new T.HemisphereLight(0xffffff, 0x4a6b66, 2.1)); L.position.set(-9, 22, 16).multiplyScalar(far / 14); L.castShadow = true; Object.assign(L.shadow.camera, { left: -far, right: far, top: far, bottom: -far, far: far * 6 }); L.shadow.mapSize.set(2048, 2048); L.shadow.bias = -.002; L.shadow.normalBias = .03; S.add(L);
    const m = new T.InstancedMesh(new T.BoxGeometry(.96, .96, .96), new T.MeshLambertMaterial(), pts.length), o = new T.Object3D(), c = new T.Color(); m.castShadow = m.receiveShadow = true;
    pts.forEach((p, i) => { o.position.set(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(p[3]).multiplyScalar(1 + ((i * 37 % 7) - 3) * .012)) }); m.rotation.y = turn; S.add(m);
    const cam = new T.OrthographicCamera(-far, far, far, -far, .1, 400); cam.position.set(0, 26, 46); cam.lookAt(0, 0, 0); R.render(S, cam); const u = R.domElement.toDataURL('image/png'); m.geometry.dispose(); m.material.dispose(); return u } });
const shot = (pts, turn, px, ground) => page.evaluate(([p, t, s, g]) => shot(p, t, s, g), [pts, turn, px, ground]), buf = u => Buffer.from(u.split(',')[1], 'base64'), base = k => path.basename(k).replace(/\.\w+$/, '');

if (cmd === 'sheet') {
  const cells = []; for (const k of what.split(',')) { const pts = await points(k); console.log(`${base(k)}: ${pts.length} cubes${pts.length > 600 ? ', too many for the page' : ''}`); for (let i = 0; i < 8; i++) cells.push([i ? `${i * 45}°` : base(k), `<img width="150" src="${await shot(pts, -.6 + i * Math.PI / 4, 300)}">`]) }
  await sheet(browser, cells, { out: 'voxel', cols: 8, width: 150 });
} else if (cmd === 'spin') {
  const pts = await points(what), n = 36, dir = tmp('voxel'), frames = []; for (let i = 0; i < n; i++) { fs.writeFileSync(`${dir}/${i}.png`, buf(await shot(pts, i / n * Math.PI * 2, +(a.size || 360), a.ground || (['webm', 'mp4'].includes(a.as) ? '#f7f5ef' : null)))); frames.push({ file: `${dir}/${i}.png`, ms: 70 }) }
  clip(frames, base(what) + '-spin', a.as || 'gif', { fps: 15 }); drop(dir);
} else {
  const png = await sharp(buf(await shot(await points(what), +(a.turn || -.6), 1000))).trim({ background: '#0000', threshold: 1 }).png().toBuffer(), f = `${OUT}/${base(what)}-voxel`; fs.writeFileSync(f + '.png', png); await sharp(png).resize({ height: +(a.size || 340) }).webp({ quality: 88 }).toFile(f + '.webp'); console.log(f + '.png', f + '.webp');
}
await browser.close();
