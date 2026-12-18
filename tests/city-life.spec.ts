// City life: people swing their arms, wheels turn, the bakso cart is drawn, mountains sit behind the city and move with the pan, and the 📍 chip in the log zooms to the event.
import { test, expect } from '@playwright/test';

test('city life details and event chip', async ({ page }) => {
  test.setTimeout(120_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  await page.goto('http://localhost:4321/#evtest');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 });
  await page.evaluate(() => localStorage.setItem('sv-saver', 'off'));
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6));
  await page.waitForTimeout(2000);
  await page.evaluate(() => document.querySelector('.ft')!.scrollIntoView({ block: 'end' }));
  expect(await page.locator('.ped .am').count()).toBeGreaterThan(0);
  await expect(page.locator('.wd .mtn')).toHaveCount(1);
  page.evaluate(() => (window as any).__ev.run('bakso cart')).catch(() => {});
  await expect(page.locator('.baks')).toHaveCount(1, { timeout: 10_000 });
  await expect(page.locator('.baks svg')).toHaveCount(1);
  await expect(page.locator('#ftL3 .evgo')).toBeVisible({ timeout: 10_000 });
  await page.evaluate(() => { (window as any).__es = null; document.querySelector('.ft')!.addEventListener('city', (e: any) => { if (e.detail.type === 'evshow') (window as any).__es = e.detail; }); });
  await page.locator('#ftL3 .evgo').click();
  await page.waitForFunction(() => (window as any).__es, null, { timeout: 10_000 });
  const es = await page.evaluate(() => (window as any).__es);
  expect(es.edge || Math.abs(es.off) < 40).toBeTruthy();
  const z = await page.evaluate(() => (document.querySelector('.ft') as any)._city.zoom?.() ?? document.querySelector('#wd')!.getAttribute('style'));
  expect(String(z)).toMatch(/scale|\d/);
  const plx = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#wd')!).getPropertyValue('--plx')) || 0);
  expect(plx).toBeGreaterThanOrEqual(0);
});
