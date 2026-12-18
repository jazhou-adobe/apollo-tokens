# Music Notes — Second Independent Design Studio Review

## Verdict: **fix then ship**

The system is substantially more disciplined than at the first review, but its expanded coverage includes a looping Try, a practice-log form that silently discards inputs, and a print treatment that fails in the dark world. The direction is worth keeping; the remaining work is product behaviour and compositional refinement, not another aesthetic reset.

**The improvement is real. So is the gap between a comprehensive catalogue and a production-ready reference implementation.**

## Scores

Scores cover rendered screens, responsive composition, exercised states and reference truthfulness. **8 means distinctive, disciplined and production-ready; 9 means exceptional across screens and states.** The overall score is an assessment of the usable system, not an arithmetic average.

| Design | Intended aesthetic | First review | Now | Delta |
|---|---|---:|---:|---:|
| Engraver’s Proof Light | A contemporary music-engraving proof: warm stock, precise grotesk, functional annotation inks | 7.2 | **7.7** | **+0.5** |
| Engraver’s Proof Dark | The same proof under night-time viewing conditions | 6.9 | **7.3** | **+0.4** |
| Pop-up Score | A printed-card music book with a hinged Question plate | 6.6 | **7.5** | **+0.9** |
| System overall | A good instrument teacher’s precision, expressed as a coherent practice instrument | 6.8 | **7.3** | **+0.5** |

Pop-up Score makes the largest gain. It now has a more credible distinction between the moving musical plate, pressable controls and quiet informational surfaces. Light remains the strongest all-purpose foundation. Dark is readable but less distinctive once notation and proof marks leave the screen.

---

## Studio assessment

### Engraver’s Proof Light

**A top studio would organise the interface like a well-edited score: one clear reading sequence, carefully proportioned musical material, and annotations subordinate to the task.**

The warm stock, Instrument Sans and Bravura still make a convincing foundation. The expanded teacher screens are restrained, recognisable and free of gamification noise. Error messages generally name an actionable problem rather than blaming the learner.

The main weakness is now structural rather than ornamental. Account settings, assignment details and several progress compositions still rely on a succession of full-width panels. Headings, borders and surface changes repeatedly perform the same grouping job. This is orderly, but not yet exceptional editorial design.

For example, the desktop Account page gives two short Profile fields almost the entire available width, followed by another broad Learners panel and another broad Your data panel. A studio-quality composition would distinguish a compact editable form, a list and a consequential data-management section without making all three equal-sized boxes.

Evidence: `/tmp/mn-review-2/r2-bp-account-light-1440.png`.

### Engraver’s Proof Dark

**A top studio would change the lighting without losing the proof’s material and spatial relationships.**

Dark succeeds at restraint. There is no need to add glow, atmospheric gradients or brighter borders everywhere. Musical notation remains the most convincing part of the design.

Its weakness is that the surrounding product screens can still look like conventional charcoal software: dark canvas, lighter rectangular panel, pale type and outlined controls. The proof identity is much stronger in a Question than in Account or Assignments.

The next improvement should come from plate proportions, annotation placement and differentiated grouping—not from increasing surface effects. Preserve strong contrast while letting spacing and alignment carry more hierarchy.

Evidence: `/tmp/mn-review-2/sheet-pages-dark-390.png`.

### Pop-up Score

**A top studio would make a small number of believable paper mechanisms do useful work. It would not make every component perform “handmade”.**

The world is materially better than at the first review:

- The Question plate owns the conspicuous fold.
- Informational surfaces are quieter.
- Pressable controls retain a tactile vocabulary.
- The observed Question transition included one **1000 ms** `pop-up-score-fold-up`, not another competing progress-step fold.
- Reduced motion removed that fold and reduced the ordinary motion tokens to **1 ms**.
- The new music widgets and teacher components belong to the same world rather than looking like unthemed additions.

The remaining weakness is typographic and compositional accumulation. Alegreya, warm stock, outlined panels, raised chips, bold table labels and long explanatory passages can collectively become “antique educational document”. The world is strongest when one musical plate and a few controls occupy a quiet page.

#### Colour options

| Option | Assessment |
|---|---|
| **Recital programme** | Still the best default. Warm and bookish without depending on overtly aged stock. |
| **Night practice** | The most distinctive low-light option. The screen treatment works; its failure to shed dark fills in print is a separate implementation defect. |
| **Conservatoire** | A useful cooler alternative, especially for adult and teacher contexts. It benefits from the quieter depth hierarchy. |
| **Original** | The weakest recommendation. Yellow-brown stock, serif type and tinted shadows still accumulate into parchment nostalgia. Keep it as the required option, not the lead expression. |

Evidence: `/tmp/mn-review-2/sheet-heroes-explicit.png`, `/tmp/mn-review-2/sheet-knobs-mobile.png`, `/tmp/mn-review-2/r2-bp-students-recital-1440.png`.

### System and reference routes

The machine-readable layer is a substantial improvement. **107 component specifications, 59 controllers, 36 motion patterns and 20 page archetypes** give an agent much better implementation guidance than prose alone.

The four new reference routes have distinct, useful jobs:

| Route | Assessment |
|---|---|
| `/design/specs` | Useful anatomy, states and references. Stronger as an implementation index than the original catalogue alone. |
| `/design/pages` | Useful shared-region and archetype contracts. The print example demonstrates why those contracts still need runtime verification. |
| `/design/behavior` | Valuable state and keyboard documentation, with meaningful working controller demos. Its single-document scale makes comparison and retrieval cumbersome. |
| `/design/motion` | Exact timing, interruption and reduced-motion descriptions are useful. Seven newly catalogued patterns have no live demo, and the dialog exemplar teaches the wrong Stop behaviour. |

The most recognisably machine-generated pattern is no longer decorative excess. It is **exhaustive enumeration presented as one enormous document**: another table, another definition list, another framed stage, another repeated explanation. Completeness is valuable; making everything simultaneously expanded is not.

---

## Findings by severity

### Critical

**None.** The required mechanical gates and smoke passed.

### Major

### MN-19 — A ten-Question Try loops instead of finishing

- **Location:** `preview/components/Specimen.tsx:83–86`; `/music-notes/specimen`, all themes and knobs.
- **Evidence:** Keyboard progression produced:

  ```text
  Question 3 of 10
  Question 4 of 10
  …
  Question 10 of 10
  ```

  Continuing from Question 10 returned to **“Question 3 of 10”**. The implementation uses:

  ```ts
  setIndex((current) => (current + 1) % (TOTAL - EARLIER.asked));
  ```

  Stopping immediately after that wrap displayed **“Stopped after 10 Questions. Saved in History.”**
- **Impact:** A learner cannot finish the advertised Try normally. An agent copying the principal interactive specimen inherits an unbounded Question loop instead of the completed Try transition.
- **Fix:** On the final answered Question, enter a completed result state rather than wrapping the index. Record the final Question exactly once, distinguish completed from stopped results, and focus the result heading. Use the existing Try lifecycle vocabulary.

### MN-20 — Practice log reports success while dropping Date and Note; Edit does nothing

- **Location:** `preview/components/progress/coverage.tsx:183–205,256–295,326–328`; `/design#pw-practice-log` and composed instances.
- **Evidence:** Entering **12 October 2026** and the note **“Check hand position”**, then adding the entry, produced:

  ```text
  Today
  20 min
  Minuet in G, bars 9–16
  ```

  The submitted date and note were absent. `add()` reads only `minutes` and `what`, hard-codes `date: 'Today'`, and never reads the Note input. Activating **Edit entry** left the component in `saved`; the button has no handler.
- **Impact:** The preview teaches a success state that silently loses user input. The apparent edit affordance is misleading. This is more serious than a missing decorative state in a component catalogue.
- **Fix:** Own Date and Note in the practice-log state and preserve them in the saved `LogEntry`. Implement an editing transition that loads the selected entry and updates it without adding a duplicate. Associate minutes validation with its input so the correction is available to assistive technology.

### MN-21 — Print retains dark fills, hidden disclosure content and interactive chrome

- **Location:** `preview/music-notes-components.css:1761–1762,2164–2266`; `preview/components/BlueprintSections.tsx:1629`; `/design#bp-print-report`, Pop-up Score Night practice, print media.
- **Evidence:** Actual Chromium print-media measurements showed:

  ```text
  table heading foreground: rgb(0, 0, 0)
  table heading background: rgb(47, 44, 58)
  contrast: 1.54:1
  closed details ::details-content: content-visibility: hidden
  preview sidebar display: grid
  Try result actions display: flex
  ```

  The print header appeared and the page background became white, but the treatment was incomplete. Capture: `/tmp/mn-review-2/r2-print-media-night-1440.png`.

  The blueprint explicitly promises “chrome and controls dropped”; the page-structure contract promises disclosures printed open.
- **Impact:** A teacher’s printed report can contain nearly unreadable column headings and omit the grade explanation. Printing the documented reference page also includes irrelevant navigation and action controls.
- **Fix:** Complete the print semantic remapping, including `--mn-muted` and other remaining filled surfaces. Explicitly expose closed disclosure content in print. Hide Try action groups and preview chrome, or provide a dedicated printable report document. Keep notation, state words, marked bars and repeated table headings intact.

### Minor

### MN-22 — Seven new motion recipes have no live demonstration

- **Location:** `preview/components/motion/catalogue.tsx`; `preview/components/motion/MotionSections.tsx:116`; `/design/motion`.
- **Evidence:** These pattern IDs render **“No demo yet.”**:

  ```text
  banner-enter
  bulk-tray-enter
  page-turn
  span-mark
  hint-reveal
  playback-bar
  practice-log-entry
  ```

- **Impact:** The motion catalogue is least demonstrable precisely where the system has expanded. Agents can read the claimed behaviour but cannot inspect its replay, interruption or reduced-motion handling there.
- **Fix:** Add one triggerable example per missing ID using the real component and recipe class. Include repeated activation and reduced-motion outcomes; do not substitute a generic animated rectangle.

### MN-23 — The dialog motion demo contradicts the immediate Stop contract

- **Location:** `preview/components/motion/demos/presence.tsx:50–64`; `/design/motion#motion-dialog-enter`.
- **Evidence:** Activating **“Stop this Try…”** opens:

  > “Stop for now? Your 6 answers so far are saved in History.”

  with **Keep going** and **Stop for now** actions.

  `patterns/page-structures.json:542,3387` explicitly requires Stop to act immediately, with no confirmation.
- **Impact:** An agent using the motion catalogue as its reference is shown a prohibited product flow. The principal specimen now stops immediately, so the two live references disagree.
- **Fix:** Demonstrate dialog entrance with an action that legitimately requires a dialog, such as renaming an assignment. Keep Stop bound directly to the stopped Try transition everywhere.

### MN-24 — New catalogue examples reintroduce indistinguishable landmarks

- **Location:** `/design`, all six colour sets at 1440 and 390; `/design/pages`, Light at both widths.
- **Evidence:** Axe reported `landmark-unique` on **seven nodes** per `/design` audit, including repeated playback, Practice log, practice-entry forms, teacher comments and student-table regions. `/design/pages` reported two nodes, including `#variant-try-question-midi` and `#variant-review-mistakes-junior`.

  Quoted rule output:

  > “The landmark must have a unique aria-label, aria-labelledby, or title to make landmarks distinguishable.”

  Evidence files: `/tmp/mn-review-2/audits-r1.json` and `/tmp/mn-review-2/audits-reference.json`.
- **Impact:** Screen-reader landmark navigation through the expanded reference site again contains ambiguous destinations. This is catalogue integration debt, not a reason to distort production component names.
- **Fix:** Extend the existing scoped-landmark convention to the added examples and nested forms. Include example and device context in reference-instance names, or isolate full-page examples in separately named documents.

### MN-25 — Too many new pages use the same panel-stack composition

- **Location:** Account, assignment detail and progress compositions; Light and Dark desktop, with the same structure carried into Pop-up Score.
- **Evidence:** `/tmp/mn-review-2/r2-bp-account-light-1440.png`, `/tmp/mn-review-2/sheet-pages-light-1440.png`, `/tmp/mn-review-2/sheet-pages-dark-390.png`.
- **Impact:** Forms, lists, instructions and consequential actions receive similar visual weight. The interface is orderly, but scanning requires reading headings rather than recognising a deliberate task hierarchy.
- **Fix:** Use the existing page-region and body-layout vocabulary to differentiate these structures. Constrain editable form measure; present learner rows as a list; separate data deletion through spacing and explicit consequence copy. Remove panels whose only job duplicates an existing section boundary. Do not solve this with new colours or more shadows.

### MN-26 — The reference routes expose too much detail simultaneously

- **Location:** `/design/behavior` and `/design`; 1440 × 1000.
- **Evidence:** During inspection, `/design/behavior` measured approximately **192,470 CSS px** tall and `/design` approximately **167,282 CSS px** tall. The controller route repeatedly expands diagrams, facts, demonstrations and multiple tables in one document. See `/tmp/mn-review-2/sheet-references.png`.
- **Impact:** The information exists, but comparison and retrieval are laborious. For human reviewers, the useful behaviour is buried among repeated schema output; for agents, rendered-page extraction contains substantial repetitive context.
- **Fix:** Preserve stable deep links and the JSON source of truth. Add a concise index and progressive disclosure for secondary state/event tables, or render individual controller/spec detail views. Keep the summary, implementation reference, keyboard contract and live demo immediately available.

### MN-27 — Original still leans too heavily on aged-paper styling

- **Location:** Pop-up Score `palette=original`; desktop and mobile, including Junior and Stand.
- **Evidence:** `/tmp/mn-review-2/r1-design-original-1440.png`, `/tmp/mn-review-2/r1-specimen-original-junior-390.png`, `/tmp/mn-review-2/sheet-heroes-explicit.png`.
- **Impact:** The combined stock colour, serif typography and brown depth treatment can read as a familiar vintage-document preset rather than a precise contemporary music-learning instrument.
- **Fix:** Keep Original available, but reduce yellow in the large-area stock and brown in the contact shadows. Retain the functional hinge and tactile controls. Do not add texture or remove the world’s typographic identity.

### Nit

### MN-28 — Hub registration still says the design system is not built

- **Location:** `preview-hub/brands.json`, Music Notes `summary`.
- **Evidence:** The registered description ends:

  > “design system not built yet.”

- **Impact:** The hub contradicts the substantial system it links to and gives agents stale project context.
- **Fix:** Describe the shipped core themes, Pop-up Score world and reference coverage without a development-status disclaimer.

---

## Checked coverage

### Mechanical gates

Executed in `brands/music-notes/design`:

- **`npm run check` passed**, including:
  - Design-system validator.
  - **87/87 validator tests**.
  - TypeScript check.
  - Next production build.
- Validator output:

  > “Checked 51 artifacts, 2 core themes + 1 seeded worlds with 3 extra colour options, 55 semantic roles, 68 contrast pairs per colour set, 2 size knobs, and 147 source files for raw values.”

  > “References: 107 component specs in 10 families, 59 controllers, 36 motion patterns, 20 page archetypes.”

Executed at the repository root:

```sh
HUB_PORT=3010 npm run smoke -- music-notes \
  --route /design/specs \
  --route /design/pages \
  --route /design/behavior \
  --route /design/motion
```

Result:

> **“20/20 loads clean (music-notes at 1440 and 390 px).”**

Logs: `/tmp/mn-review-2/check.log`, `/tmp/mn-review-2/smoke.log`.

No additional hub or long-lived service was started. No source files were edited.

### Rendering

Inspected through the existing port-3010 hub:

- `/design`
- `/design/specs`
- `/design/pages`
- `/design/behavior`
- `/design/motion`
- `/overview`
- `/specimen`
- `/worlds`

Coverage included:

- Light and Dark.
- Pop-up Score: Recital programme, Night practice, Conservatoire and Original.
- Base, Junior and Stand specimens across all six colour sets.
- **1440 and 390 CSS px** viewports.
- Two screenshot rounds, with captures inspected individually or in labelled contact sheets.
- New component and blueprint detail captures in the second round.
- No page-level sideways overflow in the smoke results; internal scrolling and engraving composition were considered separately.

### Accessibility and motion

- **24 base design/specimen axe audits:** six colour sets × two routes × two widths.
- **12 additional route audits:** overview, worlds and the four reference routes at both widths in Light.
- **24 explicit knob specimen audits:** six colour sets × Junior/Stand × two widths. These reported **zero axe violations**.
- Base `/design` and `/design/pages` landmark findings are reported above rather than dismissed because the smoke is green.
- Measured piano and practice-log action targets honoured **44 px base** and **56 px Junior** in the sampled desktop instances.
- Inspected keyboard focus transfer and visible focus treatment.
- Observed the normal Pop-up Question fold and replayed the transition under reduced motion:
  - Ordinary motion tokens collapsed to **1 ms**.
  - The world fold was absent.
- Print media was exercised in Chromium, not inferred from screen CSS. This was not a physical-printer or paper-pagination test.

Audit evidence is saved under `/tmp/mn-review-2/`, including `audits-r1.json`, `audits-reference.json` and `audits-knobs.json`.

### Components, pages and interactions

Visually inspected the requested Phase 6 additions: playback, ear training, fingerboard, instrument picker, intonation marks, paged score, hints, span marking, performance roll, error summary, footer, date and range fields, row selection, print treatment, combobox, search, banner, grown-up check, theory card, practice log and teacher comment.

Inspected all eight requested page additions: Review mistakes; teacher Classes, Assignments and Students; assignment detail; Account; About; and print report.

Live paths exercised included:

- Try answer shortcuts, feedback, Next Question, Return/Space continuation, Stop and restart.
- Progression through the final advertised Question, exposing MN-19.
- Scoped answer shortcuts in the controller demo.
- Dialog opening, Escape dismissal and focus return.
- Async save failure and retained correction message.
- Ear-training playback followed by an answer and the written musical explanation.
- Clarinet transposition simulation: sounding B♭4 mapped to written C5.
- Combobox no-match state, Escape handling, arrow navigation and selection.
- Junior grown-up challenge: incorrect entry, replacement challenge and successful continuation.
- Simulated microphone denial and the buttons fallback.
- Rhythm-pad start/count-in and keyboard tapping.
- Practice-log submission, including Date and Note, and the Edit affordance.

Permission, MIDI and instrument-input examples were preview simulations. Audible fidelity, microphone pitch detection, physical MIDI hardware and a physical page-turner were not verified. The component inventory’s visual coverage should not be read as a claim that every control in every illustrative blueprint is an end-to-end application.

---

## Action table

Paths are relative to `brands/music-notes/design` unless stated otherwise. IDs continue after MN-18.

| ID | Severity | Location | Specific fix | File area |
|---|---|---|---|---|
| **MN-19** | Major | `/specimen`; `Specimen.tsx` final Question | Replace index wrapping with a completed Try transition; record the final answer once and focus the completed result heading | Controllers/motion; preview routes |
| **MN-20** | Major | Practice log | Preserve Date and Note in `LogEntry`; implement edit/update state; associate minutes errors with the input | Progress/blueprints; controllers/motion |
| **MN-21** | Major | Print report; Night practice print media | Remap remaining dark fills, expose closed disclosure content, hide interactive action groups and preview chrome, preserve printed state marks | Core CSS; preview routes; specs JSON |
| **MN-22** | Minor | `/design/motion`, seven missing patterns | Add real-component, replayable demos for banner, bulk tray, page turn, span, hint, playback and practice-log entry | Controllers/motion; preview routes |
| **MN-23** | Minor | Dialog motion exemplar | Replace Stop confirmation with a legitimate dialog action; retain immediate stopped Try transition everywhere | Controllers/motion |
| **MN-24** | Minor | `/design` and `/design/pages` landmarks | Apply the existing scoped-landmark convention to new examples, forms and page variants | Progress/blueprints; preview routes |
| **MN-25** | Minor | Account, assignment detail and progress layouts | Constrain form measure; distinguish forms, lists and consequential sections; remove redundant enclosing panels | Progress/blueprints; core CSS |
| **MN-26** | Minor | Large reference documents | Keep stable anchors and JSON truth; add concise indexes and progressive disclosure or individual detail views | Preview routes; docs |
| **MN-27** | Minor | Pop-up Score Original | Reduce yellow large-area stock and brown contact shadows; preserve hinge, type and tactile controls | World; tokens |
| **MN-28** | Nit | Repository `preview-hub/brands.json` | Replace “design system not built yet” with an accurate summary of shipped coverage | Docs |
---

## Resolution (2026-12-18)

This was the final review round (owner: two rounds only). Applied by four medium-effort fixers on `feat/music-notes-review-2`, never the reviewer. Gates after the last change: `npm run validate` (51 artifacts; 107 specs, 59 controllers, 36 motion patterns, 20 archetypes), `npm run test:validator` 87/87, `npm run typecheck`, `next build` (12 routes), repository `npm run check`, and `HUB_PORT=3010 npm run smoke -- music-notes` with the reference routes, both knobs, Dark, and Pop-up Score Night practice and original: 36/36 clean.

| ID | Status | Resolution |
|---|---|---|
| MN-19 | Done | `/specimen` Try finishes after Question 10: Next records the answer once and opens the finished Try result with focus on its heading; no index wrap. Stop for now keeps its immediate stopped result. |
| MN-20 | Done | Practice log keeps Date and Note, sorts newest first, edits in place (`editing` state, Cancel/Escape restore, "Entry updated."), links the minutes error with `aria-describedby`/`aria-invalid`; controller `practice-log` gained `editing` and `cancel-edit`. |
| MN-21 | Done | Print remaps every role (white surfaces, black ink, standard highlighter), opens closed disclosures, hides crop/register marks, shortcut keys, action groups and the preview sidebar, scales over-wide staff lines; verified with print-media emulation and PDFs in Light, Dark and every Pop-up Score option: no dark fills, text ≥ 7:1, state marks kept. |
| MN-22 | Done | All 36 motion patterns have a real-component, replayable demo on `/design/motion` (new: banner, bulk tray, page turn, span mark, hint, playback bar, practice-log entry). |
| MN-23 | Done | The dialog motion demo is "Rename assignment…"; no Stop confirmation remains anywhere. |
| MN-24 | Done | Scoped landmark names on every new example on `/design` and on `/design/pages` variants; axe `landmark-unique` 0. |
| MN-25 | Done | `mn-page-section` (form / facts / consequence) replaces equal panel stacks on Account, Assignment detail, Classes and the practice log; deleting data is its own consequence section, behind the grown-up check under Junior. |
| MN-26 | Done | `/design/specs`, `/design/behavior` and `/design/pages` lead with a one-line-per-item index and collapse heavy tables behind linkable disclosures (open-all / close-all; deep links open their section). `/design/behavior` collapsed: about 76k px, from 192k. |
| MN-27 | Done | `original` stock and shadows desaturated further (large-surface chroma halved, shadow colour cut to 40%); all gates pass. |
| MN-28 | Done | Hub registration summary describes the shipped system. |

Open, noted by fixers and not in the action table: crop marks reach a couple of pixels past the Milestone demo box and the 390 px specimen frame (no page scroll); a hidden duplicate "Main" nav in the core navigation demo (axe ignores hidden landmarks).
