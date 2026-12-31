// Phase 1 check: the Astro build must look and behave like the old single index.html.
// It loads both, takes screenshots of every section, and compares what the page scripts render.
import { test, expect, onDay, type Page } from './base';

const NEW = 'http://localhost:4321/';
const OLD = process.env.OLD_DIR ? 'http://localhost:8130/' : '';
const SECTIONS = ['top', 'skills', 'work', 'more', 'resume', 'contact', 'playground'];

// Things the scripts build after load. If a script broke in the move, its count drops to 0.
// MOVING counts only whether any are there: the skills carousel adds and drops logos as they scroll past,
// so its exact count depends on the moment it is read, on the old build as much as the new one.
const COUNTS: Record<string, string> = {
  skillFilters: '#skf > *',
  skillLogos: '#skb *',
  projectCards: '#grid > *',
  timeline: '#tl .ti',
  heroSteps: '#steps > *',
  playlist: '#mpList > *',
};
const MOVING = new Set(['skillLogos']);
// GROWS: the owner's content. A pull request may add to it; losing an entry, or showing one twice, is the bug this looks for.
// Everything else must keep its exact count.
const GROWS: Record<string, string> = { projectCards: '#grid > * > p', timeline: '#tl .tc p', playlist: '#mpList .tt' };
// GONE: entries the owner took out of a list, word for word. Only these may be missing, and they must not come back.
const GONE: Record<string, string[]> = {
  projectCards: ['Educational AR app for children with an AI virtual assistant.'],
  // the certificates have their own gallery below the timeline
  timeline: [
    'Spoke at the informatics incubation programme, theme “SYNAPSE: Connecting Ideas, Empowering Communities”, October 2026.',
    'Skill certificate, June 2026.',
    '15 learning hours on working with AI, October 2025.',
    'Passed in October 2025.',
  ],
};

async function open(page: Page, url: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    // stats.php does not run on a static server, and third-party APIs may be slow; those are not port bugs.
    if (m.type() === 'error' && !/Failed to load resource|net::|stats\.php|ERR_/.test(m.text())) errors.push(m.text());
  });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  return errors;
}

async function scrollThrough(page: Page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(1500);
}

async function counts(page: Page) {
  const out: Record<string, number> = {};
  for (const [k, sel] of Object.entries(COUNTS)) {
    const n = await page.locator(sel).count();
    out[k] = MOVING.has(k) ? Math.min(n, 1) : n;
  }
  return out;
}

async function shots(page: Page, tag: string, testInfo: any) {
  for (const id of SECTIONS) {
    const ok = await page.evaluate((id) => {
      const el = document.getElementById(id);
      if (!el) return false;
      el.scrollIntoView({ block: 'start' });
      return true;
    }, id);
    if (!ok) continue;
    await page.waitForTimeout(700);
    await testInfo.attach(`${tag}-${id}`, { body: await page.screenshot(), contentType: 'image/png' });
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1500);
  await testInfo.attach(`${tag}-footer`, { body: await page.screenshot(), contentType: 'image/png' });
}

test('new build loads with no script errors and no sideways scroll', async ({ page }, testInfo) => {
  const errors = await open(page, NEW);
  await scrollThrough(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await shots(page, 'new', testInfo);
  expect(errors, errors.join('\n')).toEqual([]);
  expect(overflow).toBe(0);
});

test('new build renders the same content as the live version', async ({ browser }, testInfo) => {
  test.skip(!OLD, 'OLD_DIR not set');
  // two full loads, a scroll through each and 16 screenshots: on a shared CI runner this alone can pass two minutes
  test.setTimeout(240_000);
  const ctx = await browser.newContext(testInfo.project.use);
  await onDay(ctx);
  const a = await ctx.newPage();
  await open(a, OLD);
  await scrollThrough(a);
  const before = await counts(a);
  for (const [k, gone] of Object.entries(GONE)) before[k] -= (await a.locator(GROWS[k]).allTextContents()).filter((t) => gone.includes(t.trim())).length;
  await shots(a, 'old', testInfo);
  const b = await ctx.newPage();
  await open(b, NEW);
  await scrollThrough(b);
  const after = await counts(b);
  await testInfo.attach('counts', { body: JSON.stringify({ before, after }, null, 2), contentType: 'application/json' });
  for (const k of Object.keys(before)) {
    const what = expect(after[k], `${k}: ${before[k]} live, ${after[k]} here`);
    if (k in GROWS) what.toBeGreaterThanOrEqual(before[k]); else what.toBe(before[k]);
  }
  for (const [k, sel] of Object.entries(GROWS)) {
    const names = await b.locator(sel).allTextContents();
    expect(names.length, k).toBeGreaterThan(0);
    expect(names.filter((n, i) => names.indexOf(n) !== i), `${k}: shown twice`).toEqual([]);
    expect(names.filter((n) => GONE[k]?.includes(n.trim())), `${k}: taken out by the owner`).toEqual([]);
  }
  await ctx.close();
});
