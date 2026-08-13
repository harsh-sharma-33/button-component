import { css } from 'lit';

/**
 * <ds-button> internal styles.
 *
 * ── The one rule that makes this component themeable ────────────────────────
 * Nothing inside the shadow root ever reads a literal colour or measurement
 * directly. Every declaration reads a private `--_x` var, and every `--_x`
 * resolves through this chain:
 *
 *     --_x: var(--ds-button-x,            ← tier 2: consumer override, wins
 *               var(--ds-system-token,    ← tier 1: system theme
 *                   <literal fallback>))  ← tier 3: works with no theme at all
 *
 * So a consumer restyles any part of this button from outside — globally, per
 * subtree, or per instance — without forking the component. The literal
 * fallbacks mean it still renders correctly with `tokens.css` absent entirely.
 *
 * ── Derivation ──────────────────────────────────────────────────────────────
 * Hover / press / border / ring shades are *computed* from the tone key colour
 * with color-mix() rather than hand-listed. Setting `--ds-button-bg: <colour>`
 * therefore re-derives a coherent set of states for free. The blend targets and
 * amounts are themselves tokens, so the derivation is tunable without patching
 * this file.
 */
export const buttonStyles = css`
  /* ═══════════════════════════════════════════════════════════════════════════
     1. Host + shared defaults (the "fill" variant is the base case)
     ═══════════════════════════════════════════════════════════════════════════ */
  :host {
    /* -- typography -- */
    --_font-family: var(
      --ds-button-font-family,
      var(--ds-font-family, 'Gudea', ui-sans-serif, system-ui, sans-serif)
    );
    --_font-weight: var(--ds-button-font-weight, 700);
    --_letter-spacing: var(--ds-button-letter-spacing, 0.01em);
    --_line-height: var(--ds-button-line-height, 1.2);

    /* -- metrics (medium; overridden per size below) -- */
    --_min-height: var(--ds-button-min-height, 2.25rem);
    --_padding-inline: var(--ds-button-padding-inline, 0.875rem);
    --_padding-block: var(--ds-button-padding-block, 0.25rem);
    --_font-size: var(--ds-button-font-size, 0.875rem);
    --_icon-size: var(--ds-button-icon-size, 0.9375rem);
    --_gap: var(--ds-button-gap, 0.5rem);
    --_radius: var(--ds-button-radius, var(--ds-radius-md, 5px));
    --_border-width: var(--ds-button-border-width, 1px);

    /* -- tone: key colour + the text colour that sits on it -- */
    --_tone: var(--ds-button-tone-color, var(--ds-color-primary, #0069ad));
    --_tone-contrast: var(
      --ds-button-tone-contrast,
      var(--ds-color-primary-contrast, #ffffff)
    );

    /* -- state derivation controls --
       Chromatic tones lighten on hover and darken on press. "neutral" overrides
       these because it is already at one end of the lightness range. */
    --_hover-blend: var(--ds-button-hover-blend, #ffffff);
    --_hover-amount: var(--ds-button-hover-amount, 12%);
    --_active-blend: var(--ds-button-active-blend, #000000);
    --_active-amount: var(--ds-button-active-amount, 16%);

    /* -- tone shifted until it is legible *as text* on the page surface.
          --ds-on-surface flips with the theme, so outline/soft/ghost adapt. -- */
    /* 56%: the point where the tinted-background variants below can still tint
       to 30% and keep their label at AA. More lift buys no extra tint headroom
       and only desaturates the label — see tools/contrast-audit.html. */
    --_tone-lift: var(--ds-button-tone-lift, 56%);
    --_tone-on-surface: var(
      --ds-button-tone-on-surface,
      color-mix(
        in oklab,
        var(--ds-on-surface, #ffffff) var(--_tone-lift),
        var(--_tone)
      )
    );

    /* -- resolved paint for the "fill" variant -- */
    --_bg: var(--ds-button-bg, var(--_tone));
    --_fg: var(--ds-button-fg, var(--_tone-contrast));
    --_border-color: var(--ds-button-border-color, transparent);

    --_bg-hover: var(
      --ds-button-bg-hover,
      color-mix(in oklab, var(--_hover-blend) var(--_hover-amount), var(--_bg))
    );
    --_bg-active: var(
      --ds-button-bg-active,
      color-mix(in oklab, var(--_active-blend) var(--_active-amount), var(--_bg))
    );
    --_fg-hover: var(--ds-button-fg-hover, var(--_fg));
    --_fg-active: var(--ds-button-fg-active, var(--_fg));
    --_border-color-hover: var(--ds-button-border-color-hover, var(--_border-color));
    --_border-color-active: var(--ds-button-border-color-active, var(--_border-color));

    /* -- focus -- */
    --_ring-color: var(--ds-button-focus-ring-color, var(--_tone-on-surface));
    --_ring-width: var(--ds-button-focus-ring-width, 2px);
    --_ring-offset: var(--ds-button-focus-ring-offset, 2px);
    /* Inner dashed keyline, matching the reference design. It tracks --_fg so
       it stays legible on any variant. */
    --_ring-inset-color: var(--ds-button-focus-inset-color, var(--_fg));
    --_ring-inset-width: var(--ds-button-focus-inset-width, 1px);
    --_ring-inset-offset: var(--ds-button-focus-inset-offset, 3px);

    /* -- misc -- */
    --_disabled-opacity: var(--ds-button-disabled-opacity, 0.45);
    --_active-scale: var(--ds-button-active-scale, 0.97);
    --_duration: var(--ds-button-duration, var(--ds-duration-fast, 140ms));
    --_ease: var(
      --ds-button-ease,
      var(--ds-ease-standard, cubic-bezier(0.2, 0, 0.2, 1))
    );
    --_shadow: var(--ds-button-shadow, none);
    --_cursor: var(--ds-button-cursor, pointer);

    display: inline-flex;
    vertical-align: middle;
    /* Contain layout/style side effects; keeps a button in a grid predictable. */
    contain: layout style;
  }

  :host([hidden]) {
    display: none;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     2. Size — metrics only, never colour
     ═══════════════════════════════════════════════════════════════════════════ */
  :host([size='small']) {
    --_min-height: var(--ds-button-min-height, 1.75rem);
    --_padding-inline: var(--ds-button-padding-inline, 0.625rem);
    --_padding-block: var(--ds-button-padding-block, 0.125rem);
    --_font-size: var(--ds-button-font-size, 0.75rem);
    --_icon-size: var(--ds-button-icon-size, 0.8125rem);
    --_gap: var(--ds-button-gap, 0.375rem);
    --_radius: var(--ds-button-radius, var(--ds-radius-sm, 3px));
    --_ring-inset-offset: var(--ds-button-focus-inset-offset, 2px);
  }

  :host([size='large']) {
    --_min-height: var(--ds-button-min-height, 2.75rem);
    --_padding-inline: var(--ds-button-padding-inline, 1.25rem);
    --_padding-block: var(--ds-button-padding-block, 0.375rem);
    --_font-size: var(--ds-button-font-size, 1rem);
    --_icon-size: var(--ds-button-icon-size, 1.0625rem);
    --_gap: var(--ds-button-gap, 0.625rem);
    --_radius: var(--ds-button-radius, var(--ds-radius-lg, 8px));
    --_ring-inset-offset: var(--ds-button-focus-inset-offset, 4px);
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     3. Shape — radius only. Declared after size so it wins at equal specificity.
        "rounded" is intentionally absent: it means "inherit the size's radius".
     ═══════════════════════════════════════════════════════════════════════════ */
  :host([shape='square']) {
    --_radius: var(--ds-button-radius, var(--ds-radius-none, 0px));
  }
  :host([shape='pill']),
  :host([shape='circle']) {
    --_radius: var(--ds-button-radius, var(--ds-radius-full, 999px));
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     4. Tone — remaps the key colour pair. Every shade re-derives from these.
        Each block restates the public override so a consumer token still wins.
     ═══════════════════════════════════════════════════════════════════════════ */
  :host([tone='pulse']) {
    --_tone: var(--ds-button-tone-color, var(--ds-color-pulse, #f59300));
    --_tone-contrast: var(
      --ds-button-tone-contrast,
      var(--ds-color-pulse-contrast, #0b1220)
    );
  }
  :host([tone='success']) {
    --_tone: var(--ds-button-tone-color, var(--ds-color-success, #63d62e));
    --_tone-contrast: var(
      --ds-button-tone-contrast,
      var(--ds-color-success-contrast, #0b1220)
    );
  }
  :host([tone='danger']) {
    --_tone: var(--ds-button-tone-color, var(--ds-color-danger, #cc002f));
    --_tone-contrast: var(
      --ds-button-tone-contrast,
      var(--ds-color-danger-contrast, #ffffff)
    );
  }
  :host([tone='neutral']) {
    --_tone: var(--ds-button-tone-color, var(--ds-color-neutral, #ffffff));
    --_tone-contrast: var(
      --ds-button-tone-contrast,
      var(--ds-color-neutral-contrast, #0b1220)
    );
    /* Blending toward the *contrast* colour moves neutral away from whichever
       extreme it currently sits at, so this works in light and dark alike. */
    --_hover-blend: var(--ds-button-hover-blend, var(--_tone-contrast));
    --_hover-amount: var(--ds-button-hover-amount, 8%);
    --_active-blend: var(--ds-button-active-blend, var(--_tone-contrast));
    --_active-amount: var(--ds-button-active-amount, 24%);
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     5. Variant — emphasis. The quiet variants tint with alpha so they composite
        over whatever surface they land on instead of assuming a background.
     ═══════════════════════════════════════════════════════════════════════════ */
  :host([variant='soft']) {
    --_bg: var(--ds-button-bg, color-mix(in srgb, var(--_tone) 14%, transparent));
    --_fg: var(--ds-button-fg, var(--_tone-on-surface));
    --_border-color: var(--ds-button-border-color, transparent);
    --_bg-hover: var(
      --ds-button-bg-hover,
      color-mix(in srgb, var(--_tone) 22%, transparent)
    );
    --_bg-active: var(
      --ds-button-bg-active,
      color-mix(in srgb, var(--_tone) 30%, transparent)
    );
  }

  :host([variant='outline']) {
    --_bg: var(--ds-button-bg, transparent);
    --_fg: var(--ds-button-fg, var(--_tone-on-surface));
    --_border-color: var(--ds-button-border-color, var(--_tone-on-surface));
    --_bg-hover: var(
      --ds-button-bg-hover,
      color-mix(in srgb, var(--_tone) 12%, transparent)
    );
    --_bg-active: var(
      --ds-button-bg-active,
      color-mix(in srgb, var(--_tone) 20%, transparent)
    );
  }

  :host([variant='ghost']) {
    --_bg: var(--ds-button-bg, transparent);
    --_fg: var(--ds-button-fg, var(--_tone-on-surface));
    --_border-color: var(--ds-button-border-color, transparent);
    --_bg-hover: var(
      --ds-button-bg-hover,
      color-mix(in srgb, var(--_tone) 12%, transparent)
    );
    --_bg-active: var(
      --ds-button-bg-active,
      color-mix(in srgb, var(--_tone) 20%, transparent)
    );
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     6. The control itself
     ═══════════════════════════════════════════════════════════════════════════ */
  .base {
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: var(--ds-button-justify, center);
    gap: var(--_gap);

    min-block-size: var(--_min-height);
    padding-block: var(--_padding-block);
    padding-inline: var(--_padding-inline);

    border: var(--_border-width) solid var(--_border-color);
    border-radius: var(--_radius);
    background-color: var(--_bg);
    box-shadow: var(--_shadow);
    color: var(--_fg);

    font-family: var(--_font-family);
    font-size: var(--_font-size);
    font-weight: var(--_font-weight);
    line-height: var(--_line-height);
    letter-spacing: var(--_letter-spacing);
    text-align: center;
    text-decoration: none;
    white-space: var(--ds-button-white-space, nowrap);

    cursor: var(--_cursor);
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    appearance: none;

    transition: background-color var(--_duration) var(--_ease),
      border-color var(--_duration) var(--_ease),
      color var(--_duration) var(--_ease),
      box-shadow var(--_duration) var(--_ease),
      transform var(--_duration) var(--_ease),
      opacity var(--_duration) var(--_ease);
  }

  /* Interaction. ".is-*" classes mirror the pseudo-classes so the demo and
     visual-regression tooling can pin a state; see the "previewState" prop. */
  .base:hover,
  .base.is-hover {
    background-color: var(--_bg-hover);
    border-color: var(--_border-color-hover);
    color: var(--_fg-hover);
  }

  .base:active,
  .base.is-active {
    background-color: var(--_bg-active);
    border-color: var(--_border-color-active);
    color: var(--_fg-active);
    transform: scale(var(--_active-scale));
  }

  .base:focus-visible,
  .base.is-focus {
    outline: var(--_ring-width) solid var(--_ring-color);
    outline-offset: var(--_ring-offset);
  }

  /* Inner dashed keyline from the reference design, drawn without adding a
     wrapper element or affecting layout. */
  .base:focus-visible::after,
  .base.is-focus::after {
    content: '';
    position: absolute;
    inset: var(--_ring-inset-offset);
    border: var(--_ring-inset-width) dashed var(--_ring-inset-color);
    border-radius: calc(var(--_radius) - var(--_ring-inset-offset));
    pointer-events: none;
  }

  /* ── icon-only ─────────────────────────────────────────────────────────── */
  :host([icon-only]) .base {
    flex: 0 0 auto;
    padding-inline: 0;
    aspect-ratio: 1 / 1;
  }

  :host([full-width]) {
    display: flex;
    inline-size: 100%;
  }

  /* ── disabled / loading ────────────────────────────────────────────────── */
  :host([disabled]),
  :host(:disabled),
  :host([loading]) {
    --_cursor: var(--ds-button-cursor-disabled, not-allowed);
  }

  :host([disabled]) .base,
  :host(:disabled) .base {
    opacity: var(--_disabled-opacity);
    /* Freeze the paint at its resting value regardless of pointer position. */
    background-color: var(--_bg);
    border-color: var(--_border-color);
    color: var(--_fg);
    transform: none;
    box-shadow: none;
  }

  :host([loading]) .base {
    cursor: var(--_cursor);
  }

  /* A disabled anchor is still in the DOM as a link; block interaction. */
  :host([disabled]) a.base,
  :host(:disabled) a.base {
    pointer-events: none;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     7. Slot content
     ═══════════════════════════════════════════════════════════════════════════ */
  .icon,
  ::slotted(*) {
    flex: 0 0 auto;
  }

  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1em;
    font-size: var(--_icon-size);
    line-height: 1;
  }

  /* Icons handed in through the slots inherit the same sizing, so a consumer's
     own <svg> or <i> lines up with the built-in ones. */
  ::slotted([slot='prefix']),
  ::slotted([slot='suffix']) {
    display: inline-flex;
    align-items: center;
    font-size: var(--_icon-size);
    line-height: 1;
  }

  .label {
    display: inline-block;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  :host([icon-only]) .label {
    display: none;
  }

  .caret {
    /* Slightly tighter than the main gap; the caret belongs to the label. */
    margin-inline-start: calc(var(--_gap) * -0.25);
    opacity: var(--ds-button-caret-opacity, 0.85);
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     8. Loading spinner
     ═══════════════════════════════════════════════════════════════════════════ */
  .spinner {
    flex: 0 0 auto;
    inline-size: var(--_icon-size);
    block-size: var(--_icon-size);
    border: var(--ds-button-spinner-width, 2px) solid
      color-mix(in srgb, currentColor 30%, transparent);
    border-block-start-color: currentColor;
    border-radius: 50%;
    animation: ds-button-spin var(--ds-button-spinner-duration, 600ms) linear
      infinite;
  }

  @keyframes ds-button-spin {
    to {
      transform: rotate(360deg);
    }
  }

  /* Visually hidden, but announced. Backs the "loading" state for screen
     readers that do not surface aria-busy on their own. */
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     9. Environment adaptations
     ═══════════════════════════════════════════════════════════════════════════ */
  @media (prefers-reduced-motion: reduce) {
    .base {
      transition-duration: 1ms;
    }
    .base:active,
    .base.is-active {
      transform: none;
    }
    .spinner {
      animation-duration: 1.6s;
    }
  }

  /* Windows High Contrast / forced colours: hand control back to the OS palette
     but keep the affordances that carry meaning. */
  @media (forced-colors: active) {
    .base {
      border-color: ButtonBorder;
    }
    .base:focus-visible,
    .base.is-focus {
      outline-color: Highlight;
    }
    :host([disabled]) .base,
    :host(:disabled) .base {
      color: GrayText;
      border-color: GrayText;
      opacity: 1;
    }
    .spinner {
      border-color: GrayText;
      border-block-start-color: CanvasText;
    }
  }
`;
