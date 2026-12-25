// The editions of the big themes: the season menu in the bar, what drifts through the page, and New Year's own games.
import { test, expect, onDay, type Page } from './base';

const URL = 'http://localhost:4321/';
test.describe.configure({ mode: 'parallel', timeout: 180_000 });
const strong = (page: Page) => page.addInitScript(() => { for (const [k, v] of [['deviceMemory', 8], ['hardwareConcurrency', 8]] as const) Object.defineProperty(navigator, k, { get: () => v, configurable: true }) });
const errorsOf = (page: Page) => { const l: string[] = []; page.on('pageerror', e => l.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::|stats\.php|ERR_/.test(m.text())) l.push(m.text()) }); return l };
const see = async (page: Page, sel: string) => { await page.locator(sel).first().waitFor({ state: 'attached', timeout: 30_000 }); await page.evaluate(s => document.querySelector(s)!.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior }), sel) };
const ready = async (page: Page) => { await page.waitForFunction(() => (window as any).__ready, null, { timeout: 90_000 }); await page.evaluate(() => document.getElementById('m3i')?.remove()) };
const saved = (page: Page, k: string) => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);

const THEMES = { natal: 6, newyear: 6, imlek: 6, ramadan: 6, lebaran: 6, adha: 5, liburan: 6, merdeka: 6, hantu: 6 };
for (const [id, all] of Object.entries(THEMES)) test(`${id}: every edition dresses the page in its own way`, async ({ page }, info) => {
  await strong(page); const errors = errorsOf(page), seen = new Set<string>();
  await page.goto(`${URL}#season-${id}-1`, { waitUntil: 'load' }); await ready(page); await see(page, '#work .work');
  for (let n = 1; n <= all; n++) {
    await page.evaluate(h => { location.hash = h }, `#season-${id}-${n}`);
    await expect(page.locator('#szM .szm-n span')).toContainText(`look ${n} of ${all}`, { timeout: 30_000 });
    await expect(page.locator('#work .szk-h')).toHaveCount(16); await page.waitForTimeout(500);
    seen.add(await page.evaluate(() => [...document.querySelectorAll('#work .szk-h')].slice(0, 4).map(e => e.innerHTML).join('') + document.querySelector('#work .szk-s')?.innerHTML));
    await info.attach(`${id}-${n}-${info.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  expect(seen.size).toBe(all); expect(errors, errors.join('\n')).toEqual([]);
});

test('the season menu: other looks, the switch for the air, and Escape', async ({ page }) => {
  await strong(page); await onDay(page, '2027-12-24T10:00:00+07:00'); await page.goto(URL, { waitUntil: 'load' }); await ready(page);
  const b = page.locator('#szB'), pop = page.locator('#szM'); await expect(b).toBeVisible(); await expect(page.locator('.sza')).toHaveCount(1);
  await b.click(); await expect(pop).toBeVisible(); await expect(pop.locator('.szm-n b')).toHaveText('soft snow');
  const box = (await pop.boundingBox())!, wide = page.viewportSize()!.width; expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(wide); await expect(page.locator('#dock')).toBeHidden(); // it would lie over the menu on a phone
  for (const s of ['.szm-a >> nth=0', '.szm-a >> nth=1', '.szm-s', '.szm-t']) expect((await pop.locator(s).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await pop.getByLabel('Next look for christmas').click(); await expect(pop.locator('.szm-n b')).toHaveText('gingerbread house'); await expect(pop.getByLabel('Next look for christmas')).toBeFocused();
  expect((await saved(page, 'sv-ed')).pick.natal).toEqual([2027, 2]);
  await pop.getByRole('checkbox').uncheck(); await expect(page.locator('.sza')).toHaveCount(0); await page.keyboard.press('Escape'); await expect(pop).toBeHidden(); await expect(b).toBeFocused();
  await page.reload({ waitUntil: 'load' }); await expect(page.locator('#szB')).toBeVisible({ timeout: 30_000 }); await page.waitForTimeout(1500); await expect(page.locator('.sza')).toHaveCount(0); // the choice stays
  await page.locator('#szB').click({ force: true }); await expect(page.locator('#szM .szm-n b')).toHaveText('gingerbread house');
});

test('a device keeps its look, and without storage there is one all the same', async ({ page }) => {
  await strong(page); const errors = errorsOf(page); await onDay(page, '2027-12-24T10:00:00+07:00');
  await page.addInitScript(() => { try { localStorage.setItem('sv-ed', '{"n":4}') } catch {} }); await page.goto(URL, { waitUntil: 'load' });
  await expect(page.locator('#szM .szm-n span')).toHaveText('christmas, look 4 of 6', { timeout: 40_000 }); // 1 + (4 + 2027) % 6
  await page.addInitScript(() => { const get = Storage.prototype.getItem, set = Storage.prototype.setItem; Storage.prototype.getItem = function (k) { if (k === 'sv-ed') throw new Error('blocked'); return get.call(this, k) }; Storage.prototype.setItem = function (k, v) { if (k === 'sv-ed') throw new Error('blocked'); set.call(this, k, v) } });
  await page.goto(URL + '?blocked', { waitUntil: 'load' }); await expect(page.locator('#szM .szm-n span')).toHaveText('christmas, look 6 of 6', { timeout: 40_000 }); // number 0
  expect(errors).toEqual([]);
});

test('snow settles on a frame, and the pointer brushes it off', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'needs a mouse'); await strong(page); await page.goto(URL + '#season-natal-1', { waitUntil: 'load' }); await ready(page); await see(page, '#work .work .vis');
  const pile = page.locator('#work .sza-p:not([hidden])').first(); await expect(pile).toBeAttached({ timeout: 60_000 });
  // how much lies in 24 px around x, or around the highest spot
  const lies = (x = -1) => page.evaluate(x => { const c = document.querySelector<HTMLCanvasElement>('#work .sza-p:not([hidden])'); if (!c || !c.width) return { x: 0, n: 0 }; const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data, at = (x: number) => { let n = 0; for (let i = Math.max(0, x - 12); i < Math.min(c.width, x + 12); i++) for (let y = 0; y < c.height; y++) if (d[(y * c.width + i) * 4 + 3]) n++; return n }; if (x < 0) for (let i = 30, m = 0; i < c.width - 30; i += 3) if (at(i) > m) { m = at(i); x = i } return { x, n: at(x) } }, x);
  await expect.poll(async () => (await lies()).n, { timeout: 60_000 }).toBeGreaterThan(20); await page.getByRole('button', { name: /Season/ }).waitFor();
  const r = (await pile.boundingBox())!, spot = await lies(); await page.mouse.move(r.x + spot.x, r.y - 60); await page.mouse.move(r.x + spot.x, r.y + 12); expect((await lies(spot.x)).n).toBeLessThan(spot.n);
});

test('with reduced motion a few pieces lie still in the hero, and nothing drifts', async ({ browser }, info) => {
  const c = await browser.newContext({ ...info.project.use, reducedMotion: 'reduce' }), page = await c.newPage(); await onDay(page, '2027-12-24T10:00:00+07:00');
  await page.goto(URL, { waitUntil: 'load' }); await expect(page.locator('.hero > .sza.q')).toHaveCount(1, { timeout: 40_000 });
  const pic = () => page.evaluate(() => document.querySelector<HTMLCanvasElement>('.sza.q')!.toDataURL().length + ':' + document.querySelector<HTMLCanvasElement>('.sza.q')!.toDataURL().slice(-80)); const a = await pic(); await page.waitForTimeout(1200); expect(await pic()).toBe(a);
  await expect(page.locator('body > .sza')).toHaveCount(0); await c.close();
});

const pickYear = (page: Page, n: number) => page.addInitScript(n => localStorage.setItem('sv-ed', JSON.stringify({ n: 0, pick: { newyear: [0, n], natal: [0, 1] } })), n);
test('new year, clock tower: three rings on time strike midnight and go in the album', async ({ page }) => {
  await strong(page); await onDay(page, '2028-01-02T10:00:00+07:00'); await pickYear(page, 3); await page.goto(URL, { waitUntil: 'load' }); await ready(page); await see(page, '.sn-ck button');
  const msg = page.locator('.sn-ck p'), b = page.locator('.sn-ck button');
  for (let i = 1; i <= 3; i++) { await page.waitForFunction(() => { const m = /rotate\(([\d.]+)/.exec(document.querySelector('.sn-ck .h')!.getAttribute('transform') || ''); if (!m || !(+m[1] > 346 || +m[1] < 6)) return false; (document.querySelector('.sn-ck button') as HTMLElement).click(); return true }, null, { polling: 'raf', timeout: 30_000 }); await expect(msg).toContainText(i < 3 ? `${i} of 3` : 'Twelve strokes'); await page.waitForTimeout(700) }
  await expect(msg).toContainText('Happy 2028! stamp: new year 2028', { timeout: 20_000 }); expect((await saved(page, 'sv-stamps')).alb).toEqual({ newyear: [3] }); await expect(b).toBeEnabled();
});
test('new year, time capsule: the line stays here and opens the next year, whatever the look', async ({ page }) => {
  await strong(page); await pickYear(page, 4); let when = '2027-12-31T10:00:00+07:00'; await onDay(page, when); await page.goto(URL, { waitUntil: 'load' }); await ready(page); await see(page, '.sn-cp input');
  await page.locator('.sn-cp input').fill('ship <b>something</b> small'); await page.locator('.sn-cp button').click(); await expect(page.locator('.sn-cp .m')).toContainText('It opens in this browser when 2029 comes near'); await expect(page.locator('.sn-cp form')).toBeHidden();
  await pickYear(page, 1); await onDay(page, '2028-12-30T10:00:00+07:00'); await page.goto(URL + '?next', { waitUntil: 'load' }); await expect(page.locator('.sn-cp .o')).toHaveText('From you, at the start of 2028: “ship <b>something</b> small”', { timeout: 60_000 });
});
