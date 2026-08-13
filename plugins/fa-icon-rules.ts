import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

const VIRTUAL_ID = 'virtual:fa-icon-rules';
const RESOLVED_ID = '\0' + VIRTUAL_ID;

/** `@font-face` blocks contain no nested braces, so a flat match is safe. */
const FONT_FACE_PATTERN = /@font-face\s*\{[^}]*\}/g;

/**
 * Exposes Font Awesome's *class rules* — and nothing else — as a virtual module.
 *
 * Why this exists: the icon rules have to be adopted into the component's shadow
 * root, because a global `.fa-solid { … }` cannot style an `<i>` behind a shadow
 * boundary. But importing the stylesheet normally drags its `@font-face` blocks
 * along, and in library mode Vite base64-inlines the referenced webfonts — about
 * 4 MB of them — straight into the bundle.
 *
 * Stripping `@font-face` here, before Vite's asset pipeline ever sees a `url()`,
 * leaves ~101 kB of pure class rules (21 kB gzipped) and zero binaries. Font
 * registration is then the application's job, which is where it belongs: an app
 * using Font Awesome already loads it, and a button component embedding its own
 * copy of the fonts would be duplicated weight.
 */
/** `, url("…ttf") format("truetype")` — the legacy half of Font Awesome's `src`. */
const TTF_FALLBACK = /,\s*url\((["']?)[^)]*\.ttf\1\)\s*format\((["'])truetype\2\)/g;

/**
 * Drops Font Awesome's TrueType fallbacks from the *document-level* stylesheet,
 * keeping only woff2.
 *
 * Font Awesome ships each face twice. woff2 has been supported by every browser
 * that can run this component for years, so the `.ttf` copies are dead weight —
 * and they are the single largest thing in the demo build (637 kB of 1.4 MB).
 * They are only ever downloaded by a browser that cannot parse woff2, which in
 * practice means never.
 *
 * Applied to the demo build only; the library bundles no font binaries at all.
 */
export function faWoff2Only(): Plugin {
  return {
    name: 'ds:fa-woff2-only',
    enforce: 'pre',

    transform(code, id) {
      if (!id.endsWith('.css') || !id.includes('fontawesome-free')) return null;
      return { code: code.replace(TTF_FALLBACK, ''), map: null };
    },
  };
}

export function faIconRules(): Plugin {
  return {
    name: 'ds:fa-icon-rules',
    enforce: 'pre',

    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null;
    },

    load(id) {
      if (id !== RESOLVED_ID) return null;

      const require = createRequire(import.meta.url);
      const cssPath = require.resolve('@fortawesome/fontawesome-free/css/all.css');
      const css = readFileSync(cssPath, 'utf8').replace(FONT_FACE_PATTERN, '');

      return `export default ${JSON.stringify(css)};`;
    },
  };
}
