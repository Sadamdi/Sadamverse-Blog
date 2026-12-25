// Every theme that has a pack, and every pair with its own game: both sizes, light and dark, no errors, no sideways
// scroll, still under reduced motion. The pictures are in the playwright-report artifacts.
import { test, expect, onDay, type Page } from './base';

const URL = 'http://localhost:4321/';
test.describe.configure({ mode: 'parallel', timeout: 240_000 }); // CI splits this file over its machines, and some of them draw the 3D desk slowly
const LOOKS = ['season-natal', 'season-newyear', 'season-2026-12-28', 'season-2027-01-01', 'season-imlek', 'season-ramadan', 'season-lebaran',
  'season-2027-02-08', 'season-2029-02-13', 'season-2030-12-31', 'season-2031-12-25', 'season-valentine', 'season-leap', 'season-nyepi', 'season-easter'];
const small = (look: string) => /valentine|leap|nyepi|easter/.test(look); // a special day has no lights on the cable
const strong = (page: Page) => page.addInitScript(() => { for (const [k, v] of [['deviceMemory', 8], ['hardwareConcurrency', 8]] as const) Object.defineProperty(navigator, k, { get: () => v, configurable: true }) });
const errorsOf = (page: Page) => { const l: string[] = []; page.on('pageerror', e => l.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::|stats\.php|ERR_/.test(m.text())) l.push(m.text()) }); return l };
const see = (page: Page, sel: string, block: ScrollLogicalPosition = 'center') => page.evaluate(([s, b]) => document.querySelector(s)!.scrollIntoView({ block: b as ScrollLogicalPosition, behavior: 'instant' as ScrollBehavior }), [sel, block]);
const deskUp = (page: Page) => page.evaluate(() => { const p = document.querySelector<HTMLElement>('.pin')!; scrollTo({ top: p.offsetHeight - innerHeight - 4, behavior: 'instant' as ScrollBehavior }) });
const hero = (page: Page) => page.waitForFunction(() => (window as any).__ready, null, { timeout: 90_000 });

for (const look of LOOKS) for (const theme of ['light', 'dark']) test(`${look}, ${theme}`, async ({ page }, info) => {
  await strong(page); const errors = errorsOf(page);
  await page.addInitScript(t => localStorage.setItem('theme', t), theme);
  await page.goto(URL + '#' + look, { waitUntil: 'load' }); await hero(page);
  const shot = async (n: string) => info.attach(`${look}-${theme}-${info.project.name}-${n}`, { body: await page.screenshot(), contentType: 'image/png' });
  await deskUp(page); await page.waitForTimeout(2500); await shot('hero');
  await see(page, '#stats'); await page.waitForTimeout(1200); await shot('stats');
  await see(page, '#work .work:nth-of-type(2), #work .work'); if (!small(look)) await expect(page.locator('#work .szk-h')).toHaveCount(16); await page.waitForTimeout(1500); await shot('work');
  await see(page, '#resume', 'start'); await page.waitForTimeout(900); await shot('resume');
  await see(page, '#contact .contact'); await page.waitForTimeout(700); await shot('contact');
  if (look !== 'season-nyepi') expect(await page.locator('.szk-s').count()).toBeGreaterThan(0);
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
  test.setTimeout(300_000); await strong(page); const errors = errorsOf(page);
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

// ---------- Lunar New Year, Ramadan, Lebaran, their pairs and the special days of the first quarter
const stampsOf = (page: Page) => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('sv-stamps') || '{"got":{}}').got).sort());
const coinsOf = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('city-save') || '{}').coins || 0);
const openOn = async (page: Page, when: string, hash = '') => { await strong(page); await onDay(page, when); await page.goto(URL + hash, { waitUntil: 'load' }); await hero(page) };
// something hidden in the page: big enough for a finger, inside the window, and free over at least 240 px of scrolling.
// A section that leaves stays pinned while the next one slides over it, so one fixed scroll position would not tell
const reach = async (page: Page, sel: string, size: [number, number] | null = [44, 44]) => {
  const b = page.locator(sel).first(); await b.waitFor({ state: 'attached' }); await b.evaluate(e => e.scrollIntoView({ block: 'end', behavior: 'instant' as ScrollBehavior })); await page.waitForTimeout(700);
  const r = await b.evaluate(async e => {
    const to = async (top: number) => { scrollTo({ top, behavior: 'instant' as ScrollBehavior }); for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame) };
    e.scrollIntoView({ block: 'end', behavior: 'instant' as ScrollBehavior }); const y0 = scrollY; let run: number[] = [], best: number[] = [];
    for (let y = y0; y < y0 + innerHeight; y += 60) {
      await to(y); const q = e.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      if (t && (t === e || e.contains(t)) && q.left >= 0 && q.right <= innerWidth && q.top >= 0 && q.bottom <= innerHeight) { run.push(y); if (run.length > best.length) best = run } else run = [];
    }
    if (best.length) await to(best[best.length >> 1]); return { w: (e as HTMLElement).offsetWidth, h: (e as HTMLElement).offsetHeight, free: best.length };
  });
  if (size) expect([r.w, r.h], sel).toEqual(size); expect(r.free, sel + ' stays free while the page scrolls').toBeGreaterThanOrEqual(5); return b;
};

test('lunar new year game: a red envelope in all seven parts, coins for the city, and the stamp', async ({ page }) => {
  await openOn(page, '2027-02-06T10:00:00+07:00'); await expect(page.locator('.si-a')).toHaveCount(7);
  for (let i = 0; i < 7; i++) { const b = await reach(page, '.si-a:not(.on)'); if (i % 2) await b.click(); else { await b.focus(); await page.keyboard.press('Enter') } }
  await expect(page.locator('.szk-n', { hasText: '7 of 7' })).toContainText('stamp: lunar new year 2027');
  expect([await coinsOf(page), await stampsOf(page)]).toEqual([35, ['imlek-2027']]);
  await page.reload({ waitUntil: 'load' }); await hero(page); await page.waitForTimeout(1500); await expect(page.locator('.si-a')).toHaveCount(0); // found ones stay found
});

test('ramadan game: one takjil a day on the card, and a missed day takes nothing away', async ({ page }) => {
  await strong(page); await onDay(page, '2027-02-24T19:00:00+07:00');
  await page.addInitScript(() => { if (!localStorage.getItem('sv-toys')) localStorage.setItem('sv-toys', JSON.stringify({ 'ramadan-2027': { got: [0, 1, 2, 5, 9, 12], bonus: 0 } })) });
  await page.goto(URL, { waitUntil: 'load' }); await hero(page);
  await expect(page.locator('.sr-c li')).toHaveCount(30); await expect(page.locator('.sr-c li.on')).toHaveCount(6); await expect(page.locator('.sr-f')).toHaveCount(1);
  await (await reach(page, '.sr-f')).click();
  await expect(page.locator('.sr-c li.on')).toHaveCount(7); await expect(page.locator('.szk-n')).toContainText('stamp: ramadan 2027');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sv-toys')!)['ramadan-2027'].got)).toEqual([0, 1, 2, 5, 9, 12, 16]);
  await see(page, '#work'); await expect(page.locator('#work.sr-on')).toHaveCount(1); // after 17:30 the lights are bright
  await expect(page.locator('.hero')).toHaveAttribute('data-sky', 'night');
});

test('a red envelope holds a takjil too when the two seasons meet', async ({ page }) => {
  await openOn(page, '2027-02-08T10:00:00+07:00'); await expect(page.locator('.sr-c li.ex')).toHaveCount(7);
  await (await reach(page, '.si-a:not(.on)')).click(); await expect(page.locator('.sr-c li.ex.on')).toHaveCount(1);
});

test('lebaran game: the biscuit tin shows all three sooner or later', async ({ page }) => {
  await openOn(page, '2027-03-10T10:00:00+07:00'); const b = page.locator('.sl-b'); await expect(b).toBeVisible();
  for (let i = 0; i < 12 && !(await stampsOf(page)).length; i++) { await b.click(); await page.waitForTimeout(60) }
  expect(await stampsOf(page)).toEqual(['lebaran-2027']); expect(await coinsOf(page)).toBeGreaterThan(0);
  await see(page, '#contact'); await expect(page.locator('.sl-e')).toHaveCount(1);
});

test('the pairs: parcels to match, houses to light, and lanterns instead of fireworks', async ({ page }) => {
  await strong(page); const errors = errorsOf(page);
  await page.goto(URL + '#season-2029-02-13', { waitUntil: 'load' }); await hero(page);
  const box = page.locator('.sp-m button'); await expect(box).toHaveCount(8); await see(page, '.sp-m');
  const seen: string[] = []; // look at every parcel once, then match them
  for (let i = 0; i < 8; i++) { await box.nth(i).click(); seen.push((await box.nth(i).getAttribute('aria-label'))!.slice(-1)); if (i % 2) await page.waitForTimeout(1500) }
  for (const k of ['1', '2', '3', '4']) for (const i of seen.map((s, j) => s === k ? j : -1).filter(j => j >= 0)) if (await box.nth(i).isEnabled()) await box.nth(i).click();
  await expect(page.locator('.sp-m p')).toContainText('All four parcels');
  await page.evaluate(() => { location.hash = '#season-2031-12-25' }); const h = page.locator('.sp-h button'); await expect(h).toHaveCount(6);
  for (let i = 0; i < 6; i++) await h.nth(i).click(); await expect(page.locator('.sp-h p')).toContainText('whole street is lit');
  await page.evaluate(() => { location.hash = '#season-2030-12-31' }); await expect(page.locator('.sn-b')).toHaveAttribute('aria-label', /lantern/);
  await see(page, '#top', 'start'); for (let i = 0; i < 5; i++) await page.locator('.sn-b').click();
  expect(errors, errors.join('\n')).toEqual([]);
});

test('valentine: a paper heart in four folds', async ({ page }) => {
  await openOn(page, '2030-02-14T10:00:00+07:00'); const f = await reach(page, '.sq-vb', null); for (let i = 0; i < 4; i++) await f.click(); expect(await stampsOf(page)).toEqual(['valentine-2030']);
});
test('leap day: the frog moves on when it is caught, four times', async ({ page }) => {
  await openOn(page, '2028-02-29T10:00:00+07:00');
  for (let i = 0; i < 4; i++) await (await reach(page, '.sq-fr:not(.on)')).click(); expect(await stampsOf(page)).toEqual(['leap-2028']);
});
test('easter: seven eggs, one in every part', async ({ page }) => {
  await openOn(page, '2027-03-28T10:00:00+07:00'); await expect(page.locator('.sq-e')).toHaveCount(7);
  for (let i = 0; i < 7; i++) await (await reach(page, '.sq-e:not(.on)')).click(); expect(await stampsOf(page)).toEqual(['easter-2027']);
});
test('nyepi: nothing decorated, and thirty still seconds bring the stars', async ({ page }) => {
  await openOn(page, '2027-03-08T10:00:00+07:00'); await expect(page.locator('html')).toHaveAttribute('data-quiet', 'full');
  await see(page, '.sq-n'); await expect.poll(() => page.locator('.sq-n i.on').count(), { timeout: 12_000 }).toBeGreaterThan(2);
  await page.keyboard.press('Shift'); expect(await page.locator('.sq-n i.on').count()).toBe(0); // moving starts it over
  await expect(page.locator('.sq-n i.on')).toHaveCount(15, { timeout: 45_000 }); await expect.poll(() => stampsOf(page)).toEqual(['nyepi-2027']);
  expect(await page.locator('.szk-h, .szk-s').count()).toBe(0);
});

test('reduced motion: the new themes stand still', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); const errors = errorsOf(page);
  for (const look of ['season-imlek', 'season-ramadan', 'season-lebaran', 'season-2029-02-13', 'season-leap']) {
    await page.goto('about:blank'); await page.goto(URL + '#' + look, { waitUntil: 'load' }); await hero(page);
    for (const s of ['#stats', '#work', '#more', '#resume', '#contact', '#playground']) { await see(page, s); await page.waitForTimeout(250) }
    expect(await page.evaluate(() => document.getAnimations().filter(a => /^s[ilrpq][A-Z]/.test((a as CSSAnimation).animationName || '') && a.playState === 'running').map(a => (a as CSSAnimation).animationName)), look).toEqual([]);
  }
  expect(errors, errors.join('\n')).toEqual([]);
});

test('the city: every new game can be played from its button', async ({ page }, info) => {
  test.setTimeout(300_000); await strong(page); const errors = errorsOf(page);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort());
  await page.goto(URL + '#season-imlek', { waitUntil: 'load' }); await see(page, '.ft', 'end');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.si-hb'), null, { timeout: 60_000 });
  // everything the city says, because one line replaces the last
  await page.evaluate(() => { const w = window as any, l = document.getElementById('ftL3')!; w.__log = []; new MutationObserver(() => w.__log.push(l.textContent)).observe(l, { childList: true, characterData: true, subtree: true }) });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6));
  const said = (re: RegExp, timeout = 30_000) => expect.poll(() => page.evaluate(r => (window as any).__log.some((t: string) => new RegExp(r).test(t)), re.source), { timeout, message: String(re) }).toBe(true);
  const press = (sel: string) => page.locator(sel).dispatchEvent('click'), shot = async (n: string) => info.attach(`city-${n}-${info.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
  const look = async (id: string, wait: string) => { await page.evaluate(h => { location.hash = h }, '#season-' + id); await expect(page.locator(wait).first()).toBeAttached({ timeout: 30_000 }) };
  // the drum: tap whenever the button lights up
  await expect(page.locator('.si-ln')).toBeAttached({ timeout: 60_000 }); await press('.si-hb');
  await page.evaluate(() => new Promise<void>(ok => { const b = document.querySelector<HTMLElement>('.si-hb')!, w = window as any, o = new MutationObserver(() => { if (b.classList.contains('hit')) b.click(); if (w.__log.some((t: string) => /reaches the top/.test(t))) { o.disconnect(); ok() } }); o.observe(b, { attributes: true }); setTimeout(ok, 20_000) }));
  await said(/barongsai reaches the top/); await shot('imlek');
  await look('ramadan', '.sr-st'); await press('.sr-hb'); for (let i = 0; i < 34; i++) { if (await page.locator('.sr-bagb:not(.got)').count()) await press('.sr-hb'); if (i === 12) await shot('ramadan'); await page.waitForTimeout(550) } await said(/orders made it, iftar/);
  await look('lebaran', '.sl-tl'); await press('.sl-hb'); // let the side street go whenever it has filled up
  for (let i = 0; i < 90 && !(await page.locator('.sl-kid').count()); i++) { const s = await page.evaluate(() => { const e = document.querySelector('.sl-tl')!; return { go: e.classList.contains('go'), n: +(e.textContent!.match(/\d+/) || ['0'])[0] } }); if (s.go ? s.n >= 5 : s.n <= 1) await press('.sl-hb'); if (i === 10) await shot('lebaran'); await page.waitForTimeout(600) }
  await expect(page.locator('.sl-kid')).toHaveCount(5); for (let i = 0; i < 5; i++) await press('.sl-hb'); await said(/all THR handed out/);
  await look('valentine', '.sq-k'); await expect(page.locator('.sq-w')).toHaveCount(3, { timeout: 15_000 }); for (let i = 0; i < 6; i++) await press('.sq-hb'); await said(/three flowers/); await shot('valentine');
  await look('easter', '.sq-kid'); // follow the child's own hints
  await page.evaluate(() => { const w = window as any; w.__log.length = 0 });
  for (let i = 0; i < 70; i++) { const d = await page.evaluate(() => { const k = document.querySelector<any>('.sq-kid'), l = [...document.querySelectorAll<HTMLElement>('.sq-eg:not(.got)')].map(e => e.offsetLeft - k._x).sort((a, b) => Math.abs(a) - Math.abs(b)); return l.length ? l[0] : 0 }); if (!d) break; await press(d < 0 ? '.sq-l' : '.sq-r'); await page.waitForTimeout(700) }
  await said(/three eggs in the basket/);
  await look('leap', '.sq-lb'); await press('.sq-lb'); await said(/jump into the extra day/);
  await look('nyepi', '.wd.sq-ny'); await expect.poll(() => page.locator('.ft .ped.ac:not(.sq-out)').count(), { timeout: 10_000 }).toBe(0); await shot('nyepi'); await look('imlek', '.si-hb'); await expect(page.locator('.wd.sq-ny')).toHaveCount(0);
  expect(await page.locator('.sr-st, .sl-tl, .sq-k, .sq-eg').count()).toBe(0); // a theme that ends takes everything with it
  expect(errors, errors.join('\n')).toEqual([]);
});
