// The special days and their five lighter looks (season-days.js), the six holidays of special-holidays.js, and the street props of the
// small days. The first looks of the older ones are played in season-themes.spec.ts.
import { test, expect, onDay, SPECIALS, type Page } from './base';

const URL = 'http://localhost:4321/';
test.describe.configure({ mode: 'parallel', timeout: 240_000 });
const strong = (page: Page) => page.addInitScript(() => { for (const [k, v] of [['deviceMemory', 8], ['hardwareConcurrency', 8]] as const) Object.defineProperty(navigator, k, { get: () => v, configurable: true }) });
const errorsOf = (page: Page) => { const l: string[] = []; page.on('pageerror', e => l.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::|stats\.php|ERR_/.test(m.text())) l.push(m.text()) }); return l };
const open = async (page: Page, hash: string) => { await strong(page); await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort()); await page.goto(URL + hash, { waitUntil: 'load' }); await page.evaluate(() => document.getElementById('m3i')?.remove()) };
const look = async (page: Page, id: string, n: number) => { await page.evaluate(h => { location.hash = h; document.querySelector('#stats .term')!.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior }) }, `#season-${id}-${n}`); await expect(page.locator('#szM .szm-n span')).toContainText(`look ${n} of 5`, { timeout: 30_000 }) };
const noScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

const PARTS = Array.from({ length: 9 }, (_, i) => SPECIALS.filter((_, k) => k % 9 === i));
for (const ids of PARTS) test(`five looks each: ${ids.join(', ')}`, async ({ page }, info) => {
  const errors = errorsOf(page); await open(page, `#season-${ids[0]}-1`);
  for (const id of ids) { // a special day takes the last of the six stickers
    const seen = new Set<string>();
    for (let n = 1; n <= 5; n++) {
      await page.evaluate(h => { location.hash = h }, `#season-${id}-${n}`); await expect(page.locator('#szM .szm-n span')).toContainText(`look ${n} of 5`, { timeout: 30_000 });
      if (n === 1) await page.evaluate(quiet => (quiet ? document.querySelector('#stats .term')! : document.querySelectorAll('.stkh')[5]).scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior }), id === 'nyepi');
      await expect(page.locator(id === 'nyepi' ? '.sq-n' : '.szk-s').first()).toBeAttached({ timeout: 30_000 });
      await page.waitForTimeout(250); seen.add(await page.evaluate(() => document.querySelector('.szk-s')?.innerHTML || document.querySelector('.sq-n div')!.innerHTML)); expect(await noScroll(page), `${id} ${n}`).toBeLessThanOrEqual(0);
      if (n === 3) await info.attach(`${id}-${n}-${info.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
    }
    expect(seen.size, id).toBe(5);
  }
  expect(errors, errors.join('\n')).toEqual([]);
});

// one player per game; each is called about every 70 ms until the game is won
const PLAYERS = () => {
  const l = (p: any, s: string) => [...p.querySelectorAll(s)] as any[];
  return {
    isra: (p: any) => p.querySelector(`[data-i="${l(p, '.on').length}"]`).click(),
    // a backtracking search over the ten eggs, once; then it turns them one press at a time
    maulid: (p: any, m: any) => { const b = l(p, '.sj-eg button'), C = ['red', 'yellow', 'green'], at = b.map(e => C.findIndex(c => e.getAttribute('aria-label').includes(c))), fix = b.map(e => e.classList.contains('fix')), near = (i: number) => [i % 5 ? i - 1 : -1, i - 5].filter(k => k >= 0);
      if (!m.want) { const v: number[] = [], go = (i: number): boolean => { if (i === 10) return true; for (const c of fix[i] ? [at[i]] : [0, 1, 2]) if (near(i).every(k => v[k] !== c)) { v[i] = c; if (go(i + 1)) return true } return false }; go(0); m.want = v } const i = at.findIndex((c, k) => c !== m.want[k]); if (i >= 0) b[i].click() },
    labour: (p: any) => p.querySelector(`[data-i="${p.querySelector('.szg-g').dataset.ask}"]`).click(),
    ascension: (p: any) => p.querySelector(`[data-i="${p.querySelector('.szg-g').dataset.ask}"]`).click(),
    pancasila: (p: any) => p.querySelector(`[data-i="${l(p, '.on').length}"]`).click(),
  } as Record<string, (p: any, m: any) => void>;
};
const play = (page: Page, key: string) => page.evaluate(({ src, key }) => new Promise<string>((ok, no) => {
  const step = (0, eval)(`(${src})()`)[key], p = document.querySelector('.szg')!, m = {}, t0 = performance.now(), iv = setInterval(() => {
    if (p.classList.contains('won')) { clearInterval(iv); return ok(p.querySelector('p')!.textContent || '') } if (performance.now() - t0 > 60_000) { clearInterval(iv); return no(new Error(key + ' is not won: ' + p.querySelector('p')!.textContent)) } try { step(p, m) } catch (e) { clearInterval(iv); no(e) } }, 70);
}), { src: PLAYERS.toString(), key });
const WIN: Record<string, RegExp> = { isra: /road home is bright/, maulid: /Not two alike/, labour: /everybody goes home/, ascension: /Four shapes/, pancasila: /That is all five/ };
for (const reduce of [false, true]) test(`the games of the holidays can be won in every look${reduce ? ', without motion' : ''}`, async ({ page }, info) => {
  const errors = errorsOf(page); if (reduce) await page.emulateMedia({ reducedMotion: 'reduce' }); await open(page, '#season-isra-1');
  for (const id of Object.keys(WIN)) for (let n = 1; n <= 5; n++) {
    await look(page, id, n); await expect(page.locator('.szg')).toHaveCount(1, { timeout: 30_000 }); await page.evaluate(() => document.querySelector('.szg')!.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior })); await page.waitForTimeout(150);
    if (n === 1 && !reduce) await info.attach(`${id}-game-${info.project.name}`, { body: await page.locator('.szg').screenshot(), contentType: 'image/png' });
    expect(await page.evaluate(() => Math.min(...[...document.querySelectorAll('.szg button:not([hidden])')].map(b => Math.min((b as HTMLElement).offsetWidth, (b as HTMLElement).offsetHeight))))).toBeGreaterThanOrEqual(44);
    expect(await play(page, id), `${id} ${n}`).toMatch(WIN[id]);
  }
  expect(errors, errors.join('\n')).toEqual([]);
});

// the older games, one test each: 23 looks in one test ran out of time on a slow CI machine
const OLDER = 'another way in every look, and still to be finished', gameSaid = (page: Page, s: string, re: RegExp) => expect(page.locator(s + ' p').first()).toContainText(re);
test(`muharram: the torches, ${OLDER}`, async ({ page }) => {
  const errors = errorsOf(page); await open(page, '#season-muharram-1');
  for (let n = 1; n <= 5; n++) { // the flame only takes the torch beside a burning one
    await look(page, 'muharram', n); await expect(page.locator('.so-ob')).toHaveCount(1); await page.evaluate(() => { const b = [...document.querySelectorAll<HTMLElement>('.so-ob button')], on = (i: number) => !!b[i]?.classList.contains('on'); for (let k = 0; k < 9; k++) { const i = b.findIndex((_, i) => !on(i) && (on(i - 1) || on(i + 1))); if (i < 0) break; b[i].click() } }); await gameSaid(page, '.so-ob', /whole road is lit/);
  }
  expect(errors, errors.join('\n')).toEqual([]);
});
test(`musicday: the piano, ${OLDER}`, async ({ page }) => {
  const errors = errorsOf(page); await open(page, '#season-musicday-1');
  for (let n = 1; n <= 5; n++) { await look(page, 'musicday', n); await expect(page.locator('.so-pi .next')).toHaveCount(1); await page.evaluate(() => { for (let k = 0; k < 20 && !/whole tune/.test(document.querySelector('.so-pi p')!.textContent!); k++) document.querySelector<HTMLElement>('.so-pi .next')!.click() }); await gameSaid(page, '.so-pi', /whole tune/) }
  expect(errors, errors.join('\n')).toEqual([]);
});
for (const id of ['sale11', 'sale12']) test(`${id}: the truck, ${OLDER}`, async ({ page }) => {
  const errors = errorsOf(page); await open(page, `#season-${id}-1`);
  for (let n = 2; n <= 5; n++) { // the truck: a search over the rows, with the parcels in the order of this look
    await look(page, id, n); await expect(page.locator('.sk-p button')).toHaveCount(6); expect(await page.evaluate(() => { const b = () => [...document.querySelectorAll<HTMLButtonElement>('.sk-p .c button')], msg = () => document.querySelector('.sk-p p')!.textContent!; for (let t = 0; t < 1500; t++) { for (let k = 0; k < 8; k++) { const o = b().filter(x => !x.disabled); if (/left on the pavement/.test(msg())) break; o[Math.random() * o.length | 0].click() } if (/All eight/.test(msg())) return true; b()[0].click() } return false }), `${id} ${n}`).toBe(true);
  }
  expect(errors, errors.join('\n')).toEqual([]);
});
test(`sysadmin: the rack, ${OLDER}`, async ({ page }) => {
  const errors = errorsOf(page); await open(page, '#season-sysadmin-1');
  for (let n = 1; n <= 5; n++) { await look(page, 'sysadmin', n); await expect(page.locator('.su-cab ol button')).toHaveCount(5); await page.evaluate(() => { const b = [...document.querySelectorAll<HTMLElement>('.su-cab ol button')], W = ['db', 'api', 'web', 'cache', 'mail'], at = () => b.map(x => W.findIndex(w => x.getAttribute('aria-label')!.includes(' ' + w + ' '))); for (let i = 0; i < 5; i++) { const j = at().indexOf(i); if (j !== i) { b[i].click(); b[j].click() } } }); await gameSaid(page, '.su-cab', /Tidy enough/) }
  expect(errors, errors.join('\n')).toEqual([]);
});

test('nyepi: a real constellation in the second look, and its name at the end', async ({ page }) => {
  const errors = errorsOf(page); await open(page, '#season-nyepi-2'); await look(page, 'nyepi', 2); await page.evaluate(() => document.querySelector('.sq-n')!.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior }));
  expect(await page.evaluate(() => { const r = document.querySelector('.sq-n div')!.getBoundingClientRect(); return [...document.querySelectorAll('.sq-n i')].every(e => { const b = e.getBoundingClientRect(); return b.left >= r.left && b.right <= r.right && b.top >= r.top && b.bottom <= r.bottom - 20 }) })).toBe(true);
  await expect(page.locator('.sq-n p')).toContainText('waluku, the plough', { timeout: 90_000 }); expect(errors).toEqual([]);
});

// the city at stage 6, with everything it says kept: one line of its log replaces the last
const city = async (page: Page, hash: string) => {
  await open(page, hash); await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' as ScrollBehavior })); await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 90_000 });
  await page.evaluate(() => { const w = window as any, l = document.getElementById('ftL3')!; w.__log = []; new MutationObserver(() => w.__log.push(l.textContent)).observe(l, { childList: true, characterData: true, subtree: true }) }); await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6));
};
const said = (page: Page, re: RegExp, press = '') => expect.poll(() => page.evaluate(([r, b]) => { const y = () => (window as any).__log.some((t: string) => new RegExp(r).test(t)); if (b && !y()) document.querySelector<HTMLElement>(b)?.click(); return y() }, [re.source, press]), { timeout: 60_000, intervals: [700], message: String(re) }).toBe(true);
const CITY: [string, RegExp, RegExp][] = [['isra', /whole road is lit/, /one page a night/], ['maulid', /one more for whoever comes late/, /banana stem/], ['labour', /whole shift has the afternoon off/, /lunch break/], ['ascension', /five kites over the roofs/, /wind is right for a kite/], ['pancasila', /five flags for the first of June/, /first of the five/]];
for (const part of [CITY.slice(0, 2), CITY.slice(2)]) test(`the city: a game for ${part.map(x => x[0]).join(', ')}, and the picture of the look by the road`, async ({ page }, info) => {
  const errors = errorsOf(page); await city(page, `#season-${part[0][0]}-2`);
  for (const [id, end, line] of part) {
    await page.evaluate(h => { location.hash = h }, `#season-${id}-2`); await expect(page.locator('.sj-b')).toHaveCount(1, { timeout: 30_000 }); const t = page.locator('.szc-st.szc-t'); await expect(t).toHaveCount(1, { timeout: 30_000 }); await t.dispatchEvent('click'); await said(page, line);
    await expect(page.locator('.sj-la, .sj-fl, .sj-ki, .sj-w').first()).toBeAttached({ timeout: 30_000 }); await said(page, end, '.sj-b'); await info.attach(`city-${id}-${info.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
  }
  await page.evaluate(() => { location.hash = '#season-goodfriday-2' }); await expect(page.locator('.sj-b, .szc-st, .sj-la, .sj-fl, .sj-ki, .sj-w')).toHaveCount(0, { timeout: 15_000 }); expect(errors, errors.join('\n')).toEqual([]); // nothing to play with
});
test('the city: a small day plays its scene, with its own thing in the street', async ({ page }) => {
  const errors = errorsOf(page); await city(page, '#season-2027-01-13');
  for (const [day, k, prop] of [['2027-01-13', 'penjor along the road', 'penjor'], ['2027-11-07', 'wayang until late', 'kelir'], ['2027-07-07', 'wishes on the bamboo', 'bamboo']]) {
    await page.evaluate(h => { location.hash = h }, '#season-' + day); const there = page.locator(`.pr-${prop}`).first(); // it may have started by itself: it comes first on its day
    await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6)); // clears the street, or another scene may hold the place
    await expect.poll(async () => await there.count() > 0 || await page.evaluate(k => (document.querySelector('.ft') as any)._city.tell(k), k), { timeout: 60_000, intervals: [1500] }).toBe(true); await expect(there).toBeAttached({ timeout: 30_000 });
  }
  expect(errors, errors.join('\n')).toEqual([]);
});

test('the menu: a special day has its looks and an album, Good Friday has looks only', async ({ page }) => {
  await onDay(page, '2027-05-01T10:00:00+07:00'); await open(page, ''); await page.locator('#szB').click({ timeout: 40_000 }); const pop = page.locator('#szM');
  await expect(pop.locator('.szm-n b')).toHaveText('the hard hat'); await pop.getByLabel('Next look for labour day').click(); await expect(pop.locator('.szm-n b')).toHaveText('the lunch box'); await expect(pop.locator('.szm-d i')).toHaveCount(5);
  await page.evaluate(() => { location.hash = '#season-goodfriday-3' }); await expect(pop.locator('.szm-n b')).toHaveText('a white lily'); await expect(pop.locator('.szm-d i')).toHaveCount(0); await expect(page.locator('.szg, .sza')).toHaveCount(0);
});
