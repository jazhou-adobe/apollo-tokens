# Music Notes — coverage gaps (Phase 6)

**Status: proposal for the owner to confirm. Nothing here is built yet.** Each row below needs a yes, no or later before work starts.

Baseline: `brief.md` (it wins on any conflict); `research/comparable-apps.md` §2 (component inventory) and §3 (page structures); the sibling app `music-notes` (README trainer list: tenor clef, intervals, signatures, terms, note speed, rhythm error detective, rhythm reader, cello fingerboard map, scan drill, look-ahead reader, pattern spotter, inner hearing, sight-reading); the component lists of GOV.UK, Carbon and Atlassian as the normal website/app checklist. Existing truth: the Class index in `agent-contract/screen-generation-rules.md`, `components/*.md`, `patterns/*-blueprints.md`.

The studio review (`research/design-studio-review.md`, "System overall") asks for subtraction before more catalogue. So this list proposes few new components, prefers extending an existing one, and section 5 lists what it deliberately leaves out.

---

## 1. What exists

89 components in 10 family docs, plus 5 layout classes owned by blueprints (94 root classes in the Class index).

| Family doc | # | Components (`mn-` omitted) |
|---|---|---|
| containers-and-primitives | 13 | card, crop-marks, register-mark, panel, shelf, tray, button, icon-button, icon, alert, divider, spinner, visually-hidden |
| inputs | 12 | field, input, textarea, select, checkbox, radio, switch, chip-group, chip, slider, number-stepper, kbd |
| navigation-and-chrome | 10 | page, app-bar, side-nav, bottom-nav, try-bar, breadcrumbs, link, skip-link, tabs, account-menu |
| overlays | 7 | dialog, sheet, menu, popover, tooltip, toast-region, toast |
| data-display | 11 | table, list-row, badge, progress, numeral, stat, legend, disclosure, avatar, skeleton, empty-state |
| notation-widgets | 5 | staff (`--grand`, `--rhythm`, `--selectable`), cursor, highlight, note-mark, score-scroll |
| answer-widgets | 4 | keypad (`--letters`, `--accidentals`, `--interval-size`, `--interval-number`, `--keys`, `--time-class`, `--choices`, `--verdict`), piano, feedback, shortcut-hints |
| audio-input-widgets | 10 | input-source, permission-card, midi-status, mic-chip, level-meter, pitch-meter, calibration, metronome, count-in, tap-pad |
| progress-widgets | 10 | level-picker, trainer-tile, try-progress, grade, try-result, attempt-row, practice-week, milestone, skill-map, chart (`--line`, `--bar`) |
| teacher-widgets | 7 | class-switcher, roster, student-summary, assignment-builder, assignment-row, share-code, results-table |
| patterns (layout) | 5 | tile-grid, question (learner); system-state, onboarding-steps (system); workspace (teacher) |

Blueprints: learner 9 (Home, Trainer start, Try: Question, Try: feedback, Try result, History, Statistics, Skill map, Settings); teacher 4 (Class roster, Student detail, Assignment builder, Results); system 8 (Sign-in, Onboarding and placement, Permission prompts, Empty, Loading, Offline, Error, Not found).

## 2. Coverage check

### 2a. Research §2 component inventory (26 rows)

| Research row | Covered by | Gap |
|---|---|---|
| Notation staff / bar renderer | staff, note-mark, cursor, highlight | Long excerpts (8–16 bars, 2–4 lines) at Stand size have no paged view → G-06 |
| Answer keypad | keypad (8 variants), kbd | — |
| On-screen piano | piano | — |
| Input source picker and status | input-source, midi-status, mic-chip | — |
| Mic level / pitch readout | level-meter, pitch-meter | — |
| Tuner / intonation indicator | pitch-meter | Starting-pitch button (SRF tuning fork) → G-01; per-note intonation mark → G-05 |
| Metronome and count-in | metronome (incl. click pattern), count-in | — |
| Tap-rhythm pad | tap-pad | — |
| Play cursor, scrolling or waiting score | score-scroll (Wait mode, mask) | — |
| Feedback per note or Question | note-mark, feedback | Intonation (flat/sharp) has no `data-result` → G-05 |
| Hint affordance | `hint` states on staff, piano, note-mark, feedback; `H` shortcut | No control that offers a hint and says what it costs → G-08 |
| Practice toggles panel | Trainer start "Options" disclosure | — |
| Level picker | level-picker | — |
| Try progress / question counter | try-progress (count, timed run, timer) | — |
| Result summary with grade | try-result, grade | — |
| Mistake review / annotated score / piano roll | try-result breakdown plates, note-mark, ghost | Expected-vs-played roll → G-20 (could) |
| Practice calendar / streak | practice-week | — |
| Progress chart | chart | — |
| Skill map / curriculum path | skill-map | "Theory card per node" is referenced by progress-widgets but has no class → G-07 |
| Placement test | Onboarding blueprint (reuses Question) | — |
| Teacher roster | roster | Bulk selection → G-12 |
| Assignment builder | assignment-builder | SRF strictness levels: a chip-group setting, no new component |
| Results table / export | results-table (CSV) | Print → G-13 |
| Share progress report | — | G-19 |
| Permission pre-prompt | permission-card | — |
| Latency calibration | calibration | — |
| Celebration (rare) | milestone | — |

### 2b. Generic website / app checklist (GOV.UK, Carbon, Atlassian)

| Item | Status |
|---|---|
| Accordion | Covered by `disclosure` |
| Stepper / wizard | Covered by `onboarding-steps`, `try-progress` |
| Tabs, breadcrumbs, skip link, side nav, bottom nav | Covered |
| Avatar, badge/tag, empty state, skeleton, spinner, tooltip, popover, menu, dialog, sheet, toast, alert | Covered |
| Date picker | **Gap** G-10: assignment due date and History / results date ranges use an unspecified `input` |
| Combobox / autocomplete | **Gap** G-15: choosing recipients from a large class, many classes in class-switcher |
| Search | **Gap** G-16: roster toolbar and results filter say "search" but no spec (clear, result count, no-match) |
| Pagination / load more | **Gap** G-17: History "Show earlier Attempts" and long results tables have no shared pattern |
| Error summary | **Gap** G-04: multi-field forms (assignment builder, sign-in, onboarding) have inline errors only |
| Banner (app-wide notice) | **Gap** G-18: offline is page-level `alert`; no slot for "New version ready, reload" or service notices |
| Footer | **Gap** G-09: navigation-and-chrome names a `footer` landmark but defines no component; nowhere to link privacy, licences (Bravura, SIL OFL), accessibility statement |
| Data table: sort, filter, caption, scroll | Covered (`table`, chips) |
| Data table: row selection, bulk actions | **Gap** G-12 |
| Print styles | **Gap** G-13: EarMaster-style print of results; learners printing a Try result for a lesson |
| File upload | **Gap** G-21 (could): CSV roster import |
| Cookie / storage consent | Owner question Q4 |
| Notifications centre | Not proposed (section 5) |
| Rich text editor | Not proposed (section 5) |
| Video player | Not proposed (section 5) |

### 2c. Music-specific checklist

| Item | Status |
|---|---|
| Audio playback of a Question / note playback control | **Gap** G-01. `feedback` has a "Replay" button and `score-scroll` has passage controls, but nothing plays a single plate, a starting pitch or a tonic chord. Sibling trainers that need it: rhythm error detective (rhythm played after a count-in, replay counted in pace), inner hearing (tonic chord, 30-second silent read with "Play it now", then playback). |
| Instrument / transposition picker | **Gap** G-03. Onboarding's instrument chips set clefs only. Mic and MIDI compare a heard pitch with a written note, so any instrument that does not sound as written (guitar sounds an octave lower; B♭ and F instruments) is marked wrong. |
| Clef / range settings | Clef: covered (chip-group on Trainer start). Range: **Gap** G-11 (MuseScore "Range"; Playground's play-lowest-and-highest-key detection; MIDI keyboard size). |
| Ear-training answer widgets | keypad `--choices` / `--verdict` and `staff--selectable` already answer the sibling's aural Trainers (inner hearing, rhythm error detective). Pure ear training (name an Interval by ear) is outside the brief → Q1. |
| Metronome settings | Covered (tempo stepper, click pattern, mute). |
| Practice timer / log | Practice minutes come from Tries only. Logging instrument practice outside Trainers → G-22 (could), Q2. |
| Sheet music viewer pagination | **Gap** G-06: scan drill and pattern spotter excerpts at Stand's doubled `staff-space` cannot fit one plate; turning pages by pedal is undefined. |
| Marking a span on the staff | **Gap** G-14: pattern spotter marks runs, arpeggios and sequences across several notes; `staff--selectable` selects single notes or bars only. |
| String fingerboard | **Gap** G-02: the sibling's cello fingerboard map (positions, strings, fingers, extensions, thumb position) has no widget. |
| Teacher comment / annotation on an Attempt | **Gap** G-23: `student-summary__note` is private to the teacher; nothing lets the teacher mark a bar on an Attempt and leave a comment the learner sees. |
| Grown-up gate for Junior | **Gap** G-24: settings and permission copy say "Ask a grown-up" with no mechanism. |

## 3. Missing components, prioritised

Priority: **must** (a sibling Trainer or a brief rule can't be met without it), **should** (a research or checklist row is uncovered and teachers or learners will hit it), **could** (nice; build only on request). Effort: S (spec + CSS on an existing pattern), M (new widget with states and controller), L (new rendering or domain model).

| id | Name | Why it's needed | Family doc | Priority | Effort |
|---|---|---|---|---|---|
| G-01 `playback` | Question playback | Plays a plate, starting pitch or tonic chord; states `loading` / `ready` / `reading` (countdown + "Play it now") / `playing` (bar shaded by `cursor`) / `ended`; Replay with count; Space and pedal. Sibling rhythm error detective and inner hearing; research §2 "Tuner" (SRF starting pitch); `feedback` "Replay" needs a target | audio-input-widgets (new "Sound out" section) | must | M |
| G-02 `fingerboard` | String fingerboard | Strings, positions, fingers, extensions; display and answer (pick a stop) with ✓/✗ marks. Sibling cello fingerboard map; brief audience "instrument learners", onboarding lists violin, cello, guitar | answer-widgets | must | L |
| G-03 `instrument-picker` | Instrument profile | Instrument, default clefs, written-vs-sounding transposition stated in words, playable range. Mic/MIDI correctness (2c); research §3 Onboarding "instrument"; brief inputs list mic and MIDI | inputs | must | M |
| G-05 note-mark `flat` / `sharp` | Intonation mark (extension) | Per-note "12 cents sharp" with a glyph and words, not colour. Research §2 "Feedback per note: intonation" (SRF); mic route in brief | notation-widgets | should | S |
| G-06 `score-pages` | Paged score | Multi-system excerpt shown a page at a time, pedal / arrow page turns, "Page 2 of 3", phrase-aligned breaks. Sibling scan drill and pattern spotter; brief Stand rule (≥ 2 × `staff-space`); research §4 (UKAAF fewer bars per line; forScore pedals) | notation-widgets | should | M |
| G-14 staff `span` selection | Span marking (extension of `staff--selectable`) | Mark a run of notes with a bracket from first to last note; keyboard: Shift+arrows extend; marks read as "Bars 2–3, notes 1–5: scale". Sibling pattern spotter | notation-widgets | should | M |
| G-07 `theory-card` | Theory card | One-screen explanation of a skill with a small plate; on Trainer start and skill-map nodes. Research §2 skill map "theory card per node" (CET, AMEB); progress-widgets already points to it | progress-widgets | should | S |
| G-08 `hint` | Hint control | Offers the Level's hint (landmark note, note names) with `off` / `available` / `shown` and states whether it affects the grade. Research §2 "Hint affordance"; §5 "hints fade out" | answer-widgets | should | S |
| G-04 `error-summary` | Error summary | Linked list of field errors at the top of a form on submit, focus moved to it. GOV.UK pattern; assignment builder, sign-in, onboarding | inputs | should | S |
| G-09 `footer` | Footer | Privacy, licences, accessibility statement, help; not on Try screens. Landmark named in navigation-and-chrome; Bravura licence; children's privacy | navigation-and-chrome | should | S |
| G-10 `date-field` | Date field and range | Due date; History and results date range; "Due Fri 14 Mar" in words; native picker underneath. Teacher blueprints, History blueprint | inputs | should | S |
| G-11 `range-picker` | Note range | Lowest and highest note on a small staff, or "Play your lowest and highest key" with MIDI. Research §1 MuseScore Range, Playground key detection | inputs | should | M |
| G-12 table selection | Row selection and bulk bar (extension) | Select students → assign, move class, remove; a `tray` shows "3 selected". Research §2 roster; Carbon/Atlassian tables | data-display | should | M |
| G-13 print | Print styles (foundation) | Try result, Attempt detail, results table and student report print on white with notation at full contrast. Research §1 EarMaster "export to print" | new `foundations/print.md` + rules in data-display | should | M |
| G-23 `attempt-comment` | Teacher comment on an Attempt | Teacher marks a bar (`highlight` + ink mark) and writes one comment; learner sees it on the Attempt and Home. Research §2 roster / results drill-down; brief teacher audience; student-summary note is private only | teacher-widgets | should | M |
| G-24 `grown-up-gate` | Grown-up check | Gate before mic/MIDI setup, external links and data deletion under Junior; never a maths puzzle shown as a game. Brief Junior audience; research §4 (parental-controls block, IDC exit patterns) | overlays | should | S |
| G-15 `combobox` | Combobox | Type-ahead pick from long lists (students, classes, instrument "Other"). APG Combobox | inputs | could | M |
| G-16 search (input variant) | Search field | Clear button, live count "4 students", no-match line. Roster toolbar | inputs | could | S |
| G-17 load-more | Load more / pagination | One rule for History and long results: "Show 20 earlier" with count, focus kept | data-display | could | S |
| G-18 `banner` | App banner | Page-wide, user-dismissed notice (new version, sync problem); never timed, never mid-Try | containers-and-primitives | could | S |
| G-19 `report-share` | Share progress report | Learner (or parent) sends a summary to a teacher without a class; `ready` / `sent`. Research §2 "Share progress report" (Tenuto) | progress-widgets | could | S |
| G-20 `performance-roll` | Expected-vs-played roll | Outline vs fill per note with timing and intonation, beside the staff. Research §2 "Mistake review / piano roll" (SRF) | notation-widgets | could | L |
| G-21 file upload | CSV roster import | Teacher adds a class from a file; preview, errors per row | inputs | could | M |
| G-22 `practice-log` | Practice log | Log instrument practice minutes outside Trainers; feeds practice-week. Brief "practice time"; research §5 session goal in minutes | progress-widgets | could | M |

Counts: 3 must, 13 should, 8 could (24 rows; 5 extend an existing component or foundation rather than add one: G-05, G-12, G-13, G-14, G-16).

## 4. Missing page structures

### From research §3 not covered by a blueprint

| Research page | Status | Proposal | Priority | Effort |
|---|---|---|---|---|
| Feedback / review ("Review each wrong Question") | Try result lists wrong Questions as small plates; no step-through | **P-01 Review mistakes**: one wrong Question at a time with the right answer, the fact, Replay, "Practise these" | should | M |
| Count-in / get-ready overlay | Covered inline (`count-in` in the Question); the brief bans overlays mid-Try | — | — | — |
| All other §3 rows (home, Trainer start, Question, results, History, Statistics, skill map, settings, permission, onboarding/placement, teacher class view, assignment builder, system states) | Covered | — | — | — |

### From the app's own navigation and the normal checklist

| id | Page | Why | Priority | Effort |
|---|---|---|---|---|
| P-02 | Teacher: Classes (list, create, edit; per-class Levels and allowed routes) | `side-nav` links "Classes" to nothing; research §1 SRF limits Levels per class | must | M |
| P-03 | Teacher: Assignments (list by class: draft, open, past due date, closed) | `side-nav` links "Assignments" to nothing; builder has no index to return to | must | S |
| P-04 | Teacher: Students (all classes) | `side-nav` links "Students" to nothing | should | S |
| P-05 | Learner: assignment detail | Due date, Tries done of required, pass mark, teacher's comment (G-23); Home shelf only lists rows | should | S |
| P-06 | Account and privacy | Profile, learners on a family account, export and delete data (needs G-24 under Junior) | should | M |
| P-07 | About, licences, privacy, accessibility statement | Footer targets (G-09); Bravura SIL OFL notice | should | S |
| P-08 | Print report (student or Try) | Uses G-13 | should | S |
| P-09 | Join a class (signed in) | Sign-in covers the code only when signed out | could | S |
| P-10 | Help: mic and MIDI troubleshooting | Research §1 Simply Piano and Playground help pages; permission card gives fix steps only inline | could | S |
| P-11 | Practice paper (exam-shaped Try across Trainers for a grade) | Research §1 Exam-prep takeaway (AMEB, ABRSM) | could | M |

## 5. Deliberately not proposed

| Item | Reason |
|---|---|
| Notifications centre, push reminders | Brief bans guilt notifications; assigned work already shows on Home |
| Leaderboards, class ranking, badges collection | Brief motivation rules; research §5 "Avoid" |
| Rich text editor | Teacher comments are one plain sentence; no authored content in the brief |
| Video player | No video content in the brief or research |
| Carousel, hero banners, marketing cards | Studio review asks for subtraction; the app has no marketing pages |
| Separate accordion, wizard, tag components | Covered by disclosure, onboarding-steps, badge |
| Teacher listens to recordings (SRF) | Needs stored audio of children; a privacy decision first (Q4) |

## 6. Owner questions

1. **Ear training**: stay with the brief's theory and sight-reading Trainers (aural checks like inner hearing only), or add name-it-by-ear Trainers? Affects whether G-01 needs a "play again slower" and keypad needs chord-quality variants.
2. **Practice outside Trainers**: should practice minutes include logged instrument practice (G-22), or only time in Tries?
3. **Instruments**: which instruments ship first? Decides G-02 scope (cello only, or violin, viola, double bass, guitar) and G-03's transposition list.
4. **Data and consent**: will any non-essential storage, analytics or audio upload exist? If yes, a consent banner and a children's-privacy pass join the must list; if no, P-07 states that plainly and no banner is built.
