// The arrival animation (Intro.astro): who gets it, and that the letters land on the name.
import { test, expect, type Page } from './base';

const URL = 'http://localhost:4321/';
// automated browsers never get the animation, so these tests look like a visitor; __seen notes every form it takes
const visitor = (page: Page) => page.addInitScript(() => {
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
  Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 Chrome/140 Safari/537.36' });
  const seen: string[] = (window as any).__seen = [];
  new MutationObserver(() => {
    const o = document.getElementById('m3i'); if (!o || !document.documentElement.classList.contains('m3i-on')) return;
    const s = o.classList.contains('again') ? 'short' : 'full'; if (!seen.includes(s)) seen.push(s);
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
});
const seen = (page: Page) => page.evaluate(() => (window as any).__seen as string[]);
const over = (page: Page) => expect(page.locator('#m3i')).toHaveCount(0, { timeout: 20_000 });

test('a new browser that the host checks first still gets the full animation, then the short one on a reload', async ({ page }) => {
  await visitor(page);
  let checked = false;
  await page.route(u => u.pathname === '/' && !u.search, r => { if (checked) return r.continue(); checked = true; return r.fulfill({ contentType: 'text/html', body: '<script>location.href="/?i=1"</script>' }) });
  await page.goto(URL, { waitUntil: 'commit' });
  await page.waitForSelector('#stats', { state: 'attached' });
  expect(await seen(page)).toEqual(['full']);
  expect(page.url()).toBe(URL);
  await over(page);
  await expect(page.locator('html')).not.toHaveClass(/m3i-on/);
  await page.reload({ waitUntil: 'domcontentloaded' });
  expect(await seen(page)).toEqual(['short']);
  await over(page);
});

test('moving inside the site, a deep link and reduced motion open the page at once', async ({ page }) => {
  await visitor(page);
  await page.route(u => u.pathname === '/inside.html', r => r.fulfill({ contentType: 'text/html', body: '<a href="/">home</a>' }));
  await page.goto(URL + 'inside.html'); await page.locator('a').click(); await page.waitForSelector('#stats', { state: 'attached' });
  expect(await seen(page)).toEqual([]);
  await page.goto('about:blank'); await page.goto(URL + '#contact', { waitUntil: 'domcontentloaded' });
  expect(await seen(page)).toEqual([]);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('about:blank'); await page.goto(URL, { waitUntil: 'domcontentloaded' });
  expect(await seen(page)).toEqual([]);
});

test('every letter of SADAM lands on its own letter in the name', async ({ page }) => {
  await visitor(page);
  // the moment the flight starts, wind it to its end and measure
  await page.addInitScript(() => { const f = () => { const o = document.querySelector('.m3i.out'); if (!o) return requestAnimationFrame(f);
    const h = document.getElementById('h1')!, t = h.firstChild!, at = h.textContent!.indexOf('Adam'), r = document.createRange();
    (window as any).__off = [...o.querySelectorAll('span')].map((s, i) => { const a = s.getAnimations().find(x => (x.effect as KeyframeEffect).getKeyframes().some(k => k.transform))!; a.pause(); a.currentTime = a.effect!.getComputedTiming().endTime as number;
      const k = i ? at + i - 1 : 0; r.setStart(t, k); r.setEnd(t, k + 1); const to = r.getBoundingClientRect(); r.selectNodeContents(s); const me = r.getBoundingClientRect();
      return Math.max(Math.abs(me.left - to.left), Math.abs(me.top - to.top), Math.abs(me.height - to.height)) }) }; requestAnimationFrame(f) });
  await page.goto(URL, { waitUntil: 'load' });
  await expect.poll(() => page.evaluate(() => (window as any).__off?.length), { timeout: 20_000 }).toBe(5);
  for (const d of await page.evaluate(() => (window as any).__off as number[])) expect(d).toBeLessThan(1.5);
  await over(page);
  await expect(page.locator('#h1')).toHaveCSS('opacity', '1');
});

test('the town wears the theme of the day, and Nyepi gets the letters alone', async ({ page }) => {
  await visitor(page);
  // the town's own hold is stretched, so a slow machine still sees it
  await page.addInitScript(() => { const f = () => { const o = document.getElementById('m3i') as any; if (o && o._hold) { (window as any).__town = { letters: [...o.querySelectorAll('span')].map((s: any) => s.style.color), hung: o.querySelectorAll('.m3w-h canvas').length, thing: o.querySelectorAll('.m3w-t').length, over: document.documentElement.scrollWidth - innerWidth } } else setTimeout(f, 15) }; f() });
  const town = () => page.evaluate(() => (window as any).__town);
  await page.goto(URL + '#season-merdeka-2', { waitUntil: 'commit' });
  await expect.poll(town, { timeout: 20_000 }).toMatchObject({ letters: ['rgb(220, 38, 38)', 'rgb(255, 255, 255)', 'rgb(220, 38, 38)', 'rgb(255, 255, 255)', 'rgb(220, 38, 38)'], thing: 1, over: 0 });
  expect((await town()).hung).toBeGreaterThan(4);
  await over(page);
  await page.goto('about:blank'); await page.goto(URL + '#season-nyepi', { waitUntil: 'commit' });
  await page.waitForSelector('.m3i.run', { state: 'attached' }); await over(page);
  expect(await town()).toBeUndefined();
});

test('a tap skips it', async ({ page }) => {
  await visitor(page);
  await page.goto(URL, { waitUntil: 'commit' });
  await page.waitForSelector('.m3i.run'); await page.evaluate(() => dispatchEvent(new Event('pointerdown')));
  await expect(page.locator('#m3i')).toHaveCount(0, { timeout: 3_000 });
  await expect(page.locator('html')).not.toHaveClass(/m3i-on/);
});
