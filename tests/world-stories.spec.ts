// The crew's stories on the Moon: the pack loads when the world opens, a story plays at the base with its radio log,
// and the Event Book's Moon tab lists it and counts its variant.
import { test, expect } from './base';

test('a Moon story plays at the base and lands in the book', async ({ page }) => {
  test.setTimeout(180_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  await page.addInitScript(() => {
    localStorage.setItem('city-worlds', JSON.stringify({ moon: 1, mars: 0 }));
    localStorage.setItem('city-ride', JSON.stringify({ seen: { moon: 1 }, mode: 'skip' }));
  });
  await page.goto('http://localhost:4321/#evtest');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(5));
  await page.waitForTimeout(2000);
  await page.evaluate(() => document.querySelector('.ft')!.scrollIntoView({ block: 'end' }));
  await page.locator('[data-a=wld]').click();
  await page.locator('[data-w=moon]').click();
  await expect(page.locator('.wl-scn[data-w=moon]')).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(() => (window as any).__wst?.ready(), null, { timeout: 30_000 });
  // keep the base from starting a story of its own, and let any that already started finish
  await page.evaluate(() => (window as any).__wst.hold(true));
  await page.waitForFunction(() => !(window as any).__wst.busy(), null, { timeout: 60_000 });
  await expect(page.locator('.wl-np')).toHaveCount(0, { timeout: 10_000 });
  await page.locator('[data-b=free]').click(); // on a phone the radio waits until the mission board is closed
  const run = page.evaluate(() => (window as any).__wst.run('first steps of a rookie'));
  await expect(page.locator('.wl-rlog p').first()).toBeVisible({ timeout: 30_000 });
  await run;
  const v = await page.evaluate(() => JSON.parse(localStorage.getItem('sv-evvar') || '{}'));
  expect(v.moon?.[0]).toMatch(/^first steps of a rookie#/);
  // the story's people leave the base when it ends
  await expect(page.locator('.wl-np')).toHaveCount(0, { timeout: 10_000 });
  await page.locator('[data-a=book]').click();
  await page.locator('[data-eb=moon]').click();
  await expect(page.locator('.eb-list li.on', { hasText: 'first steps of a rookie' })).toHaveCount(1);
  await expect(page.locator('.eb-sum b')).toHaveText(/^1\/[\d,]+ variants$/);
});

test('a Mars story plays at the base and lands in the book', async ({ page }) => {
  test.setTimeout(180_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  await page.addInitScript(() => {
    localStorage.setItem('city-worlds', JSON.stringify({ moon: 1, mars: 1 }));
    localStorage.setItem('city-ride', JSON.stringify({ seen: { moon: 1, mars: 1 }, mode: 'skip' }));
  });
  await page.goto('http://localhost:4321/#evtest');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(5));
  await page.waitForTimeout(2000);
  await page.evaluate(() => document.querySelector('.ft')!.scrollIntoView({ block: 'end' }));
  await page.locator('[data-a=wld]').click();
  await page.locator('[data-w=mars]').click();
  await expect(page.locator('.wl-scn[data-w=mars]')).toBeVisible({ timeout: 30_000 });
  await page.waitForFunction(() => (window as any).__wst?.ready(), null, { timeout: 30_000 });
  await page.evaluate(() => (window as any).__wst.hold(true));
  await page.waitForFunction(() => !(window as any).__wst.busy(), null, { timeout: 60_000 });
  await page.locator('[data-b=free]').click(); // on a phone the radio waits until the mission board is closed
  const run = page.evaluate(() => (window as any).__wst.run('first sol jitters'));
  await expect(page.locator('.wl-rlog p').first()).toBeVisible({ timeout: 30_000 });
  await run;
  const v = await page.evaluate(() => JSON.parse(localStorage.getItem('sv-evvar') || '{}'));
  expect(v.mars?.[0]).toMatch(/^first sol jitters#/);
  await page.locator('[data-a=book]').click();
  await page.locator('[data-eb=mars]').click();
  await expect(page.locator('.eb-list li.on', { hasText: 'first sol jitters' })).toHaveCount(1);
});
