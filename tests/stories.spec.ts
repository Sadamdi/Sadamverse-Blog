// Stories from the event packs: one runs, the Event Book lists it and counts its variant.
import { test, expect } from '@playwright/test';

test('a story runs and its variant lands in the book', async ({ page }) => {
  test.setTimeout(180_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  await page.goto('http://localhost:4321/#evtest');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(5));
  await page.waitForTimeout(2000);
  await page.evaluate(() => document.querySelector('.ft')!.scrollIntoView({ block: 'end' }));
  const keys: string[] = await page.evaluate(() => (window as any).__ev.stories());
  expect(keys.length).toBeGreaterThan(20);
  expect(keys).toContain('lost kitten');
  // cast a = student, b = satpam, at the bus stop, first ending
  await page.evaluate(() => (window as any).__ev.story('lost kitten', [0, 0, 0, 0], true));
  await page.locator('[data-a=book]').click();
  await expect(page.locator('.eb-list li.on', { hasText: 'lost kitten' })).toHaveCount(1);
  await expect(page.locator('.eb-sum b')).toHaveText(/^1\/[\d,]+ variants$/);
  const v = await page.evaluate(() => JSON.parse(localStorage.getItem('sv-evvar') || '{}'));
  expect(v.earth).toEqual(['lost kitten#0.0.0.0']);
  // nothing from the story is left on the street
  await expect(page.locator('.ac .bub', { hasText: 'grey kitten' })).toHaveCount(0);
});
