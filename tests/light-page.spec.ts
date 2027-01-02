// The first download stays small, and a weak device gets the lighter hero: see "Light by default" in docs/structure.md.
import { readdirSync, readFileSync } from 'node:fs';
import { test, expect, type Page } from './base';

const URL = 'http://localhost:4321/';
const seen = (page: Page) => { const l: string[] = []; page.on('request', r => l.push(r.url())); return l };

test('pictures further down wait, and the CV page loads when its button is pressed', async ({ page }) => {
  const urls = seen(page);
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForTimeout(2000);
  for (const f of ['cv-3-p1.webp', 'himatif-2.jpg', 'deepnotes.webp', 'shots/sekitarkampus']) expect(urls.filter(u => u.includes(f)), f).toEqual([]);
  await page.locator('#cvBtn').click();
  await expect.poll(() => page.evaluate(() => { const i = document.querySelector<HTMLImageElement>('.cv-pages img')!; return i.complete && i.naturalWidth > 0 })).toBe(true);
  await page.locator('#cvSkip').click();
  await expect(page.locator('#cvx')).toHaveClass(/read/, { timeout: 15_000 });
});

test('a weak device skips the voxel layer, still gets past the boot screen, and draws the hero one to one', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 2 });
    // the boot screen skips automated browsers; this test wants to see it leave
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
    Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 Chrome/140 Safari/537.36' });
  });
  const urls = seen(page);
  await page.goto(URL, { waitUntil: 'load' });
  await expect(page.locator('#m3i')).toHaveCount(1);
  await expect(page.locator('#m3i')).toHaveCount(0, { timeout: 12_000 });
  await expect(page.locator('html')).not.toHaveClass(/m3i-on/);
  await page.waitForFunction(() => (window as any).__ready);
  const c = await page.evaluate(() => { const e = document.querySelector<HTMLCanvasElement>('#scene')!; return { r: e.width / e.clientWidth, no3d: !!document.querySelector('.hero.no3d') } });
  if (!c.no3d) expect(c.r).toBeCloseTo(1, 1);
  expect(urls.filter(u => /voxel-fx/.test(u))).toEqual([]);
});

test('phone: the theme button and the CV button sit at the right edge of the nav', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'phone layout only');
  await page.goto(URL, { waitUntil: 'load' });
  const gap = await page.evaluate(() => document.querySelector('nav .wrap')!.getBoundingClientRect().right - document.querySelector('#cvBtn')!.getBoundingClientRect().right);
  expect(Math.abs(gap)).toBeLessThan(1.5);
});

test('the top nav keeps the CV button inside from 861 px up, also with a 15 px scrollbar', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one browser is enough');
  await page.goto(URL, { waitUntil: 'load' });
  for (const width of [861, 900, 960, 961, 1024, 1080, 1081, 1100, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const over = await page.evaluate(() => {
      const nav = document.querySelector<HTMLElement>('nav')!; nav.style.right = '15px';
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const wrap = document.querySelector('nav .wrap')!, end = wrap.getBoundingClientRect().right - parseFloat(getComputedStyle(wrap).paddingRight);
      return { cv: box('#cvBtn').right - end, links: box('nav ul').right - box('nav .r').left };
    });
    expect(over.cv, `${width}px`).toBeLessThan(1);
    expect(over.links, `${width}px`).toBeLessThan(-8);
  }
});

test('the HIMATIF platform shows a different picture in each place', async ({ page }) => {
  await page.goto(URL, { waitUntil: 'load' });
  await expect(page.locator('#tl .tth img[src*="himatif"]')).toHaveCount(2);
  const src = await page.evaluate(() => [...document.querySelectorAll('#work img[src], #grid .card img, #tl .tth img')].map(i => i.getAttribute('src')!).filter(s => s.includes('himatif')));
  expect(src).toHaveLength(4);
  expect(new Set(src).size).toBe(4);
});

test('the text copy of each picture that PHP serves matches its file', () => {
  const text = (f: string) => readFileSync(`public/${f}.php`, 'utf8').match(/base64_decode\('([^']+)'\)/)![1];
  for (const [php, pic] of [['himatif', 'himatif-2.jpg'], ...['himatif-berita', 'himatif-store', 'himatif-enco', 'hero-desk-2', 'gandengin'].map(n => [n, `${n}.webp`]), ['pics/cv-3-p1', 'cv-3-p1.webp'], ['pics/cv-3-p2', 'cv-3-p2.webp'], ...[0, 1, 2, 3, 4, 5].map(i => [`shots-gandengin-0${i}`, `shots/gandengin/0${i}.webp`])])
    expect(text(php) === readFileSync(`public/assets/${pic}`).toString('base64'), pic).toBe(true);
  // public/pics holds the newer ones, a whole folder of pictures at a time
  for (const dir of ['certs-2', 'shots/smart-2', 'shots/skakmat-2', 'shots/sekitarkampus-2']) for (const f of readdirSync(`public/assets/${dir}`)) {
    expect(text(`pics/${dir.replace('/', '-')}-${f.replace('.webp', '')}`) === readFileSync(`public/assets/${dir}/${f}`).toString('base64'), f).toBe(true);
  }
});

test('phone: Repo, Live demo and Details line up on a project card', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'phone layout only');
  await page.goto(URL, { waitUntil: 'load' });
  // the cards tilt in while they scroll into view, so measure them flat
  await page.addStyleTag({ content: '#grid,#grid *{animation:none!important;transition:none!important;transform:none!important}' });
  const off = await page.evaluate(() => [...document.querySelectorAll('#grid .card .acts')].filter(a => a.children.length > 1 && (a as HTMLElement).offsetParent).map(a => {
    const mid = [...a.children].map(e => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return (r.top + r.bottom) / 2 });
    return Math.max(...mid) - Math.min(...mid);
  }));
  expect(off.length).toBeGreaterThan(0);
  expect(Math.max(...off)).toBeLessThan(1);
});

test('without WebGL the desk picture stays off the text from 861 px up', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one browser is enough');
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext as any;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) { return /webgl/.test(t) ? null : get.call(this, t, ...a) } as any;
  });
  await page.goto(URL, { waitUntil: 'load' });
  await expect(page.locator('.hero')).toHaveClass(/no3d/, { timeout: 15_000 });
  for (const width of [861, 900, 1024, 1180, 1300, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    const gap = await page.evaluate(() => {
      // lay a box out with the size the background gets, 2 % from the right as in site.css
      const s = document.querySelector<HTMLElement>('#scene')!, d = document.createElement('div');
      d.style.cssText = `position:absolute;height:1px;width:${getComputedStyle(s).backgroundSize.replace(/ auto$/, '')}`; s.parentElement!.appendChild(d);
      const w = d.getBoundingClientRect().width; d.remove();
      const right = Math.max(...['#h1', '.hero .lede'].map(q => { const g = document.createRange(); g.selectNodeContents(document.querySelector(q)!); return g.getBoundingClientRect().right }));
      return (s.clientWidth - w) * .98 - right;
    });
    expect(gap, `${width}px`).toBeGreaterThan(4);
  }
});
