# Answer widgets

How a learner answers a Question on screen: the **answer keypad** in its variants, the **on-screen piano**, the **string fingerboard**, the **feedback panel** that follows every answer, the **hint control** and the **shortcut hints**, and the **ear-training answer flow** that joins them to Question playback. Audio routes (MIDI, mic, tap) are in [audio-input-widgets.md](audio-input-widgets.md); they feed the same Question and the same feedback panel.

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
| `.mn-keypad--interval-name` | Ear training: Interval names heard, minor 2nd … octave with the tritone, each with its semitones as caption ("9 semitones"); only the Level's names | Arrows (no letter shortcuts: names collide) | On press, at once | Toolbar; keys wrap, as many a line as fit, never narrower than `keypad-key-size` |
| `.mn-keypad--chord-quality` | Ear training: Major · Minor · Diminished · Augmented, each with how its 3rds stack as caption ("major 3rd, then minor 3rd") | 1–4 | On press, at once | Toolbar |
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

**Buttons** and **keyboard** for every variant. `--letters` and `--accidentals` also accept **piano** and **MIDI** (the pressed key's pitch becomes a letter + accidental; Spelling is asked separately when it matters) and **mic** (detected pitch). `--verdict` accepts pedal keys mapped to M/D in settings. `--interval-name` and `--chord-quality` accept **buttons** and **keyboard** only: the learner names what they hear, so playing it back is not an answer.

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

## String fingerboard — `.mn-fingerboard`

Where a note lives on a string instrument: violin, cello and guitar in first position. Shows fingerings (display) and asks "where do you play this?" (answer: pick a stop).

### Anatomy

| Part | Role |
|---|---|
| `.mn-fingerboard` | Wrapper with `data-instrument` (`violin`, `cello`, `guitar`) and `data-mode` (`display`, `answer`) |
| `.mn-fingerboard__label` | What the board shows or asks ("D major, first position: D and A strings"); names the grid |
| `.mn-fingerboard__board` | The board on `score`: an [APG Grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) (`role="grid"`, `aria-readonly` in display). Wider than its column, it scrolls inside itself and, in display mode, takes `tabindex="0"` with the `ring` outline |
| `.mn-fingerboard__positions` | The header row: "Open", then each stop in finger-pattern words: violin "Low 1, 1, Low 2, High 2, 3, High 3, 4"; cello "Back 1, 1, 2, 3, 4, Ext 4" (backward and forward extensions); guitar "Fret 1 … Fret 5" |
| `.mn-fingerboard__string` | One string as a row, highest at the top as in tablature, its letter as the row header ("E", with " string" visually hidden). The string itself is a `staff-line` rule through every stop |
| `.mn-fingerboard__stop` | One stop: a cell in display mode, a `<button role="gridcell">` in answer mode, at least `button-min-target` square. `data-stop` is semitones above the open string (0 = open); after Open sits the nut (`border-width-heavy` in `score-foreground`); guitar draws frets (`staff-line`, `border-width-thin`) between stops, violin and cello draw none |
| `.mn-fingerboard__finger` | The finger number in a disc (`score-foreground` fill, `score` text); the open string is a hollow ring with "0" |
| `.mn-fingerboard__mark` | The result or echo under the stop: ✓ "Right", ✗ "Your answer", outlined ✓ "Answer", microphone "Heard" |

Each stop's accessible name is its words, visually hidden beside the drawing: "A string, finger 1: B 4", "G string, open: G 3", "B string, fret 1, finger 1: C 5", then ", fingered" or the mark's word. The note name (B4) shows in the stop when the stop is fingered, answered, or when names are on.

### States

`data-state` on a stop: `fingered` (display: a finger disc), `heard` (mic echo: `listening` boundary at `border-width-thick` and "Heard"). `data-result`: `correct` (solid `correct` outline at `border-width-heavy`, the disc filled `correct`, ✓ "Right"), `incorrect` (dashed `incorrect` outline, ✗ "Your answer"), `revealed` (solid `correct` outline, the ink disc, outlined ✓ "Answer"). After an answer every other stop is `aria-disabled` until Next.

### Tokens

| Property | Token |
|---|---|
| Board fill / ink | `score` / `score-foreground` |
| String | `staff-line` at `border-width-thick` |
| Nut / frets | `score-foreground` at `border-width-heavy` / `staff-line` at `border-width-thin` |
| Stop size | `button-min-target` (disc 0.6 ×) |
| Finger disc | `score-foreground` fill, `score` numeral, `radius-pill` |
| Focus | `ring`, `focus-ring-width` |
| Results | `correct`, `incorrect`, `correct-foreground`, `listening` |

### Inputs accepted

**Buttons** (tap a stop), **keyboard** (arrows move along a string and across strings, Home/End to the string's ends, Enter or Space chooses), **mic** (play the note on the instrument: the stop with that pitch on the asked string lights `heard` and answers). MIDI and the piano do not answer a fingerboard Question.

### Junior and Stand

- Junior: larger stops through `button-min-target`; note names on every stop; finger numbers always shown; one string asked at a time.
- Stand: the mic is the route ("Play B on the A string"); the board echoes what was heard and stays readable at distance through the larger `button-min-target`; tapping still works but is never required.

### Never colour alone

Right, wrong and revealed differ by outline style (solid or dashed), the disc, the glyph and the word; a heard stop says "Heard". Fingerings are numbers, not colours.

## Hint control — `.mn-hint`

Offers the Level's hint (a landmark note, the note names, the first letter) and says before it is used whether it changes the grade.

- Anatomy: `.mn-hint__toggle` (an `mn-button--secondary`: "Show a hint" with an `H` cap; `aria-expanded`), `.mn-hint__grade` (one line, always visible, `aria-describedby` of the toggle: "Using a hint doesn't change your grade." or "A Question answered with a hint is marked “Hint used” and does not count as right."), `.mn-hint__text` (the hint in one sentence after "Hint", on `highlight` with `highlight-foreground`, `role="status"`).
- `data-state`: `off` (the Level has no hint, or the learner turned hints off: toggle "No hint", `aria-disabled`, the reason in the grade line), `available`, `shown` (the toggle becomes "Hint shown", `aria-disabled`; the text stays for the rest of the Question). `data-grade`: `none` or `counts`, from the Level.
- Showing a hint also marks the plate: `mn-highlight` on the target with its ink arrow and "Hint", note names where the hint is names, and `mn-note-mark` `hint` after answering; the feedback verdict adds "Hint used".
- Hints fade with the Level: Levels may offer them early and not later; the control is then `off` with "Hints are off at this Level."
- Tokens: gap `space-2`; grade line `muted-foreground`, `type-body-sm-*`; hint text `highlight` / `highlight-foreground`, `radius-sm`, `type-body-*`.
- **Accepts**: buttons and keyboard (**H** while the Question owns focus; the shortcut follows the answer-shortcut rules and can be remapped or turned off).
- Junior: grade line in short words ("Hints are free at this Level."); hint text short. Stand: the toggle is a large button and H works from a keyboard or remapped pedal; the hint shows on the plate as the highlight, readable at distance.
- **Never colour alone**: the toggle's words change, the hint text is labelled "Hint", and the plate's highlight carries an ink arrow.

## Ear-training answer flow

How a listening Question (the learner names what they hear) is built. It reuses the Question layout: the plate area holds [`mn-playback`](audio-input-widgets.md#sound-out-question-playback--mn-playback) instead of, or above, a staff, and nothing is written that gives the answer away.

| Question | Playback | Answer | Plate after answering | Fact in feedback |
|---|---|---|---|---|
| Interval | `content="interval"`: two notes, one after the other (melodic) or together (harmonic, a Level setting) | `.mn-keypad--interval-name` with only the Level's names | The two notes on a staff with their names and a note mark | "C up to A is a major 6th: 9 semitones." |
| Chord quality | `content="chord"`: a triad, together then optionally broken | `.mn-keypad--chord-quality` | — | "B D F is a diminished triad: two minor 3rds." |
| Rhythm | `content="rhythm"` on one pitch after a count-in when the Level asks | `.mn-keypad--choices`: "Bar 1 / 2 / 3", the bars drawn on a `mn-staff--rhythm` above; or tap it back on `mn-tap-pad` | The heard bar marked | "Bar 2 is a crotchet, two quavers, then a minim." |
| Melody (dictation) | `content="melody"`, first note given | `mn-piano` (or MIDI) and `.mn-keypad--letters` write notes onto an `mn-staff`; "Remove last note" (Backspace); Check | Note marks and outlined ghosts for wrong notes | "The melody steps down E, D, C, then back up to D." |

1. The Question opens in `ready`: nothing plays until the learner presses Play (or Space on the playback). Focus starts on Play.
2. The answer area is live from the start; a learner may answer before replaying.
3. Replays are counted per Question from the Level ("Replays left: 1 of 2"); "Slower" replays at two thirds of the tempo. Replays and Slower never change the grade; the Try result may list them.
4. After the answer, the keypad shows the result and the revealed answer, the feedback names the fact, and its "Replay" plays the Question again (counted).
5. Inputs: buttons and keyboard for naming; piano, MIDI and letters for dictation; the mic does not answer naming Questions (the learner would sing or play the answer, which is a different skill).
6. Junior: fewer choices (three or four keys), longer notes, Slower on by default. Stand: playback and Next answer to Space and pedals; keys are large.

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
| `.mn-feedback__actions` | "Next Question" (primary, Enter / Space / pedal; "Next mistake" in Review mistakes), "Replay" (secondary: replays the Question's playback when it has one) |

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
2. Add the piano only when the Trainer answers by key or echoes MIDI/mic input; add the fingerboard for string "where do you play it" Questions; add `mn-hint` only when the Level offers a hint, with its grade line.
3. After every answer, render `mn-note-mark`s on the plate, results on keys, and one `mn-feedback`.
4. Never shake, flash or fill the screen with `incorrect`.
5. Declare the accepted inputs for the screen and check the Stand fallback.
6. For listening Questions follow the ear-training answer flow: playback first, no autoplay, counted replays, a fact in the feedback.
