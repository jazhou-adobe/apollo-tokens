# Typography and notation sizing

Music Notes type does three jobs: plain reading text for learners and teachers, big **tabular numerals** for grades, counts and timings, and **music notation** set in Bravura. Values live in [`tokens/tokens.json`](../tokens/tokens.json) → `typography` and `component`; this page explains how to use them.

## Families

Every face is self-hosted through `next/font` and exposed as a `--mn-font-<family>` variable; nothing relies on a face being installed locally. Loading details are in [`tokens/token-taxonomy.md`](../tokens/token-taxonomy.md); this page names roles, so a face swap is a token change.

| Role | Token | Use |
|---|---|---|
| UI text and labels | `--mn-font-sans` | **Instrument Sans**, the crisp grotesk: body, labels, controls, prompts, feedback sentences |
| Display and numerals | `--mn-font-display` | Instrument Sans as well: page titles, panel headings, every numeral role, in its tabular figures |
| Timings | `--mn-font-mono` | **IBM Plex Mono**: millisecond offsets on the tap pad ("−85 ms"), latency results, MIDI device IDs, assignment share codes (the `code` style) |
| Notation | `--mn-font-music` | **Bravura** (SMuFL, SIL OFL 1.1), self-hosted. Clefs, noteheads, accidentals, signatures, rests, dynamics, Signs and Ornaments. Worlds never override it |

Rules:

- Weights: `font-weight-regular` for reading text, `font-weight-bold` for labels, headings and selected states, `font-weight-heavy` for numerals and the grade letter. Only these are fetched, so the browser never synthesises one; mono text never uses heavy.
- Notation glyphs come only from `font-music`. Never draw a clef or sharp in the UI face, and never set prose in Bravura.
- Accidentals in running text ("F♯ major", "B♭") use the Unicode signs (♯ ♭ ♮) in the UI face, never "#" or "b". Bravura's text-optimised accidentals are allowed inline when the UI face lacks the glyph.
- Italian, French and German Terms are set in the UI face in italics only where the score prints them that way ("*rit.*"); their Meaning is upright.

## Text scale

Each row is a DTCG `typography` token exported as `--mn-type-<token>-size`, `-line-height`, `-weight` and `-family`.

| Token | Family | Use | Knobs |
|---|---|---|---|
| `display` | display | Preview headers and the rare milestone title | — |
| `heading-lg` | display | Page titles ("Intervals", "Maya's History") | Junior raises `type-heading-lg-size` |
| `heading-md` | display | Panel and section headings, the Question prompt in Stand | — |
| `body-lg` | sans | The Question prompt, the feedback sentence | — |
| `body` | sans | General UI text | Junior and Stand raise `type-body-size`; compact lowers it |
| `body-sm` | sans | Hints, captions, interval-name captions on keypad keys, table secondary text | — |
| `label` | sans | Form labels, chip text, badge words, key labels, mark words ("Right", "Answer") | Stand raises `type-label-size` |
| `code` | mono | Share codes, latency values, tap offsets | — |

## Numeral scale

Always tabular lining figures (`font-variant-numeric: tabular-nums lining-nums`), so a running timer and a column of results never jitter.

| Token | Use | Knobs |
|---|---|---|
| `numeral-xl` | The grade letter on a Try result; the count-in beat; the big "7 of 10" | Stand raises `type-numeral-xl-size` |
| `numeral-lg` | Question n of 10 in the Try bar; tempo; the detected note on the pitch meter; practice minutes | Stand raises `type-numeral-lg-size` |
| `numeral-md` | Table values, Attempt rows, chart labels, tap offsets | — |

Rules:

- One `numeral-xl` per screen region.
- A numeral always has its label and unit in words nearby: "7 of 10 right", "♩ = 72", "−85 ms early". Abbreviated units are `aria-hidden` with the full word visually hidden ("85 milliseconds early").
- Use the true minus sign (U+2212) for early offsets and negative cents; plus sign for late and sharp.
- Grades A–D are letters in `numeral-xl` with the word "Grade" beside them; the letter is never the only cue (the score and time sit next to it).

## Notation sizing

Notation is sized by its own scale, not by the text scale. The unit is **`staff-space`**: the gap between two adjacent staff lines.

| Quantity | Derived from | Note |
|---|---|---|
| Staff height | 4 × `staff-space` | Five lines, four spaces |
| Bravura font size | 4 × `staff-space` | SMuFL sets 1 em = one staff height, so glyphs align to the staff with no fudge factor |
| Line, ledger and stem thickness | Bravura's `engravingDefaults` metadata, in staff spaces | Read from the font's metadata, never hand-tuned |
| Ledger-line overhang, stem length | Bravura metadata | Same |
| Vertical room per staff | Staff height plus room for up to the Level's ledger lines above and below | So notes never collide with the prompt or the answer area |
| Minimum bar width | A whole number of `staff-space`s per note, set by the renderer | Bars never squeeze notes closer to fit more on a line |

Knob behaviour:

| Knob | `staff-space` | Effect on a system (one line of bars) |
|---|---|---|
| Base | Base | As many bars as fit at the minimum bar width, broken at phrase boundaries |
| Junior | Larger | Fewer bars per line; note-name hints on by default |
| Stand | At least 2 × base | Fewer bars per line (often one or two); the play cursor and result marks scale with it; prompt and labels rise with `type-body-size` and `type-label-size` |
| Compact (teacher) | Base | Compact changes rows and type, never notation size |

Rules:

- **Notation scales with text.** When Junior or Stand raise the text sizes, they raise `staff-space` too; notation never looks small next to large text.
- **Phrase-aligned systems.** Break lines at phrase boundaries (two- or four-bar groups) and never inside a bar; a 16-bar melody in four phrases is four lines ([UKAAF MSN](../research/stand-and-junior-conditions.md#large-print-music)).
- **Fewer bars, not smaller notes.** When space runs out, wrap or scroll; never shrink `staff-space` below the knob's value.
- **Uniform stems** is an optional rendering setting (all stems one direction), offered beside staff size in settings.
- A note-name overlay ("show note names") is set in `label` type under each notehead in `score-foreground`, and fades out as a Level's hint setting says.

## Glyph test

Glance reading fails on confusable glyphs. A face is fit for UI and numeral roles only if, at `numeral-md` and `label` size:

- `1`, `l` and `I` are distinct; `0` and `O` are distinct; `6`, `8` and `9` stay distinct when blurred.
- ♯ ♭ ♮ render in the face (or fall back to Bravura's text glyphs) and stay distinct at `label` size, including on keypad keys in Stand.
- The letters A–G are clearly different at a glance (G vs C, E vs F).
- All digits share one advance width.

Run the preview's type and notation specimen in every theme, knob and world colour option when a face changes.

## Density

| Density | Where | Treatment |
|---|---|---|
| Default | Learner pages | Default `density-*`, `type-body-size` |
| Junior | Learner pages for children | Larger body and `heading-lg`, roomier inset and gap |
| Stand | Try screens on a music stand | Larger body, labels, numerals and `staff-space` |
| Compact | Teacher pages (`data-density="compact"`) | Smaller body, tighter rows; targets stay ≥ 24 CSS px; notation keeps base `staff-space` |

## Copy rules for type

- Sentence case everywhere. No all-caps labels.
- One-line instructions. Junior keeps them to one short sentence.
- Explain a term the first time it appears on a screen: "Compound duple: two beats, each split in three."
- No exclamation marks outside a rare milestone title.
