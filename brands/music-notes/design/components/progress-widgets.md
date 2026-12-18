# Progress widgets

How Music Notes shows where a learner is and how they are doing: the **Level picker**, **Trainer tile** and **theory card** before a Try, **Try progress** during it, the **Try result** with its **grade**, **Attempt rows** in History, the **practice week** with its gentle streak, the learner's own **practice log**, rare **milestones**, the **skill map**, and **charts** for Statistics.

Shared rules:

- **Light encouragement.** Practice time, a gentle week view, milestones on rare events. No XP, points, leagues, lives, hearts, rankings or loss-aversion copy; a missed day is never shamed.
- **Compare with yourself.** "Your best" next to "this Try"; never with other learners.
- **Explainable scores.** Every grade shows how it was worked out from what the learner saw.
- **Never locked.** Levels and skills are suggested, never hard-locked.
- Numbers in tabular numerals with words; illustrative data labelled "(example data)".

## Level picker — `.mn-level-picker`

Chooses a Level on Trainer start.

- Anatomy: a radio group (`role="radiogroup"`, label "Level") of `.mn-level-picker__option` cards, each with `.mn-level-picker__name` ("Level 2"), a one-line description ("Treble, bass or tenor clef; 2–4 notes; adds augmented unisons"), optional `.mn-level-picker__grade` (an `mn-badge` "AMEB Grade 2" when the Level maps to an exam grade), and `.mn-level-picker__status` ("Your best: B", "Not tried yet", "Suggested next").
- `data-state` on an option: none, `current` (the remembered Level: `aria-checked="true"`, heavy `foreground` boundary and check), `suggested` ("Suggested next" in words with an arrow icon), `secure` ("Best: A"), `custom` (a teacher's assigned set, "From your teacher").
- Never locked: a Level beyond the suggestion is selectable and says "Harder than your last Level" in words.
- Tokens: `surface-card`, `border`, `foreground`; the badge uses `outline`; `cursor` is not used (choosing is not "current position").
- **Accepts**: buttons, keyboard (arrows within the group, Enter starts the Try).
- Junior: at most four options visible, descriptions one short sentence. Stand: options large; Enter or pedal starts with the current Level.
- **Never colour alone**: check glyph, boundary weight and status words.

## Trainer tile — `.mn-trainer-tile`

One Trainer on the learner's home page.

- Anatomy: `.mn-trainer-tile__emblem` (engraved or cut-paper emblem, `aria-hidden`), `.mn-trainer-tile__name` (heading link stretching over the tile: "Intervals"), `.mn-trainer-tile__summary` ("Level 2 · best B · last practised Tuesday", or "Not tried yet"), `.mn-trainer-tile__action` ("Continue at Level 2", or an assignment badge "Set by your teacher, due Friday").
- Built on `mn-card` with `.mn-crop-marks` only on the tile the learner last used.
- States: default, hover (boundary thickens), focus (ring), `data-state="assigned"` (assignment badge and words).
- Junior: the emblem is cut-paper and larger; summary is one fact. Stand: not shown (home is not a stand screen).

## Try progress — `.mn-try-progress`

How far through the Try the learner is, inside the Try bar.

- Anatomy: `.mn-try-progress__count` ("Question 3 of 10", or "0:42 left" for a timed run such as note-speed), `.mn-try-progress__track` (a row of `.mn-try-progress__step`s, one per Question, height `progress-track-height`), optional `.mn-try-progress__timer` (elapsed time in `numeral-md` with "elapsed"; hidden by default in Junior; never a countdown unless the Level is timed, and then it can be extended or turned off).
- Step `data-state`: `done` (filled `foreground`), `current` (`cursor` boundary and `aria-current="step"`), `upcoming` (`muted`). Steps never show right or wrong during the Try; results wait for feedback and the Try result.
- `role="progressbar"` on the track with `aria-valuetext` "Question 3 of 10".
- Stand: count at `type-numeral-lg-size`; track hidden below `md`.
- **Never colour alone**: the count in words; the current step has a boundary shape.

## Grade — `.mn-grade`

A Try's grade A–D.

- A letter in `numeral-xl` (`numeral-md` in rows) with the word "Grade" before it in `label` type; `data-grade="A|B|C|D"`.
- Ink is `foreground` for every grade: grades are not colour-coded. D is "Grade D", never red.
- Accessible text: "Grade B".

## Try result — `.mn-try-result`

The end of a Try, finished or stopped.

- Anatomy (top to bottom):
  - `.mn-try-result__grade`: an `mn-grade` in `numeral-xl` inside a crop-marked card.
  - `.mn-try-result__score`: "8 of 10 right" in `numeral-lg` and words.
  - `.mn-try-result__time`: "Time 2:41" (`numeral-md`), with the pace in words when the Level uses it ("about 16 seconds a Question").
  - `.mn-try-result__best`: "Your best at Level 2: A" (comparison with yourself only).
  - `.mn-try-result__explain`: an `mn-disclosure` "How the grade is worked out" with the rule in one or two sentences and the numbers from this Try.
  - `.mn-try-result__step-up`: when the Trainer has a step-up rule, whether this Try met it in words: "Step up when 9 of 10 are right in 3 s each. This Try: 8 of 10."
  - `.mn-try-result__breakdown`: a `mn-table` by Interval name, Key or Term kind ("minor 3rd: 2 of 3"), and a list of every wrong Question with its plate, your answer and the right one.
  - `.mn-try-result__actions`: "Try again" (primary), "Choose another Level", "Review mistakes", "Home".
  - An `mn-milestone` above the grade only when this Try earned one.
- `data-state`: `finished`, `stopped` ("Stopped after 4 Questions. Saved in History." with the score so far, no grade if fewer than half answered), `saving` (`aria-busy`), `saved-offline` ("Saved on this device. It will sync later.").
- Saving never dims the actions: every action shown is available at full contrast. "Try again", "Choose another Level" and "Home" do not wait for the save; "Review mistakes" opens the saved Attempt, so it is left out until the save lands.
- Tokens: `surface-card`, `border`, `foreground`; `correct`/`incorrect` only in the breakdown's marks; `milestone` only in a milestone.
- Junior: grade with one encouraging fact ("You named every 3rd right"); breakdown collapsed. Stand: grade, score and "Try again" readable at distance; Enter or pedal = Try again, Right Arrow = Home.
- Focus moves to the grade heading; the result is announced once in `role="status"`.

## Attempt row — `.mn-attempt-row`

One Attempt in History or a student's detail.

- Anatomy: `.mn-attempt-row__trainer` (Trainer name, links to the Attempt), `.mn-attempt-row__level` ("Level 2"), `.mn-attempt-row__date` ("Tue 14 Oct, 4:10 pm"), `.mn-attempt-row__result` (an `mn-grade` in `numeral-md` and "8 of 10"), `.mn-attempt-row__status` (`mn-badge` "Abandoned after 4" with outline tone, or "Assigned" with info tone).
- Built on `mn-list-row`; height at least `button-min-target` (compact lower on teacher pages).
- Abandoned Attempts are listed like any other, neutrally.

## Practice week — `.mn-practice-week`

The gentle streak: which days this week had practice.

- Anatomy: seven `.mn-practice-week__day` cells (day initial and date), `.mn-practice-week__summary` ("You practised on 3 days this week, 42 minutes in all."), optional `.mn-practice-week__goal` (the learner's own goal: "Goal: 4 days a week" with "1 more day to go this week").
- Day `data-state`: `practised` (filled `foreground` disc with a ✓ and minutes), `not-yet` (empty outline, no alarm, no grey-out of the past), `rest` (the learner's chosen rest day: a small dash and "Rest day"), `today` (`cursor` boundary, `aria-current="date"`).
- The count is per week, resets quietly each week, and never shows a broken chain, "Streak lost", freezes or a flame. Missed days are just empty.
- Tokens: `surface-panel`, `border`, `foreground`, `cursor` (today only).
- Accessible as a list: "Monday, practised 15 minutes; Tuesday, not yet; …".
- Junior: same, with a warmer summary ("3 days of practice this week"). Stand: not shown.

## Practice log — `.mn-practice-log`

The learner's own notes of instrument practice done away from the Trainers (coverage G-22). Per the brief ("Practice minutes"), a log entry **never** adds to practice minutes or the practice week: those count only time spent in Trainers. The widget says so in words every time it is shown, not in a tooltip.

- Anatomy: `.mn-practice-log__title` ("Practice log"); `.mn-practice-log__note` (always visible, before the form: "For your own record. Logged practice doesn't change your practice minutes or this week's practice days; those count time in Trainers."); `.mn-practice-log__form` (a date, minutes as an `mn-number-stepper` 1–300, "What you practised" as an `mn-input` such as "D major scale, Minuet in G", an optional one-line note, and the primary "Add to log"; held to the reading measure); `.mn-practice-log__entries` (a ruled list of `.mn-practice-log__entry`, newest first by date: the date in words from the form's Date, minutes in `numeral-md` with "min", what was practised with the note under it, and icon buttons "Edit entry, Fri 16 Oct" / "Delete entry, Fri 16 Oct"); `.mn-practice-log__total` ("Logged this week: 95 minutes. Not counted in practice minutes.").
- `data-state` on the root: `empty` ("Nothing logged yet. Add the practice you do on your instrument, if you like to keep a record."), `ready`, `adding` (`aria-busy` on the form; the button keeps its label with a spinner), `invalid` (field errors naming the fix: "Enter minutes from 1 to 300." under the stepper, linked to its value by `aria-describedby` with `aria-invalid`; focus moves to the first invalid field), `editing` (Edit loads the entry's date, minutes, what and note into the same form, named "Edit practice entry", with the line "Editing the entry for Fri 16 Oct. Save it, or Cancel to leave it as it was."; the button reads "Save entry" beside Cancel; the entry shows an "Editing" badge and its Edit button is pressed; focus moves to minutes; Cancel or Escape puts back what the form held before and returns focus to the entry's Edit button), `saved` (status line "Added to your log." with the new entry in date order, or "Entry updated." with the edited entry replaced in place, never duplicated; focus stays in the form; what and the note clear, the date and minutes stay), `saved-offline` ("Saved on this device. It will sync later."). Status words go in the log's own `role="status"` line. Deleting an entry says "Entry deleted." there with an Undo button; no dialog. Undo says "Entry restored." and focuses the restored entry's Delete button.
- No surface of its own: the log sits in its page section or tab panel (History › Practice log), so a box would only repeat that boundary. Composition does the work: the note, the form at `layout-measure`, the status line, then the ruled record.
- Tokens: `space-6` / `density-gap` between the parts, `layout-measure` for the form; the note uses `muted` / `muted-foreground` with an info icon (shape and words, never colour alone); entries use `border` rules and `type-numeral-md-*` for minutes. No `cursor`, `highlight`, `correct` or `milestone`: logging earns nothing.
- Never: XP, a badge for logging, a running streak, nudges to log more, a target in minutes. The log is never shown to a teacher unless the learner shares it (out of scope here).
- **Accepts**: buttons, keyboard (Enter submits the form; the minutes stepper takes arrow keys).
- Junior: minutes as chips (10, 15, 20, 30 min) instead of the stepper; "What you practised" optional; the note in one short sentence ("This is just for you. It doesn't change your practice days."). Stand: not shown.
- **Never colour alone**: every state is words; the note has an icon.

## Milestone — `.mn-milestone`

A rare celebration: a grade up (first A at a Level), a Level reached, a learner's own goal met for the first time.

- Anatomy: `.mn-milestone__emblem` (the Trainer's emblem, engraved or cut-paper), `.mn-milestone__title` ("First A at Level 2"; the only place an exclamation mark may appear, and it is still optional), `.mn-milestone__fact` (what it means musically: "You named all ten intervals, including the augmented 2nds."), `.mn-milestone__dismiss` ("Continue").
- Tokens: `milestone` / `milestone-foreground` for the title band; `.mn-crop-marks` around it; the emblem enters once ([motion.md](../foundations/motion.md#celebration-rare)).
- Inline on the Try result, above the grade; never a modal, never a sound by default, never more than one at a time; never for routine events (every Try, every day).
- `role="status"`; focus stays on the result heading.

## Skill map — `.mn-skill-map`

The curriculum path: Trainers and Levels grouped by skill and exam grade.

- Anatomy: `.mn-skill-map__group` (a skill or grade: "Reading notes", "Intervals", "AMEB Grade 2") holding `.mn-skill-map__node`s (one per Trainer Level, with emblem, name and `.mn-skill-map__status`). Nodes are joined by thin `border` rules in reading order; the map is a list, not a free graph.
- Node `data-state`: `not-started` ("Not started", outline), `in-progress` ("Best: C", half-filled outline), `secure` ("Secure: A twice", filled `foreground` disc with ✓), `needs-review` ("Worth a review", `highlight` fill behind the node's status with a key-black arrow), `current` (`cursor` boundary: "You are here").
- Never locked: every node opens its Trainer start. A suggested next node says "Suggested next".
- A node opens its Trainer start, which holds the [theory card](#theory-card--mn-theory-card) for that skill; a node's "About this skill" link opens the same card in a sheet or popover without leaving the map.
- **Accepts**: buttons, keyboard (tree navigation: arrows within a group, Tab between groups).
- Junior: one group visible at a time, nodes larger. Stand: not shown.
- **Never colour alone**: status words and shapes (outline, half, filled with ✓, arrow).

## Theory card — `.mn-theory-card`

One screen that explains a skill before practising it (coverage G-07): what the idea is, one small plate showing it, and the musical fact to remember. It sits on Trainer start (under the head, in a disclosure "About Intervals", open on the learner's first visit to that Trainer, closed afterwards) and opens from a skill-map node (the node's "About this skill" link opens the same card in a `bottom` sheet below `md`, a popover from `md`).

- Anatomy: `.mn-theory-card__title` ("What's an Interval?"); optional `.mn-theory-card__grade` (an `mn-badge` "AMEB Grade 2 theory" when the skill maps to an exam grade); `.mn-theory-card__explain` (two or three sentences at `measure` in the teacher's voice, glossary words as written: "An Interval is the distance between two notes. Count the letter names from the lower note to the higher, both included: E up to C is a 6th."); `.mn-theory-card__plate` (a `<figure>` holding a small `mn-staff`, at most two bars, with an optional `mn-highlight` on the part being explained and a `figcaption` naming the fact: "E to C is a minor 6th up: 8 semitones."); optional `.mn-theory-card__listen` (for ear-training skills, the Question playback button "Play this Interval", hidden when the skill is silent); `.mn-theory-card__terms` (a `<dl>` of at most three glossary words used on the card, each a term and its meaning); `.mn-theory-card__actions` (on a skill-map node: "Open Intervals" to the Trainer start; on Trainer start the card has no action of its own, Start Try stays the page's primary).
- Variants: `.mn-theory-card--inline` (Trainer start, inside an `mn-disclosure`; text, then the plate); `.mn-theory-card--sheet` (from a skill-map node, in a sheet or popover; title becomes the dialog name).
- `data-state`: `open`, `collapsed` (inline only: the disclosure's summary "About Intervals" with `aria-expanded="false"`), `loading` (the plate as an `mn-skeleton` of shape `staff` with "Loading the example…"; text already shown), `error` (the text stays; the plate slot says "The example didn't load." with Try again).
- Tokens: `surface-card` / `surface-card-foreground`, `border`, `radius-md`, `density-inset`; the plate on `score` with `score-foreground` ink; `highlight` / `highlight-foreground` only behind the highlighted part of the plate, always with its key-black ink arrow and a label; `.mn-crop-marks` frame the card (it is a proof of one idea).
- One card per skill, one plate per card; no quiz, no score, no "mark as read".
- **Accepts**: buttons, keyboard (the disclosure toggles with Enter or Space; Escape closes the sheet or popover).
- Junior: two sentences at most, note names shown on the plate, terms list hidden; open by default every time until the learner closes it. Stand: shown collapsed on Trainer start (the stand screen starts with Level and route); when opened the plate is at Stand `staff-space`.
- **Never colour alone**: the highlighted part always has the ink arrow and a label; the fact is in the caption in words.

## Chart — `.mn-chart`

Statistics and History figures: accuracy over time, time per Question, accuracy by Interval name or Key.

- Anatomy: a `<figure class="mn-chart">` on `surface-card` with `.mn-chart__finding` (the `figcaption`: title and one sentence of finding: "Intervals, Level 2: right answers rose from 6 to 9 of 10 over March (example data)."), `.mn-chart__plot` (SVG at `chart-height`), `.mn-chart__series` (a line or a set of bars), `.mn-chart__point` (a marker per Attempt or bar), `.mn-chart__axis` (axes and gridlines in `border`; tick labels in `muted-foreground`), `.mn-chart__label` (direct labels in `numeral-md`), an `mn-legend` when there are two series, and `.mn-chart__table` (an `mn-disclosure` "Show data table" holding an `mn-table` with the same numbers).
- Variants: `.mn-chart--line` (a value over time), `.mn-chart--bar` (a value by category, e.g. by Interval name).
- Drawing: series in `chart-1` … `chart-5`, each with its own marker shape and dash; the latest value labelled directly; dips shown honestly, never smoothed away; no area fills, gradients or 3D.
- `role="img"` on the plot named by the finding; every number in the table; no hover-only data.
- States: ready; loading (skeleton at `chart-height`, "Loading Statistics…"); not enough data ("Finish 2 Tries at this Level to see a trend."); error (inline alert, table hidden).

## Agent recipe

1. Before a Try: `mn-trainer-tile` → Trainer start with `mn-theory-card` (collapsed after the first visit) and `mn-level-picker`.
2. During: `mn-try-progress` in the Try bar; no running score unless turned on.
3. After: `mn-try-result` with `mn-grade`, the explanation and the breakdown; `mn-milestone` only for rare events.
4. Over time: `mn-attempt-row`s, `mn-practice-week`, `mn-chart` with a finding sentence and a table, and `mn-skill-map`. Instrument practice outside Trainers goes in `mn-practice-log`, which never feeds `mn-practice-week` or practice minutes.
5. No rankings, no loss copy, no locks.
