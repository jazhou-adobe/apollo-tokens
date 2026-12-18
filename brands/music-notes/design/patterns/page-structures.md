# Page structures

Machine-readable source: [`page-structures.json`](page-structures.json) (schema `PageStructures` in [`preview/spec-types.ts`](../preview/spec-types.ts)). Rendered at `/design/pages`. Region classes are defined in [`preview/music-notes-components.css`](../preview/music-notes-components.css) and [`preview/domain/progress.css`](../preview/domain/progress.css); component ids resolve to [`components/specs/*.json`](../components/specs/) (id = root class without `mn-`); controller ids resolve to [`components/controllers.json`](../components/controllers.json). Every heading in [learner-blueprints.md](learner-blueprints.md), [teacher-blueprints.md](teacher-blueprints.md) and [system-blueprints.md](system-blueprints.md) maps to an archetype, a variant or a convention ([Blueprint mapping](#blueprint-mapping)).

Counts: 10 anatomy regions (5 required), 5 layouts, 20 archetypes, 30 variants, 37 conventions.

Phase 6 coverage additions (confirmed in [brief.md](../brief.md) › Coverage additions, analysed in [research/coverage-gaps.md](../research/coverage-gaps.md)) added the optional `footer` region (G-09), the archetypes Review mistakes (P-01), Learner assignment detail (P-05), Account and privacy (P-06), About, licences and accessibility (P-07) and Print report (P-08), the teacher-collection variants Classes (P-02), Assignments (P-03) and Students (P-04), the Try variant Ear training, and the conventions marked with a G or P id below.

## The commonality

Every Music Notes page, whatever it is for, is built the same way:

1. **The same regions, in the same order.** Shell (skip link first) → chrome (the app bar, or the Try bar during a Try) → `main.mn-page#main` with its head, feedback slot and main region → optional aside → optional tray → optional navigation (side nav for teachers from `lg`, bottom nav for learners below `lg`) → optional footer (`.mn-footer`; never on a Try screen or in print). Archetypes change what the regions hold, never their order or their classes.
2. **One primary action per page.** In the head, at the end of a lead sentence (home's Continue card, Statistics, the class roster), in the tray (assignment builder) or at the end of a centred panel. On a Try the answer itself is the action, then Next Question. Everything else is secondary, ghost, a link or a row action.
3. **One page-level feedback slot**, `.mn-page__feedback`, directly under the head, rendered empty at first paint. `role="status"` for news that does not block, `role="alert"` only when the person cannot continue. On a Try it stays empty: problems speak in `.mn-question__status`, beside the plate, never in a dialog.
4. **One of five layouts**, chosen by the job: `single-column`, `collection`, `try`, `centred-panel`, `workspace`.
5. **Declared states.** Each page names its states before it is built: loading, empty, error and offline where they can happen, plus its job states (part-answered, input-paused, stopped, not-enough-data, permission-denied…). A state changes what is inside the regions, never removes the head or the feedback slot, and on a Try never replaces the plate.
6. **Size by learner, density by actor.** Learner pages use the default density and honour Junior (from home on) and Stand (Trainer start through Try result). Teacher pages set `data-density="compact"` and never use a knob. A page a learner can reach is never compact.
7. **Never colour alone; the plate stays quiet.** Right, wrong, status and position always carry a mark or words. The reading plate is the one quiet, full-contrast plane; `cursor` marks where the learner is, `highlight` what to look at, and chrome uses neither.
8. **Themeable for free.** Regions and contents use only `mn-*` classes and `--mn-*` tokens, so Light, Dark, Pop-up Score and both knobs restyle every page without page-specific CSS.

## Anatomy

```mermaid
flowchart TB
  skip[".mn-skip-link (shell anchor)"]
  chrome[".mn-app-bar, or .mn-try-bar during a Try (chrome)"]
  subgraph main["main.mn-page#main"]
    direction TB
    head[".mn-page__head: breadcrumbs · h1 .mn-page__title · page controls"]
    feedback[".mn-page__feedback: role=status / role=alert"]
    body[".mn-page__main: shelves, .mn-question, .mn-tile-grid, .mn-workspace, .mn-system-state…"]
    aside[".mn-workspace__aside (optional, workspace only)"]
    tray[".mn-tray (optional, sticky)"]
  end
  nav[".mn-side-nav (teacher, lg+) or .mn-bottom-nav (learner, below lg)"]
  footer[".mn-footer (optional; not on Try screens or in print)"]
  skip --> chrome --> main --> nav --> footer
  head --> feedback --> body --> aside --> tray
```

| Region | Class | Required | Holds |
|---|---|---|---|
| Shell | `.mn-skip-link` (the shell has no wrapper; its first child anchors it) | yes | Skip link, then chrome, `main#main`, navigation, `.mn-toast-region` |
| Chrome | `.mn-app-bar` (`.mn-try-bar` during a Try) | yes | Wordmark, top-level links from `lg`, settings, account menu; "Teacher" marker and class switcher on teacher pages; the Try bar alone during a Try |
| Head | `.mn-page__head` | yes | Optional breadcrumbs, `.mn-page__title` (the one `h1`, visually hidden on a Question screen), one line, page controls |
| Feedback | `.mn-page__feedback` | yes | Page-level live region: offline, saved, synced, blocking errors with recovery |
| Main | `.mn-page__main` | yes | The archetype's content in its layout; empty, loading and error inside it |
| Aside | `.mn-workspace__aside` | no | Context beside teacher work: the example Question |
| Tray | `.mn-tray` | no | Sticky summary and actions for the assignment builder |
| Side nav | `.mn-side-nav` | no | Teacher: Classes, Students, Assignments, Results (a start sheet below `lg`) |
| Bottom nav | `.mn-bottom-nav` | no | The page foot for learners below `lg`; only the optional footer may follow it |
| Footer | `.mn-footer` | no | Help, Privacy, Accessibility statement, Licences, and the Bravura licence line (G-09). Never on a Try screen, Review mistakes, the full-page permission prompt or in print |

The layout classes `.mn-question`, `.mn-tile-grid`, `.mn-workspace`, `.mn-system-state`, `.mn-onboarding-steps` and `.mn-page-section` (parts `.mn-page-section__head`, `.mn-page-section__title`, `.mn-page-section__lead`, `.mn-page-section__list`, `.mn-page-section__consequences`; kinds `data-kind="form"`, `"facts"`, `"consequence"`) are defined in the blueprint files, not in `components/*.md`, so they have no component spec. Region `contents` name them; region `components` lists only spec ids.

Markup skeleton (learner page; the Try screen swaps the app bar for the Try bar and drops the bottom nav):

```html
<a class="mn-skip-link" href="#main">Skip to main content</a>
<header class="mn-app-bar">
  <a class="mn-app-bar__wordmark" href="/">Music Notes</a>
  <nav aria-label="Main">…<a aria-current="page">Home</a>…</nav>
  <div class="mn-app-bar__actions">…settings · account menu…</div>
</header>
<main class="mn-page" id="main" tabindex="-1">
  <div class="mn-page__head"><h1 class="mn-page__title">…</h1></div>
  <div class="mn-page__feedback"><div role="status"></div></div>
  <div class="mn-page__main">…</div>
</main>
<nav class="mn-bottom-nav" aria-label="Main">…</nav><!-- below lg -->
<footer class="mn-footer">…Help · Privacy · Accessibility statement · Licences…</footer><!-- optional; never on a Try -->
<div class="mn-toast-region" role="status"></div>
```

## Layouts

| Layout | Arrangement | Use when |
|---|---|---|
| `single-column` | Stacked sections centred inside `content-max`; prose at `measure`; headed parts as `.mn-page-section` without a box, told apart by composition: a form or short facts at `measure` (`data-kind="form"` / `"facts"`), a list as ruled rows (`.mn-page-section__list`), a consequential section such as deleting data set apart by space and a rule with its consequences in words (`data-kind="consequence"`); shelves and `.mn-tile-grid` (1 column below `md`, 2 from `md`, 3 from `lg`; Junior at most 2) inside | One story top to bottom: home, Trainer start, Try result, Statistics, skill map, settings, student detail |
| `collection` | Filter row (a bottom sheet below `md` for learners) above a list or table at content width; "Show earlier" or counts below | Many records of one kind: History, class roster, results table |
| `try` | One column at `try-max` under the Try bar holding `.mn-question`: prompt → plate → answer → status; feedback replaces the answer below `md`, follows it from `md` | Every Try, every input route, placement, and Review mistakes |
| `centred-panel` | One panel or card centred at `measure`; the primary action ends the panel | Sign-in, onboarding steps, the full-page permission prompt, system states |
| `workspace` | `.mn-workspace` beside the side nav: `__main` and `__aside` side by side from `lg` (aside at `sidebar-width`), stacked below | A teacher editing something whose result must be seen: the assignment builder |

## Archetypes

A **variant** differs from its archetype in layout, regions, primary action, states, controllers or knob; it inherits every field it does not set. A smaller difference is a rule inside the archetype.

| Archetype | Actors | Layout | Density | Primary action | Variants |
|---|---|---|---|---|---|
| `learner-home` Learner home | learner | `single-column` | learner | Continue | Junior |
| `trainer-start` Trainer start | learner | `single-column` | learner | Start Try | Junior, Stand |
| `try-question` Try: Question and feedback | learner | `try` | learner | Answer, then Next Question | On-screen piano, MIDI keyboard, Microphone, Tap the rhythm, Passage in time, Pick on the staff, Stand, Junior, Ear training |
| `try-result` Try result | learner | `single-column` | learner | Try again | Attempt detail (learner and teacher), Junior |
| `review-mistakes` Review mistakes (P-01) | learner | `try` | learner | Next mistake; then Practise these | Junior, Stand |
| `assignment-detail` Learner assignment detail (P-05) | learner | `single-column` | learner | Start Try 3 | Junior |
| `attempt-list` History | learner | `collection` | learner | Open an Attempt | Junior |
| `statistics` Statistics | learner | `single-column` | learner | The lead's practice action | Junior |
| `skill-map` Skill map | learner | `single-column` | learner | Open "Suggested next" | Junior |
| `settings` Settings | learner | `single-column` | learner | None: each control saves on change | Junior |
| `teacher-collection` Class roster | teacher | `collection` | compact | See the results | Results table, Classes (P-02), Assignments (P-03), Students (P-04) |
| `student-detail` Student detail | teacher | `single-column` | compact | Assign practice | — |
| `assignment-builder` Assignment builder | teacher | `workspace` | compact | Send (tray) | — |
| `sign-in` Sign-in | learner, teacher | `centred-panel` | either | Sign in | — |
| `onboarding` Onboarding | learner, teacher | `centred-panel` | either | Next | Placement, Junior |
| `permission` Permission prompt | learner | `centred-panel` | learner | Allow, then Continue | MIDI keyboard |
| `system-state` System state | learner, teacher | `centred-panel` | either | The one recovery step | Offline-only page |
| `account` Account and privacy (P-06) | learner, teacher | `single-column` | either | Save profile (per section) | Junior |
| `about` About, licences and accessibility (P-07) | learner, teacher | `single-column` | either | None: a reading page | — |
| `print-report` Print report (P-08) | learner, teacher | `single-column` | either | Print | — |

Page-level controllers per archetype (base; variants add the route's own: `piano-keyboard`, `midi-connection`, `mic-permission`, `count-in`, `metronome`, `tap-rhythm`, `score-playback`, `staff-selection`):

| Archetype | Controllers |
|---|---|
| Learner home | `navigation`, `menu-button`, `data-load`, `practice-week`, `connectivity`, `toast` |
| Trainer start | `navigation`, `menu-button`, `level-picker`, `input-source`, `mic-permission`, `midi-connection`, `disclosure`, `switch`, `number-stepper`, `metronome`, `toggletip`, `connectivity` (Stand adds `answer-shortcuts`) |
| Try | `try-question`, `keypad-answer`, `answer-shortcuts`, `disclosure`, `connectivity` |
| Try result | `try-result`, `navigation`, `menu-button`, `disclosure`, `connectivity` (Attempt detail adds `attempt-comment`) |
| Review mistakes | `answer-shortcuts`, `question-playback`, `disclosure`, `navigation`, `connectivity` |
| Assignment detail | `navigation`, `menu-button`, `data-load`, `attempt-comment`, `connectivity` |
| History | `navigation`, `menu-button`, `data-load`, `list-query`, `modal-dialog`, `tabs`, `date-field`, `practice-log`, `connectivity` |
| Statistics | `navigation`, `menu-button`, `data-load`, `tabs`, `disclosure`, `connectivity` |
| Skill map | `navigation`, `menu-button`, `data-load`, `skill-map`, `toggletip`, `connectivity` |
| Settings | `navigation`, `menu-button`, `autosave`, `instrument-profile`, `theme-switch`, `radio-group`, `switch`, `slider`, `number-stepper`, `input-source`, `midi-connection`, `mic-permission`, `piano-keyboard`, `calibration`, `modal-dialog`, `toast`, `connectivity` |
| Class roster | `navigation`, `menu-button`, `data-load`, `list-query`, `table-sort`, `share-code-copy`, `modal-dialog`, `toast`, `connectivity` |
| Student detail | `navigation`, `menu-button`, `data-load`, `tabs`, `autosave`, `attempt-comment`, `connectivity` |
| Assignment builder | `navigation`, `menu-button`, `assignment-builder`, `form-submit`, `field-validation`, `level-picker`, `number-stepper`, `switch`, `modal-dialog`, `leave-guard`, `toast`, `connectivity` |
| Sign-in | `form-submit`, `field-validation`, `navigation`, `connectivity` |
| Onboarding | `onboarding-steps`, `radio-group`, `instrument-profile`, `navigation`, `connectivity` |
| Permission prompt | `navigation`, `mic-permission`, `calibration` (MIDI: `midi-connection`, `piano-keyboard`) |
| System state | `navigation`, `async-action` (offline-only: `connectivity`) |
| Classes · Assignments · Students | as Class roster, plus `form-submit`, `field-validation` (Classes); `tabs` (Assignments); `search-field`, `table-selection` (Students) |
| Account and privacy | `navigation`, `menu-button`, `data-load`, `form-submit`, `field-validation`, `async-action`, `modal-dialog`, `toast`, `connectivity` (Junior: `grown-up-gate`) |
| About | `navigation`, `menu-button`, `tabs`, `disclosure`, `connectivity` |
| Print report | `navigation` |

### Variants

| Archetype | Variant | Knob / layout | Use when |
|---|---|---|---|
| Learner home | Junior | junior | A younger learner: Continue first and large, at most six tiles, two columns |
| Trainer start | Junior | junior | At most four Levels, Buttons preselected, Options collapsed, Level fixes tempo and clef |
| Trainer start | Stand | stand | Hands-free routes first; Return, Space or a pedal starts |
| Try | On-screen piano | — | Answer on the piano; accidentals keypad only for Spelling |
| Try | MIDI keyboard | — | Played notes answer; echo piano; "Or answer with buttons"; input-paused on disconnect |
| Try | Microphone | — | Mic chip in the Try bar, pitch meter, detected note; listening, too-quiet, input-paused |
| Try | Tap the rhythm | — | Rhythm staff, count-in, tap pad, metronome; scored when the strip ends |
| Try | Passage in time | — | Scrolling score with play cursor replaces the plate; Wait mode |
| Try | Pick on the staff | — | Selectable staff plus verdict keypad; Enter submits |
| Try | Stand | stand | Hands-free status first, plate at Stand size fitted without scrolling, keypad inside "Or answer with buttons" |
| Try | Junior | junior | Note names on, Level's choices only, no shortcut hints, warm verdict |
| Try | Ear training | — | Question playback in the plate slot (sound only on a press, replays counted); interval-name, chord-quality or choices keypad; keys work during playback |
| Review mistakes | Junior | junior | One fact per step; at most five mistakes |
| Review mistakes | Stand | stand | Plate at Stand size; Next on the pedal, Replay on R |
| Assignment detail | Junior | junior | The lead and Start only |
| Try result | Attempt detail | — | Read-only Attempt from History or a teacher's student detail |
| Try result | Junior | junior | Grade plus one musical fact; Try again and Home only |
| History | Junior | junior / `single-column` | Last 10 Attempts, no filters |
| Statistics | Junior | junior | One chart and one sentence |
| Skill map | Junior | junior | One group at a time |
| Settings | Junior | junior | Instrument, Display and Practice goal; MIDI and Microphone behind the grown-up check |
| Class roster | Results table | — | Assignment outcomes across the class; Export is primary |
| Class roster | Classes | — | Table of classes; the class form in a sheet sets Levels per Trainer and allowed answer routes; New class is primary |
| Class roster | Assignments | — | Tabs by status (Open, Drafts, Past due date, Closed) with counts; New assignment is primary |
| Class roster | Students | — | All classes: search with a live count, row selection with the bulk tray |
| Account and privacy | Junior | junior | Name only; Delete History behind the grown-up check |
| Onboarding | Placement | `try` | "Find my Level": up to 10 adaptive Questions, never a grade |
| Onboarding | Junior | junior | Two steps |
| Permission prompt | MIDI keyboard | — | MIDI states: unsupported, insecure, no device, disconnected; echo-piano check |
| System state | Offline-only page | — | A server-only page opened offline with nothing on the device |

### What merged, and why

- **Question and feedback are one archetype.** The blueprints say feedback is "the same screen after an answer; nothing navigates away", so feedback is a set of states (`feedback-right`, `feedback-wrong`, `feedback-partly-right`, `hint-used`) of `try-question`, run by the `try-question` controller.
- **Input routes are variants, not archetypes.** Every route keeps the Try bar and `.mn-question`'s fixed order; only the answer part, the Try-bar status and the state machine change (listening, input-paused, count-in, Wait mode). Buttons and computer keyboard are the base because they are the fallback every other route keeps.
- **Placement is onboarding's variant in the Try layout**, not a Try variant: its job (find a Level, no grade, ends on a Level per Trainer) belongs to onboarding; it borrows the Try's regions.
- **Attempt detail is a Try result variant** shared by History and the teacher's student detail: the same grade, breakdown and plates, read-only, with breadcrumbs and no Try again.
- **Results table is a variant of the class roster.** Both are teacher collections of the same class with the same filters (`list-query`), sorting rules (never by grade) and offline behaviour; only the table and the primary action differ.
- **Student detail stays its own archetype but builds nothing new**: its tabs reuse History's rows, Attempt detail and Statistics' panels read-only.
- **Mic and MIDI prompts are one archetype.** The microphone is the base (it has the most states, including blocked by parental controls); MIDI is the variant with its own unsupported, insecure and no-device states.
- **Empty, Loading and Offline are conventions**, not pages: every archetype declares them. Offline gets one structure of its own, the offline-only system state, for pages that cannot work at all without the server.
- **Classes, Assignments and Students are teacher-collection variants**, not archetypes: each is a compact collection with the same filters, sort rules (never by grade), offline behaviour and side nav; only the row object and the primary action change.
- **Review mistakes is its own archetype in the Try layout**, not a Try result or Try variant: it borrows the Question's regions but has no answer to give, no grade and saves no Attempt; its job ends on "Practise these".
- **Ear training is a Try variant**: the Question's order stays; only the plate slot (playback) and the answer keypad change.
- **Print report is an archetype with no special page**: printing restyles the Try result, Attempt or results page; the archetype records what prints and what drops out.
- **The practice log lives in History** (a tab), not on its own page: it is the learner's record, next to their Attempts, and never feeds Statistics or the practice week.
- **Kept apart:** Statistics and skill map (one charts change over time, the other maps a curriculum), History and the roster (different actors, density, and row object), sign-in and onboarding (a gate versus an optional, skippable setup).

## Conventions

Each rule names its source: a brief section, a research finding or a review item (MN-xx in [`research/design-studio-review.md`](../research/design-studio-review.md)).

| Concern | Rule | Source |
|---|---|---|
| Chrome | Pick chrome by the context row in navigation-and-chrome.md; every app-bar page runs `navigation` and `menu-button` | brief › Blueprints; navigation-and-chrome › Page chrome at a glance |
| Leaving a Try | Nothing leads away mid-Try; "Stop for now" stops at once, no dialog, no guilt, stopped result with focus on its heading | MN-07; comparable-apps §4 (exit dark patterns) |
| Titles | One `h1`, visually hidden on a Question screen; no eyebrow kicker; "Page · Music Notes" | navigation-and-chrome › Accessibility; MN-14 |
| Breadcrumbs | Only where they are real navigation; one back link below `md`; side nav replaces section breadcrumbs | MN-14; navigation-and-chrome › Breadcrumbs |
| Primary action | One per page; a lead is one finding sentence plus one button, no equal-weight stat row | review › Resolution (editorial hierarchy) |
| Page feedback | Results and errors in the feedback slot; toasts only for finished, undoable or synced actions, never on a Try | system-blueprints › Error, Offline |
| Problems during a Try | Inline in `.mn-question__status`; the plate never moves; never a dialog | system-blueprints › Error; learner-blueprints › Try |
| Right and wrong | Information, not punishment: no shake, flash or red screen; right answer always shown; mark or text as well as colour | brief › Brand constraints; comparable-apps §6 |
| Question layout | Fixed order prompt → plate → answer → status; only the plate folds in Pop-up Score | learner-blueprints › Question layout; MN-12, MN-15 |
| Keyboard and pedals | Shortcuts scoped to the Question; Space, Return, arrows as pedals; shortcuts can be turned off and remapped | MN-06; stand-and-junior §3; WCAG 2.1.4 |
| Input routes | Every route keeps "Or answer with buttons"; permission only after choosing; every permission state explicit | brief › Accessibility; comparable-apps §4 |
| Stand knob | Trainer start → Try result; status first, then one plate fitted without scrolling; keypad in a disclosure | MN-05; stand-and-junior §1–3 |
| Junior knob | Bigger and fewer; no drag; timer hidden; Stop always visible; grown-up gate for devices; never a mascot | brief › Knobs; stand-and-junior §5 |
| Density | Teacher compact, no knobs; learner pages never compact | brief › Density; teacher-blueprints › Density |
| Comparison | No ranking anywhere; own past only; no class average; practice week never shames | brief › Motivation; comparable-apps §5 |
| Celebration | Milestone only on the Try result, only on rare events, reduced motion respected | brief › Motivation; comparable-apps §2 |
| Loading | Skeletons in the final layout with `aria-busy`; spinner only in a button or the Question status | system-blueprints › Loading |
| Empty and no results | One empty-state; first-time says what will appear; no-results offers Clear filters | system-blueprints › Empty |
| Offline | Declaring offline means running `connectivity`; learner pages keep working; teacher pages read-only | system-blueprints › Offline; comparable-apps §3 |
| Focus | New page → `h1`; step → step heading; Try result → grade heading; otherwise announce and stay | system-blueprints › Accessibility; MN-07 |
| Dialogs | Only Reset History and remove student; sheets for filters and choosing students; never on a Try, for permissions or errors | teacher-blueprints › Class roster; learner-blueprints › Try |
| Notation on pages | Plate is a native figure named by its caption; staff is the only scroll owner; staff lines never coloured | MN-03, MN-09; stand-and-junior §4 |
| Landmarks | Each landmark once, distinctly named; catalogue frames scope names by example and device | MN-11 |
| Copy | No fabricated claims; illustrative data labelled; glossary terms as written | brief › Brand constraints |
| Footer | Optional `mn-footer` after the navigation: Help, Privacy, Accessibility statement, Licences; never on Try screens, Review mistakes, the full-page permission prompt or in print | coverage-gaps G-09; brief › Coverage additions |
| Practice minutes | Only time in Trainers counts; the practice log never adds to practice minutes or the practice week, and says so beside its form | brief › Practice minutes; coverage-gaps G-22 |
| Storage and consent | No non-essential storage, analytics or audio upload, so no consent banner; privacy and account pages say so plainly | brief › Storage and consent; coverage-gaps Q4, P-06, P-07 |
| Question playback | Sound only from a press (Play, Space, pedal), never on load; answers never wait for sound; replays counted and said in words | brief › Ear training; coverage-gaps G-01 |
| Instrument | The chosen instrument sets clefs and how mic and MIDI judge the written pitch, stated in words | brief › Instruments first; coverage-gaps G-03 |
| Theory card | Offered on Trainer start in a disclosure (open on the first visit) and from a skill-map node; never the primary action | coverage-gaps G-07 |
| Teacher comment | One per Attempt on at most one bar (highlight, ink arrow, Bar label); shown on the Attempt and, until opened, on Home; never on a Try | coverage-gaps G-23 |
| Review mistakes | Never graded, timed or saved; every step shows the right answer and the fact; ends on "Practise these" | coverage-gaps P-01; brief › Brand constraints |
| Grown-up check | Under Junior: device set-up, external links and data deletion pass the check first; never a puzzle presented as a game | coverage-gaps G-24; brief › Knobs |
| Form errors | Multi-field forms show an error summary on an invalid submit as well as inline errors | coverage-gaps G-04 |
| Dates | In words beside native inputs; past due date is neutral; learners never see "late" | coverage-gaps G-10; teacher-widgets › Shared rules |
| Print | The normal page prints through `@media print`: print header, chrome and controls dropped, plates and rows kept whole | coverage-gaps G-13, P-08; foundations/print.md |
| Teacher navigation | Classes, Students and Assignments each open their teacher-collection variant | coverage-gaps P-02, P-03, P-04 |

## Blueprint mapping

| Blueprint | Archetype or variant |
|---|---|
| Home | `learner-home` (+ Junior) |
| Trainer start | `trainer-start` (+ Junior, Stand) |
| Try: Question screen | `try-question` and its route variants |
| Try: ear-training Question | `try-question` › Ear training |
| Review mistakes | `review-mistakes` (+ Junior, Stand) |
| Assignment detail | `assignment-detail` (+ Junior) |
| Try: feedback | `try-question` (feedback states; Stand, Junior) |
| Try result | `try-result` (+ Junior) |
| History | `attempt-list`; an Attempt opens `try-result` › Attempt detail |
| Statistics | `statistics` (+ Junior) |
| Skill map | `skill-map` (+ Junior) |
| Settings | `settings` (+ Junior) |
| Classes | `teacher-collection` › Classes |
| Students | `teacher-collection` › Students |
| Assignments | `teacher-collection` › Assignments |
| Class roster | `teacher-collection` |
| Student detail | `student-detail`; its Attempts open `try-result` › Attempt detail |
| Assignment builder | `assignment-builder` |
| Results | `teacher-collection` › Results table |
| Sign-in | `sign-in` |
| Onboarding and placement | `onboarding` (+ Placement, Junior) |
| Permission prompts (mic and MIDI) | `permission` (+ MIDI keyboard) |
| Error, Not found | `system-state` |
| Account and privacy | `account` (+ Junior) |
| About, licences and accessibility | `about` |
| Print report | `print-report` |
| Footer | anatomy region `footer`; convention `footer` |
| Offline | convention `offline`; `system-state` › Offline-only page |
| Empty, Loading | conventions `empty`, `loading` (every archetype) |

The other headings in the blueprint files define classes (`.mn-tile-grid`, `.mn-question`, `.mn-workspace`, `.mn-system-state`, `.mn-onboarding-steps`) used inside these regions, or shared rules (Density, Accessibility) folded into the conventions.

## Review

A deep review of this result, after the merges above. Each archetype scores 1 (poor) to 5 (strong) on eight axes:

- **Job**: is the job and its one primary action unmistakable?
- **Merge**: is it the right size: not a duplicate of another archetype, not an overloaded catch-all?
- **States**: are loading, empty, error, offline and the job's own states all declared, with recovery?
- **A11y**: focus, landmarks, live regions, keyboard and pedals, never colour alone.
- **Responsive**: phone to desktop without sideways scrolling or hidden content; knob sizes hold.
- **Actor fit**: right density, knob, copy and safeguards for who uses it.
- **Build**: can an agent build it from the listed regions, component ids and controllers alone?
- **Research**: does it cover the page type in [`research/comparable-apps.md`](../research/comparable-apps.md) §3 (and the §2 states it implies) while dropping what §5 says to avoid?

### Scores before fixes

| Archetype | Job | Merge | States | A11y | Responsive | Actor fit | Build | Research | Total /40 |
|---|---|---|---|---|---|---|---|---|---|
| Learner home | 5 | 4 | 5 | 4 | 5 | 5 | 5 | 5 | 38 |
| Trainer start | 5 | 4 | 5 | 5 | 4 | 4 | 4 | 5 | 36 |
| Try: Question and feedback | 5 | 5 | 5 | 5 | 4 | 5 | 4 | 5 | 38 |
| Try result | 5 | 5 | 5 | 4 | 4 | 5 | 5 | 5 | 38 |
| History | 5 | 4 | 5 | 4 | 5 | 5 | 5 | 4 | 37 |
| Statistics | 5 | 4 | 4 | 4 | 4 | 5 | 5 | 5 | 36 |
| Skill map | 4 | 4 | 4 | 4 | 2 | 5 | 4 | 5 | 32 |
| Settings | 3 | 4 | 5 | 4 | 3 | 5 | 4 | 5 | 33 |
| Class roster (+ Results table) | 5 | 4 | 5 | 4 | 4 | 5 | 5 | 5 | 37 |
| Student detail | 3 | 2 | 4 | 4 | 3 | 5 | 4 | 4 | 29 |
| Assignment builder | 5 | 5 | 5 | 4 | 4 | 5 | 5 | 5 | 38 |
| Sign-in | 5 | 5 | 4 | 4 | 5 | 4 | 5 | 4 | 36 |
| Onboarding (+ Placement) | 5 | 5 | 4 | 4 | 5 | 4 | 4 | 5 | 36 |
| Permission prompt | 4 | 2 | 5 | 5 | 5 | 5 | 2 | 5 | 33 |
| System state | 5 | 5 | 4 | 4 | 5 | 5 | 5 | 4 | 37 |

### Weakest, and what was fixed

1. **Student detail (29).** Its primary action had no basis in the blueprint, and its tabs read as three new mini-pages overlapping History, Attempt detail and Statistics. *Fixed:* the main region now says it builds nothing new (Attempts reuse History's rows and open `try-result` › Attempt detail; Statistics reuses the statistics panels read-only, without the practice button; the selected tab lives in the URL; panels stack below `md`). The primary action is "Assign practice", which opens the assignment builder with the student as recipient, matching how the surveyed teacher tools assign (SRF, EarMaster). Now Job 4, Merge 4, Responsive 4: **33**.
2. **Skill map (32).** Nothing said how a grade-by-skill map behaves on a phone, the classic place for sideways scrolling or pinch-zoom. *Fixed:* from `md` the groups sit as grade columns; below `md` each group is an ordered list read top to bottom, every node is a link to its Trainer start with its state in words, and no node needs dragging or zooming. Responsive 4: **34**.
3. **Permission prompt (33).** The base archetype ran no permission controller and named no check components, so it could not be built without picking a variant, and the mic and MIDI variants duplicated each other (Merge 2, Build 2). *Fixed:* the microphone is the base (its controller `mic-permission`, the mic chip, level and pitch meters, too-quiet, blocked by parental controls, calibration-failed, a link to Settings › Microphone); MIDI is the one variant with its own h1, states and `midi-connection`. Merge 4, Build 5: **38**.
4. **Settings (33).** Six panels in one long column with no primary action and no way for Trainer start or the permission prompt to send the learner to the right panel. *Fixed:* each panel head is an `h2` with a deep-link id (`#display`, `#answering`, `#midi`, `#microphone`, `#sound`, `#practice-goal`). "No primary action; each control saves on change" stays deliberate (autosave, per the blueprint). Job 4, Responsive 4: **35**.
5. **Trainer start Junior variant** had drifted from its blueprint (it added a grown-up gate that the blueprint puts on settings only). *Fixed:* it now follows the blueprint (at most four Levels, Buttons preselected, Options collapsed, Level fixes tempo and clef) and shows a permission card only if the learner picks MIDI or Microphone. Actor fit 5: **37**.

### Scores after fixes

| Archetype | Total /40 |
|---|---|
| Learner home | 38 |
| Trainer start | 37 |
| Try: Question and feedback | 38 |
| Try result | 38 |
| History | 37 |
| Statistics | 36 |
| Skill map | 34 |
| Settings | 35 |
| Class roster | 37 |
| Student detail | 33 |
| Assignment builder | 38 |
| Sign-in | 36 |
| Onboarding | 36 |
| Permission prompt | 38 |
| System state | 37 |

### Still open

- **Stand reading distance** is the owner's working range, not a measured one ([stand-and-junior-conditions.md](../research/stand-and-junior-conditions.md) §7); the Stand Try's fit-without-scrolling rule needs a usability check with real instruments.
- **Share progress report** (Tenuto, comparable-apps §2) has no page; the owner did not take it (G-19, brief › Coverage additions).
- **Phase 6 archetypes** score, on the same eight axes (Job, Merge, States, A11y, Responsive, Actor fit, Build, Research): Assignment detail 5·5·5·4·5·5·5·4 = **38**; Review mistakes 5·4·4·5·4·5·4·5 = **36**; Account and privacy 4·4·5·4·5·5·4·4 = **35**; About 4·5·3·4·5·4·5·4 = **34**; Print report 4·4·3·4·4·5·4·5 = **33**. The two weakest share one gap: they declare few states because they are static, so a print that loses notation contrast or an about page whose licence link is unreachable offline has no stated fallback yet.
- **Teacher pages on a phone** are specified (side nav in a sheet, aside after main) but no blueprint shows a teacher roster below `md`; the results table's many columns are the riskiest part.
- **Count-in as an overlay** (SRF) is deliberately not a structure: Music Notes keeps count-in inside the Question's answer part, because the Try forbids overlays.

## Rules for agents

1. **Pick an archetype first, then a variant.** Match the page's job to one archetype id, then to a variant whose "use when" fits (an input route, a knob, a read-only view). The variant sets only what differs and inherits the rest.
2. **Use the anatomy as-is.** `.mn-skip-link` → `.mn-app-bar` (or `.mn-try-bar`) → `main.mn-page#main` → `.mn-page__head` → `.mn-page__feedback` → `.mn-page__main` → optional `.mn-workspace__aside` / `.mn-tray` → optional `.mn-side-nav` / `.mn-bottom-nav`. The five required regions always render; the feedback slot always renders, empty.
3. **Fill each region from the archetype** with the listed component ids and their `mn-*` classes; no page-specific CSS.
4. **Name the one primary action** and place it where the archetype says.
5. **Declare and build every state** the archetype lists; loading keeps the layout; errors give one recovery; Try problems stay in the Question status.
6. **Wire the listed controllers** from `components/controllers.json`; a structure that declares `offline` runs `connectivity`; one that declares a `-confirm` or `-unsaved` state runs `modal-dialog` or `leave-guard`.
7. **Set size and density by actor**: learner pages honour Junior and Stand where the archetype says; teacher pages set `data-density="compact"`.
8. **Follow the conventions** above; they override any habit a page is copying.
