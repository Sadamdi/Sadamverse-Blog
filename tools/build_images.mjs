// Makes WebP copies of big PNG covers (max 1280 px wide), so cards and the playground load a fraction
// of the bytes. Only the WebP goes in public/assets; keep the PNG originals outside the site, in
// tools/covers/ (the old ones are in git history before they were removed from public/assets).
// Run after adding or changing a cover: node tools/build_images.mjs
// A changed cover needs a new file name: the deploy only uploads media the server doesn't have yet.
import sharp from 'sharp';
import { statSync } from 'node:fs';

const COVERS = ['resepai.png', 'sekitarkampus.png', 'deepnotes.png', 'smart.png'];
for (const f of COVERS) {
  const src = `tools/covers/${f}`, out = `public/assets/${f.replace(/\.png$/, '.webp')}`;
  await sharp(src).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 80, effort: 6 }).toFile(out);
  console.log(`${f} ${(statSync(src).size / 1024) | 0} KB -> ${(statSync(out).size / 1024) | 0} KB`);
}
