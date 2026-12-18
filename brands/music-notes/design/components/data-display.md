# Data display

Tables, list rows, badges, progress bars, numerals, avatars, skeletons and empty states: the generic components that summarise records on learner and teacher pages. Music Notes-specific records (Attempt rows, Try results, the practice week, charts, the skill map) are in [progress-widgets.md](progress-widgets.md); teacher records in [teacher-widgets.md](teacher-widgets.md).

Rules: tokens only; state never by colour alone; numbers in tabular numerals with their labels; compact density only on teacher pages.

## Table — `.mn-table`

Results by Interval name, slowest notes, a student's Attempts, the teacher's results.

- Anatomy: `<table class="mn-table">` with a `<caption>` (visible, or visually hidden when the heading above says the same), `<thead>` with `scope="col"`, row headers with `scope="row"` where a row names a thing ("minor 3rd", "Level 2").
- Numbers right-aligned in `numeral-md` with the unit in the column header ("Right (of asked)", "Time (s)").

| Property | Token |
|---|---|
| Fill / text | `surface-card` / `surface-card-foreground` |
| Rules | `border` at `border-width-thin` |
| Header row | `muted` / `muted-foreground` |
| Row height | `density-row-height` (compact lowers it) |

- Wide tables sit in `.mn-table__scroll`: a focusable region with `role="region"`, `aria-label` and `tabindex="0"`; the page never scrolls sideways.
- Sortable headers are buttons with `aria-sort` ([APG Table](https://www.w3.org/WAI/ARIA/apg/patterns/table/)). Teacher tables never sort students by grade or accuracy (no ranking; [teacher-widgets.md](teacher-widgets.md)).
- Every chart has a table with the same numbers.

### Row selection and the bulk tray

Teacher roster and results: select students, then Assign…, Move to class… or Remove from class….

- Anatomy: a first column `.mn-table__select` (`th` in the header, `td` in rows) holding an `.mn-checkbox` with a visually hidden label ("Select Maya Chen"; the header's "Select all 5 students"). A selected row carries `data-state="selected"`: the tick, a `muted` fill across the row and a heavier name (never colour alone).
- Select all goes mixed (`indeterminate`, `aria-checked="mixed"`, a bar instead of a tick) when some rows are chosen.
- When at least one row is selected a sticky [`mn-tray`](containers-and-primitives.md#tray--mn-tray) appears under the table: `.mn-tray__label` says "3 selected" (`role="status"`, with the names for screen readers), `.mn-tray__actions` holds the bulk actions (destructive last, with an ellipsis when it opens a dialog) and Clear selection.
- Bulk actions confirm in a dialog that names how many and who; the result is one toast with Undo.
- Selection never ranks or sorts by grade; it survives sorting and searching, and clears after a bulk action succeeds.
- Tokens: select cell `button-min-target` wide; selected row `muted`; tray as in containers.
- Not on learner pages; not under Junior or Stand.
- Print drops the select column and the tray ([print.md](../foundations/print.md)).

## List row — `.mn-list-row`

A generic row: settings links, MIDI devices, a learner's assignments.

- Anatomy: `.mn-list-row__lead` (icon, emblem or avatar), `.mn-list-row__text` (primary text and `.mn-list-row__meta` secondary text in `body-sm`, `muted-foreground`), `.mn-list-row__trail` (value or action).
- The whole row is one link when it opens something; trailing actions are separate buttons with their own names.
- Height at least `button-min-target`; boundary `border` between rows.

## Badge — `.mn-badge`

A short status word with an icon: "AMEB Grade 3", "Abandoned", "Assigned", "Due Friday", "Illustrative", "New".

- Tone through `data-tone`, each kept to its role's one job: `outline` (unsettled: "Draft", "Not started"), `info`, `success` ("Done", "Sent"), `warning` ("Past due date" on teacher pages only), `listening` ("Listening" in input status only), `milestone` ("First A" on a milestone only). None is the neutral badge on `muted`.
- Always a word plus an icon; never colour alone; `label` type; `radius-pill`.
- Never reward badges ("Streak", "XP", "Champion"); never `correct`/`incorrect` badges for whole Attempts (grades carry that).

## Progress — `.mn-progress`

Progress through a known task outside a Try: loading sounds, an onboarding step count, an assignment's completion for one student.

- `role="progressbar"` with `aria-valuenow`, `aria-valuemax` and `aria-valuetext` in words ("2 of 3 Tries done").
- Track `muted`, fill `foreground`, height `progress-track-height`. The numerals beside it carry the value.
- Progress through a Try is [`mn-try-progress`](progress-widgets.md#try-progress--mn-try-progress); progress over time is a chart, never a progress bar.

## Numeral — `.mn-numeral`

A standalone number with its label: practice minutes, Tries this week, accuracy.

- `data-size="xl|lg|md"` → `type-numeral-xl-*`, `type-numeral-lg-*`, `type-numeral-md-*`; tabular lining figures; `foreground`.
- Always beside its label in words; never coloured by itself.

## Stat — `.mn-stat`

A labelled numeral in a summary row: "Practice this week 42 minutes", "Tries 6", "Average grade B".

- Anatomy: `.mn-stat__label` (`label` type, `muted-foreground`), `.mn-stat__value` (an `.mn-numeral` with its unit).
- Stats sit in a row with `density-gap`; at most four in a row; they wrap below `md`.
- Stand: not used mid-Try.

## Legend — `.mn-legend`

Names the series of a chart: each `.mn-legend__key` shows the series' marker shape and dash next to its name in words. Never colour swatches alone.

## Disclosure — `.mn-disclosure`

"Show data table", "How is the grade worked out?", "Show all Questions".

- A `<details>`/`<summary>` or a button with `aria-expanded` and `aria-controls`; the summary has a chevron icon and words that say what opens.
- Tokens: `foreground` text, `border` rule, focus `ring`.
- Print: always printed open, the summary words heading the content, no chevron ([print.md](../foundations/print.md)).

## Avatar — `.mn-avatar`

Initials on `surface-panel` with a ring from `chart-1` … `chart-5` by a stable hash. Sizes `data-size="sm|md|lg"` → `avatar-size-sm|md|lg`. Decorative beside the name (`aria-hidden`). No photos ([imagery.md](../foundations/imagery.md#avatars)).

## Skeleton — `.mn-skeleton`

Loading placeholder in the final layout's shape on `muted`: rows, a chart box at `chart-height`, a staff box four `staff-space`s tall. The region has `aria-busy="true"` and a visible text label ("Loading your History…"). The pulse runs three times on `motion-pulse` and stops under reduced motion.

## Empty state — `.mn-empty-state`

- Anatomy: optional `.mn-empty-state__mark` (one engraved emblem, `aria-hidden`), `.mn-empty-state__title` (what is missing), `.mn-empty-state__body` (one sentence on why it matters), `.mn-empty-state__action` (one button).
- Dashed `border` at `border-width-thin` on `surface-card`, `radius-md`.
- Copy examples:
  - No Attempts: "No Tries yet. Your History fills in as you practise." Action: "Choose a Trainer".
  - Not enough for Statistics: "Finish a Try at any Level to see Statistics here."
  - Teacher, no students: "No students in Class 4B yet. Share the class code so they can join." Action: "Show class code".
  - Teacher, no assignments: "No assignments yet." Action: "New assignment".

## Print header — `.mn-print-header`

What is printed, whose it is and when, at the top of a printed report: a Try result, an Attempt detail, a results table, a student report (P-08). Hidden on screen; shown only by `@media print` ([print.md](../foundations/print.md)).

- Anatomy: `.mn-print-header__title` ("Results by Interval name", `heading-lg`) and `.mn-print-header__meta` ("Alex Rivera · Intervals, Level 2 · printed Fri 12 Mar", `body-sm`), over a `border-width-thick` rule in ink.
- One per printed report, first in the printed content. It never names another learner on a learner's report, and fixture data says "(example data)".
- Junior: the learner's first name only. Stand: no change (printing is never mid-Try).

## Agent recipe

1. Every number has a label and a unit; tables carry the numbers behind every chart.
2. Badges are words with icons; no reward badges.
3. Show loading (skeleton), empty (empty state) and error (alert) for every data region.
4. Label illustrative data "(example data)".
5. Reports that people print get a print header; see [print.md](../foundations/print.md).
