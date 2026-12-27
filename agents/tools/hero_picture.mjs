// Draws public/assets/hero-desk-<n>.webp, the desk shown when WebGL can't start (.hero.no3d in site.css): the finished desk in
// the light theme, without the halo behind the monitor and the glowing edge of the desk, on a clear ground.
//   npm run dev                                       (in another terminal; the built site won't do, it hides the scene)
//   node agents/tools/hero_picture.mjs hero-desk-3 [http://localhost:4321]
// Give it a new number: the deploy never replaces a picture that is already on the server. Then put the new name in site.css,
// AGENTS.md, .htaccess and tests/light-page.spec.ts, and make its PHP copy with agents/tools/picture_to_php.mjs.
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const [name, base = 'http://localhost:4321'] = process.argv.slice(2); if (!/^[\w-]+$/.test(name || '')) { console.error('usage: node agents/tools/hero_picture.mjs <name without .webp> [address]'); process.exit(1) }
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL, args: ['--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
// with reduced motion the desk is finished from the start
const page = await browser.newPage({ viewport: { width: 1500, height: 1500 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
await page.addInitScript(() => { localStorage.setItem('theme', 'light'); window.__svSky = { h: 12 }; const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, o) { return get.call(this, k, /webgl/.test(k) ? { ...o, preserveDrawingBuffer: true } : o) } });
let found = false;
await page.route(/\/hero-scene\.js/, async r => { const res = await r.fetch(), body = await res.text(), mark = 'frame();window.__ready=true;'; found = body.includes(mark); await r.fulfill({ response: res, body: body.replace(mark, 'halo.visible=deskEdge.visible=false;' + mark) }) });
await page.goto(base + '/#season-2027-06-15'); await page.waitForFunction(() => window.__ready, null, { timeout: 60_000 });
if (!found) { console.error('hero-scene.js has changed, or this is not the dev server: the line that ends the scene was not found'); process.exit(1) }
for (let i = 0; i < 60; i++) { await page.evaluate(() => document.getElementById('scene')._hero.draw()); await page.waitForTimeout(20) }
const png = Buffer.from((await page.evaluate(() => document.getElementById('scene').toDataURL('image/png'))).split(',')[1], 'base64'); await browser.close();
const out = `public/assets/${name}.webp`, info = await sharp(png).trim({ background: '#0000', threshold: 3 }).resize({ width: 1111 }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(out);
console.log(out, `${info.width} x ${info.height}`, `${info.size / 1024 | 0} KB`);
