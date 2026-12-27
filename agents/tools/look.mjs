// Look at the page the way a visitor does. The pictures go to agents/work/out/ (ignored by git).
//
//   node agents/tools/look.mjs still "home,#season-natal-3,#work"   one sheet of stills: every address on a phone and a desktop
//   node agents/tools/look.mjs film "#season-natal-3" [--reload]    one sheet of frames: the arrival, or the reload
//   node agents/tools/look.mjs art natal,hantu                      every picture of these themes' looks, straight from the data (no site needed)
//   node agents/tools/look.mjs live https://a.example,https://b.example   the live addresses: a first visit, two reloads, a reload at #work
//
// An address is home, #something or playground.html; without a / in front, because Git Bash turns that into a Windows path.
// still and film read the built site on http://localhost:4321 (npm run build, then npm run preview), or --base <address>.
//   --size phone|desktop   only one of them (film and live: phone unless told otherwise)
//   --theme light|dark     the page's theme, light unless told otherwise
//   --day 2027-06-15T10:00 the visitor's date and hour; without it the real one. A #season- address brings its own day
//   --step 150 --frames 18 film: ms between two frames, and how many
//   --out name             the name of the sheet
// It prints page errors and sideways scroll and ends with exit code 1 if there were any.
import { address, args, fail, launch, looks, OUT, over, sheet, SIZES, svg, usage, visitor } from './lib.mjs';

const a = args(), [cmd, what = 'home'] = a._, list = what.split(',').map(s => s.trim()).filter(Boolean), as = { theme: a.theme || 'light', day: a.day }; let bad = 0;
if (!['still', 'film', 'art', 'live'].includes(cmd)) usage(import.meta.url);
const browser = await launch();
const report = async (name, page, errors) => { const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 0 || errors.length) bad++; console.log(name, wide > 0 ? `SCROLLS SIDEWAYS by ${wide} px` : 'no sideways scroll', errors.length ? 'ERRORS ' + errors.slice(0, 3).join(' | ') : 'no errors') };
// photos side by side, their names on them
async function photos(items, cols, width, out) {
  const p = await browser.newPage({ viewport: { width: cols * width, height: 600 } });
  await p.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;align-items:flex-start;background:#888">${items.map(([name, jpg]) => `<div style="position:relative"><img width="${width - 4}" style="display:block;margin:2px" src="data:image/jpeg;base64,${jpg}"><b style="position:absolute;left:6px;top:6px;padding:0 4px;background:#000b;color:#fff;font:600 12px monospace">${name.replace(/</g, '&lt;')}</b></div>`).join('')}`);
  await p.screenshot({ path: `${OUT}/${out}.png`, fullPage: true }); await p.close(); console.log(`${OUT}/${out}.png`);
}

if (cmd === 'still') for (const size of a.size ? [a.size] : ['phone', 'desktop']) {
  const shots = [], phone = size === 'phone';
  for (const at of list) { const { ctx, page, errors } = await visitor(browser, size, as); await page.goto(address(at, a.base), { waitUntil: 'load' }); await over(page); await page.waitForTimeout(1800);
    shots.push([`${size} ${at}`, (await page.screenshot({ type: 'jpeg', quality: 85 })).toString('base64')]); await report(`${size} ${at}`, page, errors); await ctx.close() }
  await photos(shots, Math.min(phone ? 6 : 3, list.length), phone ? 300 : 640, `${a.out || 'still'}-${size}`);
}

if (cmd === 'film') {
  const size = a.size || 'phone', phone = size === 'phone', step = +(a.step || 150), n = +(a.frames || 18), { ctx, page, errors } = await visitor(browser, size, as), frames = [], cdp = await ctx.newCDPSession(page), from = address(what, a.base), [maxWidth, maxHeight] = SIZES[size];
  if (a.reload) { await page.goto(from, { waitUntil: 'load' }); await over(page) }
  cdp.on('Page.screencastFrame', f => { frames.push([f.metadata.timestamp * 1000, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth, maxHeight });
  await (a.reload ? page.reload({ waitUntil: 'commit' }) : page.goto(from, { waitUntil: 'commit' })); await over(page); await page.waitForTimeout(900); await cdp.send('Page.stopScreencast');
  const log = await page.evaluate(() => __arrival), t0 = log[0][1]; console.log(log.map(([s, t]) => `${s} at ${Math.round(t - t0)} ms`).join(', ')); await report(`${size} ${what}`, page, errors);
  await photos([...Array(n)].map((_, i) => [`${i * step}`, (frames.findLast(f => f[0] <= t0 + i * step) || frames[0])[1]]), phone ? 9 : 6, phone ? 200 : 330, a.out || 'film'); await ctx.close();
}

if (cmd === 'art') {
  const L = await looks(), year = +(a.day || new Date().toISOString()).slice(0, 4);
  const cells = list.flatMap(id => (L.NAMES[id] || fail('no theme called ' + id)).map((name, i) => { const l = i && L.introOf(id, i + 1, year); return [`${id} ${i + 1}`, l ? `<div>${svg(...l.thing, 8)}<br>${(l.charms || []).map(c => svg(...c, 4)).join(' ')}</div>` : '<i>the pack draws this one</i>', name] }));
  await sheet(browser, cells, { out: a.out || 'art', cols: 6, width: 190 });
}

if (cmd === 'live') await Promise.all(list.map(async (host, i) => {
  const { ctx, page, errors } = await visitor(browser, a.size || 'phone'), at = `address ${i + 1}`; // never the address itself: this output ends up in logs and chats
  const say = async k => { await over(page, true); const log = await page.evaluate(() => __arrival); if (log.length < 2) bad++; console.log(at, k.padEnd(16), log.map(l => l[0]).join(' > '), log.length < 2 ? 'NO ANIMATION' : `${Math.round(log.at(-1)[1] - log[0][1])} ms`) };
  try { await page.goto(host.replace(/\/$/, '') + '/', { waitUntil: 'commit' }); await say('first visit'); for (const n of [1, 2]) { await page.reload({ waitUntil: 'commit' }); await say('reload ' + n) }
    await page.evaluate(() => { location.hash = '#work' }); await page.reload({ waitUntil: 'commit' }); await say('reload at #work'); await report(at, page, errors) } catch (e) { bad++; console.log(at, 'FAILED', e.message.split('\n')[0].replace(/https?:\/\/\S+/g, 'the address')) }
  await ctx.close();
}));
await browser.close(); process.exit(bad ? 1 : 0);
