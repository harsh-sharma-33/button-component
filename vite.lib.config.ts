import { defineConfig } from 'vite';

import { faIconRules } from './plugins/fa-icon-rules.js';

/**
 * Library build (`npm run build:lib`) — emits the component as an ES module with
 * `lit` left external, so a consuming app dedupes it against its own copy.
 */
export default defineConfig({
  plugins: [faIconRules()],
  build: {
    outDir: 'dist/lib',
    target: 'es2022',
    sourcemap: true,
    emptyOutDir: true,
    /*
     * Library mode base64-inlines assets by default, which would embed ~4 MB of
     * Font Awesome webfonts into the JS. Emit them as sibling files instead; the
     * `new URL(…, import.meta.url)` references Vite generates resolve against the
     * module's own location, so they work wherever the package is installed.
     */
    assetsInlineLimit: 0,
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'ds-button.js',
    },
    rollupOptions: {
      external: [/^lit/],
    },
  },
});
