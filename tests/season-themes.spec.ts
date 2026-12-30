// Every theme that has a pack, and every pair with its own game: both sizes, light and dark, no errors, no sideways
// scroll, still under reduced motion. The pictures are in the playwright-report artifacts.
import { test, expect, onDay, type Page } from './base';

const URL = 'http://localhost:4321/';
test.describe.configure({ mode: 'parallel', timeout: 240_000 }); // CI splits this file over its machines, and some of them draw the 3D desk slowly
const LOOKS = ['season-natal', 'season-newyear', 'season-2026-12-28', 'season-2027-01-01', 'season-imlek', 'season-ramadan', 'season-lebaran',
  'season-2027-02-08', 'season-2029-02-13', 'season-2030-12-31', 'season-2031-12-25', 'season-valentine', 'season-leap', 'season-nyepi', 'season-easter',
  'season-adha', 'season-liburan', 'season-2029-04-01', 'season-aprilfools', 'season-songkran', 'season-earthday', 'season-waisak', 'season-muharram', 'season-musicday', 'season-games', 'season-moonlanding', 'season-sysadmin',
  'season-merdeka', 'season-hantu', 'season-2027-08-12', 'season-2027-10-29', 'season-cat', 'season-programmer', 'season-moonfest', 'season-batik', 'season-diwali', 'season-sale11', 'season-sale12', 'season-isra', 'season-maulid', 'season-goodfriday', 'season-labour', 'season-ascension', 'season-pancasila'];
const small = (look: string) => /valentine|leap|nyepi|easter|2029-04|april|songkran|earthday|waisak|musicday|games|moonlanding|sysadmin|cat|programmer|batik|diwali|sale1|isra|maulid|goodfriday|labour|ascension|pancasila/.test(look); // a special day has no lights on the cable; the torches of muharram and the rabbits of moonfest are the exceptions
const strong = (page: Page) => page.addInitScript(() => { for (const [k, v] of [['deviceMemory', 8], ['hardwareConcurrency', 8]] as const) Object.defineProperty(navigator, k, { get: () => v, configurable: true }) });
const errorsOf = (page: Page) => { const l: string[] = []; page.on('pageerror', e => l.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::|stats\.php|ERR_/.test(m.text())) l.push(m.text()) }); return l };
const see = async (page: Page, sel: string, block: ScrollLogicalPosition = 'center') => { await page.locator(sel).first().waitFor({ state: 'attached', timeout: 30_000 }); await page.evaluate(([s, b]) => document.querySelector(s)!.scrollIntoView({ block: b as ScrollLogicalPosition, behavior: 'instant' as ScrollBehavior }), [sel, block]) }; // a pack arrives a moment after the page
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

test('new year on the Moon: the confetti goes away with the theme', async ({ page }) => {
  test.setTimeout(180_000); await strong(page); await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort());
  await page.addInitScript(() => { localStorage.setItem('city-worlds', JSON.stringify({ moon: 1, mars: 0 })); localStorage.setItem('city-ride', JSON.stringify({ seen: { moon: 1 }, mode: 'skip' })) });
  await page.goto(URL + '#season-newyear', { waitUntil: 'load' }); await see(page, '.ft', 'end');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(5)); await page.waitForTimeout(2000);
  await page.locator('[data-a=wld]').click(); await page.locator('[data-w=moon]').click();
  await expect(page.locator('.wl-scn[data-w=moon] .sn-m')).toHaveCount(1, { timeout: 30_000 });
  await page.evaluate(() => { location.hash = '#season-merdeka' });
  await expect(page.locator('.wl-scn[data-w=moon] .sm-wf')).toHaveCount(1, { timeout: 30_000 }); await expect(page.locator('.sn-m')).toHaveCount(0);
});

test('ramadan in the light theme: the list over the night sky is light too', async ({ page }) => {
  await strong(page); await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.goto(URL + '#season-ramadan', { waitUntil: 'load' }); await expect(page.locator('.hero > .sr-n')).toHaveCount(1, { timeout: 30_000 });
  const c = await page.evaluate(() => getComputedStyle(document.querySelector('.legend')!).color.match(/\d+/g)!.map(Number));
  expect(Math.min(...c.slice(0, 3))).toBeGreaterThan(150);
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
  for (const look of ['season-imlek', 'season-ramadan', 'season-lebaran', 'season-2029-02-13', 'season-leap', 'season-adha', 'season-liburan', 'season-muharram', 'season-games', 'season-earthday', 'season-merdeka', 'season-2027-10-29', 'season-cat', 'season-moonfest', 'season-natal', 'season-sale11']) {
    await page.goto('about:blank'); await page.goto(URL + '#' + look, { waitUntil: 'load' }); await hero(page);
    for (const s of ['#stats', '#work', '#more', '#resume', '#contact', '#playground']) { await see(page, s); await page.waitForTimeout(250) }
    expect(await page.evaluate(() => document.getAnimations().filter(a => /^s[adghiklmopqrux][A-Z]/.test((a as CSSAnimation).animationName || '') && a.playState === 'running').map(a => (a as CSSAnimation).animationName)), look).toEqual([]);
  }
  expect(errors, errors.join('\n')).toEqual([]);
});

test('the city: every new game can be played from its button', async ({ page }, info) => {
  test.setTimeout(300_000); await strong(page); const errors = errorsOf(page);
  // on Auto a slow CI machine drops to the power saver, where the drum has no beat to light up and any calm tap counts
  await page.addInitScript(() => localStorage.setItem('sv-saver', 'off'));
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

// ---------- Iduladha, the summer break and the special days of April to July
const only = async (page: Page, stamp: string) => expect.poll(() => stampsOf(page)).toEqual([stamp]);

test('iduladha: the cow walks home in four nudges, and the way is kept', async ({ page }) => {
  await openOn(page, '2027-05-17T10:00:00+07:00'); await expect(page.locator('.sa-pen p')).toContainText('resume');
  for (let i = 0; i < 4; i++) { const b = await reach(page, '.sa-cow:not(.on)'); if (i % 2) await b.click(); else { await b.focus(); await page.keyboard.press('Enter') } }
  await expect(page.locator('.sa-pen.home p')).toHaveText('Back in the pen, with fresh straw.'); await only(page, 'adha-2027');
  await page.reload({ waitUntil: 'load' }); await hero(page); await expect(page.locator('.sa-pen.home')).toHaveCount(1); await expect(page.locator('.sa-cow')).toHaveCount(0);
});

test('summer break: the kite touches six clouds, by pointer and by keyboard', async ({ page }) => {
  await openOn(page, '2027-07-01T10:00:00+07:00'); await see(page, '.sh-fly div'); const msg = page.locator('.sh-fly p'), sky = page.locator('.sh-fly div');
  const to = () => page.evaluate(() => { const c = document.querySelector('.sh-fly div > i')!.getBoundingClientRect(); return [c.left + c.width / 2, c.top + c.height / 2] as const });
  // the page above still grows for a few seconds after the jump down, so the pointer follows the cloud, as a visitor's would
  const got = async () => parseInt((await msg.textContent())!) || 0;
  for (let i = 1; i <= 3; i++) await expect.poll(async () => { if (await got() < i) { const [x, y] = await to(); await page.mouse.move(x - 5, y - 5); await page.mouse.move(x, y) } return got() }, { timeout: 30_000, intervals: [900] }).toBeGreaterThanOrEqual(i);
  await sky.focus(); // now with the arrow keys: always towards the cloud
  await expect.poll(async () => { const k = await page.evaluate(() => { const c = document.querySelector('.sh-fly div > i'), b = document.querySelector('.sh-fly b')!.getBoundingClientRect(); if (!c) return null; const r = c.getBoundingClientRect(); return [r.left + r.width / 2 - b.left - b.width / 2, r.top + r.height / 2 - b.top - b.height / 2] }); if (k) { if (Math.abs(k[0]) > 18) await page.keyboard.press(k[0] > 0 ? 'ArrowRight' : 'ArrowLeft'); if (Math.abs(k[1]) > 14) await page.keyboard.press(k[1] > 0 ? 'ArrowDown' : 'ArrowUp') } return msg.textContent() }, { timeout: 90_000, intervals: [350] }).toContain('Six clouds');
  await only(page, 'liburan-2027'); await expect(page.locator('.hero')).toHaveAttribute('data-sky', 'day');
});

test('april fools: the desk is turned back, and the button that runs away is caught', async ({ page }) => {
  await openOn(page, '2027-04-01T10:00:00+07:00'); await expect(page.locator('#scene.so-flip')).toHaveCount(1);
  await page.locator('.so-ub').click(); await expect(page.locator('#scene.so-flip')).toHaveCount(0);
  await see(page, '.so-run'); const b = page.locator('.so-run button'); await b.focus(); for (let i = 0; i < 8 && !(await b.isDisabled()); i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(330) }
  await expect(page.locator('.so-run p')).toContainText('never any free coins'); await only(page, 'aprilfools-2027');
});

test('easter on 1 april 2029: one egg hops away before it can be picked up', async ({ page }) => {
  await openOn(page, '2029-04-01T10:00:00+07:00'); await expect(page.locator('.sq-e')).toHaveCount(7);
  let hops = 0; for (let i = 0; i < 8; i++) { const b = await reach(page, '.sq-e:not(.on)'); await b.click(); if (await page.locator('.szk-n', { hasText: 'april fool' }).count()) hops++ }
  expect(hops).toBeGreaterThan(0); expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sv-toys')!)['easter-2029'])).toMatchObject({ hop: 1 }); await only(page, 'easter-2029');
});

test('songkran, earth day and vesak: wiped dry, in flower, and a lantern without a stamp', async ({ page }) => {
  await openOn(page, '2027-04-13T10:00:00+07:00'); await see(page, '.so-wet canvas'); await page.locator('.so-wet canvas').focus(); for (let i = 0; i < 7; i++) await page.keyboard.press('Enter');
  await expect(page.locator('.so-wet p')).toContainText('Dry again'); await only(page, 'songkran-2027');
  await page.evaluate(() => { location.hash = '#season-earthday' }); const w = page.locator('.so-pot button'); for (let i = 0; i < 5; i++) await w.click(); await expect(page.locator('.so-pot p')).toContainText('It flowers'); await expect(page.locator('.so-vine.bloom')).toHaveCount(1);
  await page.evaluate(() => { location.hash = '#season-waisak' }); await see(page, '#top', 'start'); await page.locator('.so-vb').click(); await expect(page.locator('.szk-n')).toHaveText('a lantern, for a quiet evening'); await expect(page.locator('.so-pot, .so-vine')).toHaveCount(0);
  await only(page, 'songkran-2027'); // a preview gives none, and vesak never does
});

test('islamic new year: the flame goes from torch to torch, in the panel and along the cable', async ({ page }) => {
  await openOn(page, '2027-06-06T10:00:00+07:00'); const t = page.locator('.so-ob button'); await expect(t).toHaveCount(9); await see(page, '#work'); await expect(page.locator('#work .szk-h.so')).toHaveCount(16);
  await see(page, '.so-ob'); await t.nth(5).click(); await expect(page.locator('.so-ob p')).toContainText('Too far'); for (let i = 1; i < 9; i++) await t.nth(i).click();
  await expect(page.locator('.so-ob p')).toContainText('whole road is lit'); await expect(page.locator('#work .szk-h.so.on')).toHaveCount(16); await only(page, 'muharram-2027');
});

test('music day: the piano plays the tune through', async ({ page }) => {
  await openOn(page, '2027-06-21T10:00:00+07:00'); await see(page, '.so-pi'); for (let i = 0; i < 10; i++) { await page.locator('.so-pi .next').click(); await page.waitForTimeout(40) }
  await see(page, '#top', 'start'); await page.locator('.so-mb').click(); await expect(page.locator('.szk-n')).toContainText('stamp: world music day 2027'); await only(page, 'musicday-2027');
});

test('summer games: six hurdles at a run', async ({ page }) => {
  await openOn(page, '2028-07-20T10:00:00+07:00'); await see(page, '.su-run button'); await page.locator('.su-run button').click();
  // jump a fifth of a second before the hurdle, the way a visitor would
  await page.evaluate(() => { const t = document.querySelector<HTMLElement>('.su-run button')!, h = t.querySelector('u')!, me = t.querySelector('b')!, go = () => { const w = t.clientWidth, x = new DOMMatrix(getComputedStyle(h).transform).m41, y = new DOMMatrix(getComputedStyle(me).transform).m42; if (!y && x > 78 && x < 78 + w * (w > 600 ? .42 : .62) * .22) t.click(); if (!/Six clean/.test(document.querySelector('.su-run p')!.textContent!)) requestAnimationFrame(go) }; go() });
  await expect(page.locator('.su-run p')).toContainText('Six clean hurdles', { timeout: 90_000 }); await only(page, 'games-2028');
});

test('moon landing day: a soft landing on the pad, one step at a time', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await openOn(page, '2027-07-20T10:00:00+07:00'); await see(page, '.su-moon .sky'); await page.waitForTimeout(400);
  // without motion a press is eight steps of the flight, so a way down can be worked out beforehand
  const way = await page.evaluate(() => {
    const s = document.querySelector<HTMLElement>('.su-moon .sky')!, m = s.querySelector('b')!, x0 = (new DOMMatrix(getComputedStyle(m).transform).m41 + 20) / s.clientWidth;
    for (let n = 0; n < 60_000; n++) { let x = x0, y = .08, vx = .05, vy = 0; const keys: string[] = [];
      while (y < 1 && keys.length < 30) { const k = 'lurru'[Math.random() * 5 | 0]; keys.push(k); for (let i = 0; i < 8 && y < 1; i++) { vy += .16 * .05; if (k === 'u') vy -= .46 * .05; if (k === 'l') vx -= .2 * .05; if (k === 'r') vx += .2 * .05; x = Math.max(.04, Math.min(.96, x + vx * .05)); y = Math.max(0, y + vy * .05); if (!y && vy < 0) vy = 0 } }
      if (y >= 1 && vy < .22 && x > .7 && x < .8) return keys } return [] });
  expect(way.length).toBeGreaterThan(0); for (const k of way) await page.locator(`.su-moon [data-k=${k}]`).dispatchEvent('click');
  await expect(page.locator('.su-moon p')).toContainText('Touchdown'); await only(page, 'moonlanding-2027');
});

test('sysadmin day: no cable crosses another', async ({ page }) => {
  await openOn(page, '2027-07-30T10:00:00+07:00'); await see(page, '.su-cab'); const p = page.locator('.su-cab button'), at = () => p.evaluateAll(l => l.map(b => ['db', 'api', 'web', 'cache', 'mail'].indexOf(b.getAttribute('aria-label')!.split(', ')[1].split(' ')[0])));
  for (let s = 0; s < 5; s++) { const o = await at(); if (o[s] !== s) { await p.nth(s).click(); await p.nth(o.indexOf(s)).click() } }
  await expect(page.locator('.su-cab p')).toContainText('Tidy enough'); await only(page, 'sysadmin-2027');
});

test('the city from april to july: every game can be played from its button', async ({ page }, info) => {
  test.setTimeout(400_000); await strong(page); const errors = errorsOf(page);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort());
  await page.goto(URL + '#season-adha', { waitUntil: 'load' }); await see(page, '.ft', 'end');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.sa-hb'), null, { timeout: 60_000 });
  await page.evaluate(() => { const w = window as any, l = document.getElementById('ftL3')!; w.__log = []; new MutationObserver(() => w.__log.push(l.textContent)).observe(l, { childList: true, characterData: true, subtree: true }) });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6));
  const said = (re: RegExp, timeout = 45_000) => expect.poll(() => page.evaluate(r => (window as any).__log.some((t: string) => new RegExp(r).test(t)), re.source), { timeout, message: String(re) }).toBe(true);
  const press = (sel: string) => page.locator(sel).dispatchEvent('click'), shot = async (n: string) => info.attach(`city-${n}-${info.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
  const look = async (id: string, wait: string) => { await page.evaluate(h => { location.hash = h }, '#season-' + id); await expect(page.locator(wait).first()).toBeAttached({ timeout: 40_000 }) };
  const hour = (h: number) => page.evaluate(n => { (document.querySelector('.ft') as any)._city.hr = () => n }, h);
  const again = async (sel: string, re: RegExp, n = 40, gap = 700) => { for (let i = 0; i < n && !(await page.evaluate(r => (window as any).__log.some((t: string) => new RegExp(r).test(t)), re.source)); i++) { await press(sel); await page.waitForTimeout(gap) } await said(re) };
  // press whenever the button lights up. A machine slow enough for low-power mode never lights it; there a calm press counts
  const onLight = async (sel: string, re: RegExp) => { await press(sel); await page.evaluate(([s, r]) => new Promise<void>(ok => { const b = document.querySelector<HTMLElement>(s)!, w = window as any, won = () => w.__log.some((t: string) => new RegExp(r).test(t)); let lit = performance.now(); const o = new MutationObserver(() => { if (b.classList.contains('hit')) { lit = performance.now(); b.click() } }); o.observe(b, { attributes: true }); const end = performance.now() + 60_000, iv = setInterval(() => { if (won() || performance.now() > end) { clearInterval(iv); o.disconnect(); ok() } else if (performance.now() - lit > 5000) b.click() }, 900) }), [sel, re.source]); await said(re) };
  await expect(page.locator('.sa-on')).toBeAttached({ timeout: 60_000 }); await shot('adha'); await again('.sa-hb', /five boxes, five houses/, 90, 900);
  await look('liburan', '.sh-duel'); await shot('liburan'); await onLight('.sh-hb', /last kite comes loose/);
  await look('aprilfools', '.ft.so-ducks');
  await look('songkran', '.so-w'); await again('.so-hb', /five full buckets/); await shot('songkran');
  await look('earthday', '.so-eb'); await again('.so-eb', /five green roofs/); await shot('earthday');
  await hour(19.5); await look('waisak', '.szc-up i'); await shot('waisak'); await look('muharram', '.so-kid'); await shot('muharram'); await hour(12);
  await look('musicday', '.so-ca'); await again('.so-bb', /four strangers, one song/); await shot('musicday');
  await look('games', '.su-sc'); await onLight('.su-wb', /wave goes all the way round/); await shot('games');
  await look('sysadmin', '.su-ck'); await expect(page.locator('.su-ad')).toHaveCount(3, { timeout: 20_000 }); await again('.su-cb', /all awake/); await shot('sysadmin');
  await look('natal', '.ft'); await expect(page.locator('.su-ck, .su-sc, .so-ca, .so-tree, .so-w, .sh-duel, .sa-st, .szc-up')).toHaveCount(0, { timeout: 15_000 });
  expect(errors, errors.join('\n')).toEqual([]);
});

// ---------- Independence Day, the night of ghosts and the special days of August to October
test('independence day: the sack race, left and right in turn, by pointer and by keyboard', async ({ page }) => {
  await openOn(page, '2027-08-17T12:00:00+07:00'); const k = page.locator('.sm-race button'), msg = page.locator('.sm-race p'); await see(page, '.sm-race');
  await k.nth(0).click(); await k.nth(0).click(); await expect(msg).toContainText('stumble');
  for (let i = 0; i < 40 && !/First over/.test((await msg.textContent())!); i++) await page.keyboard.press(i % 2 ? 'ArrowLeft' : 'ArrowRight', { delay: 5 });
  await expect(msg).toContainText('First over the line'); await only(page, 'merdeka-2027');
});

test('the night of ghosts: the torch comes with its button, five ghosts turn up, and esc brings the light back', async ({ page }) => {
  await openOn(page, '2027-10-31T19:00:00+07:00'); const b = page.locator('.sg-b'); await expect(page.locator('.sg-dark, .sg-gh')).toHaveCount(0); // never dark by itself
  await b.click(); await expect(page.locator('.sg-dark')).toHaveCount(1); await page.keyboard.press('Escape'); await expect(page.locator('.sg-dark, .sg-bar, .sg-gh')).toHaveCount(0);
  await b.click(); await expect(page.locator('.sg-gh')).toHaveCount(5); const bar = (await page.locator('.sg-bar button').boundingBox())!; expect(bar.height).toBeGreaterThanOrEqual(44);
  for (let i = 0; i < 5; i++) { const g = await reach(page, '.sg-gh:not(.on)'); if (i % 2) await g.click(); else { await g.focus(); await page.keyboard.press('Enter') } await expect(page.locator('.sg-bar span')).toHaveText(`${i + 1} of 5 ghosts`) }
  await only(page, 'hantu-2027'); await expect(page.locator('.sg-dark')).toHaveCount(0, { timeout: 10_000 });
});

test('diwali in the week of ghosts: contact keeps its lamps and no ghost comes near', async ({ page }) => {
  await openOn(page, '2027-10-29T19:00:00+07:00'); await expect(page.locator('#contact.sw-c .sd-r svg')).toHaveCount(7); await page.locator('.sg-b').click();
  await see(page, '#contact .sd-r', 'start'); await page.waitForTimeout(400); expect(await page.locator('#contact .sg-gh, #contact .szk-s + .sg-gh').count()).toBe(0);
  expect(await page.evaluate(() => { const t = document.getElementById('contact')!.getBoundingClientRect().top, m = document.querySelector<HTMLElement>('.sg-dark')!.style.clipPath.match(/inset\(0(?:px)? 0(?:px)? ([\d.]+)px/); return m ? Math.abs(+m[1] - Math.max(0, innerHeight - t)) : 999 })).toBeLessThan(3);
  await page.keyboard.press('Escape'); await see(page, '.sd-p'); await page.locator('.sd-p .c button').nth(3).click(); for (let i = 0; i < 6; i++) await page.locator('.sd-p .b').click();
  await expect(page.locator('.sd-p p')).toContainText('everyone is welcome'); await only(page, 'diwali-2027');
});

test('cat day and programmers’ day: five pounces, and three numbers from four switches', async ({ page }) => {
  await openOn(page, '2027-08-08T10:00:00+07:00'); await expect(page.locator('.su-nap svg')).toHaveCount(1); await see(page, '.su-las button'); const f = page.locator('.su-las button'), msg = page.locator('.su-las p'); await f.focus();
  await expect.poll(async () => { await page.keyboard.press('ArrowLeft'); return msg.textContent() }, { timeout: 90_000, intervals: [900] }).toContain('Five catches'); await only(page, 'cat-2027');
  await page.evaluate(() => { location.hash = '#season-programmer' }); await see(page, '.su-bit'); const p = page.locator('.su-bit p'), sw = page.locator('.su-bit button');
  for (let r = 0; r < 3; r++) { await expect(p).toContainText('Make '); const g = +(await p.textContent())!.match(/\d+/)![0]; for (let i = 0; i < 4; i++) if (g & 8 >> i) await sw.nth(i).click(); await expect(p).toContainText(r < 2 ? `${r + 1} of 3` : 'no calculator') }
  await expect(page.locator('.su-nap, .su-las')).toHaveCount(0);
});

test('mid-autumn and batik day: a full box of mooncakes, and a cloth drawn dot by dot', async ({ page }) => {
  await openOn(page, '2027-09-15T10:00:00+07:00'); await see(page, '.su-mc'); for (let i = 0; i < 4; i++) { await page.locator('.su-mc [role=radio]').nth(i).click(); await page.locator('.su-mc .go').click() }
  await expect(page.locator('.su-mc p')).toContainText('A full box'); await expect(page.locator('.su-mc li svg')).toHaveCount(4); await only(page, 'moonfest-2027');
  await see(page, '#work'); await expect(page.locator('#work .szk-h.su')).toHaveCount(16);
  await page.evaluate(() => { location.hash = '#season-batik' }); await see(page, '.sb-w button'); const b = page.locator('.sb-w button'), n = await page.locator('.sb-w circle').count();
  for (let i = 0; i < 3; i++) { const c = (await page.locator('.sb-w circle').nth(i * 2).boundingBox())!; await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2) } expect(await page.locator('.sb-w circle.on').count()).toBeGreaterThanOrEqual(3);
  await b.focus(); for (let i = await page.locator('.sb-w circle.on').count(); i < n; i++) await page.keyboard.press('Enter'); await expect(page.locator('.sb-w p')).toContainText('dyed and dry');
  await expect.poll(() => page.locator('.stkh .sb-c').count()).toBeGreaterThan(4);
});

test('the city from august to october: every game can be played from its button', async ({ page }, info) => {
  test.setTimeout(400_000); await strong(page); const errors = errorsOf(page);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort());
  await page.goto(URL + '#season-2027-08-12', { waitUntil: 'load' }); await see(page, '.ft', 'end');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.sm-hb2'), null, { timeout: 60_000 });
  await page.evaluate(() => { const w = window as any, l = document.getElementById('ftL3')!; w.__log = []; new MutationObserver(() => w.__log.push(l.textContent)).observe(l, { childList: true, characterData: true, subtree: true }) });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6));
  const has = (re: RegExp) => page.evaluate(r => (window as any).__log.some((t: string) => new RegExp(r).test(t)), re.source), said = (re: RegExp, timeout = 45_000) => expect.poll(() => has(re), { timeout, message: String(re) }).toBe(true);
  const press = (sel: string) => page.locator(sel).first().dispatchEvent('click'), shot = async (n: string) => info.attach(`city-${n}-${info.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
  const look = async (id: string, wait: string) => { await page.evaluate(h => { location.hash = h }, '#season-' + id); await expect(page.locator(wait).first()).toBeAttached({ timeout: 40_000 }) };
  const again = async (sel: string, re: RegExp, n = 40, gap = 700) => { for (let i = 0; i < n && !(await has(re)); i++) { await press(sel); await page.waitForTimeout(gap) } await said(re) };
  await expect(page.locator('.sw-m').first()).toBeAttached({ timeout: 30_000 }); await again('.sw-wb', /that makes five/, 90, 500);
  await expect(page.locator('.sm-ar')).toBeAttached({ timeout: 60_000 }); await shot('merdeka');
  for (const [i, re] of [[0, /server rack wins the greased pole/], [1, /server rack wins the tug of war/], [2, /wins the cracker eating/]] as const) { await press('.sm-hb2'); await page.locator('.szc-c').nth(i).dispatchEvent('click'); await again('.sm-hb2', re, 90, i === 2 ? 420 : 200) }
  await page.evaluate(n => { (document.querySelector('.ft') as any)._city.hr = () => n }, 22);
  await look('hantu', '.sg-po'); await expect(page.locator('.sg-fog')).toHaveCount(1); await expect(page.locator('.sg-ty').first()).toBeAttached({ timeout: 20_000 }); await shot('hantu'); await again('.sg-hb', /every coin is back/, 60, 900);
  await look('2027-10-29', '.bld.sw-lit'); await expect(page.locator('.sw-lit')).toHaveCount(3); await expect.poll(() => page.locator('.sw-lit .sg-po').evaluateAll(l => l.filter(e => getComputedStyle(e).display !== 'none').length)).toBe(0); await again('.sd-b', /whole block is lit/); await shot('hantu-diwali');
  await page.evaluate(() => { (document.querySelector('.ft') as any)._city.hr = () => 12 });
  await look('cat', '.su-cat'); await again('.su-kb', /every cat has been found/); await shot('cat');
  await look('programmer', '.su-bug'); await again('.su-gb', /zero known bugs/, 60); await shot('programmer');
  await look('moonfest', '.su-riv'); await shot('moonfest');
  await look('batik', '.sb-l'); expect(await page.locator('.sb-l i').evaluateAll(l => l.filter(e => getComputedStyle(e).backgroundImage.startsWith('url(')).length)).toBe(4); await press('.sb-b'); const from: Record<string, string> = { kawung: 'Yogyakarta', 'pring sedapur': 'Magetan', 'mega mendung': 'Cirebon', jlamprang: 'Pekalongan' };
  for (let i = 0; i < 4; i++) { const o = page.locator('.szc-c'), t = (await o.first().getAttribute('aria-label'))!.split(' comes from ')[0]; if (!i) { await o.filter({ hasNotText: from[t] }).dispatchEvent('click'); await said(/look at the pattern again/) } await page.locator('.szc-c', { hasText: from[t] }).dispatchEvent('click') } await said(/four motifs, four cities/); await shot('batik');
  await look('natal', '.ft'); await expect(page.locator('.sb-l, .sb-s, .su-riv, .su-bug, .su-cat, .sg-fog, .sg-po, .sw-lit, .sd-k, .sm-ar, .sm-way, .sw-sky')).toHaveCount(0, { timeout: 15_000 });
  expect(errors, errors.join('\n')).toEqual([]);
});

test('17 august at ten in jakarta: the flag goes up on the plaza', async ({ page }) => {
  await strong(page); await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort()); await onDay(page, '2027-08-17T10:05:00+07:00'); await page.goto(URL, { waitUntil: 'load' }); await see(page, '.ft', 'end');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.sm-hb2'), null, { timeout: 60_000 }); await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6)); await expect(page.locator('.sm-mast')).toHaveCount(1, { timeout: 60_000 });
});

// ---------- Christmas, the end of the year and the two days of parcels
test('christmas: seven ornaments, one in every part, and the tree in contact lights up', async ({ page }) => {
  await openOn(page, '2027-12-25T10:00:00+07:00'); await expect(page.locator('.sx-o')).toHaveCount(7); await expect(page.locator('.sx-tree')).toHaveCount(1);
  for (let i = 0; i < 7; i++) { const b = await reach(page, '.sx-o:not(.on)'); if (i % 2) await b.click(); else { await b.focus(); await page.keyboard.press('Enter') } await expect(page.locator('.sx-tree .o.on')).toHaveCount(i + 1) }
  await expect(page.locator('.sx-tree.lit')).toHaveCount(1); expect([await coinsOf(page), await stampsOf(page)]).toEqual([10, ['natal-2027']]);
  await see(page, '#contact .contact'); await expect(page.locator('.sx-cd')).toHaveCount(1); 
  const [form, resp] = [(await page.locator('#contact form').boundingBox())!, (await page.locator('#resp').boundingBox())!]; if (page.viewportSize()!.width > 860) { expect(resp.x).toBeGreaterThan(form.x + form.width); expect(resp.y).toBeLessThan(form.y) } // the answer stays beside the form
  await see(page, '#work'); await expect(page.locator('#work.sx-snow')).toHaveCount(1);
  await see(page, '#resume'); await expect(page.locator('#resume .tl.sx-rib')).toHaveCount(1); await see(page, '#more'); await expect(page.locator('#more.sx-snow')).toHaveCount(1);
  await page.reload({ waitUntil: 'load' }); await hero(page); await expect(page.locator('.sx-tree.lit')).toHaveCount(1); await expect(page.locator('.sx-o')).toHaveCount(0); // found ones stay on the tree
});

test('the end of the year: the ornaments go up as fireworks, and both games give the shared stamp', async ({ page }) => {
  await strong(page); await onDay(page, '2027-12-29T20:00:00+07:00');
  await page.addInitScript(() => { if (!localStorage.getItem('sv-toys')) localStorage.setItem('sv-toys', JSON.stringify({ 'natal-2027': { got: ['stats', 'skills', 'work', 'projects', 'resume', 'contact'] } })) });
  await page.goto(URL, { waitUntil: 'load' }); await hero(page); await expect(page.locator('.sx-o')).toHaveCount(1); await (await reach(page, '.sx-o:not(.on)')).click();
  const b = await reach(page, '.sy-b', null); expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44); for (let i = 1; i <= 7; i++) { await b.click(); await expect(page.locator('.sx-tree .o.up')).toHaveCount(i) }
  await expect(page.locator('.sx-tree .o.up')).toHaveCount(0, { timeout: 15_000 });
  await see(page, '#top', 'start'); for (let i = 0; i < 5; i++) await page.locator('.sn-b').click(); await expect.poll(() => stampsOf(page)).toEqual(['natal+newyear-2027', 'natal-2027', 'newyear-2028']);
});

test('11.11 and 12.12: eight parcels fit the truck, and a full row takes no more', async ({ page }) => {
  await openOn(page, '2027-11-11T10:00:00+07:00'); const msg = page.locator('.sk-p p'), row = page.locator('.sk-p .c button'); await see(page, '.sk-p');
  for (const i of [0, 0, 3, 0, 4, 4, 3, 5]) { if (i % 2) await row.nth(i).click(); else { await row.nth(i).focus(); await page.keyboard.press('Enter') } }
  await expect(msg).toContainText('All eight'); await expect(page.locator('.sk-p .l b')).toHaveCount(8); await only(page, 'sale11-2027');
  await row.nth(0).click(); await expect(page.locator('.sk-p .l b')).toHaveCount(0); await row.nth(0).click(); await row.nth(0).click(); await expect(row.nth(0)).toBeDisabled(); // two and one high, and the next one is two high again: over the edge
  await page.evaluate(() => { location.hash = '#season-sale12' }); await expect(msg).toContainText('Eight parcels'); for (const i of [0, 0, 1, 0, 3, 3, 3, 4]) await row.nth(i).click(); await expect(msg).toContainText('All eight');
});

test('the city in november and december: parcels, gifts and the countdown on the plaza', async ({ page }, info) => {
  test.setTimeout(400_000); await strong(page); const errors = errorsOf(page);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort());
  await page.goto(URL + '#season-sale11', { waitUntil: 'load' }); await see(page, '.ft', 'end');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.sk-b'), null, { timeout: 60_000 });
  await page.evaluate(() => { const w = window as any, l = document.getElementById('ftL3')!; w.__log = []; new MutationObserver(() => w.__log.push(l.textContent)).observe(l, { childList: true, characterData: true, subtree: true }) });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6));
  const has = (re: RegExp) => page.evaluate(r => (window as any).__log.some((t: string) => new RegExp(r).test(t)), re.source), said = (re: RegExp, timeout = 45_000) => expect.poll(() => has(re), { timeout, message: String(re) }).toBe(true);
  const press = (sel: string) => page.locator(sel).first().dispatchEvent('click'), shot = async (n: string) => info.attach(`city-${n}-${info.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
  const look = async (id: string, wait: string) => { await page.evaluate(h => { location.hash = h }, '#season-' + id); await expect(page.locator(wait).first()).toBeAttached({ timeout: 40_000 }) };
  const again = async (sel: string, re: RegExp, n = 90, gap = 700) => { for (let i = 0; i < n && !(await has(re)); i++) { await press(sel); await page.waitForTimeout(gap) } await said(re) };
  const deliver = async () => {
    await page.evaluate(() => { (window as any).__log.length = 0 }); await expect(page.locator('.sk-s')).toHaveCount(3, { timeout: 60_000 }); await press('.sk-b');
    for (let i = 0; i < 5; i++) { const l = await page.evaluate(() => (window as any).__log.filter((t: string) => /a parcel for the/.test(t)).pop() as string), k = l.match(/the (red|blue|yellow) sign/)![1]; if (!i) { await page.locator('.szc-c:not([aria-label*="' + k + '"])').first().dispatchEvent('click'); await said(/nobody there ordered this/) } await page.locator('.szc-c[aria-label*="' + k + '"]').dispatchEvent('click'); await page.waitForTimeout(250) } await said(/five right doors/);
  };
  await deliver(); await shot('sale11'); await look('sale12', '.sk-b'); await page.waitForTimeout(3000); await deliver(); await shot('sale12');
  await page.evaluate(() => { (document.querySelector('.ft') as any)._city.hr = () => 20 });
  await look('natal', '.sx-big'); await expect(page.locator('.sx-ch')).toHaveCount(1); await expect(page.locator('.sk-s, .sk-m, .sk-v')).toHaveCount(0); await expect(page.locator('.sx-gt').first()).toBeAttached({ timeout: 20_000 }); await page.waitForTimeout(2500); await shot('natal'); await again('.sx-hb', /five happy people/);
  await look('2027-12-29', '.sy-cd'); await page.evaluate(() => { (window as any).__log.length = 0 }); await expect(page.locator('.sy-cd b')).toHaveText(/^\dd \d\dh$/); await again('.sx-hb', /five happy people/); await shot('natal-newyear');
  await look('batik', '.sb-l'); await expect(page.locator('.sx-big, .sx-ch, .sx-gt, .sx-w, .sx-gf, .sx-g, .sx-sc, .sy-cd')).toHaveCount(0, { timeout: 15_000 });
  expect(errors, errors.join('\n')).toEqual([]);
});
