# Controller logic

What every Music Notes element does on click, tap, key, pedal, instrument note, mic pitch, timer and server result. The machine-readable source is [`controllers.json`](controllers.json) (schema `Controllers` in [`../preview/spec-types.ts`](../preview/spec-types.ts)); the live reference with transition tables, state diagrams and demos is **/design/behavior**, which renders every table from the JSON. Component ids in `appliesTo` resolve to [`specs/*.json`](specs/) (a component id is its root class without `mn-`), and every component spec lists the same controllers back; page-level controllers are listed per archetype in [`../patterns/page-structures.json`](../patterns/page-structures.json); motion that follows a controller's state names it in [`motion.json`](motion.json).

Each controller is a finite state machine:

- **states**: id, meaning, UI and ARIA per state. The id is the component's `data-state` value.
- **initial**: the state on first render.
- **events**: id and the real triggers (pointer release, Enter, Space, a scoped shortcut, a pedal key, a MIDI note-on, a stable mic pitch, a tap, the audio clock, a timeout, a server answer).
- **transitions**: from (a state or `*`), event, optional guard, to, effects, announce (live-region text or "none") and focus (where focus moves, if it moves).
- **validation**, **keyboard**, **inputs** (the answer routes it listens to), **invariants** and the **implementation** path.

## Principles

These apply to every controller and win over any local shortcut.

1. **A wrong answer is information, never punishment.** No controller shakes, buzzes, flashes, plays a failure sound or fills a surface with incorrect. Every wrong result shows the right answer on the plate, on the answer widget and in one sentence.
2. **Nothing opens on its own during a Try.** Feedback is an inline panel; a lost MIDI keyboard or mic pauses the Question inline; toasts are dropped while a Try runs; under Stand no overlay opens mid-Try. "Stop for now" never confirms.
3. **No time pressure.** No clock runs while a Question is paused, while feedback shows, while the tab is hidden, or behind a dialog: opening a modal pauses anything timed beneath it, and timed things resume only on Play with a fresh count-in. Timing counts toward a grade only when the Level says so, and is shown.
4. **One message at a time, and nothing leaves on a timer.** One toast region shows one toast; a newer one replaces it; it leaves by Dismiss, Undo or replacement. Status lines are replaced, not expired.
5. **Announcements:** role="status" (polite) is the default, rendered empty from first paint and filled in. Exactly one status announcement per Question result. role="alert" only when an action did not happen and the person must act. Counts, beats and per-note results are never announced one by one.
6. **Focus follows only the person's own action:** a new Question focuses the Question region; feedback focuses "Next Question"; a Try result focuses its heading; a page arrival focuses its h1 (tabIndex -1); a dialog returns focus to its trigger. Status, progress, meters and connection changes update in place.
7. **Every answer route fires the same events.** Pointer release, Enter/Space, a scoped shortcut, a piano key, a MIDI note-on, a stable mic pitch and a tap all reach the same answer and answer-part transitions. Answer widgets activate on release (sliding off cancels); only the tap pad acts on press, because timing needs the press moment.
8. **Answer shortcuts belong to the Question:** they live on the Question region, never on window, work only while it owns focus, take no modifier keys, and can be turned off or remapped. Pedal keys (Space, Return, arrows, Page Up/Down) move a Try on; "Stop for now" is never a key.
9. **Audio input is offered, never required.** Permission is asked only after the learner picks mic or MIDI and reads why; every state (explain, requesting, granted, denied, blocked, unsupported, insecure, disconnected, fallback) is said in words; a buttons route is on the same screen in every state.
10. **Every timed passage starts with a count-in, also when muted.** Beats and play cursors follow the audio clock, never an interval timer. Tap timing is corrected by the calibration offset and scored against the Level's on-time window.
11. **Sound starts only from the person's press.** Nothing autoplays on page load or on a new Question; a countdown counts only after a press started it; a hidden tab stops every sound and every clock.
12. **Practice minutes count only time spent in Trainers.** The practice log is the learner's own record: saving, editing or deleting an entry never changes practice minutes, the practice week, milestones or the skill map.
13. **No double submit:** while busy, further activations are ignored; the trigger keeps focus with aria-busy and aria-disabled and a busy label, never the disabled attribute. Every request has a 10-second timeout path. Failure and timeout keep every input and say nothing was lost.
14. **Validation timing:** never while pristine; first on blur after typing; once invalid, on every input; submit validates every field and focuses an error summary. Choice controls validate at once. Messages name the problem and the fix in the teacher's voice, never "Invalid" or "Wrong".
15. **Never colour alone, never ranked, never locked.** State is carried by data-state, ARIA, glyph and words. Lists never sort students by grade, accuracy or practice time; Levels and skills are never locked.
16. **Reduced motion:** transitions use --mn-motion-* tokens, which collapse under prefers-reduced-motion: reduce; scrolling scores page a system at a time and cursors step. No state depends on motion.
17. **State is observable:** the state id is the data-state value on the component root, the readout on /design/behavior, and the id in this file, so tests and agents can assert transitions.

## How a Try fits together

1. **Trainer start.** `level-picker` holds the Level; `input-source` holds the route; `instrument-profile` holds the clefs and the transposition mic and MIDI are judged through. Choosing Microphone or MIDI keyboard opens the permission card inline (`mic-permission` or `midi-connection` in `explain`); under Junior, `grown-up-gate` comes first. The browser is asked only from Continue. A failed set-up falls back to buttons, so "Start Try" always works. Enter (or a pedal under Stand) starts.
2. **Question.** `try-question` presents the Question and focuses its region. `question-playback` sounds it only when the learner presses Play (inner hearing adds the key chord and a silent reading countdown, which "Play it now" skips). `answer-shortcuts` attaches to the Question region only. `keypad-answer`, `piano-keyboard`, `fingerboard-answer`, `staff-selection`, `staff-span`, a MIDI note-on or a mic pitch all call the same `record`, which fires `answer-part` while parts remain and `answer` for the last part. `hint-reveal` states the grade effect before a hint is used. Timed Questions run `count-in` first, then `tap-rhythm` or `score-playback`; paged passages turn with `score-page-turn`, by pedal or button only.
3. **Feedback.** `checking → feedback` marks the plate, the keys and one `mn-feedback` panel, announces once, and focuses "Next Question". Nothing shakes; the right answer is always shown.
4. **Interruptions.** A lost MIDI keyboard or mic pauses the Question inline (`paused`) with Reconnect and "Answer with buttons"; no clock runs. A hidden tab stops sound and timed passages. Nothing opens on its own; toasts are dropped and banners are deferred during a Try.
5. **End.** The last Next, or "Stop for now" (no confirmation, never a key), hands over to `try-result`, which shows and announces the result at once, focuses its heading, and saves behind it (`saving → finished | stopped | saved-offline | save-failed`). Only Trainer time counts toward practice minutes; the `practice-log` never adds to them.

## Index

59 controllers.

| Group | id | Applies to | Initial | Implementation |
|---|---|---|---|---|
| The Try | `try-question` | try-bar, keypad, piano, feedback, staff, cursor, highlight, note-mark, try-progress | presenting | `preview/controllers/useTryQuestion.ts` |
| The Try | `answer-shortcuts` | keypad, piano, shortcut-hints | inactive | `preview/controllers/useAnswerShortcuts.ts` |
| The Try | `keypad-answer` | keypad | ready | `preview/components/music/keypad.tsx` |
| The Try | `piano-keyboard` | piano | answer-ready | `preview/components/music/piano.tsx` |
| The Try | `fingerboard-answer` | fingerboard, feedback | ready | `preview/components/music/fingerboard.tsx` |
| The Try | `staff-selection` | staff, cursor | ready | `preview/components/music/demos.tsx` |
| The Try | `staff-span` | staff | empty | `preview/components/music/staff.tsx` |
| The Try | `hint-reveal` | hint, staff, highlight, note-mark, feedback | available | `preview/components/music/hint.tsx` |
| The Try | `question-playback` | playback, cursor, feedback | loading | `preview/controllers/useQuestionPlayback.ts` |
| The Try | `try-result` | try-bar, try-result, milestone | saving | `preview/controllers/useTryResult.ts` |
| Time and rhythm | `count-in` | score-scroll, count-in, tap-pad | waiting | `preview/controllers/useCountIn.ts` |
| Time and rhythm | `metronome` | calibration, metronome | stopped | `preview/components/music/timing.tsx` |
| Time and rhythm | `tap-rhythm` | note-mark, calibration, tap-pad | waiting | `preview/controllers/useTapRhythm.ts` |
| Time and rhythm | `score-playback` | cursor, score-scroll | loading | `preview/controllers/useScrollingScore.ts` |
| Time and rhythm | `score-page-turn` | score-pages | first-page | `preview/components/music/score-pages.tsx` |
| Audio input and instrument | `input-source` | input-source | chosen | `preview/components/music/audio-demos.tsx` |
| Audio input and instrument | `mic-permission` | permission-card, mic-chip, level-meter, pitch-meter | not-set-up | `preview/controllers/useMicPermission.ts` |
| Audio input and instrument | `midi-connection` | permission-card, midi-status, range-picker | not-set-up | `preview/controllers/useMidiConnection.ts` |
| Audio input and instrument | `calibration` | level-meter, pitch-meter, calibration | instructions | `preview/components/music/audio-demos.tsx` |
| Audio input and instrument | `instrument-profile` | instrument-picker | choosing | `preview/components/music/instrument.tsx` |
| Audio input and instrument | `range-picker` | range-picker | choosing | Behaviour in this file; no reference hook |
| Progress | `level-picker` | level-picker, assignment-builder | remembered | `preview/components/progress/level-picker.tsx` |
| Progress | `practice-week` | practice-week, student-summary | loading | `preview/components/progress/widgets.tsx` |
| Progress | `practice-log` | practice-log | loading | `preview/components/progress/coverage.tsx` |
| Progress | `skill-map` | skill-map | loading | `preview/components/progress/skill-map.tsx` |
| Teacher | `assignment-builder` | assignment-builder | new | `preview/components/progress/teacher.tsx` |
| Teacher | `list-query` | roster, results-table, search | loading | `preview/components/progress/teacher.tsx` |
| Teacher | `table-sort` | table | default-order | Behaviour in this file; no reference hook |
| Teacher | `table-selection` | table, tray | none | `preview/controllers/useTableSelection.ts` |
| Teacher | `attempt-comment` | attempt-comment | empty | `preview/components/progress/coverage.tsx` |
| Teacher | `share-code-copy` | roster, share-code | ready | `preview/controllers/useClipboardCopy.ts` |
| Forms and settings | `field-validation` | field, input, textarea, select, checkbox, radio, chip-group, error-summary, date-field | pristine | `preview/controllers/useFieldValidation.ts` |
| Forms and settings | `form-submit` | tray, button, field, error-summary | editing | Behaviour in this file; no reference hook |
| Forms and settings | `async-action` | button, icon-button | idle | `preview/controllers/useAsyncAction.ts` |
| Forms and settings | `toggle-button` | button, chip | off | Behaviour in this file; no reference hook |
| Forms and settings | `radio-group` | radio, chip-group, chip, instrument-picker | unchecked | Behaviour in this file; no reference hook |
| Forms and settings | `switch` | switch | off | Behaviour in this file; no reference hook |
| Forms and settings | `number-stepper` | number-stepper, range-picker, practice-log | between | Behaviour in this file; no reference hook |
| Forms and settings | `slider` | slider | resting | Behaviour in this file; no reference hook |
| Forms and settings | `date-field` | date-field | empty | Behaviour in this file; no reference hook |
| Forms and settings | `search-field` | search | empty-query | Behaviour in this file; no reference hook |
| Forms and settings | `combobox` | combobox | closed | `preview/controllers/useCombobox.ts` |
| Forms and settings | `autosave` | switch, slider, select, radio, field | idle | Behaviour in this file; no reference hook |
| Forms and settings | `theme-switch` | radio, chip-group | system | `preview/components/ThemeSwitcher.tsx` |
| Forms and settings | `onboarding-steps` | button, progress, field | editing | Behaviour in this file; no reference hook |
| Forms and settings | `clipboard-copy` | button | ready | `preview/controllers/useClipboardCopy.ts` |
| Overlays | `modal-dialog` | dialog, sheet, grown-up-gate, theory-card | closed | `preview/controllers/useDialog.ts` |
| Overlays | `grown-up-gate` | grown-up-gate | closed | `preview/controllers/useGrownUpGate.ts` |
| Overlays | `menu-button` | account-menu, icon-button, menu, class-switcher, roster | closed | `preview/controllers/useMenuButton.ts` |
| Overlays | `toggletip` | popover | closed | Behaviour in this file; no reference hook |
| Overlays | `tooltip` | icon-button, tooltip | hidden | Behaviour in this file; no reference hook |
| Overlays | `toast` | toast-region, toast | hidden | `preview/controllers/useToast.ts` |
| Overlays | `leave-guard` | link, button, dialog | clean | Behaviour in this file; no reference hook |
| Pages | `navigation` | page, app-bar, side-nav, bottom-nav, breadcrumbs, link, skip-link, footer | settled | Behaviour in this file; no reference hook |
| Pages | `data-load` | shelf, alert, table, progress, skeleton, empty-state | loading | Behaviour in this file; no reference hook |
| Pages | `connectivity` | alert | online | Behaviour in this file; no reference hook |
| Pages | `banner` | banner | hidden | Behaviour in this file; no reference hook |
| Pages | `disclosure` | feedback, shortcut-hints, try-result, chart, disclosure, theory-card | collapsed | `preview/controllers/useDisclosure.ts` |
| Pages | `tabs` | tabs | resting | `preview/controllers/useTabs.ts` |

## The Try

### try-question

**Try Question.** One Question at a time: present → answering (ready, part-answered) → checking → feedback → next Question, until the last Question finishes the Try or "Stop for now" stops it. Every answer route (buttons, keyboard, piano, MIDI, mic, tap) feeds the same answer and answer-part events, so pointer, key and instrument run the same transitions. A lost MIDI keyboard or mic pauses the Question inline with no clock running. A wrong answer is information: the right answer appears on the plate, on the keys and in one sentence; nothing shakes, flashes, buzzes or opens.

- **States** (initial `presenting`): `presenting` — A new Question is being drawn: the bar folds up from the page (instant under reduced motion); `ready` — The Question waits for its first answer. No clock runs unless the Level is timed and says so; `part-answered` — A multi-part Question (one answer per Interval, or a bar of notes) has some parts recorded; `checking` — The final part is in; the answer is being compared with the Question (local and instant; a held mic note settles first); `feedback` — The result is shown: right, wrong or partly right; `paused` — The chosen audio route was lost mid-Question (MIDI keyboard unplugged, mic track ended). The Question waits; recorded parts are kept; `stopped` — The learner chose "Stop for now". The Attempt is saved as abandoned; try-result takes over in its stopped outcome; `finished` — The last Question's Next was taken. try-result takes over in its finished outcome.
- **Events:** `presented` (The plate, prompt and answer area are drawn (the fold-up motion does not delay this; keys are live from first paint)); `answer-part` (A key release, a mapped shortcut, a piano key, a MIDI note-on, a stable mic pitch or a selected staff note, when the Question has more parts after this one); `answer` (The same inputs for a single-part Question or the final part; the tap pad's scored result; Space or Return on a selected answer under Stand); `undo-part` (Backspace inside the answer area, or pressing a recorded key again); `checked` (The comparison finishes (synchronous for keys; after the held note settles for mic)); `hint` (The Hint button or the H shortcut (only when the Level offers hints)); `replay` (The Replay button; Left Arrow, Up Arrow or Page Up (pedal) while the Question owns focus); `next` ("Next Question" by click, Enter or Space; Right Arrow, Down Arrow or Page Down (pedal) while the Question owns focus); `auto-advance` (The optional read time after feedback ends (off by default; hands-free routes only; length set in settings)); `input-lost` (midi-connection reaches disconnected, or mic-permission reaches lost, while this Question uses that route); `input-restored` (midi-connection reaches connected again, or the mic is back); `use-buttons` ("Answer with buttons" in the paused line); `stop` ("Stop for now" in mn-try-bar__end by click, Enter or Space (never a pedal or shortcut)).
- **Answer routes:** buttons, keyboard, piano, midi, mic, tap.
- **Keyboard:** Answer keys (A–G, 1–8, M/D …): Answer or answer a part while the Question owns focus; see answer-shortcuts; Backspace: Undo the last recorded part of a multi-part answer; Enter / Space: On "Next Question": next. Under Stand, with an answer selected in the keypad fallback: answer, then next; Right Arrow / Down Arrow / Page Down: Next, during feedback (pedal); Left Arrow / Up Arrow / Page Up: Replay (pedal); H: Hint, when the Level offers hints; Tab: Leaves the Question for the Try bar; answer keys stop working there.
- **Invariants:**
  - A wrong answer never shakes, buzzes, flashes, plays a failure sound or fills anything with incorrect; it always shows the right answer on the plate (ghost and name), on the keys (revealed) and in one sentence.
  - Nothing opens on its own during a Try: no dialog, sheet, toast or popover; under Stand no overlay at all mid-Try. Feedback is the inline panel.
  - No time pressure: no clock runs while paused, while feedback shows, or behind anything; a timed Level shows its clock and lets it be extended or turned off.
  - Keys never move, reflow, shuffle or resize after presented.
  - Exactly one status announcement per Question result; progress steps never show right or wrong.
  - "Stop for now" never asks for confirmation and is never bound to a pedal or shortcut.
  - Recorded parts survive pause, reconnect and fallback.
  - data-state on mn-question equals the state id.
- **Transitions:** 25 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useTryQuestion.ts`](../preview/controllers/useTryQuestion.ts).

### answer-shortcuts

**Answer shortcuts.** Answer keys belong to the Question. They work only while focus is inside the plate or the answer area (or on nothing in particular, where a pedal's key lands), never from the Try bar, the feedback panel's controls, settings or a text field, and never through a window-level listener. Each key fires the same event as pressing the on-screen key. Shortcuts can be turned off or remapped in settings (SC 2.1.4).

- **States** (initial `inactive`): `inactive` — Focus is outside the Question region (Try bar, feedback controls, settings, a field); `active` — Focus is inside the Question's plate or answer area (focus that would fall to the body is returned to the Question region); `off` — The learner turned shortcuts off in settings; `remapping` — Settings is waiting for the new key for one action.
- **Events:** `focus-in` (focusin on the Question region; and when focus would fall to the body during a Try (a focused key was removed), the controller moves it back to the Question region); `focus-out` (focusout to anything outside the Question region); `key` (keydown on the Question region without Ctrl, Alt or Meta, whose target is not a text field or a button's own Enter/Space); `turn-off` (The "Keyboard shortcuts" switch set to Off in settings); `turn-on` (The switch set to On); `remap-start` ("Change" beside an action in settings); `remap-key` (The next keydown while remapping); `remap-cancel` (Escape or Cancel while remapping).
- **Answer routes:** keyboard.
- **Keyboard:** Mapped letters and digits: Answer while the Question owns focus (A–G letters, 1–3 accidentals or Interval sizes, 2–8 Interval numbers, 1–6 time classes, 1–4 choices, M/D verdict); Enter / Space: Native on a focused button; Next during feedback; Arrows / Page Up / Page Down: Pedal keys: next or replay during a Try (see try-question).
- **Validation:** `no-conflict` on remap-key: The key is not already bound to another action for the same Question type → "Space is already Next. Choose another key, or change Next first."; `reserved` on remap-key: Tab, Shift+Tab, Escape and any key with Ctrl, Alt or Meta are never shortcuts → "Tab moves between controls, so it can't be a shortcut. Choose another key."
- **Invariants:**
  - Never a window-level or document-level listener; the handler lives on the Question region.
  - A key never answers while focus is on the Try bar ("Stop for now"), the feedback panel's controls, settings, a text field or any other control.
  - No modifier combinations are taken, so browser and assistive technology shortcuts keep working.
  - A shortcut fires the same event as the on-screen key; there is no shortcut-only action.
  - Shortcuts can be turned off and remapped (SC 2.1.4); Junior hides the caps by default; Stand lists pedal keys only.
- **Transitions:** 10 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useAnswerShortcuts.ts`](../preview/controllers/useAnswerShortcuts.ts).

### keypad-answer

**Keypad answer.** The answer keys for one Question type. A key answers on release (a finger that slides off cancels). Single-press variants answer at once; --accidentals wakes only after a letter is chosen; --interval-size records one part per Interval; --keys takes a letter then an accidental. After the answer, keys show their results and every other key waits, disabled, for Next.

- **States** (initial `ready`): `ready` — Keys are live and nothing is chosen; `letter-chosen` — A letter is chosen in a letter + accidental answer (--letters with --accidentals, or --keys); `submitted` — The answer went to try-question; waiting for the result; `showing-results` — try-question is in feedback.
- **Events:** `press` (Pointer released on a key; Enter or Space on a focused key; a mapped shortcut (answer-shortcuts); a piano, MIDI or mic pitch mapped to a letter); `press-cancel` (The pointer slides off the key before release); `choose-letter` (press on a letter key in a two-step answer); `choose-accidental` (press on an accidental key); `clear` (Escape or Backspace while a letter is chosen, or pressing the chosen letter again); `arrow` (Arrow keys, Home, End inside the keypad); `results` (try-question enters feedback); `reset` (try-question presents the next Question).
- **Answer routes:** buttons, keyboard, piano, midi, mic.
- **Keyboard:** Left / Right (toolbar), arrows (grid): Move between keys; arrows never answer; Home / End: First or last key in the row; Enter / Space: Press the focused key; Escape / Backspace: Unchoose the chosen letter; Mapped shortcuts: Press a key without moving focus (answer-shortcuts).
- **Validation:** `letter-first` on accidental keys: A letter is chosen before an accidental → "Choose a letter first."
- **Invariants:**
  - Keys never move, reflow, shuffle or resize after the Question appears.
  - Activation on release; sliding off cancels; no drag, swipe, long-press or double-tap.
  - In --choices, arrows move focus only; Enter or Space answers, because an answer cannot be taken back.
  - A key's accessible name is its visible text plus its mark word; results are glyph + word, never colour alone.
  - Junior shows only the Level's choices, at most six keys per row.
- **Transitions:** 12 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/keypad.tsx`](../preview/components/music/keypad.tsx).

### piano-keyboard

**On-screen piano.** A flat keyboard that answers by key, or echoes what MIDI or the mic hears. One tab stop with roving focus by semitone; octave buttons shift the visible range. Under Stand, or with a hands-free route, the piano is an echo only and needs no touch.

- **States** (initial `answer-ready`): `answer-ready` — Keys answer the Question; `echo-ready` — The piano only shows what MIDI or the mic heard (data-echo); `showing-results` — try-question is in feedback.
- **Events:** `play` (Pointer released on a key; Enter or Space on the focused key; a mapped computer-keyboard key when that setting is on); `press-cancel` (The pointer slides off before release); `arrow` (Left/Right (semitone), Home/End (range ends)); `octave-up` ("Higher octave" button); `octave-down` ("Lower octave" button); `heard` (A MIDI note-on, or a stable mic pitch); `set-echo` (Stand knob on, or a hands-free route chosen at Trainer start); `set-answer` (Stand off and a key route chosen); `results` (try-question enters feedback); `reset` (try-question presents the next Question).
- **Answer routes:** buttons, keyboard, midi, mic.
- **Keyboard:** Left / Right: Move by semitone; Home / End: Lowest or highest key in range; Enter / Space: Play and answer the focused key.
- **Invariants:**
  - Under Stand the piano is always an echo and never needs a touch.
  - No glissando, slide-to-play, drag or long-press.
  - Black-key targets narrower than the context's button-min-target take no pointer input; keyboard, MIDI and mic still reach them.
  - Key colour is never a state: every state has a mark word.
  - Octave buttons say why when at a limit ("Highest octave for this Level").
- **Transitions:** 15 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/piano.tsx`](../preview/components/music/piano.tsx).

### fingerboard-answer

**Fingerboard answer.** Answer mode of the string fingerboard: APG Grid roving focus; a chosen stop (or a mic-heard stop) is the answer; results mark the chosen and the right stop.

- **States** (initial `ready`): `ready` — Waiting for a stop; `heard` — Mic heard a stop; `answered` — A stop was chosen.
- **Events:** `move` (Arrows, Home/End); `choose` (Click a stop; Enter or Space); `mic-pitch` (Mic pitch on the asked string's range); `next-question` (Next Question).
- **Answer routes:** buttons, keyboard, mic.
- **Keyboard:** ArrowLeft / ArrowRight: Along the string; ArrowUp / ArrowDown: Across the strings; Home / End: Open string / last stop; Enter / Space: Choose the stop.
- **Invariants:**
  - A wrong stop always reveals the right one.
  - Results are never colour alone.
  - A wrong stop never shakes, flashes or sounds a failure; the right stop is marked "Answer".
  - Keys and stops never move after the Question appears.
- **Transitions:** 8 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/fingerboard.tsx`](../preview/components/music/fingerboard.tsx).

### staff-selection

**Staff selection.** The selectable staff (.mn-staff--selectable) answers by picking notes or bars: "pick the note that changed" (single pick, answers at once) or "mark the bars that were wrong" (multi pick, then Check). Toolbar roving focus with one tab stop; number keys pick the nth note.

- **States** (initial `ready`): `ready` — Nothing is selected; `selecting` — One or more notes or bars are selected (multi pick); `submitted` — The selection went to try-question; `showing-results` — Feedback.
- **Events:** `move` (Left/Right (note by note), Up/Down (voice or system), Home/End; Left/Right pedal keys under Stand); `pick-nth` (Digits 1–9 while the staff owns focus); `toggle` (Click or tap a note; Space or Enter on the focused note); `check` ("Check" button, or Return when focus is on the staff and something is selected); `results` (try-question enters feedback); `reset` (Next Question).
- **Answer routes:** buttons, keyboard.
- **Keyboard:** Left / Right: Note by note (also pedal keys under Stand); Up / Down: Between voices or systems; 1–9: Toggle the nth note; Space / Enter: Toggle the focused note; Return (staff focused, selection made): Check.
- **Validation:** `needs-selection` on Check: At least one target is selected → "Choose at least one bar, then press Check."
- **Invariants:**
  - Selection is drawn around the notation (box and check); notation ink never changes colour.
  - No pinch zoom or drag on the plate mid-Try.
  - One cursor and at most one highlight on the plate at a time.
- **Transitions:** 13 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/demos.tsx`](../preview/components/music/demos.tsx).

### staff-span

**Staff span marking.** Span mode of the selectable staff: one run from an anchor note to an extent note, said in words ("Bars 2–3, notes 1–5").

- **States** (initial `empty`): `empty` — No run marked; `marked` — A run is marked; `checked` — Submitted.
- **Events:** `move` (Left/Right, Up/Down, Home/End); `start` (Space/Enter or click on a note; digits 1–9); `extend` (Shift+Left/Right; Shift+click); `clear` (Escape); `check` (Check); `next-question` (Next Question).
- **Answer routes:** buttons, keyboard.
- **Keyboard:** Space / Enter: Start (or clear) a run; Shift+ArrowLeft / Shift+ArrowRight: Extend or shrink the run; Escape: Clear the run; 1–9: Start a run on the nth note.
- **Invariants:**
  - One run per Question.
  - The run is always said in words.
  - Marking a span never answers on its own: only Check submits.
- **Transitions:** 10 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/staff.tsx`](../preview/components/music/staff.tsx).

### hint-reveal

**Hint reveal.** Shows the Level's hint once per Question, after saying whether it affects the grade; the plate and the feedback record it.

- **States** (initial `available`): `off` — No hint at this Level; `available` — A hint can be shown; `shown` — The hint is shown.
- **Events:** `show` (Toggle press, or H while the Question owns focus); `answer` (try-question receives the answer); `next-question` (try-question moves on).
- **Answer routes:** buttons, keyboard.
- **Keyboard:** H: Show the hint (scoped to the Question; remappable).
- **Invariants:**
  - The grade effect is stated before the hint is used.
  - A shown hint cannot be taken back.
  - Using a hint never shakes, scores down silently or hides the right answer; the feedback says "Hint used" in words.
- **Transitions:** 6 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/hint.tsx`](../preview/components/music/hint.tsx).

### question-playback

**Question playback.** Plays the sound a Question needs, only after a press; counts replays; inner hearing adds the tonic chord and a silent reading countdown before the plate plays.

- **States** (initial `loading`): `loading` — Sound is being prepared; `ready` — Nothing has played for this Question; `tonic` — Inner hearing: the key chord sounds; `reading` — Inner hearing: silent reading; `playing` — The Question sounds; `ended` — It has played at least once.
- **Events:** `loaded` (The Question's sound is decoded (or the Question is silent)); `press` (Play / Start / Stop / Replay button, Space on the region, pedal); `play-now` ("Play it now" during reading); `tick` (Every second while reading); `step` (The audio clock reaches the next note or chord); `end` (The last step finished); `replay` (Replay button, Left or Page Up after it ended, or the feedback panel's Replay); `toggle-slower` ("Slower" switch); `next-question` (try-question moves on); `interrupt` (The tab is hidden, or the learner leaves the Question (Stop for now)).
- **Keyboard:** Space: Play, start, stop or replay (when the region, not a button, has focus; native on the button); ArrowLeft: Replay after it ended (pedal); PageUp: Replay after it ended (pedal).
- **Validation:** `no-autoplay` on press: Every transition into tonic or playing follows a press, replay or a countdown started by a press → Sound never starts by itself.; `replay-budget` on replay: plays − 1 < replays → No replays left for this Question.
- **Invariants:**
  - Nothing plays on load or on a new Question.
  - One playback sounds at a time.
  - Replays and Slower never change the grade.
  - The sounding bar is shown with the bar-scope cursor, never a fill behind notation.
  - Audio stays on the device.
  - The reading countdown is read time, not a test: it never counts toward the grade, "Play it now" skips it, and it stops when the tab is hidden.
  - A wrong answer never replays a failure sound.
- **Transitions:** 26 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useQuestionPlayback.ts`](../preview/controllers/useQuestionPlayback.ts).

### try-result

**Try result.** The end of a Try, finished or stopped. The result shows at once with focus on its heading and is announced once; the Attempt saves in the background (saving → finished or stopped; saved-offline when there is no network; save-failed keeps it on the device). Actions are never dimmed: "Try again", "Choose another Level" and "Home" work in every state; "Review mistakes" appears once the save lands.

- **States** (initial `saving`): `saving` — The Attempt is being saved; `finished` — Saved; the Try was completed; `stopped` — Saved; the learner chose "Stop for now"; `saved-offline` — No network; kept on this device; `save-failed` — The server refused or timed out; `left` — The learner moved on (a new Try, Trainer start, Home or Review mistakes).
- **Events:** `saved` (The server confirms the Attempt); `offline` (The save cannot reach the network (navigator.onLine false or a network error)); `save-error` (The server answers with an error, or 10 seconds pass); `retry` ("Try again" in the save alert); `back-online` (connectivity reaches online and the queue syncs); `milestone-dismiss` ("Continue" on mn-milestone); `leave` ("Try again" (Enter or pedal under Stand), "Choose another Level", "Home" (Right Arrow under Stand), "Review mistakes").
- **Keyboard:** Enter / Space on a button: Activate it; Enter / pedal (Stand, focus on the result heading): Try again; Right Arrow (Stand, focus on the result heading): Home.
- **Invariants:**
  - The result is announced once on arrival, and focus moves to the grade or stopped heading.
  - Saving never dims or disables the actions shown; only "Review mistakes" waits for the save.
  - A stopped Try has no guilt copy and no penalty; no grade under half answered.
  - Comparisons are with the learner's own best only.
  - A milestone is inline, at most one, never modal, never a sound by default.
  - Nothing is lost on failure or offline: the Attempt is kept on the device.
- **Transitions:** 8 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useTryResult.ts`](../preview/controllers/useTryResult.ts).

## Time and rhythm

### count-in

**Count-in.** The visible "get ready" bar before anything timed. It waits for Space or Start, counts one bar beat by beat (announced once, not per beat), then hands over: the first note or tap is expected on the beat after the last count. Pause or a hidden tab cancels it back to waiting.

- **States** (initial `waiting`): `waiting` — Ready to count; `counting` — Counting the bar; `done` — The bar is counted; the owner has started.
- **Events:** `start` (Start button; Space, Return or a pedal while the passage owns focus); `beat` (The audio clock reaches the next count); `last-beat` (The final count's beat ends); `cancel` (Pause, Stop, the tab hidden, or the route lost); `reset` (The owner returns to ready (replay, next Question)).
- **Answer routes:** keyboard, buttons.
- **Keyboard:** Space / Return / pedal: Start the count-in.
- **Invariants:**
  - Every timed passage starts with one, even when the metronome is muted.
  - Announced once, never per beat.
  - It sits above the plate and never covers notation.
  - Taps or notes during counting are ignored, never counted as early or extra.
- **Transitions:** 6 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useCountIn.ts`](../preview/controllers/useCountIn.ts).

### metronome

**Metronome.** Tempo and beat for rhythm Trainers, sight-reading lines and calibration. It always starts with a count-in; each beat moves the cursor boundary to the next beat cell; muting keeps the visual beats. Beats come from the audio clock, never from an interval timer.

- **States** (initial `stopped`): `stopped` — Silent and still; `count-in` — The count-in bar is running; `running` — Clicking and showing beats; `muted` — Visual beats only.
- **Events:** `start` (Start button, Space, or the owning controller (score, tap pad, calibration) starting); `count-done` (count-in reaches done); `beat` (The audio clock reaches the next beat); `mute` (The Sound toggle set off); `unmute` (The Sound toggle set on); `tempo-change` (The tempo stepper changes); `stop` (Stop button, the owner stopping, or the tab hidden).
- **Answer routes:** buttons, keyboard.
- **Keyboard:** Space: Start or stop when the metronome has focus; Up / Down on the tempo: Step the tempo (number-stepper).
- **Invariants:**
  - Never flashes or glows; a beat is a change of boundary, and nothing changes more than three times a second.
  - A count-in precedes every start, also when muted.
  - Beats are scheduled on the audio clock; the visual beat follows the audio, never a setInterval.
  - No per-beat announcements.
- **Transitions:** 13 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/timing.tsx`](../preview/components/music/timing.tsx).

### tap-rhythm

**Tap the rhythm.** Tap a written rhythm against the metronome. Start runs a count-in; taps are recorded until the passage ends; then each written note is matched to the nearest unused tap within the match window and scored on time, early or late against the Level's on-time window; unmatched notes are missed and unmatched taps are extra. Timing is corrected by the calibration offset.

- **States** (initial `waiting`): `waiting` — Ready to start; `count-in` — Counting in; `listening` — Taps are recorded; `scored` — The passage is scored.
- **Events:** `start` (Start; pointer down on the pad, or Space/pedal while the pad has focus, in waiting); `count-done` (count-in reaches done); `tap` (Pointer down on the pad (the only control that acts on press); Space keydown without auto-repeat; a MIDI note-on; a mic onset when enabled); `passage-end` (The last note's onset plus the match window has passed on the audio clock); `cancel` (Pause or Stop, the tab hidden, or the route lost); `reset` (Next Question, Replay, or Retry in calibration).
- **Answer routes:** tap, keyboard, midi, mic.
- **Keyboard:** Space: Start in waiting; tap in listening (auto-repeat ignored); Pedal: Same as Space.
- **Validation:** `match-window` on each written note: A tap within the match window of the note (example: 250 ms) belongs to it; the nearest unused tap wins → Otherwise the note is "Missed".; `on-time-window` on each matched tap: |offset| ≤ the Level's on-time window (example: 75 ms; wider at Junior Levels) → "On time" with ✓.; `early` on each matched tap: offset < −on-time window → "−85 ms early" (tick before the note).; `late` on each matched tap: offset > +on-time window → "+120 ms late" (tick after the note).; `extra` on each unmatched tap: Not matched to any note → "Extra tap" with ✗.; `calibrated` on each tap: The calibration offset is subtracted before matching → No message: the offset is shown on the calibration result.
- **Invariants:**
  - The pad is the only control in the system that activates on press, because timing needs the press moment.
  - Taps during the count-in never count.
  - Every result is position, glyph and words; offsets in code type; never colour alone.
  - The on-time window comes from the Level and is stated on Trainer start; timing is corrected by calibration.
  - Mistimed taps never shake, flash or sound a failure.
- **Transitions:** 8 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useTapRhythm.ts`](../preview/controllers/useTapRhythm.ts).

### score-playback

**Scrolling score.** A passage read in time. Play starts a count-in, then the play cursor moves with the audio clock (running), or, in Wait mode, holds on each note until it is played (waiting). Pause, a hidden tab or a lost input stops the clock at once; Play resumes with a fresh count-in. Results appear as note marks only after the line ends.

- **States** (initial `loading`): `loading` — Sounds for the passage are loading; `ready` — Ready to start; `count-in` — The count-in is running (count-in controller); `running` — The cursor moves with audio time; notes are being played or tapped; `waiting` — Wait mode: the cursor holds on the current note until it is played; `paused` — Stopped mid-passage; `ended` — The line is finished.
- **Events:** `loaded` (The passage's sounds decoded (or the passage is silent)); `play` (Play/Resume button; Space or a pedal while the controls or the plate have focus); `count-done` (count-in reaches done); `note-due` (The audio clock reaches a note in Wait mode); `note-played` (A MIDI note-on, a stable mic pitch, a tap (Space or pad), or a letter key (look-ahead)); `end-reached` (The cursor passes the final barline); `pause` (Pause button; Space or a pedal while running); `interrupt` (The tab is hidden (visibilitychange), or midi-connection/mic-permission loses the route); `replay` (Replay button; Left Arrow while the controls have focus); `wait-mode` (The Wait mode switch).
- **Answer routes:** midi, mic, tap, keyboard, piano.
- **Keyboard:** Space / pedal: Play, pause or resume while the controls or plate have focus; Left Arrow: Replay from the start; A–G: Look-ahead answers by letter, when the Trainer uses letters.
- **Invariants:**
  - Every start and every resume begins with a count-in, even with the metronome muted.
  - Nothing timed continues while paused, while the tab is hidden, or while the input is lost.
  - Wait mode never scores time; Junior has Wait mode on by default.
  - The plate only moves by transform; under reduced motion it pages a system at a time and the cursor steps.
  - Under Stand at least one bar ahead stays visible.
  - No marks during the passage; results appear after the line ends.
- **Transitions:** 21 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useScrollingScore.ts`](../preview/controllers/useScrollingScore.ts).

### score-page-turn

**Score page turn.** Shows one page of a paged score and turns pages by pedal keys or buttons; pages break between phrases.

- **States** (initial `first-page`): `first-page` — Page 1; `middle-page` — A middle page; `last-page` — The last page.
- **Events:** `next` (Right, Page Down, Space (not on a button), Next page); `previous` (Left, Page Up, Shift+Space, Previous page); `home` (Home); `end` (End).
- **Answer routes:** buttons, keyboard.
- **Keyboard:** ArrowRight / PageDown / Space: Next page; ArrowLeft / PageUp / Shift+Space: Previous page; Home / End: First / last page.
- **Invariants:**
  - A page never splits a phrase.
  - Every page reprints clef and Key signature.
  - All pages print.
  - Pages never turn on their own; only a pedal key or a button turns them.
  - The page that leaves is hidden at once, so two pages never show together.
- **Transitions:** 12 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/score-pages.tsx`](../preview/components/music/score-pages.tsx).

## Audio input and instrument

### input-source

**Input source.** Choose how to answer on Trainer start and in settings. A radio group of the routes the Trainer supports; choosing mic or MIDI opens the permission card inline (never a browser prompt by itself); a failed set-up falls back to buttons so "Start Try" always works.

- **States** (initial `chosen`): `chosen` — A ready route is checked; `setting-up` — Mic or MIDI is checked and its permission card is open below; `fallback` — The audio route could not be set up; buttons are the route.
- **Events:** `choose` (Click or Space on an option; arrow keys (move and check, APG radio)); `ready` (mic-permission reaches granted or midi-connection reaches connected); `failed` (mic-permission reaches denied, blocked or unsupported; midi-connection reaches denied, unsupported, insecure or no-device); `use-buttons` ("Use buttons instead" on the card).
- **Answer routes:** buttons, keyboard.
- **Keyboard:** Arrow keys: Move and check within the group; never triggers a browser prompt; Tab: Into the group (the checked option) and out to the card.
- **Invariants:**
  - Only routes the Trainer supports are listed; buttons are always available.
  - An unavailable option is aria-disabled with its reason in words and stays focusable.
  - Choosing never opens a browser prompt; Continue on the card does.
  - Junior preselects Buttons; Stand lists hands-free routes first and remembers the choice.
- **Transitions:** 8 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/audio-demos.tsx`](../preview/components/music/audio-demos.tsx).

### mic-permission

**Microphone permission and listening.** From the learner choosing Microphone, through an explanation, the browser prompt and its outcome (granted, denied, blocked, unsupported), to listening during a Try (listening, hearing, too quiet, paused) and recovery when the mic is lost. Permission is asked only after the explanation; a buttons route is on the same screen in every state.

- **States** (initial `not-set-up`): `not-set-up` — Microphone not chosen yet; `explain` — The pre-prompt; `requesting` — The browser prompt is open; `granted` — Permission given; not in a Try; `denied` — The site's microphone permission is off; `blocked` — A device setting, policy or parental control blocks the mic; `unsupported` — No getUserMedia, or the page is not in a secure context; `listening` — Live in a Try, no pitch yet; `hearing` — A stable pitch is detected; `too-quiet` — Expecting a note but the level is too low; `paused` — Not listening between Questions, during feedback, or when the learner paused the chip; `lost` — The mic track ended mid-session (device unplugged, permission revoked); `fallback` — Answering with buttons instead.
- **Events:** `choose-mic` (Microphone chosen in mn-input-source, or "Use microphone" from fallback); `continue` ("Continue" on the explain card); `allow` (getUserMedia resolves with an audio track); `deny` (getUserMedia rejects NotAllowedError and the Permissions API reports the site permission denied); `block` (getUserMedia rejects NotAllowedError/SecurityError from policy or OS, or NotReadableError/NotFoundError); `cancel` ("Cancel" while requesting); `retry` ("Try again"); `use-buttons` ("Use buttons instead" or "Answer with buttons"); `start-listening` (A Question that answers by mic is presented); `pitch` (The detector reports a stable pitch); `silence` (No pitch for a short time); `quiet` (The level stays below the Good band while a note is expected); `pause-listening` (try-question enters checking or feedback, or the learner presses the chip toggle (not under Stand)); `resume-listening` (The next Question is presented, or the chip toggle pressed again); `track-ended` (The MediaStreamTrack fires ended); `done` ("Done" on the granted card).
- **Answer routes:** mic.
- **Keyboard:** Enter / Space: Activate card buttons and the chip toggle; Tab: Reach the card's actions in order; Continue is first.
- **Invariants:**
  - The browser is never asked on page load or before the explain card.
  - A non-audio route is on the same screen in every state; "Use buttons instead" is always offered except while requesting.
  - Sound is analysed on the device and never recorded or sent; the UI never claims an accuracy figure.
  - The listening ink appears only while the mic is live; no glowing or pulsing dot.
  - The permission card never appears mid-Try under Stand; the chip is read-only under Stand.
  - Denied, blocked and unsupported use warning with words, never destructive.
- **Transitions:** 31 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useMicPermission.ts`](../preview/controllers/useMicPermission.ts).

### midi-connection

**MIDI connection.** From choosing a MIDI keyboard to playing it: unsupported and insecure are checked first; the explanation comes before requestMIDIAccess; requesting is the "connecting" state; connected and hearing during play; a device that goes away is disconnected (lost) and pauses the Question inline; the learner can always fall back to buttons. Failure is never silent.

- **States** (initial `not-set-up`): `not-set-up` — No MIDI keyboard set up; `unsupported` — No Web MIDI in this browser; `insecure` — The page is not in a secure context; `explain` — The pre-prompt; `requesting` — Connecting: waiting for requestMIDIAccess; `no-device` — Access granted but no input is present; `connected` — An input is connected and chosen; `hearing` — A key is down; `disconnected` — The chosen input went away (lost); `denied` — The browser refused MIDI access; `fallback` — Answering with buttons instead.
- **Events:** `choose-midi` (MIDI keyboard chosen in mn-input-source, or Connect); `continue` ("Continue" on the explain card); `access-granted` (requestMIDIAccess resolves); `access-denied` (requestMIDIAccess rejects (SecurityError / NotAllowedError)); `device-found` (MIDIAccess statechange with an input connected); `device-lost` (MIDIAccess statechange: the chosen input disconnected); `note-on` (A note-on message with velocity above 0); `note-off` (note-off (or note-on with velocity 0) leaving no key down); `reconnect` ("Reconnect", "Try again", or "Reconnect MIDI"); `cancel` ("Cancel" while requesting); `choose-device` (The "Choose device" select, when several inputs exist); `use-buttons` ("Use buttons instead", "Answer with buttons", "Use on-screen piano" or "Use microphone").
- **Answer routes:** midi.
- **Keyboard:** Enter / Space: Activate the status actions; Up / Down: Choose device in the select.
- **Invariants:**
  - Unsupported, insecure, no-device, denied and disconnected are always said in words; never a silent failure.
  - A disconnect mid-Try pauses the Question inline, never in a dialog, and no clock runs while disconnected.
  - Access is requested only after the learner chose MIDI and read the explanation.
  - listening ink only for hearing.
  - Device names in the preview are labelled "(example device)".
- **Transitions:** 27 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useMidiConnection.ts`](../preview/controllers/useMidiConnection.ts).

### calibration

**Calibration.** Three steps: play any note (level), play A (pitch), tap along to 8 clicks (latency offset). Each step passes or fails in words; the result saves the timing offset used by tap-rhythm and score-playback. Skippable at every step; the previous offset is kept until a new one is saved.

- **States** (initial `instructions`): `instructions` — Before starting; `measuring` — One step is running (step 1, 2 or 3); `result` — All steps passed; `failed` — A step failed; `skipped` — The learner skipped.
- **Events:** `start` (Start, or Space under Stand); `step-passed` (Step 1: the level stays in the Good band for a second. Step 2: A is detected in tune. Step 3: at least 6 of 8 taps match a click); `step-failed` (Step 1 or 2: nothing heard within 10 seconds. Step 3: fewer than 6 of 8 taps match); `retry` (Retry); `skip` (Skip); `cancel` (Cancel during a step, or the page hidden).
- **Answer routes:** mic, midi, tap, keyboard.
- **Keyboard:** Space: Start; tap in step 3; Enter: Activate Retry, Skip, Done.
- **Validation:** `level-heard` on step 1: The input stays in the Good band for a second within 10 seconds → "We can't hear anything yet. Check the mic is on and play a little louder."; `pitch-heard` on step 2: An A (any octave) is detected within the in-tune band → "We heard G, not A. Play an A, or skip this step."; `taps-enough` on step 3: At least 6 of 8 taps fall within the match window of a click → "We couldn't hear enough taps. Try tapping on the clicks, or skip and use buttons."; `offset-sane` on step 3: The median offset is between 0 and 300 ms → "That offset looks unusual. Try again with wired headphones."
- **Invariants:**
  - Every step can be skipped; calibration is never required to use the mic or tap.
  - The previous offset is kept until a new one is saved.
  - Results are words and numbers; no grade, no accuracy claim.
  - Measuring stops when the page is hidden.
- **Transitions:** 9 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/audio-demos.tsx`](../preview/components/music/audio-demos.tsx).

### instrument-profile

**Instrument profile.** Holds the learner's instrument: its default clefs and the transposition mic and MIDI judge through (written = heard − transposition).

- **States** (initial `choosing`): `choosing` — No instrument chosen (onboarding); `chosen` — An instrument is set.
- **Events:** `choose` (Click an option, or arrows within the radio group); `heard` (A MIDI note-on or mic pitch arrives during a Try).
- **Answer routes:** buttons, keyboard.
- **Keyboard:** ArrowRight / ArrowDown: Next instrument (selects); ArrowLeft / ArrowUp: Previous instrument (selects).
- **Invariants:**
  - Feedback names the written note.
  - The instrument never changes during a Try.
  - MIDI on a transposing profile is offered only with "My MIDI keyboard plays concert pitch".
- **Transitions:** 3 in [`controllers.json`](controllers.json); reference implementation [`preview/components/music/instrument.tsx`](../preview/components/music/instrument.tsx).

### range-picker

**Note range picker.** Lowest and highest note by two semitone steppers, or by playing the lowest then highest key on MIDI. The low end stays below the high end; limits come from the instrument profile.

- **States** (initial `choosing`): `choosing` — Steppers in use; `listening-low` — Waiting for the lowest key; `listening-high` — Lowest heard; waiting for the highest; `heard` — Both keys heard; `unsupported` — No MIDI keyboard is connected, or this browser has no MIDI.
- **Events:** `step` (Stepper button, Up/Down (semitone), Page Up/Down (octave), Home/End); `listen` ("Play your lowest and highest key" or "Play them again"); `note-on` (MIDI note-on); `stop` ("Stop listening", Escape, or MIDI disconnect); `midi-unavailable` (midi-connection is not connected (unsupported, denied, disconnected, fallback)); `midi-available` (midi-connection reaches connected).
- **Answer routes:** buttons, keyboard, midi.
- **Keyboard:** Up / Down: One semitone; Page Up / Page Down: One octave; Home / End: The limit for that end; Escape: Stop listening.
- **Invariants:**
  - Low < high always.
  - The steppers work whether or not MIDI does.
  - Under Junior, MIDI set-up passes the grown-up check first.
  - Never used to answer a Question.
  - Listening needs a connected MIDI keyboard; without one the steppers are the whole control, and they say so.
- **Transitions:** 15 in [`controllers.json`](controllers.json).

## Progress

### level-picker

**Level picker.** Choose a Level on Trainer start. A radio group with the remembered Level checked; a Level beyond the suggestion stays selectable and says so in words. Enter starts the Try with the chosen Level and route.

- **States** (initial `remembered`): `remembered` — The Level from last time is checked; `chosen` — The learner changed the Level; `starting` — The Try is starting.
- **Events:** `choose` (Click or Space on an option; arrow keys (move and check)); `start` (Enter inside the group; "Start Try"; Enter or a pedal under Stand).
- **Answer routes:** buttons, keyboard.
- **Keyboard:** Arrow keys: Move and check; Enter: Start the Try (stated in the group's hint); Tab: Into the group at the checked option.
- **Invariants:**
  - No Level is locked; every option is selectable.
  - The cursor ink is not used: choosing is not "current position".
  - Junior shows at most four options.
- **Transitions:** 4 in [`controllers.json`](controllers.json); reference implementation [`preview/components/progress/level-picker.tsx`](../preview/components/progress/level-picker.tsx).

### practice-week

**Practice week.** The gentle streak: seven days, practised or not yet, today with the cursor. It updates when a Try is saved, moves today at midnight, and resets quietly each week. The learner may set their own goal. A missed day is just empty.

- **States** (initial `loading`): `loading` — Loading this week; `ready` — The week is shown; `editing-goal` — The learner is changing their goal; `error` — The week could not load.
- **Events:** `loaded` (The week arrives); `load-failed` (Server error or 10 seconds); `retry` (Try again); `practice-logged` (try-result saves a Try today); `day-rollover` (Local midnight passes while the page is open); `week-rollover` (The first day of the week begins); `edit-goal` ("Change goal"); `save-goal` (Save in the goal form); `cancel` (Cancel or Escape in the goal form).
- **Keyboard:** Tab: The week is a list, read in order; "Change goal" is the only control; Escape: Cancel the goal form.
- **Validation:** `goal-range` on days a week: A whole number from 1 to 7 → "Choose between 1 and 7 days a week."
- **Invariants:**
  - Never a broken chain, "Streak lost", freezes, flames or guilt notifications; a missed day is just empty.
  - The count is per week and resets quietly.
  - Teachers see it read-only in the student summary.
  - Meeting a goal says so in words; only the first time ever is a milestone (on the Try result).
- **Transitions:** 10 in [`controllers.json`](controllers.json); reference implementation [`preview/components/progress/widgets.tsx`](../preview/components/progress/widgets.tsx).

### practice-log

**Practice log.** The learner's record of instrument practice outside Trainers (G-22): add, edit and delete entries with Undo. A log entry never adds to practice minutes or the practice week; those count only time in Trainers (brief › Practice minutes).

- **States** (initial `loading`): `loading` — Loading the log; `empty` — Nothing logged yet; `ready` — Entries are shown, newest first; `editing` — An entry is loaded in the form; `invalid` — The form has an error; `adding` — Saving a new or edited entry; `saved` — The entry was saved; `saved-offline` — Saved on this device while offline; `deleted` — An entry was just deleted; `error` — The log could not load or save.
- **Events:** `loaded` (The log arrives); `load-failed` (Server error or 10 seconds); `submit` ("Add to log" or Enter in the form); `save-ok` (The server stores the entry); `save-offline` (Offline when saving); `save-failed` (Server error); `edit` ("Edit entry, <date>"); `delete` ("Delete entry, <date>"); `undo` (Undo in the status line); `retry` (Try again in the alert); `cancel-edit` (Cancel beside "Save entry", or Escape in the form).
- **Keyboard:** Enter: Submit the form from any field; ArrowUp / ArrowDown: Change minutes by 1 in the stepper (PageUp / PageDown by 10); ArrowLeft / ArrowRight: Junior: move between the minutes chips; Escape: While editing an entry, cancel the edit.
- **Validation:** `log-minutes` on minutes: A whole number from 1 to 300 → "Enter minutes from 1 to 300."; `log-what` on what you practised: Not empty, at most 120 characters → "Say what you practised, for example \"D major scale\"."
- **Invariants:**
  - A log entry never changes practice minutes, the practice week, milestones or the skill map.
  - The note saying so is always visible beside the form, never in a tooltip.
  - No XP, badges, streaks or nudges for logging; no minute targets.
  - Delete is undoable and never asks for confirmation in a dialog.
  - Saving or deleting a log entry never touches practice minutes, so it never moves the practice week.
- **Transitions:** 40 in [`controllers.json`](controllers.json); reference implementation [`preview/components/progress/coverage.tsx`](../preview/components/progress/coverage.tsx).

### skill-map

**Skill map.** The curriculum path as grouped lists of Trainer Levels. One tab stop per group with arrow keys inside it; every node opens its Trainer start; nothing is locked. Junior shows one group at a time.

- **States** (initial `loading`): `loading` — Loading; `ready` — Shown; `error` — Could not load.
- **Events:** `loaded` (Data arrives); `load-failed` (Server error or 10 seconds); `retry` (Try again); `move` (Arrow keys, Home, End inside a group); `open` (Click or Enter on a node); `show-group` ("Next group" / "Previous group" under Junior).
- **Answer routes:** buttons, keyboard.
- **Keyboard:** Arrow keys: Within a group; Home / End: First or last node in the group; Tab: Between groups; Enter: Open the node.
- **Invariants:**
  - Never locked: every node opens.
  - A list in reading order, not a free graph; status words and shapes on every node.
  - needs-review uses the highlight fill with a key-black arrow and words.
- **Transitions:** 6 in [`controllers.json`](controllers.json); reference implementation [`preview/components/progress/skill-map.tsx`](../preview/components/progress/skill-map.tsx).

## Teacher

### assignment-builder

**Assignment builder.** Set practice for a class or chosen students. The summary sentence in the docked tray mirrors every choice; Send validates every field, focuses an error summary when anything is missing, sends once (no double send) with a timeout path, and confirms with one toast with Undo. Failure keeps every choice and sends nothing.

- **States** (initial `new`): `new` — Nothing chosen yet; `editing` — Choices made; `invalid` — Send found missing or wrong choices; `sending` — Sending; `sent` — Sent; `failed` — Not sent.
- **Events:** `edit` (Any field change (select, chips, Level, stepper, switch, checkboxes, recipients sheet, date)); `send` ("Send assignment" (click, Enter or Space), or Enter in a text field); `server-ok` (The server confirms); `server-error` (The server refuses); `timeout` (10 seconds pass); `undo` (Undo in the toast); `set-another` ("Set another").
- **Answer routes:** buttons, keyboard.
- **Keyboard:** Enter (text field): Send; Tab: Through the form, then the tray actions.
- **Validation:** `level-required` on Level: A Level or a custom set is chosen → "Choose at least one Level or a custom set."; `tries-range` on Tries required: A whole number from 1 to 10 → "Choose between 1 and 10 Tries."; `recipients-required` on Recipients: Whole class, or at least one student → "Choose the whole class or at least one student."; `due-not-past` on Due date: Empty, or today or later → "Choose today or a later date. Students can still practise after it."; `buttons-allowed` on Input routes: Buttons is always checked → The Buttons checkbox is aria-disabled with "Buttons are always allowed".
- **Invariants:**
  - No double send; failure and timeout send nothing and keep every choice.
  - Buttons is always an allowed route; timing is off by default; a due date never locks practice.
  - No drag-and-drop.
  - The summary sentence always mirrors the choices.
  - One toast at a time.
- **Transitions:** 16 in [`controllers.json`](controllers.json); reference implementation [`preview/components/progress/teacher.tsx`](../preview/components/progress/teacher.tsx).

### list-query

**List query.** Search, filter, sort and "Show earlier" for the class roster, the results table and learner History. Filters live in the URL; a filter that matches nothing says so and offers Clear filters; sorting is by name, last active, status or date, never by grade or accuracy.

- **States** (initial `loading`): `loading` — Loading; `populated` — Rows shown; `filtered-empty` — Filters match nothing; `empty` — Nothing exists yet; `error` — Could not load.
- **Events:** `loaded` (Rows arrive); `load-failed` (Server error or 10 seconds); `retry` (Try again); `query` (Typing in search (after a short pause), a filter chip toggled, a select or date range changed, "Show 12 Attempts" in the filter sheet); `clear-filters` ("Clear filters"); `sort` (A sortable column header button); `show-earlier` ("Show earlier Attempts").
- **Keyboard:** Enter / Space: Activate chips, headers and buttons; Tab: Toolbar, then the table.
- **Invariants:**
  - Never sort or rank students by grade, accuracy or practice time; default order is name.
  - Filters are in the URL, so Back and reload keep them.
  - The count says how many are shown of how many exist.
  - Status words and icons on every badge; never colour alone.
  - A filter sheet below md shows its result count on its primary action ("Show 12 Attempts").
- **Transitions:** 11 in [`controllers.json`](controllers.json); reference implementation [`preview/components/progress/teacher.tsx`](../preview/components/progress/teacher.tsx).

### table-sort

**Table sort.** Sortable column headers are buttons with aria-sort. Allowed columns: name (default), last active, assignment status, date. Grade, accuracy and practice time are never sortable, so students are never ranked.

- **States** (initial `default-order`): `default-order` — Name, A to Z; `sorted` — Another order.
- **Events:** `sort` (Click, Enter or Space on a sortable header button).
- **Keyboard:** Enter / Space: Sort by the focused header.
- **Invariants:**
  - No sort by grade, accuracy or practice time, ever.
  - The order goes in the URL with the filters (list-query).
- **Transitions:** 4 in [`controllers.json`](controllers.json).

### table-selection

**Table row selection.** Tick rows in a teacher table; a sticky tray says how many are selected and offers bulk actions and Clear selection.

- **States** (initial `none`): `none` — Nothing selected; `some` — Some rows selected; `all` — Every row selected.
- **Events:** `toggle-row` (Row checkbox); `toggle-all` (Select-all checkbox); `clear` (Clear selection); `bulk-done` (A bulk action succeeds).
- **Keyboard:** Space: Toggle the focused checkbox; Tab: From the last selected row to the tray's actions; focus never jumps into the tray by itself.
- **Invariants:**
  - Selection survives sorting and searching.
  - Never sorts or ranks by grade.
  - Destructive bulk actions confirm in a dialog naming how many and who.
  - One toast at a time for bulk outcomes.
  - Selection is per page view and never persists into another class.
- **Transitions:** 8 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useTableSelection.ts`](../preview/controllers/useTableSelection.ts).

### attempt-comment

**Attempt comment.** A teacher marks one bar of a learner's Attempt and writes one plain sentence (G-23); saving publishes it to the learner's Attempt and to their Home as a new comment until they open it.

- **States** (initial `empty`): `empty` — No comment yet; `editing` — The teacher is writing; `invalid` — Empty or too long; `saving` — Saving; `saved` — Published to the learner; `failed` — Not saved; `unread` — Learner: a comment not yet opened; `read` — Learner: opened.
- **Events:** `mark-bar` (A bar chip (or "No bar")); `type` (Input in the textarea); `save` ("Save comment" or Ctrl/⌘ + Enter); `save-ok` (The server stores it); `save-failed` (Server error or offline); `edit` ("Edit comment"); `delete` ("Delete comment"); `open` (Learner opens the Attempt); `load-learner` (The learner's Attempt or Home renders with a comment); `undo` (Undo in the toast after Delete comment).
- **Keyboard:** ArrowLeft / ArrowRight: Move between the bar chips (roving tabindex); Ctrl/⌘ + Enter: Save from the textarea.
- **Validation:** `comment-length` on comment: 1 to 280 characters of plain text → "Write a comment of up to 280 characters."
- **Invariants:**
  - One comment per Attempt, on at most one bar.
  - The marked bar always has the ink arrow and a "Bar n" label as well as the highlight.
  - Plain text only; no grades, no comparison with other students, no incorrect ink.
  - Visible only to the learner and their teachers.
  - One toast at a time; deleting a comment is undoable and never asks in a dialog.
  - Learners see unread and read only; they never edit.
- **Transitions:** 23 in [`controllers.json`](controllers.json); reference implementation [`preview/components/progress/coverage.tsx`](../preview/components/progress/coverage.tsx).

### share-code-copy

**Share code.** How a class code is shared: the code is always visible in code type, spaced for reading aloud; "Copy class code" writes it to the clipboard and says "Copied" in words until the next copy; if the clipboard refuses, the code is selected so it can be copied by hand.

- **States** (initial `ready`): `ready` — The code is shown; `copying` — Writing to the clipboard; `copied` — Copied; `failed` — The clipboard refused.
- **Events:** `copy` ("Copy class code" (click, Enter or Space)); `clipboard-ok` (navigator.clipboard.writeText resolves); `clipboard-error` (writeText rejects or is missing).
- **Keyboard:** Enter / Space: Copy.
- **Invariants:**
  - The code is always visible as text; copying is a convenience.
  - Codes avoid confusable letters (no I, L, O, 0, 1).
  - "Copied" never disappears on a timer.
- **Transitions:** 5 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useClipboardCopy.ts`](../preview/controllers/useClipboardCopy.ts).

## Forms and settings

### field-validation

**Field validation.** When a field says something is wrong. Never while pristine; first on blur after typing; once invalid, on every input so the error clears the moment it is fixed; on submit for every field. Choice controls validate at once. Every message names the problem and the fix.

- **States** (initial `pristine`): `pristine` — Untouched; `dirty` — Typed in, not yet checked; `valid` — Checked and fine; `invalid` — Checked and wrong.
- **Events:** `input` (Typing, paste, cut, or a choice (select, checkbox, radio, chip)); `blur` (Focus leaves the field); `submit` (The form is submitted).
- **Validation:** `required` on required fields: Not empty after trimming → "Enter your name or a nickname, for example Maya."; `class-code` on class code: Six letters from the code alphabet, spaces ignored → "Enter a class code of 6 letters, for example KXPRMV."; `email` on teacher email: Looks like name@place → "Enter an email address like name@school.edu.au."
- **Invariants:**
  - Never an error while typing a fresh field; never on every keystroke before the first blur.
  - Messages say how to fix it, never "Invalid" or "Wrong".
  - Error is border, icon and words, never colour alone.
- **Transitions:** 11 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useFieldValidation.ts`](../preview/controllers/useFieldValidation.ts).

### form-submit

**Form submit.** Submitting a form (sign-in, settings forms, a dialog form). Invalid → an error summary at the top, focused, linking each field (a single-field form focuses the field). Valid → one request with a busy button and a timeout; success moves on; failure keeps every value and says so.

- **States** (initial `editing`): `editing` — Filling in; `invalid` — Submit found problems; `submitting` — Sending; `succeeded` — Done; `failed` — Not done.
- **Events:** `submit` (The submit button, or Enter in a text field); `edit` (A field changes); `server-ok` (The request resolves); `server-error` (The request rejects); `timeout` (10 seconds pass).
- **Invariants:**
  - No double submit; every request has a timeout.
  - Failure keeps every value.
  - The summary links each invalid field and its heading says how many.
- **Transitions:** 12 in [`controllers.json`](controllers.json).

### async-action

**Async action.** A button that starts server work. Activation sets it busy and further activations are ignored; the server's answer or the 10-second timeout ends in succeeded or failed. Success says so in words beside the button and stays until the next run; failure shows an alert with the retry and the button keeps focus. A button that cannot act yet is unavailable with its reason, never silently disabled.

- **States** (initial `idle`): `idle` — Ready; `unavailable` — Cannot act yet; `busy` — Working; `succeeded` — Done; `failed` — Not done.
- **Events:** `activate` (Click, Enter or Space on the button); `server-ok` (The request resolves); `server-error` (The request rejects); `timeout` (10 seconds pass without an answer); `enable` (The missing precondition is met); `disable` (A precondition is lost).
- **Keyboard:** Enter / Space: Activate; ignored while busy.
- **Invariants:**
  - No double submit; the button keeps focus while busy (aria-disabled, never disabled).
  - Every request has a timeout path.
  - Failure never clears input and says nothing was lost.
  - Messages never leave on a timer.
- **Transitions:** 10 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useAsyncAction.ts`](../preview/controllers/useAsyncAction.ts).

### toggle-button

**Toggle button.** A button that stays on or off (multi-select chips such as Trainer filters or days of the week). aria-pressed carries the state; selected shows a check and a heavy boundary.

- **States** (initial `off`): `off` — Not selected; `on` — Selected.
- **Events:** `toggle` (Click, Enter or Space).
- **Keyboard:** Enter / Space: Toggle.
- **Invariants:**
  - The label never changes with the state; the state is aria-pressed plus the check.
  - The cursor ink never marks a selected chip.
- **Transitions:** 2 in [`controllers.json`](controllers.json).

### radio-group

**Radio group.** Single choice among visible options (theme, knob, clef chips). APG Radio Group: one tab stop at the checked option; arrows move and check, wrapping.

- **States** (initial `unchecked`): `unchecked` — Nothing checked yet; `checked` — One option checked.
- **Events:** `choose` (Click or Space on an option); `arrow` (Arrow keys (wrap)).
- **Keyboard:** Arrow keys: Move and check, wrapping; Space: Check the focused option; Tab: Into the group at the checked option; out of the group.
- **Invariants:**
  - Check mark or dot plus label, never colour alone.
  - Answers to Questions are never radio inputs (see keypad-answer).
- **Transitions:** 4 in [`controllers.json`](controllers.json).

### switch

**Switch.** A setting that is on or off ("Show note names", "Count-in", "Wait mode"). role="switch" with "On"/"Off" words. On Trainer start the change is local and instant; in settings it saves optimistically and reverts with a message if the save fails.

- **States** (initial `off`): `off` — Off; `on` — On; `saving` — The new value shows while it saves; `save-failed` — The save failed; the old value is back.
- **Events:** `toggle` (Click or Space); `saved` (The settings save resolves); `save-error` (The save rejects or times out).
- **Keyboard:** Space: Toggle.
- **Invariants:**
  - The label never changes; the state is position, word and aria-checked.
  - A failed save never leaves the switch showing a value that was not kept.
- **Transitions:** 9 in [`controllers.json`](controllers.json).

### number-stepper

**Number stepper.** A number in steps (tempo ♩ = 40–100 in steps of 2; Tries 1–10). APG Spinbutton on the value; the step buttons are named with the value they lead to; a limit says why instead of going silent.

- **States** (initial `between`): `between` — Inside the range; `at-min` — At the lowest value; `at-max` — At the highest value; `invalid` — A typed value is out of range or not a number.
- **Events:** `step-up` (Increment button, Up Arrow, Page Up (×10)); `step-down` (Decrement button, Down Arrow, Page Down (×10)); `home` (Home); `end` (End); `type` (Typing digits then blur or Enter).
- **Keyboard:** Up / Down: One step; Page Up / Page Down: Ten steps; Home / End: Limits.
- **Validation:** `in-range` on typed value: A number within min–max → "Choose a tempo from 40 to 100."
- **Invariants:**
  - Junior needs no typing; buttons at button-min-target.
  - Numeric input uses inputmode="numeric", never type="number".
- **Transitions:** 14 in [`controllers.json`](controllers.json).

### slider

**Slider.** A value on a range (staff size, metronome and piano volume). Native range input with the value in words; the staff-size slider updates a one-bar preview live. Never on a Question screen.

- **States** (initial `resting`): `resting` — Not being adjusted; `dragging` — A pointer is moving the thumb.
- **Events:** `pointer-down` (Pointer down on the track or thumb); `pointer-move` (Pointer moves while down); `pointer-up` (Pointer released); `key-step` (Arrows (one step), Page Up/Down (ten), Home/End).
- **Keyboard:** Arrows: One step; Page Up / Page Down: Ten steps; Home / End: Limits.
- **Invariants:**
  - Never the only way to set something under Junior or Stand; never mid-Try.
  - The value is always in words.
- **Transitions:** 4 in [`controllers.json`](controllers.json).

### date-field

**Date field and range.** A native date input that says the chosen date in words ("Due Fri 12 Mar"); a range keeps the end on or after the start.

- **States** (initial `empty`): `empty` — No date; `chosen` — A valid date or range; `invalid` — End before start, or outside min/max.
- **Events:** `change` (Native date input change (picker or typing)); `clear` (Input cleared); `submit` (Form submit).
- **Keyboard:** Native: The platform date input handles typing, arrows and its picker.
- **Validation:** `required` on required date fields: A date is chosen → Choose a date, for example 21 Nov.; `range-order` on date-field[data-range]: To ≥ From → Choose an end date on or after {From in words}.; `due-not-past` on assignment due date: Empty, or today or later → Choose today or a later date. Students can still practise after it.
- **Invariants:**
  - Never a custom calendar grid.
  - The words are always in aria-describedby.
  - A numeric date never appears alone.
- **Transitions:** 7 in [`controllers.json`](controllers.json).

### search-field

**Search field.** Filters a list on the page as the person types; says the count in words; offers a way back when nothing matches.

- **States** (initial `empty-query`): `empty-query` — No text; `filtering` — Text matches some items; `no-match` — Text matches nothing.
- **Events:** `input` (Typing, paste or cut (the count is announced once typing pauses)); `clear` (Clear button or Escape with text).
- **Keyboard:** Escape: Clear the query when there is text; Enter: Nothing extra: the list is already filtered; never submits a form.
- **Invariants:**
  - The count is in words with the noun.
  - The total is always reachable: no-match says how many there are.
  - Searching never changes selection.
- **Transitions:** 4 in [`controllers.json`](controllers.json).

### combobox

**Combobox.** APG editable combobox with list autocomplete and manual selection. Focus stays in the input; aria-activedescendant moves through options.

- **States** (initial `closed`): `closed` — Listbox hidden; `open` — Listbox shown; `no-match` — Open with nothing matching.
- **Events:** `type` (Typing in the input); `down` (Down Arrow (Alt+Down opens without moving)); `up` (Up Arrow); `choose` (Enter on the active option, or click); `escape` (Escape); `toggle` (Toggle button or click on the input); `leave` (Tab or a click outside).
- **Keyboard:** Down / Alt+Down: Open; move down; Up: Move up; Enter: Choose the active option; Escape: Close, then clear; Tab: Close and leave.
- **Invariants:**
  - Choosing never happens on arrow keys alone.
  - The chosen option shows a check icon and bold label.
  - "Other" reveals a labelled text field.
- **Transitions:** 15 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useCombobox.ts`](../preview/controllers/useCombobox.ts).

### autosave

**Settings autosave.** Settings save each change as it is made. A quiet "Saved" line in the page feedback slot confirms; a failure says what was not saved and that the choice is kept on this device; offline changes queue and sync later.

- **States** (initial `idle`): `idle` — Nothing pending; `saving` — A change is saving; `saved` — Saved; `failed` — Not saved; `queued` — Offline; kept on the device.
- **Events:** `change` (A setting control commits a value); `server-ok` (The save resolves); `server-error` (The save rejects, or 10 seconds pass); `offline` (No network); `retry` (Try again); `online` (connectivity reaches online).
- **Invariants:**
  - A setting takes effect at once, whatever the save does.
  - Nothing leaves on a timer.
  - Failure never reverts the learner's choice on this device.
- **Transitions:** 10 in [`controllers.json`](controllers.json).

### theme-switch

**Theme and knob.** Appearance settings: theme (Light, Dark, follow the device, Pop-up Score) and knob (none, Junior, Stand). Each choice sets data-theme or data-knob on <html> at once and is stored so the next page paints in it without a flash. Knobs never apply to teacher pages.

- **States** (initial `system`): `system` — Following the device; `light` — Light; `dark` — Dark; `world` — The Pop-up Score world.
- **Events:** `choose-theme` (A theme radio (click, Space, arrows)); `os-change` (prefers-color-scheme changes); `choose-knob` (A knob radio).
- **Keyboard:** Arrow keys: Move and choose within each group.
- **Invariants:**
  - Knobs change size only and work in every theme and world.
  - Junior and Stand never apply to teacher pages (compact density).
  - The stored choice is applied before first paint.
  - Reduced motion is respected whatever the theme.
- **Transitions:** 9 in [`controllers.json`](controllers.json); reference implementation [`preview/components/ThemeSwitcher.tsx`](../preview/components/ThemeSwitcher.tsx).

### onboarding-steps

**Onboarding and placement.** First run: name, instrument, exam board, an optional placement Try, done. Each step can be skipped; Back keeps values; the new step's heading gets focus. Placement uses try-question; stopping it early keeps the Levels found so far. Works offline.

- **States** (initial `editing`): `editing` — On a step; `invalid` — Continue found a problem; `placing` — The placement Try is running; `done` — Finished.
- **Events:** `continue` (Continue); `back` (Back); `skip` (Skip this step); `edit` (A field changes); `start-placement` ("Find my Level" on the placement step); `placement-ended` (The placement Try finishes, or "Stop for now").
- **Keyboard:** Enter: Continue from a field.
- **Validation:** `name` on name: Empty is allowed (skip); otherwise 1–30 letters → "Use up to 30 letters for your name or nickname."
- **Invariants:**
  - Every step can be skipped.
  - Back never loses values.
  - Works offline; saved later.
- **Transitions:** 10 in [`controllers.json`](controllers.json).

### clipboard-copy

**Clipboard copy.** Copy a value (an Attempt link, a CSV row) to the clipboard. "Copied" stays in words until the next copy; if the clipboard refuses, the value is selected for a manual copy.

- **States** (initial `ready`): `ready` — Ready; `copying` — Writing; `copied` — Copied; `failed` — Refused.
- **Events:** `copy` (Click, Enter or Space); `clipboard-ok` (writeText resolves); `clipboard-error` (writeText rejects or is missing).
- **Keyboard:** Enter / Space: Copy.
- **Invariants:**
  - The value is visible as text.
  - "Copied" never disappears on a timer.
- **Transitions:** 5 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useClipboardCopy.ts`](../preview/controllers/useClipboardCopy.ts).

## Overlays

### modal-dialog

**Modal dialog and sheet.** A native <dialog> opened with showModal(): the page is inert behind the scrim. Task dialogs focus their first field; destructive confirmations (role="alertdialog") focus Cancel; sheets focus their first control. Escape, Close or Cancel return focus to the trigger. A confirm that calls the server shows working (Escape ignored) and failed (nothing changed). Never opens on its own, and never during a Try.

- **States** (initial `closed`): `closed` — Not shown; `open` — Shown; `working` — The confirm is running; `failed` — The confirm failed.
- **Events:** `open` (Click, Enter or Space on the trigger; a menu item ending in "…"); `close` (Close (icon), Cancel); `escape` (Escape); `backdrop` (Click on the scrim); `confirm` (The primary or destructive button); `server-ok` (The request resolves); `server-error` (The request rejects); `timeout` (10 seconds pass).
- **Keyboard:** Tab / Shift+Tab: Cycle inside (the page is inert); Escape: Close, except while working; Enter: Submits a task dialog's form.
- **Invariants:**
  - Opens only on the person's action; never during a Try; under Stand no overlay mid-Try.
  - No time pressure behind a dialog: anything timed beneath is paused while it is open.
  - One modal at a time.
  - Buttons are verb-first and name the result; never "OK" or "Yes".
  - Focus always returns somewhere meaningful, never to the body.
- **Transitions:** 15 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useDialog.ts`](../preview/controllers/useDialog.ts).

### grown-up-gate

**Grown-up check.** Under Junior, a modal check before mic or MIDI set-up, external links and data deletion: a four-digit number in words to type as digits. A miss gives a new number; no lockout, no timer.

- **States** (initial `closed`): `closed` — Not shown; `asking` — Waiting for the number; `wrong` — A number that did not match; `passed` — The number matched.
- **Events:** `open` (The guarded action, under Junior); `submit` (Continue or Enter); `cancel` (Cancel, Close or Escape).
- **Keyboard:** Enter: Continue; Escape: Cancel.
- **Validation:** `digits-match` on .mn-grown-up-gate__answer: Digits typed equal the number in words → That number doesn't match. Here is a new one to type.; `digits-only` on .mn-grown-up-gate__answer: Four digits typed → Type the number as digits, for example 4072.
- **Invariants:**
  - Only under Junior.
  - Never timed, never locked out, never counts tries.
  - Never a sum or a game; never asks for personal data.
  - Never in front of practice or during a Try.
  - Passing opens only the action it guarded.
  - Like every modal: no timer runs behind it, and focus returns to the trigger on Cancel.
- **Transitions:** 10 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useGrownUpGate.ts`](../preview/controllers/useGrownUpGate.ts).

### menu-button

**Menu button.** APG Menu Button: a trigger with aria-haspopup="menu" opens a role="menu" of actions (row overflow "More actions for Maya", the account menu, the class switcher with menuitemradio). Arrows wrap, typing letters jumps, Escape and Tab close; choosing runs the item and returns focus to the trigger (or into the dialog it opens).

- **States** (initial `closed`): `closed` — Menu hidden; `open` — Menu shown.
- **Events:** `activate` (Click, Enter, Space or Down Arrow on the trigger); `activate-last` (Up Arrow on the trigger); `move` (Up/Down (wrap), Home/End, typed letters); `choose` (Click, Enter or Space on an item); `escape` (Escape); `tab` (Tab or Shift+Tab); `outside` (Click outside).
- **Keyboard:** Enter / Space / Down: Open on the first item; Up: Open on the last item; Up / Down: Move, wrapping; Home / End: First or last item; Letters: Jump to the next item starting with it; Escape: Close; focus to the trigger.
- **Invariants:**
  - Destructive items go last after a separator.
  - A row trigger names its row ("More actions for Maya").
  - Never opens on its own; never mid-Try.
- **Transitions:** 8 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useMenuButton.ts`](../preview/controllers/useMenuButton.ts).

### toggletip

**Toggletip.** An icon-only help button ("What is compound duple?") toggles a non-modal bubble whose text is written into a role="status" paragraph on open. Escape, the button again, or a click outside closes it. Never while a Question is being answered.

- **States** (initial `closed`): `closed` — Hidden; `open` — Shown.
- **Events:** `toggle` (Click, Enter or Space on the help button); `escape` (Escape); `outside` (Click outside).
- **Keyboard:** Enter / Space: Toggle; Escape: Close.
- **Invariants:**
  - No links or controls inside.
  - On a Question screen only inside the feedback panel after answering; never under Stand mid-Try.
- **Transitions:** 4 in [`controllers.json`](controllers.json).

### tooltip

**Tooltip.** Names an icon-only button on hover or focus (SC 1.4.13: dismissable with Escape, hoverable, persistent). Focus shows it at once; hover after a short delay. Touch never opens it. Never on a keypad key.

- **States** (initial `hidden`): `hidden` — Not shown; `pending` — Hover delay running; `shown` — Shown; `dismissed` — Escape hid it while the pointer or focus is still there.
- **Events:** `focus` (Keyboard focus on the trigger); `hover` (A fine pointer enters the trigger); `delay-done` (The hover delay ends); `leave` (The pointer leaves both trigger and tooltip, and the trigger is not focused); `blur` (Focus leaves the trigger and the pointer is not over either); `escape` (Escape).
- **Keyboard:** Escape: Dismiss without moving focus.
- **Invariants:**
  - Never the only copy of anything.
  - Touch never opens it.
  - Never on a keypad key.
- **Transitions:** 9 in [`controllers.json`](controllers.json).

### toast

**Toast.** One polite role="status" region shows one toast at a time. A newer toast replaces the older; a toast leaves only by Dismiss, its action (Undo) or replacement, never on a timer; it never takes focus. During a Try toasts are dropped: saves are silent and problems are inline.

- **States** (initial `hidden`): `hidden` — No toast; `shown` — One toast.
- **Events:** `show` (An action the person took finished (sent, deleted, saved)); `dismiss` (Click, Enter or Space on Dismiss); `action` (Click, Enter or Space on Undo).
- **Keyboard:** Tab: Reach Undo and Dismiss in normal order; the toast never takes focus; Enter / Space: Activate Undo or Dismiss.
- **Invariants:**
  - At most one toast at a time; a newer one replaces it; never a stack.
  - No toast leaves on a timer.
  - A toast never takes focus and the region is never role="alert"; blocking errors go to the page feedback slot.
  - Never during a Try.
- **Transitions:** 6 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useToast.ts`](../preview/controllers/useToast.ts).

### leave-guard

**Leave guard.** Unsent work (an assignment being built, a teacher's note before autosave) is protected when the person tries to leave: an in-app link opens a confirmation dialog; closing the tab uses the browser's own prompt. A Try never asks: every Question is saved as it is answered, and "Stop for now" never confirms.

- **States** (initial `clean`): `clean` — Nothing unsaved; `dirty` — Unsaved changes exist; `confirming` — The leave dialog is open.
- **Events:** `edit` (A field changes); `saved` (The work is sent or saved); `navigate` (An in-app link, Back, or tab close); `stay` ("Keep editing" or Escape); `leave` ("Leave and discard").
- **Invariants:**
  - Never on a Try or the Try result; "Stop for now" never confirms.
  - The dialog names what would be lost.
  - Keep editing is the safe default and gets focus.
- **Transitions:** 7 in [`controllers.json`](controllers.json).

## Pages

### navigation

**Navigation.** Moving between pages. aria-current="page" marks where the learner is; on arrival focus moves to the page's h1 (tabIndex -1), or on a Try to the Question; the skip link jumps past chrome. A failed route shows the page error state, never a blank page.

- **States** (initial `settled`): `settled` — A page is shown; `loading` — A new page is loading.
- **Events:** `follow` (Click or Enter on a link or nav item; browser Back/Forward); `arrived` (The new page renders); `route-failed` (The page fails to load or is not found); `skip` (The skip link ("Skip to main content", "Skip to the Question")).
- **Keyboard:** Tab: The skip link is the first stop on every page; Enter: Follow a link.
- **Invariants:**
  - Focus moves only on the person's own navigation.
  - Entering a Try replaces the app bar with the Try bar; leaving it goes through the Try result.
  - Focus is never hidden under the sticky app bar or Try bar.
- **Transitions:** 4 in [`controllers.json`](controllers.json).

### data-load

**Data load.** Every region that loads data: skeleton in the final layout with a text label, then populated, empty (with a way forward) or error (with Try again). Offline shows the last copy with a note. No spinners on whole pages; every load has a timeout.

- **States** (initial `loading`): `loading` — Loading; `populated` — Data shown; `empty` — Nothing yet; `error` — Could not load; `stale` — Offline; the last copy is shown.
- **Events:** `loaded` (The request resolves with data); `loaded-empty` (The request resolves with nothing); `load-failed` (The request rejects); `timeout` (10 seconds pass); `offline-cached` (No network and a cached copy exists); `retry` (Try again); `refresh` (Filters change, connectivity returns, or the page asks again).
- **Invariants:**
  - Skeletons sit in the final layout and carry a text label; no whole-page spinners.
  - Every load has a timeout path; no state waits forever.
  - An error says what is safe ("Your Attempts are safe.").
  - Illustrative data is labelled "(example data)".
- **Transitions:** 9 in [`controllers.json`](controllers.json).

### connectivity

**Connectivity.** Offline is a state, not an error. Learner pages say once that Trainers still work and Tries are saved on the device; a Try in progress is never interrupted; queued Attempts sync when the network returns. Teacher actions that need the server are unavailable with the reason.

- **States** (initial `online`): `online` — Connected; `offline` — No network; `syncing` — Back online, sending queued Attempts.
- **Events:** `went-offline` (window offline, or a request fails with no network); `went-online` (window online and a probe request succeeds); `sync-done` (Every queued Attempt is saved); `sync-failed` (A queued save fails).
- **Invariants:**
  - A Try works fully offline and is never interrupted.
  - Nothing is lost; the queue is kept on the device.
  - Offline is info tone with words, never destructive.
- **Transitions:** 6 in [`controllers.json`](controllers.json).

### banner

**App banner.** Shows one page-wide notice about the app until the person dismisses it or the condition ends; holds it back during a Try.

- **States** (initial `hidden`): `hidden` — No notice; `shown` — A notice is up; `deferred` — A notice arrived during a Try.
- **Events:** `notice` (App condition starts (new version, sync paused, service notice)); `dismiss` (Dismiss button); `resolve` (Condition ends); `try-end` (Try result shown); `try-start` (A Try begins (the Try bar replaces the app bar)).
- **Invariants:**
  - Never leaves on a timer.
  - At most one banner.
  - Never on a Try screen.
  - No consent banner exists.
- **Transitions:** 9 in [`controllers.json`](controllers.json).

### disclosure

**Disclosure.** Show and hide one region ("Why?", "How the grade is worked out", "Show data table", "Or answer with buttons", the shortcut hints). The button keeps focus when toggled by the person; when another controller opens it for the person (Answer with buttons), focus goes to the first control inside.

- **States** (initial `collapsed`): `collapsed` — Hidden; `expanded` — Shown.
- **Events:** `toggle` (Click, Enter or Space on the button); `reveal` (Another controller opens it for the person (try-question use-buttons)).
- **Keyboard:** Enter / Space: Toggle.
- **Invariants:**
  - The button label stays the same; state is aria-expanded plus the chevron.
  - Content inside is never the only copy of a result or a right answer.
- **Transitions:** 4 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useDisclosure.ts`](../preview/controllers/useDisclosure.ts).

### tabs

**Tabs.** APG Tabs with automatic activation (Statistics: Accuracy · Time · Weakest). One tab stop; Left/Right move and select, wrapping; Tab goes into the panel.

- **States** (initial `resting`): `resting` — Focus is outside the tab list; `navigating` — Focus is in the tab list.
- **Events:** `focus-in` (Tab into the list); `arrow` (Left/Right (wrap), Home/End); `click` (Click a tab); `focus-out` (Tab into the panel, or focus elsewhere).
- **Keyboard:** Left / Right: Move and select, wrapping; Home / End: First or last tab; Tab: Into the panel.
- **Invariants:**
  - One tab stop for the list.
  - Panels that load use data-load inside, never blocking the tab list.
- **Transitions:** 5 in [`controllers.json`](controllers.json); reference implementation [`preview/controllers/useTabs.ts`](../preview/controllers/useTabs.ts).
