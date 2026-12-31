// The certificates below the resume timeline: folded wall, large view, and the buttons on the awards.
import { existsSync } from 'node:fs';
import { test, expect } from './base';
import CERTS from '../src/data/certs.js';

const URL = 'http://localhost:4321/';

test('every certificate has a picture, and the newest is first', () => {
  const at = (d: string) => Date.parse('1 ' + d);
  for (const [id] of CERTS) expect(existsSync(`public/assets/certs/${id}.webp`), id as string).toBe(true);
  expect(new Set(CERTS.map(c => c[0])).size).toBe(CERTS.length);
  const d = CERTS.map(c => at(c[3] as string)); expect(d).toEqual([...d].sort((a, b) => b - a));
});

test('the wall folds, a certificate opens large, and arrows go around', async ({ page }, info) => {
  await page.goto(URL, { waitUntil: 'load' });
  const all = page.locator('#cfG li'), seen = () => all.evaluateAll(l => l.filter(e => (e as HTMLElement).offsetParent).length), first = info.project.name === 'mobile' ? 6 : 8;
  await expect(all).toHaveCount(CERTS.length);
  expect(await seen()).toBe(first);
  await page.locator('.cfb').click();
  expect(await seen()).toBe(CERTS.length);
  await page.locator('.cfb').click();
  expect(await seen()).toBe(first);

  await all.first().locator('button').click();
  const dlg = page.locator('#cfD'), pic = dlg.locator('img');
  await expect(dlg).toBeVisible();
  await expect(page.locator('#cfT')).toHaveText(CERTS[0][1] as string);
  await expect.poll(() => pic.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeGreaterThan(600);
  // the whole view fits the screen, so nothing has to be scrolled to reach the arrows
  const fit = () => dlg.evaluate(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && e.scrollHeight - e.clientHeight <= 1 });
  await expect.poll(fit).toBe(true);
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#cfC')).toHaveText(`${CERTS.length} / ${CERTS.length}`);
  await page.locator('#cfN').click();
  await expect(page.locator('#cfC')).toHaveText(`1 / ${CERTS.length}`);
  await page.locator('#cfX').click();
  await expect(dlg).toBeHidden();
});

test('an award opens its own certificate, and its project button still opens the project', async ({ page }) => {
  await page.goto(URL, { waitUntil: 'load' });
  await expect(page.locator('#tl [data-cert]')).toHaveCount(4);
  await page.locator('#tl [data-cert="maliki-tech-fest-winner"]').click();
  await expect(page.locator('#cfT')).toHaveText('Maliki Tech Fest 2025');
  await page.keyboard.press('Escape');
  await expect(page.locator('#cfD')).toBeHidden();
  await page.locator('#tl .tc', { hasText: '1st Best Team' }).getByRole('button', { name: /details/ }).click();
  await expect(page.locator('#dt')).toHaveText('TalentHub');
});
