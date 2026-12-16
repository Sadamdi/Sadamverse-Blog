// Makes WebP copies of the big PNG covers in public/assets (max 1280 px wide), so cards and the
// playground load a fraction of the bytes. The PNGs stay for anything that still links to them.
// Run after adding or changing a cover: node tools/build_images.mjs
// A changed cover needs a new file name: the deploy only uploads media the server doesn't have yet.
import sharp from 'sharp';
import { statSync } from 'node:fs';

const COVERS = ['resepai.png', 'sekitarkampus.png', 'deepnotes.png', 'smart.png'];
for (const f of COVERS) {
  const src = `public/assets/${f}`, out = src.replace(/\.png$/, '.webp');
  await sharp(src).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(out);
  console.log(`${f} ${(statSync(src).size / 1024) | 0} KB -> ${(statSync(out).size / 1024) | 0} KB`);
}
