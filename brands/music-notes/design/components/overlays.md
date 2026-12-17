# Overlays

Overlays sit above the page: a **dialog** or **sheet** that takes over until the person decides, a **menu** of actions, a **popover** that explains a Term or a theory word, a **tooltip** that names an icon, and a **toast** that confirms what just happened. They share one rule set: open only on the person's action, close the way people expect (Escape, Close, a click outside), never leave on a timer, and always return focus to where it came from.

**The Try rule:** while a Question is on screen, nothing opens on its own. Feedback is an inline panel, not a dialog; a lost MIDI device or mic pauses the Question inline ([audio-input-widgets.md](audio-input-widgets.md)); permission pre-prompts happen on Trainer start before the Try. "Stop for now" needs no confirmation: it saves the Attempt as abandoned and goes to the Try result. In Stand, no overlay of any kind opens mid-Try.

## Choosing an overlay

| The person needs to… | Use | Not |
|---|---|---|
| Decide before going on: delete an assignment, remove a student, reset History | Dialog | `window.confirm`; a dialog during a Try |
| Edit one thing while keeping the page in view: filters, an assignment's students | Sheet | A dialog holding a long form |
| Pick one of a few actions on an object | Menu | A menu for a form value |
| Read what a word means: "compound duple", "enharmonic", "Spelling" | Popover (toggletip) | A tooltip; touch users never see tooltips |
| Learn what an icon-only button does | Tooltip | A tooltip holding the only copy of anything |
| Know an action worked, and undo it | Toast | A toast for an error they must fix; a toast during a Try |
| Let a grown-up, not a Junior learner, set up the mic or MIDI, follow a link out of Music Notes or delete data | Grown-up check | A maths puzzle, a timer, or a gate on anything a child needs to practise |
| Celebrate a rare milestone | [`mn-milestone`](progress-widgets.md#milestone--mn-milestone) inline on the Try result | A modal celebration that blocks the next action |

## Dialog — `.mn-dialog`

Native `<dialog>` opened with `showModal()`. The page behind is inert; `scrim` covers it (solid tint, no blur; text never sits on the scrim).

- Anatomy: `.mn-dialog__head` (h2 title, icon-only Close with `aria-label="Close"`), `.mn-dialog__body`, `.mn-dialog__actions` (Cancel first, primary or destructive last).

| Property | Token |
|---|---|
| Width | `overlay-dialog-width`; below `md` it docks to the bottom edge, full width |
| Fill / text | `surface-card` / `surface-card-foreground` |
| Boundary / corners / depth | `border`, `radius-md`, `elevation-overlay` |
| Backdrop | `scrim` |
| Motion | in `motion-standard` with `easing-enter`, `enter-scale`; out `motion-fast` with `easing-exit` |

- Variants: task dialog (focus starts in the first field); destructive confirmation (`role="alertdialog"`, the title names the object, "Delete the Week 3 assignment?", the description names the consequence, focus starts on Cancel, the button names the result: "Delete assignment").
- States: closed, open, working (`aria-busy`, "Deleting…"), failed (an alert inside says nothing changed).
- Keyboard: [APG Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): Tab cycles inside, Escape closes (except while working), focus returns to the trigger.
- Copy: buttons are verb-first and name the result, never "OK" or "Yes".

## Sheet — `.mn-sheet`

A modal `<dialog>` docked by `data-side` (`start`, `end`, `bottom`), with the dialog's head, focus and Close rules.

- `start`: teacher side nav below `lg`.
- `end`: edit one object ("Edit students for Week 3") at `overlay-sheet-width`.
- `bottom`: History and Statistics filters on phones; the primary action says what it will show ("Show 12 Attempts").
- Motion: `motion-panel` with `easing-drawer`, travelling from its side; collapses under reduced motion.

## Menu — `.mn-menu`

[APG Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/): the trigger has `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`; the popup `.mn-menu` is `role="menu"` at `overlay-menu-width` on `surface-card` with `elevation-overlay` at `layer-dropdown`.

- Items `.mn-menu__item`: `menuitem` (an action; ends with an ellipsis when it opens a dialog: "Delete assignment…"), `menuitemradio` in a labelled group (switch learner), `menuitemcheckbox`. Each at `button-min-target` (compact lower, never below 24 CSS px).
- Destructive items go last, after a separator, with the cross icon.
- Keyboard: Enter, Space or Down opens on the first item; Up on the last; arrows wrap; Home/End jump; typing letters moves to a match; Escape closes and returns focus.
- Row overflow: icon-only ghost trigger named for its row: "More actions for Maya".

## Popover — `.mn-popover`

A toggletip: an icon-only help button ("What is compound duple?") toggles a non-modal bubble at most `overlay-popover-width` wide, on `surface-card` with `border` at `layer-popover`. The text goes into a `role="status"` paragraph on open. One or two plain sentences, optionally one small staff example at base `staff-space`; no links or controls.

- Used on Trainer start, Level descriptions, feedback ("Why?") and teacher settings. On a Question screen, only inside the feedback panel after answering, never while answering.
- Junior: one sentence. Stand: not used mid-Try (the feedback sentence carries the explanation).

## Tooltip — `.mn-tooltip`

At most `overlay-tooltip-width`, on `surface-panel` at `layer-tooltip`. Label tooltips repeat an icon button's `aria-label` and are `aria-hidden`; description tooltips are `role="tooltip"` linked by `aria-describedby`. Meets SC 1.4.13: Escape dismisses, hoverable, persistent. Touch never opens it. Never on a keypad key (keys show their words). [APG Tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/).

## Toast region — `.mn-toast-region` and toast — `.mn-toast`

One `.mn-toast-region` with `role="status"`, rendered empty at first paint, fixed to the bottom edge at `layer-toast`.

- `.mn-toast` anatomy: tone icon, one sentence, optional action (usually Undo), icon-only Dismiss.
- Tone through `data-tone`: `success` or `warning`; none is the neutral `info` tone. Tone sits on every edge (`border-width-thick`) plus the icon and words.
- A newer toast replaces the older; never a stack. Nothing leaves on a timer. Never takes focus.
- **Never during a Try.** Saves during a Try are silent; problems appear inline.
- Example: "Assignment sent to 12 students." with Undo; "Settings saved."

## Grown-up check — `.mn-grown-up-gate`

A dialog variant (`<dialog class="mn-dialog mn-grown-up-gate">`) shown **only under Junior**, before: mic or MIDI set-up (before the browser's own permission prompt), a link that leaves Music Notes, and deleting data (History, a learner on a family account). It answers "Ask a grown-up" in the settings and permission copy with a real mechanism.

- The question: a four-digit number written in words, to type as digits ("four thousand, two hundred and seven" → 4207). An adult reads and types it in seconds; a young child reads it slowly, and it is a reading task, not a sum. It is never a maths puzzle dressed as a game, never timed, never a riddle that tests general knowledge, and it never asks for a date of birth or any personal data.
- Anatomy: `.mn-dialog__head` (h2 naming the job: "Ask a grown-up to set up the microphone"; Close), `.mn-dialog__body` with `.mn-grown-up-gate__why` (why it needs a grown-up, in one or two sentences: "Music Notes listens on this device only. Nothing is recorded or sent anywhere."), a field labelled "Grown-ups: type this number in digits" with the words in `.mn-grown-up-gate__question` and the answer `.mn-grown-up-gate__answer` (`inputmode="numeric"`), `.mn-dialog__actions` (Cancel, Continue).
- A wrong answer shows a field error ("That number doesn't match. Here is a new one to type.") and a fresh number; no lockout, no countdown, no counting tries. Cancel and Escape return focus to the trigger with nothing changed.
- It is a speed bump, not security: device and browser parental controls stay the real protection. Passing it once opens only the action it guarded.
- Never during a Try, and never in front of practice: Trainers, Levels and answering never sit behind it.
- Tokens: the dialog's; the question in `heading-md` on `surface-panel` with `border` at `border-width-thin`; the answer in `numeral-md` tabular figures; the why line in `body-sm` `muted-foreground`.
- Stand: not used (Stand is not a Junior knob, and the gate never appears mid-Try).

## Accessibility summary

- Escape closes every overlay; focus returns to the trigger (tooltips and toasts never moved it).
- Icon-only triggers name what they act on.
- State is never colour alone: check icons for checked items, "Deleting…" with `aria-busy`, tone icons and words on toasts.
- Motion collapses under reduced motion; scale and travel from `enter-scale` and `enter-offset`.

## Agent recipe

1. Is a Question on screen? Then no overlay. Put the control inline.
2. Choose from the table. Long forms go in a sheet or an inline panel.
3. Name everything; set initial focus (first field, or Cancel for a destructive confirmation).
4. Confirm a finished action with one toast with Undo when it can be undone.
5. Under Junior, put a grown-up check in front of mic or MIDI set-up, external links and data deletion; nothing else.
