// Copies the skill and social logos from npm packages into src/assets/icons, so the page no longer
// loads them from jsDelivr or cdn.simpleicons.org. Run it again after changing the list:
//   node scripts/vendor-icons.mjs
// It also measures every logo in the folder and writes sizes.json, the scale each one gets in its tile.
// devicon is MIT; simple-icons is CC0. Brand logos stay their owners' trademarks.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { optimize } from 'svgo';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const si = require('simple-icons');
const OUT = 'src/assets/icons/';
mkdirSync(OUT, { recursive: true });

const dev = (p) => readFileSync(require.resolve(`devicon/icons/${p}`), 'utf8');
// Simple Icons in brand colour, like cdn.simpleicons.org served them.
const brand = (slug) => {
  const key = 'si' + slug[0].toUpperCase() + slug.slice(1);
  const ic = si[key];
  if (!ic) throw new Error(`simple-icons has no ${slug}`);
  return ic.svg.replace('<svg ', `<svg fill="#${ic.hex}" `);
};
// Simple Icons v11 files as is (single colour), for the ones the page took from that version.
const v11 = (slug) => readFileSync(require.resolve(`simple-icons-11/icons/${slug}.svg`), 'utf8');

const ICONS = {
  go: dev('go/go-original-wordmark.svg'), typescript: dev('typescript/typescript-original.svg'),
  javascript: dev('javascript/javascript-original.svg'), python: dev('python/python-original.svg'),
  dart: dev('dart/dart-original.svg'), java: dev('java/java-original.svg'), php: dev('php/php-original.svg'),
  csharp: dev('csharp/csharp-original.svg'), cplusplus: dev('cplusplus/cplusplus-original.svg'),
  html5: dev('html5/html5-original.svg'), css3: dev('css3/css3-original.svg'),
  nodejs: dev('nodejs/nodejs-original.svg'), express: dev('express/express-original.svg'),
  fiber: dev('fiber/fiber-original.svg'), nestjs: dev('nestjs/nestjs-original.svg'),
  fastapi: dev('fastapi/fastapi-original.svg'), prisma: dev('prisma/prisma-original.svg'),
  socketio: dev('socketio/socketio-original.svg'), swagger: dev('swagger/swagger-original.svg'),
  jwt: brand('jsonwebtokens'), zod: brand('zod'), vitest: dev('vitest/vitest-original.svg'), jest: dev('jest/jest-plain.svg'),
  postgresql: dev('postgresql/postgresql-original.svg'), mongodb: dev('mongodb/mongodb-original.svg'),
  redis: dev('redis/redis-original.svg'), mysql: dev('mysql/mysql-original.svg'), sqlite: dev('sqlite/sqlite-original.svg'),
  minio: brand('minio'), firebase: dev('firebase/firebase-original.svg'),
  react: dev('react/react-original.svg'), vite: dev('vitejs/vitejs-original.svg'),
  tailwindcss: dev('tailwindcss/tailwindcss-original.svg'), threejs: dev('threejs/threejs-original.svg'),
  flutter: dev('flutter/flutter-original.svg'),
  gemini: brand('googlegemini'), openai: v11('openai'), mcp: brand('modelcontextprotocol'),
  pytorch: dev('pytorch/pytorch-original.svg'),
  docker: dev('docker/docker-original.svg'), nginx: dev('nginx/nginx-original.svg'),
  githubactions: dev('githubactions/githubactions-original.svg'), cloudflare: dev('cloudflare/cloudflare-original.svg'),
  vercel: dev('vercel/vercel-original.svg'),
  git: dev('git/git-original.svg'), github: dev('github/github-original.svg'), vscode: dev('vscode/vscode-original.svg'),
  cursor: brand('cursor'), claude: brand('claude'), androidstudio: dev('androidstudio/androidstudio-original.svg'),
  postman: dev('postman/postman-original.svg'), figma: dev('figma/figma-original.svg'), pnpm: dev('pnpm/pnpm-original.svg'),
  netbeans: dev('netbeans/netbeans-original.svg'), replit: dev('replit/replit-original.svg'),
  bash: dev('bash/bash-original.svg'), hono: v11('hono'), mongoose: dev('mongoose/mongoose-original.svg'), drizzle: v11('drizzle'),
  rust: v11('rust'), playwright: dev('playwright/playwright-original.svg'), tanstackquery: brand('reactquery'), maplibre: brand('maplibre'),
  storybook: dev('storybook/storybook-original.svg'), supabase: dev('supabase/supabase-original.svg'),
  aws: dev('amazonwebservices/amazonwebservices-original.svg'), vue: dev('vuejs/vuejs-original.svg'),
  nextjs: dev('nextjs/nextjs-original.svg'), pinia: brand('pinia'), astro: v11('astro'), leaflet: v11('leaflet'),
  scikitlearn: dev('scikitlearn/scikitlearn-original.svg'), huggingface: brand('huggingface'), opencv: dev('opencv/opencv-original.svg'),
  pm2: v11('pm2'), prometheus: dev('prometheus/prometheus-original.svg'), tailscale: v11('tailscale'), cisco: v11('cisco'),
  railway: brand('railway'), githubcopilot: brand('githubcopilot'), antigravity: dev('antigravity/antigravity-original.svg'),
  opencode: brand('opencode'), meta: brand('meta'), // openclaw.svg and hermes.webp come from their own sites
  googlecloud: dev('googlecloud/googlecloud-original.svg'), jetbrains: dev('jetbrains/jetbrains-original.svg'), arduino: dev('arduino/arduino-original.svg'),
  // flowgorithm.webp and nmap.webp come from the projects' own sites, lightgbm.svg from the LightGBM repo
  // the hero's social row (single colour, used as CSS masks)
  'social-github': v11('github'), 'social-linkedin': v11('linkedin'),
  'social-instagram': v11('instagram'), 'social-gmail': v11('gmail'),
};

// These two are drawings with hundreds of shapes (156 kB and 100 kB as svg), so they are drawn once, in colour, as a small webp.
const DRAWN = { linux: dev('linux/linux-original.svg'), zustand: dev('zustand/zustand-original.svg') };

// svgo keeps the drawing and drops editor data, so the logos are small enough to ship inside the page script
for (const [name, svg] of Object.entries(ICONS)) writeFileSync(OUT + name + '.svg', optimize(svg, { multipass: true, floatPrecision: 2 }).data + '\n');
for (const [name, svg] of Object.entries(DRAWN)) await sharp(Buffer.from(svg), { density: 300 }).resize(128, 128, { fit: 'contain', background: '#0000' }).webp({ quality: 88, effort: 6 }).toFile(OUT + name + '.webp');
console.log(`${Object.keys(ICONS).length + Object.keys(DRAWN).length} icons written to ${OUT}`);

// How heavy a logo looks is about halfway between the box it fills and the ink in it. Each one is scaled toward the
// middle of the set: full squares (JavaScript, TypeScript) a little smaller, wide wordmarks (Nginx, LightGBM) larger, up
// to what fits the 64 px tile. 1 means drawn in a 40 px box.
const BOX = 40, WIDE = 54, TALL = 46, TARGET = .56, GROW = .4, SHRINK = .3;
const sizes = {};
for (const f of readdirSync(OUT).filter(f => /\.(svg|webp)$/.test(f) && !f.startsWith('social-')).sort()) {
  const S = 200, img = sharp(readFileSync(OUT + f), f.endsWith('.svg') ? { density: 300, limitInputPixels: false } : {});
  const d = await img.resize(S, S, { fit: 'contain', background: '#0000' }).ensureAlpha().extractChannel(3).raw().toBuffer();
  let x0 = S, y0 = S, x1 = 0, y1 = 0, ink = 0;
  for (let i = 0; i < d.length; i++) if (d[i] > 20) { const x = i % S, y = (i / S) | 0; ink += d[i] / 255; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  const w = (x1 - x0 + 1) / S, h = (y1 - y0 + 1) / S, look = (w * h + ink / S / S) / 2;
  const z = Math.min((TARGET / look) ** (look > TARGET ? SHRINK : GROW), WIDE / BOX / w, TALL / BOX / h);
  sizes[f] = Math.round(z * 100) / 100;
}
writeFileSync(OUT + 'sizes.json', JSON.stringify(sizes, null, 1) + '\n');
console.log(`${Object.keys(sizes).length} sizes written to ${OUT}sizes.json`);
