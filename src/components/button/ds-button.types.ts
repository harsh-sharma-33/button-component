/**
 * Public type surface for <ds-button>.
 *
 * Appearance is split across two orthogonal axes rather than one blended
 * "variant" list. `variant` decides *how much ink* the button puts on the page;
 * `tone` decides *what it means*. Keeping them separate means adding a tone
 * costs two CSS custom properties and no new variant code, and any tone can be
 * rendered at any emphasis — which a single fused list ("primary | secondary |
 * outline | ghost") cannot express.
 */

/** Visual emphasis, from loudest to quietest. */
export type ButtonVariant = 'fill' | 'soft' | 'outline' | 'ghost';

/** Semantic intent. Maps to the `--ds-color-<tone>` token pair. */
export type ButtonTone = 'primary' | 'pulse' | 'success' | 'danger' | 'neutral';

/** Control density. */
export type ButtonSize = 'small' | 'medium' | 'large';

/**
 * Corner treatment.
 * - `square`  — sharp corners (radius 0)
 * - `rounded` — the default, a small radius
 * - `pill`    — fully rounded ends
 * - `circle`  — forced 1:1, for icon-only buttons
 */
export type ButtonShape = 'square' | 'rounded' | 'pill' | 'circle';

/** Native button behaviour when the button is inside a form. */
export type ButtonType = 'button' | 'submit' | 'reset';

/**
 * Forces a visual state for documentation screenshots and visual regression
 * tests. Not intended for production use — real interaction drives `:hover`,
 * `:active` and `:focus-visible` on their own.
 */
export type ButtonPreviewState = 'hover' | 'active' | 'focus';
