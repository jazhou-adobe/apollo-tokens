# Inputs

Fields, choices and pickers for Trainer start, settings, onboarding, sign-in and the teacher's assignment builder. Answers to Questions are **not** form inputs: they use [answer-widgets.md](answer-widgets.md), [audio-input-widgets.md](audio-input-widgets.md) and [notation-widgets.md](notation-widgets.md). All inputs here sit inside a field so label, hint and error are wired the same way everywhere.

## Which one to use

| The person is… | Use |
|---|---|
| Typing a short value (name, class code, search) | Input |
| Writing a note to a student | Textarea |
| Picking one from a long list (exam board, instrument, MIDI device) | Select |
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
2. Chips for a few visible choices; select for long lists; stepper for tempo.
3. Never use a form input to answer a Question.
4. Validate on submit or blur; name the fix.
5. Check sizes in Junior; keep sliders off the Question screen.
