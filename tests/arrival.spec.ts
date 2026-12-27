// The arrival animation (Intro.astro): who gets it, and that the letters land on the logo.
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

test('every letter of the word lands on its own letter in the logo', async ({ page }) => {
  await visitor(page);
  // the moment the flight starts, wind it to its end and measure
  await page.addInitScript(() => { const f = () => { const o = document.querySelector('.m3i.out'); if (!o) return requestAnimationFrame(f);
    const t = document.querySelector('nav .logo')!.firstChild!, r = document.createRange();
    (window as any).__off = [...o.querySelectorAll('.m3i-w span')].map((s, i) => { const a = s.getAnimations().find(x => (x.effect as KeyframeEffect).getKeyframes().some(k => k.transform))!; a.pause(); a.currentTime = a.effect!.getComputedTiming().endTime as number;
      r.setStart(t, i); r.setEnd(t, i + 1); const to = r.getBoundingClientRect(); r.selectNodeContents(s); const me = r.getBoundingClientRect();
      return Math.max(Math.abs(me.left - to.left), Math.abs(me.top - to.top), Math.abs(me.height - to.height)) }) }; requestAnimationFrame(f) });
  await page.goto(URL, { waitUntil: 'load' });
  await expect.poll(() => page.evaluate(() => (window as any).__off?.length), { timeout: 20_000 }).toBe(10);
  for (const d of await page.evaluate(() => (window as any).__off as number[])) expect(d).toBeLessThan(1.5);
  await over(page);
  await expect(page.locator('#h1')).toHaveCSS('opacity', '1');
  await expect(page.locator('nav .logo')).toHaveCSS('opacity', '1');
});

test('the town wears the theme of the day, and Nyepi gets the letters alone', async ({ page }) => {
  await visitor(page);
  // the town's own hold is stretched, so a slow machine still sees it
  await page.addInitScript(() => { const f = () => { const o = document.getElementById('m3i') as any; if (o && o._hold) { (window as any).__town = { log: o.querySelector('.m3i-n').textContent.trim(), letters: [...o.querySelectorAll('.m3i-w span')].map((s: any) => s.style.color), hung: o.querySelectorAll('.m3w-h canvas').length, thing: o.querySelectorAll('.m3w-t').length, over: document.documentElement.scrollWidth - innerWidth } } else setTimeout(f, 15) }; f() });
  const town = () => page.evaluate(() => (window as any).__town);
  await page.goto(URL + '#season-merdeka-2', { waitUntil: 'commit' });
  await expect.poll(town, { timeout: 20_000 }).toMatchObject({ letters: Array.from({ length: 10 }, (_, i) => i % 2 ? 'rgb(255, 255, 255)' : 'rgb(220, 38, 38)'), thing: 1, over: 0 });
  expect((await town()).hung).toBeGreaterThan(4);
  expect((await town()).log).toMatch(/independence|merdeka/);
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

test('the screen boots first: the log runs, then the town lights up; a reload fills a bar instead', async ({ page }) => {
  await visitor(page);
  // notes what was on screen when the log was up and when the word took over
  await page.addInitScript(() => { const w = window as any; w.__boot = []; w.__town = false; const f = () => { const o = document.getElementById('m3i'); if (o?.querySelector('.m3w')) w.__town = true; if (o?.classList.contains('run')) { const s = o.classList.contains('again') ? 'bar' : o.classList.contains('on') ? 'word' : 'log', wide = Math.max(...[...o.querySelectorAll(s === 'bar' ? '.m3i-r p,.m3i-r span' : '.m3i-log p')].map(p => p.scrollWidth + p.getBoundingClientRect().left)) <= innerWidth; if (w.__boot.at(-1)?.[0] !== s) w.__boot.push([s, wide]) } if (!o && w.__boot.length) return; requestAnimationFrame(f) }; f() });
  const boot = () => page.evaluate(() => (window as any).__boot);
  await page.goto(URL, { waitUntil: 'commit' }); await page.waitForSelector('#stats', { state: 'attached' }); await over(page);
  expect(await boot()).toEqual([['log', true], ['word', true]]);
  await page.reload({ waitUntil: 'domcontentloaded' }); await over(page);
  expect(await boot()).toEqual([['bar', true]]);
  // the town never shows on a reload, and the bar knows today's colours and thing from the page before
  const bar = await page.evaluate(() => JSON.parse(sessionStorage.getItem('sv-bar')!));
  expect(bar.c.length).toBeGreaterThan(0); expect(bar.p).toContain('data:image/png');
  expect(await page.evaluate(() => (window as any).__town)).toBe(false);
});

test('every reload gets the short one: down the page, in a preview, and after a long break', async ({ page }) => {
  await visitor(page);
  for (const hash of ['#work', '#season-imlek-2']) {
    await page.goto('about:blank'); await page.goto(URL + hash, { waitUntil: 'domcontentloaded' });
    expect(await seen(page)).toEqual(hash === '#work' ? [] : ['full']);
    await page.evaluate(() => localStorage.setItem('sv-visit', '1'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    expect(await seen(page), hash).toEqual(['short']);
    await over(page);
  }
});

test('nothing plays on a reload under an open project', async ({ page }) => {
  await visitor(page);
  await page.goto(URL + '#p/kelilink', { waitUntil: 'domcontentloaded' }); await page.reload({ waitUntil: 'load' });
  expect(await seen(page)).toEqual([]);
});

test('the keys of the reload itself do not skip it, another key does', async ({ page }) => {
  await visitor(page);
  // all keys in one go, the moment the animation runs, so a slow machine doesn't let it end in between
  await page.addInitScript(() => { const f = () => { const o = document.querySelector('.m3i.run'); if (!o) return setTimeout(f, 10);
    const press = (key: string, more = {}) => { dispatchEvent(new KeyboardEvent('keydown', { key, ...more })); return o.classList.contains('out') };
    (window as any).__keys = [press('Control', { ctrlKey: true }), press('r', { ctrlKey: true }), press('F5', { repeat: true }), press('Enter')] }; f() });
  await page.goto(URL, { waitUntil: 'commit' });
  await expect.poll(() => page.evaluate(() => (window as any).__keys), { timeout: 20_000 }).toEqual([false, false, false, true]);
  await over(page);
});
