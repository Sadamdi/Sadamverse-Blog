// Soak test: 200 stories from the Earth packs back to back on the city, fast-forwarded (no waits, moves in one frame).
// Every person, car and bubble a story makes is gone when it ends, no task blocks the page for long, and after a
// garbage collection the JS heap is less than 10 MB bigger than before.
import { test, expect } from '@playwright/test';

test('200 stories in a row leave nothing behind', async ({ page }) => {
  // one run is enough: the phone project uses the same engine, and this test alone takes two minutes
  test.skip(test.info().project.name !== 'desktop', 'desktop only');
  test.setTimeout(300_000);
  await page.route(/piped|audius|itunes|lrclib|komarev|github/, (r) => r.abort());
  await page.goto('http://localhost:4321/#evtest');
  await page.waitForFunction(() => (document.querySelector('.ft') as any)?._city && document.querySelector('.chud'), null, { timeout: 60_000 });
  await page.evaluate(() => (document.querySelector('.ft') as any)._city.goTo(11));
  await page.waitForTimeout(3000);
  await page.evaluate(() => document.querySelector('.ft')!.scrollIntoView({ block: 'end' }));
  const keys: string[] = await page.evaluate(() => (window as any).__ev.stories());
  expect(keys.length).toBeGreaterThan(300);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); const m = (await cdp.send('Performance.getMetrics')).metrics; return m.find((x) => x.name === 'JSHeapUsedSize')!.value / 1048576 };
  const h0 = await heap();
  const r = await page.evaluate(async (keys) => {
    const w = window as any, wd = document.getElementById('wd')!;
    const before = wd.querySelectorAll('*').length;
    let worst = 0, n = 0;
    const po = new PerformanceObserver((l) => { for (const e of l.getEntries()) worst = Math.max(worst, e.duration) });
    try { po.observe({ type: 'longtask', buffered: false }) } catch {}
    const t0 = performance.now();
    for (let i = 0; i < 200; i++) { await w.__ev.story(keys[(i * 7) % keys.length], undefined, true); n++ }
    const ms = performance.now() - t0;
    await new Promise((f) => setTimeout(f, 2000));
    po.disconnect();
    return { ms, n, worst, before, after: wd.querySelectorAll('*').length };
  }, keys);
  const grow = (await heap()) - h0;
  console.log(`soak: ${r.n} stories in ${(r.ms / 1000).toFixed(1)} s, worst task ${r.worst.toFixed(0)} ms, heap +${grow.toFixed(1)} MB, nodes ${r.before} → ${r.after}`);
  expect(r.n).toBe(200);
  // CI machines have no GPU and are slower than a phone at layout; 50 ms is the goal, 250 ms the hard limit here
  expect(r.worst).toBeLessThan(250);
  expect(grow).toBeLessThan(10);
  // the city's own traffic comes and goes, so allow a little; a leak would be thousands
  expect(r.after).toBeLessThan(r.before + 150);
});
