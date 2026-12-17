# Design language: Engraver's Proof

This page explains why Music Notes looks the way it does. The contract behind it is [`brief.md`](../brief.md); when this page and the brief disagree, the brief wins. Product words come from the sibling app's glossary (Trainer, Level, Try, Question, Attempt, Interval, Interval size, Interval name, Spelling, Key signature, Key, Time signature, Time class, Term, Sign, Meaning, Ornament). Evidence for the choices below is in [`research/comparable-apps.md`](../research/comparable-apps.md) and [`research/stand-and-junior-conditions.md`](../research/stand-and-junior-conditions.md).

## Creative spine

Before a piece of music goes to print, the engraver pulls a **proof**: the plate printed on off-white proof stock, framed by crop marks and register marks, and handed to an editor who marks it up. Black ink is the music. A cyan pencil tick says "you are here". A yellow highlighter says "look at this". Nothing on a proof is decorative; every mark is an instruction.

Music Notes is built on that sheet. Proof-stock surfaces, key-black notation and type, two working inks, and crop marks as the only ornament. The result reads as a printed page, not a game: calm enough for an adult returner, exact enough for an exam student, and simply bigger and warmer (never cartoonish) for a child.

The metaphor names structure; it is not decoration. Do not draw paper grain, printing presses, quills or ink splats behind content. The proof shows up as ink discipline, the reading plate, crop marks at the corners of things that matter, and composition around the staff.

## Three inks, one job each

| Ink | Role (`--mn-…`) | One job | Examples | Never |
|---|---|---|---|---|
| Key black | `foreground`, `score-foreground` | Notation and type | Noteheads, stems, clefs, signatures, body text, numerals, headings | Lightened to grey for "style" on a reading plate |
| Cyan | `cursor` / `cursor-foreground` | Where the learner is now | The current note, bar or beat; the play cursor; the current Question number; the current day in the practice week | A link colour, a primary button fill, "correct", a brand tint, a section colour |
| Yellow | `highlight` / `highlight-foreground` | The teacher's highlighter: look at this, fix this | The Term being asked about; the note a hint points to; the bar to review after a wrong answer | A line, an underline, the only signal, a warning, a celebration, behind text it cannot carry at 4.5:1 |

Rules for the working inks:

- **Cyan moves; yellow stays.** The cursor travels with the learner. A highlight marks one thing until the learner has dealt with it.
- **Highlight is a fill, always paired with an ink mark.** A yellow band behind a bar is never the whole message: a key-black bracket, arrow or label sits on or beside it ("Look at bar 2"). Notation on `highlight` stays 7:1 (`score-foreground` on `highlight` is a gated pair).
- **One cursor per plate.** Two cyan marks on one staff means the design is wrong.

Neighbouring roles, each with its own single job:

- `correct` / `correct-foreground` and `incorrect` / `incorrect-foreground` mark a right or wrong answer. They always arrive with a mark (✓ or ✗ shape) and words, and an incorrect answer always shows the right one. `incorrect` is not `destructive`: a wrong answer is information, never a removal or a danger.
- `listening` / `listening-foreground`: the mic or MIDI is live and hearing. Only input status uses it.
- `milestone` / `milestone-foreground`: rare celebrations only (grade up, Level unlocked). Never on a routine Try result.
- `key-white`, `key-black` and their foregrounds: the on-screen piano's keys and labels, nothing else.
- `score` / `score-foreground` and `staff-line`: the reading plate, its ink, and its lines.

The contrast gates are in the brief and enforced by the validator: notation at 7:1 on `score`, `surface-card`, `background` and `highlight`; every role pair at 4.5:1; `cursor`, `correct`, `incorrect` and `listening` at 3:1 as boundaries against `surface-card` and `score`.

## The reading plate

Every screen that shows music has one **plate**: an opaque `score` surface where notation sits in `score-foreground` on `staff-line` staves. The plate is the quietest, highest-contrast plane on the screen in every theme and world.

- The plate has no texture, gradient, image or tint behind notation. Worlds may restyle the card around it, never the plate itself.
- Staff lines are never coloured (not as a hint, not as a dyslexia aid, not for a world). Enlarged staves and fewer bars per line are the aid ([accessibility.md](accessibility.md#dyslexia-and-notation)).
- Decorations on the plate come from four sources only: `cursor` (where you are), `highlight` (look here), result marks in `correct` / `incorrect` with their glyphs, and the "note names" overlay in `score-foreground`.
- The plate is sized by `staff-space`, not by the text scale ([typography.md](typography.md#notation-sizing)).

## Crop marks and register marks

The only ornament in the core. Both are thin key-black (`foreground` or `border`) rules drawn at `border-width-thin`, `aria-hidden`, and carry no meaning a reader needs.

| Mark | Where | Rule |
|---|---|---|
| **Crop marks** (`.mn-crop-marks`) | The four outer corners of a card or panel that frames a plate or a result: the Question card, the Try result, a milestone | Short L-shaped rules just outside each corner, offset by `space-2`. At most one cropped container per screen region |
| **Register mark** (`.mn-register-mark`) | Section openings: beside a page title or a shelf heading | A small circle with a cross-hair, `icon-size`, once per section opening |

Never use crop or register marks as bullets, dividers, loading indicators, progress, or around every card in a list. Junior keeps them; Stand drops the register mark beside page titles during a Try (nothing extra at distance).

## Proof stock

Surfaces are paper, not glass.

| Surface | Stock | Use |
|---|---|---|
| `background` | Proof stock (off-white in light; deep light-table in dark) | The page |
| `score` | The plate | Notation only |
| `surface-card` | One proof sheet | A Question, a Trainer tile, an Attempt detail |
| `surface-panel` | The editor's desk | A workspace: the Question area, settings groups, the teacher's student detail |
| `surface-shelf` | A drawer of proofs | Collections: Trainer tiles, Attempts, students |
| `surface-tray` | The pencil tray | Temporary tools: shortcut hints, the assignment summary bar, the input-status tray |

Depth is flat: `elevation-raised` only for overlays and sticky trays, coloured by `shadow`. Radii stay small (`radius-sm`, `radius-md`) so things read as cut sheets.

**Dark theme**: the same proof laid on a light table at night. Stock goes deep; key black becomes the light ink; cyan and yellow keep their jobs. Notation is light-on-dark at full contrast, never grey-on-dark. Planes step up in value, not in glow or brighter rules: fields (`input`) sit below the page, then `background`, `surface-card`, `surface-panel`, controls (`secondary`), and the `score` plate is the lightest plane, so the music reads as a lit plate rather than floating in the dark.

## Composition

The staff leads. Everything on a Question screen sits around the plate in a fixed order, so the eye returns to the same place every Question.

1. **Prompt** above the plate: one line, the question in words ("Name the interval between each pair of notes").
2. **Plate** in the middle: the widest element, never crowded by side content.
3. **Answer area** below the plate: keypad, piano, tap pad or input status.
4. **Try status** in a slim bar: Trainer, Level, Question n of 10, input status, End Try.

| Breakpoint | Layout |
|---|---|
| Below `md` | Single column: prompt, plate, answer, then the feedback panel replaces the answer area after an answer |
| `md` and up | The Try column (`try-max`) centres; when the plate is short (one or two bars, a key signature) the answer area may sit beside it, never squeezing the plate below its knob size |
| `lg` and up | Learner pages stay a centred column (`content-max`); teacher pages add the side nav (`sidebar-width`) and a two-region workspace |

Proof-sheet margins: generous `space-*` around the plate, tight inside the answer area. One crop-marked container per region.

## Knobs

One base system with size knobs expressed as token overrides, never separate components.

| Knob | Applied as | Who gets it | What changes |
|---|---|---|---|
| Light (default) | `html[data-theme="music-notes-light"]` (also `:root`) | Everyone | Core palette |
| Dark | `html[data-theme="music-notes-dark"]` | Anyone who prefers it; night practice | Palette only; the proof on a light table |
| **Junior** | `html[data-knob="junior"]` | Children 7–12 | Larger `button-min-target` (at least 56 CSS px), `keypad-key-size`, `piano-key-width`, `tap-pad-size`, `staff-space`, `density-inset`, `density-gap`, `type-body-size`, `type-heading-lg-size`. Fewer choices per screen, timer hidden by default, note-name hints on by default, warmer copy |
| **Stand** | `html[data-knob="stand"]` | Anyone whose device is on a music stand 60–90 cm away, both hands on the instrument | Larger `button-min-target`, `keypad-key-size`, `tap-pad-size`, `staff-space` (at least twice the base), `type-body-size`, `type-numeral-xl-size`, `type-numeral-lg-size`, `type-label-size`. Hands-free input first (MIDI, mic, tap, pedal keys); glanceable feedback; nothing needs a precise touch mid-Try |
| **Compact** | `[data-density="compact"]` on teacher pages | Teachers | Tighter inset, gap, row height and body size; targets stay at or above 24 CSS px |

Knobs are palette-independent and work in every theme and world. A knob's `:root[data-knob]` selector outranks a world's theme block, so no world can shrink it.

## Voice: a good instrument teacher

Warm, exact, brief. Names the musical fact instead of praising or scolding. No exclamation marks outside rare celebrations; no hype.

Do:

- "E to C is a minor 6th up."
- "That was G, the 2nd line. You played A."
- "Six sharps is F♯ major. The last sharp, E♯, is a semitone below the key note."
- "8 of 10 right. Grade B. Your best at this Level is A."
- "You practised on 3 days this week."
- Junior: "Nearly. That note is G. Count up from the bottom line: E, G." 

Do not:

- "Amazing!", "Perfect!", "Oops!", "Wrong!", "Try harder", "Don't break your streak".
- XP, points, lives, hearts, leagues, ranks, "beat your friends".
- A wrong answer without the right one.
- Fabricated proof: testimonials, learner counts, exam-board endorsements, accuracy claims. Label illustrative data "(example data)".

Use the glossary words exactly. Never "quiz", "game", "round", "session" (for a Try), "score" (for an Attempt), "widget", "exercise", "mode" or "stage" (for a Level).

## Anti-references

| Not this | Because | Music Notes instead |
|---|---|---|
| Kiddie cartoons and mascots | Children outgrow them quickly and adults are put off; meaning gets lost in decoration | Engraved emblems and cut-paper shapes only, optional ([imagery.md](imagery.md)) |
| Duolingo-style gamification: XP, leagues, hearts, guilt notifications | Loss aversion and rankings shame learners and pull children back against their will | Practice time, a gentle week view, milestones on rare events |
| Neon game UIs | Low reading contrast around notation, visual noise | Proof stock and key black |
| Glossy skeuomorphic pianos | Fake depth and reflections obscure labels and states | A flat engraved keyboard on `key-white` and `key-black` |
| Colour-only right and wrong (green notes, red notes) | Fails colour-blind learners and WCAG 1.4.1 | ✓ and ✗ marks, ring shapes and words |

## Worlds

The one world is **Pop-up Score** (`music-notes-pop-up-score`), built separately: a handmade pop-up music book of printed cardstock. Worlds change palette, faces (never `font-music`), shape, depth and texture, with four colour options, and keep the core's spacing, density, target sizes and motion. The reading plate stays a quiet, opaque, high-contrast plane; notation stays Bravura at full contrast; each ink keeps its one job; state is never colour alone.

## Principles

1. **The staff leads.** Every Question screen is built around one plate.
2. **Three inks, three jobs.** Black is the music, cyan is where you are, yellow is what to look at.
3. **A wrong answer is information.** It shows the right answer and why; it never shakes, buzzes or turns the screen red.
4. **Every route answers.** Buttons, keyboard, on-screen piano, MIDI, mic and tap all reach the same Question, and every audio route has a non-audio fallback.
5. **Readable from the stand.** Stand makes notation and feedback readable at 60–90 cm and lets the instrument answer.
6. **Encourage, never pressure.** Practice time and milestones; no streak loss, no rankings.
7. **Agents choose from rails.** Screens start from a blueprint, compose `mn-*` components and bind tokens ([screen-generation-rules.md](../agent-contract/screen-generation-rules.md)).
