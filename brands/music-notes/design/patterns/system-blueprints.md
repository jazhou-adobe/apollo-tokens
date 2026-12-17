# System blueprints

Sign-in, onboarding and placement, permission prompts, and the states every page can fall into. System pages use the learner's theme and knob when known; on a Try screen a system state stays inline in `mn-question__status` and never replaces the plate. Every system state moves focus to its heading when it replaces page content, and announces through `role="status"` (or `role="alert"` for blocking errors).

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
  2. **Instrument**: `mn-chip-group` (piano, violin, cello, guitar, voice, other); sets the default clefs.
  3. **Exam board and grade**: `mn-select` (AMEB, ABRSM, Trinity, none) and grade; sets the skill map.
  4. **Where to start**: "Start at the beginning" or "Find my Level" (placement: a short adaptive Try of up to 10 Questions across Trainers, using the Question screen blueprint with `mn-try-bar` showing "Placement"; result: "Start Intervals at Level 2" for each Trainer, with "Change" links). Placement never shows a grade.
- Components: `mn-onboarding-steps`, `mn-panel`, `mn-radio`, `mn-chip-group`, `mn-chip`, `mn-select`, `mn-button`, `mn-progress`, `mn-try-bar`, `mn-question`, `mn-staff`, `mn-keypad`, `mn-feedback`, `mn-level-picker`.
- States: each step skipped; placement stopped early (keeps the Levels found so far); offline (onboarding works; saved later).
- Junior: two steps (instrument, where to start), one question per screen.

## Permission prompts (mic and MIDI)

Shown inline on Trainer start or settings when the learner chooses Microphone or MIDI keyboard; this blueprint is the full-page form used from onboarding and deep links.

- Regions: `mn-page__head` ("Use your microphone" / "Connect a MIDI keyboard"); `mn-permission-card` (`__title`, `__reason`, `__steps`, `__actions`); after grant, the check: `mn-mic-chip` + `mn-level-meter` + `mn-pitch-meter` ("Play any note"), or `mn-midi-status` + `mn-piano` echo ("Press any key"); then `mn-calibration` (optional).
- Components: `mn-permission-card`, `mn-mic-chip`, `mn-level-meter`, `mn-pitch-meter`, `mn-midi-status`, `mn-piano`, `mn-calibration`, `mn-button`.
- States: `explain` → `requesting` → `granted`; `denied` (browser-specific steps; Try again; Use buttons instead); `blocked` (device setting or parental controls: "A grown-up can allow the microphone"); `unsupported` (no Web MIDI in this browser: names the on-screen piano, keyboard letters and mic); `insecure` (MIDI needs https); no device found ("No MIDI keyboard found. Check the cable or Bluetooth, then press Try again."); disconnected.
- Never on page load; never without "Use buttons instead".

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

## Accessibility

Focus moves to the state's heading when it replaces content; status changes announce once; every state reads without colour (icons plus words).
