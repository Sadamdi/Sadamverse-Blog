// City actions: tap someone walking in the street, pick one of three things for them to do, watch it play with its
// props, and find it in the Event Book's Actions tab.
import { test, expect } from '@playwright/test';

test('a passer-by can be tapped and given an action', async ({ page }) => {
  test.setTimeout(240_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  await page.goto('http://localhost:4321/#evtest');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(5));
  await page.waitForTimeout(2000);
  await page.evaluate(() => document.querySelector('.ft')!.scrollIntoView({ block: 'end' }));
  const list = await page.evaluate(() => (document.querySelector('.ft') as any)._city.acts());
  expect(list.length).toBeGreaterThan(100);
  // an action with a prop: the kite shows up while it plays and is gone after
  const run = page.evaluate(() => (document.querySelector('.ft') as any)._city.acRun('fly a big kite'));
  await expect(page.locator('.ac.prop.pr-kite')).toHaveCount(1, { timeout: 20_000 });
  expect(await run).toBe(true);
  await expect(page.locator('.ac.prop')).toHaveCount(0, { timeout: 10_000 });
  // tap someone walking by (people walk in on their own once the city has life): the menu offers three actions
  await expect.poll(async () => page.evaluate(() => { const C = (document.querySelector('.ft') as any)._city; if (!document.querySelector('.acpan')) C.acTap(); return !!document.querySelector('.acpan .acb') }), { timeout: 120_000, intervals: [1500] }).toBe(true);
  await expect(page.locator('.acpan .acb')).toHaveCount(3);
  await expect(page.locator('.ped.tapd')).toHaveCount(1);
  const label = (await page.locator('.acpan .acb').first().innerText()).replace(/\s*new$/, '').trim();
  await page.locator('.acpan .acb').first().click();
  await expect(page.locator('.acpan')).toHaveCount(0);
  // it shows in the Actions tab of the Event Book once it has played
  await page.locator('[data-a=book]').click();
  await page.locator('[data-eb=acts]').click();
  await expect(page.locator('.eb-list li.on')).toHaveCount(2, { timeout: 90_000 });
  const name = label.replace(/^\S+\s/, '');
  await expect(page.locator('.eb-list li.on', { hasText: name })).toHaveCount(1);
});
