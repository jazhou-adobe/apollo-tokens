# Answer widgets

How a learner answers a Question on screen: the **answer keypad** in its variants, the **on-screen piano**, the **feedback panel** that follows every answer, and the **shortcut hints**. Audio routes (MIDI, mic, tap) are in [audio-input-widgets.md](audio-input-widgets.md); they feed the same Question and the same feedback panel.

Shared rules for every answer widget:

- One answer area per Question, directly under the plate. Keys never move, reflow, shuffle or resize after the Question appears.
- Activation on release; a finger that slides off cancels (SC 2.5.2). No drag, swipe, long-press or double-tap answers.
- A result is shown on the key or piano key **and** on the plate **and** in the feedback sentence. A wrong answer always reveals the right one.
- Keys show words or music signs, never colour codes. Shortcut caps (`.mn-kbd`) appear on keys on devices with a keyboard.
- Answer shortcuts are scoped to the Question's answer region: they work only while focus is in the plate or the answer area, never from the Try bar, the feedback panel, settings or any other control, and never as a window-level listener. Next keys (Return, Space, pedal) work while the Question owns focus and stay native on a focused button. All can be turned off or remapped in settings (SC 2.1.4).

## Answer keypad — `.mn-keypad`

A group of answer keys for one kind of answer.

### Anatomy

| Part | Role |
|---|---|
| `.mn-keypad` | The group: `role="group"` (or `radiogroup` / `grid`, per variant) labelled by the prompt ("Interval size") |
| `.mn-keypad__row` | One row of keys (wraps below `md` only where the variant allows) |
| `.mn-keypad__column` | One column in the keys grid (one letter) |
| `.mn-keypad__key` | One answer key: a `<button>` at `keypad-key-size` |
| `.mn-keypad__label` | The key's answer in words or signs: "Tone", "6th", "F♯", "Compound duple" |
| `.mn-keypad__caption` | Secondary words under the label in `body-sm`: the Interval names a size allows ("major 2nd · diminished 3rd") |
| `.mn-keypad__mark` | The result glyph after answering: ✓, ✗ or the outlined ✓ of a revealed answer, with its word ("Right", "Your answer", "Answer") |
| `.mn-kbd` (from [inputs.md](inputs.md#keyboard-shortcut-cap--mn-kbd)) | The shortcut cap in the key's top corner |

### Variants

| Class | Keys | Keyboard | Submit | Pattern |
|---|---|---|---|---|
| `.mn-keypad--letters` | A B C D E F G | A–G | On press (single note) or after the last note (a bar) | Toolbar of buttons |
| `.mn-keypad--accidentals` | ♮ ♯ ♭ (𝄪 𝄫 when the Level uses them); paired with letters | 1 ♮ · 2 ♯ · 3 ♭, or `#` | Wakes once a letter is chosen; submits the letter + accidental | Toolbar; disabled with "Choose a letter first" until then |
| `.mn-keypad--interval-size` | Semitone · Tone · 1.5 tones, each with its allowed Interval names as caption | 1 / 2 / 3 | One answer per Interval in the Question; the plate's cursor moves to the next Interval | Toolbar |
| `.mn-keypad--interval-number` | 2nd 3rd 4th 5th 6th 7th Octave (only the Level's range) | 2–8 | On press, at once | Toolbar |
| `.mn-keypad--keys` | The 15 Keys of the asked mode: one column per letter, natural / ♭ / ♯ down it | A letter, then 1 ♮ · 2 ♯ · 3 ♭ | On press of the second key | [APG Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/): arrows move, Enter chooses |
| `.mn-keypad--time-class` | Simple duple · Simple triple · Simple quadruple / Compound duple · Compound triple · Compound quadruple (2 × 3) | 1–6 | On press | Grid |
| `.mn-keypad--choices` | 4 written choices (a Term's Meaning, a Sign's name, or Ornament signs drawn in `font-music`) | 1–4 | On press | Radio group, one tab stop |
| `.mn-keypad--verdict` | Two answers: "Matched" / "Differed", "Same" / "Changed" | M / D | On press | Toolbar |

### Tokens

| Property | Token |
|---|---|
| Key size | `keypad-key-size` (min width and height); never below `button-min-target` |
| Gap between keys | `density-gap` |
| Key fill / text / boundary | `surface-card` / `surface-card-foreground` / `border` at `border-width-thick` |
| Label / caption type | `type-label-*` (`type-body-lg-*` for single-sign keys) / `type-body-sm-*` |
| Sign glyphs on keys (♯, ♭, Ornaments) | `font-music` or the UI face's text accidentals, in the key's text colour |
| Corners | `radius-md` |
| Focus | `ring`, `focus-ring-width`, `focus-ring-offset` |
| Pressed | `press-scale` on `motion-fast` |
| Correct key | `correct` / `correct-foreground` fill, ✓ |
| Incorrect key | `incorrect` / `incorrect-foreground` fill, ✗ |
| Revealed answer key | `correct` boundary at `border-width-heavy` on `surface-card`, outlined ✓ |

### States

| State | Attribute | Shows | Non-colour cue |
|---|---|---|---|
| Default | — | Label, caption, shortcut cap | — |
| Hover (fine pointer) | `:hover` | Boundary `border-width-heavy` | Weight |
| Focus | `:focus-visible` | Ring | Ring |
| Pressed | `:active` | Compressed by `press-scale` | Scale |
| Selected (part of a multi-part answer, before submit) | `aria-pressed="true"` | Heavy `foreground` boundary and a check | Check glyph, bold label |
| Correct | `data-result="correct"` | `correct` fill, ✓ and "Right" | Glyph + word |
| Incorrect | `data-result="incorrect"` | `incorrect` fill, ✗ and "Your answer" | Glyph + word |
| Revealed | `data-result="revealed"` | Heavy `correct` outline, outlined ✓ and "Answer" | Outline style + glyph + word |
| Answered (other keys) | `aria-disabled="true"` | `muted-foreground` label | Disabled until Next |
| Disabled | `aria-disabled="true"` + reason | "Choose a letter first" in `aria-describedby` | Words |

A key's accessible name is its visible text, never a different `aria-label`: "Tone", "C♭" (plus a visually hidden " major" in `--keys`), then the mark's word ("Right"). A purely graphical label (a Bravura ♮ ♯ ♭) is `aria-hidden`, with its words ("Natural") visually hidden beside it.

### Inputs accepted

**Buttons** and **keyboard** for every variant. `--letters` and `--accidentals` also accept **piano** and **MIDI** (the pressed key's pitch becomes a letter + accidental; Spelling is asked separately when it matters) and **mic** (detected pitch). `--verdict` accepts pedal keys mapped to M/D in settings.

### Junior and Stand

- Junior: `keypad-key-size` larger; only the Level's choices are shown (no greyed-out extras); captions on; shortcut caps hidden by default; `--keys` shows one mode's 15 keys with the letter columns labelled; at most six keys per row.
- Stand: `keypad-key-size` larger and labels at `type-label-size`. When a hands-free route (MIDI, mic, tap) is chosen at Trainer start, the keypad sits below the plate as the fallback with the label "Or answer with buttons" and needs no touch to move on; Space or Return submits the selected answer and moves to the next Question.

### Never colour alone

Correct and incorrect keys differ by glyph (✓ vs ✗) and word, and the revealed answer differs from a right answer by an outline instead of a fill plus the word "Answer".

## On-screen piano — `.mn-piano`

A flat engraved keyboard for answering by key, and for echoing what MIDI or the mic hears.

### Anatomy

| Part | Role |
|---|---|
| `.mn-piano` | `role="group"` labelled "Piano, C4 to B5" |
| `.mn-piano__keys` | The keyboard row: a [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) with one tab stop and roving focus |
| `.mn-piano__key` | A white key (`<button>` at `piano-key-width`, height a fixed multiple of it) |
| `.mn-piano__key--black` | A black key: the `<button>` is the hit target, one `piano-key-width` wide and centred on the join between two white keys, so neighbouring black targets meet edge to edge and never overlap and every white key keeps its full-width lower half. The drawn key (`::before`) is 0.6 × `piano-key-width`; focus, Heard and Answer outlines are drawn on it. When the target is narrower than the context's `button-min-target`, black keys take no pointer input (keyboard, MIDI and mic still reach them) |
| `.mn-piano__label` | The key's note name at the key's foot ("C4", "F♯/G♭"); shown when "Show note names" is on, and always for C |
| `.mn-piano__mark` | The result or echo mark on a key: ✓, ✗, "Answer", "Heard", "Hint" |
| `.mn-piano__range` | Octave shift buttons ("Lower octave", "Higher octave") and the visible range in words ("C4–B5") |

### Tokens

| Property | Token |
|---|---|
| White key fill / label | `key-white` / `key-white-foreground` |
| Black key fill / label | `key-black` / `key-black-foreground` (key-black passes 3:1 against key-white) |
| Key outline | `border` at `border-width-thin` |
| Key width | `piano-key-width` (black keys derive from it) |
| Focus | `ring` |
| Pressed | `press-scale` |
| Heard (input echo) | `listening` inset boundary at `border-width-thick` with the note name |
| Hint | `highlight` fill at the key's foot with a key-black arrow and "Hint" (on black keys the label is `highlight-foreground`) |
| Correct / incorrect | `correct` / `incorrect` band at the key's foot with ✓ / ✗ and words |
| Revealed | `correct` outline at `border-width-heavy`, "Answer" |

### States

`data-state` on `.mn-piano__key`: none, `pressed` (`aria-pressed` while held), `heard` (MIDI or mic input echo; "Heard" in the mark), `hint`; `data-result`: `correct`, `incorrect`, `revealed`. A key's accessible name is its note label as printed, with the octave and the other spelling visually hidden where the print leaves them off ("C4", "D4", "F♯ or G♭ 4"), then the mark's word ("F♯ or G♭ 4, Answer").

### Inputs accepted

**Buttons** (click or tap a key), **keyboard** (Left/Right move by semitone, Home/End jump to the range ends, Enter or Space plays and answers; optional computer-keyboard piano mapping when turned on in settings), **MIDI** (a played key lights `heard` on the matching key and answers), **mic** (the detected pitch lights `heard`).

### Junior and Stand

- Junior: larger `piano-key-width` (equal to Junior's `button-min-target`, so every key target meets it), so one octave fits a phone width; labels on by default; no glissando or slide-to-play.
- Stand: the piano is always an echo, never an answer surface (the component forces `data-echo` under Stand, because `piano-key-width` stays below Stand's `button-min-target`): with MIDI or mic it shows what was heard and needs no touch. `piano-key-width` is not raised by Stand, so on narrow screens the piano scrolls its range with the octave buttons rather than shrinking.
- Octave buttons are full-size `mn-button`s, never `data-size="sm"`: the piano is a learner surface.

### Never colour alone

Every state has a word in the mark ("Heard", "Hint", "Answer") and the result glyph; key colours are white and black, never a state.

## Feedback panel — `.mn-feedback`

What happens after every answer: the verdict, the musical fact and the right answer.

### Anatomy

| Part | Content |
|---|---|
| `.mn-feedback` | A `role="status"` region that replaces (below `md`) or sits under (from `md`) the answer area |
| `.mn-feedback__mark` | ✓ or ✗ (or "◐" for partly right), at `icon-size` × 2, in `correct` / `incorrect` |
| `.mn-feedback__verdict` | One word: "Right", "Not this time", "3 of 4 right" |
| `.mn-feedback__fact` | The musical fact in one sentence: "E to C is a minor 6th up." "Six sharps is F♯ major." |
| `.mn-feedback__answer` | After a wrong answer: "You chose 5th. It's a 6th." Always present when anything was wrong |
| `.mn-feedback__why` | An optional `.mn-disclosure` "Why?" with one more sentence and, if useful, a small staff example |
| `.mn-feedback__actions` | "Next Question" (primary, Enter / Space / pedal), "Replay" (secondary) |

### Tokens

`surface-card` / `surface-card-foreground`, `border`; the mark in `correct` or `incorrect`; verdict in `heading-md`; fact in `body-lg`; answer in `body`; never a red or green panel fill.

### States

`data-result`: `correct`, `incorrect`, `partial`. Optional `data-state="hinted"` adds "Hint used" to the verdict.

### Behaviour

- The panel never covers the plate: the plate keeps the note marks and the ghost of the right note.
- Focus moves to "Next Question" so Enter or Space continues; the status region announces verdict and fact once.
- Optional auto-advance (off by default; adjustable or off in settings).
- Junior: shorter fact sentence, warmer verdict ("Nearly"); never "Wrong".
- Stand: layout becomes one large mark, the verdict and the fact on one line, at `type-body-size`; the right answer is on the plate (ghost and note name); Next answers to pedal keys.
- **Never colour alone**: mark shape, verdict word and fact sentence.

## Shortcut hints — `.mn-shortcut-hints`

The keyboard map for the current Question type.

- Anatomy: a `.mn-tray` holding `.mn-shortcut-hints__list` of `.mn-shortcut-hints__item`s ("`A`–`G` note letters", "`1` ♮ `2` ♯ `3` ♭", "`↵` Next", "`H` Hint"), and `.mn-shortcut-hints__remap` (a link to settings: "Change or turn off shortcuts").
- Shown collapsed under the answer area on devices with a keyboard; never on touch-only devices; hidden by default in Junior.
- Stand: lists only pedal keys (Space, ↵, arrows) and their actions.

## Agent recipe

1. Pick the keypad variant from the Question type; show only the Level's choices.
2. Add the piano only when the Trainer answers by key or echoes MIDI/mic input.
3. After every answer, render `mn-note-mark`s on the plate, results on keys, and one `mn-feedback`.
4. Never shake, flash or fill the screen with `incorrect`.
5. Declare the accepted inputs for the screen and check the Stand fallback.
