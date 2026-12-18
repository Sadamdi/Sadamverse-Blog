// The crew capsule must stay close to person-sized and keep one size from the pad to the landing.
// Before PR 47 it took the spaceport drawing's scale and shrank to a few pixels.
import { test, expect } from '@playwright/test';

test('crew capsule keeps its size next to people', async ({ page }) => {
  test.setTimeout(180_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  await page.goto('http://localhost:4321/#evtest');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city, null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(11));
  await page.waitForTimeout(3000);
  await page.evaluate(() => {
    document.querySelector('.ft')!.scrollIntoView({ block: 'end' });
    (window as any).__done = 0;
    (window as any).__ev.run('spaceport shuttle').then(() => ((window as any).__done = 1));
  });
  const caps: number[] = [];
  let ped = 0;
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(1000);
    const s = await page.evaluate(() => {
      const c = document.querySelector('.ccap');
      const p = document.querySelector('.ped');
      const r = c?.getBoundingClientRect();
      return { cap: r ? Math.max(r.width, r.height) : 0, ped: p ? p.getBoundingClientRect().height : 0, done: (window as any).__done };
    });
    if (s.cap) caps.push(s.cap);
    if (s.ped) ped = Math.max(ped, s.ped);
    if (s.done) break;
  }
  expect(caps.length, 'the capsule never showed up').toBeGreaterThan(2);
  expect(ped).toBeGreaterThan(0);
  const min = Math.min(...caps), max = Math.max(...caps);
  expect(min / ped, `capsule ${min}px next to a ${ped}px person`).toBeGreaterThan(0.9);
  expect(min / max, `capsule size swings from ${min}px to ${max}px`).toBeGreaterThan(0.7);
});
