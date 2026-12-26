// The yearly themes in the 3D room, on the Moon and on Mars: every theme dresses the place, its toy can be played to the end,
// and the place is as it was once the theme is gone.
import { test, expect, type Page } from './base';

const URL = 'http://localhost:4321/';
test.describe.configure({ mode: 'parallel', timeout: 180_000 });
const errorsOf = (page: Page) => { const l: string[] = []; page.on('pageerror', e => l.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::|stats\.php|ERR_/.test(m.text())) l.push(m.text()) }); return l };
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const quiet = (page: Page) => page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort());

// ---------- the room
const room = async (page: Page, hash: string) => {
  await quiet(page); await page.addInitScript(() => { localStorage.setItem('pg-help', '1'); localStorage.setItem('pg-joy', '1'); localStorage.setItem('pg-mood', 'light') });
  await page.goto(URL + 'playground.html' + hash, { waitUntil: 'load' });
};
const toy = (page: Page) => page.locator('#dock .szn');
const press = (page: Page) => toy(page).evaluate((b: HTMLElement) => b.click()); // Adam walks there first, then every press uses it
// keeps pressing until the toy says its last line, then presses once more: the line has to stay. It runs inside the page,
// because a slow CI machine draws so few frames that a line can come and go between two looks from outside
const play = (page: Page, end: string, wait: boolean) => page.evaluate(({ end, wait }) => new Promise<string>((ok, no) => {
  const say = document.querySelector('.pg-say')!, btn = () => document.querySelector<HTMLElement>('#dock .szn'), re = new RegExp(end), heard: string[] = [];
  const stop = () => { clearInterval(iv); clearTimeout(to); mo.disconnect() };
  const mo = new MutationObserver(() => { const t = say.textContent || ''; if (heard[heard.length - 1] !== t) heard.push(t); if (re.test(t)) { stop(); btn()?.click(); setTimeout(() => ok(say.textContent || ''), 50) } });
  const iv = setInterval(() => { if (!wait || !say.classList.contains('on')) btn()?.click() }, 300), to = setTimeout(() => { stop(); no(new Error('it only said: ' + heard.join(' | '))) }, 110_000);
  mo.observe(say, { childList: true, characterData: true, subtree: true });
}), { end, wait });
// the toys that only need pressing: [theme, what it says at the end]
const ROOM = { natal: 'The tree is ready', imlek: 'Gong xi fa cai', ramadan: 'time to break the fast', adha: 'Six boxes by the door', merdeka: 'You finished first|The robot ate it first', newyear: 'Happy 20' };
for (const [id, end] of Object.entries(ROOM)) test(`the room, ${id}: the toy plays to its end`, async ({ page }, info) => {
  const errors = errorsOf(page); await page.emulateMedia({ reducedMotion: 'reduce' }); await room(page, '#season-' + id); // reduced motion only makes the waits short
  await expect(toy(page)).toBeVisible({ timeout: 60_000 }); await info.attach(`${id}-${info.project.name}`, { body: await page.screenshot(), contentType: 'image/png' });
  expect(await play(page, end, id === 'newyear')).toMatch(new RegExp(end)); // the countdown runs by itself
  expect(await wide(page)).toBeLessThanOrEqual(0); expect(errors, errors.join('\n')).toEqual([]);
});
test('the room, lebaran: a guest empties a jar, and it can be filled again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await room(page, '#season-lebaran'); await expect(toy(page)).toBeVisible({ timeout: 60_000 }); await press(page);
  await expect(toy(page)).toHaveText('Fill the empty jar', { timeout: 60_000 }); await press(page); await expect(toy(page)).toHaveText('Open the door for a guest', { timeout: 30_000 }); await expect(page.locator('.pg-say')).toContainText('jar 1 of 3');
});
test('the room: a theme that ends takes its toy along, and a special day puts its object on a stand', async ({ page }) => {
  const errors = errorsOf(page); await room(page, '#season-hantu'); await expect(toy(page)).toHaveText('Take the torch', { timeout: 60_000 });
  const kids = () => page.evaluate(() => (document.getElementById('c') as any)._room.count());
  const dressed = await kids(); await page.evaluate(() => { location.hash = '#season-2027-06-15' }); // a day without anything
  await expect(toy(page)).toHaveCount(0, { timeout: 30_000 }); await expect(page.locator('#dock button')).toHaveCount(7); const bare = await kids(); expect(bare).toBeLessThan(dressed);
  await page.evaluate(() => { location.hash = '#season-cat' }); await expect.poll(kids, { timeout: 30_000 }).toBeGreaterThan(bare); await expect(toy(page)).toHaveCount(0);
  await page.evaluate(() => { location.hash = '#season-2027-06-15' }); await expect.poll(kids, { timeout: 30_000 }).toBe(bare); expect(errors, errors.join('\n')).toEqual([]);
});

// ---------- the Moon and Mars
const world = async (page: Page, w: 'moon' | 'mars', hash: string, dressed = true) => {
  await quiet(page); await page.addInitScript(() => { localStorage.setItem('city-worlds', JSON.stringify({ moon: 1, mars: 1 })); localStorage.setItem('city-ride', JSON.stringify({ seen: { moon: 1, mars: 1 }, mode: 'skip' })) });
  await page.goto(URL + hash, { waitUntil: 'load' }); await page.evaluate(() => { document.getElementById('m3i')?.remove(); scrollTo({ top: 1e6, behavior: 'instant' as ScrollBehavior }) });
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(3)); await page.waitForTimeout(1000);
  await page.locator('[data-a=wld]').click(); await page.locator(`[data-w=${w}]`).first().click(); await expect(page.locator(dressed ? `.wl-scn[data-w=${w}] .szw-gl` : `.wl-scn[data-w=${w}]`)).toHaveCount(1, { timeout: 60_000 });
};
// walks until the thing is in reach. On a slow machine the astronaut can pass it before the key is up, and then turns back
const reach = async (page: Page, key: 'a' | 'd', text: string) => {
  const tip = page.locator('.wl-tip').filter({ hasText: text }); let k: string = key;
  await expect(async () => {
    if (!await tip.isVisible()) { await page.keyboard.down(k); await tip.waitFor({ timeout: 60_000 }).finally(() => page.keyboard.up(k)); k = k === 'a' ? 'd' : 'a' }
    await page.waitForTimeout(300); expect(await tip.isVisible()).toBe(true);
  }).toPass({ timeout: 100_000, intervals: [50] });
};
const THINGS = ['newyear', 'natal', 'imlek', 'ramadan', 'lebaran', 'adha', 'liburan', 'merdeka', 'hantu'];
// the crew that stands at the base, not somebody walking by in a story (.wl-np)
for (const w of ['moon', 'mars'] as const) test(`${w}: every theme has lamps, hats and something to use, clear of the base and the crew`, async ({ page }, info) => {
  const errors = errorsOf(page); await world(page, w, '#season-' + THINGS[0]);
  // on a phone the radio never lies over the open mission board
  await expect(page.locator('.wl-brd')).toBeVisible(); expect(await page.locator('.wl-rlog').evaluate(e => getComputedStyle(e).display)).toBe(info.project.name === 'mobile' ? 'none' : 'flex'); await page.locator('[data-b=free]').click();
  if (info.project.name === 'mobile') expect(await page.evaluate(() => document.querySelector('.wl-rlog')!.getBoundingClientRect().top - document.querySelector('.wl-tag')!.getBoundingClientRect().bottom)).toBeGreaterThanOrEqual(0);
  for (const id of THINGS) {
    await page.evaluate(id => { location.hash = '#season-' + id }, id); await expect(page.locator('.szw-gl')).toHaveCount(1); await page.waitForTimeout(400);
    expect(await page.locator('.szw-hat').count(), id).toBeGreaterThanOrEqual(3);
    if (!(w === 'moon' && id === 'hantu')) expect(await page.locator('.szw-th').count(), id).toBeGreaterThan(0); // that one is a trail to follow
    const hit = await page.evaluate(() => { const at = (e: Element) => e.getBoundingClientRect(), base = [...document.querySelectorAll('.wl-ldr, .wl-dome, .wl-hab, .wl-mate:not(.wl-np)')].map(at); return [...document.querySelectorAll('.szw-th > svg, .sm-wf')].filter(e => { const r = at(e); return base.some(b => r.left < b.right && r.right > b.left) }).length });
    expect(hit, `${id} on ${w} stands over the base`).toBe(0); await info.attach(`${w}-${id}-${info.project.name}`, { body: await page.locator('.ft .site').first().screenshot(), contentType: 'image/png' });
  }
  await page.evaluate(() => { location.hash = '#season-2027-06-15' }); await expect(page.locator('[class*=szw-]')).toHaveCount(0, { timeout: 30_000 });
  expect(await wide(page)).toBeLessThanOrEqual(0); expect(errors, errors.join('\n')).toEqual([]);
});
test('mars, independence day: walk west and raise the flag', async ({ page }) => {
  await world(page, 'mars', '#season-merdeka'); await page.locator('[data-b=free]').click();
  await reach(page, 'a', 'raise the flag');
  await expect(async () => { await page.keyboard.down('e'); await page.waitForTimeout(1800); await page.keyboard.up('e'); await expect(page.locator('.wl-say')).toContainText('Dirgahayu Indonesia', { timeout: 300 }) }).toPass({ timeout: 90_000, intervals: [50] });
});
test('mars, lebaran: the call from home gets an answer', async ({ page }) => {
  await world(page, 'mars', '#season-lebaran'); await page.locator('[data-b=free]').click();
  await reach(page, 'a', 'answer the call'); await page.keyboard.press('e');
  await page.locator('.szw-call button').nth(1).click(); await expect(page.locator('.szw-call')).toHaveCount(0); await expect(page.locator('.wl-say')).toContainText('a whole pot', { timeout: 30_000 });
});
test('mars: what E does is only shown while the thing is in reach', async ({ page }) => {
  await world(page, 'mars', '#season-2027-06-15', false); await page.locator('[data-b=free]').click(); await reach(page, 'd', 'drive the rover');
  await page.keyboard.down('d'); await expect(page.locator('.wl-tip').filter({ hasText: 'drive the rover' })).toBeHidden({ timeout: 30_000 }); await page.keyboard.up('d');
});
test('mars, iduladha: the rover picks the crates up and brings them to the greenhouse', async ({ page }) => {
  await world(page, 'mars', '#season-adha'); await page.locator('[data-b=free]').click();
  await reach(page, 'd', 'drive the rover'); await page.keyboard.press('e'); await expect(page.locator('.wl-rov')).toHaveClass(/wl-in/);
  await page.keyboard.down('a'); await expect(page.locator('.szw-cargo svg')).toBeVisible({ timeout: 60_000 }); await page.keyboard.up('a');
  await page.keyboard.down('d'); await expect(page.locator('.wl-say')).toContainText('Eid mubarak', { timeout: 60_000 }); await page.keyboard.up('d'); await expect(page.locator('.szw-cargo')).toBeHidden();
});
