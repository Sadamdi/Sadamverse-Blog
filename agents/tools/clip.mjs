// Records the page as it moves, into a file to send or to put in a project's details.
//
//   node agents/tools/clip.mjs home --seconds 6                       the page, webm
//   node agents/tools/clip.mjs "#season-natal-3" --as gif --width 360  smaller, as a gif (gif, webp, webm, mp4)
//   node agents/tools/clip.mjs "#work" --scroll 1600 --seconds 5       scrolls down 1600 px while it records
//   node agents/tools/clip.mjs home --click "#mpPill"                  clicks something first
//   node agents/tools/clip.mjs home --arrival                          from the first moment, with the arrival animation
//
// Reads http://localhost:4321 (npm run build, npm run preview), or --base. --size desktop, --theme dark, --day 2027-06-15T10:00.
// The frames are the ones the browser drew: on a busy computer there are fewer. Needs ffmpeg.
import fs from 'node:fs';
import { address, args, clip, drop, launch, over, tmp, usage, visitor } from './lib.mjs';

const a = args(), at = a._[0]; if (!at) usage(import.meta.url);
const b = await launch(), { ctx, page, errors } = await visitor(b, a.size === 'desktop' ? 'desktop' : 'phone', { theme: a.theme || 'light', day: a.day }), dir = tmp('clip'), shots = [], from = address(at, a.base);
const cdp = await ctx.newCDPSession(page), v = page.viewportSize(), begin = async () => { cdp.on('Page.screencastFrame', f => { shots.push([f.metadata.timestamp * 1000, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}) }); await cdp.send('Page.startScreencast', { format: 'png', maxWidth: +(a.width || v.width), maxHeight: 4000 }) };
const ms = +(a.seconds || 5) * 1000;
if (a.arrival) { await begin(); await page.goto(from, { waitUntil: 'commit' }); await over(page); await page.waitForTimeout(800) }
else { await page.goto(from, { waitUntil: 'load' }); await over(page); await page.waitForTimeout(1200); if (a.click) { await page.locator(a.click).first().click(); await page.waitForTimeout(500) } await begin();
  if (a.scroll) await page.evaluate(([d, ms]) => new Promise(r => { const y = scrollY, t0 = performance.now(); document.documentElement.style.scrollBehavior = 'auto'; const f = () => { const t = Math.min(1, (performance.now() - t0) / ms), e = t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; scrollTo(0, y + d * e); t < 1 ? requestAnimationFrame(f) : r() }; f() }), [+a.scroll, ms]); else await page.waitForTimeout(ms) }
const end = Date.now(); await cdp.send('Page.stopScreencast'); await b.close();
const frames = shots.map(([t, d], i) => { const file = `${dir}/${String(i).padStart(4, '0')}.png`; fs.writeFileSync(file, Buffer.from(d, 'base64')); return { file, ms: Math.max(10, (shots[i + 1]?.[0] ?? Math.min(end, t + 400)) - t) } });
console.log(`${frames.length} frames in ${((shots.at(-1)[0] - shots[0][0]) / 1000).toFixed(1)} s${errors.length ? ', ERRORS ' + errors[0] : ''}`); clip(frames, a.out || 'clip', a.as || 'webm', { fps: a.as === 'gif' ? 15 : 30 }); drop(dir);
