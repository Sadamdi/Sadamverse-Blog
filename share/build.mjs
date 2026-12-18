// Builds the share link pages into the folder given as the first argument:
//   index.html          the whole site
//   p/<project>/        one per project, with the project's name and summary in the preview, opening its details
// Usage: SITE=https://example.com SHARE=https://user.github.io node share/build.mjs out
// Optional: OG=<image file name at SHARE> and ALT=<its description> (default: og-sadamverse-2.jpg, copied from
// public/assets), ROOT=0 to write only p/ (the root page of sadamdi.github.io is kept by hand).
// The pages live on sadamdi.github.io: its workflow runs this from main and commits p/.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
const SITE = (process.env.SITE || '').replace(/\/+$/, '');
const SHARE = (process.env.SHARE || '').replace(/\/+$/, '');
if (!out || !/^https:\/\//.test(SITE) && !/^http:\/\/127\./.test(SITE) || !SHARE) {
  console.error('usage: SITE=https://… SHARE=https://… node share/build.mjs <out dir>'); process.exit(1);
}

const OG = process.env.OG || 'og-sadamverse-2.jpg';
const ALT = process.env.ALT || (process.env.OG ? 'Sulthan Adam Rahmadi, Backend Engineer, Malang'
  : 'SADAM spelled in teal voxel cubes above the name Sulthan Adam Rahmadi, Backend Engineer');
const ROOT = process.env.ROOT !== '0';
const tpl = readFileSync(join(root, 'share/index.html'), 'utf8');
const ctx = { window: {} }; vm.runInNewContext(readFileSync(join(root, 'public/assets/projects.js'), 'utf8'), ctx);
const projects = ctx.window.PROJECTS || [];
if (!projects.length) { console.error('no projects in public/assets/projects.js'); process.exit(1); }

// same slug as the #p/<name> deep links in src/scripts/main.js
export const slug = n => n.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const js = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/</g, '\\x3c');
const cut = (s, n) => (s = String(s || '').trim()).length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s;

function page(dir, v) {
  const html = tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in v)) throw new Error('no value for {{' + k + '}}');
    return k === 'HASH' ? js(v[k]) : attr(v[k]);
  });
  mkdirSync(join(out, dir), { recursive: true });
  writeFileSync(join(out, dir, 'index.html'), html);
}

mkdirSync(out, { recursive: true });
if (!process.env.OG) copyFileSync(join(root, 'public/assets/og-sadamverse-2.jpg'), join(out, 'og-sadamverse-2.jpg'));
const base = { SITE, SHARE, OG, ALT };
if (ROOT) page('.', { ...base, TYPE: 'profile', URL: SHARE + '/', HASH: '', CMD: 'sadamverse', LINK: 'Sadamverse',
  TITLE: 'Sulthan Adam Rahmadi (Sadamdi) · Backend Engineer',
  DESC: 'Backend engineer in Malang: Go, TypeScript, Node.js, PostgreSQL. Lead GDGOC UIN Malang 2026/2027. Projects, resume and CV.' });
const seen = new Set();
for (const p of projects) {
  const s = slug(p.name);
  if (!s || seen.has(s)) continue; seen.add(s);
  page('p/' + s, { ...base, TYPE: 'website', URL: SHARE + '/p/' + s + '/', HASH: '#p/' + s, CMD: 'sadamverse --project ' + s, LINK: p.name,
    TITLE: p.name + ' · Sadamdi', DESC: cut(p.desc || p.role || '', 200) });
}
console.log(`share pages: ${ROOT ? 1 : 0} + ${seen.size} projects → ${out}`);
