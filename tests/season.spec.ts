// The yearly themes: which one is on, how two share a day, and what the page does with it. See docs/seasons.md.
import { test, expect, onDay, type Page } from './base';
// @ts-ignore plain JS modules
import * as S from '../src/scripts/season.js';
// @ts-ignore
import * as L from '../src/scripts/season-looks.js';
// @ts-ignore
import { calDay, dayNo, iso, easter, hijri, cal } from '../src/scripts/events/calendar.js';

const URL = 'http://localhost:4321/';
const flag = (d: string) => calDay(dayNo(d));

test.describe('the numbers', () => {
  test.beforeEach(({}, info) => { test.skip(info.project.name !== 'desktop', 'no browser involved, once is enough') });

  // [day, main, its percent, second, its percent, guests]
  const DAYS: [string, string, number, string | null, number, string[]?][] = [
    ['2027-02-08', 'ramadan', 53, 'imlek', 47], ['2027-02-20', 'ramadan', 83, 'imlek', 17],
    ['2027-12-18', 'natal', 100, null, 0], ['2027-12-25', 'natal', 100, null, 0],
    ['2027-12-28', 'natal', 75, 'newyear', 25], ['2027-12-29', 'natal', 50, 'newyear', 50],
    ['2027-12-30', 'newyear', 69, 'natal', 31], ['2027-12-31', 'newyear', 83, 'natal', 17], ['2028-01-03', 'newyear', 100, null, 0],
    ['2029-02-13', 'lebaran', 50, 'imlek', 50], ['2029-02-20', 'imlek', 75, 'lebaran', 25],
    ['2030-12-28', 'ramadan', 63, 'natal', 37, ['newyear']], ['2031-12-25', 'natal', 50, 'ramadan', 50],
  ];
  for (const [d, main, a, second, b, guests = []] of DAYS) test(`${d}: ${main} ${a}%${second ? ` + ${second} ${b}%` : ''}`, () => {
    const s = S.seasonOf(d);
    expect([s.main, s.second, S.percent(s), s.guests]).toEqual([main, second, [a, b], guests]);
  });

  test('strength runs from 0.2 to 1 and back', () => {
    const k = (d: string) => S.seasonOf(d).strength;
    expect([k('2027-12-18'), k('2027-12-24'), k('2027-12-25'), k('2028-01-03')]).toEqual([.2, 1, 1, .2]);
    expect(k('2027-03-09')).toBe(1); // Lebaran starts at its peak, the night of takbiran
    expect([k('2027-06-20'), k('2027-07-14')]).toEqual([1, 1]);
    expect([S.seasonOf('2027-12-17').main, S.seasonOf('2028-01-04').main, S.seasonOf('2027-07-15').main]).toEqual([null, null, null]);
  });

  test('the first and last day of every theme in 2027', () => {
    const run = (id: string) => { const l: string[] = []; for (let n = dayNo('2027-01-01'); n <= dayNo('2028-01-10'); n++) { const s = S.seasonOf(n); if ([s.main, s.second, ...s.guests].includes(id)) l.push(iso(n)) } return l };
    const ends = (id: string, from = '2027-01-10') => { const l = run(id).filter(d => d > from); return [l[0], l[l.length - 1]] };
    expect(ends('imlek')).toEqual(['2027-02-01', '2027-02-20']);
    expect(run('ramadan').filter(d => d < '2027-12')).toHaveLength(29); // 8 Feb to 8 Mar, two days before Lebaran
    expect(ends('lebaran')).toEqual(['2027-03-09', '2027-03-16']);
    expect(ends('adha')).toEqual(['2027-05-16', '2027-05-20']);
    expect(ends('liburan')).toEqual(['2027-06-20', '2027-07-14']);
    expect(ends('merdeka')).toEqual(['2027-08-10', '2027-08-20']);
    expect(ends('hantu')).toEqual(['2027-10-25', '2027-10-31']);
    expect(ends('natal')).toEqual(['2027-12-18', '2027-12-31']);
    expect(ends('newyear')).toEqual(['2027-12-28', '2028-01-03']);
  });

  test('the calendar: official dates, calculated years, and Ramadan twice in 2030', () => {
    expect(['2027-05-16', '2027-05-17', '2027-05-20', '2027-05-21'].map(d => flag(d).adha)).toEqual([false, true, true, false]);
    expect(['2030-01-06', '2030-02-04', '2030-02-05', '2030-12-25', '2030-12-26', '2030-12-31', '2031-01-01', '2031-01-23', '2031-01-24'].map(d => flag(d).ramadan)).toEqual([true, true, false, false, true, true, true, true, false]);
    expect(flag('2031-01-24').lebaran).toBe(true);
    for (let h = 1447; h < 1475; h++) { // the tables stop at 1451; every later year still has its days, in order
      const [r, l, a] = ['ramadan', 'lebaran', 'adha'].map(k => hijri(k, h));
      expect([29, 30], `Ramadan ${h}`).toContain(l - r); expect(a - l, `Iduladha ${h}`).toBeGreaterThan(66);
    }
    expect([2027, 2028, 2029].map(y => iso(easter(y)))).toEqual(['2027-03-28', '2028-04-16', '2029-04-01']);
    expect([flag('2027-03-26').goodfriday, flag('2027-05-06').ascension]).toEqual([true, true]);
    expect(['2031-01-23', '2036-01-28', '2040-02-12'].map(d => flag(d).imlek)).toEqual([true, true, true]);
    expect(cal(Date.UTC(2027, 1, 7, 17)).ramadan).toBe(true); // midnight in Jakarta is 17:00 UTC the day before
    expect(cal(Date.UTC(2027, 1, 7, 16, 59)).ramadan).toBe(false);
  });

  test('special, mini, quiet and personal days', () => {
    const sp = (d: string) => S.seasonOf(d).special;
    expect(sp('2028-02-29')).toEqual(['leap']); expect(S.seasonOf('2027-03-01').special).toEqual([]);
    expect([sp('2027-09-13'), sp('2028-09-12'), sp('2028-09-13')]).toEqual([['programmer'], ['programmer'], []]);
    expect([sp('2027-07-30'), sp('2027-07-23')]).toEqual([['sysadmin'], []]);
    expect([sp('2027-09-15'), sp('2028-07-14'), sp('2028-07-31'), sp('2027-06-06'), sp('2027-05-20')]).toEqual([['moonfest'], ['games'], [], ['muharram'], ['waisak']]);
    expect([S.seasonOf('2027-03-08').quiet, S.seasonOf('2027-03-26').quiet, S.seasonOf('2027-10-01').quiet, S.seasonOf('2027-11-10').quiet, S.seasonOf('2027-11-09').quiet]).toEqual(['full', 'calm', 'calm', 'calm', null]);
    expect([sp('2027-12-26'), sp('2027-08-15'), sp('2027-03-26'), sp('2027-05-01'), sp('2027-05-06'), sp('2027-06-01')]).toEqual([['isra'], ['maulid'], ['goodfriday'], ['labour'], ['ascension'], ['pancasila']]);
    expect([S.plan(S.seasonOf('2027-03-26')).toyPage, S.plan(S.seasonOf('2027-03-26')).toyCity, S.plan(S.seasonOf('2027-05-01')).toyPage]).toEqual([[], [], ['labour']]); // Good Friday has nothing to play with
    expect([S.MINIS.length, S.SPECIALS.length, S.ORDER.length]).toEqual([66, 26, 9]);
    const seen = new Set<string>(); for (let n = dayNo('2028-01-01'); n < dayNo('2029-01-01'); n++) { const s = S.seasonOf(n); [...s.mini, ...s.special].forEach((k: string) => seen.add(k)) }
    expect([...S.MINIS, ...S.SPECIALS].filter((k: string) => !seen.has(k))).toEqual(['kasada', 'earthhour']); // every special and mini day comes by in 2028, but these two are announced a year at a time
    const only = (k: string) => { const l: string[] = []; for (let n = dayNo('2027-01-01'); n < dayNo('2032-01-01'); n++) if (S.seasonOf(n).special.includes(k)) l.push(iso(n)); return l };
    expect(only('nyepi')).toEqual(['2027-03-08', '2028-03-26', '2029-03-15', '2030-03-05']); // 2028 to 2030 are forecasts, and a year without a date shows nothing
    expect(only('waisak')).toEqual(['2027-05-20', '2028-05-09', '2029-05-28', '2030-05-17']);
    expect([S.seasonOf('2028-03-26').quiet, S.seasonOf('2029-03-15').quiet, S.seasonOf('2030-03-05').quiet]).toEqual(['full', 'full', 'full']);
    expect(S.plan(S.seasonOf('2027-10-01')).lines).toEqual(['today: pancasila sanctity day, coffee day']);
    expect([S.seasonOf('2027-05-06').mini, S.seasonOf('2027-10-12').mini]).toEqual([['passday'], ['ada']]);
    expect(S.seasonOf('2027-12-26').personal).toEqual([]);
  });

  test('the days with a table or a rule of their own', () => {
    const days: [string, any][] = []; for (let n = dayNo('2027-01-01'); n < dayNo('2031-01-01'); n++) days.push([iso(n), calDay(n)]); const on = (k: string) => days.filter(([, c]) => c[k]).map(([d]) => d);
    expect(on('galungan')).toEqual(['2027-01-13', '2027-08-11', '2028-03-08', '2028-10-04', '2029-05-02', '2029-11-28', '2030-06-26']); expect(on('kuningan').slice(0, 4)).toEqual(['2027-01-23', '2027-08-21', '2028-03-18', '2028-10-14']);
    expect([on('kasada'), on('earthhour'), on('holi')]).toEqual([['2027-05-21'], ['2027-03-20'], ['2028-03-11']]); expect(on('nowruz')).toEqual(['2027-03-21', '2028-03-20', '2029-03-20', '2030-03-21']);
    expect(on('thanksgiving')).toEqual(['2027-11-25', '2028-11-23', '2029-11-22', '2030-11-28']); expect([on('hanukkah').length, on('hanukkah')[0], on('hanukkah')[7], on('muertos').length]).toEqual([32, '2027-12-24', '2027-12-31', 8]);
    expect([on('sunclipse'), on('moonclipse')]).toEqual([['2028-07-22'], ['2028-07-07', '2028-12-31', '2029-12-21', '2030-06-16']]);
    // Nowruz again from the browser's own Persian calendar
    const persian = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { timeZone: 'UTC', month: 'numeric', day: 'numeric' }); for (const d of on('nowruz')) expect(persian.format(dayNo(d) * 864e5), d).toMatch(/^1\/1( AP)?$/);
  });

  test('pairs with their own game', () => {
    const c = (d: string) => S.seasonOf(d).combos;
    expect([c('2027-12-28'), c('2027-02-10'), c('2029-02-14'), c('2031-12-25'), c('2030-12-31')]).toEqual([['natal+newyear'], ['imlek+ramadan'], ['lebaran+imlek'], ['ramadan+natal'], ['ramadan+newyear']]);
    expect([c('2027-10-29'), c('2030-10-26'), c('2027-08-12'), c('2029-04-01'), c('2027-08-14')]).toEqual([['hantu+diwali'], ['hantu+diwali'], ['merdeka+perseid'], ['easter+aprilfools'], []]);
  });

  test('places are shared by percent, spread out, and the same on every reload', () => {
    const p = S.plan(S.seasonOf('2027-12-28')), n = (l: string[], id: string) => l.filter(x => x === id).length;
    expect([n(p.cable, 'natal'), n(p.cable, 'newyear')]).toEqual([12, 4]);
    expect(Math.max(...p.cable.join(' ').split('newyear').map((t: string) => t.trim().split(' ').filter(Boolean).length))).toBeLessThanOrEqual(3);
    expect(p.lines).toEqual(['season: christmas 75% + new year 25%', 'today: hanukkah']);
    expect([p.desk, p.monitor, p.sky]).toEqual([['natal', 'newyear'], ['newyear'], ['natal']]);
    expect(p.toyPage).toEqual(['natal', 'newyear', 'natal+newyear']);
    for (let d = dayNo('2027-01-01'); d < dayNo('2032-01-01'); d++) { const s = S.seasonOf(d); expect(S.plan(s)).toEqual(S.plan(S.seasonOf(d))); if (s.second) for (const [k, c] of Object.entries(S.COUNT)) if (k === 'cable' || k === 'street') expect(n(S.plan(s)[k], s.second), `${iso(d)} ${k}`).toBe(Math.round((c as number) * (1 - s.share))) }
  });

  test('a theme that is alone shows more as it gets stronger, and its games are always there', () => {
    const at = (d: string) => S.plan(S.seasonOf(d)), on = (p: any) => ['desk', 'timeline', 'people', 'monitor', 'contact'].filter(k => p[k].length);
    expect([at('2027-12-18'), at('2027-12-21'), at('2027-12-25')].map(on)).toEqual([[], ['desk', 'timeline', 'people'], ['desk', 'timeline', 'people', 'monitor', 'contact']]);
    expect([at('2027-12-18'), at('2027-12-21'), at('2027-12-25')].map(p => [p.stickers.filter(Boolean).length, p.toyPage.length, p.peak])).toEqual([[2, 1, false], [2, 1, false], [6, 1, true]]);
  });

  test('a small day inside a theme takes one sticker and a fifth of the people; Nyepi switches everything off', () => {
    const p = S.plan(S.seasonOf('2027-02-14'));
    expect([p.stickers.filter((x: string) => x === 'valentine').length, p.people.filter((x: string) => x === 'valentine').length / p.people.length]).toEqual([1, .2]);
    expect(p.lines).toEqual(['season: ramadan 65% + lunar new year 35%', 'today: valentine’s day']);
    const q = S.plan(S.seasonOf('2027-03-08'));
    expect([q.cable, q.stickers, q.desk, q.people, q.toyPage, q.toyCity]).toEqual([[], [], [], [], ['nyepi'], ['nyepi']]);
    const m = S.plan(S.seasonOf('2027-06-06')); expect([m.cable.filter((x: string) => x === 'muharram').length, m.desk]).toEqual([16, ['muharram']]); // its torches hang on the cable
    const r = S.plan(S.seasonOf('2027-09-15')), h = S.plan(S.seasonOf('2027-10-29')), a = S.plan(S.seasonOf('2027-08-12')); expect(r.cable.every((x: string) => x === 'moonfest')).toBe(true); // and the rabbits
    expect([h.toyPage, a.toyPage]).toEqual([['hantu', 'diwali', 'hantu+diwali'], ['merdeka', 'merdeka+perseid']]);
    const g = S.plan(S.seasonOf('2030-12-28')); expect(g.stickers.filter((x: string) => x === 'newyear')).toHaveLength(1); expect(g.toyPage).toContain('newyear');
  });

  test('stamps carry the theme and its year, also over New Year', () => {
    const f = (id: string, d: string) => S.stampsFor(id, S.seasonOf(d));
    expect(f('natal', '2027-12-25')).toEqual({ own: 'natal-2027', pair: null });
    expect([f('newyear', '2027-12-28'), f('newyear', '2028-01-02')]).toEqual([{ own: 'newyear-2028', pair: 'natal+newyear-2027' }, { own: 'newyear-2028', pair: null }]);
    expect([f('ramadan', '2030-12-27')!.own, f('ramadan', '2031-01-10')!.own]).toEqual(['ramadan-2030', 'ramadan-2030']);
    expect(f('imlek', '2027-12-25')).toBe(null);
  });

  test('2027 to 2040: every theme comes every year, two at most, always 100%', () => {
    for (let y = 2027; y <= 2040; y++) {
      const got = new Set<string>();
      for (let n = dayNo(`${y}-01-01`); n <= dayNo(`${y}-12-31`); n++) {
        const s = S.seasonOf(n), [a, b] = S.percent(s), full = [s.main, s.second].filter(Boolean);
        [...full, ...s.guests].forEach((k: string) => got.add(k));
        if (s.main) { expect(a + b, s.date).toBe(100); expect(a, s.date).toBeGreaterThanOrEqual(b); expect(s.strength).toBeGreaterThanOrEqual(.2) }
        expect(new Set([...full, ...s.guests]).size).toBe(full.length + s.guests.length);
      }
      expect([...got].sort(), String(y)).toEqual([...S.ORDER].sort());
    }
    const starts = []; for (let n = dayNo('2030-01-01'); n <= dayNo('2030-12-31'); n++) if (calDay(n).ramadan && !calDay(n - 1).ramadan) starts.push(iso(n));
    expect(starts).toEqual(['2030-01-06', '2030-12-26']);
  });

  test('preview addresses', () => {
    expect(['#season-natal', '#season-2027-12-28', '#season-2027-02-30', '#season-nothing', '#p/soko', ''].map(S.previewOf)).toEqual(['natal', '2027-12-28', '', '', '', '']);
  });

  test('editions: another look every year, all of them before one comes back, and one look for the whole season', () => {
    for (const [id, all] of Object.entries(S.EDITIONS) as [string, number][]) for (const n of [0, 17, 59]) {
      const looks = Array.from({ length: all }, (_, i) => S.editionFor(id, `${2027 + i}-07-01`, n));
      expect(new Set(looks).size).toBe(all); expect(Math.min(...looks)).toBe(1); expect(Math.max(...looks)).toBe(all);
      expect(S.editionFor(id, '2027-07-01', n)).not.toBe(S.editionFor(id, '2027-07-01', n + 1)); // two devices
    }
    const week = ['2027-12-28', '2027-12-31', '2028-01-01', '2028-01-03'].map(d => S.editionFor('newyear', d, 4)); expect(new Set(week).size).toBe(1);
    expect(['#season-natal-3', '#season-natal-7', '#season-adha-5', '#season-adha-6', '#season-valentine-2', '#season-valentine-6', '#season-sale11', '#season-sale11-5', '#season-emoji-2'].map(S.previewOf)).toEqual(['natal-3', '', 'adha-5', '', 'valentine-2', '', 'sale11', 'sale11-5', '']);
  });
  test('editions: every one has a name, a picture, something on the cable and something in the air', () => {
    for (const [id, all] of Object.entries(S.EDITIONS).filter(([id]) => S.ORDER.includes(id)) as [string, number][]) {
      expect(L.NAMES[id]).toHaveLength(all); expect(L.AIR[id]).toHaveLength(all); expect(new Set(L.NAMES[id]).size).toBe(all);
      for (let n = 2; n <= all; n++) for (const y of [2027, 2030, 2041]) { const l = L.lookOf(id, n, y); expect(l.thing[0].length).toBeGreaterThan(7); for (let i = 0; i < 4; i++) expect(l.hang(i)).toContain('<path d="M') }
    }
    for (const id of S.SPECIALS) { // the special days: a name, a picture, something to say, and on two of them the cable
      expect(L.NAMES[id]).toHaveLength(5); expect(new Set(L.NAMES[id]).size).toBe(5); if (L.AIR[id]) expect([1, 5]).toContain(L.AIR[id].length); if (id === 'nyepi') continue;
      for (let n = 2; n <= 5; n++) { const l = L.lookOf(id, n, 2027), rows = l.thing[0], used = new Set(rows.join('').replace(/\./g, '')); expect(new Set(rows.map((r: string) => r.length)).size, `${id} ${n}`).toBe(1); for (const k of used) expect(l.thing[1][k as string], `${id} ${n} ${k}`).toMatch(/^#/); if (id !== 'goodfriday') { expect(l.talk).toHaveLength(3); expect(l.log.length).toBeGreaterThan(12); expect(l.tone).toHaveLength(3) } expect(!!l.hang).toBe(['muharram', 'moonfest'].includes(id)) }
    }
    for (const lists of Object.values(L.AIR) as any[]) for (const list of lists) for (const [art] of list) expect(L.ART[art], art).toBeTruthy();
    const mix = L.airOf(S.seasonOf('2027-12-28'), { natal: 1, newyear: 1 }), part = (id: string) => mix.filter((q: any) => q.id === id).reduce((a: number, q: any) => a + q.w, 0); expect(part('natal')).toBeCloseTo(.75, 1); expect(part('newyear')).toBeCloseTo(.25, 1);
    expect(L.airOf(S.seasonOf('2027-03-08'), {})).toEqual([]); // nyepi
  });
});

// ---------- on the page
const at = async (page: Page, when: string, hash = '') => { await onDay(page, when); await page.goto(URL + hash, { waitUntil: 'load' }) };
const html = (page: Page) => page.evaluate(() => { const d = document.documentElement; return [d.getAttribute('data-season'), d.getAttribute('data-season-2'), d.getAttribute('data-quiet')] });
const toStats = (page: Page) => page.evaluate(() => document.getElementById('stats')!.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior }));

test('outside a season the page is as it was, and no theme is downloaded', async ({ page }) => {
  const urls: string[] = []; page.on('request', r => urls.push(r.url()));
  await at(page, '2027-01-20T10:00:00+07:00');
  await expect.poll(() => page.locator('#sz-css').count(), { timeout: 20_000 }).toBe(1); // the intro keeps a slow machine busy first
  await toStats(page); await page.waitForTimeout(1500);
  expect(await html(page)).toEqual([null, null, null]);
  await expect(page.locator('.sz-l')).toHaveCount(0); await expect(page.locator('#szP')).toHaveCount(0);
  expect(urls.filter(u => /natal|newyear|imlek|ramadan|lebaran|adha|liburan|merdeka|hantu|special-q|pairs-/.test(u))).toEqual([]);
});

test('a day with two themes: marks, the terminal line, and it fits on a phone', async ({ page }) => {
  await at(page, '2027-12-28T10:00:00+07:00');
  await expect.poll(() => html(page), { timeout: 20_000 }).toEqual(['natal', 'newyear', null]);
  await toStats(page);
  await expect(page.locator('#stats .sz-l').first()).toHaveText('# season: christmas 75% + new year 25%');
  await expect(page.locator('#szP')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

test('midnight in Jakarta changes the day without a reload, and waits while the line is on screen', async ({ page }) => {
  await at(page, '2027-12-27T23:59:35+07:00');
  await expect.poll(() => html(page), { timeout: 20_000 }).toEqual(['natal', null, null]);
  await toStats(page); await expect(page.locator('.sz-l').first()).toHaveText('# season: christmas');
  await expect.poll(() => html(page), { timeout: 40_000 }).toEqual(['natal', 'newyear', null]);
  await expect(page.locator('.sz-l').first()).toHaveText('# season: christmas'); // still being read
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' as ScrollBehavior }));
  await expect(page.locator('.sz-l')).toHaveCount(0);
  await toStats(page);
  await expect(page.locator('.sz-l').first()).toHaveText('# season: christmas 75% + new year 25%');
});

test('preview: a date, a day on, one theme, and closing it', async ({ page }) => {
  await page.goto(URL + '#season-2027-12-28', { waitUntil: 'load' });
  await expect.poll(() => html(page)).toEqual(['natal', 'newyear', null]);
  const bar = page.locator('#szP'); await expect(bar).toContainText('28 Dec 2027 · christmas 75% + new year 25%');
  const box = (await bar.boundingBox())!, w = page.viewportSize()!.width; expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(w);
  await bar.getByLabel('one day on').click(); await expect(bar).toContainText('29 Dec 2027 · christmas 50% + new year 50%'); expect(page.url()).toContain('#season-2027-12-29');
  await page.evaluate(() => { location.hash = '#season-hantu' }); await expect.poll(() => html(page)).toEqual(['hantu', null, null]); await expect(bar.getByLabel('one day on')).toBeHidden();
  await bar.getByLabel('close the preview').click(); await expect(bar).toHaveCount(0); expect(page.url()).not.toContain('season');
});

test('a pack fills its places near the visitor, two share them, and it leaves nothing behind', async ({ page }) => {
  await page.goto(URL + '#season-2027-12-28', { waitUntil: 'load' });
  await page.waitForFunction(() => (window as any).__season);
  await page.evaluate(() => {
    const mk = (id: string) => (c: any) => { const i = document.createElement('i'); i.className = 'szt'; i.dataset.v = `${id}:${c.mine.length}`; c.el.append(i); return () => i.remove() };
    for (const id of ['natal', 'newyear']) (window as any).__season.add(id, { cable: mk(id), sky: mk(id), timeline: mk(id), monitor: mk(id) });
  });
  await expect.poll(() => page.locator('#top .szt').count()).toBe(1); // one place, one theme
  await expect(page.locator('#work .szt')).toHaveCount(0); // not near it yet
  await page.evaluate(() => document.getElementById('work')!.scrollIntoView({ behavior: 'instant' as ScrollBehavior }));
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#work .szt')].map(e => e.dataset.v).sort())).toEqual(['natal:12', 'newyear:4']);
  expect(await page.evaluate(() => [(window as any).__season.finish('natal'), localStorage.getItem('sv-stamps')])).toEqual([[], null]); // a preview gives no stamp
  await page.locator('#szP').getByLabel('close the preview').click();
  await expect(page.locator('.szt')).toHaveCount(0); // an ordinary day again
});

test('the city menu has the season choice and the stamps, and off switches the season off', async ({ page }) => {
  test.setTimeout(120_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, r => r.abort());
  await page.addInitScript(() => localStorage.setItem('sv-stamps', JSON.stringify({ got: { 'natal+newyear-2027': 1 } })));
  await page.goto(URL + '#evtest');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(6)); // the menu is only there in a big city
  await page.waitForTimeout(2000);
  await page.evaluate(() => document.querySelector('.ft')!.scrollIntoView({ block: 'end' }));
  await page.locator('[data-a=ach]').click(); await expect(page.locator('.szs li')).toHaveText(/christmas \+ new year 2027/);
  await page.locator('[data-a=gfx]').click(); await expect(page.locator('[data-sz]')).toHaveValue('auto');
  await page.locator('[data-sz]').selectOption('off');
  expect(await html(page)).toEqual([null, null, null]); expect(await page.evaluate(() => localStorage.getItem('sv-season'))).toBe('"off"');
  // the two religious evenings are on the street only in their season
  const evs = await page.evaluate(async () => { const C = (document.querySelector('.ft') as any)._city; await C.goTo(6); return C.all().map((e: string[]) => e[0]).filter((n: string) => /bazar Ramadan|malam takbiran/.test(n)) });
  expect(evs).toHaveLength(2); // still in the event book and the ⚙ menu
});
