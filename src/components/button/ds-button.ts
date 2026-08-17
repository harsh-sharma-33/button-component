import { LitElement, html, nothing, type TemplateResult } from "lit";
import { customElement, property } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { ifDefined } from "lit/directives/if-defined.js";

import type {
  ButtonShape,
  ButtonSize,
  ButtonTone,
  ButtonType,
  ButtonVariant,
} from "./ds-button.types.js";

@customElement("ds-button")
export class DsButton extends LitElement {
  override createRenderRoot() {
    return this;
  }

  // ── Appearance ────────────────────────────────────────────
  @property({ reflect: true }) variant: ButtonVariant = "fill";
  @property({ reflect: true }) tone: ButtonTone = "primary";
  @property({ reflect: true }) size: ButtonSize = "medium";
  @property({ reflect: true }) shape: ButtonShape = "rounded";
  @property({ type: Boolean, reflect: true, attribute: "full-width" })
  fullWidth = false;
  @property({ type: Boolean, reflect: true, attribute: "icon-only" })
  iconOnly = false;

  // ── Content ───────────────────────────────────────────────
  @property() text = "";
  @property() icon?: string;
  @property({ attribute: "trailing-icon" }) trailingIcon?: string;
  @property() label?: string;
  @property({ type: Boolean, reflect: true }) caret = false;

  // ── State ─────────────────────────────────────────────────
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) loading = false;
  @property({ attribute: "loading-label" }) loadingLabel = "Loading";

  // ── Behaviour ─────────────────────────────────────────────
  @property() type: ButtonType = "button";
  @property() href?: string;
  @property() target?: string;
  @property() rel?: string;

  // --- Test ------------------------------------------------

  @property({ type: String, attribute: "extra-class" }) extraClass = "";

  // ── Rendering ─────────────────────────────────────────────
  override render(): TemplateResult {
    const classes = {
      "ds-button": true,
      [`ds-button_is-size-${this.size}`]: true,
      [`ds-button_is-variant-${this.variant}`]: true,
      [`ds-button_is-tone-${this.tone}`]: true,
      [`ds-button_is-shape-${this.shape}`]: true,
      "ds-button_is-full-width": this.fullWidth,
      "ds-button_is-icon-only": this.iconOnly,
      "ds-button_is-disabled": this.disabled,
      "ds-button_is-loading": this.loading,
      [this.extraClass]: this.extraClass !== "",
    };

    const content = this.renderContent();

    if (this.href) {
      const rel =
        this.rel ??
        (this.target === "_blank" ? "noreferrer noopener" : undefined);
      return html`
        <a
          class=${classMap(classes)}
          href=${ifDefined(this.disabled ? undefined : this.href)}
          target=${ifDefined(this.target)}
          rel=${ifDefined(rel)}
          tabindex=${this.disabled ? -1 : 0}
          aria-label=${ifDefined(this.label)}
          aria-disabled=${ifDefined(this.disabled ? "true" : undefined)}
          @click=${this.handleClick}
          >${content}</a
        >
      `;
    }

    return html`
      <button
        class=${classMap(classes)}
        @mouseenter=${this.handleHover}
        type=${this.type}
        ?disabled=${this.disabled}
        aria-label=${ifDefined(this.label)}
        aria-busy=${ifDefined(this.loading ? "true" : undefined)}
        @click=${this.handleClick}
      >
        ${content}
      </button>
    `;
  }

  private renderContent(): TemplateResult {
    return html`
      ${this.loading
        ? html`<span class="ds-button__spinner" aria-hidden="true"></span>`
        : this.icon
          ? html`<i
              class="ds-button__icon ${this.icon}"
              aria-hidden="true"
            ></i>`
          : nothing}
      ${this.text
        ? html`<span class="ds-button__label">${this.text}</span>`
        : nothing}
      ${this.trailingIcon
        ? html`<i
            class="ds-button__icon ${this.trailingIcon}"
            aria-hidden="true"
          ></i>`
        : nothing}
      ${this.caret
        ? html`<i
            class="ds-button__icon fa-solid fa-caret-down"
            aria-hidden="true"
          ></i>`
        : nothing}
      ${this.loading
        ? html`<span class="ds-button__sr-only">${this.loadingLabel}</span>`
        : nothing}
    `;
  }

  // ── Events ────────────────────────────────────────────────
  private handleClick(e: MouseEvent): void {
    e.stopPropagation();

    if (this.disabled || this.loading) {
      e.preventDefault();
      return;
    }
    console.log("inside");
    this.dispatchEvent(new Event("click", { bubbles: true }));
  }
  private handleHover(e: MouseEvent): void {
    e.stopPropagation();
    this.dispatchEvent(
      new CustomEvent("ds-hover", {
        bubbles: true,
        detail: { message: "hovered" },
      }),
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "ds-button": DsButton;
  }
}
