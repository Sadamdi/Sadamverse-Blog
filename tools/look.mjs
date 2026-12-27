// Look at the page the way a visitor does. Everything it makes goes to tools/_cap/ (ignored by git).
//
//   node tools/look.mjs still "home,#season-natal-3,#work"      one sheet of stills: every address on a phone and a desktop
//   node tools/look.mjs film "#season-natal-3" [--reload]     one sheet of frames: the arrival, or the reload
//   node tools/look.mjs art natal,hantu                       every picture of these themes' looks, straight from the data (no site needed)
//   node tools/look.mjs live https://a.example,https://b.example   the live addresses: a first visit, two reloads, a reload at #work
//
// An address is home, #something or playground.html; without a / in front, because Git Bash turns that into a Windows path.
// still and film read the built site on http://localhost:4321 (npm run build, then npm run preview), or --base <address>.
//   --size phone|desktop   only one of them (film: phone unless told otherwise)
//   --theme light|dark     the page's theme, light unless told otherwise
//   --day 2027-06-15T10:00 the visitor's date and hour; without it the real one. A #season- address brings its own day
//   --step 150 --frames 18 film: ms between two frames, and how many
//   --out name             the name of the sheet
// PW_CHANNEL=chrome uses the Chrome on this machine instead of Playwright's own browser.
// It prints page errors and sideways scroll and ends with exit code 1 if there were any.
import fs from 'node:fs';
import { chromium } from '@playwright/test';

const [cmd, what = 'home', ...rest] = process.argv.slice(2), opt = (k, d) => { const i = rest.indexOf('--' + k); return i < 0 ? d : rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[i + 1] : true };
const BASE = opt('base', 'http://localhost:4321').replace(/\/$/, ''), DIR = 'tools/_cap', theme = opt('theme', 'light'), day = opt('day'), SIZES = { phone: [412, 915], desktop: [1440, 900] };
const url = at => BASE + '/' + at.replace(/^home$/, '').replace(/^\//, '');
const list = what.split(',').map(s => s.trim()).filter(Boolean); let bad = 0;
if (!['still', 'film', 'art', 'live'].includes(cmd)) { console.error('usage: node tools/look.mjs still|film|art|live <what> [options], see the top of the file'); process.exit(1) }
fs.mkdirSync(DIR, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL, args: ['--mute-audio', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });

// a page that looks like a visitor's: an automated browser never gets the arrival animation
async function open(size) {
  const [width, height] = SIZES[size], phone = size === 'phone', ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, userAgent: `Mozilla/5.0 (${phone ? 'Linux; Android 14; K' : 'Windows NT 10.0; Win64; x64'}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 ${phone ? 'Mobile ' : ''}Safari/537.36` }), page = await ctx.newPage(), errors = [];
  await ctx.addInitScript(([theme, at]) => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false }); try { if (theme) localStorage.setItem('theme', theme) } catch {}
    if (at) { const Real = Date, off = at - Real.now(); window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off) } static now() { return Real.now() + off } } }
    // what the arrival showed and when, for film and live
    const log = window.__arrival = []; const f = () => { const o = document.getElementById('m3i'), on = document.documentElement?.classList.contains('m3i-on'), s = !document.body ? '' : !o ? 'over' : !on ? '' : o.classList.contains('out') ? 'leaves' : o.classList.contains('again') ? 'reload bar' : o.classList.contains('on') ? 'word and town' : 'boot log'; if (s && log.at(-1)?.[0] !== s) log.push([s, performance.timeOrigin + performance.now()]); if (s !== 'over') setTimeout(f, 10) }; f();
  }, [cmd === 'live' ? null : theme, day ? Date.parse(day) : 0]);
  await page.route(/music\/.*\.mp3/, r => r.abort()); page.on('pageerror', e => errors.push(e.message));
  return { ctx, page, errors };
}
// the arrival is over, or this page has none. On a live address only the home page counts: the host shows a check page before it
const over = page => page.waitForFunction(live => document.getElementById('stats') ? !document.getElementById('m3i') && __arrival.at(-1)?.[0] === 'over' : !live && document.readyState === 'complete', cmd === 'live', { timeout: 30_000 });
const report = async (name, page, errors) => { const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 0 || errors.length) bad++; console.log(name, wide > 0 ? `SCROLLS SIDEWAYS by ${wide} px` : 'no sideways scroll', errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'no errors') };
// pictures side by side with their names
async function sheet(items, cols, width, out) {
  const p = await browser.newPage({ viewport: { width: cols * width, height: 600 } });
  await p.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;align-items:flex-start;background:#888">${items.map(([name, jpg]) => `<div style="position:relative"><img width="${width - 4}" style="display:block;margin:2px" src="data:image/jpeg;base64,${jpg}"><b style="position:absolute;left:6px;top:6px;padding:0 4px;background:#000b;color:#fff;font:600 12px monospace">${name.replace(/</g, '&lt;')}</b></div>`).join('')}`);
  await p.screenshot({ path: `${DIR}/${out}.png`, fullPage: true }); await p.close(); console.log(`${DIR}/${out}.png`);
}

if (cmd === 'still') {
  const shots = [], sizes = opt('size') ? [opt('size')] : ['phone', 'desktop'];
  for (const size of sizes) for (const at of list) { const { ctx, page, errors } = await open(size); await page.goto(url(at), { waitUntil: 'load' }); await over(page); await page.waitForTimeout(1800);
    shots.push([`${size} ${at}`, (await page.screenshot({ type: 'jpeg', quality: 85 })).toString('base64'), size]); await report(`${size} ${at}`, page, errors); await ctx.close() }
  for (const size of sizes) await sheet(shots.filter(s => s[2] === size), size === 'phone' ? Math.min(6, list.length) : Math.min(3, list.length), size === 'phone' ? 300 : 640, `${opt('out', 'still')}-${size}`);
}

if (cmd === 'film') {
  const size = opt('size', 'phone'), step = +opt('step', 150), n = +opt('frames', 18), { ctx, page, errors } = await open(size), frames = [], cdp = await ctx.newCDPSession(page), from = url(what);
  if (opt('reload')) { await page.goto(from, { waitUntil: 'load' }); await over(page) }
  cdp.on('Page.screencastFrame', f => { frames.push([f.metadata.timestamp * 1000, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) });
  const [maxWidth, maxHeight] = SIZES[size]; await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth, maxHeight });
  await (opt('reload') ? page.reload({ waitUntil: 'commit' }) : page.goto(from, { waitUntil: 'commit' })); await over(page); await page.waitForTimeout(900); await cdp.send('Page.stopScreencast');
  const log = await page.evaluate(() => __arrival), t0 = log[0][1]; console.log(log.map(([s, t]) => `${s} at ${Math.round(t - t0)} ms`).join(', '));
  await report(`${size} ${what}`, page, errors);
  await sheet([...Array(n)].map((_, i) => [`${i * step}`, (frames.findLast(f => f[0] <= t0 + i * step) || frames[0])[1]]), size === 'phone' ? 9 : 6, size === 'phone' ? 200 : 330, opt('out', 'film'));
  await ctx.close();
}

if (cmd === 'art') {
  const L = await import('../src/scripts/season-looks.js'), year = +(day || new Date().toISOString()).slice(0, 4), svg = ([rows, pal], k) => `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" width="${rows[0].length * k}" height="${rows.length * k}" shape-rendering="crispEdges">${L.flatSvg(rows, pal)}</svg>`;
  const cells = list.flatMap(id => (L.NAMES[id] || []).map((name, i) => { const l = i && L.introOf(id, i + 1, year); return `<div>${l ? svg(l.thing, 8) + (l.charms || []).map(c => svg(c, 4)).join(' ') : '<i>the pack draws this one</i>'}<p>${id} ${i + 1}<br>${name}</p></div>` }));
  if (!cells.length) { console.error('no theme called ' + what); process.exit(1) }
  const p = await browser.newPage({ viewport: { width: 1200, height: 600 } }); await p.setContent(`<style>body{margin:12px;display:grid;grid-template-columns:repeat(6,1fr);align-content:start;gap:8px;background:#f3f1ec;font:600 13px sans-serif}div{background:#fff;border-radius:8px;padding:10px;text-align:center}p{margin:6px 0 0}</style>${cells.join('')}`);
  await p.screenshot({ path: `${DIR}/${opt('out', 'art')}.png`, fullPage: true }); console.log(`${DIR}/${opt('out', 'art')}.png`);
}

if (cmd === 'live') await Promise.all(list.map(async (host, i) => {
  const { ctx, page, errors } = await open(opt('size', 'phone')), at = `address ${i + 1}`; // never the address itself: this output ends up in logs and chats
  const say = async k => { await over(page); const log = await page.evaluate(() => __arrival); console.log(at, k.padEnd(16), log.map(l => l[0]).join(' > '), `${Math.round(log.at(-1)[1] - log[0][1])} ms`) };
  try { await page.goto(host.replace(/\/$/, '') + '/', { waitUntil: 'commit' }); await say('first visit'); for (const n of [1, 2]) { await page.reload({ waitUntil: 'commit' }); await say('reload ' + n) }
    await page.evaluate(() => { location.hash = '#work' }); await page.reload({ waitUntil: 'commit' }); await say('reload at #work'); await report(at, page, errors) } catch (e) { bad++; console.log(at, 'FAILED', e.message.split('\n')[0].replace(/https?:\/\/\S+/g, 'the address')) }
  await ctx.close();
}));
await browser.close(); process.exit(bad ? 1 : 0);
