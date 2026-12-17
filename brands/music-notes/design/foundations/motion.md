# Motion and interaction

Colour, type and shape say what something is; motion says what just happened. Music Notes motion is a proof being turned and marked: calm, short and exact. Nothing bounces in the core (there is no overshoot curve), and the learner's eyes are never pulled off the staff for longer than a glance.

## Decide first

1. **How often does it happen?**
   - **Constant** (every note or key): keypad presses, piano keys, taps, the play cursor. A press response (`--mn-press-scale` on `--mn-motion-fast`); state changes in place, no travel.
   - **Frequent** (every Question): the next Question's plate, the feedback panel. A short enter on `--mn-motion-standard` with `--mn-easing-enter`, at most `--mn-enter-offset` of travel.
   - **Occasional**: dialogs, sheets, menus, popovers. `--mn-motion-standard` to `--mn-motion-panel`.
   - **Rare**: a milestone (grade up, Level unlocked). One emblem enter on `--mn-motion-panel` with `--mn-enter-scale`; runs once.
2. **What is its job?** Feedback, spatial, state or continuity. Delight is allowed only on a rare milestone.
3. **Which recipe?** Use the shared durations (`--mn-motion-fast|standard|panel|pulse`), easings (`--mn-easing-standard|enter|exit|linear|drawer`), `--mn-enter-offset`, `--mn-enter-scale` and `--mn-press-scale`. Never invent a curve or a duration.

## Rules

- **Tokens only.** The validator rejects literal durations and curves outside `tokens/`.
- **Transform and opacity.** Animate transform, opacity and clip-path. Never width, height, top or left (the play cursor moves with transform).
- **Interruptible.** Presses run on transitions so a second press retargets instead of queueing.
- **Leave faster, the same way.** Exits use `--mn-motion-fast` with `--mn-easing-exit` along the entry path.
- **Hover is a bonus.** Hover motion sits inside `@media (hover: hover) and (pointer: fine)`; focus gets the same affordance through `:focus-visible`.
- **Meaning never rides on motion.** Every state has a mark, a word or a number.

## Wrong answers never shake

A wrong answer is information. It **never** shakes, wobbles, buzzes (no vibration API), flashes, turns the screen red or plays a failure sound. It appears exactly like a right answer, with a different mark:

| Moment | Motion | Reduced motion |
|---|---|---|
| Right answer | The pressed key settles; ✓ mark and "Right" appear in place (opacity on `--mn-motion-fast`); feedback panel enters | Appear in place |
| Wrong answer | The pressed key settles; ✗ mark and "Your answer" appear in place; the right key gains its "Answer" outline; the right note appears on the plate as an outlined notehead; feedback panel enters | Appear in place |
| Hint | `highlight` fill fades in behind the target on `--mn-motion-standard` | Appears in place |

## Notation and Try motion

| Moment | Motion | Reduced motion |
|---|---|---|
| Next Question | The plate's notes fade in on `--mn-motion-standard` (no slide across the staff) | Appear in place |
| Play cursor (scrolling score) | Moves continuously with the music on `--mn-easing-linear`, driven by audio time, not a CSS duration | Steps from note to note instead of gliding |
| Wait mode | The cursor stops on the current note until it is played; no pulsing | Same |
| Look-ahead mask | Covers notes ahead of the cursor by moving with it | Steps with the cursor |
| Count-in | The beat numeral changes each beat; the current beat takes the `cursor` boundary | Same (state changes are information) |
| Metronome | Beat indicator changes state on each beat; never a flash, never a glow; above 180 beats a minute only the downbeat changes | Same |
| Tap registered | The tap pad compresses by `--mn-press-scale`; a tick appears on the timeline | Tick appears; no compress |
| Mic level meter | The fill follows the level, smoothed, no peak flash | Updates in steps of a quarter of the track |
| Pitch meter | The needle follows the cents offset, smoothed | Needle jumps to position |

## What never moves

- The staff and its notes while the learner is reading or answering (only the cursor moves).
- Keypad and piano layout during a Try: keys never reflow, slide, shuffle or resize after the Question appears.
- Numbers being compared: results tables, Attempt rows, statistics.
- The Try bar.
- A control switching between disabled and enabled.
- Blocking alerts and permission cards.

## Celebration (rare)

Only a grade up or a Level unlocked earns a celebration, shown with `milestone` / `milestone-foreground` on an `mn-milestone`:

- One emblem enters once (`--mn-enter-scale`, `--mn-motion-panel`, `--mn-easing-enter`). No confetti, no particles, no looping, no sound by default.
- The words carry it: "Grade A at Level 2 for the first time." The learner dismisses it; it never blocks the next action.
- Under reduced motion it simply appears.

## Reduced motion

`prefers-reduced-motion: reduce` collapses every `--mn-motion-*` duration to 1ms in `themes.css` (validated), so CSS motion jumps to its end state. Script-driven motion (play cursor, meters) reads its durations and step behaviour from the same tokens and switches to stepping.

## Worlds

Worlds may not override motion tokens. Pop-up Score's one signature (each new Question's bar folds up from the page on a hinge) runs once per Question on these tokens and the world's own reduced-motion rule, never `infinite`, is instant under reduced motion, and never carries the only copy of a state.
