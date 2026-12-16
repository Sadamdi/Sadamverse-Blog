// Static build for hosting: `npm run build` writes plain files to dist/, which is what gets uploaded to htdocs.
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://example.com',
  output: 'static',
  build: { assets: '_astro', inlineStylesheets: 'never' },
  compressHTML: false,
  devToolbar: { enabled: false },
});
