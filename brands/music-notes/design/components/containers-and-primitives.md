# Containers and primitives

Component docs capture parts, states, behaviour and accessibility, following Open UI and the WAI-ARIA Authoring Practices. Token names are the `--mn-` CSS variables generated from [`tokens/tokens.json`](../tokens/tokens.json); tables name them without the prefix.

## Conventions for every `mn-*` component

- **Classes.** Block `mn-<component>`; parts `mn-<component>__<part>`; variants `mn-<component>--<variant>`. The full list is the [Class index](../agent-contract/screen-generation-rules.md#class-index); never invent a class outside it.
- **State** lives on ARIA attributes (`aria-pressed`, `aria-checked`, `aria-current`, `aria-selected`, `aria-disabled`, `aria-busy`, `aria-invalid`) or `data-state`; result on `data-result`; tone on `data-tone`; size on `data-size`. Never on a class.
- **Tokens only**: no raw hex, lengths, durations or z-index values outside `tokens/`.
- **Focus**: `ring` at `focus-ring-width`, offset `focus-ring-offset`, on every interactive part.
- **Never colour alone**: every state has a mark, a shape or words ([accessibility.md](../foundations/accessibility.md#right-and-wrong-without-colour)).
- **No side-stripe accents**: tone is carried on the whole perimeter or the whole shape, never a coloured bar on one edge.
- **Inputs accepted**: every component that takes an answer lists its routes: **buttons** (pointer or touch on the on-screen control), **keyboard**, **piano** (on-screen piano), **MIDI**, **mic**, **tap**. Primitives below take no answers.
- **Knobs**: Junior and Stand change sizes through tokens; a component never checks the knob in script except where its doc says so (Stand layout order, Junior choice count).

## Card — `.mn-card`

One self-contained object: a Question, a Trainer tile's body, an Attempt detail, a student.

- Anatomy: `.mn-card__head` (heading, optional meta line, optional badge), `.mn-card__body`, optional `.mn-card__actions`. A card that frames a plate or a result may carry `.mn-crop-marks`.

| Property | Token |
|---|---|
| Fill / text | `surface-card` / `surface-card-foreground` |
| Boundary | `border` at `border-width-thin`; hover `border-width-thick` |
| Corners | `radius-md` |
| Inset / gap | `density-inset` / `density-gap` |
| Depth | none (flat proof sheet); `elevation-raised` only when sticky |

- States: default; hover (boundary thickens); focus-visible (ring, when the heading link stretches over the card); `aria-current="true"` when selected (heavy `foreground` boundary plus a check icon).
- Whole-card link: the heading's link stretches over the card, so the card is one tab stop.
- Junior: larger inset and gap through `density-*`. Stand: unchanged (cards are not used mid-Try except the Question card).
- Avoid: cards inside cards more than one level deep; crop marks on every card in a list.

## Crop marks — `.mn-crop-marks`

The proof's ornament: four L-shaped corner marks just outside a container.

- An empty `aria-hidden="true"` element placed as the first child of a card or panel; draws four corner marks with `foreground` rules at `border-width-thin`, each `space-3` long, offset `space-2` outside the corners.
- Use: the Question card, the Try result, a milestone, a sign-in panel. At most one per screen region.
- Junior: keeps them. Stand: keeps them on the Question card only. Worlds may restyle them as cut-paper edges.
- Carries no meaning; never signals state.

## Register mark — `.mn-register-mark`

A circle with a cross-hair at section openings: beside a page title or a shelf heading.

- Inline SVG at `icon-size` in `foreground`, `aria-hidden="true"`; one per section opening; never a bullet or a status.
- Stand hides it during a Try.

## Panel — `.mn-panel`

A major section or workspace: the Question area, a settings group, a teacher's student detail.

- Anatomy: `.mn-panel__head` (heading, optional description, optional toolbar), `.mn-panel__body`, optional `.mn-panel__foot`.

| Property | Token |
|---|---|
| Fill / text | `surface-panel` / `surface-panel-foreground` |
| Boundary | `border` |
| Corners | `radius-md` |
| Inset | `density-inset` |

## Shelf — `.mn-shelf`

A labelled collection: Trainer tiles, recent Attempts, students, assignments.

- Anatomy: `.mn-shelf__head` (heading with optional `.mn-register-mark`, optional filter or sort), `.mn-shelf__items` (a list), and an empty state when there are none.
- Tokens: `surface-shelf` / `surface-shelf-foreground`; gap `density-gap`.
- States: populated, loading (skeleton items), empty ([data-display.md](data-display.md#empty-state--mn-empty-state)).

## Tray — `.mn-tray`

Temporary tools or actions: keyboard shortcut hints, the assignment summary bar, the settings save bar.

- Anatomy: `.mn-tray__label`, `.mn-tray__actions` (compact action group), optional dismiss.
- Tokens: `surface-tray` / `surface-tray-foreground`, `border`; sticky trays use `layer-raised` and `elevation-raised`.
- Never holds permanent content or main navigation. Never covers the plate.

## Button — `.mn-button`

| Class | Use |
|---|---|
| `.mn-button` | The one main action in a region: "Start Try", "Next Question", "Save assignment" (`primary` / `primary-foreground`) |
| `.mn-button--secondary` | The alternative beside it: "Replay", "Change Level" (`secondary` / `secondary-foreground`) |
| `.mn-button--ghost` | No fill until hover or pressed: toolbars, row actions, Close |
| `.mn-button--destructive` | Removes something: "Delete assignment". Names the object, adds the cross icon (`destructive` / `destructive-foreground`) |

- Anatomy: optional `.mn-button__icon` (an `.mn-icon`), label, optional `.mn-kbd` shortcut cap.
- Sizes (`data-size`): default → `button-min-target`; `lg` → `control-size-lg`; `sm` → tighter padding, and a `control-size-sm` target only inside a `[data-density="compact"]` teacher region. On learner pages, under Junior and Stand, `sm` keeps `button-min-target`. Junior and Stand raise `button-min-target`, so every size grows with it; compact lowers it (never below 24 CSS px).
- Corners `radius-sm`; inner padding from `space-*`; label `label` type.
- States: default; hover (underline as well as colour); focus-visible; pressed (`press-scale` on `motion-fast`); disabled (`aria-disabled="true"` with a reason linked by `aria-describedby`); busy (`aria-busy="true"` and "Saving…" text).
- Toggle buttons use `aria-pressed` with a fixed label and a check icon when pressed.
- `cursor`, `highlight`, `correct`, `incorrect`, `listening` and `milestone` are never button fills; answer keys are keypad keys, not buttons ([answer-widgets.md](answer-widgets.md)).
- Keyboard: Enter and Space activate on release ([APG Button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)).
- Stand: the primary Try action ("Next Question") also answers to pedal keys; see [accessibility.md](../foundations/accessibility.md#keyboard-and-focus).

## Icon button — `.mn-icon-button`

A square button at the current target size with one `.mn-icon` and an `aria-label` naming what it acts on ("Replay the notes", "More actions for Maya", "Close"). Paired with a tooltip repeating the name. Uses the button's ghost tokens. Never used for an answer or a primary Try action. `data-size="sm"` shrinks it to `control-size-sm` only inside a compact teacher region; everywhere else it stays at `button-min-target`.

## Icon — `.mn-icon`

An inline SVG at `icon-size` drawn in `currentColor`. Decorative icons are `aria-hidden`; an icon is never the only label of a state. The ✓ and ✗ result glyphs are icons used by result marks.

## Alert — `.mn-alert`

An inline message in the page feedback slot.

- Anatomy: `.mn-alert__mark` (icon disc in the tone colour), `.mn-alert__body` (title, message, optional action).
- Tone through `data-tone`: `success`, `warning`, `destructive`; none is the neutral `info` tone. Tone is a thick border (`border-width-thick`) on every edge plus the mark; body on `surface-card`.
- Role: `role="alert"` only for blocking errors; `role="status"` otherwise.
- Copy: what happened, what still works, what to do. "We couldn't load piano sounds. You can still answer with the buttons. Try again."
- A wrong answer is **not** an alert. Use the feedback panel.

## Banner — `.mn-banner`

A page-wide notice about the app, not the page: "A new version of Music Notes is ready", "Sync is paused", a service notice from the school. Page problems go in an alert in the page feedback slot; confirmations go in a toast.

- Anatomy: `.mn-banner` (full width, above the app bar) with `.mn-banner__mark` (tone icon disc), `.mn-banner__body` (`.mn-banner__title` and one sentence), optional `.mn-banner__actions` ("Reload now"), and `.mn-banner__dismiss` (icon button "Dismiss: A new version of Music Notes is ready").
- Tone through `data-tone`: `warning`, `destructive`; none is the neutral `info` tone. Tone is a `border-width-thick` boundary on every edge plus the mark and words, never colour alone, never a side stripe.
- **User-dismissed, never timed**: it stays until the person dismisses it or the condition ends (back online). Dismissing moves focus to the next sensible place (the page heading).
- **Never during a Try.** A banner that arrives while a Question is on screen waits for the Try result. At most one banner at a time; the newer replaces the older.
- A banner that appears after load is announced: its container is `role="status"` and rendered empty first.
- No consent banner: Music Notes keeps no non-essential storage, analytics or audio upload.
- Tokens: `surface-panel` / `surface-panel-foreground`; tone `info`, `warning` or `destructive` with its foreground on the mark; padding `space-3` and `density-inset`; title `label` type, body `body-sm`.
- Junior: the same words, one sentence; a reload action asks nothing of the child beyond one tap. Stand: never shown on a Try screen; elsewhere no change.

## Divider — `.mn-divider`

A thin rule in `border` at `border-width-thin`. `<hr>` inside a card or panel. Prefer spacing first; never a side stripe; never a staff-like set of lines.

## Spinner — `.mn-spinner`

The busy icon beside visible words ("Loading piano sounds…"). Rotates on `easing-linear` at `motion-pulse`, stops under reduced motion while the words stay. Inside a button use `aria-busy`. Never on the plate during a Try; whole pages use skeletons.

## Visually hidden — `.mn-visually-hidden`

Text for assistive technology only: full unit words ("milliseconds"), plate descriptions, "(opens in a new tab)". Never hides a focusable control.

## Agent recipe

1. Pick the blueprint, then containers: panel for the workspace, cards for objects, shelves for collections, trays for temporary tools.
2. One primary button per region; at most one crop-marked container per region.
3. Use the foreground of the surface underneath.
4. Add loading, empty and error states for every container that holds data.
5. Check focus, targets in Junior and Stand, and non-colour cues.
