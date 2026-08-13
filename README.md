# `<ds-button>`

A dynamic, reusable button component built with **Lit + TypeScript**, bundled with
**Vite**, styled entirely through **CSS custom properties**, using **Font Awesome 6**
and the **Gudea** typeface.

```bash
npm install
npm run dev      # demo + documentation site
npm run check    # typecheck, behaviour checks, contrast audit
npm run build    # production demo build
npm run build:lib # distributable ES module
```

`index.html` is the deliverable to review: it demonstrates every variant, tone,
size, shape and state, plus theming, accessibility and real-world usage patterns.

---

## The API at a glance

```html
<ds-button
  variant="fill"          <!-- fill | soft | outline | ghost           -->
  tone="primary"          <!-- primary | pulse | success | danger | neutral -->
  size="medium"           <!-- small | medium | large                  -->
  shape="rounded"         <!-- square | rounded | pill | circle         -->
  icon="fa-solid fa-circle-plus"
  caret
>Text</ds-button>
```

| Axis | Values | Notes |
| --- | --- | --- |
| `variant` | `fill` `soft` `outline` `ghost` | Visual emphasis |
| `tone` | `primary` `pulse` `success` `danger` `neutral` | Semantic intent |
| `size` | `small` `medium` `large` | Metrics only — never colour |
| `shape` | `square` `rounded` `pill` `circle` | `circle` also forces a 1:1 ratio |
| state | `disabled` `loading` + `:hover` `:active` `:focus-visible` | |

Also: `icon`, `trailing-icon`, `caret`, `label`, `icon-only`, `full-width`,
`type`, `href`/`target`/`rel`/`download`, `pressed`, `expanded`, `loading-label`.
Slots: default (label), `prefix`, `suffix`. Parts: `base`, `label`, `icon`,
`spinner`, `caret`. The full table lives in the demo page under **API**.

### Why `variant` and `tone` are separate

The brief suggested one list — `primary | secondary | outline | ghost`. That list
conflates two independent ideas: *how loud* a button is and *what it means*. Fusing
them means "a quiet danger button" has no name, and every new intent multiplies the
variant list. Splitting them makes any tone renderable at any emphasis — 20
combinations from 9 values — and adding a tone costs two CSS custom properties and
zero new code.

---

## Styling architecture

The brief's core constraint was that the CSS be *"flexible, adaptive, and easily
customizable from outside the component without requiring changes to its internal
implementation."* That drove three decisions.

### 1. A three-tier token cascade

Nothing inside the shadow root paints with a literal value. Every declaration reads
a private `--_x`, and every `--_x` resolves through:

```
--_bg: var(--ds-button-bg,               ← tier 2: consumer override, always wins
           var(--ds-color-primary,        ← tier 1: system theme token
               #0069ad))                  ← tier 3: literal fallback
```

So a consumer restyles the button globally, per subtree, or per instance — and the
component still renders correctly with no theme stylesheet loaded at all.

```css
:root                  { --ds-color-primary: #6d28d9; }  /* whole system      */
.sidebar               { --ds-button-radius: 0; }        /* one subtree       */
ds-button.cta          { --ds-button-bg: #b45309; }      /* one instance      */
ds-button.x::part(base){ background-image: …; }          /* the escape hatch  */
```

### 2. States are derived, not enumerated

Hover, press, border and focus-ring shades are computed from the tone's key colour
with `color-mix()`:

```css
--_bg-hover: color-mix(in oklab, var(--_hover-blend) var(--_hover-amount), var(--_bg));
```

Setting a single `--ds-button-bg` therefore re-derives a coherent set of states for
free — a consumer supplying a brand colour never has to hand-pick five shades. The
blend targets and amounts are themselves tokens, so the *derivation* is tunable
without touching the component.

### 3. Adaptive rather than hard-coded for one background

Quiet variants tint with alpha instead of assuming a page colour, so they composite
over whatever surface they land on. And `--ds-on-surface` — which flips with the
theme — is the colour a tone is shifted toward when it must read as *text* rather
than as a background. That one token is why `outline`, `soft` and `ghost` stay
legible in both light and dark without a second set of colours. `neutral` similarly
flips from a white chip to a dark one.

---

## Accessibility

- **Real semantics.** A native `<button>` — or `<a>` when given `href` — inside the
  shadow root. Enter/Space, the accessibility tree and `click` behaviour are the
  platform's, not a re-implementation.
- **Contrast.** All 160 variant × tone × state pairs across both themes meet WCAG
  2.1 AA (4.5:1); the tightest measures 4.50:1. The palette was *solved* for this,
  not eyeballed — see below.
- **Focus.** A keyboard-only two-part `:focus-visible` indicator: an outer ring for
  contrast against the page, plus the reference design's inner dashed keyline.
- **`loading` ≠ `disabled`.** A disabled button leaves the tab order. A loading one
  keeps focus — dropping a keyboard user to `<body>` because a request started is
  disorienting — and instead sets `aria-busy`, adds a hidden status label and blocks
  activation.
- **Icon-only naming.** `label` becomes `aria-label`, and an icon-only button with no
  accessible name logs a development warning rather than shipping unnamed.
- **Forms.** Form-associated: `type="submit"`/`"reset"` reach a light-DOM `<form>`
  across the shadow boundary, and `<fieldset disabled>` propagates automatically.
- **Environment.** Honours `prefers-reduced-motion` and `forced-colors`; `rem`
  metrics respect user font scaling; logical properties mirror correctly in RTL.

---

## Verification

`npm run check` runs three gates:

| Command | What it proves |
| --- | --- |
| `npm run typecheck` | `tsc --noEmit`, strict |
| `npm run check:behavior` | 29 assertions: event suppression, form participation, focus forwarding, ARIA wiring, icon-only inference |
| `npm run check:contrast` | 160 rendered combinations measured against WCAG AA |

These run as **pages in real Chrome** (`tools/`) rather than as unit tests, because
what they check — `color-mix()` output, computed styles, shadow-root focus — only
exists in a browser engine. The contrast audit reads back *painted pixels*, not
source tokens, and composites alpha over the real surface.

Both caught genuine bugs during development: the audit found that the `soft`
variant's hover and press tints dropped its label to 4.08:1, and the behaviour check
found that `slotchange` never fires for a slot that starts empty and stays empty —
so icon-only inference silently never ran.

---

## Project structure

```
src/
  components/button/
    ds-button.ts          component: rendering, a11y, form participation
    ds-button.styles.ts   the token cascade and all visual logic
    ds-button.types.ts    public type surface
  styles/
    tokens.css            tier-1 system tokens + light/dark themes
    fontawesome.ts        Font Awesome inside a shadow root
  demo/                   demo page only — not part of the component
plugins/
  fa-icon-rules.ts        strips @font-face so no webfonts land in the bundle
tools/
  contrast-audit.html     WCAG measurement harness
  behavior-check.html     behavioural assertions
  run-headless.mjs        runs either in headless Chrome, exits non-zero on FAIL
```

### Using it in an app

```js
import '@ds/button';                                  // registers <ds-button>
import '@ds/button/tokens.css';                       // optional: system theme
import '@fortawesome/fontawesome-free/css/all.css';   // needed for icon="…"
```

Tokens are shipped separately from the component so an application can theme the
system without a component forcing a stylesheet on it — and the button still
renders correctly with no theme loaded, thanks to the literal fallbacks.

### Font Awesome in a shadow root

A global `.fa-solid { … }` rule cannot style an `<i>` behind a shadow boundary, so
the icon rules have to be *adopted into* the component — Lit shares one
constructable stylesheet across every instance, so this costs one sheet, not one
per button.

Importing the stylesheet normally, though, drags its `@font-face` blocks along, and
in library mode Vite base64-inlines the referenced webfonts: the first library build
came out at **4.1 MB**. A small Vite plugin (`plugins/fa-icon-rules.ts`) strips
`@font-face` before the asset pipeline sees a single `url()`, leaving ~101 kB of
class rules (21 kB gzipped) and no binaries — **133 kB total, 29 kB gzipped**.

Font registration is then the application's job, which is where it belongs —
`@font-face` is document-scoped and ignored inside a shadow root anyway, and an app
using Font Awesome already loads it:

```js
import '@fortawesome/fontawesome-free/css/all.css'; // or the CDN <link>
```

Forget it and the component says so in development rather than rendering blank
boxes. Icons can also come through the `prefix` / `suffix` slots as any markup you
like, with no Font Awesome involvement at all.

---

## Notes and trade-offs

- **Palette.** The reference screenshots' blue (`#1e90d6`) and red (`#f0324b`) give
  3.49:1 and 3.99:1 against white text — below AA for a button label. Since the brief
  allowed choosing colours, the tones were solved for the *brightest* value whose
  lightened hover state still clears 4.5:1, landing on `#0069ad` and `#cc002f`. Same
  hue family, accessible by default; any consumer wanting the exact mock colours sets
  two custom properties.
- **`preview-state`.** A documented attribute that pins `hover`/`active`/`focus` for
  documentation and visual-regression capture. It is what makes a printable state
  matrix possible; it is not for production use.
- **`color-mix()`** is required for the derived states (Chrome 111+, Safari 16.2+,
  Firefox 113+). A pre-2023 target would need an explicit shade ramp per tone instead.
- **Not implemented:** submitter semantics for `name`/`value` on form submission.
  `ElementInternals` cannot register a custom element as a form *submitter*, so
  rather than half-implement it, the component forwards `submit`/`reset` and omits
  those attributes.
