// The Skills section shows the stack as a small system diagram; tapping a part filters the chips, and project cards get their own accent.
import { test, expect } from '@playwright/test';

test('skills map filters and cards get an accent', async ({ page }) => {
  test.setTimeout(90_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  await page.goto('http://localhost:4321/');
  await page.waitForFunction(() => (window as any).__ready, null, { timeout: 60_000 });
  await page.locator('#skills').scrollIntoViewIfNeeded();
  const nodes = page.locator('.smap .sn');
  await expect(nodes).toHaveCount(8, { timeout: 15_000 });
  await page.locator('.smap .sn[data-n="db"]').click();
  await expect(page.locator('#skf .chip[data-k="data"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.smap .sn[data-n="db"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.smap-out')).toContainText('Database:');
  await page.locator('.smap .sn[data-n="db"]').click();
  await expect(page.locator('#skf .chip[data-k="all"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#grid').scrollIntoViewIfNeeded();
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('#grid .card')!).getPropertyValue('--acc').trim())).toMatch(/^hsl\(/);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(over).toBeLessThanOrEqual(0);
});
