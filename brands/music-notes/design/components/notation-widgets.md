# Notation widgets

The reading plate and everything drawn on it: the staff and bar renderer, its decorations (cursor, highlight, per-note marks) and the scrolling score with a play cursor. Read [typography.md](../foundations/typography.md#notation-sizing) for the `staff-space` scale and [design-language.md](../foundations/design-language.md#the-reading-plate) for plate rules first.

Shared rules for every notation widget:

- Notation is Bravura (`font-music`) in `score-foreground` on `score`, at 7:1. Nothing changes the ink colour of a note, clef, sign or staff line to show state; state is drawn **around** the notation (rings, marks, fills, cursor) and said in words.
- Staff lines are `staff-line`, never coloured, never removed.
- Everything is sized from `staff-space`; Junior and Stand enlarge it, so all notation, decorations and marks grow together.
- The plate is opaque and plain in every theme and world.
- Notation widgets do not take answers themselves except the selectable staff variant; they display what the answer widgets and audio inputs produce.

## Staff — `.mn-staff`

The staff and bar renderer: one plate holding one or more systems of bars.

### Anatomy

| Part | What it draws | Notes |
|---|---|---|
| `.mn-staff` | The plate: a native `<figure>` on `score` with `radius-sm` and an inset of 1.5 `staff-space` | No ARIA role: the figure is named by its `<figcaption>` (`.mn-staff__description`); the drawn systems are `aria-hidden` unless selectable. The plate is the only element that scrolls the notation |
| `.mn-staff__system` | One line of bars | Breaks at phrase boundaries, never inside a bar |
| `.mn-staff__lines` | The five staff lines (one for `.mn-staff--rhythm`) | `staff-line`; thickness from Bravura `engravingDefaults` |
| `.mn-staff__clef` | Treble, bass, alto or tenor clef | Re-drawn at the start of every system and at a clef change |
| `.mn-staff__key-signature` | Sharps or flats after the clef, none to seven | Standard SMuFL placement per clef |
| `.mn-staff__time-signature` | The time signature on the first system and at changes | Bravura time-signature digits |
| `.mn-staff__bar` | One bar's contents | Takes `data-state` and the bar-scope cursor/highlight |
| `.mn-staff__barline` | Single, double, final and repeat barlines | — |
| `.mn-staff__note` | A note or rest: notehead, stem, flag or beam, dots | Takes `data-state`; stems follow standard rules, or all one direction with the "uniform stems" setting |
| `.mn-staff__accidental` | ♯ ♭ ♮ 𝄪 𝄫 before a note | A note whose letter was altered earlier in the bar shows its natural |
| `.mn-staff__ledger` | Ledger lines above or below the staff | `staff-line` |
| `.mn-staff__term` | A Term, dynamic or Sign printed on the bar ("*rit.*", **mf**, a fermata) | Dynamics and Signs in `font-music`; Terms in the UI face italic |
| `.mn-staff__note-name` | The note-name overlay under a notehead ("G") | `label` type in `score-foreground`; shown when "Show note names" or a hint is on |
| `.mn-staff__ghost` | The right note, drawn as an outlined notehead after a wrong answer | Outline in `score-foreground`, with its `.mn-staff__note-name`; never filled, so it can't be mistaken for a written note |
| `.mn-staff__description` | The plate's `<figcaption>`: its text alternative (`.mn-visually-hidden`) | Describes what to read, never the answer |

### Variants

| Class | Use |
|---|---|
| `.mn-staff` (default) | One five-line staff: note reading, Intervals, Key and time signatures, Terms |
| `.mn-staff--rhythm` | One-line rhythm staff for the rhythm Trainers and the tap pad |
| `.mn-staff--grand` | Treble and bass staves joined by a brace (piano reading) |
| `.mn-staff--selectable` | Notes are focusable buttons: "pick the note that changed", "mark the bars that were wrong" |

### Tokens

| Property | Token |
|---|---|
| Plate fill | `score` |
| Notation ink | `score-foreground` |
| Staff and ledger lines | `staff-line` |
| Size | `staff-space` (staff height = 4 × `staff-space`; Bravura font size = 4 × `staff-space`) |
| Note-name overlay | `type-label-*` in `score-foreground` |
| Plate corners | `radius-sm` |
| Selectable note focus | `ring` at `focus-ring-width` around the note's bounding box |

### States

On `.mn-staff__note` (and `.mn-staff__bar` where the scope is a bar), `data-state`:

| `data-state` | Drawn | Non-colour cue |
|---|---|---|
| (none) | Plain notation | — |
| `current` | The `mn-cursor` around the note or bar; `aria-current="true"` | Cursor box shape; "Now" in the description |
| `answered` | Carries an `mn-note-mark` with its `data-result` | Glyph and words on the mark |
| `hint` | `mn-highlight` behind the note and its note name | Ink arrow and "Hint" |
| `selected` (selectable) | `aria-pressed="true"`, a `border-width-heavy` `foreground` box | Box plus check glyph |
| `upcoming` (scrolling score) | Plain | — |
| `masked` (look-ahead) | Covered by `.mn-score-scroll__mask` | Mask shape; "Covered" in the description |

### Behaviour

- **Accepts**: display only. `.mn-staff--selectable` accepts **buttons** (click or tap a note), **keyboard** (Left/Right move note by note, Up/Down between voices or systems, number keys 1–9 pick the nth note, Space or Enter selects; [APG Toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) roving focus with one tab stop).
- Zoom: no pinch zoom on the plate mid-Try; size comes from the knob and the staff-size setting.
- Reflow, in order, never shrinking `staff-space`: (1) fewer bars per system, breaking at phrase boundaries; (2) when one bar is still wider than the plate, tighter horizontal engraving spacing (`data-spacing="tight"`: smaller gaps between clef, accidentals and notes, the inset down to half a `staff-space`, mark labels alternating between two rows and kept inside the system) so a short Question (2–4 notes) stays whole on a Stand phone; (3) only then the plate scrolls horizontally inside itself: it gets `tabindex="0"` and a `ring` focus outline, keeps its figcaption name, and never nests inside another scrolling container.
- Junior: larger `staff-space`; note names on by default where the Level allows; at most four bars per system.
- Stand: `staff-space` at least twice base; one or two bars per system; the description stays the same; selectable notes also respond to Left/Right pedal keys.
- **Never colour alone**: state is the cursor box, the ring and glyph of a mark, the ghost notehead and its name, and the words in the feedback panel.

## Cursor — `.mn-cursor`

Cyan ink: where the learner is now. A decoration drawn on the plate, never a fill behind notation.

- `data-scope`: `note` (a box around one note with `space-1` clearance), `interval` (a bracket under the two notes of the current Interval), `bar` (a bracket under the whole bar), `beat` (a short vertical rule at the beat position above the staff), `question` (the outline of the current Question on a multi-Question plate).
- Drawn in `cursor` at `border-width-thick` (Stand: `border-width-heavy`), `radius-sm`; it passes 3:1 against `score` and `surface-card`.
- Labels on the cursor (rare: "Now", "Bar 3") use `cursor` fill with `cursor-foreground` text in `label` type, set above the staff, never over notation.
- One cursor per plate. It moves with transform on `motion-fast` (`easing-standard`), or steps under reduced motion.
- `aria-current="true"` on the note or bar it marks; the description says "Now: bar 3".

## Highlight — `.mn-highlight`

Yellow ink: the teacher's highlighter. A fill behind what to look at or fix, always paired with an ink mark.

- Anatomy: the fill (a rectangle behind the target in `highlight`, `radius-sm`, never behind more than one bar), `.mn-highlight__mark` (a key-black bracket or arrow in `score-foreground` pointing at the target), optional `.mn-highlight__label` (`label` type in `highlight-foreground` on the fill, or `score-foreground` beside it: "Look here", "Hint", "This Term").
- Notation on the highlight stays `score-foreground` at 7:1 (gated pair).
- Uses: the Term or Sign a Terms Question asks about; a hint target; the bar to review in feedback; the teacher's "focus on this" in an assignment preview.
- Never a line, an underline, a border or the only signal; never on more than one target per plate; never mixed with the cursor on the same note (the cursor box sits outside the highlight).
- Junior: same; Stand: the mark scales with `staff-space`.

## Note mark — `.mn-note-mark`

The per-note right/wrong mark under (or above, for rhythm) a note after it is answered.

- Anatomy: `.mn-note-mark__glyph` (the ✓, ✗, dash or timing tick icon, sized from `staff-space`) and `.mn-note-mark__label` (words in `label` type: "Right", "It was G", "Missed", "−85 ms", "Hint"). A ring around the notehead is drawn by the mark at `border-width-thick`.
- `data-result`:

| `data-result` | Ring | Glyph | Label | Tokens |
|---|---|---|---|---|
| `correct` | Solid ring | ✓ | "Right" (often visually hidden when all are right) | `correct` ring and glyph; label in `score-foreground` |
| `incorrect` | Dashed ring | ✗ | "It was G" or "You played A"; plus an `.mn-staff__ghost` for the right note | `incorrect` ring and glyph; label in `score-foreground` |
| `missed` | None | Dash | "Missed" | `score-foreground` |
| `early` | None | Tick above the beat line, left of the note | "−85 ms early" in `code` type | `incorrect` tick when outside the Level's window, `score-foreground` otherwise |
| `late` | None | Tick right of the note | "+120 ms late" | As early |
| `on-time` | Solid ring | ✓ | "On time" | `correct` |
| `hint` | None | Small "H" glyph | "Hint used" | `score-foreground`, on an `mn-highlight` |

- Ring and glyph pass 3:1 against `score`; labels are ink, so they pass 7:1.
- The ✓/✗ glyph shape and the solid/dashed ring are the non-colour cues; the words are the third.
- Marks appear in place on `motion-fast`; never shake or flash.
- Stand: label words shorten ("G", "−85") with the full text in the feedback sentence, and spacing is engraved for the short words; glyphs scale with `staff-space`.

## Scrolling score — `.mn-score-scroll`

A longer passage read in time: sight-reading lines, look-ahead reading, rhythm playback, pattern spotting.

- Anatomy: `.mn-score-scroll__viewport` (an `.mn-staff` wider than the plate, moved with transform), `.mn-score-scroll__play-cursor` (a `cursor` vertical rule at `border-width-heavy` spanning the staff), `.mn-score-scroll__mask` (the look-ahead cover: `score`-coloured block with a `staff-line` hatch edge and "Covered" in the description), `.mn-score-scroll__controls` (Play/Pause, Replay, tempo readout ♩ = 72, Wait mode switch; outside the plate).
- `data-state`: `ready` ("Press Play or Space to start", count-in next), `count-in` (an [`mn-count-in`](audio-input-widgets.md#count-in--mn-count-in) above the plate), `running` (cursor moves with audio time), `waiting` (Wait mode: the cursor holds on the current note until it is played; "Play G" in the status line), `paused` ("Paused at bar 3"), `ended`.
- Motion: the viewport moves continuously on `easing-linear` driven by the audio clock; under reduced motion it pages a system at a time and the cursor steps note to note.
- **Accepts** (when the passage is answered as it plays): **MIDI**, **mic**, **tap**, **keyboard** (letters A–G for look-ahead, Space to tap), **piano**. Controls accept **buttons** and **keyboard** (Space play/pause, Left replay, pedal keys).
- Junior: Wait mode on by default; tempo floor from the Level; fewer bars visible at once.
- Stand: Wait mode recommended with MIDI or mic; play cursor at `border-width-heavy`; the viewport keeps at least one bar ahead visible; Space and pedal keys control play/pause.
- Accessibility: the viewport holds one `.mn-staff` figure named by its description (the plate clips it; it never scrolls by itself); the tempo readout's ♩ glyph is `aria-hidden` beside visually hidden words ("Tempo: 72 crotchet beats a minute"); the current bar is announced politely once per bar only when the learner turns that on; `role="timer"` is not used.
- **Never colour alone**: the play cursor is a shape and position; masked notes say "Covered"; results use note marks after the line ends.

## Agent recipe

1. Pick the staff variant (default, rhythm, grand, selectable) and set the clef, key and time signature from the Question.
2. Never pass size: `staff-space` comes from the knob.
3. Write the description (what to read, not the answer).
4. Decorate with one `mn-cursor`, at most one `mn-highlight`, and `mn-note-mark`s after answering. Never recolour notation.
5. For passages in time, wrap in `mn-score-scroll` with a count-in and a Wait mode choice.
