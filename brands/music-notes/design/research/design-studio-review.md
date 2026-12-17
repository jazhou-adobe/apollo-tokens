# Music Notes — Independent Design Studio Review

## Verdict: **fix then ship**

The core idea is credible and the system has substantial coverage, but green mechanical gates conceal accessibility defects, incomplete Try behaviour, and a Pop-up Score world whose material treatment is more consistent than its composition.

**Keep the direction. Tighten the execution.** This does not need a new aesthetic; it needs fewer competing frames, better instrument-reading layouts, and component behaviour that earns the documentation’s claims.

## Scores

Scores reflect the rendered system, including responsive layouts and exercised states—not the quality of the brief. **8 means distinctive, disciplined and production-ready; 9 means exceptional across screens and states.**

| Design | Intended aesthetic | Score / 10 | Assessment |
|---|---|---:|---|
| Engraver’s Proof Light | Contemporary music-engraving proof: warm stock, crisp grotesk, functional cyan and yellow | **7.2** | The strongest foundation. Clear inks and convincing notation, but too much explanatory framing and uneven musical composition. |
| Engraver’s Proof Dark | A proof inspected on a light table at night | **6.9** | Quiet and legible, but often reads as ordinary charcoal software rather than a distinctive night-time proof. |
| Pop-up Score | Handmade printed-card music book, with a hinged Question signature | **6.6** | Recognisable, broadly applied and genuinely animated. Too many objects receive the same lifted-card treatment; paper becomes a surface effect rather than a compositional system. |
| System overall | A good teacher’s precision translated into a digital practice instrument | **6.8** | Strong domain vocabulary and breadth. The gap is between documented conditions of use and actual screen behaviour. |

---

## Studio gaps by design

### Engraver’s Proof Light

**A top studio would make the score—not the explanation of the score—the organising object.** Typography, rules, annotations and whitespace would feel measured against the musical plate.

What works:

- Instrument Sans and Bravura form a sensible division of labour.
- Cyan cursor and yellow highlight are immediately understandable.
- Warm stock avoids both sterile dashboard white and childish colour.
- Crop marks are an appropriate identity device.

Biggest gaps:

1. **The design-system hero explains its concept too aggressively.** The headline, long supporting paragraph, framed example, crop marks, introductory rule and Foundation heading all compete. The result is a presentation of a design system rather than an exceptionally composed design system.
2. **Notation occupies a wide plate without using its width well.** On desktop, the three-note Try sits toward the left of a large reading area. On Stand mobile, that same small musical unit needs horizontal scrolling. Neither feels deliberately engraved.
3. **The product inherits too much catalogue structure.** Home, progress and teacher examples lean heavily on bordered objects and repeated headings. Grouping should come from alignment and spacing before another container is added.

Evidence: [Light desktop](file:///tmp/mn-review/r2-design-light-1440.png), [base specimens](file:///tmp/mn-review/final-base-1440.jpg).

### Engraver’s Proof Dark

**A top studio would preserve the proof’s relationships while changing the light conditions.** It would not simply make every surface dark.

Biggest gaps:

- Background, panel, plate and control surfaces are insufficiently differentiated in some compositions. Rules become more noticeable than the underlying hierarchy.
- The score can appear to float inside a broad dark void instead of belonging to a defined reading plate.
- The proof identity weakens once the introductory text and crop marks disappear. More of the identity should survive through annotation placement, score proportions and functional ink use.

Keep its restraint. Do not compensate with glow, brighter borders everywhere, or atmospheric gradients.

Evidence: [Dark desktop](file:///tmp/mn-review/r2-design-dark-1440.png), [mobile base comparison](file:///tmp/mn-review/final-base-390.jpg).

### Pop-up Score

**A top studio would construct a small number of believable paper mechanisms.** Page, cut card, hinge and annotation would have distinct jobs. Depth would explain which object moves or can be pressed.

What works:

- Alegreya gives the world a recognisable bookish voice without replacing Bravura.
- Cut edges, pressed controls and tinted shadows are applied beyond the hero.
- The fold-up signature actually runs per Question.
- Reduced motion removes the animation.

Biggest gaps:

1. **Too much equal-depth papercraft.** Frames, panels, feedback, alerts, keys and cards repeatedly receive similar lifted treatment. When everything is a cut card, nothing is the important cut card.
2. **Texture is being used as shorthand for handmade.** The world embeds procedural fractal noise. Paper can be convincing through edge, stock colour, contact shadow and hinge geometry without grain.
3. **The signature has competing actors.** Both the staff and current progress step fold. The musical bar should own the gesture; the progress indicator should report state, not perform another miniature version of the same trick.
4. **The world retains the core’s literal “Black / Cyan / Yellow” hero.** Night practice uses cream ink and a mint cursor. The copy describes another palette instead of the rendered world.
5. **The warm options need more restraint.** Recital programme is handsome; `original` pushes the whole page toward aged parchment. Combined with serif type and shadows, that becomes a familiar “vintage document” preset rather than a fresh music-learning instrument.

Evidence: [Recital desktop](file:///tmp/mn-review/r2-design-recital-1440.png), [Night desktop](file:///tmp/mn-review/r2-design-night-1440.png), [Recital Junior mobile](file:///tmp/mn-review/r2-specimen-recital-junior-390.png).

### System overall

The most promising distinction is **musical truth plus a calm teacher’s voice**, not stationery decoration.

The largest studio-level gap is operational:

- **Junior is mostly enlargement**, while dense theoretical captions remain.
- **Stand enlarges notation but does not sufficiently redesign the interaction.** The live Try is still a buttons-and-keyboard specimen, without the documented hands-free input-first composition.
- **Progress and teacher screens need stronger editorial hierarchy.** A practice finding, a next action and a roster should not all feel like equally weighted demonstrations of available components.
- **The reference site is excessively explanatory.** Repeated kickers, notes, frames and metadata obscure the actual product compositions.

The best next move is subtraction and layout correction—not more decorative detail.

---

## Findings by severity

### Critical

**None.** The required mechanical gates and hub smoke passed.

### Major

#### MN-01 — Saving actions remain active while their contrast is reduced

- **Location:** `/music-notes/design`, all colour sets, Try result saving state; `preview/domain/progress.css:532` and `preview/components/progress/widgets.tsx:255`.
- **Evidence:** Settled axe audits report saving-action contrast failures. Light: **4.03:1** for “Try again” and **2.48:1** for its keyboard hint. Conservatoire: **2.78:1** for the large bold action. Original: **2.62:1**. The actions are ordinary links, not disabled controls.
- **Impact:** Learners receive faint but still actionable navigation during saving. This is both a contrast problem and an unclear interaction state.
- **Fix:** Remove blanket `--mn-opacity-disabled` from `.mn-try-result__actions`. Decide availability in the Try result controller; keep available actions at their semantic foreground/background contrast.

#### MN-02 — Tempo’s accessible label is attached to an element that cannot carry it

- **Location:** `preview/components/music/timing.tsx:54`; scrolling score and metronome.
- **Evidence:** Axe reports **eight** `aria-prohibited-attr` nodes per settled design audit:  
  > “aria-label attribute cannot be used on ‘span’ elements with no valid role attribute.”
- **Impact:** The visible notation is hidden from assistive technology, while its intended verbal replacement is invalid.
- **Fix:** Provide real visually hidden tempo text beside the `aria-hidden` notation, or use an appropriate named semantic element.

#### MN-03 — Preview score overflow is not consistently keyboard-accessible

- **Location:** `.mn-preview-plate` in the hero, knob comparisons, staff-size slider and settings examples; `preview/music-notes-preview.css:434`.
- **Evidence:** Settled audits identify five recurring inaccessible scroll containers; the Light audit also identified overflowing staff instances.  
  > “Scrollable region must have keyboard access.”
- **Impact:** Keyboard users cannot reliably inspect the notation that the reference site asks them to compare.
- **Fix:** Put focusability, an accessible name and a visible focus ring on the element that actually owns overflow. Avoid nested scrolling between `.mn-preview-plate` and `.mn-staff`.

#### MN-04 — The rendered target sizes do not consistently honour the brand contract

- **Location:** Piano keys and small icon controls; `preview/domain/music.css:512`; component sizing tokens.
- **Evidence:** Measured interactive black-key widths: **26.39 px base**, **33.59 px Junior**, **26.39 px Stand**. “Close” controls measured **33 × 33**, **42 × 42**, and **48 × 48 px** respectively. The configured target tokens were **44**, **56**, and **64 px**.
- **Impact:** Children and learners reaching toward a stand still encounter precision targets. These exceed the general 24 px floor, but miss the stronger Music Notes contract.
- **Fix:** Separate visible piano-key geometry from answer-target geometry, without overlapping neighbouring hit regions. Remove undersized control variants from learner/knob contexts; reserve compact sizing for teacher regions.

Evidence: [target measurements](file:///tmp/mn-review/target-measurements.json), [piano comparisons](file:///tmp/mn-review/detail-mw-piano-390.jpg).

#### MN-05 — Stand hides part of a three-note Question behind horizontal scrolling

- **Location:** `/music-notes/specimen?theme=music-notes-light&knob=stand`, 390 px.
- **Evidence:** The staff measured **340 px client width / 400 px scroll width**. Keyboard scrolling works, but requires focusing and moving the plate.
- **Impact:** A learner holding an instrument cannot see both Interval endpoints at once. Accessible scrolling is not an adequate hands-free reading layout.
- **Fix:** Make the short Question fit using horizontal engraving spacing—not smaller `--mn-staff-space`. Keep all three notes visible together. Compose the Stand input/status region first, with the keypad as the documented alternative.

Evidence: [Stand mobile](file:///tmp/mn-review/r2-specimen-light-stand-390.png).

#### MN-06 — Try shortcuts answer Questions outside the answer area

- **Location:** `preview/components/Specimen.tsx:65`.
- **Evidence:** With focus on **“Stop for now”**, pressing `1` recorded an answer. The listener is attached to `window` and excludes form fields, not other interface regions.
- **Impact:** Keyboard users can unintentionally answer while navigating chrome or controls. This contradicts the scoped-shortcut contract.
- **Fix:** Activate answer shortcuts only while the Question answer region owns interaction. Keep pedal continuation available in the intended Try state without hijacking unrelated controls.

#### MN-07 — “Stop for now” is a live-looking control with no action

- **Location:** `preview/components/Specimen.tsx:115`.
- **Evidence:** The button has no handler; activation did not leave or stop the Try.
- **Impact:** The principal escape action in the live specimen is misleading.
- **Fix:** Bind it to the stopped Try transition and show the stopped result/home outcome without a confirmation dialog.

#### MN-08 — Grain conflicts with the system’s craft rules

- **Location:** `tokens/worlds/pop-up-score.css:108,176,244,312,322,335`.
- **Evidence:** `--pop-up-score-fibre` embeds SVG `feTurbulence type="fractalNoise"` and is applied to chrome, trainer tiles and milestones.
- **Impact:** The world gains visual dirt and a generic faux-paper effect rather than clearer material hierarchy.
- **Fix:** Remove the procedural grain. Retain printed stock, cut edges, soft contact shadows and the approved hinge signature. The owner’s permission for texture does not require noise.

### Minor

#### MN-09 — Staff roles are invalid on `<figure>`

- **Location:** `preview/components/music/staff.tsx:194`.
- **Evidence:** Axe reports **47** `aria-allowed-role` nodes on `/design` and one on `/specimen`: `role="img"` or `role="region"` on `<figure>`.
- **Impact:** The central domain component does not have a clean, valid accessibility structure.
- **Fix:** Preserve a native figure, or move the named image/group/scroll-region semantics to an appropriate wrapper; maintain the description and keyboard behaviour.

#### MN-10 — Accessible names and visible musical labels need reconciliation

- **Location:** Keypads and piano.
- **Evidence:** Axe reports **58–59** `label-content-name-mismatch` nodes. Examples include visible `C4` versus accessible `C 4`, and SMuFL accidentals versus names such as “Natural”.
- **Impact:** Some voice-control matching may be unreliable; some symbol-only hits are detector limitations rather than demonstrated failures.
- **Fix:** Derive spoken names from the visible note label, adding explanatory text through descriptions. Mark purely graphical SMuFL glyphs appropriately. Do not mechanically insert private-use glyphs into accessible names.

#### MN-11 — Repeated demo landmarks are indistinguishable

- **Location:** `/design`, blueprint frames, feedback and roster examples.
- **Evidence:** Axe reports **16–17** `landmark-unique` nodes with repeated names such as “Main”, “Teacher” and “Feedback”.
- **Impact:** Screen-reader landmark navigation through the catalogue becomes a list of indistinguishable destinations.
- **Fix:** Scope names to the example and device, or isolate complete page demos in separately named documents. Do not rename production navigation just to fix catalogue duplication.

#### MN-12 — Papercraft depth lacks hierarchy

- **Location:** Pop-up Score home, feedback, alerts, teacher panels and Question frames.
- **Evidence:** [Recital home](file:///tmp/mn-review/r2-home-recital-1440.png), [teacher composition](file:///tmp/mn-review/r2-bp-roster-recital-1440.png).
- **Impact:** Equal-depth objects compete; the musical plate loses priority.
- **Fix:** Reserve the strongest lift for the moving Question plate and primary pressable objects. Flatten reference frames and quiet informational surfaces.

#### MN-13 — Core concept copy is inaccurate in the world

- **Location:** `/design`, Pop-up Score, all palettes.
- **Evidence:** [Night practice](file:///tmp/mn-review/r2-design-night-1440.png) says “Black is the music. Cyan is where you are” over cream notation and a mint cursor.
- **Impact:** The reference’s central explanation contradicts its own rendering.
- **Fix:** Use palette-independent functional language for the world, with a concise explanation of page, hinge and musical cursor.

#### MN-14 — Repeated eyebrow kickers and catalogue framing dilute hierarchy

- **Location:** `.mn-preview-kicker`, `preview/music-notes-preview.css:141`; `/design`, `/specimen`, `/worlds`.
- **Evidence:** [Light hero](file:///tmp/mn-review/r2-design-light-1440.png), [mobile specimens](file:///tmp/mn-review/final-base-390.jpg).
- **Impact:** Metadata competes with headings and adds to the familiar template-generated feel.
- **Fix:** Delete the kickers. Use a breadcrumb only where it supplies real navigation. Shorten introductory copy and remove frames that do not represent product structure.

#### MN-15 — The signature is duplicated across unrelated objects

- **Location:** `tokens/worlds/pop-up-score.css:505`.
- **Evidence:** Observed per-Question animations: staff fold-up **1000 ms**, current progress-step fold-up **800 ms**, both one-shot.
- **Impact:** The gesture becomes a repeated styling trick rather than a single meaningful paper mechanism.
- **Fix:** Let the Question’s musical plate own the fold. Keep the progress step’s state change quiet and immediate.

---

## Pop-up Score colour recommendation

**Keep Recital programme as the default.** It is the most convincing balance of musical seriousness, warmth and material clarity.

| Rank | Option | Recommendation |
|---|---|---|
| **1** | **Recital programme** | Keep default. Pale programme stock, dark ink and restrained green make the book readable without turning it into an antique. |
| **2** | **Night practice** | Keep as the low-light alternative. Its violet-charcoal stock and pale ink are distinctive. Strengthen plate separation through value—not glow. |
| **3** | **Conservatoire** | Keep as the cooler, more institutional alternative. Grey-green stock and blue accents suit adult and teacher use. Reduce the uniform raised-card treatment. |
| **4** | **Original** | Retain as the required original option, not the recommendation. Desaturate the yellow stock and reduce brown shadows; it currently leans too far toward parchment. |

These three recommended options already provide useful range. Adding more palettes would not address the present craft gaps.

---

## Checked coverage

### Gates

- `npm run check` in `brands/music-notes/design`: **passed** validator, validator tests, type check and Next build.
- Validator reported **34 artifacts, two core themes, one world with three extra colour options, 55 semantic roles, 68 contrast pairs per colour set and two knobs**.
- `HUB_PORT=3010 npm run smoke -- music-notes`:  
  > **12/12 loads clean (music-notes at 1440 and 390 px).**
- Optional Impeccable detector on the principal preview/component/world files: **`[]`**. Its silence did not override the rendered findings.

### Rendering and accessibility

- Routes: `/design`, `/overview`, `/specimen`, `/worlds`.
- Core themes: Light and Dark.
- World: Recital programme, Night practice, Conservatoire and Original.
- Viewports: **1440 and 390 px**.
- Knobs: **base, Junior and Stand**, including both knobs across all six colour sets on the specimen.
- Two screenshot rounds; final second-round captures were settled after hydration, font loading and finite entry animations. Captures were opened individually or in labelled contact sheets.
- Axe coverage: initial **24 design/specimen audits**, **48 overview/world/knob audits**, plus settled design audits in all six colour sets and settled feedback checks.
- Early feedback contrast hits in Conservatoire Stand and Original Junior **disappeared after settling**; they are not reported as persistent palette failures.
- No page-level overflow found in the reviewed captures; internal score overflow is reported separately.

### Interactions actually exercised

- Try answers with `1–3`; right/wrong feedback; Next Question; Return and Space continuation.
- Focus transfer to Next Question; observed **3 px visible focus outline**.
- Stand staff keyboard scrolling.
- Answer-shortcut behaviour outside the answer region.
- Piano answering.
- Tap-pad count-in, listening, scoring and retry, including missed/late/extra-tap feedback.
- Scrolling-score count-in, wait-mode note progression and replay.
- Microphone permission-demo allow, deny and buttons fallback states.
- Junior note-name hints and enlarged targets.
- Pop-up fold replay per Question.
- Reduced motion: **no running entry animations**, with the standard duration reduced to **1 ms**.

Permission and instrument interactions were preview demonstrations, not verification with a physical MIDI device or a real microphone.

Screenshots and audit evidence are under **`/tmp/mn-review/`**. No source files were edited; no hub or additional service was started.

---

## Action table

All paths below are relative to `brands/music-notes/design`.

| ID | Severity | Location | Specific fix | File area |
|---|---|---|---|---|
| MN-01 | Major | Try result saving state | Remove blanket action opacity; bind action availability to the Try result controller; preserve semantic contrast | Core CSS; progress/blueprints |
| MN-02 | Major | Metronome and scrolling-score tempo | Replace invalid span labelling with real hidden tempo text or valid named semantics | Music widgets |
| MN-03 | Major | Preview score overflow | Make the actual scroll owner named, focusable and visibly focused; eliminate nested overflow | Core CSS; music widgets |
| MN-04 | Major | Piano keys; small learner controls | Separate visual key size from valid targets; honour `--mn-button-min-target`; restrict compact controls to teacher regions | Tokens; core CSS; music widgets |
| MN-05 | Major | Stand Question at 390 px | Fit the three-note unit through engraving spacing; preserve `--mn-staff-space`; compose hands-free status/input first | Music widgets; progress/blueprints |
| MN-06 | Major | Specimen keyboard listener | Scope answer shortcuts to the active answer region; retain intentional pedal continuation | Music widgets; progress/blueprints |
| MN-07 | Major | “Stop for now” | Bind stopped Try transition and outcome; no confirmation dialog | Progress/blueprints |
| MN-08 | Major | Pop-up texture variables | Remove fractal-noise fibre; retain stock, cut edge, contact shadow and hinge | World |
| MN-09 | Minor | Staff `<figure>` | Correct native figure/image/group/scroll-region semantics without losing descriptions | Music widgets |
| MN-10 | Minor | Keypad and piano names | Align visible and spoken note labels; hide purely graphical SMuFL glyphs correctly | Music widgets |
| MN-11 | Minor | Repeated catalogue landmarks | Name examples by context/device or isolate full-page demos | Progress/blueprints; docs |
| MN-12 | Minor | Pop-up container depth | Reserve strong lift for the musical plate and primary pressable objects; flatten informational framing | World; core CSS |
| MN-13 | Minor | World hero | Replace literal core ink names with accurate functional/world language | Docs |
| MN-14 | Minor | Preview kickers and framing | Remove `.mn-preview-kicker`; shorten introductions; delete non-product frames | Core CSS; docs |
| MN-15 | Minor | Fold-up signature | Keep the fold on the Question plate; remove the progress-step fold | World |
---

## Resolution (2026-12-17)

Applied by three medium-effort fixers (world, music widgets, app/progress/tokens), never the reviewer. Gates after the last change: `npm run validate`, `npm run test:validator` (56/56), `npm run typecheck`, `next build`, and `HUB_PORT=3010 npm run smoke -- music-notes` with Dark, Pop-up Score (Recital, Night, original + Stand), Stand and Junior routes: 24/24 clean. Axe after the fixes: 0 nodes for `aria-prohibited-attr`, `aria-allowed-role`, `scrollable-region-focusable`, `label-content-name-mismatch`, `landmark-unique`, `color-contrast`, `target-size` on `/design` (Light, Dark, Pop-up Score, Junior, Stand) and `/specimen` (Stand), 1440 and 390.

| ID | Status | Resolution |
|---|---|---|
| MN-01 | Done | Saving no longer dims actions. "Review mistakes" is left out until the Attempt is saved; Try again, Choose another Level and Home stay at full contrast. Documented in `components/progress-widgets.md`. |
| MN-02 | Done | `TempoMark`: glyph and figure `aria-hidden`, visually hidden "Tempo: 72 crotchet beats a minute" beside them. |
| MN-03 | Done | `.mn-staff` is the only notation scroll owner; when it overflows it gets `tabIndex=0`, its figcaption name and the `ring` focus outline. `.mn-preview-plate` no longer scrolls. |
| MN-04 | Done | Black piano keys: transparent hit target one white key wide, drawn key at 0.6 × width; touch only when the target meets `--mn-button-min-target`; Stand piano is echo-only. `data-size="sm"` controls shrink only inside `[data-density=compact]`. |
| MN-05 | Done | Engraving `spacing` (0.75 / 0.5 / 0.35) fits short Questions before any scroll; `--mn-staff-space` untouched. Stand at 390: 340/340 (Light), 316/316 (Pop-up Score). Stand Specimen leads with MIDI status and the large staff; the keypad sits in an "Or answer with buttons" disclosure. |
| MN-06 | Done | No window listeners: answer shortcuts live on the Question and ignore chrome, feedback and hints; Return/Space continue while the Question has focus. Rule in `foundations/accessibility.md` and `components/answer-widgets.md`. |
| MN-07 | Done | "Stop for now" shows the stopped Try result at once (score so far, grade only after half the Questions), focus on its heading, no dialog. |
| MN-08 | Done | Fractal-noise fibre removed from the world everywhere. |
| MN-09 | Done | Staff `<figure>` carries no role; its `<figcaption>` names it. |
| MN-10 | Done | Keypad and piano names start with the visible label (`C4`, `C♭ major`); graphical SMuFL glyphs `aria-hidden` with hidden words. |
| MN-11 | Done | `LandmarkScope` names catalogue landmarks by example and device ("Main (Home · phone)"); product names unchanged. |
| MN-12 | Done | Depth budget: full lift only on the Question plate; pressables raised; cards, tiles, panels lie flat with a cut edge; feedback, alerts and frames flat. |
| MN-13 | Done | Hero copy is palette-independent: "The ink is the music. The cursor is where you are. The highlight is what to look at." |
| MN-14 | Done | `.mn-preview-kicker` deleted; introductions shortened; hero example frame and knob-comparison cards removed. |
| MN-15 | Done | Only the Question plate folds; the progress step changes quietly. |
| MN-16 (studio gap, Dark) | Done | Dark surfaces step up in value to the score plate, now the lightest surface; all gates pass. |
| MN-17 (colour recommendation) | Done | `original` desaturated to grey kraft with softer umber shadows; Recital programme stays the default. |
| Editorial hierarchy (system note) | Done by subtraction | Statistics, class roster and home lead with one finding and one next action; equal-weight stat rows removed. |

Open, not in the action table: at 390 px the specimen frame's prompt and status run edge to edge (wrapping in `mn-page` shrank the Stand staff and brought scrolling back); the Stand specimen omits the echo piano the MIDI blueprint lists, to keep the plate dominant on a phone. Re-review after the next large change.
