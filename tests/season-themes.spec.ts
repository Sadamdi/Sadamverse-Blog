// Every theme that has a pack, and every pair with its own game: both sizes, light and dark, no errors, no sideways
// scroll, still under reduced motion. The pictures are in the playwright-report artifact.
import { test, expect, onDay, type Page } from './base';

const URL = 'http://localhost:4321/';
const LOOKS = ['season-natal', 'season-newyear', 'season-2026-12-28', 'season-2027-01-01'];
const strong = (page: Page) => page.addInitScript(() => { for (const [k, v] of [['deviceMemory', 8], ['hardwareConcurrency', 8]] as const) Object.defineProperty(navigator, k, { get: () => v, configurable: true }) });
const errorsOf = (page: Page) => { const l: string[] = []; page.on('pageerror', e => l.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::|stats\.php|ERR_/.test(m.text())) l.push(m.text()) }); return l };
const see = (page: Page, sel: string, block: ScrollLogicalPosition = 'center') => page.evaluate(([s, b]) => document.querySelector(s)!.scrollIntoView({ block: b as ScrollLogicalPosition, behavior: 'instant' as ScrollBehavior }), [sel, block]);
const deskUp = (page: Page) => page.evaluate(() => { const p = document.querySelector<HTMLElement>('.pin')!; scrollTo({ top: p.offsetHeight - innerHeight - 4, behavior: 'instant' as ScrollBehavior }) });
const hero = (page: Page) => page.waitForFunction(() => (window as any).__ready, null, { timeout: 30_000 });

for (const look of LOOKS) for (const theme of ['light', 'dark']) test(`${look}, ${theme}`, async ({ page }, info) => {
  await strong(page); const errors = errorsOf(page);
  await page.addInitScript(t => localStorage.setItem('theme', t), theme);
  await page.goto(URL + '#' + look, { waitUntil: 'load' }); await hero(page);
  const shot = async (n: string) => info.attach(`${look}-${theme}-${info.project.name}-${n}`, { body: await page.screenshot(), contentType: 'image/png' });
  await deskUp(page); await page.waitForTimeout(2500); await shot('hero');
  await see(page, '#stats'); await page.waitForTimeout(1200); await shot('stats');
  await see(page, '#work .work:nth-of-type(2), #work .work'); await expect(page.locator('#work .szk-h')).toHaveCount(16); await page.waitForTimeout(1500); await shot('work');
  await see(page, '#resume', 'start'); await page.waitForTimeout(900); await shot('resume');
  expect(await page.locator('.szk-s').count()).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('the shared day hangs 12 and 4 lights, and the lights stay on the cable', async ({ page }) => {
  await strong(page); await page.goto(URL + '#season-2026-12-28', { waitUntil: 'load' });
  await see(page, '#work'); await expect(page.locator('#work .szk-h')).toHaveCount(16);
  await expect(page.locator('#work .szk-h.sx')).toHaveCount(12);
  const inside = await page.evaluate(() => { const u = document.querySelector('#work .unit') as HTMLElement; return [...document.querySelectorAll<HTMLElement>('#work .szk-h')].every(e => { const m = new DOMMatrix(getComputedStyle(e).transform); return m.m41 >= 0 && m.m41 <= u.offsetWidth && m.m42 > 0 && m.m42 < u.offsetHeight }) });
  expect(inside).toBe(true);
});

test('new year game: five fireworks from the button give the stamp, by pointer and by keyboard', async ({ page }) => {
  await strong(page); await onDay(page, '2026-12-30T20:00:00+07:00');
  await page.goto(URL, { waitUntil: 'load' }); await hero(page);
  const b = page.locator('.sn-b'); await expect(b).toBeVisible();
  const box = (await b.boundingBox())!; expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  for (let i = 0; i < 3; i++) { await b.click(); await page.waitForTimeout(80) }
  await b.focus(); for (let i = 0; i < 2; i++) { await page.keyboard.press(i ? 'Enter' : ' '); await page.waitForTimeout(80) }
  await expect(page.locator('.szk-n')).toHaveText('stamp: new year 2027');
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('sv-stamps')!).got))).toEqual(['newyear-2027']);
});

test('the countdown: on the monitor and in the terminal, and it turns at midnight', async ({ page }) => {
  await strong(page); await onDay(page, '2026-12-31T23:59:40+07:00');
  await page.addInitScript(() => { const f = CanvasRenderingContext2D.prototype.fillText; (window as any).__txt = new Set(); CanvasRenderingContext2D.prototype.fillText = function (this: any, t: string, ...a: any[]) { (window as any).__txt.add(t); return (f as any).call(this, t, ...a) } as any });
  await page.goto(URL, { waitUntil: 'load' }); await hero(page);
  const drew = (re: string) => page.waitForFunction(r => [...(window as any).__txt].some((t: any) => new RegExp(r).test(t)), re, { timeout: 40_000 });
  await drew('^2027 starts in$'); await drew('^00:00:\\d\\d$');
  await drew('^happy new year$');
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.season), { timeout: 15_000 }).toBe('newyear');
  await see(page, '#stats'); await expect(page.locator('.sn-t')).toHaveText('# happy new year 2027');
});

test('reduced motion: decorations are there and still, and the game still works', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); const errors = errorsOf(page);
  await onDay(page, '2026-12-31T12:00:00+07:00'); await page.goto(URL, { waitUntil: 'load' }); await hero(page);
  const b = page.locator('.sn-b'); for (let i = 0; i < 5; i++) await b.click();
  await expect(page.locator('.szk-n')).toHaveText('stamp: new year 2027');
  await see(page, '#work'); await expect(page.locator('#work .szk-h')).toHaveCount(16);
  expect(await page.evaluate(() => document.getAnimations().filter(a => /^s[nx][A-Z]/.test((a as CSSAnimation).animationName || '') && a.playState === 'running').length)).toBe(0);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('the city: roof fireworks, lights, hats, and seven roofs in a row start the show', async ({ page }, info) => {
  test.setTimeout(150_000); await strong(page); const errors = errorsOf(page);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort());
  await onDay(page, '2027-01-01T20:00:00+07:00'); await page.goto(URL, { waitUntil: 'load' });
  await see(page, '.ft', 'end'); await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.sn-hb'), null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6));
  await expect.poll(() => page.locator('.sn-r').count(), { timeout: 60_000 }).toBeGreaterThan(1);
  await expect.poll(() => page.locator('.sn-g').count()).toBeGreaterThan(1); await expect.poll(() => page.locator('.sn-gr').count()).toBeGreaterThan(0);
  const pings = () => page.evaluate(() => JSON.parse(localStorage.getItem('city-save') || '{}').pings || 0), before = await pings();
  await page.locator('.sn-r').first().dispatchEvent('click'); expect(await pings()).toBe(before); // a roof is not a ping
  for (let i = 0; i < 9; i++) { await page.locator('.sn-hb').dispatchEvent('click'); await page.waitForTimeout(120) }
  await page.waitForTimeout(2800); await info.attach(`city-newyear-${info.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
  await expect.poll(() => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('sv-stamps') || '{"got":{}}').got)), { timeout: 20_000 }).toEqual(['newyear-2027']);
  expect(errors, errors.join('\n')).toEqual([]);
});
