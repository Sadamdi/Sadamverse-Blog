// Shared by the tools in this folder: arguments, the browser, sheets of pictures, letter pictures, and files for clips.
// Nothing to run here. Everything the tools make goes to agents/work/out/ (ignored by git).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
process.chdir(ROOT); // so the tools work from any folder
export const OUT = 'agents/work/out'; fs.mkdirSync(OUT, { recursive: true });

// words, --name value and --flag. args() -> { _: [words], name: value, flag: true }
export function args(argv = process.argv.slice(2)) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (!a.startsWith('--')) o._.push(a); else if (argv[i + 1] === undefined || argv[i + 1].startsWith('--')) o[a.slice(2)] = true; else o[a.slice(2)] = argv[++i] }
  return o;
}
export const fail = m => { console.error(m); process.exit(1) };
// the comment at the top of a tool is its manual: shown when it is started without words it knows
export const usage = url => fail(fs.readFileSync(fileURLToPath(url), 'utf8').split('\n').filter((l, i, a) => l.startsWith('//') && a.slice(0, i).every(x => x.startsWith('//'))).map(l => l.slice(3)).join('\n'));

// PW_CHANNEL=chrome uses the Chrome on this machine instead of Playwright's own browser
export async function launch() {
  const { chromium } = await import('@playwright/test');
  return chromium.launch({ channel: process.env.PW_CHANNEL, args: ['--mute-audio', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
}
// a blank page that can import the repo's own modules (/src/…, /node_modules/…) without a server
const TYPE = { js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', woff2: 'font/woff2' };
export async function repoPage(browser, viewport = { width: 1200, height: 800 }) {
  const page = await browser.newPage({ viewport }); page.on('pageerror', e => console.error('page error:', e.message));
  await page.route('http://repo.test/**', r => { const p = decodeURIComponent(new URL(r.request().url()).pathname); if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><body>' });
    const f = path.join(ROOT, p); return f.startsWith(ROOT) && fs.existsSync(f) ? r.fulfill({ contentType: TYPE[f.split('.').pop()] || 'application/octet-stream', body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' }) });
  await page.goto('http://repo.test/'); return page;
}
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// html cells with a name under each, as one picture
export async function sheet(browser, cells, { out, cols = 6, width = 200, dark = false, css = '' }) {
  const page = await repoPage(browser, { width: cols * (width + 10) + 20, height: 400 });
  await page.setContent(`<style>body{margin:10px;display:grid;grid-template-columns:repeat(${cols},${width}px);align-content:start;gap:10px;background:${dark ? '#0e0f0e' : '#f7f5ef'};color:${dark ? '#ecebe6' : '#1c1b19'};font:600 12px ui-monospace,Consolas,monospace}.c{background:${dark ? '#171816' : '#e6e2d6'};border-radius:8px;padding:10px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:8px;text-align:center}.c svg,.c img{flex:none;max-width:100%;max-height:170px}.c small{font-weight:400;opacity:.7}${css}</style>${cells.map(([name, html, note]) => `<div class="c">${html}<div>${esc(name)}${note ? `<br><small>${esc(note)}</small>` : ''}</div></div>`).join('')}`);
  await page.waitForTimeout(150); const file = `${OUT}/${out}.png`; await page.screenshot({ path: file, fullPage: true }); await page.close(); console.log(file); return file;
}

// ---------- letter pictures: ['.r.', 'rwr'], one letter a colour of the palette, a dot is empty
export const looks = () => import('../../src/scripts/season-looks.js');
export const size = rows => [Math.max(...rows.map(r => r.length)), rows.length];
export function problems(rows, pal) {
  const w = rows[0]?.length, out = []; if (!rows.length) out.push('no rows');
  rows.forEach((r, i) => { if (r.length !== w) out.push(`row ${i + 1} has ${r.length} letters, the first has ${w}`) });
  const odd = new Set(rows.join('').split('').filter(c => c !== '.' && !pal[c])); if (odd.size) out.push('letters without a colour: ' + [...odd].join(' ')); return out;
}
export function svg(rows, pal, k = 8) {
  const [w, h] = size(rows); let d = '';
  rows.forEach((r, y) => { for (let x = 0; x < r.length;) { let n = 1; while (r[x + n] === r[x]) n++; if (pal[r[x]]) d += `<path fill="${pal[r[x]]}" d="M${x} ${y}h${n}v1h-${n}z"/>`; x += n } });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * k}" height="${h * k}" shape-rendering="crispEdges">${d}</svg>`;
}
export const code = (name, rows) => `${/^[a-z_$][\w$]*$/i.test(name) ? name : `'${name}'`}: [${rows.map(r => `'${r}'`).join(', ')}],`;

// ---------- pictures one after the other into a clip. frames: [{ file, ms }]. as: gif, webp, webm, mp4 (needs ffmpeg)
export function clip(frames, out, as = 'webp', { fps = 30, colours = 128 } = {}) {
  if (spawnSync('ffmpeg', ['-version']).status !== 0) fail('ffmpeg is not installed or not on the PATH');
  const list = `${OUT}/.list.txt`, file = `${OUT}/${out}.${as}`, name = f => `file '${path.resolve(f.file).replace(/\\/g, '/')}'\nduration ${(f.ms / 1000).toFixed(4)}\n`;
  fs.writeFileSync(list, frames.map(name).join('') + name(frames.at(-1)).split('\n')[0] + '\n');
  const even = 'pad=ceil(iw/2)*2:ceil(ih/2)*2', how = { gif: ['-filter_complex', `fps=${Math.min(fps, 50)},split[a][b];[a]palettegen=max_colors=${colours}:reserve_transparent=1[p];[b][p]paletteuse=dither=none`, '-loop', '0'],
    webp: ['-vf', `fps=${fps}`, '-c:v', 'libwebp_anim', '-lossless', '1', '-loop', '0'], webm: ['-vf', `fps=${fps},${even}`, '-c:v', 'libvpx-vp9', '-crf', '32', '-b:v', '0', '-pix_fmt', 'yuv420p'], mp4: ['-vf', `fps=${fps},${even}`, '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'] }[as];
  if (!how) fail('--as gif, webp, webm or mp4'); const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, ...how, file], { encoding: 'utf8' }); fs.rmSync(list, { force: true });
  if (r.status) fail('ffmpeg: ' + r.stderr); console.log(file, `${fs.statSync(file).size / 1024 | 0} KB`); return file;
}
export const tmp = name => { const d = `${OUT}/.${name}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); return d };
export const drop = d => fs.rmSync(d, { recursive: true, force: true });

// ---------- the site as a visitor sees it (look.mjs, clip.mjs)
export const SIZES = { phone: [412, 915], desktop: [1440, 900] };
export const address = (at, base = 'http://localhost:4321') => base.replace(/\/$/, '') + '/' + at.replace(/^home$/, '').replace(/^\//, '');
// an automated browser never gets the arrival animation, so this one says it is a person's. window.__arrival notes what it showed
export async function visitor(browser, size, { theme, day } = {}) {
  const [width, height] = SIZES[size] || fail('--size phone or desktop'), phone = size === 'phone', errors = [];
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, userAgent: `Mozilla/5.0 (${phone ? 'Linux; Android 14; K' : 'Windows NT 10.0; Win64; x64'}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 ${phone ? 'Mobile ' : ''}Safari/537.36` }), page = await ctx.newPage();
  await ctx.addInitScript(([theme, at]) => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false }); try { if (theme) localStorage.setItem('theme', theme) } catch {}
    if (at) { const Real = Date, off = at - Real.now(); window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off) } static now() { return Real.now() + off } } }
    const log = window.__arrival = [], f = () => { const o = document.getElementById('m3i'), on = document.documentElement?.classList.contains('m3i-on'), has = c => o.classList.contains(c), s = !o ? log.length || document.readyState !== 'loading' ? 'over' : '' : !on ? '' : has('out') ? 'leaves' : has('again') ? 'reload bar' : has('on') ? 'word and town' : 'boot log'; if (s && log.at(-1)?.[0] !== s) log.push([s, performance.timeOrigin + performance.now()]); if (s !== 'over') setTimeout(f, 10) }; f();
  }, [theme || null, day ? Date.parse(day) : 0]);
  await page.route(/music\/.*\.mp3/, r => r.abort()); page.on('pageerror', e => errors.push(e.message));
  return { ctx, page, errors };
}
// the arrival is over, or this page has none. On a live address only the home page counts: the host shows a check page before it
export const over = (page, live = false) => page.waitForFunction(live => document.getElementById('stats') ? !document.getElementById('m3i') && __arrival.at(-1)?.[0] === 'over' : !live && document.readyState === 'complete', live, { timeout: 30_000 });
