// Static build for InfinityFree: `npm run build` writes plain files to dist/, which is what gets uploaded to htdocs.
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sadamverse.wuaze.com',
  output: 'static',
  build: { assets: '_astro', inlineStylesheets: 'never' },
  compressHTML: false,
  devToolbar: { enabled: false },
});
