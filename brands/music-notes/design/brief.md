# Music Notes design system: brief

This file is the Phase 1 record for `build-brand-design-system`. It holds the owner's interview answers (2026-12-17) and the contract every artifact in `design/` follows. If an artifact and this brief disagree, the brief wins until the owner changes it.

## Inputs

- Starting input: none supplied. The owner chose research instead: `research/comparable-apps.md` surveys comparable theory, ear-training and sight-reading apps and is the Phase 1 input and the Phase 6 coverage baseline.
- Domain words: the sibling app `music-notes` next to `apollo-tokens` (`../../../../music-notes` from this file; README, GLOSSARY). It becomes a Music Notes sub-app later. Use its glossary; don't copy its look.
- Reference systems: `brands/splitbook/design` and `brands/hermes/design` in this repo. Reuse their structure, validator rules, world contract and preview mechanics. Don't reuse their look, fonts or copy.

## Owner decisions

| Topic | Decision |
|---|---|
| Brand | **Music Notes**. A family of apps that help instrument learners master music theory and sight reading. |
| Repo | `brands/music-notes/design` in `apollo-tokens`, registered in `preview-hub/brands.json`. Branch `feat/music-notes-design-system`. |
| Scope | Phases 1–2 first (frame, seeded brainstorm, quick world previews, owner picks; done 2026-12-17). Then, on the owner's go-ahead, Phase 3 (tokens, themes, the Pop-up Score world, foundations, preview app, validator) followed straight away by the Phase 4 design review (done 2026-12-17). Then Phases 5–9 (owner, 2026-12-18): machine-readable specs, coverage additions, motion catalogue, hardening, handoff. |
| Stack | Apollo standard. DTCG `tokens.json` → `--mn-*` CSS variables plus a Tailwind 4 `@theme` bridge. Next.js 16 / React 19 preview on port **3400**, basePath `/music-notes`. |
| Audiences | Children 7–12 starting an instrument; teen exam students (AMEB, ABRSM, Trinity grades); adult learners and returners; instrument teachers. |
| Core themes | `music-notes-light` (default) and `music-notes-dark`. No high-contrast theme. |
| Knobs | Two, both palette-independent size knobs like MathGo's Junior. **Junior** (`data-knob="junior"`): younger learners, larger targets and type, fewer choices per screen, warmer copy. **Stand** (`data-knob="stand"`): the device sits on a music stand 60–90 cm away while both hands hold the instrument: larger notation and numerals, glanceable feedback, hands-free input (MIDI, mic, tap) first, nothing that needs a precise touch mid-Try. |
| Density | `[data-density="compact"]` applies to teacher pages only. |
| Inputs | On-screen answer buttons and keypads, computer keyboard shortcuts, on-screen piano keyboard, MIDI keyboard (Web MIDI), microphone pitch detection, tap-the-rhythm against a metronome. Every component that takes an answer declares which of these it accepts. |
| Motivation | Light encouragement: practice time, a gentle practice streak that never shames a missed day, milestones; celebration only on rare events (grade up, level unlocked). No XP, leagues, lives, hearts or loss-aversion copy. |
| Notation font | Bravura (SMuFL, SIL OFL 1.1). Worlds may not swap it. |
| Default theme | `music-notes-pop-up-score` for new sub-apps (`defaultTheme` in `preview-hub/brands.json`, 2026-12-18). |
| Ear training | In scope (2026-12-18): Trainers where the learner names what they hear (intervals, chord qualities, rhythms, melodies), so Question playback is a core widget. |
| Instruments first | Piano, violin, cello, guitar, flute, clarinet in B♭, trumpet in B♭. Mic and MIDI judge the written pitch through the instrument's transposition. |
| Practice minutes | Count only time spent in Trainers. A practice log may record instrument practice outside Trainers, but it never adds to practice minutes or the practice week. |
| Storage and consent | No non-essential storage, analytics or audio upload; audio stays on the device, so there is no consent banner. |
| Coverage additions | Confirmed 2026-12-18 from `research/coverage-gaps.md`: components G-01 Question playback, G-02 string fingerboard, G-03 instrument profile and transposition, G-04 error summary, G-05 intonation mark, G-06 paged score, G-07 theory card, G-08 hint control, G-09 footer, G-10 date field and range, G-11 note range picker, G-12 table row selection and bulk bar, G-13 print styles, G-14 span marking, G-15 combobox, G-16 search field, G-18 app banner, G-20 expected-vs-played roll, G-22 practice log, G-23 teacher comment on an Attempt, G-24 grown-up check; pages P-01 Review mistakes, P-02 Teacher Classes, P-03 Teacher Assignments, P-04 Teacher Students, P-05 Learner assignment detail, P-06 Account and privacy, P-07 About, licences and accessibility statement, P-08 Print report. Not taken: G-17 load more, G-19 share progress report, G-21 CSV roster import, P-09–P-11. |
| Core direction | **Engraver's Proof** (chosen 2026-12-17), below. |
| Chosen world | After seeing the three quick previews (design review `dr_8zd4ag705hz4`, approved 2026-12-17), the owner picked **Pop-up Score** (`music-notes-pop-up-score`) as the one world to build in Phase 3, with its 4 colour options: Recital programme (recommended), Night practice, Conservatoire, `original`. Enharmonic and Piano Roll moved to `archive/worlds/` (preview only, not built). |
| World candidates | **2** previewed (the owner's choice), picked from a broad seeded list: **Enharmonic** and **Piano Roll**, plus **Pop-up Score** (`pop-up-score`), added by the owner on 2026-12-17: a handmade pop-up music book built with the `papercraft` skill (`.skills/papercraft`, xikhar/papercraft v0.8.0, MIT, installed in this repo only, without its gallery media). Its signature: each new Question's bar folds up from the page on a hinge. |

## Brand constraints

- The product name is **Music Notes**. No other Apollo brand name appears.
- Voice: a good instrument teacher. Warm, exact and brief; names the musical fact ("E to C is a minor 6th up") rather than praising or scolding. No exclamation marks outside rare celebrations; no hype.
- Anti-references: kiddie cartoon looks and mascots; Duolingo-style gamification (XP, leagues, hearts, guilt notifications); neon game UIs; glossy skeuomorphic pianos.
- A wrong answer is information, never punishment: it never shakes, buzzes or turns the screen red. It always shows the right answer and why.
- Accessibility: WCAG 2.2 AA. Right and wrong are never colour alone (shape, mark or text too); notation stays black-on-light or light-on-dark at full contrast in every theme and world; targets ≥ 44 px (Junior and Stand larger); every audio input has a non-audio alternative; mic and MIDI permission states are explicit, including unsupported (no Web MIDI in some browsers) and fallback to buttons. The staff has its own size scale that Junior and Stand enlarge together with text; Stand reads page-turner pedal keys (arrows, Space, Return). Staff lines are never coloured as a dyslexia aid (Flach et al. 2016 found it unhelpful); larger staves and fewer bars per line are the aid. Sources: `research/comparable-apps.md`.
- Do not fabricate testimonials, user counts, endorsements or accuracy claims. Label illustrative data as illustrative.
- Use the glossary terms: Trainer, Level, Try, Question, Attempt, Interval, Interval size, Interval name, Spelling, Key signature, Key, Time signature, Time class, Term, Sign, Meaning, Ornament.

## Core direction: Engraver's Proof

A music engraver's print proof in three inks on off-white proof stock. Each ink does **one** job and is never decorative:

| Ink | Role | Meaning |
|---|---|---|
| Key black | `foreground`, `notation` | Notation and type. |
| Cyan | `cursor` | Where the learner is now: the current note, bar, beat or Question. |
| Yellow | `highlight` | The teacher's highlighter: what to look at or fix. Never behind text it can't carry at 4.5:1. |

Crop marks and register marks are the only ornament: they frame cards and section openings the way a proof sheet frames its plate. UI type is a crisp grotesk; notation is Bravura. The dark theme is the same proof on a light table at night: the stock goes deep, key black becomes the light ink, cyan and yellow stay their jobs. Distinctive and quiet enough for adults; Junior makes it bigger and warmer in copy, not cartoonish.

## Worlds

Only `pop-up-score` goes on to Phase 3; the other two rows are archived candidates, kept for the record.

Worlds keep the core's spacing, density, target sizes and motion. They change palette, faces, shape, depth, texture and one signature interaction, with 4 colour options each (recommended default, two alternatives, `original`), all held to the contrast gates. Notation stays Bravura and full contrast.

| Slug | Idea | Signature |
|---|---|---|
| `enharmonic` | Every plate has two spellings: duotone split surfaces, two halves that meet on a seam. | A right answer re-spells with a letter flip (F♯ → G♭) to teach that one pitch can be written two ways. Text always names both spellings. |
| `piano-roll` | Perforated player-piano paper: punched-hole note heads, roll-cut edges, the tracker bar as a rule. | Tapped rhythms punch holes into a scrolling roll, so timing is visible beside the written rhythm. |
| `pop-up-score` (chosen) | A handmade pop-up music book, built with the `papercraft` skill: printed cardstock, thin cut edges, soft coloured shadows. Notation stays clean engraved Bravura; hand-inked jitter is for ornament only. | Each new Question's bar folds up from the page on a hinge (paper spring, ~10% overshoot, still by ~1 s; instant under reduced motion). |

## Token contract (Phase 3)

The prefix is `--mn-`. Theme selector `html[data-theme="<theme>"]` (the light block also matches `:root`); knob `[data-knob="junior|stand"]`; density `[data-density="compact"]`; world colour option `[data-palette="<id>"]`, all on `<html>`. Tiers, file layout and naming follow `brands/splitbook/design/tokens/token-taxonomy.md` with `sb` replaced by `mn`: DTCG `tokens/tokens.json` (primitive → semantic → component, every token with `$value`, `$type`, `$description`), generated `tokens/themes.css`, the `tokens/tailwind-theme.css` bridge, `tokens/token-taxonomy.md`.

Themes: `music-notes-light` (default) and `music-notes-dark`. World: `music-notes-pop-up-score`.

### Colour roles (55; every theme and world colour option defines all of them)

- **Base (23):** `background`, `foreground`, `surface-card`, `surface-card-foreground`, `surface-panel`, `surface-panel-foreground`, `surface-shelf`, `surface-shelf-foreground`, `surface-tray`, `surface-tray-foreground`, `primary`, `primary-foreground`, `secondary`, `secondary-foreground`, `muted`, `muted-foreground`, `accent`, `accent-foreground`, `destructive`, `destructive-foreground`, `border`, `input`, `ring`.
- **Status (6):** `success`, `success-foreground`, `warning`, `warning-foreground`, `info`, `info-foreground`.
- **Music Notes (19):**

| Role | Meaning |
|---|---|
| `score`, `score-foreground` | The reading plate notation sits on, and the notation ink (notes, clefs, signs, stems). |
| `staff-line` | Staff and ledger lines. |
| `cursor`, `cursor-foreground` | Cyan ink: where the learner is now (current note, bar, beat, Question). |
| `highlight`, `highlight-foreground` | Yellow ink: the teacher's highlighter, a fill behind what to look at or fix. Never a line or the only signal; always paired with an ink mark. |
| `correct`, `correct-foreground` | A right note or answer; always with a mark (✓ shape) or text. |
| `incorrect`, `incorrect-foreground` | A wrong note or answer, distinct from `destructive`; always with a mark and the right answer. Never red-on-green pairing with `correct`. |
| `listening`, `listening-foreground` | Mic or MIDI is live and hearing input. |
| `milestone`, `milestone-foreground` | Rare celebrations only: grade up, level unlocked. |
| `key-white`, `key-white-foreground`, `key-black`, `key-black-foreground` | On-screen piano keys and their labels. |

- **Utility (7):** `shadow`, `scrim`, `chart-1` … `chart-5`.

### Contrast gates (WCAG ratios, truncated, never rounded up)

- **Text 4.5:1:** every `<role>`/`<role>-foreground` pair, `foreground` on `background` and `input`, `muted-foreground` on `background`, every surface and `muted`.
- **Notation 7:1:** `score-foreground` on `score`, `surface-card`, `background` and `highlight`.
- **Non-text 3:1:** `border` and `ring` against `background`, every surface, `score` and `input`; `staff-line` against `score` and `surface-card`; `cursor`, `correct`, `incorrect`, `listening` as boundaries against `surface-card` and `score`; `key-black` against `key-white`; `chart-1` … `chart-5` against `surface-card` and `surface-panel`.

### Typography

`display`, `heading-lg`, `heading-md`, `body-lg`, `body`, `body-sm`, `label`, `code`, and the tabular numeral scale `numeral-xl` (Try grade, big counts), `numeral-lg`, `numeral-md`. Faces: one crisp grotesk for UI (`font-sans`, `font-display` may share it), a mono for timings (`font-mono`), and Bravura for notation (`font-music`, self-hosted; worlds never override it).

### Component tokens

`button-min-target` (2.75rem, 44 CSS px), `control-size-sm`, `control-size-lg`, `focus-ring-width`, `focus-ring-offset`, `staff-space` (the gap between two staff lines: the staff size scale; a staff is 4 × `staff-space` tall), `keypad-key-size` (one answer key), `piano-key-width` (one white key; black keys derive from it), `tap-pad-size` (tap-the-rhythm target), `meter-height` (mic level / pitch meter), `progress-track-height`, `chart-height`, `icon-size`, `avatar-size-sm|md|lg`, `overlay-dialog-width`, `overlay-sheet-width`, `overlay-popover-width`, `overlay-tooltip-width`, `overlay-menu-width`, and motion contracts `press-scale`, `enter-scale`, `enter-offset`. Core motion is calm: no overshoot curve in the core.

### Knobs (size only, palette-independent, work in every theme and world)

- **Junior** (`[data-knob="junior"]`) must override, larger than the base: `button-min-target` (≥ 3.5rem, 56 CSS px), `keypad-key-size`, `piano-key-width`, `tap-pad-size`, `staff-space`, `density-inset`, `density-gap`, `type-body-size`, `type-heading-lg-size`.
- **Stand** (`[data-knob="stand"]`, read at 60–90 cm) must override, larger than the base: `button-min-target` (≥ 3.5rem), `keypad-key-size`, `tap-pad-size`, `staff-space` (≥ 2 × base), `type-body-size`, `type-numeral-xl-size`, `type-numeral-lg-size`, `type-label-size`.
- The validator enforces both lists. Each knob's `:root[data-knob]` selector outranks a world's theme block, so a world can't undo it.
- **Compact** (`[data-density="compact"]`) belongs to teacher pages only and keeps `control-size-sm` ≥ 24 CSS px.
- **Reduced motion:** `prefers-reduced-motion: reduce` collapses every motion duration to 1ms.

### Worlds

Same file contract and world-only rules as Splitbook's taxonomy ("Seeded worlds"): `tokens/worlds/<slug>.{json,css}`, exactly 4 colour options (theme block default + two alternatives + `original`), overrides limited to type, shape and depth (never `font-music`), every selector scoped to `html[data-theme="music-notes-<slug>"]`, keyframes prefixed `<slug>-`, no `infinite`, no `background-clip: text`, no `backdrop-filter`, and the intensity budget (identity / function / reading-and-writing). Notation and the reading plate stay a quiet, opaque, high-contrast plane in every world.

### Component classes

Every component class is `mn-<component>` with BEM-ish parts (`mn-keypad__key`, `mn-keypad--interval`), state on ARIA or `data-state` attributes, never colour alone.

## Domain widgets

Staff and bar renderer (clef, key and time signature, notes, ledger lines, decorate hook), answer keypad (note letters, interval sizes and numbers, keys, time classes), on-screen piano, MIDI connection status, mic listening and pitch meter, metronome with count-in, tap-rhythm pad with timing feedback, scrolling score with play cursor, per-note right/wrong marks, level picker, Try progress, Try result with grade A–D, Attempt row, practice calendar and gentle streak, skill map, teacher roster and assignment builder.

## Blueprints

- Learner: home with one tile per Trainer, Trainer start (Level choice), Try (Question screen per input), feedback, Try result, History, Statistics, skill map, settings (audio, MIDI, mic calibration, knobs).
- Teacher (compact): class roster, student detail, assignment builder.
- System: sign-in, onboarding and placement, permission prompts (mic, MIDI), empty, loading, offline, error, not found.

## Phase 2 seed

The core direction and world list were drawn from a private random seed. Never reveal it in the design.
