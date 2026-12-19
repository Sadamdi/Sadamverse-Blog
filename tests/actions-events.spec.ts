// City actions: tap someone walking in the street, pick one of three things for them to do, watch it play with its
// props, and find it in the Event Book's Actions tab.
import { test, expect } from '@playwright/test';

test('a passer-by can be tapped and given an action', async ({ page }) => {
  test.setTimeout(330_000);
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
  const label = (await page.locator('.acpan .acb').first().innerText()).replace(/\s*new$/, '').replace(/^\S+\s/, '').trim();
  const key = list.find((x: any) => x.n === label)?.k;
  expect(key).toBeTruthy();
  await page.locator('.acpan .acb').first().click();
  await expect(page.locator('.acpan')).toHaveCount(0);
  // from here on the city runs without waits, so the test does not sit through every scene in the street
  await page.evaluate(() => (window as any).__ev.fast(true));
  // it is marked seen once it has played (it may wait its turn while the street is busy)
  await expect.poll(() => page.evaluate(k => !!JSON.parse(localStorage.getItem('sv-evbook') || '{}').s?.['acts:' + k], key), { timeout: 120_000, intervals: [1000] }).toBe(true);
  // and shows in the Actions tab of the Event Book (the book repaints as events land, so click the tab directly)
  await page.locator('[data-a=book]').click();
  await page.evaluate(() => (document.querySelector('[data-eb=acts]') as HTMLElement).click());
  await expect(page.locator('[data-eb=acts] small')).toHaveText(/^2\//);
  await expect(page.locator('.eb-list li.on', { hasText: label })).toHaveCount(1);
});
