# Accessibility foundation

Accessibility is a gate, not a clean-up pass. The baseline is **WCAG 2.2 AA**, plus a **notation grade** (7:1), **Stand conditions** (a device on a music stand, both hands on an instrument) and **Junior conditions** (children 7–12). WAI-ARIA APG is the widget-behaviour reference. The evidence is in [`research/comparable-apps.md`](../research/comparable-apps.md#4-accessibility-and-context-findings) and [`research/stand-and-junior-conditions.md`](../research/stand-and-junior-conditions.md).

## Contrast

Ratios are truncated, never rounded up, and the validator measures every pair in every theme and world colour option.

| Gate | Pairs |
|---|---|
| **Text 4.5:1** (SC 1.4.3) | Every `<role>` / `<role>-foreground` pair; `foreground` on `background` and `input`; `muted-foreground` on `background`, every surface and `muted` |
| **Notation 7:1** | `score-foreground` on `score`, `surface-card`, `background` and `highlight` |
| **Non-text 3:1** (SC 1.4.11) | `border` and `ring` against `background`, every surface, `score` and `input`; `staff-line` against `score` and `surface-card`; `cursor`, `correct`, `incorrect`, `listening` as boundaries against `surface-card` and `score`; `key-black` against `key-white`; `chart-1` … `chart-5` against `surface-card` and `surface-panel` |

Notation is held to 7:1 because it is read fast, at distance, by children and by adults with ageing eyes, and because small glyph details (a sharp vs a natural, a dot) carry the answer.

## Right and wrong without colour

Right and wrong are never colour alone (SC 1.4.1). Every result has a **shape**, a **mark** and **words**.

| State | Shape and mark | Words |
|---|---|---|
| Right note on the staff | Solid ring around the notehead in `correct`, ✓ under it | "Right" in the per-note label; the count in the feedback panel |
| Wrong note on the staff | Dashed ring in `incorrect`, ✗ under it, and the right note drawn as an outlined notehead with its name | "You played A. It was G." |
| Missed note | A dash under the note, no ring | "Missed" |
| Early / late tap | A tick above or below the beat line with its offset | "−85 ms early", "+120 ms late" |
| Hint used | `highlight` fill behind the note plus a key-black arrow | "Hint" |
| Right key on a keypad | `correct` fill, ✓ glyph | "Right" |
| Wrong key on a keypad | `incorrect` fill, ✗ glyph | "Your answer" |
| Revealed answer key | `correct` heavy outline (not fill), ✓ outline glyph | "Answer" |
| Grade | Letter A–D | "Grade B", plus "8 of 10 right" and the time |

`correct` and `incorrect` are never red-on-green and never the only difference between two states; the ✓/✗ glyphs and the solid/dashed ring carry the meaning for every colour-vision type.

## Dyslexia and notation

- Staff lines are **never coloured** as an aid. Flach et al. (2016) found coloured staff lines unhelpful and sometimes counterproductive for children with dyslexia; enlarged staves and uniform stem direction reduced errors.
- Offer **staff size** (through Junior and Stand, and a staff-size setting that raises `staff-space`) and an optional **uniform stems** rendering.
- Offer an optional page tint (a `background` choice in settings), never a tint on the plate or the staff lines.
- Instructions are one line. Material is chunked: one Question per screen, one concept per feedback sentence.
- Avoid italics and all-caps for body text; Terms are italic only where the score prints them so.

## Stand conditions

The device sits on a music stand 60–90 cm away; both hands are on the instrument. Stand (`data-knob="stand"`) applies to Trainer start, the Question screen, feedback and Try result.

| Condition | Rule | How it is enforced |
|---|---|---|
| **Distance** | Notation at `staff-space` ≥ 2 × base; numerals and labels larger; one plate, a prompt and a minimal status bar, nothing else competing | Validator: Stand must raise `button-min-target`, `keypad-key-size`, `tap-pad-size`, `staff-space` (≥ 2×), `type-body-size`, `type-numeral-xl-size`, `type-numeral-lg-size`, `type-label-size` |
| **Hands busy** | The instrument answers (MIDI, mic) or a tap/pedal does; nothing mid-Try needs a precise touch | Question screen blueprint: hands-free input picked at Trainer start; keypad available as fallback, not required |
| **Pedal keys** | Page-turner pedals send arrows, Space and Return: Space/Return = submit or Next, Right/Down = Next, Left/Up = replay or previous | Keyboard map below; every component that advances a Try listens for them |
| **Glanceable feedback** | Feedback is one big mark, one short sentence and the right answer on the plate; readable in a glance at distance | `mn-feedback` Stand layout |
| **Auto-advance (optional)** | With a hands-free route, a Try may advance after a short read time; off by default, adjustable or turned off (SC 2.2.1) | Settings |
| **No timers that matter** | Timing counts toward a grade only when the Level says so, and is always shown | Level descriptions |

## Junior conditions

Children 7–12 (`data-knob="junior"`).

| Condition | Rule |
|---|---|
| **Targets** | `button-min-target` ≥ 56 CSS px; larger `keypad-key-size`, `piano-key-width`, `tap-pad-size` |
| **No dragging** | No drag-to-answer, no swipe-only actions, no long-press; every answer is a tap, a key or an instrument note |
| **Fewer choices** | At most the choices the Level needs on one screen; accidental keys appear only when the Level uses them; one primary action per screen |
| **Timer hidden** | The Try timer is hidden by default (it can be shown) |
| **Hints on** | Note names and landmark hints on by default, fading as the Level allows |
| **Warm, short copy** | One short sentence; names the fact; never "wrong!", never baby talk |
| **Easy to stop** | "Stop for now" is always one tap away; stopping keeps the Attempt as abandoned with no penalty and no "are you sure you want to lose…" copy (no exit dark patterns) |
| **Mic blocked by parental controls** | A distinct permission state that says a grown-up can allow it, and offers buttons now |

## Hands-free and alternative input

Every component that takes an answer declares which routes it accepts: **buttons**, **keyboard**, **on-screen piano**, **MIDI**, **mic** and **tap**.

- Every audio route (mic, MIDI, tap) has a non-audio alternative on the same screen: keypad, piano or keyboard. A learner who cannot use sound never hits a dead end.
- Every function works from the keyboard (SC 2.1.1). Single-character shortcuts (A–G, 1–8) are active only while the answer area has focus, and can be turned off or remapped in settings (SC 2.1.4).
- MIDI and mic are offered, never required. Choosing them is a user action; permission is requested only after that choice, with an explanation first.

### Permission states

Mic and MIDI states are explicit, never a silent failure.

| State | Shows | Offers |
|---|---|---|
| Not set up | "Use your instrument to answer" with what is needed | Set up mic / Set up MIDI; or keep buttons |
| Explain (pre-prompt) | Why access is needed, what is and isn't recorded ("Sound is analysed on this device and never saved") | Continue (opens the browser prompt); Use buttons instead |
| Requesting | "Waiting for your browser…" | Cancel |
| Granted / connected | Device name, "Listening" chip, level meter | Calibrate; Switch input |
| Denied | "Microphone access is off for this site" and fix steps for this browser | Try again; Use buttons |
| Blocked by a device setting or parental controls | "A grown-up can allow the microphone in this device's settings" | Use buttons |
| Unsupported | "This browser can't use MIDI keyboards" naming what can: the on-screen piano, keyboard letters, mic | Use the on-screen piano; Use mic |
| Disconnected mid-Try | "Your MIDI keyboard disconnected. The Question is paused." | Reconnect; Answer with buttons (the Try continues) |

## Targets and density

- WCAG floor: 24 × 24 CSS px (SC 2.5.8). Nothing goes below it, including compact teacher rows.
- Learner pages: `button-min-target` at 44 CSS px (SC 2.5.5 enhanced size).
- Junior and Stand: `button-min-target` ≥ 56 CSS px; answer keys at `keypad-key-size`, piano keys at `piano-key-width`, the tap pad at `tap-pad-size`.
- Teacher pages (`data-density="compact"`): `control-size-sm` ≥ 24 CSS px.
- Adjacent answer keys are at least `density-gap` apart.

## Keyboard and focus

- Every interactive element shows `--mn-ring` at `--mn-focus-ring-width` with `--mn-focus-ring-offset`, passing 3:1 on every surface and on `score`. Focus is never hidden under the sticky app bar or Try bar (SC 2.4.11).
- Composite widgets follow their named APG pattern: radio group (Level picker, input source, keypads in single-answer mode), toolbar (keypad rows, piano), grid (keys-grid keypad), tabs, menu button, modal dialog, table, disclosure, switch.
- Try keys (shown in `mn-shortcut-hints`) belong to the Question: they act only while focus is inside the Question or on nothing in particular (where a pedal's key lands). Focus on the Try bar ("Stop for now") or any other control keeps that control's own keys, so a key never answers from outside the answer area.

| Action | Keys |
|---|---|
| Answer | The keypad's own keys (A–G, 1–8, …) |
| Submit / Next | Enter, Space (also pedal) |
| Next | Right Arrow, Down Arrow, Page Down (pedal) |
| Replay sound / previous | Left Arrow, Up Arrow, Page Up (pedal) |
| Hint | H |
| End Try | The "Stop for now" button in the Try bar: it stops at once and shows the stopped Try result, with no confirmation dialog. Never a pedal key |

## Screen readers

- The plate has a text alternative describing what is to be read: "Treble clef, key signature of 2 sharps, 4/4. Two notes: E on the 1st line, C in the 3rd space." The answer is never in the alternative.
- Results are announced in one `role="status"` sentence per Question ("Right. E to C is a minor 6th up."). `role="alert"` only for blocking errors.
- Live input status (listening, connected) is announced on change, not continuously.

## Motion and flashing

- `prefers-reduced-motion: reduce` collapses every `--mn-motion-*` duration ([motion.md](motion.md)).
- Nothing flashes more than three times a second (SC 2.3.1). The metronome beat indicator changes state on each beat without flashing; at tempos above 180 beats a minute the visual pulse shows only the downbeat.
- Wrong answers never shake, buzz or flash.

## Cognitive load and timing

- One Question per screen; one sentence of feedback; the right answer always shown.
- Nothing important leaves on a timer (SC 2.2.1). Toasts stay until dismissed or replaced.
- Errors say what happened and what still works: "We couldn't save this Attempt online. It's kept on this device and will sync later."

## Print

Printed reports follow [print.md](print.md): a white page with ink at full contrast in every theme, notation at full contrast, chrome and temporary tools left off, external link addresses written out, and every state still carried by its icon or words, so a greyscale print reads like the screen.

## Preview requirements

The preview must show: focus on every control; Light and Dark; Junior and Stand beside base for every notation, answer and audio-input component; every right/wrong cue in greyscale; every permission state; target sizes for base, Junior, Stand and compact; and reduced-motion behaviour.
