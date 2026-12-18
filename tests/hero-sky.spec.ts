// The hero desk and the contact card follow the city's clock and weather: night, dusk and rain reach both.
import { test, expect } from '@playwright/test';

test('hero and contact follow the city sky', async ({ page }) => {
  test.setTimeout(90_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  await page.goto('http://localhost:4321/');
  await page.waitForFunction(() => (window as any).__ready, null, { timeout: 60_000 });
  const hero = page.locator('.hero');
  test.skip(await hero.evaluate((e) => e.classList.contains('no3d')), 'no WebGL here, the sky rides on the 3D desk');
  await expect(hero).toHaveAttribute('data-sky', /^(day|dawn|dusk|night)/);
  await page.evaluate(() => document.dispatchEvent(new CustomEvent('svsky', { detail: { h: 22, wx: false } })));
  await expect(hero).toHaveAttribute('data-sky', 'night');
  await page.evaluate(() => document.dispatchEvent(new CustomEvent('svsky', { detail: { h: 18, wx: true } })));
  await expect(hero).toHaveAttribute('data-sky', 'dusk rain');
  await expect(page.locator('html')).toHaveAttribute('data-sky', 'dusk rain');
  const op = await page.evaluate(() => getComputedStyle(document.querySelector('.contact')!, '::before').opacity);
  expect(Number(op)).toBeGreaterThan(0);
});
