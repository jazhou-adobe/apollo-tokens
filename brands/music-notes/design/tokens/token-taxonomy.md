# Token taxonomy

Music Notes tokens are design decisions with names, values, types, descriptions, and theme behaviour. They follow Design Tokens Community Group (DTCG) concepts: every token has a `$value`, a `$type`, and a `$description`, so agents never infer purpose from a group name or a raw value ([theme-token-architecture-sources.md](../research/theme-token-architecture-sources.md), DTCG Format Module 2025.10). The tiers are primitive → semantic → component, as in Spectrum and Atlassian ([mature-design-system-references.md](../research/mature-design-system-references.md)). [`brief.md`](../brief.md) outranks this file.

Sources:

- [tokens.json](tokens.json): the source of truth.
- [themes.css](themes.css): runtime CSS variables. `validation/validate-design-system.mjs` fails if it drifts from `tokens.json`.
- [tailwind-theme.css](tailwind-theme.css): the Tailwind v4 `@theme` bridge.

## Direction: Engraver's Proof

The core is a music engraver's print proof in three inks on warm off-white proof stock. Each ink has **one** job and is never decoration.

| Ink | Role | Job |
|---|---|---|
| Key black | `foreground`, `score-foreground`, `primary` | Notation and type. Primary actions are ink too, so cyan and yellow stay free for their jobs. |
| Cyan | `cursor` | Where the learner is now: the current note, bar, beat or Question. The focus `ring` is ink, not cyan, so the musical cursor never doubles as keyboard focus. |
| Yellow | `highlight` | The teacher's highlighter: a fill behind what to look at or fix. Never a line, never the only signal; ink on it holds 4.5:1 (text) and 7:1 (notation). |

Two more state inks sit beside the proof inks, each with one job and always with a mark or a word: **blue-teal** `correct` and **vermilion** `incorrect` (a colour-blind-distinct pair, never red with green), and **process magenta** `listening` (mic or MIDI is live). `milestone` (ultramarine) appears only on rare celebrations.

Crop marks and register marks are the only ornament; they frame cards and section openings (`border-width-thin`, `border` role). UI type is Instrument Sans; notation is Bravura. The dark theme is the same proof on a light table at night: the stock goes deep, key black becomes the light ink, cyan and yellow keep their jobs.

### Faces

| Token | Family | Loaded by | Weights |
|---|---|---|---|
| `font-sans`, `font-display` | **Instrument Sans** (Google Fonts) | `app/fonts.ts`: `next/font/google` `Instrument_Sans`, `variable: '--font-instrument-sans'` | 400, 600, 700 (variable 400–700). Ships `tnum`, so numerals use `font-variant-numeric: tabular-nums`. |
| `font-mono` | **IBM Plex Mono** (Google Fonts) | `app/fonts.ts`: `next/font/google` `IBM_Plex_Mono`, `weight: ['400', '600']`, `variable: '--font-ibm-plex-mono'` | 400, 600. Timings (ms offsets), MIDI device IDs, codes. |
| `font-music` | **Bravura** (SMuFL, SIL OFL 1.1) | `app/fonts.ts`: `next/font/local`, `variable: '--font-bravura'` (self-hosted) | Notation only. Worlds never override it. |

`font-weight-regular` 400, `font-weight-bold` 600, `font-weight-heavy` 700 (Instrument Sans's heaviest; never on mono text).

## Layers

| Group in `tokens.json` | CSS variable | Purpose |
|---|---|---|
| `primitive.color` | not exported | Named raw colours (proof stock, plate, key black, cyan, yellow, blue-teal, vermilion, magenta, ultramarine, ochre, crimson, and the night set). Token authors use them; screens never do. |
| `primitive.space` / `radius` / `borderWidth` / `font` / `fontWeight` / `motion` / `easing` / `opacity` | `--mn-space-4`, `--mn-radius-md`, `--mn-border-width-heavy`, `--mn-font-music`, `--mn-font-weight-heavy`, `--mn-motion-flash`, `--mn-easing-standard`, `--mn-opacity-ghost` | Shared rails. Space `1`–`16`; radius `sm`, `md`, `lg`, `pill` (nearly square: engraved plates); border width `thin`, `thick`, `heavy`. Durations: `fast`, `standard`, `panel` (dialogs, sheets, popovers), `flash` (the one-off answer-mark acknowledgement), `pulse` (skeletons, the listening breath), `stagger`. Easing values are DTCG `cubicBezier` arrays exported as `cubic-bezier()`: `standard`, `enter`, `exit`, `linear`, `drawer`. There is no overshoot curve: the core stays calm (a world's signature may overshoot inside its own stylesheet). |
| `semantic.color.<role>` | `--mn-<role>` | The 55 roles components consume. Typed `color`, described, aliased to the Light value. |
| `typography.<name>` | `--mn-type-<name>-size`, `-line-height`, `-weight`, `-family` | `display`, `heading-lg`, `heading-md`, `body-lg`, `body`, `body-sm`, `label`, `code`, and the tabular numeral scale `numeral-xl` (the Try grade and big counts), `numeral-lg` (Question n of m, tempo), `numeral-md` (row numerals). DTCG `typography` composite. |
| `density.<name>` | `--mn-density-<name>` | `inset`, `gap`, `control-padding-block`, `control-padding-inline`, `row-height`. |
| `elevation.<name>` | `--mn-elevation-<name>` | `raised` (one tight contact shadow: a proof sheet on the table) and `overlay`. DTCG `shadow`, coloured by the `shadow` role. |
| `layout.<name>` | `--mn-layout-<name>` | `sidebar-width`, `content-max`, `measure`, `try-max` (the Try column: staff, keypad and piano read as one plate), `thumbnail-width`, `thumbnail-height`. |
| `layer.<name>` | `--mn-layer-<name>` | `raised` 10 (sticky answer tray), `sticky` 20 (app bars, Try header), `dropdown` 30, `overlay` 40, `popover` 50, `toast` 60, `tooltip` 70, `skip-link` 80. Native `<dialog>` with `showModal()` and `[popover]` render in the top layer above every z-index. |
| `breakpoint.<name>` | literal in media queries and Tailwind `--breakpoint-*` | `md` 48rem (keypad beside the staff), `lg` 64rem (sidebar beside content). |
| `component.<name>` | `--mn-<name>` | `button-min-target` (2.75rem, 44 CSS px), `control-size-sm` and `control-size-lg` (0.75 and 1.25 × the target), `focus-ring-width`, `focus-ring-offset`, `staff-space` (the gap between two staff lines: the staff size scale; a staff is 4 × `staff-space` tall and Bravura is set at 4 × `staff-space`), `keypad-key-size`, `piano-key-width` (one white key; black keys derive from it), `tap-pad-size`, `meter-height`, `progress-track-height`, `chart-height`, `icon-size`, `avatar-size-sm|md|lg`, `overlay-dialog-width`, `overlay-sheet-width`, `overlay-popover-width`, `overlay-tooltip-width`, `overlay-menu-width`, and the motion contracts `press-scale`, `enter-scale`, `enter-offset`. |
| `knobs.<knob>` | `--mn-<name>` under `:root[data-knob="<knob>"]` | The Junior and Stand size knobs (below). |
| `densityModes.compact` | `--mn-<name>` under `[data-density="compact"]` | Teacher pages only (below). |

The validator fails if any component, density, layer, or elevation token is exported but never consumed by the preview, so a value cannot be re-hard-coded beside its token.

## Naming rules

- Lowercase, ASCII, kebab-case.
- Purpose-oriented, not value-oriented.
- Glossary words where a role is domain-specific (`score`, `staff-line`, `cursor`, `highlight`, `listening`, `keypad-key-size`), never hues.

Good: `cursor`, `staff-space`, `piano-key-width`, `surface-tray`. Avoid: `cyan-ink`, `yellow-500`, `proof-paper-bg`.

## Required semantic roles (55)

Every theme, every world, and every world colour option defines all of them.

- **Base (23):** `background`, `foreground`, `surface-card`, `surface-card-foreground`, `surface-panel`, `surface-panel-foreground`, `surface-shelf`, `surface-shelf-foreground`, `surface-tray`, `surface-tray-foreground`, `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `destructive`, `destructive-foreground`, `border`, `input`, `ring`.
- **Status (6):** `success`, `success-foreground`, `warning`, `warning-foreground`, `info`, `info-foreground`.
- **Music Notes (19):** `score`, `score-foreground` (the reading plate and notation ink), `staff-line`, `cursor`, `cursor-foreground`, `highlight`, `highlight-foreground`, `correct`, `correct-foreground`, `incorrect`, `incorrect-foreground` (distinct from `destructive`), `listening`, `listening-foreground`, `milestone`, `milestone-foreground`, `key-white`, `key-white-foreground`, `key-black`, `key-black-foreground`.
- **Utility (7):** `shadow` (decorative elevation only), `scrim` (modal backdrop; text never sits on it), `chart-1` … `chart-5` (categorical series; charts also label every series).

Each role's `$description` in `tokens.json` says what it is for and which contrast rule applies.

### Core palette

| Role | `music-notes-light` | `music-notes-dark` |
|---|---|---|
| `background` | #f4f0e6 | #111317 |
| `foreground` | #16161a | #ece7da |
| `surface-card` / `-foreground` | #fbf9f3 / #16161a | #191c21 / #ece7da |
| `surface-panel` / `-foreground` | #ebe6da / #16161a | #20242a / #ece7da |
| `surface-shelf` / `-foreground` | #e4e3dc / #16161a | #252a31 / #ece7da |
| `surface-tray` / `-foreground` | #f8f5ee / #16161a | #15171b / #ece7da |
| `primary` / `-foreground` | #16161a / #fbf9f3 | #ece7da / #111317 |
| `secondary` / `-foreground` | #fbf9f3 / #16161a | #20242a / #ece7da |
| `muted` / `-foreground` | #ebe7dd / #4f4c46 | #20242a / #aaa69c |
| `accent` / `-foreground` | #dceef2 / #16161a | #16343d / #ece7da |
| `destructive` / `-foreground` | #a01c2c / #ffffff | #ff8a9e / #111317 |
| `border` | #77736b | #7c8088 |
| `input` | #fffdf8 | #15171b |
| `ring` | #16161a | #ece7da |
| `success` / `-foreground` | #0a5560 / #ffffff | #8fe0c4 / #111317 |
| `warning` / `-foreground` | #f5dc5a / #16161a | #f3d55a / #111317 |
| `info` / `-foreground` | #2a4a6e / #ffffff | #9dbbe0 / #111317 |
| `score` / `-foreground` | #fffdf8 / #111114 | #14161a / #f1ece0 |
| `staff-line` | #55534e | #8d8b85 |
| `cursor` / `-foreground` | #00799a / #ffffff | #3cbfe8 / #0b1216 |
| `highlight` / `-foreground` | #f8e36a / #16161a | #4d3d00 / #f1ece0 |
| `correct` / `-foreground` | #0a5560 / #ffffff | #8fe0c4 / #111317 |
| `incorrect` / `-foreground` | #b13d0e / #ffffff | #ff9a63 / #111317 |
| `listening` / `-foreground` | #b5308a / #ffffff | #dc72c0 / #111317 |
| `milestone` / `-foreground` | #33409a / #ffffff | #a6b0ff / #111317 |
| `key-white` / `-foreground` | #fffdf8 / #16161a | #ece7da / #16161a |
| `key-black` / `-foreground` | #16161a / #f4f0e6 | #0b0c0e / #ece7da |
| `shadow` | #16161a2b | #00000066 |
| `scrim` | #16161aa6 | #000000b3 |
| `chart-1` … `chart-5` | #00799a, #b13d0e, #33409a, #b5308a, #7a5a00 | #3cbfe8, #ff9a63, #a6b0ff, #dc72c0, #d8b64a |

In Dark the highlighter turns deep amber: a bright yellow fill could not carry light notation at 7:1, so the yellow keeps its job by changing value, not hue family. `correct` and `success` share the blue-teal ink (a right answer is the product's main success); `incorrect` is vermilion and `destructive` crimson, so a wrong answer never reads as a destructive action.

**Colour-blind check.** `correct` and `incorrect` were checked with Machado et al. (2009) full-severity simulation (CIELAB distance): Light ΔE 88 normal, 68 deuteranopia, 52 protanopia, 94 tritanopia; Dark ΔE 75, 45, 34, 83. They also differ in value, and are always paired with a ✓ / ✗ mark and text ([theme-token-architecture-sources.md](../research/theme-token-architecture-sources.md)).

## Themes and knobs

`tokens.json` → `themes.<name>` holds a full typed colour set per theme plus optional `overrides` for non-colour tokens. `themes.css` has one block per theme keyed by `html[data-theme="<name>"]`; the Light block also matches `:root`.

| Theme | What changes |
|---|---|
| `music-notes-light` (default) | Engraver's Proof: key black, cyan and yellow on warm off-white proof stock; the reading plate (`score`) is the brightest stock. |
| `music-notes-dark` | The proof on a light table at night: deep stock, light ink (`score-foreground` on `score` at 7:1 and above), cyan lifted, the highlighter deep amber under light ink. No size changes: themes are palettes only. |

**Knobs** live in `tokens.json` → `knobs.<knob>` (`selector`, `rootSelector`, typed `overrides`). They are size only and palette-independent, so they work in every theme and world. One knob at a time, set as `data-knob` on `<html>`; `themes.css` emits `:root[data-knob="<knob>"], [data-knob="<knob>"]`. The `:root` form outranks a world's theme block, so a world's type overrides cannot undo a knob. Each knob redeclares `control-size-sm` and `control-size-lg` so their `calc()` resolves against the knob's target.

| Knob | Overrides (base → knob) |
|---|---|
| **Junior** `[data-knob="junior"]`: younger learners, 7–12. Fewer choices per screen and warmer copy are component and content rules; the tokens make it bigger. | `button-min-target` 2.75 → 3.5rem (56 CSS px), `keypad-key-size` 3.5 → 4.5rem, `piano-key-width` 2.75 → 3.5rem, `tap-pad-size` 8 → 10rem, `staff-space` 0.75 → 1rem, `density-inset` 1.25 → 1.75rem, `density-gap` 1 → 1.25rem, `type-body-size` 1 → 1.125rem, `type-heading-lg-size` 1.75 → 2rem; also `density-row-height` 3 → 3.5rem. |
| **Stand** `[data-knob="stand"]`: the device on a music stand at 60–90 cm, both hands on the instrument. Hands-free input (MIDI, mic, pedal keys) comes first; nothing needs a precise touch mid-Try. | `button-min-target` 2.75 → 4rem (64 CSS px), `keypad-key-size` 3.5 → 5rem, `tap-pad-size` 8 → 12rem, `staff-space` 0.75 → 1.5rem (2 × base: a 96 CSS px staff), `type-body-size` 1 → 1.25rem, `type-label-size` 0.875 → 1.125rem, `type-numeral-xl-size` 4.5 → 7rem, `type-numeral-lg-size` 2.5 → 3.5rem; also `type-numeral-md-size` 1.5 → 2rem, `density-inset` 1.25 → 1.5rem, `density-gap` 1 → 1.25rem, `density-row-height` 3 → 3.75rem. |

The staff scales with text in both knobs (Flach et al. 2016: larger staves help; coloured staff lines do not), so `staff-line` is never recoloured as an aid.

**Density:** `densityModes.compact` (`[data-density="compact"]`) belongs to **teacher pages** only (class roster, student detail, assignment builder). It lowers padding, gaps, row height, body size, and `button-min-target` (2rem, so `control-size-sm` is 24 CSS px, exactly the floor). It is never used in a Try or on a learner page.

Themes must not:

- Remove a foreground pair.
- Fork component anatomy.
- Use a different selector contract.
- Replace semantic roles with raw values in reusable examples.
- Make any state colour-only.
- Recolour staff lines or lower notation contrast.

## Seeded worlds

A seeded world is a complete alternative skin over the same anatomy: palette, faces, shape, depth, texture, and one signature interaction. Notation stays Bravura and full contrast, and the reading plate (`score`) stays a quiet, opaque, high-contrast plane in every world. No gradient text, decorative glass, glow, scanlines, noise grain, or neon-on-black reading surfaces. Worlds are browsable at `/worlds` once registered. The one world in Phase 3 is `music-notes-pop-up-score`.

Each world is two files in [`worlds/`](worlds/):

| File | Holds |
|---|---|
| `worlds/<slug>.json` | `label`, `order`, `$description` (the idea), `signature`, `colorScheme`, a full typed `color` set for all 55 roles, typed and described `overrides`, `palette` (`label` naming the default colours), and `palettes`: exactly three alternative colour options, each with `id`, `label`, `colorScheme`, and a full 55-role `color` set. The last is `original`. |
| `worlds/<slug>.css` | One `html[data-theme="music-notes-<slug>"]` block with every role and override, one `html[data-theme="music-notes-<slug>"][data-palette="<id>"]` block per palette, then the world's skin rules, keyframes, and textures. |

The theme value is `music-notes-<slug>`. The validator loads every world it finds and applies all theme gates unchanged (roles, CSS parity, overrides, contrast including the 7:1 notation gate), plus world-only rules:

- **Four colour options:** the default in the theme block (the review's recommended colours) and exactly three `palettes`: two alternatives, then `original` (the world's first colours). Each option is a complete colour set that clears every contrast gate on its own.
- **Overrides** are limited to type, shape, and depth: `font-sans`, `font-display`, `font-mono`, `font-weight-*`, `type-*-family|size|line-height|weight`, `radius-*`, `border-width-*`, `elevation-*`. Never `font-music`. Motion, density, spacing, layout, and component sizes stay system-wide, so reduced motion, the Junior and Stand knobs, compact density, the staff scale, and the target floors cannot be bypassed.
- **Scope:** every selector starts with `html[data-theme="music-notes-<slug>"]`; `--mn-*` tokens are set only in the theme block and only when the JSON documents them; no `@import`, `@font-face`, or `@layer`.
- **Palette blocks** may set only `color-scheme`, the 55 roles, and the world's own `--<slug>-*` helpers. Skins take every decorative colour from roles or those helpers, so a palette recolours textures and signatures too.
- **Collisions:** `@keyframes` names start with `<slug>-` and `@property` names with `--<slug>-`.
- **Motion:** animations and transitions use `--mn-motion-*` durations (which collapse to 1ms under reduced motion) or sit inside `@media (prefers-reduced-motion: no-preference)`; `infinite` is rejected.
- **Style bans:** `background-clip: text` (gradient text) and `backdrop-filter` (decorative glass) fail in every stylesheet, worlds included.
- **Intensity budget:** a world keeps every component but spends its material at three levels. *Identity* (page edges, the hero, one signature) carries the full material; *function* (buttons, inputs, keypads, menus, dialogs, navigation, charts) keeps the world's shape, type, and boundaries with restrained material; *reading and writing* (the staff and reading plate, prose, explanations, form fields, numerals being read) stays a quiet, opaque, stable plane. Textures never sit behind notation or text a learner reads, and the inks keep their single jobs: a world may restyle `cursor` or `highlight`, never repurpose them.

World stylesheets are unlayered (like `themes.css`), so skins win over the layered component styles without raising specificity. The knobs' `:root[data-knob]` selectors outrank a world's `html[data-theme]` block.

### How to add a world

1. Create `tokens/worlds/<slug>.json` and `tokens/worlds/<slug>.css` as above.
2. If it needs a new face, add one `next/font` call in [`app/fonts.ts`](../app/fonts.ts) with `preload: false` and `variable: '--font-<family>'`, append it to `worldFontVariables`, and reference `var(--font-<family>)` from the world's `font-sans`, `font-display`, `font-mono` or `type-*-family` overrides (never `font-music`).
3. Import the stylesheet in [`app/globals.css`](../app/globals.css), below the comment that marks the world imports: `@import '../tokens/worlds/<slug>.css';`
4. Register the JSON in [`preview/themes.ts`](../preview/themes.ts): one `import` line and one `['<slug>', <name>],` entry in `WORLD_FILES`. The theme menu, colour menu, pre-paint script, `/worlds`, and `/overview` all follow.
5. Run `npm run validate`.

## Accessibility gates (enforced)

`tokens.json` → `contrast` lists the documented pairs; the validator measures them in every theme, world, and colour option with the WCAG relative-luminance formula and truncates, never rounds up ([WCAG 2.2 SC 1.4.3, 1.4.11](../research/theme-token-architecture-sources.md)).

- **Text, 4.5:1** (`contrast.text`): every `<role>` / `<role>-foreground` pair (and `foreground` on `background`), `foreground` on `input`, and `muted-foreground` on `background`, every surface, and `muted`.
- **Notation, 7:1** (`contrast.notation`): `score-foreground` on `score`, `surface-card`, `background`, and `highlight`.
- **Non-text, 3:1** (`contrast.nonText`): `border` and `ring` against `background`, every surface, `score`, and `input`; `staff-line` against `score` and `surface-card`; `cursor`, `correct`, `incorrect`, and `listening` as boundaries against `surface-card` and `score`; `key-black` against `key-white`; `chart-1` … `chart-5` against `surface-card` and `surface-panel`.
- **Target size:** every `button-min-target` value (base, knobs, compact, any world) is at least 24 CSS px; the base is 44 CSS px; `control-size-*` stays at or above 24 CSS px at the smallest target; Junior and Stand `button-min-target` are at least 56 CSS px and Stand's `staff-space` is at least 2 × the base ([WCAG 2.2 SC 2.5.8](../research/theme-token-architecture-sources.md)).
- **Knobs:** every token on the Junior and Stand lists in the brief is overridden and larger than the base.
- **Reduced motion:** the `prefers-reduced-motion: reduce` block collapses every `motion` duration to 1ms.
- **State never by colour alone:** right and wrong carry a ✓ / ✗ mark, a notehead or ring change, and the right answer in text; the cursor is a bar or ring shape; listening carries an icon and the word; the highlighter always sits under an ink mark.

### Measured minimums (core themes)

Measured from `tokens.json` with the WCAG formula, truncated to two decimals.

| Gate | Minimum | `music-notes-light` | `music-notes-dark` |
|---|---|---|---|
| Text: `<role>` / `<role>-foreground` pairs | 4.5 | 4.99 (`cursor-foreground` on `cursor`) | 6.38 (`listening-foreground` on `listening`) |
| Text: `foreground` on `input` | 4.5 | 17.75 | 14.53 |
| Text: `muted-foreground` on background, surfaces, `muted` | 4.5 | 6.64 (on `surface-shelf`) | 5.94 (on `surface-shelf`) |
| Notation: `score-foreground` on `score`, `surface-card`, `background`, `highlight` | 7 | 14.52 (on `highlight`) | 8.98 (on `highlight`) |
| Non-text: `border` | 3 | 3.66 (on `surface-shelf`) | 3.64 (on `surface-shelf`) |
| Non-text: `ring` | 3 | 14.02 (on `surface-shelf`) | 11.69 (on `surface-shelf`) |
| Non-text: `staff-line` | 3 | 7.29 (on `surface-card`) | 5.01 (on `surface-card`) |
| Non-text: `cursor`, `correct`, `incorrect`, `listening` | 3 | 4.74 (`cursor` on `surface-card`) | 5.86 (`listening` on `surface-card`) |
| Non-text: `key-black` on `key-white` | 3 | 17.75 | 15.84 |
| Non-text: `chart-1` … `chart-5` | 3 | 4.01 (`chart-1` on `surface-panel`) | 5.35 (`chart-4` on `surface-panel`) |

## Raw-value guardrail

Raw hex and colour functions, `px`/`rem`/`em`/`ms` lengths and durations, unitless font-weight, line-height, opacity, letter-spacing, and z-index, literal shadows, easing keywords and curves (`ease-out`, `linear`, `cubic-bezier()`, `steps()`), off-token media-query breakpoints, Tailwind arbitrary values (`p-[13px]`), Tailwind palette utilities (`bg-blue-500`), and Tailwind `z-*` utilities are allowed only in `tokens/`. Everything else, including the preview CSS and TSX and the docs (no hex in Markdown outside `tokens/` and `research/`), uses tokens. Notation glyph sizes derive from `--mn-staff-space`, never a literal.

## Tailwind compatibility

`tailwind-theme.css` resets Tailwind's default colours, radii, shadows, text sizes, and breakpoints, then maps the Music Notes variables with `@theme inline`. Only semantic utilities exist (`bg-surface-card`, `text-muted-foreground`, `border-border`, `bg-cursor`, `bg-highlight`, `text-score-foreground`, `border-staff-line`, `bg-correct`, `rounded-md`, `shadow-raised`, `text-body`, `text-numeral-xl`, `font-music`), and spacing utilities run on `--mn-space-1`. Tailwind v3 apps can map the same `--mn-*` variables in `theme.extend`.
