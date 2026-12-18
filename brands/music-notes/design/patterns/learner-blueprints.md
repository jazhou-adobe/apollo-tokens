# Learner blueprints

Page compositions for learners: children, teen exam students, adults and returners. Each blueprint lists its regions, the `mn-*` components it uses, its states, and how it changes under **Junior** (`data-knob="junior"`) and **Stand** (`data-knob="stand"`). Themes are Light (default) or Dark, by preference.

Every learner page shares: `mn-skip-link`, chrome per [navigation-and-chrome.md](../components/navigation-and-chrome.md#page-chrome-at-a-glance), one `mn-page` with `mn-page__title` (the one `h1`) and the `mn-page__feedback` slot, the optional `mn-footer` after `main` (Help, Privacy, Accessibility statement, Licences; coverage G-09), and empty / loading / error / offline states from [system-blueprints.md](system-blueprints.md). Try screens (Question, feedback, Review mistakes) replace the app bar with `mn-try-bar` and never show the footer.

Two layout classes are defined here because only these blueprints use them:

## Tile grid — `.mn-tile-grid`

The responsive grid of Trainer tiles on home: one column below `md`, two from `md`, three from `lg` inside `content-max`; gap `density-gap`. It is a list (`<ul>`), so tiles are read in order. Junior: never more than two columns.

## Question layout — `.mn-question`

The fixed order of a Question screen inside the Try column (`try-max`), so the eye returns to the same place every Question:

| Part | Holds |
|---|---|
| `.mn-question__prompt` | One line in `body-lg` (Stand: `heading-md`): "Name the interval size between each pair of notes." |
| `.mn-question__plate` | The `mn-staff` (or `mn-score-scroll`), widest element, never crowded |
| `.mn-question__answer` | The answer widget for the chosen input route; replaced (below `md`) or followed (from `md`) by `mn-feedback` after answering |
| `.mn-question__status` | One `role="status"` line for input state and results ("Listening. Play the first note.") |

Order never changes between Questions; keys and plate never move once the Question appears.

---

## Home

The learner's start page.

- Regions: `mn-page__head` with the learner's name and `mn-register-mark`; **Continue** card (`mn-card` with `mn-crop-marks`: last Trainer and Level, primary "Continue"); **Assigned by your teacher** shelf (`mn-shelf` of `mn-assignment-row`, if any, each opening the [assignment detail](#assignment-detail), plus an `mn-attempt-comment--summary` for each teacher comment not yet opened); **Trainers** (`mn-shelf` with `mn-tile-grid` of `mn-trainer-tile`, one per Trainer); **This week** (`mn-practice-week`, whose summary already gives days and minutes; no separate stat row).
- Components: `mn-app-bar`, `mn-bottom-nav`, `mn-card`, `mn-crop-marks`, `mn-register-mark`, `mn-shelf`, `mn-tile-grid`, `mn-trainer-tile`, `mn-assignment-row`, `mn-attempt-comment`, `mn-practice-week`, `mn-button`, `mn-footer`.
- States: first visit (no Continue card; tiles say "Not tried yet"; one line "Pick any Trainer to start."); loading (skeleton tiles); offline ("You're offline. Trainers still work; your Tries sync later."); error (alert; tiles still shown from this device).
- Junior: Continue card first and large; at most six tiles shown with "All Trainers" below; practice week with warm summary; no statistics.
- Stand: not a Stand screen; Stand applies from Trainer start.

## Trainer start

Choose a Level and how to answer, then start.

- Regions: `mn-breadcrumbs` (Home › Intervals); `mn-page__head` (Trainer name, one-line description); **About** (`mn-theory-card--inline` in an `mn-disclosure` "About Intervals", open on the first visit, collapsed after; coverage G-07); **Level** (`mn-level-picker`); **Answer with** (`mn-input-source`, with an inline `mn-permission-card` when MIDI or Microphone is chosen, and `mn-midi-status` or `mn-mic-chip` + `mn-level-meter` once granted); **Options** (`mn-disclosure` holding `mn-switch`es: Show note names, Count-in, Show timer, Wait mode; `mn-chip-group` for clef where the Trainer offers it; `mn-number-stepper` for tempo; `mn-metronome` toggle for rhythm Trainers); primary "Start Try" (`mn-button`, `data-size="lg"`).
- Components: `mn-breadcrumbs`, `mn-theory-card`, `mn-level-picker`, `mn-input-source`, `mn-permission-card`, `mn-midi-status`, `mn-mic-chip`, `mn-level-meter`, `mn-disclosure`, `mn-switch`, `mn-chip-group`, `mn-chip`, `mn-number-stepper`, `mn-metronome`, `mn-button`, `mn-badge`.
- States: remembered Level and route preselected; permission explain / requesting / denied / blocked / unsupported (inline card; "Start Try" still enabled with buttons as the route); assigned ("From your teacher: Level 2, 3 Tries" badge and preset Level); sounds loading ("Loading piano sounds…" with Start enabled for silent Trainers).
- Junior: Level options at most four; Buttons preselected; options collapsed; tempo floor from the Level.
- Stand: hands-free routes listed first; the page reads at distance; Enter or a pedal starts the Try with the current choices.

## Try: Question screen

One Question at a time. The shape is always `mn-try-bar` + `mn-question`; the answer part changes with the input route.

- Shared regions: `mn-try-bar` (`mn-try-bar__trainer`, `mn-try-bar__count` with `mn-try-progress`, `mn-try-bar__status`, `mn-try-bar__end`); `mn-question__prompt`; `mn-question__plate` with `mn-staff` (+ `mn-cursor` on the current note, Interval or bar; `mn-highlight` on a Term or hint target; `mn-staff__description`); `mn-question__answer`; `mn-question__status`; collapsed `mn-shortcut-hints` under the answer on devices with a keyboard.
- Per input route:

| Route | `mn-question__answer` holds | Moving on |
|---|---|---|
| Buttons / keyboard | The `mn-keypad` variant for the Question (`--letters` + `--accidentals`, `--interval-size`, `--interval-number`, `--keys`, `--time-class`, `--choices`, `--verdict`) | Submit on press (or after the last part); Enter / Space for Next |
| On-screen piano | `mn-piano` with `mn-piano__range`; `mn-keypad--accidentals` only when Spelling is asked | Key press answers |
| MIDI | `mn-midi-status` (compact, also in the Try bar), `mn-piano` as echo (`heard`), and "Or answer with buttons" (`mn-disclosure` with the keypad) | The played note answers; Space / pedal for Next |
| Mic | `mn-mic-chip` (in the Try bar), `mn-pitch-meter` (collapsed under the chip), the echo `mn-piano` or the detected note name, "Or answer with buttons" | The played note answers; Space / pedal for Next |
| Tap | `mn-count-in`, `mn-tap-pad` with its timeline under an `mn-staff--rhythm`, `mn-metronome` | Taps answer; the strip is scored when its last bar ends |
| Passage in time (sight-reading, look-ahead) | `mn-score-scroll` replaces the plate; answer by MIDI, mic, tap or letters | The passage plays through or waits (Wait mode) |
| Pick on the staff (inner hearing) | `mn-staff--selectable` and `mn-keypad--verdict` | Enter submits |
| Ear training (listen, then answer) | `mn-playback` above the answer, then the keypad (`--interval-name`, `--chord-quality`, `--choices`) or the piano; see [Try: ear-training Question](#try-ear-training-question) | Submit on press; Enter / Space for Next |

- Components: `mn-try-bar`, `mn-try-progress`, `mn-question`, `mn-staff`, `mn-cursor`, `mn-highlight`, `mn-keypad`, `mn-piano`, `mn-midi-status`, `mn-mic-chip`, `mn-pitch-meter`, `mn-count-in`, `mn-metronome`, `mn-tap-pad`, `mn-score-scroll`, `mn-shortcut-hints`, `mn-kbd`, `mn-disclosure`, `mn-button`.
- Stopping: "Stop for now" goes straight to the stopped Try result (no confirmation); Return or the pedal there is "Try again".
- States: ready; answering; part-answered (multi-part Questions: selected keys with `aria-pressed`, cursor on the next part); input paused (MIDI disconnected or mic lost: inline "The Question is paused" with Reconnect and "Answer with buttons", never a dialog); sounds loading (keypad still works); offline (works fully; saved later).
- Junior: `staff-space` larger with note names on; keypad shows only the Level's choices; timer hidden; "Stop for now" always visible; no shortcut hints.
- Stand: one plate, the prompt and the Try bar; notation at ≥ 2× `staff-space`; hands-free route answers; keypad is the fallback below; Space / Return / arrows (pedals) move on; nothing requires a touch mid-Try; no overlays. Order: the hands-free status first (`mn-midi-status` or `mn-mic-chip` in the Try bar, a listening line in `mn-question__status`), then the large plate; the keypad and the shortcut hints (pedal keys only) sit together in one "Or answer with buttons" (`mn-disclosure`).

## Try: ear-training Question

The Question screen for ear-training Trainers (brief › Ear training: intervals, chord qualities, rhythms, melodies). The order is the same as every Question; only the plate changes: the learner listens first, then answers.

- Regions: `mn-try-bar`; `mn-question__prompt` ("Name the Interval you hear."); `mn-question__plate` holds `mn-playback` (the Play button with Replay count "2 replays left", state words, and a staff only when the Question shows one, e.g. a rhythm to compare); `mn-question__answer` holds the keypad for the Question (`mn-keypad--interval-name`, `--chord-quality`, `--choices` for a melody or rhythm) or the `mn-piano` for "play it back"; `mn-question__status` ("Listening first. Press Play or Space.").
- Components: `mn-try-bar`, `mn-try-progress`, `mn-question`, `mn-playback`, `mn-staff`, `mn-keypad`, `mn-piano`, `mn-shortcut-hints`, `mn-feedback`, `mn-button`.
- Sound starts only from a press (Play, Space or a pedal); nothing autoplays. The answer keys work before, during and after playback: answering never waits on the sound.
- States: ready (not played yet: the answer keys work); playing (the sounding bar shaded by `cursor` when a staff is shown); ended (Replay with the count); replays used up ("No replays left at this Level" in words; never greys out the keys); sounds loading ("Loading sounds…" in the status, Play waits, the keys work); feedback (the same as Try: feedback, with Replay in `mn-feedback__actions` playing the Question again and then the right answer).
- Junior: one choice row of at most four keys (Major · Minor, or Same · Different); note names; replays unlimited. Stand: Play on Space or the pedal; the keys in "Or answer with buttons" only when a hands-free route (MIDI, mic) answers.
- Silent sounds: a muted device shows "Sound is off on this device. Turn it up, or choose a reading Trainer." in the status line; never a dialog.

## Try: feedback

The same screen after an answer; nothing navigates away.

- Regions: the plate keeps the Question with `mn-note-mark`s on every answered note (`correct`, `incorrect` with `mn-staff__ghost` and its note name, `missed`, timing marks); the answer widget shows results (`data-result` on keys or piano keys); `mn-feedback` with `mn-feedback__mark`, `mn-feedback__verdict`, `mn-feedback__fact`, `mn-feedback__answer` (when anything was wrong), optional `mn-feedback__why`, and `mn-feedback__actions` ("Next Question", "Replay").
- Components: `mn-note-mark`, `mn-staff`, `mn-keypad`, `mn-piano`, `mn-tap-pad`, `mn-feedback`, `mn-disclosure`, `mn-button`.
- States: right; wrong (the right answer always shown on the plate, on the keys and in words); partly right ("3 of 4 right" and each Interval named); hint used ("Hint used" in the verdict).
- Junior: warm verdict ("Nearly"), one short fact; "Why?" collapsed.
- Stand: large ✓/✗ mark, verdict and fact on one line; the ghost note and its name carry the answer at distance; Next on Space, Return or pedal; optional auto-advance from settings.
- Never: shake, flash, red screen, failure sound, a dialog.

## Try result

The end of a Try.

- Regions: `mn-page__head` ("Intervals · Level 2"); `mn-milestone` (only when earned); `mn-try-result` (`mn-try-result__grade` with `mn-grade` in a crop-marked card, `__score`, `__time`, `__best`, `__explain`, `__step-up`, `__breakdown` with an `mn-table` and the wrong Questions as small plates with `mn-note-mark`s, `__actions`).
- Components: `mn-app-bar`, `mn-try-result`, `mn-grade`, `mn-milestone`, `mn-crop-marks`, `mn-disclosure`, `mn-table`, `mn-staff`, `mn-note-mark`, `mn-button`.
- States: finished; stopped early ("Stopped after 4 Questions. Saved in History."; grade only if at least half were answered); saving; saved offline; save failed (alert: "Kept on this device. Try again later.").
- Junior: grade plus one encouraging musical fact; breakdown collapsed; "Try again" and "Home" only.
- Stand: grade, score and "Try again" readable at distance; Enter / pedal = Try again.

## History

Every Attempt, finished or abandoned, and the learner's own practice log.

- Regions: `mn-page__head`; `mn-tabs` "Attempts" · "Practice log". **Attempts**: filters (`mn-chip-group` for Trainer, Level select, date range as an `mn-date-field` range; a `bottom` `mn-sheet` below `md`); list of `mn-attempt-row`s grouped by week; "Show earlier Attempts" (`mn-button--secondary`). An Attempt opens its detail: the Try result layout read-only, with the teacher's `mn-attempt-comment` (view) above the breakdown when there is one. **Practice log**: `mn-practice-log` (coverage G-22) directly in the tab panel, with no box of its own: the note, the form at the reading measure (Edit loads an entry into it, "Save entry" updates it in place, Cancel leaves it as it was), then the ruled list of entries; the note says logged practice never changes practice minutes or the practice week.
- Components: `mn-tabs`, `mn-chip-group`, `mn-chip`, `mn-select`, `mn-date-field`, `mn-sheet`, `mn-attempt-row`, `mn-attempt-comment`, `mn-practice-log`, `mn-grade`, `mn-badge`, `mn-list-row`, `mn-button`, `mn-empty-state`, `mn-skeleton`, `mn-footer`.
- States: empty ("No Tries yet. Your History fills in as you practise."); filtered to nothing ("No Attempts match. Clear filters."); loading; error; offline ("Showing Attempts saved on this device").
- Junior: last 10 Attempts, no filters; the practice log with minutes chips. Stand: not a Stand screen.

## Review mistakes

Step through the wrong Questions of one Attempt, one at a time (coverage P-01). Opened from the Try result's "Review mistakes" or an Attempt detail. It is a Try-shaped page because each step is a Question plate, but nothing is graded and nothing is saved as an Attempt.

- Regions: `mn-try-bar` with "Review · Intervals, Level 2", the count "Mistake 1 of 2" (`mn-try-progress` without right/wrong), and "Done" in `__end`; `mn-question`: `__prompt` (the Question's own prompt), `__plate` (the Question plate with `mn-note-mark`s: your answer `incorrect` with its words, the right note as `mn-staff__ghost` with its name), `__answer` holding an `mn-feedback` in the wrong state (verdict "Not quite", `__answer` "You chose Tone. It's 1.5 tones.", `__fact` the musical fact, `__why` open) and `mn-feedback__actions` ("Replay" with `mn-playback` for ear-training and sounding Questions, "Next mistake", "Previous"); `__status`. After the last step: a short end panel "That's both. Practise these 2 again?" with the primary "Practise these" (a Try of just these Questions' kinds at the same Level) and "Back to the result".
- Components: `mn-try-bar`, `mn-try-progress`, `mn-question`, `mn-staff`, `mn-note-mark`, `mn-feedback`, `mn-playback`, `mn-button`, `mn-kbd`, `mn-shortcut-hints`, `mn-empty-state`.
- Keyboard and pedals: Right Arrow / Space / pedal = next mistake; Left Arrow = previous; Enter on the end panel = Practise these.
- States: stepping; last step (end panel); no mistakes ("Nothing to review: every Question was right." with Try again); loading (skeleton plate); offline (works from the device).
- Junior: one fact per step, "Why?" closed; at most five mistakes then "Practise these". Stand: plate at Stand size, Next on the pedal; Replay on R.
- Never: a score, a grade, a timer, red screens; every step shows the right answer.

## Assignment detail

What the teacher asked for, from the learner's side (coverage P-05). Opened from an assignment row on Home or Trainer start's "From your teacher" badge.

- Regions: `mn-breadcrumbs` (Home › Intervals, Level 2); `mn-page__head` (title "Intervals · Level 2 · 3 Tries", the teacher's name); a **lead**: one sentence of where the learner is ("You've done 2 of 3 Tries. Your best is B; the pass mark is at least B.") and the primary "Start Try 3" (opens Trainer start with the Level set); **What to do**, an `mn-page-section` (`data-kind="facts"`, at the reading measure, no enclosing panel) holding a short list with an icon per line: due date in words ("Due Fri 21 Nov. You can still practise after that."), Tries required, pass mark as a grade, allowed answer routes, timing counts or not; **Your Tries** (an `mn-shelf` of `mn-attempt-row`s for this assignment; the one grouped surface on the page); **Teacher's comment** (`mn-attempt-comment` view, when there is one on any of these Attempts).
- Components: `mn-breadcrumbs`, `mn-button`, `mn-page-section` (layout), `mn-shelf`, `mn-progress`, `mn-attempt-row`, `mn-grade`, `mn-badge`, `mn-attempt-comment`, `mn-empty-state`, `mn-footer`.
- States: not started ("No Tries yet."); in progress; done ("Done: 3 of 3 Tries, best A."; Start becomes "Practise again"); past the due date (says the date neutrally, "You can still practise"; never "late"); removed by the teacher (system-state not found); offline (read from the device).
- Junior: the lead and Start only, with the due day and Tries left in one sentence. Stand: not a Stand screen.

## Statistics

How accuracy and speed change over time, per Trainer.

- Regions: `mn-page__head` with Trainer select; a **lead**: one finding sentence in `body-lg` (the change that matters most, compared only with the learner's own past) and one primary `mn-button` that acts on it ("Practise augmented 2nds"); then `mn-tabs` (Accuracy · Time · Weakest); each panel holds an `mn-chart--line` or `mn-chart--bar` with `mn-chart__finding`, `mn-legend` and the data-table disclosure; the Weakest tab lists the slowest notes, Keys or Interval names in an `mn-table` with a "Practise these" button that starts a Try at the matching Level. No row of equal-weight stats: the lead carries the headline number.
- Components: `mn-select`, `mn-tabs`, `mn-chart`, `mn-legend`, `mn-disclosure`, `mn-table`, `mn-button`, `mn-empty-state`, `mn-skeleton`.
- States: not enough data per Trainer ("Finish 2 Tries at a Level to see a trend."); loading; error.
- Junior: one chart (Accuracy) and one sentence; no Weakest table. Stand: not a Stand screen.

## Skill map

The grade-aligned path through all Trainers.

- Regions: `mn-page__head` with exam board choice (`mn-select`: AMEB, ABRSM, Trinity, or "No exam board"); `mn-skill-map` with `mn-skill-map__group`s by skill and grade; a legend of node states in words (`mn-legend`).
- Components: `mn-select`, `mn-skill-map`, `mn-legend`, `mn-popover` (what a grade covers), `mn-badge`.
- States: nothing started (every node "Not started", "Suggested next" on the first); loading; error. Never locked.
- Junior: one group at a time with "Next group" button. Stand: not a Stand screen.

## Settings

Audio, MIDI, mic calibration, knobs and display.

- Regions (each an `mn-panel` with `mn-panel__head`):
  - **Instrument** (first; coverage G-03): `mn-instrument-picker` (piano, violin, cello, guitar, flute, clarinet in B♭, trumpet in B♭) with the chosen instrument's profile: default clefs, range, and how it is written versus how it sounds in words ("Written a tone higher than it sounds. Mic and MIDI mark the written note."). Changing it changes default clefs and how mic and MIDI judge notes, from the next Try.
  - **Display**: theme (`mn-radio` group: Light, Dark, Match device), knob (`mn-radio` group: Standard, Junior, Stand, each with one line of what changes), staff size (`mn-slider` with a live one-bar `mn-staff`), uniform stems (`mn-switch`), page tint (`mn-radio` group), show note names by default (`mn-switch`).
  - **Answering**: default route (`mn-input-source`), keyboard shortcuts on/off and remap (`mn-switch`, a list of `mn-kbd` with "Change"), pedal mapping, auto-advance after feedback (`mn-switch` + `mn-number-stepper` seconds, off by default).
  - **MIDI**: `mn-midi-status` (full) with device `mn-select` and a test strip (`mn-piano` echo).
  - **Microphone**: `mn-permission-card` (current state), `mn-mic-chip`, `mn-level-meter`, `mn-pitch-meter`, `mn-calibration` (mic and latency).
  - **Sound**: metronome and piano volume (`mn-slider`), metronome click pattern.
  - **Practice goal**: days a week (`mn-number-stepper`), rest day (`mn-chip-group`), show timer (`mn-switch`).
  - Save is immediate per control with `mn-toast` "Settings saved."; destructive "Reset History…" last, with an `mn-dialog`.
- Components: `mn-panel`, `mn-instrument-picker`, `mn-radio`, `mn-slider`, `mn-switch`, `mn-staff`, `mn-input-source`, `mn-kbd`, `mn-number-stepper`, `mn-midi-status`, `mn-select`, `mn-piano`, `mn-permission-card`, `mn-mic-chip`, `mn-level-meter`, `mn-pitch-meter`, `mn-calibration`, `mn-chip-group`, `mn-toast`, `mn-dialog`, `mn-button--destructive`.
- States: MIDI unsupported (the MIDI panel says so and names alternatives); mic denied/blocked (fix steps); calibration measuring/result/failed; saved; save failed (inline alert per panel).
- Junior: Instrument, Display and Practice goal only, with "Ask a grown-up" (`mn-grown-up-gate`) before MIDI and Microphone. Stand: settings stay standard size; switching to Stand shows a preview plate at Stand size.
