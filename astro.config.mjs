// Static build for InfinityFree: `npm run build` writes plain files to dist/, which is what gets uploaded to htdocs.
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sadamverse.wuaze.com',
  output: 'static',
  build: { assets: '_astro', inlineStylesheets: 'never', format: 'file' }, // format 'file': playground.astro -> playground.html
  compressHTML: false,
  devToolbar: { enabled: false },
  // the hero scene chunk is three.js itself (about 500 kB); it loads after the page script, so the default warning is noise
  vite: { build: { chunkSizeWarningLimit: 700 } },
});
