import { defineConfig } from 'vite';

import { faIconRules, faWoff2Only } from './plugins/fa-icon-rules.js';

/**
 * Config for the demo / documentation site (`npm run dev`, `npm run build`).
 * The distributable library build lives in `vite.lib.config.ts`.
 */
export default defineConfig({
  plugins: [faIconRules(), faWoff2Only()],
  base: './',
  build: {
    outDir: 'dist/demo',
    target: 'es2022',
    sourcemap: true,
  },
  server: {
    open: true,
  },
});
