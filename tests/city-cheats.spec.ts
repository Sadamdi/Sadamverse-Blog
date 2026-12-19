import { test, expect } from '@playwright/test';

// The ⚙ menu: jumping stages while scenes play (up and down), the search-and-pick boxes and the graphics levels.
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
    await page.locator('input[data-c=stg]').click();
    await page.locator(`[role=option][data-v="${n}"]`).click();
    await page.locator('[data-c=go]').click();
    await expect.poll(() => page.evaluate(() => (window as any).__ev.st()), { timeout: 30_000 }).toMatchObject({ c: n });
  };
  await jump(9);
  await page.evaluate(() => { const ev = (window as any).__ev; ev.list().slice(0, 12).forEach((n: string) => { ev.run(n); }); });
  await jump(8);
  await jump(11);
  await open();
  // typing narrows the open list, and a click picks from it
  const list = page.locator('[role=listbox]:visible [role=option]');
  await page.locator('input[data-c=ev]').click();
  await page.locator('input[data-c=ev]').fill('moon');
  await expect(list).not.toHaveCount(0);
  for (const t of await list.allTextContents()) expect(t.toLowerCase()).toContain('moon');
  const picked = await list.first().textContent();
  await list.first().click();
  await expect(page.locator('input[data-c=ev]')).toHaveValue(picked!);
  await page.locator('input[data-c=stg]').click();
  await page.locator('input[data-c=stg]').fill('spaceport');
  await expect(list).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page.locator('input[data-c=stg]')).toHaveValue(/spaceport/);
  await page.locator('[data-c=gfx]').fill('1');
  await expect(page.locator('html')).toHaveClass(/fx-low/);
  await expect(page.locator('[data-o=gfx]')).toContainText('up to 1 event at once');
  await page.locator('[data-c=gfx]').fill('8');
  await expect(page.locator('[data-o=gfx]')).toContainText('up to 10 events at once');
  await page.evaluate(() => localStorage.removeItem('sv-saver'));
  expect(errors).toEqual([]);
});
