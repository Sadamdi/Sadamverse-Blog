// Stickers, stacked sections, and the cable that switches the screens on in Selected work: "Scroll scenes" in docs/structure.md.
import { test, expect, type Page } from '@playwright/test';

const URL = 'http://localhost:4321/';
const jump = (page: Page, id: string, by = 0) => page.evaluate(([id, by]) => {
  document.documentElement.style.scrollBehavior = 'auto';
  scrollTo(0, document.getElementById(id as string)!.getBoundingClientRect().top + scrollY + (by as number));
}, [id, by] as const);
const shiftOf = (page: Page, sel: string) => page.evaluate(s => {
  const t = getComputedStyle(document.querySelector(s)!).transform;
  return t === 'none' ? { y: 0, k: 1 } : { y: new DOMMatrix(t).m42, k: new DOMMatrix(t).a };
}, sel);

// a CI runner with few cores counts as a weak phone, which gets these scenes switched on and still; test the moving version
test.beforeEach(({ page }) => page.addInitScript(() => {
  Object.defineProperty(navigator, 'deviceMemory', { get: () => 8, configurable: true });
  Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8, configurable: true });
}));

test('every section title has its sticker, and the pictures wait until they are near', async ({ page }) => {
  const urls: string[] = []; page.on('request', r => urls.push(r.url()));
  await page.goto(URL, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  expect(urls.filter(u => /scroll-scenes/.test(u))).toEqual([]);
  await jump(page, 'skills');
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('.stk')].filter(i => i.naturalWidth > 0).length)).toBe(6);
});

test('the cable comes down with the page and switches each screen on', async ({ page }) => {
  await page.goto(URL, { waitUntil: 'load' });
  await jump(page, 'work', -300);
  await expect(page.locator('#work.cabled .cab')).toHaveCount(1);
  await expect(page.locator('#work .work.lit')).toHaveCount(0);
  await page.evaluate(() => document.querySelector('#work .work .vis')!.scrollIntoView({ block: 'center' }));
  await expect(page.locator('#work .work').first()).toHaveClass(/lit/);
  await expect(page.locator('#work .work').last()).not.toHaveClass(/lit/);
  await jump(page, 'more');
  await expect(page.locator('#work .work.lit')).toHaveCount(4);
});

test('a section stays in place and shrinks while the next one covers it, and links still land', async ({ page }) => {
  await page.goto(URL, { waitUntil: 'load' });
  const vh = await page.evaluate(() => innerHeight);
  // half of Selected work is covered; jump again on every try, because the skills list above can still grow while the page loads
  await expect.poll(async () => { await jump(page, 'more', -vh / 2); await page.waitForTimeout(150); const s = await shiftOf(page, '#work > .unit'); return s.y > vh * .4 && s.k < .98 }, { timeout: 15_000 }).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // from here, with that section moved out of its place, a link to it goes to its real top
  await page.evaluate(() => document.querySelector<HTMLAnchorElement>('nav ul a[href="#work"]')!.click());
  await expect.poll(() => page.evaluate(() => Math.abs(document.getElementById('work')!.getBoundingClientRect().top))).toBeLessThan(90);
});

test('a weak phone gets every screen on and nothing pinned', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'phone only');
  await page.addInitScript(() => Object.defineProperty(navigator, 'deviceMemory', { get: () => 2, configurable: true }));
  await page.goto(URL, { waitUntil: 'load' });
  await jump(page, 'work', 200);
  await expect(page.locator('#work .work.lit')).toHaveCount(4);
  await jump(page, 'more', -300);
  expect((await shiftOf(page, '#work > .unit')).y).toBe(0);
});

test('reduced motion: every screen is on and nothing is moved', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(URL, { waitUntil: 'load' });
  await jump(page, 'work', 200);
  await expect(page.locator('#work .work.lit')).toHaveCount(4);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('#work .vis')!).transform)).toBe('none');
  expect(await page.locator('.cab b').count()).toBe(0);
});
