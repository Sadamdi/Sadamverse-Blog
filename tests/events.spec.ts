// The Event Book lists every event on the three worlds and marks the ones that ran, with the campaigns on top; the graphics menu switches power saver.
import { test, expect } from '@playwright/test';

test('event book and power saver', async ({ page }) => {
  test.setTimeout(120_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  await page.goto('http://localhost:4321/#evtest');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6));
  await page.waitForTimeout(2000);
  await page.evaluate(() => document.querySelector('.ft')!.scrollIntoView({ block: 'end' }));
  await page.evaluate(() => (window as any).__ev.run('city bus'));
  await page.locator('[data-a=book]').click();
  const earth = page.locator('[data-eb=earth] small');
  await expect(earth).toHaveText(/^[1-9]\d*\/\d{3,}$/);
  await expect(page.locator('.eb-list li.on', { hasText: 'city bus' })).toHaveCount(1);
  // the three campaigns sit over the list, each with its chapter count and the world of its next chapter
  await expect(page.locator('.eb-cp')).toHaveCount(3);
  await expect(page.locator('.eb-cp').first()).toHaveText(/Road to the stars · 0\/8 · next chapter on Earth/);
  await page.locator('[data-eb=moon]').click();
  // the Moon's 6 events, then its crew stories of packs moon-1 and moon-2 (worlds/stories.js) once loaded
  await expect(page.locator('[data-eb=moon] small')).toHaveText(/\/68$/);
  await page.locator('[data-eb=mars]').click();
  // Mars: its 5 world events, then the crew stories of packs mars-1 and mars-2
  await expect(page.locator('[data-eb=mars] small')).toHaveText(/\/66$/);
  // the actions you can give a passer-by have a tab of their own
  await page.locator('[data-eb=acts]').click();
  await expect(page.locator('[data-eb=acts] small')).toHaveText(/^0\/1\d\d$/);
  await page.locator('[data-a=gfx]').click();
  await page.locator('[data-fx=on]').click();
  await expect(page.locator('html')).toHaveClass(/fx-low/);
  await page.locator('[data-fx=off]').click();
  await expect(page.locator('html')).not.toHaveClass(/fx-low/);
  await page.locator('[data-fx=auto]').click();
});
