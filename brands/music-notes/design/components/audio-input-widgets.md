# Audio input widgets

How the instrument, the microphone and a tap answer a Question, and how their state is made explicit: the **instrument profile** (which instrument, and how its transposition changes what mic and MIDI hear), the **input source** picker, the **permission card**, **MIDI status**, the **mic listening chip**, the **level** and **pitch meters**, **calibration**, the **metronome** with **count-in**, and the **tap pad** with timing feedback. "Sound out" covers the one widget that makes sound for a Question: **Question playback**. Read [accessibility.md](../foundations/accessibility.md#hands-free-and-alternative-input) first.

Shared rules for every audio input widget:

- Audio input is offered, never required. Every screen that listens also offers a non-audio route (keypad, piano or keyboard) on the same screen.
- Permission is asked only after the learner picks mic or MIDI, with an explanation first; never on page load.
- Every state is explicit and in words: not set up, explaining, requesting, connected or listening, denied, blocked, unsupported, disconnected, and fallback to buttons.
- `listening` / `listening-foreground` means "the mic or MIDI is live and hearing". Nothing else uses it.
- Nothing flashes; meters and beats change state calmly ([motion.md](../foundations/motion.md#notation-and-try-motion)).
- Sound is analysed on the device. The UI says so, and never claims an accuracy figure.

## Instrument profile — `.mn-instrument-picker`

Which instrument the learner plays, on onboarding, Trainer start and settings. It sets the default clefs and how mic and MIDI judge the written note.

- Anatomy: `.mn-instrument-picker` (`data-state="choosing|chosen"`), `.mn-instrument-picker__options` (a radio group, `role="radiogroup"`, label "Your instrument"), `.mn-instrument-picker__option` (a radio card: the name, the clefs, "Sounds as written" / "Sounds a tone lower" / "Sounds an octave lower"; `aria-checked`, a check icon on the chosen one), `.mn-instrument-picker__profile` (the chosen instrument), `.mn-instrument-picker__transposition` (the transposition as a sentence: "Clarinet in B♭ sounds a tone lower than written.", "Guitar sounds an octave lower than written.", "Violin sounds as written."), with the written note and, for a transposing instrument, the sounding note on two small plates ("Written C5", "Sounds B♭4"), `.mn-instrument-picker__range` (the typical written range in words, "Written range: E3 to C7", labelled illustrative; a Level uses less), `.mn-instrument-picker__judging` (how mic and MIDI judge: "Mic and MIDI judge the written note: when you play written C5, the mic hears B♭4, and your C5 is marked right.").
- The brief's first instruments, in this order: Piano (treble and bass, grand staff), Violin (treble), Cello (bass, tenor, treble), Guitar (treble, sounds an octave lower), Flute (treble), Clarinet in B♭ (treble, sounds a tone lower), Trumpet in B♭ (treble, sounds a tone lower).
- **Judging through the transposition**: a heard MIDI note or mic pitch is moved by the instrument's transposition (written = heard − transposition: +2 semitones for B♭ instruments, +12 for guitar) before it is compared with the staff. Feedback names the written note; the profile always says what the mic will hear. MIDI keyboards are pianos, so MIDI on a transposing instrument profile is offered only when the learner turns on "My MIDI keyboard plays concert pitch" in settings.
- Tokens: options as `mn-input-source` options (`surface-card`, `border`, chosen `border-width-heavy` `foreground` with a check); profile `surface-card`, `border`, `radius-md`, `density-inset`; transposition `type-heading-md-*`; plates are `mn-staff`.
- **Accepts**: buttons and keyboard (arrows move and choose within the group, one tab stop).
- Junior: options show the name and the transposition only (no clef line); the profile sentence stays. Stand: no change (set before a Try, never during one).
- **Never colour alone**: the chosen option has a check, a heavy boundary and `aria-checked`; transposition is a sentence and two labelled plates.

## Input source — `.mn-input-source`

Chooses how to answer, on Trainer start and in settings.

- Anatomy: a radio group (`role="radiogroup"`, label "Answer with") of `.mn-input-source__option`s, each a large radio card with an icon, a name and one line: "Buttons — tap or click the answer", "Keyboard letters", "On-screen piano", "MIDI keyboard — most exact for pitch and timing", "Microphone — play your instrument", "Tap — tap the rhythm". Each option has `.mn-input-source__status` in words ("Ready", "Not set up", "Not available in this browser").
- Only the routes the Trainer supports are shown (a rhythm Trainer offers Tap and Keyboard Space, an Intervals Trainer offers Buttons, Keyboard, Piano, MIDI).
- Tokens: `surface-card`, `border`; selected option has a `border-width-heavy` `foreground` boundary and a check; status words in `muted-foreground`; an unavailable option is `aria-disabled` with its reason.
- Choosing MIDI or Microphone opens the permission card inline under the group (not a dialog).
- **Accepts**: buttons, keyboard (arrows within the group).
- Junior: Buttons is preselected; Mic and MIDI are listed but say "Ask a grown-up to set this up" when blocked.
- Stand: the hands-free routes are listed first, with "Recommended on a music stand" on MIDI and Mic; the chosen route is remembered for Stand.
- **Never colour alone**: check glyph, heavy boundary and status words.

## Permission card — `.mn-permission-card`

The pre-prompt and recovery card for mic and MIDI, inline on Trainer start, settings and the system permission blueprint.

- Anatomy: `.mn-permission-card__title` ("Use your microphone"), `.mn-permission-card__reason` (why and what happens to the sound: "Music Notes listens for the notes you play. Sound is analysed on this device and never recorded or sent."), `.mn-permission-card__steps` (fix steps for this browser and device, when denied or blocked), `.mn-permission-card__actions` (primary "Continue" or "Try again"; secondary "Use buttons instead").
- `data-state`:

| `data-state` | Title / message | Actions |
|---|---|---|
| `explain` | Why, and what will appear next ("Your browser will ask to use the microphone.") | Continue · Use buttons instead |
| `requesting` | "Waiting for your browser…" (`aria-busy`) | Cancel |
| `granted` | "Microphone on." with an `mn-mic-chip` and an `mn-level-meter` | Calibrate · Done |
| `denied` | "Microphone access is off for this site." + steps for this browser | Try again · Use buttons instead |
| `blocked` | "A device setting or parental controls block the microphone. A grown-up can allow it in Settings." | Use buttons instead |
| `unsupported` | "This browser can't use MIDI keyboards. You can answer with the on-screen piano, keyboard letters or the microphone." | Use on-screen piano · Use microphone |
| `insecure` | "MIDI needs a secure (https) connection." | Use on-screen piano |

- Tokens: `surface-card`, `border`; the icon disc in `info`, or `warning` for denied, blocked, unsupported and insecure, always with words; never `destructive`.
- Focus moves to the title when the state changes; the change is announced in `role="status"`.
- Junior: shorter reason; the blocked state names "a grown-up".
- Stand: shown on Trainer start only, never mid-Try.

## MIDI status — `.mn-midi-status`

The state of the MIDI connection: full form in settings and Trainer start, compact form in the Try bar.

- Anatomy: `.mn-midi-status__device` (device name: "Yamaha P-45 (example device)"), `.mn-midi-status__message` (state in words), `.mn-midi-status__actions` (Connect, Choose device, Test, Use buttons instead).
- `data-state`: `not-set-up` ("No MIDI keyboard set up"), `requesting` ("Waiting for your browser…"), `connected` ("Connected: <device>" with a cable icon; compact form shows "MIDI" and the device's short name), `hearing` (a key is down: `listening` boundary and the note name, "Heard G4"), `disconnected` ("Disconnected. The Question is paused." with Reconnect and "Answer with buttons"), `denied`, `unsupported` (as the permission card), `fallback` ("Answering with buttons" with "Reconnect MIDI").
- Tokens: `surface-tray` / `surface-tray-foreground` (compact) or `surface-card` (full); `listening` / `listening-foreground` only for `hearing`; `warning` icon for `disconnected` and `denied`.
- Disconnect mid-Try pauses the Question inline (never a dialog) and offers buttons; the Try continues either way.
- **Accepts**: MIDI note-on messages for answers; the status itself is operated by buttons and keyboard.
- **Never colour alone**: every state has words and an icon (cable, cable-off, prohibited sign).

## Mic chip — `.mn-mic-chip`

A compact listening indicator for the Try bar and the permission card.

- Anatomy: `.mn-mic-chip__icon` (microphone; with a slash when off), `.mn-mic-chip__label` ("Listening", "Hearing G4", "Too quiet", "Mic off", "Paused").
- `data-state`: `off`, `listening` (live, no note: `listening` boundary, word "Listening"), `hearing` (a pitch is detected: `listening` / `listening-foreground` fill, note name), `too-quiet`, `paused` (between Questions or while feedback shows), `denied`.
- No glowing or pulsing dot; the state is the icon, the word and the boundary.
- Also a toggle (`aria-pressed`) to pause listening. Under Stand it is read-only during a Try (pausing is via "Stop for now").
- `radius-pill`, `label` type (Stand raises `type-label-size`).

## Level meter — `.mn-level-meter`

The mic input-activity meter: is sound reaching the app?

- Anatomy: `.mn-level-meter__track` (height `meter-height`, `muted`), `.mn-level-meter__fill` (`foreground`; `listening` while hearing a pitched note), `.mn-level-meter__label` (words: "Quiet", "Good", "Too loud").
- `role="meter"` with `aria-valuetext` in words; announced only on a change of band.
- `data-state`: `silent`, `too-quiet`, `good`, `clipping` (label "Too loud — move the device back", tick marks at the band edges). No peak flash.
- Shown in settings, the permission card and calibration; in a Try only under the mic chip's disclosure, never under the plate.

## Pitch meter — `.mn-pitch-meter`

What note the mic hears and how in tune it is: for mic calibration, the instrument check before a mic Try, and the intonation line in feedback.

- Anatomy: `.mn-pitch-meter__note` (detected note in `numeral-lg`: "A4"), `.mn-pitch-meter__scale` (a horizontal cents scale from flat to sharp with a centre tick, height `meter-height`), `.mn-pitch-meter__needle` (a `foreground` rule at `border-width-heavy`), `.mn-pitch-meter__cents` ("+12 cents, a little sharp" in `numeral-md` and words).
- `data-state`: `none` ("Play a note"), `flat`, `in-tune` (needle within the centre band: ✓ and "In tune"), `sharp`. The band edges are tick marks, the words name the state; the scale is never a red/green gradient.
- `role="meter"` with `aria-valuetext` "A4, 12 cents sharp".

## Calibration — `.mn-calibration`

Mic and latency set-up: does the app hear the instrument, and how late does audio arrive?

- Anatomy: `.mn-calibration__steps` (an ordered list: 1 "Play any note" with an `mn-level-meter`; 2 "Play A" with an `mn-pitch-meter`; 3 "Tap along to 8 clicks" with an `mn-tap-pad`), `.mn-calibration__result` (results in words and `code` type: "Your setup hears notes well. Timing offset: 42 ms, now corrected."), `.mn-calibration__actions` (Start, Retry, Done, Skip).
- `data-state`: `instructions`, `measuring` (`aria-busy`, metronome running), `result`, `failed` ("We couldn't hear enough taps. Try tapping on the clicks, or skip and use buttons.").
- Headphones tip in one line ("Wired headphones help the mic hear only your instrument").
- **Accepts**: mic, MIDI, tap, keyboard Space; operated by buttons and keyboard.
- Junior: a grown-up path ("Ask a grown-up to help set up"). Stand: steps readable at distance, Space starts and taps.

## Metronome — `.mn-metronome`

Tempo and beat for rhythm Trainers, sight-reading lines and tap calibration.

- Anatomy: `.mn-metronome__tempo` (♩ = 72 in `numeral-lg`, drawn `aria-hidden` with visually hidden words beside it, "Tempo: 72 crotchet beats a minute"; with an `mn-number-stepper` on Trainer start), `.mn-metronome__beats` (one `.mn-metronome__beat` per beat in the bar, numbered 1–4 in `numeral-md`), `.mn-metronome__toggle` (Sound on/off, `aria-pressed`, and the click pattern: every beat, beats 2 and 4, once a bar, silent after count-in).
- `data-state`: `stopped`, `count-in`, `running`, `muted` (visual beats only, "Sound off" in words).
- The current beat takes the `cursor` boundary at `border-width-thick` and `aria-current="true"`; beat 1 is a larger cell. It changes state on each beat; it never flashes or glows. Above 180 beats a minute only the downbeat changes.
- Tokens: `surface-panel`, `border`, `cursor`, `numeral-*`, `meter-height` for the beat-cell height.
- **Accepts**: buttons and keyboard (T tap-tempo is not offered; tempo comes from the Level and the stepper).

## Count-in — `.mn-count-in`

The visible "get ready" before anything is played or tapped. Every timed route starts with one.

- Anatomy: `.mn-count-in__label` ("Get ready: one bar of 4"), `.mn-count-in__beat` (the current count "1 2 3 4" in `numeral-xl`, one beat at a time, the others small).
- Sits above the plate (inside the answer area), never covering notation. The current beat has the `cursor` boundary; the learner's first note or tap is expected on the beat after the last count.
- `data-state`: `waiting` ("Press Space or Start to begin"), `counting`, `done`.
- Always present before a timed passage, also when the metronome is muted. Announced once ("Count-in, 4 beats") rather than per beat.
- Stand: `type-numeral-xl-size` raised; Space and pedal start it.

## Tap pad — `.mn-tap-pad`

Tap-the-rhythm against the metronome, with timing feedback.

- Anatomy: `.mn-tap-pad__target` (the big tap area at `tap-pad-size`, a `<button>`), `.mn-tap-pad__label` ("Tap", or "Tap with Space"), `.mn-tap-pad__timeline` (an `mn-staff--rhythm` strip under the written rhythm with a beat line), `.mn-tap-pad__tick` (one per tap on the timeline), `.mn-tap-pad__summary` ("9 of 11 on time · 1 early · 1 missed").
- `data-state` on the pad: `waiting`, `count-in`, `listening` (taps are recorded: `listening` boundary, "Tapping…"), `scored`.
- `data-result` on each tick: `on-time` (✓ tick on the beat line), `early` (tick before the note with "−85 ms"), `late` ("+120 ms"), `extra` (✗ tick where no note starts, "Extra tap"), and missed notes carry an `mn-note-mark` with "Missed". Offsets in `code` type; the window for "on time" comes from the Level and is stated on Trainer start.

| Property | Token |
|---|---|
| Pad size | `tap-pad-size` |
| Pad fill / boundary | `surface-card` / `border` at `border-width-heavy` |
| Listening | `listening` boundary, "Tapping…" |
| Tap response | `press-scale` on `motion-fast` |
| On time / early, late, extra outside the window | `correct` / `incorrect` ticks with glyphs and words |

- **Accepts**: tap (pointer down on the pad, since timing needs the press moment; the pad is the only control that activates on press), keyboard Space, MIDI (any note-on counts as a tap), mic (onset detection, optional).
- Timing is corrected by the calibration offset.
- Junior: `tap-pad-size` larger; on-time window from the Level (wider at Junior Levels); summary in words only, offsets in the disclosure.
- Stand: `tap-pad-size` larger, but taps come from Space, a pedal or MIDI; the timeline and summary are readable at distance.
- **Never colour alone**: ticks have position, glyph and offset words; the summary counts each kind in words.

## Sound out: Question playback — `.mn-playback`

Plays the sound a Question needs, on the device: a plate (rhythm error detective, inner hearing), a starting pitch (a tuning note before singing or playing), a tonic chord (puts the key in the ear), an Interval, a chord, a melody or a rhythm (ear training). The feedback panel's "Replay" targets it.

- Anatomy: `.mn-playback` (a `<section>` named by what it plays, "Play the Interval"; `data-state`, `data-content` = `plate | pitch | chord | interval | melody | rhythm`; owns the scoped keys), the optional plate (an `mn-staff`, or `mn-staff--rhythm` for rhythms; omitted when the Question is heard, not read), `.mn-playback__countdown` (inner hearing: the seconds left in `numeral-xl` beside "seconds to read silently", on `surface-panel`; the numeral is `aria-hidden`), `.mn-playback__status` (`role="status"`, one sentence per state), `.mn-playback__controls` (Play / Start / Play it now / Stop / Replay as one primary `mn-button` with its key cap; a "Slower" `mn-switch`), `.mn-playback__count` ("Replays left: 1 of 2", or "No replays left", the Replay button's description).
- `data-state`:

| `data-state` | Shows | Status words |
|---|---|---|
| `loading` | Play `aria-disabled`; `aria-busy` on the section | "Getting the sound ready…" |
| `ready` | Play (Start for inner hearing) | "Press Play or Space to hear the Interval." Inner hearing: "Press Start or Space. You hear the key chord, then read silently for 30 seconds before it plays." |
| `reading` | The countdown; the button says "Play it now" | "Read it silently and hear it in your head. It plays when the count reaches 0, or press Play it now." (said once, not per second) |
| `playing` | Stop; on a plate, the sounding bar carries the bar-scope `mn-cursor` (a bracket under the bar, labelled "Playing"): never a fill behind notation, so notation keeps its 7:1 | "Playing the passage." |
| `ended` | Replay (secondary) with the count; `aria-disabled` with "No replays left" when the Level's replays are used | "Played. You can replay it once more." |

- Sound: synthesised on the device (Web Audio) and started only by a press: Play, Space on the region, a pedal, or the feedback's Replay. Never on page load, never on a new Question by itself; the reading countdown ends in playback only because the learner pressed Start. One playback sounds at a time; a new Question stops it.
- Replays: the Level sets how many (default 2); the first play is not a replay. "Slower" plays at two thirds of the tempo and never changes the grade.
- Tokens: gap `density-gap`; status `type-body-*`; countdown `surface-panel` / `surface-panel-foreground`, `radius-md`, numeral `type-numeral-xl-*`; count `muted-foreground`, `type-label-*`; plate `score`, `cursor` for the sounding bar.
- **Keys** (scoped to the region, never page-wide): **Space** plays, starts, stops or replays when the region (not a button) has focus; on the focused button Space is native; **Left** or **Page Up** replays after it ended (pedal); Next Question keys belong to the Question.
- **Accepts**: buttons and keyboard (pedal keys). It takes no answer itself.
- Junior: Slower on by default; at least three replays at Junior Levels; status in short words. Stand: Space and pedals play and replay; the key caps are hidden; the cursor label is dropped and the bracket is `border-width-heavy`.
- **Never colour alone**: the state is the button's words and icon (play, stop, replay), the status sentence and the count; the sounding bar is a bracket shape.

## Agent recipe

1. Offer only the routes the Trainer supports in `mn-input-source`; keep buttons available.
2. Choosing mic or MIDI shows `mn-permission-card` in `explain` before any browser prompt.
3. Show live state with `mn-mic-chip` or the compact `mn-midi-status` in the Try bar.
4. Start every timed passage with `mn-count-in`; tap with `mn-tap-pad`; calibrate before the first mic or tap Try.
5. On disconnect, pause inline and offer buttons; never a dialog.
6. Set the instrument with `mn-instrument-picker` before any mic or MIDI Try on a transposing instrument; judge the written note.
7. Anything a Question plays goes through `mn-playback`: started by a press, replays counted, the sounding bar marked with the bar cursor.
