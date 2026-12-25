// The music player's box and its covers (public/js/mp-window.js, public/js/player.js): a window on a wide screen, a sheet
// with three heights on a phone. The layout has to follow the size it has now, never one it had before.
import fs from 'node:fs';
import { test, expect, type Page } from './base';

const HOME = 'http://localhost:4321/', ROOM = HOME + 'playground.html';
const KEY = (url: string) => url === ROOM ? 'sv-mp-lay-pg' : 'sv-mp-lay2';
const keep = (page: Page, url: string, lay: unknown) => page.addInitScript(([k, v]) => { try { if (!sessionStorage.getItem('t')) { sessionStorage.setItem('t', '1'); localStorage.setItem(k, v) } } catch {} }, [KEY(url), JSON.stringify(lay)]);

async function start(page: Page, url = HOME) {
  await page.goto(url, { waitUntil: 'load' });
  await expect(page.locator('#mpList li').first()).toBeAttached();
  await page.evaluate(() => { document.getElementById('m3i')?.remove(); document.getElementById('help')?.setAttribute('hidden', '') });
  await page.evaluate(() => document.getElementById('mpPill')!.click());
  await page.waitForTimeout(600);
}
const play = async (page: Page, title = 'Terbuang') => {
  await page.evaluate(t => ([...document.querySelectorAll('#mpList li')].find(l => l.textContent!.includes(t)) as HTMLElement).click(), title);
  await expect(page.locator('#mpLy p.wl').first()).toBeAttached();
  await expect.poll(() => page.evaluate(() => (document.getElementById('mpAu') as HTMLAudioElement).currentTime)).toBeGreaterThan(0);
};
const seek = async (page: Page, t: number) => { await page.evaluate(t => { (document.getElementById('mpAu') as HTMLAudioElement).currentTime = t }, t); await expect(page.locator('#mpLy p.on')).toHaveCount(1); await page.waitForTimeout(700) };
const look = (page: Page) => page.evaluate(() => {
  const q = (s: string) => document.querySelector(s) as HTMLElement, r = (s: string) => q(s).getBoundingClientRect(), m = r('#mp'), on = q('#mpLy p.on'), pane = r('#mpLy');
  return {
    x: Math.round(m.x), y: Math.round(m.y), w: Math.round(m.width), h: Math.round(m.height), right: Math.round(innerWidth - m.right), under: Math.round(innerHeight - m.bottom),
    inside: m.left >= -1 && m.top >= -1 && m.right <= innerWidth + 1 && m.bottom <= innerHeight + 1, cls: q('#mp').className,
    tabs: r('.mp-tabs').height, pane: pane.height, foot: r('#mpFt').height, bars: q('#mpV').clientHeight,
    line: on && pane.height ? (on.getBoundingClientRect().top - pane.top) / pane.height : -1,
    covered: r('#mpFt').height > 0 && r('#mpFt').top < pane.bottom - 1, over: document.documentElement.scrollWidth - innerWidth,
  };
});
const moving = (page: Page) => page.evaluate(async () => {
  const c = document.getElementById('mpV') as HTMLCanvasElement, sum = () => { const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 41) s = (s * 31 + d[i]) | 0; return s };
  const a = sum(); for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 60)); if (sum() !== a) return true } return false;
});
// a drag through some points, with a finger on the phone and the mouse elsewhere
async function drag(page: Page, touch: boolean, pts: number[][], slow = true) {
  if (!touch) { await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down(); for (const [x, y] of pts.slice(1)) { await page.mouse.move(x, y, { steps: 10 }); await page.waitForTimeout(40) } await page.mouse.up() }
  else {
    const c = await page.context().newCDPSession(page), send = (type: string, x = 0, y = 0) => c.send('Input.dispatchTouchEvent', { type: type as any, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await send('touchStart', pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) for (let k = 1; k <= 10; k++) { await send('touchMove', pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k / 10, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k / 10); await page.waitForTimeout(12) }
    if (slow) await page.waitForTimeout(140);
    await send('touchEnd');
  }
  await page.waitForTimeout(750);
}
const whole = (s: Awaited<ReturnType<typeof look>>) => { expect(s.tabs, s.cls).toBeGreaterThan(20); expect(s.pane, s.cls).toBeGreaterThan(60); expect(s.covered).toBe(false); expect(s.inside, JSON.stringify(s)).toBe(true); expect(s.over).toBe(0) };

for (const url of [HOME, ROOM]) {
  const where = url === HOME ? 'home' : 'playground';
  test(`${where}: a player that was resized before opens with its tabs and lyrics`, async ({ page }) => {
    await keep(page, url, { a: { side: 'l', v: 't', y: .1 }, w: { w: 380, h: 640 }, sh: 'f' });
    await start(page, url); await play(page);
    const s = await look(page); whole(s); expect(s.bars).toBeGreaterThan(10); expect(await moving(page)).toBe(true);
  });

  test(`${where}: small and large again in one drag`, async ({ page }, info) => {
    const phone = info.project.name === 'mobile';
    await start(page, url); await play(page);
    let s = await look(page);
    if (phone) {
      expect(s.cls).toContain('sheet'); expect([s.x, s.right, s.under]).toEqual([0, 0, 0]); whole(s);
      const x = s.w / 2, top = s.y + 12;
      await drag(page, true, [[x, top], [x, 915 - 190], [x, 40]]);
      s = await look(page); expect(s.h).toBeGreaterThan(880);
    } else {
      const x = s.x + s.w - 6, y = s.y + s.h - 6;
      await drag(page, false, [[x, y], [x - 90, s.y + 200], [x + 60, y - 20]]);
      s = await look(page); expect(s.h).toBeGreaterThan(400);
    }
    whole(s); expect(await moving(page)).toBe(true);
  });
}

test('minimise and back: the tabs, the lyrics and the bars return', async ({ page }) => {
  await start(page); await play(page); await seek(page, 52);
  const dot = () => page.locator('.mp-bar i').nth(1).evaluate((e: HTMLElement) => e.click());
  await dot(); await page.waitForTimeout(600);
  let s = await look(page); expect(s.tabs).toBe(0); expect(s.h).toBeLessThan(260); expect(s.inside).toBe(true);
  await dot(); await page.waitForTimeout(600);
  s = await look(page); whole(s); expect(s.line).toBeGreaterThan(.05); expect(s.line).toBeLessThan(.2); expect(await moving(page)).toBe(true);
});

test('lyrics: the first line waits at its place with a countdown, and the sung line keeps its place at any size', async ({ page }, info) => {
  const phone = info.project.name === 'mobile';
  await start(page); await play(page);
  const first = await page.evaluate(() => { const p = document.querySelector('#mpLy p')!, r = document.getElementById('mpLy')!.getBoundingClientRect(); return { cd: (p as HTMLElement).dataset.cd, at: (p.getBoundingClientRect().top - r.top) / r.height } });
  expect(first.cd).toBe('●●●'); expect(first.at).toBeLessThan(.2);
  await seek(page, 52); // between two words of one long line, so the line doesn't change under the test
  await page.locator('#mpPP').click();
  const lines: number[] = [(await look(page)).line];
  if (phone) for (const y of [40, 915 - 500]) { const s = await look(page); await drag(page, true, [[200, s.y + 12], [200, y]]); lines.push((await look(page)).line) }
  else for (const dy of [-220, 180, -120]) { const s = await look(page); await drag(page, false, [[s.x + s.w / 2, s.y + 3], [s.x + s.w / 2, s.y + 3 - dy]]); lines.push((await look(page)).line) }
  for (const l of lines) { expect(l, lines.join()).toBeGreaterThan(.05); expect(l, lines.join()).toBeLessThan(.2) }
});

test('lyrics: a visitor who scrolls by hand is not pulled back by a new size', async ({ page }, info) => {
  await start(page); await play(page); await seek(page, 52); await page.locator('#mpPP').click();
  const ly = page.locator('#mpLy'); await ly.dispatchEvent('wheel'); await ly.evaluate(e => { e.scrollTop = 500 }); await page.waitForTimeout(200);
  const firstLine = () => ly.evaluate(e => [...e.children].findIndex(p => (p as HTMLElement).offsetTop + (p as HTMLElement).offsetHeight > e.scrollTop));
  const was = await firstLine(), s = await look(page);
  if (info.project.name === 'mobile') await drag(page, true, [[200, s.y + 12], [200, 40]]); else await drag(page, false, [[s.x + s.w / 2, s.y + 3], [s.x + s.w / 2, s.y + 150]]);
  expect(await firstLine()).toBe(was);
  await page.locator('#mpSync').click(); await page.waitForTimeout(700);
  expect((await look(page)).line).toBeLessThan(.2);
});

test('phone: the sheet has three heights, remembers one, and closes when it is pulled off', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'phone layout only');
  await start(page);
  const h = async () => (await look(page)).h, half = await h();
  expect(half).toBeGreaterThan(380); expect(half).toBeLessThan(620);
  await page.locator('.mp-grab').tap(); await page.waitForTimeout(500); const full = await h(); expect(full).toBeGreaterThan(880);
  await drag(page, true, [[200, 25], [200, 915 - 190]]); const small = await h(); expect(small).toBeLessThan(240);
  expect(await page.evaluate(() => innerHeight - document.querySelector('.mp-ctl .pp')!.getBoundingClientRect().bottom)).toBeGreaterThan(6);
  await page.reload({ waitUntil: 'load' }); await start(page); expect(await h()).toBe(small);
  await drag(page, true, [[200, 915 - small + 12], [200, 905]], false);
  await expect(page.locator('#mp')).toBeHidden();
  // on its side: two columns, so the lyrics still fit next to the controls
  await page.setViewportSize({ width: 915, height: 412 }); await page.waitForTimeout(400);
  await page.evaluate(() => document.getElementById('mpPill')!.click()); await page.waitForTimeout(600); await play(page);
  const s = await look(page); expect(s.cls).toContain('wide'); whole(s);
  await page.setViewportSize({ width: 412, height: 915 }); await page.waitForTimeout(600); expect(await h()).toBe(small);
});

test('phone: tabs, rows and buttons are big enough for a finger', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'phone layout only');
  await start(page); await page.locator('[data-t=ls]').tap();
  const low = await page.evaluate(() => [...document.querySelectorAll('.mp-tabs button,#mpList li,.mp-ctl button')].filter(e => (e as HTMLElement).offsetHeight).map(e => Math.round(e.getBoundingClientRect().height)).filter(h => h < 40));
  expect(low).toEqual([]);
  await expect.poll(() => page.evaluate(() => (document.querySelector('#mpList .cv') as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await page.locator('#mpLs').evaluate(e => { e.scrollTop = 200 }); await page.locator('[data-t=ly]').tap(); await page.locator('[data-t=ls]').tap();
  expect(await page.locator('#mpLs').evaluate(e => Math.round(e.scrollTop))).toBe(200);
  await page.locator('[data-t=sr]').tap(); await page.locator('#mpQi').tap(); await page.waitForTimeout(500);
  expect((await look(page)).h).toBeGreaterThan(880);
});

test('desktop: arrow keys resize, two clicks on the bar bring the size back, and a wide window keeps its side', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'the window');
  await start(page); const a = await look(page);
  await page.locator('.mp-rz').focus(); for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+ArrowRight'); await page.waitForTimeout(600);
  let s = await look(page); expect(s.w).toBe(a.w + 240); expect(s.x).toBeLessThan(20);
  await drag(page, false, [[s.x + s.w - 3, s.y + 200], [1300, s.y + 200]]);
  s = await look(page); expect(s.w).toBeGreaterThan(1200); expect(s.x).toBeLessThan(20); whole(s);
  await page.locator('.mp-bar span').dblclick(); await page.waitForTimeout(600);
  s = await look(page); expect(s.w).toBe(a.w); expect(s.h).toBe(a.h);
  await drag(page, false, [[s.x + 200, s.y + 16], [1200, 300]]); s = await look(page); expect(s.right).toBeLessThan(20); whole(s);
});

test('a broken saved layout is ignored', async ({ page }) => {
  await keep(page, HOME, { a: { side: 'x', y: null }, w: { w: 'wide' }, big: 3, sh: 7 });
  await start(page); whole(await look(page));
});

const JPG = fs.readFileSync('public/music/covers/barasuara-terbuang-dalam-waktu.jpg');
const cover = (page: Page) => page.evaluate(() => (document.getElementById('mpC') as HTMLImageElement).src.slice(0, 15));
test('covers: one that arrives cut is fetched again', async ({ page }) => {
  let n = 0; await page.route('**/covers/barasuara*', r => r.fulfill({ contentType: 'image/jpeg', body: ++n < 2 ? JPG.subarray(0, JPG.length / 2) : JPG }));
  await start(page); await play(page);
  // the song before it had a cover too, so look at the bytes on screen and not only at the kind of address
  await expect.poll(() => page.evaluate(async () => { const s = (document.getElementById('mpC') as HTMLImageElement).src; return s.startsWith('blob:') ? (await (await fetch(s)).blob()).size : 0 })).toBe(JPG.length);
  expect(n).toBe(2);
});
test('covers: a song whose cover never arrives gets a drawn one', async ({ page }) => {
  await page.route('**/covers/barasuara*', r => r.fulfill({ contentType: 'image/jpeg', body: JPG.subarray(0, JPG.length / 2) }));
  await start(page); await play(page); await page.waitForTimeout(2500);
  expect(await cover(page)).toBe('data:image/png;');
  expect(await page.evaluate(() => (document.getElementById('mpPc') as HTMLImageElement).naturalWidth)).toBe(300);
});
