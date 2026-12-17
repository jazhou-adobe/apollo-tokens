# Inputs

Fields, choices and pickers for Trainer start, settings, onboarding, sign-in and the teacher's assignment builder. Answers to Questions are **not** form inputs: they use [answer-widgets.md](answer-widgets.md), [audio-input-widgets.md](audio-input-widgets.md) and [notation-widgets.md](notation-widgets.md). All inputs here sit inside a field so label, hint and error are wired the same way everywhere.

## Which one to use

| The person is… | Use |
|---|---|
| Typing a short value (name, class code, search) | Input |
| Writing a note to a student | Textarea |
| Picking one from a long list (exam board, instrument, MIDI device) | Select |
| Picking from a list too long to scroll, by typing (a student, a class, an instrument with "Other") | Combobox |
| Narrowing a list on the page by name (roster, results) | Search field |
| Choosing a day (due date) or a span of days (History and results filters) | Date field and range |
| Setting the lowest and highest note a learner plays | Note range picker |
| Picking a few visible options (clef, Trainer filter, days of the week) | Chips |
| Picking one of a few options that must all be visible (theme: Light / Dark; knob: none / Junior / Stand) | Radio group |
| Turning a setting on or off ("Show note names", "Count-in", "Show timer") | Switch |
| Agreeing or ticking one item | Checkbox |
| Choosing a value on a range (staff size, metronome volume) | Slider |
| Choosing a number in steps (tempo ♩ = 60–100 in steps of 2, number of attempts) | Number stepper |
| Choosing a Level | Level picker ([progress-widgets.md](progress-widgets.md#level-picker--mn-level-picker)) |
| Choosing how to answer (buttons, piano, MIDI, mic, tap) | Input source ([audio-input-widgets.md](audio-input-widgets.md#input-source--mn-input-source)) |

## Field — `.mn-field`

- Anatomy: `.mn-field__label` (`label` type), optional `.mn-field__hint` (`body-sm`, `muted-foreground`), the control, `.mn-field__error`.
- The control's `aria-describedby` lists the hint and, when present, the error.
- Optional fields say "(optional)"; required ones are the default and are not starred.
- Error: `aria-invalid="true"` on the control, a `destructive` border at `border-width-thick`, the cross icon and a message naming the fix: "Enter a class code of 6 letters, for example KXPRMV." Errors appear on submit or blur, never on every keystroke (SC 3.3.1, 3.3.3).
- Gap between fields: `density-gap`. Junior raises it.

## Input — `.mn-input` and textarea — `.mn-textarea`

| Property | Token |
|---|---|
| Height | at least `button-min-target` |
| Boundary | `input` at `border-width-thin`; focus adds `ring` |
| Fill / text | `background` / `foreground` |
| Placeholder | `muted-foreground` (never the only label) |
| Corners | `radius-sm` |

- Numeric fields use `inputmode="numeric"`, not `type="number"` spin boxes.
- States: empty, focus, filled, invalid, disabled (with a reason), read-only.
- Class codes and share codes are set in `font-mono` (`code` type).

## Select — `.mn-select`

Native `<select>` styled with tokens (`input`, `background`, `foreground`, `ring`). Use for lists longer than about six options: exam board and grade, instrument, MIDI input device.

## Checkbox — `.mn-checkbox`, radio — `.mn-radio`, switch — `.mn-switch`

- The box, circle or track is at least 24 CSS px; the whole row (control + label) is the target at `button-min-target`.
- Checked state: a check mark, a dot or the thumb position, plus the label, never colour alone. Checked fill `primary` / `primary-foreground`; boundary `input`; focus `ring`.
- Switch: `role="switch"` with `aria-checked`; fixed label naming the setting; "On"/"Off" words beside it.
- Keyboard: Space toggles; radios move with arrows within a group ([APG Checkbox](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/), [APG Radio Group](https://www.w3.org/WAI/ARIA/apg/patterns/radio/), [APG Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)).
- Junior: rows grow with `button-min-target`; labels stay one line.

## Chip group — `.mn-chip-group` and chip — `.mn-chip`

Clef choice on Trainer start (treble, bass, alto, tenor), Trainer filters in History, days in an assignment.

- Anatomy: `.mn-chip-group` (`role="radiogroup"` for single-select, `role="group"` of toggle buttons for multi-select) with a visible group label; each `.mn-chip` has a word, an optional icon (a clef glyph in `font-music`) and, when selected, a check icon.
- Size: at least `button-min-target` tall; chips wrap, never scroll sideways.
- Tokens: unselected `surface-card` with `border`; selected takes a `border-width-heavy` `foreground` boundary, the check icon and bold label. `cursor` never marks a selected chip (cyan means "where you are now", not "chosen").
- Keyboard: single-select follows the radio group pattern; multi-select chips are buttons with `aria-pressed`.
- Junior: shows only the choices the Level offers.

## Slider — `.mn-slider`

Staff size in settings, metronome and piano volume.

- Native `<input type="range">` with a visible label and `.mn-slider__value` showing the value in words ("Staff size: large", "Volume 70%"); `aria-valuetext` repeats it.
- Track `muted`, filled part `foreground`, thumb `background` with a `foreground` boundary at `button-min-target` hit size; focus `ring`.
- Staff-size slider shows a live one-bar preview staff beside it.
- Junior and Stand: never the only way to set something mid-Try; sliders live on settings and Trainer start only. Arrow keys step; Page Up/Down step by ten.

## Number stepper — `.mn-number-stepper`

Tempo on Trainer start (♩ = 40–100), the number of attempts in an assignment.

- Anatomy: `.mn-number-stepper__decrement` and `.mn-number-stepper__increment` (icon buttons named "Slower, ♩ = 70" / "Faster, ♩ = 74"), `.mn-number-stepper__value` (an `.mn-input` with `inputmode="numeric"`, value in `numeral-md`, its unit in words).
- Pattern: [APG Spinbutton](https://www.w3.org/WAI/ARIA/apg/patterns/spinbutton/) on the value; Up/Down step, Page Up/Down step by ten, Home/End jump to the limits.
- Disabled step at a limit says why ("Slowest tempo for this Level").
- Junior: buttons at `button-min-target`; no typing required.

## Error summary — `.mn-error-summary`

The [GOV.UK error summary](https://design-system.service.gov.uk/components/error-summary/) at the top of any form with more than one field: the assignment builder, sign-in, onboarding, account and privacy. A single-field form focuses the field instead.

- Anatomy: `.mn-error-summary` (`role="alert"`, `tabindex="-1"`, labelled by its title) holding `.mn-error-summary__title` (an `h2`, "There is a problem", with the warning icon) and `.mn-error-summary__list`: one link per field error, in the order the fields appear, each with the same words as that field's `.mn-field__error`.
- On submit with errors it appears above the form and **takes focus**; activating a link moves focus to the field and scrolls its label into view. Each field keeps its inline error, and the page title gains "Error: " ([`form-submit`](controllers.json) controller).
- It never appears while typing or on blur, only on submit; it disappears on the next submit that passes.

| Property | Token |
|---|---|
| Boundary | `destructive` at `border-width-thick` on every edge (never a side stripe) |
| Fill / text | `surface-card` / `surface-card-foreground` |
| Title | `heading-md`, warning icon in `destructive` |
| Links | `foreground`, bold, underlined at `border-width-thin` (`border-width-thick` on hover) |
| Focus | `ring` at `focus-ring-width` |

- Never colour alone: the title words, the icon and the list say there is a problem.
- Junior: one error at a time is rare in Junior forms; the summary keeps the same words, one short sentence per line. Stand: not used (no forms on Try screens).
- Copy: name the fix: "Enter a number of Tries from 1 to 10.", never "Invalid input".

## Date field — `.mn-date-field`

The assignment due date and the date range on History and teacher results.

- Single date: an `.mn-field` with the class added; a native `<input type="date">` (`.mn-input .mn-date-field__input`) so every platform's own picker, keyboard entry and screen-reader support come for free; `.mn-date-field__words` under it says the date in words, the way a teacher writes it: "Due Fri 12 Mar". The words are in the input's `aria-describedby`.
- Range: a `<fieldset class="mn-date-field" data-range="true">` with a legend, `.mn-date-field__range` holding two fields (From, To), and the words "1 Mar to 14 Mar, 14 days". The To input's `min` is the From date; an end before the start shows the field error "Choose an end date on or after 14 Mar."
- States: empty ("No date chosen yet"), chosen, invalid (`aria-invalid`, a field error naming the fix), disabled with a reason.
- Tokens: the input tokens; the words in `body-sm` bold with the calendar icon; range gap `space-4`.
- Dates in words never use the year unless it is not the current one; never "3/12" alone (day-month order differs by country).
- Junior: not used (no learner sets dates). Stand: not used.

## Note range picker — `.mn-range-picker`

The learner's lowest and highest note (MuseScore "Range"; a MIDI keyboard's size): on onboarding, instrument settings, and Trainer start for Trainers that play or hear notes. It decides which notes Questions use; the instrument profile sets its defaults and limits.

- Anatomy: `<fieldset class="mn-range-picker">` with a legend; `.mn-range-picker__staff` holds a small [`mn-staff`](notation-widgets.md) with two whole notes (lowest, highest), named under each; `.mn-range-picker__ends` holds two `.mn-range-picker__end` steppers ([`mn-number-stepper`](#number-stepper--mn-number-stepper), one semitone a step, Page Up/Down an octave) whose value `.mn-range-picker__value` shows the note ("G3") and reads in words ("G 3"); `.mn-range-picker__listen` offers "Play your lowest and highest key" when MIDI is connected, with a `.mn-range-picker__status` line (`role="status"`).
- States on `data-state`: `choosing`, `listening-low` ("Play your lowest key."), `listening-high` ("Heard G2. Now play your highest key."), `heard` ("Your range is G2 to C7."). Listening draws the listen box in `listening` at `border-width-thick` with the MIDI icon and words; never colour alone. Without Web MIDI the box says "Choose your notes with the buttons above instead."; the steppers always work.
- A step is disabled at the instrument's limit or one semitone from the other end, with the reason linked.
- Tokens: staff tokens from notation-widgets; the value in `numeral-md`; listen box `surface-tray` with `border` (`listening` while listening).
- Inputs accepted: buttons, keyboard, MIDI. It sets a range; it never answers a Question.
- Junior: a grown-up sets up MIDI first ([`mn-grown-up-gate`](overlays.md#grown-up-check--mn-grown-up-gate)); note names are on. Stand: not shown mid-Try; set it on Trainer start.

## Search field — `.mn-search`

A variant of the input for narrowing a list on the page: the roster toolbar, the results filter, a long Trainer list.

- Anatomy: a visible label; `.mn-search__box` with `.mn-search__icon` (search icon, decorative), `<input type="search" class="mn-input mn-search__input">`, `.mn-search__clear` (icon button "Clear search", shown only when there is text); `.mn-search__count` (`role="status"`) says the result in words: "8 students", "4 students match “ma”"; `.mn-search__empty` replaces the list when nothing matches: "No students called “zz”. Check the spelling, or search by first name." with a Clear search button.
- Filters as you type (no submit), case-insensitive, matching any part of the name. Escape clears; Clear returns focus to the input. The count is in the input's `aria-describedby`.
- Tokens: the input tokens; icon in `muted-foreground`; count `body-sm` `muted-foreground`; empty line `border` dashed at `border-width-thin`.
- Never a search that hides the only way to see everything; the empty count says how many there are in total.
- Junior: not used on learner pages with fewer than a screenful. Stand: not used.

## Combobox — `.mn-combobox`

[APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) (editable, list autocomplete, manual selection) for lists too long for a select: students when assigning, classes in the class switcher, an instrument with "Other".

- Anatomy: `.mn-combobox` holds `.mn-combobox__input` (an `.mn-input` with `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`), `.mn-combobox__toggle` (icon button, `tabindex="-1"`, "Show all … options"), and `.mn-combobox__listbox` (`role="listbox"`) of `.mn-combobox__option` (`role="option"`, `aria-selected`); `.mn-combobox__empty` when nothing matches: "Nothing called “oboe”. Choose Other to type your own."
- Keyboard: Down opens and moves, Up moves (wraps), Enter chooses the active option, Escape closes and a second Escape clears, Tab leaves, Alt+Down opens without moving. Typing filters; a visually hidden status says how many options remain.
- Choosing "Other" reveals a text field ("Your instrument") under the combobox.
- States: closed, open, filtering, no match, chosen (check icon and bold label), invalid (field error).
- Tokens: input tokens; listbox `surface-card` with `border`, `radius-md`, `elevation-overlay`, `layer-dropdown`, at most six options tall; active option `muted` with a `ring` outline (never `cursor`); options at `button-min-target` (compact `control-size-sm`).
- Junior: not used; learners pick from chips or a select. Stand: not used.

## Keyboard shortcut cap — `.mn-kbd`

One key in a shortcut hint: on keypad keys ("A", "1", "♯ 2"), in [`mn-shortcut-hints`](answer-widgets.md#shortcut-hints--mn-shortcut-hints) and in buttons ("Next ↵").

- `<kbd>` in `code` type on `muted` with `border` at `border-width-thin`, `radius-sm`.
- Hidden on touch-only devices (`@media (hover: none)`); never the only way to learn an action.
- Junior: hidden by default; Stand: shows only pedal-relevant caps (Space, ↵, arrows).

## Copy

- Labels are nouns: "Clef", "Tempo", "Exam board".
- Hints explain units and terms: "Tempo in crotchet beats a minute."
- Errors say how to fix it, never "Invalid".

## Agent recipe

1. Wrap every control in `.mn-field` with a visible label.
2. Chips for a few visible choices; select for long lists; combobox when the list needs typing; stepper for tempo; native date input with the date in words.
3. Never use a form input to answer a Question.
4. Validate on submit or blur; name the fix. A form with more than one field puts an error summary at the top on submit and focuses it.
5. Check sizes in Junior; keep sliders off the Question screen.
