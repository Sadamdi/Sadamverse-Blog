// Page extras: navbar marker, Resume as a rail line with stations, stats odometer and voxel chart, playground preview.
import { test, expect } from '@playwright/test';

test('page extras load after first paint', async ({ page }) => {
  test.setTimeout(90_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  // reduced motion: the terminal prints at once, so the check does not wait on the typing (slow in a headless software GPU)
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://localhost:4321/');
  await page.waitForFunction(() => (window as any).__ready, null, { timeout: 60_000 });
  await page.waitForFunction(() => document.getElementById('pf-css'), null, { timeout: 20_000 });
  await expect(page.locator('nav ul .nv-ind')).toHaveCount(1);
  await expect(page.locator('#tl.mrt.still .mrt-tr')).toHaveCount(1);
  expect(await page.locator('#tl .st').count()).toBeGreaterThan(10);
  await expect(page.locator('#tl .st').first()).toHaveText('ED1');
  await page.evaluate(() => document.querySelector('.term')!.scrollIntoView({ block: 'center' }));
  await expect(page.locator('.term')).toHaveClass(/on/, { timeout: 10_000 });
  await expect(page.locator('.term .odo')).toHaveCount(5);
  expect(await page.locator('.tvx .cb').count()).toBeGreaterThan(5);
  // the odometer follows the real number once the count finishes
  await expect.poll(() => page.evaluate(() => {
    const n = document.querySelector('.term .num[data-n]') as HTMLElement, o = n.nextElementSibling as HTMLElement;
    const ds = [...o.querySelectorAll('.od>span')].map((s) => Math.round(-parseFloat((s as HTMLElement).style.transform.replace(/[^\d.-]/g, '')) / 1.7));
    return ds.join('') === n.dataset.n;
  }), { timeout: 10_000 }).toBe(true);
  await expect(page.locator('#pgv')).not.toHaveClass(/walk/);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(over).toBeLessThanOrEqual(0);
});
