import { unsafeCSS, type CSSResult } from 'lit';
// Font Awesome's class rules with @font-face stripped out — see plugins/fa-icon-rules.ts.
import faIconRules from 'virtual:fa-icon-rules';

/**
 * Font Awesome 6 inside a shadow root.
 *
 * A global `.fa-solid { … }` rule cannot style an `<i>` that lives in a shadow
 * root, so the stylesheet has to be adopted *into* the component. Lit caches one
 * constructable `CSSStyleSheet` per `CSSResult`, so every instance of every
 * component shares a single sheet object — adopting it is cheap.
 *
 * The webfonts themselves are deliberately *not* bundled. `@font-face` is
 * document-scoped (it is ignored inside a shadow root anyway), so registering
 * the fonts is the application's job:
 *
 *     import '@fortawesome/fontawesome-free/css/all.css';
 *
 * or the equivalent CDN link. That keeps ~4 MB of font binaries out of the
 * component and reuses the copy an app using Font Awesome already loads.
 */

/** Font Awesome's icon class rules, for a component's `static styles`. */
export const faShadowStyles: CSSResult = unsafeCSS(faIconRules);

let warned = false;

/**
 * Development-time nudge when no Font Awesome faces are registered on the
 * document — the icons would otherwise render as blank boxes with no clue why.
 *
 * Checks registration rather than load state, since a face that has not been
 * used yet is registered but not loaded.
 */
export function warnIfFontsUnregistered(): void {
  if (warned || !import.meta.env.DEV || typeof document === 'undefined') return;
  warned = true;

  let registered = false;
  document.fonts.forEach((face) => {
    if (face.family.toLowerCase().includes('font awesome')) registered = true;
  });
  if (registered) return;

  console.warn(
    '<ds-button>: no Font Awesome font faces are registered on this document, ' +
      'so icons will not render. Load Font Awesome in your app, e.g. ' +
      "import '@fortawesome/fontawesome-free/css/all.css'.",
  );
}
