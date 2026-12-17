# Motion and interaction

Colour, type and shape say what something is; motion says what just happened. Music Notes motion is a proof being turned and marked: calm, short and exact. Nothing bounces in the core (there is no overshoot curve), and the learner's eyes are never pulled off the staff for longer than a glance.

The machine-readable catalogue is [`components/motion.json`](../components/motion.json): every pattern with its trigger, frequency, purpose, animated properties, duration and easing tokens, enter, exit, interruption rule, reduced-motion fallback, accessibility note, recipe class, the components it applies to and the controller it follows. The recipes ship in `preview/music-notes-motion.css` (one class per pattern), the script helpers in `preview/controllers/useMotion.ts`, and every pattern runs live, replayable and in slow motion, on `/design/motion`. This page is the prose; when the two disagree, fix both.

## Decide first

1. **How often does it happen?** The more often, the less it moves.

   | Tier | How often | What may move |
   |---|---|---|
   | **Constant** | Every key, note, tap or beat | A press or an in-place state change only: `--mn-motion-fast` or no duration, transform (press scale), opacity, background or border colour. No travel. |
   | **Frequent** | Every Question | One short enter on `--mn-motion-fast` to `--mn-motion-standard` with `--mn-easing-enter`, at most `--mn-enter-offset` of travel; answer marks may use `--mn-motion-flash` once. Never on the staff's notes. |
   | **Occasional** | A few times a session | A standard enter and a faster exit: `--mn-motion-fast` to `--mn-motion-panel` with the enter, exit or drawer curve; siblings may stagger by `--mn-motion-stagger`, at most six steps. |
   | **Rare** | Once per milestone | The only delight: one emblem enter on `--mn-motion-panel` with `--mn-enter-scale`, once. |

2. **What is its job?** Feedback, spatial, state, continuity or explanation. Delight is allowed only in the rare tier. If no job fits, it does not move.
3. **Which recipe?** Use a recipe class from `preview/music-notes-motion.css` on the component root (or an ancestor, for parts the component renders itself). A new pattern needs a `motion.json` entry, a recipe and a demo. Use only the shared durations (`--mn-motion-fast|standard|panel|flash|pulse|stagger`), easings (`--mn-easing-standard|enter|exit|linear|drawer`), `--mn-enter-offset`, `--mn-enter-scale` and `--mn-press-scale`. Never invent a curve or a duration.

## Rules

- **Tokens only.** The validator rejects literal durations and curves outside `tokens/`. The curve sits on the element's `animation` or `transition`, never inside `@keyframes`.
- **Transform and opacity.** Animate transform, opacity and clip-path, plus background and border colour on state changes. Never width, height, top or left: the play cursor and the level meter move with transform, and the Try progress step's taller current state changes size at once.
- **Interruptible.** Presses, meters and the cursor run on transitions, so a second press retargets instead of queueing.
- **Leave faster, the same way.** Exits use `--mn-motion-fast` with `--mn-easing-exit` along the entry path, on `[data-presence='closing']` (or a toast's `replaced` / `dismissed`). `usePresence` and `exitThen` in `useMotion.ts` keep the element mounted until its exit ends.
- **Bounded.** Nothing is `infinite`. Pulses (skeletons, the listening breath) run three times; the play cursor runs only while the music does.
- **Time comes from the audio clock.** The play cursor, count-in and metronome follow the audio clock, never a CSS duration.
- **Hover is a bonus.** Hover motion sits inside `@media (hover: hover) and (pointer: fine)`; focus gets the same affordance through `:focus-visible`.
- **Meaning never rides on motion.** Every state has a mark, a word or a number.

## Wrong answers never shake

A wrong answer is information. It **never** shakes, wobbles, buzzes (no vibration API), flashes, turns the screen red or plays a failure sound. It lands exactly like a right answer, with a different mark:

| Moment | Pattern | Motion | Reduced motion |
|---|---|---|---|
| Key pressed | `keypad-press`, `piano-press` | The key sinks to `--mn-press-scale` on `--mn-motion-fast` and settles on release | Colour change only |
| Right answer | `answer-mark`, `feedback-reveal` | ✓ mark and "Right" fade in place on `--mn-motion-flash`; the feedback panel rises `--mn-enter-offset` on `--mn-motion-standard` | Appear in place |
| Wrong answer | `answer-mark`, `feedback-reveal` | ✗ mark and "Your answer" fade in place; the right key gains its "Answer" outline the same way; the right note appears on the plate as an outlined notehead; the feedback panel rises | Appear in place |
| Multi-note result | `note-mark-reveal` | Each note's mark fades in left to right, one `--mn-motion-stagger` apart, capped at six steps | All appear at once |
| Hint | `highlight-appear`, `hint-reveal` | `highlight` fill fades in behind the target on `--mn-motion-standard`; the hint text fades in on `--mn-motion-fast` and stays for the Question | Appears in place |
| Span marked | `span-mark` | The span bracket fades in on `--mn-motion-fast` on each change; it never travels between ends | Appears in place |

## Notation and Try motion

| Moment | Pattern | Motion | Reduced motion |
|---|---|---|---|
| Next Question | `question-swap` | The prompt and plate fade in on `--mn-motion-standard`; no slide across the staff, no cross-fade | Appear in place |
| Cursor to the next note | `cursor-advance` | Glides along the system on `--mn-motion-standard`; placed without travel on a new system or Question | Jumps |
| Play cursor (scrolling score) | `play-cursor` | The plate moves under a fixed cursor at the tempo, written every frame from the audio clock (the linear rate) | Steps from note to note |
| Wait mode | `play-cursor` | The cursor stops on the current note until it is played; no pulsing | Same |
| Look-ahead mask | `play-cursor` | Moves with the cursor | Steps with the cursor |
| Try progress | `try-progress-step` | The answered step inks and the next takes the cyan boundary, colours on `--mn-motion-standard` | Changes at once |
| Count-in | `count-in-pulse` | The current numeral takes the `cursor` boundary and settles from `--mn-enter-scale` on `--mn-motion-fast` | Boundary moves; no settle |
| Metronome | `metronome-beat` | Beat indicator changes state on each beat; never a flash, never a glow; above 180 beats a minute only the downbeat changes | Same (state changes are information) |
| Tap registered | `tap-hit`, `tap-timing-mark` | The tap pad compresses by `--mn-press-scale`; a tick fades in on the timeline where the tap landed | Tick appears; no compress |
| Mic level meter | `level-meter` | The fill follows the level (transform), smoothed on `--mn-motion-fast`, no peak flash | Updates in steps of a quarter of the track |
| Pitch meter | `pitch-needle` | The needle follows the cents offset, smoothed on `--mn-motion-fast` | Needle jumps to position |
| Mic starts listening | `listening-breath` | The chip's icon dips to `--mn-opacity-ghost` and back on `--mn-motion-pulse`, three times | No breath; the word carries it |
| Piano echo | `piano-echo` | The heard key's fill and Heard mark fade in on `--mn-motion-fast`; note-off fades them back | Instant |
| Question playing | `playback-bar` | After a press only, the bar-scope cursor moves to the sounding bar on `--mn-motion-fast`; nothing autoplays | Jumps bar to bar |
| Page turn (paged score) | `page-turn` | The new page arrives `--mn-enter-offset` from the side it was turned towards and fades in on `--mn-motion-standard`; the old page hides at once; pages never turn by themselves | Page appears at once |

## Overlays, panels and loading

| Moment | Pattern | Enter | Exit |
|---|---|---|---|
| Dialog (and the grown-up check) | `dialog-enter` | Rises from `--mn-enter-offset` and `--mn-enter-scale` on `--mn-motion-panel`; the scrim fades in | Reverses on `--mn-motion-fast`, `--mn-easing-exit` |
| Sheet | `sheet-slide` | Slides in from its own edge on `--mn-motion-panel`, `--mn-easing-drawer` | Back to the same edge on `--mn-motion-fast` |
| Toggletip | `popover-origin` | Grows from `--mn-enter-scale` out of its button's corner on `--mn-motion-fast` | Shrinks back into it |
| Menu, combobox list | `menu-origin` | Grows from the corner under its button or input on `--mn-motion-fast` | Shrinks back; focus returns to the button (or stays in the input) at once |
| Toast | `toast-replace` | Rises into place on `--mn-motion-standard`, in the same cell as any leaving toast | Replaced: steps back and fades. Dismissed: sinks the way it came |
| Disclosure | `disclosure-unfold` | Chevron turns on `--mn-motion-fast`; content fades in `--mn-enter-offset` below | Content closes at once with the native details element |
| Tabs | `tabs-switch` | Underline changes colour and the panel fades in on `--mn-motion-fast`; panels never slide | Old panel hides at once |
| Loading | `skeleton-loading` | Skeletons breathe three times on `--mn-motion-pulse`, then rest; content fades in where they were | Skeletons removed when `aria-busy` turns false |
| Practice week | `practice-week-fill` | Day marks fade in left to right, one `--mn-motion-stagger` apart | None |
| Practice log | `practice-log-entry` | The entry just saved or restored fades in on `--mn-motion-standard`; nothing else moves | Deleting removes it at once (Undo in the status line) |
| App banner | `banner-enter` | Fades in place on `--mn-motion-standard`; never on a Try screen | Removed at once on Dismiss or when its condition ends |
| Bulk selection tray | `bulk-tray-enter` | Rises `--mn-enter-offset` into place on `--mn-motion-fast` when the first row is ticked | Sinks back on `--mn-motion-fast`, `--mn-easing-exit` |
| Skill map | `skill-map-focus` | The current skill scrolls into view (smooth only without reduced motion); its Here mark fades in; focus rings settle out to their offset | Ring leaves with focus |

## What never moves

- The staff and its notes while the learner is reading or answering (only the cursor moves).
- Keypad and piano layout during a Try: keys never reflow, slide, shuffle or resize after the Question appears.
- Typing and keyboard shortcuts: only the matching key gives its press.
- Numbers being read or compared: results tables, Attempt rows, statistics, grades and the Try timer. Numerals never roll or count up.
- The Try bar.
- A control switching between disabled and enabled.
- Blocking alerts and permission cards.
- Wrong answers (see above), and ordinary right answers: they are information, not events.

## Celebration (rare)

Only a grade up or a Level unlocked earns a celebration (`milestone` pattern), shown with `milestone` / `milestone-foreground` on an `mn-milestone`:

- The card fades in on `--mn-motion-standard`; one emblem then rises and settles from `--mn-enter-scale` on `--mn-motion-panel` with `--mn-easing-enter`, once. No confetti, no particles, no looping, no sound by default.
- The words carry it: "Grade A at Level 2 for the first time." Continue fades it away on `--mn-motion-fast`; it never blocks the next action.
- Under reduced motion it simply appears.

## Reduced motion

`prefers-reduced-motion: reduce` collapses every `--mn-motion-*` duration to one millisecond in `themes.css` (validated), so CSS motion jumps to its end state. The press scale is removed outright (an instant jump would still read as motion). Script-driven motion reads its durations from the same tokens through `motionMs()`, and the play cursor and meters switch to stepping (`playCursorPosition()`, `meterValue()` in `useMotion.ts`).

## Worlds

Worlds may not override motion tokens. Pop-up Score's one signature (each new Question's staff plate folds up from the page on a hinge, its own paper-spring curve) runs once per Question on top of `question-swap`, only inside `@media (prefers-reduced-motion: no-preference)`, never `infinite`, and never carries the only copy of a state. It belongs to that world: the core never folds.
