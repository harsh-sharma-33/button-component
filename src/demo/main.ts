/**
 * Demo page bootstrap. None of this ships with the component — it wires up the
 * behavioural examples on the page so they exercise the real public API.
 */
// Registers Font Awesome's @font-face declarations on the document. The
// component ships the icon *rules* but deliberately not the font binaries.
import '@fortawesome/fontawesome-free/css/all.css';

import '../styles/tokens.css';
import './demo.css';

import '../index.js';
import './demo-matrix.js';
import './demo-playground.js';

import type { DsButton } from '../index.js';

const $ = <T extends Element = Element>(selector: string): T | null =>
  document.querySelector<T>(selector);

// ── Theme toggle ────────────────────────────────────────────────────────────
// Flipping one attribute on <html> re-themes every button on the page, because
// the tones resolve through system tokens rather than being baked in.
{
  const toggle = $<DsButton>('#theme-toggle');
  const root = document.documentElement;

  const apply = (theme: 'dark' | 'light'): void => {
    root.setAttribute('data-theme', theme);
    if (!toggle) return;
    const next = theme === 'dark' ? 'light' : 'dark';
    toggle.textContent = `${next[0].toUpperCase()}${next.slice(1)} theme`;
    toggle.icon = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  };

  // Honour ?theme= first (shareable links and screenshot tooling), then whatever
  // the document already declares.
  const requested = new URLSearchParams(location.search).get('theme');
  const initial =
    requested === 'light' || requested === 'dark'
      ? requested
      : root.getAttribute('data-theme') === 'light'
        ? 'light'
        : 'dark';

  apply(initial);
  toggle?.addEventListener('click', () => {
    apply(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });
}

// ── Async loading cycle ─────────────────────────────────────────────────────
{
  const button = $<DsButton>('#async-demo');
  const log = $('#async-log');

  button?.addEventListener('click', () => {
    if (button.loading) return;
    button.loading = true;
    if (log) log.textContent = 'Saving…';

    window.setTimeout(() => {
      button.loading = false;
      if (log) {
        log.textContent = `Saved at ${new Date().toLocaleTimeString()}. Focus stayed on the button throughout.`;
      }
    }, 1600);
  });
}

// ── Form participation ──────────────────────────────────────────────────────
{
  const form = $<HTMLFormElement>('#demo-form');
  const log = $('#form-log');

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (log) log.textContent = `submit fired — name="${String(data.get('name') ?? '')}"`;
  });

  form?.addEventListener('reset', () => {
    if (log) log.textContent = 'reset fired — the form cleared.';
  });
}

// ── Toggle button ───────────────────────────────────────────────────────────
{
  const button = $<DsButton>('#toggle-demo');
  const log = $('#toggle-log');

  button?.addEventListener('click', () => {
    const next = !button.pressed;
    button.pressed = next;
    button.variant = next ? 'fill' : 'outline';
    button.icon = next ? 'fa-solid fa-bookmark' : 'fa-regular fa-bookmark';
    if (log) log.textContent = `aria-pressed="${next}"`;
  });

  // The starting state is declared in the markup as pressed="false", so there is
  // nothing to initialise here.
  if (log) log.textContent = `aria-pressed="${String(button?.pressed ?? false)}"`;
}
