# System blueprints

Sign-in, onboarding and placement, permission prompts, account and privacy, the about page with licences and the accessibility statement, the print report, and the states every page can fall into. Every system page except a Try screen and the print report ends with the optional `mn-footer` (Help, Privacy, Accessibility statement, Licences). System pages use the learner's theme and knob when known; on a Try screen a system state stays inline in `mn-question__status` and never replaces the plate. Every system state moves focus to its heading when it replaces page content, and announces through `role="status"` (or `role="alert"` for blocking errors).

Two classes are defined here because only these blueprints use them:

## System state — `.mn-system-state`

The full-page frame for not found, error and offline-only pages: a centred `mn-card` with `.mn-system-state__mark` (one engraved emblem, `aria-hidden`), `.mn-system-state__title` (the `h1`), `.mn-system-state__body` (one or two sentences: what happened, what still works) and `.mn-system-state__actions` (one primary, one secondary). Width within `measure`.

## Onboarding steps — `.mn-onboarding-steps`

The step list for onboarding: an ordered list of `.mn-onboarding-steps__item`s ("1 Who's practising", "2 Instrument", "3 Exam board", "4 Where to start"), the current one with `aria-current="step"` and a `cursor` boundary, done ones with a ✓ and "Done", skipped ones "Skipped". Below `md` it collapses to "Step 2 of 4" with an `mn-progress`. Every step has "Skip"; nothing is required except choosing learner or teacher.

---

## Sign-in

- Regions: centred `mn-panel` with `mn-crop-marks`, "Music Notes" wordmark in words, one lead sentence ("Music theory and sight-reading practice for your instrument."), the sign-in form (`mn-field`, `mn-input`, `mn-button`) or the identity provider's card themed through `--mn-` roles (`surface-card`, `foreground`, `primary`, `input`, `ring`, `destructive`); "Join a class with a code" (`mn-input` in `code` type).
- Components: `mn-panel`, `mn-crop-marks`, `mn-field`, `mn-input`, `mn-button`, `mn-link`, `mn-alert`.
- States: signed out; signing in (`aria-busy`); error (alert in the card: "That email and password don't match. Try again or reset your password."); signed in (redirect to home or the teacher roster); class code invalid (field error naming the fix).
- No other product names, endorsements, learner counts or testimonials.

## Onboarding and placement

Optional, skippable, after first sign-in.

- Regions: `mn-onboarding-steps`; one step per screen in an `mn-panel`:
  1. **Who's practising**: `mn-radio` group "Me", "My child" (sets Junior on that learner), "I'm a teacher" (goes to the teacher roster setup).
  2. **Instrument**: `mn-instrument-picker` (piano, violin, cello, guitar, flute, clarinet in B♭, trumpet in B♭; brief › Instruments first) with the chosen instrument's profile below it: default clefs, and for a transposing instrument how it is written versus how it sounds, in words ("Clarinet in B♭ sounds a tone lower than written. Mic and MIDI mark the written note."). Sets default clefs and how mic and MIDI judge notes; changeable in Settings › Instrument.
  3. **Exam board and grade**: `mn-select` (AMEB, ABRSM, Trinity, none) and grade; sets the skill map.
  4. **Where to start**: "Start at the beginning" or "Find my Level" (placement: a short adaptive Try of up to 10 Questions across Trainers, using the Question screen blueprint with `mn-try-bar` showing "Placement"; result: "Start Intervals at Level 2" for each Trainer, with "Change" links). Placement never shows a grade.
- Components: `mn-onboarding-steps`, `mn-panel`, `mn-radio`, `mn-instrument-picker`, `mn-chip-group`, `mn-chip`, `mn-select`, `mn-button`, `mn-progress`, `mn-try-bar`, `mn-question`, `mn-staff`, `mn-keypad`, `mn-feedback`, `mn-level-picker`.
- States: each step skipped; placement stopped early (keeps the Levels found so far); offline (onboarding works; saved later).
- Junior: two steps (instrument, where to start), one question per screen.

## Permission prompts (mic and MIDI)

Shown inline on Trainer start or settings when the learner chooses Microphone or MIDI keyboard; this blueprint is the full-page form used from onboarding and deep links.

- Regions: `mn-page__head` ("Use your microphone" / "Connect a MIDI keyboard"); `mn-permission-card` (`__title`, `__reason`, `__steps`, `__actions`); after grant, the check: `mn-mic-chip` + `mn-level-meter` + `mn-pitch-meter` ("Play any note"), or `mn-midi-status` + `mn-piano` echo ("Press any key"); then `mn-calibration` (optional).
- Components: `mn-permission-card`, `mn-mic-chip`, `mn-level-meter`, `mn-pitch-meter`, `mn-midi-status`, `mn-piano`, `mn-calibration`, `mn-button`.
- States: `explain` → `requesting` → `granted`; `denied` (browser-specific steps; Try again; Use buttons instead); `blocked` (device setting or parental controls: "A grown-up can allow the microphone"); `unsupported` (no Web MIDI in this browser: names the on-screen piano, keyboard letters and mic); `insecure` (MIDI needs https); no device found ("No MIDI keyboard found. Check the cable or Bluetooth, then press Try again."); disconnected.
- Never on page load; never without "Use buttons instead".

## Account and privacy

The signed-in person's account (coverage P-06), from the account menu. Learner density; a family account lists its learners.

- Regions: `mn-breadcrumbs` (Settings › Account and privacy); `mn-page__head` ("Account and privacy"); `mn-page-section`s, each a headed part of the single column (`h2` with a deep-link id), told apart by composition, not boxes (no enclosing `mn-panel`):
  - **Profile** (`#profile`, `data-kind="form"`: the form keeps to the reading measure): name, email (`mn-field`, `mn-input`), password change link; Save per section with an `mn-error-summary` on invalid submit.
  - **Learners on this account** (`#learners`): a ruled list at content width (`.mn-page-section__list`), an `mn-list-row` per learner (avatar, name, "Junior" badge when the knob is on), "Add a learner", row menu (Rename, Remove learner…).
  - **Your data** (`#data`): one paragraph in plain words of what is stored (Attempts, practice log, settings) and what is not ("Nothing the microphone hears is recorded or uploaded. There are no analytics or advertising cookies, so there is no cookie banner."); "Download my data" (a ZIP of CSV and JSON; `aria-busy` while preparing, then a status line "Your download is ready.").
  - **Delete your data** (`#delete`, `data-kind="consequence"`): set apart after extra space and a rule, at the reading measure, never beside Download. "Deleting can't be undone. Download your data first if you want a copy." Then each action as its consequence in words before its button: "Removes every Attempt, grade and practice-log entry. Your profile, learners and settings stay." → "Delete my History…"; "Removes the account, every learner on it and all their History, then signs you out." → "Delete account…" (`mn-button--destructive`, each opening an `mn-dialog` with `role="alertdialog"` naming exactly what goes). No colour or shadow marks the section; the words and the destructive buttons do.
- Junior (a learner on a family account): Profile shows the name only; Learners is hidden; "Delete Sam's History…" (with its consequence line, "A grown-up confirms first.") sits behind `mn-grown-up-gate` (coverage G-24: a grown-up types a number written in words, in digits; never a puzzle presented as a game).
- Components: `mn-breadcrumbs`, `mn-page-section` (layout), `mn-field`, `mn-input`, `mn-error-summary`, `mn-list-row`, `mn-avatar`, `mn-badge`, `mn-menu`, `mn-button`, `mn-dialog`, `mn-grown-up-gate`, `mn-toast`, `mn-footer`.
- States: saving and saved per section; invalid (summary plus field errors); export preparing / ready / failed; delete confirm; deleted (signed out to sign-in with "Your account was deleted."); offline (read-only; export and delete disabled with the reason).

## About, licences and accessibility

One page with three sections (coverage P-07), the footer's targets: what Music Notes is, the licences, privacy in brief, and the accessibility statement.

- Regions: `mn-page__head` ("About Music Notes"); `mn-tabs` or, below `md`, the same sections stacked with an in-page link list: **About** (two sentences: theory and sight-reading practice for instrument learners and their teachers; no user counts, testimonials or endorsements); **Licences** (`#licences`: Bravura by Steinberg under the SIL Open Font License 1.1 with a link to the licence text; the UI and code fonts with their licences; open-source notices as an `mn-disclosure` list); **Privacy** (`#privacy`: the same plain words as Account › Your data, stating there is no non-essential storage, analytics or audio upload and so no consent banner; per brief › Storage and consent); **Accessibility statement** (`#accessibility`: the target, WCAG 2.2 AA; what is supported: keyboard and pedal keys, Junior and Stand sizes, every audio input with a non-audio alternative, right and wrong never colour alone; known limits in words, e.g. "Web MIDI is not available in some browsers"; how to report a problem, with a contact link; the date last reviewed).
- Components: `mn-tabs`, `mn-link`, `mn-disclosure`, `mn-list-row`, `mn-footer`.
- External links open in a new tab and say so; under Junior they sit behind `mn-grown-up-gate` (purpose `link`).
- States: static; offline (served from the device).

## Print report

A printable report of one Try result, one Attempt, or a class's results (coverage P-08, using the print styles of [`foundations/print.md`](../foundations/print.md), G-13).

- On screen: the normal page (Try result, Attempt detail, Results) with a "Print" button; printing uses the browser's dialog, no special page.
- In print: `mn-print-header` (what it is, whose, when: "Intervals, Level 2 · Alex Rivera · Tue 14 Oct 2026"), then the content on white with notation at full contrast; app bar, navigation, footer, trays, toasts and controls are hidden (`data-print="hide"`); each plate and table row keeps together (`data-print="keep"`); the grade explanation and every disclosure print open; the teacher's `mn-attempt-comment` prints with its marked bar (the ink arrow and "Bar 2" label carry the mark when the highlight prints pale).
- Components: `mn-print-header`, `mn-try-result`, `mn-grade`, `mn-table`, `mn-staff`, `mn-note-mark`, `mn-attempt-comment`, `mn-results-table`, `mn-button`.
- States: screen (with "Print"); print preview. No loading state of its own.
- Junior and Stand print at the base size; teacher reports print at the base density.

## Empty

What is missing, why it matters, one action (`mn-empty-state`). Never blame: "No Tries yet." not "You haven't practised." Examples in [data-display.md](../components/data-display.md#empty-state--mn-empty-state).

## Loading

`mn-skeleton` in the final layout with a text label; `aria-busy` on the region. No spinners on whole pages. Sound loading on a Try: "Loading piano sounds…" in `mn-question__status` with an `mn-spinner`; the Question stays answerable by buttons.

## Offline

- Learner pages: a status line in `mn-page__feedback` (`mn-alert`, info tone): "You're offline. Trainers still work; your Tries are saved on this device and sync later."
- Try screens: everything works. Nothing blocks, nothing opens; the Try result says "Saved on this device".
- Teacher pages: read-only from the device ("Changes are paused until you're back online"); actions that need the server are disabled with that reason.
- Back online: `mn-toast` "Synced 3 Attempts." on non-Try pages.

## Error

- Recoverable: `mn-alert` in `mn-page__feedback` with what happened, what still works, and "Try again".
- During a Try: never a dialog. Problems appear in `mn-question__status`; Attempts are kept on the device.
- Unrecoverable page error: `mn-system-state` ("Something went wrong loading Statistics. Your Attempts are safe." with "Try again" and "Home"). An optional detail line holds a reference code; no codes in the headline.

## Not found

- `mn-system-state`: title "We can't find that page", one sentence, actions "Home" and "Trainers".
- A removed assignment: "This assignment was removed by your teacher." with "Home".
- A class code that doesn't exist: handled on sign-in as a field error, not this page.

## Footer

The optional last region of a page (coverage G-09): `mn-footer` after `main` and the navigation, with Help, Privacy, Accessibility statement and Licences, and one line on Bravura's licence and that the microphone stays on the device. Never on Try screens, Review mistakes, the full-page permission prompt or in print. Below `lg` on learner pages it sits above the bottom nav's space so the bar never covers it.

## Accessibility

Focus moves to the state's heading when it replaces content; status changes announce once; every state reads without colour (icons plus words).
