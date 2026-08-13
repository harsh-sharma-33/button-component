/**
 * Public entry point.
 *
 * Importing this module registers `<ds-button>` as a side effect. Design tokens
 * are shipped separately (`@ds/button/tokens.css`) so an application can theme
 * the system without the component forcing a stylesheet on it.
 */
export { DsButton } from './components/button/ds-button.js';
export type {
  ButtonPreviewState,
  ButtonShape,
  ButtonSize,
  ButtonTone,
  ButtonType,
  ButtonVariant,
} from './components/button/ds-button.types.js';
