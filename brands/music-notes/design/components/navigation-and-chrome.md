# Navigation and chrome

The frame around every Music Notes page: page frame, app bar, side navigation (teacher, desktop), bottom navigation (learner, phone), the Try bar, breadcrumbs, links, skip link, tabs and the account menu. Chrome is quiet ink on `background`; it never uses `cursor`, `highlight`, `correct`, `incorrect`, `listening` or `milestone` except where a part below says so.

## Page chrome at a glance

| Context | Chrome |
|---|---|
| Learner pages (home, History, Statistics, skill map, settings), `lg` and up | Skip link → app bar (with top-level links) → page → footer |
| Learner pages, below `lg` | Skip link → app bar → page → footer → bottom nav |
| Trainer start | Skip link → app bar → breadcrumbs (Home › Intervals) → page. No bottom nav, so Start is the clear next step |
| **During a Try** (Question, feedback) | Skip link → **Try bar** only. No app bar links, no bottom nav, no side nav: nothing to hit by accident, nothing to read at distance |
| Try result | Skip link → app bar → page → footer |
| Teacher pages (`data-density="compact"`) | Skip link → app bar marked "Teacher" with class switcher → side nav (`lg` and up) or bottom sheet nav → page → footer |
| System pages | Skip link → app bar (wordmark only when signed out) → page → footer |

An app banner ([`mn-banner`](containers-and-primitives.md#banner--mn-banner)) may sit above the app bar on any page except a Try.

## Page — `.mn-page`

The page frame every blueprint fills.

- Anatomy: `<main class="mn-page" id="main">` holding `.mn-page__head` (with `.mn-page__title`, the one `h1`, an optional `.mn-register-mark` and page actions), `.mn-page__feedback` (the feedback slot for `role="alert"` errors and `role="status"` notes; empty at first paint), and `.mn-page__main` (the blueprint's regions).
- Width: learner pages centre a single column; teacher pages fill the workspace beside the side nav. Inset `density-inset`; region gap `space-8` (Junior and Stand larger through `density-gap`).
- A page under a sticky bar sets `scroll-padding-block-start` to the bar's height, so focus never lands underneath it.

## App bar — `.mn-app-bar`

- Anatomy: `.mn-app-bar__wordmark` ("Music Notes" in words, links home), primary links (`lg` and up: Home, History, Statistics, Skill map), `.mn-app-bar__actions` (settings icon button, account menu).
- Tokens: `background`, `foreground`, `border` (bottom rule at `border-width-thin`), `layer-sticky`.
- Landmark: `<header>` with the links in `<nav aria-label="Main">`.
- The wordmark is "Music Notes" in words. No other brand marks.

## Side nav — `.mn-side-nav`

Teacher pages, `lg` and up: Classes, Students, Assignments, Results.

- Each `.mn-side-nav__item` is a link at `button-min-target` (compact lowers it, never below 24 CSS px).
- Current page: `aria-current="page"`, bold label and a `muted` fill across the whole item (never a side stripe, never `cursor`).
- Below `lg` it moves into a `start` sheet ([overlays.md](overlays.md#sheet--mn-sheet)).

## Bottom nav — `.mn-bottom-nav`

Learner pages below `lg`: up to four destinations, icon and word (Home, History, Statistics, Skill map). Each `.mn-bottom-nav__item` is at `button-min-target`; `aria-current="page"` with a bold label and a `foreground` underline at `border-width-heavy` under the word (never a side stripe, never `cursor`). Hidden during a Try.

## Try bar — `.mn-try-bar`

The only chrome during a Try: what you are doing, how far you are, how you are answering, and the way out.

- Anatomy (one row, wraps into two below `md`):
  - `.mn-try-bar__trainer`: Trainer and Level in words ("Intervals · Level 2").
  - `.mn-try-bar__count`: "Question 3 of 10" with the number in `numeral-lg`; it wraps an [`mn-try-progress`](progress-widgets.md#try-progress--mn-try-progress).
  - `.mn-try-bar__status`: the current input status (an `mn-mic-chip` or `mn-midi-status` in its compact form), or nothing for buttons.
  - `.mn-try-bar__end`: "Stop for now" (`.mn-button--ghost`). Activating it stops the Try at once, with no confirmation dialog, and shows the stopped Try result (`mn-try-result`, `data-state="stopped"`, focus on its grade heading); the Attempt is saved as abandoned with no penalty and no guilt copy. Under Junior it is always visible.
- Tokens: `background`, `foreground`, `border` bottom rule, `layer-sticky`. The current Question number never uses `cursor` here (the cursor belongs to the plate).
- Stand: larger through `type-numeral-lg-size` and `type-label-size`; the trainer text drops to the Level only ("Level 2") so the row stays one line; "Stop for now" stays a button (never a pedal key).
- Junior: the timer is not shown in the bar unless turned on.
- Accessibility: `<header>` with `aria-label="Try"`; the count is `aria-live="polite"` and changes once per Question.

## Breadcrumbs — `.mn-breadcrumbs`

`<nav aria-label="Breadcrumb">` with an ordered list; the last item has `aria-current="page"` ([APG Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/)). Use on Trainer start ("Home › Intervals"), Attempt detail and teacher student detail ("Class 4B › Maya"). Below `md` show only a back link to the parent.

## Link — `.mn-link`

Underlined text in `foreground` (never `cursor`; cyan is the learner's position, not a link). Hover thickens the underline at `border-width-thick`. External links say so in words.

## Skip link — `.mn-skip-link`

First focusable element on every page: "Skip to main content" (on a Try: "Skip to the Question"). Visually hidden until focused, then shown on `surface-card` at `layer-skip-link`.

## Tabs — `.mn-tabs`

Switch views of one object: Statistics (Accuracy · Time · Weakest), a student's detail (Assignments · Attempts · Statistics).

- Anatomy: `.mn-tabs__list` (`role="tablist"`), `.mn-tabs__tab` buttons (`role="tab"`), `.mn-tabs__panel` regions (`role="tabpanel"`).
- Selected: `aria-selected="true"`, bold label and a `border-width-heavy` underline in `foreground`.
- Keyboard ([APG Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)): Left/Right move and select, Home/End jump, Tab moves into the panel.
- Never on a Try screen.

## Account menu — `.mn-account-menu`

The signed-in person: avatar initials and name; menu items Settings, Switch learner (a family account), Teacher view (teachers), Sign out.

- [APG Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) built on [`mn-menu`](overlays.md#menu--mn-menu); switching learner uses `menuitemradio` with a check icon and bold name for the current learner.
- Hidden during a Try.

## Footer — `.mn-footer`

The last thing on learner, teacher and system pages: where to get help and what Music Notes promises. **Never on Try screens** (Question, feedback): nothing to hit by accident, nothing to read at distance.

- Anatomy: `<footer class="mn-footer">` (the `contentinfo` landmark when it is a child of `body`) with `.mn-footer__links` (a list: Help, Privacy, Accessibility statement, Licences; each an `.mn-link` at `button-min-target`; external ones say "(opens in a new tab)" and carry the external icon) and `.mn-footer__note`: "Music is engraved in Bravura by Steinberg, used under the SIL Open Font License 1.1. What the microphone hears stays on this device: nothing is recorded or uploaded."
- The Licences page (P-07) carries the full SIL OFL notice for Bravura; the footer only names it.
- No consent banner sits beside it: Music Notes keeps no non-essential storage, analytics or audio upload.
- Tokens: `background` / `foreground`; top rule `border` at `border-width-thin`; text `body-sm`; note in `muted-foreground` at `layout-measure`; padding `space-6` and `density-inset`.
- Junior: links that leave Music Notes pass the [grown-up check](overlays.md#grown-up-check--mn-grown-up-gate) first; Privacy has a version written for children. Stand: not shown (Try screens), and on other pages no change.
- Never print: the print stylesheet drops it ([print.md](../foundations/print.md)).

## Accessibility summary

- Landmarks: `header`, `nav` (labelled), `main`, optional `aside`, `footer` (`.mn-footer`, not on Try screens).
- One `h1` per page: the page title, not the wordmark. On a Question screen the `h1` is visually hidden ("Intervals, Question 3") and the prompt is the visible heading.
- Every navigation target meets the current `button-min-target`.

## Agent recipe

1. Pick the context row in the table above.
2. Learner pages: app bar plus bottom nav below `lg`. Try screens: the Try bar only. Teacher: app bar, side nav, compact density.
3. Mark the current page with `aria-current="page"`.
4. Never put navigation, settings or the account menu on a Try screen.
