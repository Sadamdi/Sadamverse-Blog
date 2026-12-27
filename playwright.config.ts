// Checks the built site against the current live version (the main branch) at the two sizes in AGENTS.md.
// `npm run build` first. CI serves main's files on :8130 and dist/ on :4321.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  timeout: 120_000,
  retries: 1,
  expect: { timeout: 15_000 }, // some CI machines are half as fast as others
  reporter: [['list'], ['html', { open: 'never' }]],
  // PW_CHANNEL=chrome runs the tests in the Chrome on this machine instead of Playwright's own browser
  use: { trace: 'retain-on-failure', ...(process.env.PW_CHANNEL && { channel: process.env.PW_CHANNEL, launchOptions: { args: ['--mute-audio', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] } }) },
  projects: [
    { name: 'mobile', use: { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    { command: 'npx astro preview --port 4321', port: 4321, reuseExistingServer: true },
    ...(process.env.OLD_DIR
      ? [{ command: `python3 -m http.server 8130 --directory "${process.env.OLD_DIR}"`, port: 8130, reuseExistingServer: true }]
      : []),
  ],
});
