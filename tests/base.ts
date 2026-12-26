// The site changes with the calendar, so every test runs on an ordinary day: 15 June 2027, no theme, no special day.
// Import test and expect from here. A test about another day calls onDay(page, '2027-12-28T10:00:00+07:00') before goto,
// and a context made by hand (browser.newContext) needs onDay(context) too. Only the date moves; time runs on as usual.
import { test as base, expect, type Page, type BrowserContext } from '@playwright/test';

export const ORDINARY = '2027-06-15T10:00:00Z';
export const onDay = (target: Page | BrowserContext, when = ORDINARY) => target.addInitScript(t => {
  const Real = Date, off = t - Real.now();
  (window as any).Date = class extends Real {
    constructor(...a: any[]) { if (a.length) super(...(a as [any])); else super(Real.now() + off) }
    static now() { return Real.now() + off }
  };
}, Date.parse(when));
export const SPECIALS = ['nyepi', 'valentine', 'leap', 'easter', 'aprilfools', 'songkran', 'earthday', 'waisak', 'muharram', 'musicday', 'games', 'moonlanding', 'sysadmin', 'cat', 'programmer', 'moonfest', 'batik', 'diwali', 'sale11', 'sale12', 'isra', 'maulid', 'goodfriday', 'labour', 'ascension', 'pancasila'];
// a device picks one of a theme's editions by chance (season.js); the tests look at the first one unless they ask for another
export const firstLook = (target: Page | BrowserContext) => target.addInitScript(special => { try { if (!localStorage.getItem('sv-ed')) localStorage.setItem('sv-ed', JSON.stringify({ n: 0, pick: Object.fromEntries(['lebaran', 'natal', 'newyear', 'imlek', 'ramadan', 'adha', 'merdeka', 'liburan', 'hantu', ...special].map(k => [k, [0, 1]])) })) } catch {} }, SPECIALS);

export const test = base.extend({ page: async ({ page }, use) => { await onDay(page); await firstLook(page); await use(page) } });
export { expect };
export type { Page };
