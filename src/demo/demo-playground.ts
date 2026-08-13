import { LitElement, html, nothing, type TemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import '../index.js';
import type {
  ButtonShape,
  ButtonSize,
  ButtonTone,
  ButtonVariant,
} from '../components/button/ds-button.types.js';

const ICONS = [
  '',
  'fa-solid fa-circle-plus',
  'fa-solid fa-check',
  'fa-solid fa-trash',
  'fa-solid fa-cloud-arrow-up',
  'fa-solid fa-gear',
  'fa-solid fa-magnifying-glass',
  'fa-regular fa-star',
  'fa-brands fa-github',
];

/**
 * Live property explorer. Mirrors its own state into a copyable markup snippet
 * so the demo doubles as documentation.
 *
 * Light DOM, like <demo-matrix> — see the note there.
 */
@customElement('demo-playground')
export class DemoPlayground extends LitElement {
  @state() private variant: ButtonVariant = 'fill';
  @state() private tone: ButtonTone = 'primary';
  @state() private size: ButtonSize = 'medium';
  @state() private shape: ButtonShape = 'rounded';
  @state() private icon = 'fa-solid fa-circle-plus';
  @state() private trailingIcon = '';
  @state() private text = 'Text';
  @state() private caret = false;
  @state() private disabled = false;
  @state() private loading = false;
  @state() private fullWidth = false;

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  override render(): TemplateResult {
    const iconOnly = this.text.trim() === '';

    return html`
      <div class="controls">
        ${this.select('Variant', ['fill', 'soft', 'outline', 'ghost'], this.variant, (v) => (this.variant = v as ButtonVariant))}
        ${this.select('Tone', ['primary', 'pulse', 'success', 'danger', 'neutral'], this.tone, (v) => (this.tone = v as ButtonTone))}
        ${this.select('Size', ['small', 'medium', 'large'], this.size, (v) => (this.size = v as ButtonSize))}
        ${this.select('Shape', ['square', 'rounded', 'pill', 'circle'], this.shape, (v) => (this.shape = v as ButtonShape))}
        ${this.select('Icon', ICONS, this.icon, (v) => (this.icon = v), (v) => v.replace(/^fa-\w+ fa-/, '') || 'none')}
        ${this.select('Trailing icon', ICONS, this.trailingIcon, (v) => (this.trailingIcon = v), (v) => v.replace(/^fa-\w+ fa-/, '') || 'none')}

        <label class="field">
          <span>Label</span>
          <input
            type="text"
            .value=${this.text}
            placeholder="(empty = icon only)"
            @input=${(e: Event) => (this.text = (e.target as HTMLInputElement).value)}
          />
        </label>

        <div class="field">
          <span>Flags</span>
          <div class="checks">
            ${this.check('caret', this.caret, (v) => (this.caret = v))}
            ${this.check('disabled', this.disabled, (v) => (this.disabled = v))}
            ${this.check('loading', this.loading, (v) => (this.loading = v))}
            ${this.check('full-width', this.fullWidth, (v) => (this.fullWidth = v))}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="snippet">
          <pre><code>${this.snippet(iconOnly)}</code></pre>
          <div class="snippet__preview">
            <ds-button
              variant=${this.variant}
              tone=${this.tone}
              size=${this.size}
              shape=${this.shape}
              icon=${ifDefined(this.icon || undefined)}
              trailing-icon=${ifDefined(this.trailingIcon || undefined)}
              ?caret=${this.caret}
              ?disabled=${this.disabled}
              ?loading=${this.loading}
              ?full-width=${this.fullWidth}
              label=${ifDefined(iconOnly ? 'Action' : undefined)}
            >
              ${iconOnly ? nothing : this.text}
            </ds-button>
          </div>
        </div>
      </div>
    `;
  }

  // ── control helpers ───────────────────────────────────────────────────────

  private select(
    label: string,
    options: readonly string[],
    current: string,
    onChange: (value: string) => void,
    format: (value: string) => string = (v) => v,
  ): TemplateResult {
    return html`
      <label class="field">
        <span>${label}</span>
        <select @change=${(e: Event) => onChange((e.target as HTMLSelectElement).value)}>
          ${options.map(
            (o) => html`<option value=${o} ?selected=${o === current}>${format(o)}</option>`,
          )}
        </select>
      </label>
    `;
  }

  private check(
    label: string,
    checked: boolean,
    onChange: (value: boolean) => void,
  ): TemplateResult {
    return html`
      <label class="check">
        <input
          type="checkbox"
          .checked=${checked}
          @change=${(e: Event) => onChange((e.target as HTMLInputElement).checked)}
        />
        ${label}
      </label>
    `;
  }

  /** Renders the current configuration as the markup a consumer would write. */
  private snippet(iconOnly: boolean): string {
    const attrs: string[] = [];
    if (this.variant !== 'fill') attrs.push(`variant="${this.variant}"`);
    if (this.tone !== 'primary') attrs.push(`tone="${this.tone}"`);
    if (this.size !== 'medium') attrs.push(`size="${this.size}"`);
    if (this.shape !== 'rounded') attrs.push(`shape="${this.shape}"`);
    if (this.icon) attrs.push(`icon="${this.icon}"`);
    if (this.trailingIcon) attrs.push(`trailing-icon="${this.trailingIcon}"`);
    if (iconOnly) attrs.push('label="Action"');
    if (this.caret) attrs.push('caret');
    if (this.disabled) attrs.push('disabled');
    if (this.loading) attrs.push('loading');
    if (this.fullWidth) attrs.push('full-width');

    const body = iconOnly ? '' : this.text;

    if (attrs.length === 0) return `<ds-button>${body}</ds-button>`;
    if (attrs.length <= 2) return `<ds-button ${attrs.join(' ')}>${body}</ds-button>`;

    return `<ds-button\n  ${attrs.join('\n  ')}\n>${body}</ds-button>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'demo-playground': DemoPlayground;
  }
}
