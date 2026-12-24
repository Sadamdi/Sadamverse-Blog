// Phone reading: what steps aside on the way down, and the lists that start folded (src/scripts/phone.js).
import { test, expect, type Page } from '@playwright/test';

const URL = 'http://localhost:4321/';
const by = async (page: Page, dy: number, n = 6) => { for (let i = 0; i < n; i++) { await page.evaluate(d => scrollBy({ top: d, behavior: 'instant' }), dy); await page.waitForTimeout(50) } };
const box = (page: Page, s: string) => page.evaluate(s => { const r = document.querySelector(s)!.getBoundingClientRect(); return { x: r.x, w: r.width, right: r.right } }, s);
const shown = (page: Page, s: string) => page.evaluate(s => [...document.querySelectorAll<HTMLElement>(s)].filter(e => e.offsetHeight > 0).length, s);

test('phone: the music pill and the nav button step aside while reading down', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'phone layout only');
  // the pill dragged to the right side: it has to keep its right edge
  await page.addInitScript(() => localStorage.setItem('sv-mp-lay2', JSON.stringify({ a: { side: 'r', v: 'b', y: .8 } })));
  await page.goto(URL, { waitUntil: 'load' });
  const full = await box(page, '#mpPill');
  await page.evaluate(() => scrollTo({ top: 4000, behavior: 'instant' }));
  await by(page, 40);
  await expect.poll(async () => (await box(page, '#mpPill')).w).toBeLessThan(46);
  expect(Math.abs((await box(page, '#mpPill')).right - full.right)).toBeLessThan(2);
  await expect.poll(async () => { const b = await box(page, '.dk-b'); return Math.round(412 - b.x) }).toBeLessThan(26);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  expect(await page.evaluate(() => !!document.querySelector('.m3-vx.on'))).toBe(false);
  await by(page, -30);
  await expect.poll(async () => (await box(page, '#mpPill')).w).toBeGreaterThan(100);
  await page.locator('#mpPill').tap();
  await expect(page.locator('#mp')).toBeVisible();
});

test('long lists start folded on phones only, and open with their button, a filter or a search', async ({ page }, info) => {
  const phone = info.project.name === 'mobile';
  await page.goto(URL, { waitUntil: 'load' });
  const all = await page.locator('#grid .card').count(), ti = await page.locator('#tl .ti').count();
  const more = page.locator('.grid-more'), early = page.locator('.tl-more');
  if (!phone) {
    expect(await shown(page, '#grid .card')).toBe(all);
    expect(await shown(page, '#tl .ti')).toBe(ti);
    await expect(more).toBeHidden();
    await expect(early).toBeHidden();
    return;
  }
  expect(await shown(page, '#grid .card')).toBe(6);
  await expect(more).toHaveText(`show all ${all}`);
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  await page.locator('#q').fill('go');
  await expect(more).toBeHidden();
  const hits = +(await page.locator('#count').textContent())!.split(' ')[0];
  expect(await shown(page, '#grid .card')).toBe(hits);
  await page.locator('#q').fill('');
  await more.click();
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  expect(await shown(page, '#grid .card')).toBe(all);
  const hidden = +(await early.textContent())!.match(/\d+/)![0];
  expect(await shown(page, '#tl .ti')).toBe(ti - hidden);
  await early.click();
  await expect(early).toHaveAttribute('aria-expanded', 'true');
  expect(await shown(page, '#tl .ti')).toBe(ti);
});

test('phone: a link to a folded project still opens it', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile', 'phone layout only');
  await page.goto(URL + '#p/tastify', { waitUntil: 'load' });
  await expect(page.locator('#dt')).toHaveText('Tastify', { timeout: 10_000 });
});
