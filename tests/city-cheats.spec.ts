import { test, expect } from '@playwright/test';

// The ⚙ menu: jumping stages while scenes play (up and down), the search boxes and the graphics levels.
test('cheats work while events run, and graphics has levels', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('http://localhost:4321/#evtest');
  await page.evaluate(() => localStorage.setItem('sv-saver', '8'));
  await page.reload();
  await page.locator('.ft').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => (window as any).__ev);
  const open = () => page.evaluate(() => (document.querySelector('.cbtn') as HTMLElement).click());
  const jump = async (n: number) => {
    await open();
    await page.locator('[data-c=stg]').selectOption(String(n));
    await page.locator('[data-c=go]').click();
    await expect.poll(() => page.evaluate(() => (window as any).__ev.st()), { timeout: 30_000 }).toMatchObject({ c: n });
  };
  await jump(9);
  await page.evaluate(() => { const ev = (window as any).__ev; ev.list().slice(0, 12).forEach((n: string) => { ev.run(n); }); });
  await jump(8);
  await jump(11);
  await open();
  await page.locator('[data-f=ev]').fill('moon');
  await expect(page.locator('[data-c=ev] option')).not.toHaveCount(0);
  for (const t of await page.locator('[data-c=ev] option').allTextContents()) expect(t.toLowerCase()).toContain('moon');
  await page.locator('[data-f=stg]').fill('spaceport');
  await expect(page.locator('[data-c=stg] option')).toHaveCount(1);
  await page.locator('[data-c=gfx]').fill('1');
  await expect(page.locator('html')).toHaveClass(/fx-low/);
  await expect(page.locator('[data-o=gfx]')).toContainText('up to 1 event at once');
  await page.locator('[data-c=gfx]').fill('8');
  await expect(page.locator('[data-o=gfx]')).toContainText('up to 40 events at once');
  await page.evaluate(() => localStorage.removeItem('sv-saver'));
  expect(errors).toEqual([]);
});
