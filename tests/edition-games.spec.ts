// The game of every look of Christmas, Lunar New Year, Ramadan and Independence Day is played to its end, with and without
// motion. The players run inside the page, so a slow machine can't miss the right moment.
import { test, expect, onDay, type Page } from './base';

const URL = 'http://localhost:4321/';
test.describe.configure({ mode: 'parallel', timeout: 300_000 });
const strong = (page: Page) => page.addInitScript(() => { for (const [k, v] of [['deviceMemory', 8], ['hardwareConcurrency', 8]] as const) Object.defineProperty(navigator, k, { get: () => v, configurable: true }) });
const errorsOf = (page: Page) => { const l: string[] = []; page.on('pageerror', e => l.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::|stats\.php|ERR_/.test(m.text())) l.push(m.text()) }); return l };

// one player per look. Each is called about every 70 ms with the panel and a place to remember things, and presses what a visitor would
const PLAYERS = () => {
  const all = (p: any, s: string) => [...p.querySelectorAll(s)] as HTMLElement[], label = (b: HTMLElement) => b.getAttribute('aria-label') || '', i = (n: number) => `.szg-g [data-i="${n}"]`;
  const lane = (p: any, m: any) => { const l = p.querySelector('.szg-ln'); if (!l.dataset.want) { if (!m.on) { m.on = 1; p.querySelector(i(0)).click() } return } const me = +parseFloat(p.querySelector('.me').style.left).toFixed(0); if (me !== [17, 50, 83][+l.dataset.want]) p.querySelector(i(+l.dataset.want)).click() };
  const steer = (p: any, n: number) => p.querySelector(`.szg-k [data-i="${n}"]`).click(), msg = (p: any) => p.querySelector('p').textContent as string;
  return {
    'natal-2': (p: any) => { const want = Object.fromEntries(label(p.querySelector('figure')).replace(/^The recipe\. /, '').split('; ').map(s => s.split(': '))); const b = all(p, '.big button').find(b => { const [k, v] = label(b).split(': '); return want[k] !== v }); b?.click() },
    'natal-3': (p: any) => p.querySelectorAll('.szg-ch button')[+p.querySelector('.gf').dataset.k].click(),
    'natal-4': (p: any) => all(p, '.szg-tr button').find(b => /not fit/.test(label(b)))?.click(),
    'natal-5': lane,
    'natal-6': (p: any, m: any) => { const b = all(p, '.szg-cd button'); if (!m.todo) for (let k = 0; k < 64; k++) { const on = b.map(e => e.classList.contains('on')); for (let j = 0; j < 6; j++) if (k >> j & 1) [j - 1, j, j + 1].forEach(q => { if (q in on) on[q] = !on[q] }); if (on.every(Boolean)) m.todo = [0, 1, 2, 3, 4, 5].filter(j => k >> j & 1) } const j = m.todo.pop(); if (j != null) b[j].click() },
    'imlek-2': (p: any) => { const [x, y, a, b] = p.querySelector('.szg-dr').dataset.at.split(',').map(Number); steer(p, y !== b ? (y > b ? 0 : 2) : x > a ? 1 : 3) },
    'imlek-3': (p: any) => all(p, '[data-a]').find((b: any) => !b.disabled)?.click(),
    'imlek-4': (p: any) => { const o = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig']; all(p, '.szg-zo button').find(b => label(b) === o[all(p, '.on').length])?.click() },
    'imlek-5': (p: any, m: any) => { const b = all(p, '.szg-me button'); m.seen ||= {}; b.forEach((e, k) => { if (!/closed/.test(label(e))) m.seen[k] = label(e) }); const open = b.findIndex(e => !e.classList.contains('on') && !/closed/.test(label(e))), left = b.map((e, k) => k).filter(k => !b[k].classList.contains('on')); if (b.filter(e => !e.classList.contains('on') && !/closed/.test(label(e))).length === 2) m.two = 1; const alone = open >= 0 && !m.two; m.two = 0; const twin = alone && left.find(k => k !== open && m.seen[k] === m.seen[open]); const k = twin != null && twin !== false ? twin : left.find(k => !m.seen[k] && k !== open) ?? left.find(k => left.some(q => q !== k && m.seen[q] === m.seen[k])); b[k as number]?.click() },
    'imlek-6': (p: any, m: any) => { if (!m.o) { m.o = 1; m.seq = []; m.up = new Set(); p.querySelector('.go').click() } const b = all(p, '.szg-po button'), say = msg(p); if (/^Watch/.test(say)) { if (m.mine) { m.seq = []; m.mine = 0 } b.forEach((e, k) => { const u = e.classList.contains('up'); if (u && !m.up.has(k)) { m.up.add(k); m.seq.push(k) } else if (!u) m.up.delete(k) }) } else if (/^Your turn/.test(say)) { if (!m.mine) { m.mine = 1; m.at = 0 } const k = m.seq[m.at++]; if (k != null) b[k].click() } },
    'ramadan-2': (p: any, m: any) => { const h = all(p, '[data-i]').map(b => +b.dataset.i!), start = +(p.querySelector('.pick') as any).dataset.i, near = (a: number, b: number) => Math.abs(a % 4 - b % 4) + Math.abs(Math.floor(a / 4) - Math.floor(b / 4)) === 1; if (!m.way) { const go = (w: number[]): number[] | null => { if (w.length === h.length) return w; for (const n of h) if (!w.includes(n) && near(n, w[w.length - 1])) { const r = go([...w, n]); if (r) return r } return null }; m.way = go([start])!.slice(1) } const n = m.way.shift(); if (n != null) p.querySelector(i(n)).click() },
    'ramadan-3': (p: any) => all(p, '.szg-ki>div').forEach(d => { const w = parseFloat((d.querySelector('u') as any).style.width); if (w > 65 && w < 83) (d.querySelector('button:not(:disabled)') as any)?.click() }),
    'ramadan-4': (p: any) => p.querySelector('.dark')?.click(),
    'ramadan-5': (p: any) => { const t = msg(p); steer(p, /higher/.test(t) ? 0 : /lower/.test(t) ? 2 : /left/.test(t) ? 1 : 3) },
    'ramadan-6': (p: any) => { const need = +p.querySelector('.szg-ba b').textContent.match(/of (\d+)/)[1], b = all(p, '.szg-da button'), v = b.map(e => +e.textContent!); for (let k = 1; k < 64; k++) if (v.reduce((a, n, j) => a + (k >> j & 1 ? n : 0), 0) === need) { const e = b.find((e, j) => (e.getAttribute('aria-pressed') === 'true') !== !!(k >> j & 1)); return e?.click() } },
    'merdeka-2': (p: any, m: any) => { const a = +(p.querySelector('.szg-bi i').style.transform.match(/-?[\d.]+(e-?\d+)?/) || [0])[0], t = performance.now(), v = m.t ? (a - m.a) / (t - m.t) * 1000 : 0; m.a = a; m.t = t; const f = a + v * .45; if (!m.on || Math.abs(f) > 7) { m.on = 1; p.querySelector(`.szg-row [data-i="${f > 0 ? -1 : 1}"]`).click(); m.t = 0 } },
    'merdeka-3': (p: any, m: any) => { const b = p.querySelector('.up'), g = parseFloat(p.querySelector('u').style.width); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return b.click(); const ev = (n: string, t: EventTarget) => t.dispatchEvent(new PointerEvent(n, { bubbles: true, button: 0 })); if (!m.h && g > 90) { m.h = 1; ev('pointerdown', b) } else if (m.h && g < 45) { m.h = 0; ev('pointerup', window) } },
    'merdeka-4': lane,
    'merdeka-5': (p: any, m: any) => { const o = ['at the bottom', 'just off the ground', 'below the middle', 'above the middle', 'nearly at the top', 'at the top'], b = all(p, '.szg-fi button'), at = b.map(e => o.indexOf(label(e).split('the flag is ')[1])); if (m.to != null) { b[m.to].click(); m.to = null; return } const k = at.findIndex((v, j) => v !== j); if (k < 0) return; b[k].click(); m.to = at.indexOf(k) },
    'merdeka-6': (p: any) => { const l = all(p, '.szg-ga i:not(.mv)'), mv = p.querySelector('.mv'); if (mv && Math.abs(parseFloat(mv.style.left) - parseFloat(l[l.length - 1].style.left)) < 2.4) p.querySelector('.dr').click() },
  } as Record<string, (p: any, m: any) => void>;
};
const play = (page: Page, key: string) => page.evaluate(({ src, key }) => new Promise<string>((ok, no) => {
  const step = (0, eval)(`(${src})()`)[key], p = document.querySelector('.szg')!, m = {}, t0 = performance.now(); let busy = 0;
  // every frame where something moves, and slower for the games that only listen
  const every = /natal-5|merdeka-[46]|ramadan-3|imlek-6/.test(key) ? 16 : 70, iv = setInterval(() => {
    if (p.classList.contains('won')) { clearInterval(iv); return ok(p.querySelector('p')!.textContent || '') }
    if (performance.now() - t0 > 100_000) { clearInterval(iv); return no(new Error(`${key} is not won: ${p.querySelector('p')!.textContent}`)) }
    if (busy) return; busy = 1; try { step(p, m) } catch (e) { clearInterval(iv); no(e) } busy = 0;
  }, every);
}), { src: PLAYERS.toString(), key });

const open = async (page: Page, id: string, n: number) => {
  await page.evaluate(h => { location.hash = h }, `#season-${id}-${n}`); await page.evaluate(() => document.querySelector('#stats .term')!.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior }));
  await expect(page.locator('#szM .szm-n span')).toContainText(`look ${n} of`, { timeout: 30_000 }); await expect(page.locator('.szg')).toHaveCount(1, { timeout: 30_000 }); await page.evaluate(() => document.querySelector('.szg')!.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior })); await page.waitForTimeout(300);
};
const END: Record<string, RegExp[]> = {
  natal: [/like the recipe/, /right sack/, /goes round the tree/, /dry enough/, /All six are lit/], imlek: [/as long as the street/, /market is bright/, /All twelve are across/, /garden is in bloom/, /general bows twice/],
  ramadan: [/whole village is lit/, /all in time/, /nobody missed sahur/, /one clear night/, /last date/], merdeka: [/every flag still on/, /At the top/, /flag is still dry/, /whole field stands/, /The gate stands/],
};
for (const reduce of [false, true]) for (const id of Object.keys(END)) test(`${id}${reduce ? ', without motion' : ''}: the game of every look can be won`, async ({ page }, info) => {
  await strong(page); const errors = errorsOf(page); if (reduce) await page.emulateMedia({ reducedMotion: 'reduce' }); await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort());
  await page.goto(`${URL}#season-${id}-2`, { waitUntil: 'load' }); await page.waitForFunction(() => (window as any).__ready || matchMedia('(prefers-reduced-motion:reduce)').matches, null, { timeout: 90_000 }); await page.evaluate(() => document.getElementById('m3i')?.remove());
  for (let n = 2; n <= 6; n++) await test.step(`${id} ${n}`, async () => {
    await open(page, id, n); if (!reduce) await info.attach(`${id}-${n}-game-${info.project.name}`, { body: await page.locator('.szg').screenshot(), contentType: 'image/png' });
    // big enough to press (as laid out: the section itself shrinks a little while it scrolls away), and nothing sticks out
    expect(await page.evaluate(() => Math.min(...[...document.querySelectorAll('.szg button:not([hidden])')].map(b => Math.min((b as HTMLElement).offsetWidth, (b as HTMLElement).offsetHeight))))).toBeGreaterThanOrEqual(44); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(await play(page, `${id}-${n}`)).toMatch(END[id][n - 2]); const again = page.locator('.szg-a'); await expect(again).toBeVisible(); if (n === 2) { await again.click(); await expect(again).toBeHidden(); await expect(page.locator('.szg.won')).toHaveCount(0) }
  });
  expect(errors, errors.join('\n')).toEqual([]);
});

test('a look’s game gives its stamp, its place in the album and coins once a year; a shared day keeps the first game too', async ({ page }) => {
  await strong(page); await onDay(page, '2027-12-24T10:00:00+07:00'); await page.addInitScript(() => localStorage.setItem('sv-ed', JSON.stringify({ n: 0, pick: { natal: [0, 3], newyear: [0, 1] } })));
  const go = async (q = '') => { await page.goto(URL + q, { waitUntil: 'load' }); await page.evaluate(() => document.getElementById('m3i')?.remove()); await page.evaluate(() => document.querySelector('#stats .term')!.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior })); await expect(page.locator('.szg')).toHaveCount(1, { timeout: 60_000 }) };
  await go(); await expect(page.locator('.sx-o')).toHaveCount(0); expect(await play(page, 'natal-3')).toContain('10 coins for the city. Stamp: christmas 2027.');
  const kept = () => page.evaluate(() => [JSON.parse(localStorage.getItem('sv-stamps')!).alb, JSON.parse(localStorage.getItem('city-save') || '{}').coins]); expect(await kept()).toEqual([{ natal: [3] }, 10]);
  await page.locator('.szg-a').click(); expect(await play(page, 'natal-3')).not.toContain('coins'); expect(await kept()).toEqual([{ natal: [3] }, 10]);
  await onDay(page, '2027-12-29T10:00:00+07:00'); await go('?later'); await expect(page.locator('.sx-o')).toHaveCount(7); // the pair's fireworks need the ornaments
});

test('the city: every look sends its own parade down the street', async ({ page }, info) => {
  await strong(page); const errors = errorsOf(page); await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort()); await page.goto(URL + '#season-natal-2', { waitUntil: 'load' }); await page.evaluate(() => { document.getElementById('m3i')?.remove(); scrollTo({ top: 1e6, behavior: 'instant' as ScrollBehavior }) });
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 }); await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(4)); const seen = new Set<string>();
  for (const id of ['natal', 'imlek', 'ramadan', 'merdeka']) for (let n = 2; n <= 6; n++) {
    await page.evaluate(h => { location.hash = h }, `#season-${id}-${n}`); await expect(page.locator('#szM .szm-n span')).toContainText(`look ${n} of`, { timeout: 30_000 }); const t = page.locator('.szc-st.szc-t'); await expect(t).toHaveCount(1, { timeout: 20_000 });
    await t.dispatchEvent('click'); await expect(page.locator('.szc-rd')).toHaveCount(1, { timeout: 10_000 }); seen.add(await page.locator('.szc-rd').innerHTML());
  }
  expect(seen.size).toBe(20); await info.attach(`parade-${info.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
  await page.evaluate(() => { location.hash = '#season-2027-06-15' }); await expect(page.locator('.szc-rd, .szc-st.szc-t')).toHaveCount(0, { timeout: 15_000 }); expect(errors, errors.join('\n')).toEqual([]);
});
