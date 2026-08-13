import { LitElement, html, nothing, type TemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import '../index.js';
import type {
  ButtonPreviewState,
  ButtonShape,
  ButtonSize,
  ButtonTone,
  ButtonVariant,
} from '../components/button/ds-button.types.js';

const VARIANTS: ButtonVariant[] = ['fill', 'soft', 'outline', 'ghost'];
const TONES: ButtonTone[] = ['primary', 'pulse', 'success', 'danger', 'neutral'];
const SIZES: ButtonSize[] = ['small', 'medium', 'large'];
const SHAPES: ButtonShape[] = ['square', 'rounded', 'pill', 'circle'];

type Content = 'label' | 'text' | 'icon';

const CONTENTS: Array<{ id: Content; label: string }> = [
  { id: 'label', label: 'icon + text + caret' },
  { id: 'text', label: 'text only' },
  { id: 'icon', label: 'icon only' },
];

/**
 * Column definitions. `preview` pins a visual state that would otherwise need a
 * live pointer or focus, which is what makes a printable matrix possible.
 */
const STATES: Array<{
  label: string;
  preview?: ButtonPreviewState;
  disabled?: boolean;
  loading?: boolean;
}> = [
  { label: 'default' },
  { label: 'hover', preview: 'hover' },
  { label: 'press', preview: 'active' },
  { label: 'focus', preview: 'focus' },
  { label: 'deactivated', disabled: true },
  { label: 'loading', loading: true },
];

/**
 * The reference state matrix, driven by a small control panel so that every
 * size / shape / content combination is reachable without rendering hundreds of
 * tables at once.
 *
 * Renders into the light DOM: this is page furniture, and it should be styled by
 * the page's own stylesheet rather than carrying a shadow root of its own.
 */
@customElement('demo-matrix')
export class DemoMatrix extends LitElement {
  @state() private size: ButtonSize = 'medium';
  @state() private shape: ButtonShape = 'rounded';
  @state() private content: Content = 'label';

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  override render(): TemplateResult {
    return html`
      <div class="controls">
        ${this.renderSelect('Size', SIZES, this.size, (v) => (this.size = v as ButtonSize))}
        ${this.renderSelect('Shape', SHAPES, this.shape, (v) => (this.shape = v as ButtonShape))}
        <label class="field">
          <span>Content</span>
          <select
            @change=${(e: Event) =>
              (this.content = (e.target as HTMLSelectElement).value as Content)}
          >
            ${CONTENTS.map(
              (c) => html`<option value=${c.id} ?selected=${c.id === this.content}>
                ${c.label}
              </option>`,
            )}
          </select>
        </label>
      </div>

      <div class="stack">
        ${VARIANTS.map((variant) => this.renderTable(variant))}
      </div>
    `;
  }

  private renderSelect(
    label: string,
    options: readonly string[],
    current: string,
    onChange: (value: string) => void,
  ): TemplateResult {
    return html`
      <label class="field">
        <span>${label}</span>
        <select @change=${(e: Event) => onChange((e.target as HTMLSelectElement).value)}>
          ${options.map(
            (o) => html`<option value=${o} ?selected=${o === current}>${o}</option>`,
          )}
        </select>
      </label>
    `;
  }

  private renderTable(variant: ButtonVariant): TemplateResult {
    const contentLabel = CONTENTS.find((c) => c.id === this.content)?.label ?? '';

    return html`
      <div class="card matrix__scroll">
        <table class="matrix">
          <caption>
            Size=${this.size}, Variant=${variant}, Content=${contentLabel},
            Shape=${this.shape}
          </caption>
          <thead>
            <tr>
              <td></td>
              ${STATES.map((s) => html`<th scope="col">${s.label}</th>`)}
            </tr>
          </thead>
          <tbody>
            ${TONES.map(
              (tone) => html`
                <tr>
                  <th scope="row">${tone}</th>
                  ${STATES.map((s) => html`<td>${this.renderButton(variant, tone, s)}</td>`)}
                </tr>
              `,
            )}
          </tbody>
        </table>
      </div>
    `;
  }

  private renderButton(
    variant: ButtonVariant,
    tone: ButtonTone,
    state: (typeof STATES)[number],
  ): TemplateResult {
    const iconOnly = this.content === 'icon';

    return html`
      <ds-button
        variant=${variant}
        tone=${tone}
        size=${this.size}
        shape=${this.shape}
        icon=${ifDefined(this.content === 'text' ? undefined : 'fa-solid fa-circle-plus')}
        ?caret=${this.content === 'label'}
        ?disabled=${state.disabled ?? false}
        ?loading=${state.loading ?? false}
        preview-state=${ifDefined(state.preview)}
        label=${ifDefined(iconOnly ? 'Add item' : undefined)}
      >
        ${iconOnly ? nothing : 'Text'}
      </ds-button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'demo-matrix': DemoMatrix;
  }
}
