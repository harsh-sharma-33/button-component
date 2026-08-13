import {
  LitElement,
  html,
  nothing,
  type ComplexAttributeConverter,
  type PropertyValues,
  type TemplateResult,
} from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import { buttonStyles } from './ds-button.styles.js';
import { faShadowStyles, warnIfFontsUnregistered } from '../../styles/fontawesome.js';
import type {
  ButtonPreviewState,
  ButtonShape,
  ButtonSize,
  ButtonTone,
  ButtonType,
  ButtonVariant,
} from './ds-button.types.js';

/**
 * Tri-state boolean: attribute absent → `undefined`, bare or `"true"` → `true`,
 * `"false"` → `false`.
 *
 * Lit's Boolean converter maps presence to `true`, which cannot express
 * "explicitly false". ARIA needs that third state: omitting `aria-pressed`
 * entirely means "not a toggle", while `aria-pressed="false"` means "a toggle
 * that is currently off" — so `<ds-button pressed="false">` has to be writable
 * in plain HTML.
 */
const triStateBoolean: ComplexAttributeConverter<boolean | undefined> = {
  fromAttribute: (value) => (value === null ? undefined : value !== 'false'),
  toAttribute: (value) => (value === undefined ? null : String(value)),
};

/**
 * Whether a consumer actually put something in a slot.
 *
 * Deliberately calls `assignedNodes()` *without* `flatten`. Flattening
 * substitutes the slot's own fallback content when nothing is assigned, so a
 * slot that renders a default would always look occupied — which would make
 * every button, even an empty one, appear to have an adornment. Whitespace-only
 * text nodes are ignored, since formatting in the consumer's markup is not
 * content.
 */
function hasMeaningfulContent(slot: HTMLSlotElement): boolean {
  return slot
    .assignedNodes()
    .some(
      (node) =>
        node.nodeType === Node.ELEMENT_NODE ||
        (node.nodeType === Node.TEXT_NODE && (node.textContent ?? '').trim() !== ''),
    );
}

/**
 * A themeable, accessible button.
 *
 * Renders a real `<button>` (or `<a>`, given `href`) inside its shadow root, so
 * keyboard activation, `click` semantics and AT exposure are the platform's
 * rather than re-implemented.
 *
 * @element ds-button
 *
 * @slot          - The label. Leave empty for an icon-only button.
 * @slot prefix   - Leading adornment. Overrides the `icon` attribute.
 * @slot suffix   - Trailing adornment. Overrides the `trailing-icon` attribute.
 *
 * @csspart base    - The inner `<button>`/`<a>`. Style anything not covered by a token.
 * @csspart label   - Wrapper around the default slot.
 * @csspart icon    - An `<i>` rendered from `icon` / `trailing-icon`.
 * @csspart spinner - The loading indicator.
 * @csspart caret   - The dropdown caret.
 *
 * @fires click - Standard, retargeted to the host. Suppressed while disabled or loading.
 *
 * @cssprop [--ds-button-bg]                - Resting background. Setting this re-derives hover/press.
 * @cssprop [--ds-button-fg]                - Label colour.
 * @cssprop [--ds-button-border-color]      - Border colour.
 * @cssprop [--ds-button-bg-hover]          - Pins the hover background instead of deriving it.
 * @cssprop [--ds-button-bg-active]         - Pins the pressed background.
 * @cssprop [--ds-button-tone-color]        - Overrides the tone's key colour.
 * @cssprop [--ds-button-tone-contrast]     - Text colour used on the key colour.
 * @cssprop [--ds-button-hover-blend]       - Colour hover mixes toward. Default `#fff`.
 * @cssprop [--ds-button-hover-amount]      - How far hover mixes. Default `12%`.
 * @cssprop [--ds-button-active-blend]      - Colour press mixes toward. Default `#000`.
 * @cssprop [--ds-button-active-amount]     - How far press mixes. Default `16%`.
 * @cssprop [--ds-button-tone-lift]         - Shift applied to make a tone legible as text. Default `56%`.
 * @cssprop [--ds-button-radius]            - Corner radius. Overrides `shape`.
 * @cssprop [--ds-button-min-height]        - Control height. Overrides `size`.
 * @cssprop [--ds-button-padding-inline]    - Horizontal padding.
 * @cssprop [--ds-button-font-size]         - Label size.
 * @cssprop [--ds-button-font-family]       - Label typeface.
 * @cssprop [--ds-button-font-weight]       - Label weight.
 * @cssprop [--ds-button-icon-size]         - Icon size.
 * @cssprop [--ds-button-gap]               - Space between icon and label.
 * @cssprop [--ds-button-border-width]      - Border thickness.
 * @cssprop [--ds-button-focus-ring-color]  - Outer focus ring colour.
 * @cssprop [--ds-button-focus-ring-width]  - Outer focus ring thickness.
 * @cssprop [--ds-button-focus-ring-offset] - Outer focus ring offset.
 * @cssprop [--ds-button-focus-inset-color] - Inner dashed keyline colour.
 * @cssprop [--ds-button-disabled-opacity]  - Disabled dimming. Default `0.45`.
 * @cssprop [--ds-button-active-scale]      - Press scale. Default `0.97`.
 * @cssprop [--ds-button-duration]          - Transition duration.
 * @cssprop [--ds-button-shadow]            - Box shadow.
 */
@customElement('ds-button')
export class DsButton extends LitElement {
  static override styles = [faShadowStyles, buttonStyles];

  /** Lets the element sit inside a `<form>` and respond to `<fieldset disabled>`. */
  static readonly formAssociated = true;

  // ── Appearance ────────────────────────────────────────────────────────────

  /** Visual emphasis. */
  @property({ reflect: true }) variant: ButtonVariant = 'fill';

  /** Semantic intent; selects the `--ds-color-<tone>` pair. */
  @property({ reflect: true }) tone: ButtonTone = 'primary';

  /** Control density. */
  @property({ reflect: true }) size: ButtonSize = 'medium';

  /** Corner treatment. */
  @property({ reflect: true }) shape: ButtonShape = 'rounded';

  /** Stretches the button to fill its container. */
  @property({ type: Boolean, reflect: true, attribute: 'full-width' })
  fullWidth = false;

  /**
   * Drops the label and locks the control to 1:1. Inferred automatically when
   * the default slot is empty and an icon is present, so it rarely needs
   * setting by hand.
   */
  @property({ type: Boolean, reflect: true, attribute: 'icon-only' })
  iconOnly = false;

  // ── Content ───────────────────────────────────────────────────────────────

  /** Font Awesome classes for a leading icon, e.g. `"fa-solid fa-plus"`. */
  @property() icon?: string;

  /** Font Awesome classes for a trailing icon. */
  @property({ attribute: 'trailing-icon' }) trailingIcon?: string;

  /** Appends a dropdown caret after the label. */
  @property({ type: Boolean, reflect: true }) caret = false;

  /**
   * Accessible name. Required for icon-only buttons, where there is no text to
   * name the control.
   */
  @property() label?: string;

  // ── State ─────────────────────────────────────────────────────────────────

  /** Disables the control and removes it from the tab order. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  /**
   * Swaps the leading icon for a spinner and blocks activation. Unlike
   * `disabled`, the button stays focusable — losing focus mid-interaction
   * because a request started is disorienting for keyboard and AT users.
   */
  @property({ type: Boolean, reflect: true }) loading = false;

  /** Text announced while `loading`. */
  @property({ attribute: 'loading-label' }) loadingLabel = 'Loading';

  /**
   * Sets `aria-pressed` for toggle buttons. Tri-state: omit the attribute for a
   * button that is not a toggle, `pressed="false"` for one that is currently off.
   */
  @property({ converter: triStateBoolean, reflect: true }) pressed?: boolean;

  /**
   * Sets `aria-expanded` for disclosure buttons. Tri-state, like `pressed`.
   * Applies to link buttons too.
   */
  @property({ converter: triStateBoolean, reflect: true }) expanded?: boolean;

  // ── Behaviour ─────────────────────────────────────────────────────────────

  /** Native button behaviour when inside a form. */
  @property() type: ButtonType = 'button';

  /** Renders an `<a>` instead of a `<button>`. */
  @property() href?: string;

  /** Anchor target. Only meaningful alongside `href`. */
  @property() target?: string;

  /** Anchor rel. Defaults to `noreferrer noopener` when `target="_blank"`. */
  @property() rel?: string;

  /** Anchor download hint. */
  @property() download?: string;

  /**
   * Pins a visual state for documentation and visual-regression capture.
   * Not for production use — real interaction drives these on its own.
   */
  @property({ attribute: 'preview-state', reflect: true })
  previewState?: ButtonPreviewState;

  // ── Internals ─────────────────────────────────────────────────────────────

  @query('.base') private readonly control?: HTMLButtonElement | HTMLAnchorElement;

  private readonly internals = this.attachInternals();

  /**
   * Disabled by an ancestor `<fieldset disabled>`, tracked separately from the
   * author's own `disabled`.
   *
   * These must not share a field. `disabled` reflects to a content attribute,
   * and for a form-associated custom element that attribute disables the element
   * in its own right — so writing the fieldset's state into it leaves a
   * `disabled` attribute behind that re-enabling the fieldset can never clear,
   * pinning the button off forever.
   */
  @state() private fieldsetDisabled = false;

  /** Distinguishes an inferred `iconOnly` from one the consumer set. */
  private iconOnlyInferred = false;

  private warnedAboutName = false;

  /** Disabled by the author *or* by an ancestor `<fieldset disabled>`. */
  private get isDisabled(): boolean {
    return this.disabled || this.fieldsetDisabled;
  }

  /** The form this button participates in, if any. */
  get form(): HTMLFormElement | null {
    return this.internals.form;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    warnIfFontsUnregistered();
  }

  /** Mirrors an ancestor `<fieldset disabled>` onto this control. */
  formDisabledCallback(disabled: boolean): void {
    this.fieldsetDisabled = disabled;
  }

  // ── Focus forwarding ──────────────────────────────────────────────────────
  // The host is not focusable; the real control lives in the shadow root. These
  // overrides keep `el.focus()` working as callers expect.

  override focus(options?: FocusOptions): void {
    if (this.control) this.control.focus(options);
    else void this.updateComplete.then(() => this.control?.focus(options));
  }

  override blur(): void {
    this.control?.blur();
  }

  override click(): void {
    if (this.isDisabled || this.loading) return;
    this.control?.click();
  }

  // ── Rendering ─────────────────────────────────────────────────────────────

  override render(): TemplateResult {
    const classes = {
      base: true,
      'is-hover': this.previewState === 'hover',
      'is-active': this.previewState === 'active',
      'is-focus': this.previewState === 'focus',
    };

    const disabled = this.isDisabled;
    const blocked = disabled || this.loading;
    const expanded = this.expanded === undefined ? undefined : String(this.expanded);

    if (this.href !== undefined) {
      const rel =
        this.rel ?? (this.target === '_blank' ? 'noreferrer noopener' : undefined);

      return html`
        <a
          part="base"
          class=${classMap(classes)}
          href=${ifDefined(disabled ? undefined : this.href)}
          target=${ifDefined(this.target)}
          rel=${ifDefined(rel)}
          download=${ifDefined(this.download)}
          role=${ifDefined(disabled ? 'link' : undefined)}
          tabindex=${disabled ? -1 : 0}
          aria-label=${ifDefined(this.label)}
          aria-disabled=${ifDefined(blocked ? 'true' : undefined)}
          aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
          aria-expanded=${ifDefined(expanded)}
          @click=${this.handleClick}
        >
          ${this.renderContent()}
        </a>
      `;
    }

    return html`
      <button
        part="base"
        class=${classMap(classes)}
        type=${this.type}
        ?disabled=${disabled}
        aria-label=${ifDefined(this.label)}
        aria-disabled=${ifDefined(this.loading ? 'true' : undefined)}
        aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
        aria-pressed=${ifDefined(this.pressed === undefined ? undefined : String(this.pressed))}
        aria-expanded=${ifDefined(expanded)}
        @click=${this.handleClick}
      >
        ${this.renderContent()}
      </button>
    `;
  }

  private renderContent(): TemplateResult {
    return html`
      ${this.loading
        ? html`<span part="spinner" class="spinner" aria-hidden="true"></span>`
        : html`<slot name="prefix">
            ${this.icon
              ? html`<i part="icon" class="icon ${this.icon}" aria-hidden="true"></i>`
              : nothing}
          </slot>`}

      <span part="label" class="label">
        <slot @slotchange=${this.handleLabelSlotChange}></slot>
      </span>

      <slot name="suffix">
        ${this.trailingIcon
          ? html`<i part="icon" class="icon ${this.trailingIcon}" aria-hidden="true"></i>`
          : nothing}
      </slot>

      ${this.caret
        ? html`<i part="caret" class="icon caret fa-solid fa-caret-down" aria-hidden="true"></i>`
        : nothing}
      ${this.loading ? html`<span class="sr-only">${this.loadingLabel}</span>` : nothing}
    `;
  }

  // ── Event handling ────────────────────────────────────────────────────────

  private handleClick(event: MouseEvent): void {
    if (this.isDisabled || this.loading) {
      // A native disabled <button> never fires this; anchors and the loading
      // state both need it stopped by hand before it reaches the host.
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    // The inner <button> sits in a shadow root, so its implicit submit/reset
    // behaviour never reaches a <form> in the light DOM. Forward it.
    if (this.type === 'submit' || this.type === 'reset') {
      const form = this.internals.form;
      if (!form) return;
      if (this.type === 'submit') form.requestSubmit();
      else form.reset();
    }
  }

  private handleLabelSlotChange(): void {
    this.syncIconOnly();
  }

  /**
   * `slotchange` only fires when the assigned nodes *change*. A slot that starts
   * empty and stays empty — exactly the icon-only case — never fires it, so the
   * first evaluation has to happen on first render instead.
   */
  protected override firstUpdated(): void {
    this.syncIconOnly();
  }

  /**
   * Treats "no label content, but some adornment" as icon-only, so the common
   * case needs no extra attribute. Idempotent, and only un-sets what it inferred
   * so an explicit `icon-only` from the consumer is never overridden.
   */
  private syncIconOnly(): void {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>('.label > slot');
    if (!slot) return;

    const hasContent = hasMeaningfulContent(slot);

    if (!hasContent && !this.iconOnly && this.hasAdornment()) {
      this.iconOnly = true;
      this.iconOnlyInferred = true;
    } else if (hasContent && this.iconOnlyInferred) {
      this.iconOnly = false;
      this.iconOnlyInferred = false;
    }
  }

  /** An icon attribute, or anything the consumer slotted into `prefix` / `suffix`. */
  private hasAdornment(): boolean {
    if (this.icon || this.trailingIcon || this.caret) return true;
    const slots = this.renderRoot.querySelectorAll<HTMLSlotElement>('slot[name]');
    return Array.from(slots).some(hasMeaningfulContent);
  }

  /**
   * An adornment added after first render can turn a label-less button into an
   * icon-only one, and `slotchange` says nothing about attribute changes.
   *
   * This belongs in `willUpdate` rather than `updated`: resolving it here folds
   * the resulting `iconOnly` change into the update already in flight, so the
   * reflected attribute is in place by the time `updateComplete` settles. Doing
   * it in `updated` would schedule a *second* cycle that lands a frame late.
   */
  protected override willUpdate(changed: PropertyValues<this>): void {
    if (
      this.hasUpdated &&
      (changed.has('icon') || changed.has('trailingIcon') || changed.has('caret'))
    ) {
      this.syncIconOnly();
    }
  }

  protected override updated(): void {
    if (import.meta.env.DEV) this.warnIfUnnamed();
  }

  /**
   * An icon-only button with no text has no accessible name. Screen readers
   * announce it as just "button", which is unusable — surface it during
   * development, where it is cheap to fix.
   */
  private warnIfUnnamed(): void {
    if (this.warnedAboutName || !this.iconOnly) return;
    const named =
      Boolean(this.label) ||
      this.hasAttribute('aria-label') ||
      this.hasAttribute('aria-labelledby') ||
      this.hasAttribute('title');
    if (named) return;

    this.warnedAboutName = true;
    console.warn(
      '<ds-button>: an icon-only button needs an accessible name. ' +
        'Add label="…" (or aria-label) so assistive technology can announce it.',
      this,
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ds-button': DsButton;
  }
}
