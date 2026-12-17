# Teacher widgets

The teacher's tools: the **class switcher**, the **roster**, a **student summary** for the student detail page, the **assignment builder** with **assignment rows** and a **share code**, and the **results table**. Every teacher region sets `data-density="compact"`; targets stay at or above 24 CSS px (`control-size-sm`). Teachers see the work each student did; **students are never ranked against each other**.

Shared rules:

- **No ranking.** No leaderboards, positions, "top students", medals, or default sorting by grade, accuracy or practice time. Lists sort by name (default), last active or assignment status. A teacher may filter ("Not started"), never order students best-to-worst.
- **Private by default.** A student's results are visible to their teachers and themselves only; nothing in a student view shows another student.
- **Neutral status words.** "Not started", "In progress", "Done", "Past due date". Never "late!", "failing", "behind".
- Data in tables with tabular numerals; illustrative data labelled "(example data)"; teacher pages use Light or Dark with compact density, never Junior or Stand.

## Class switcher — `.mn-class-switcher`

Chooses the class in the teacher app bar: an [`mn-menu`](overlays.md#menu--mn-menu) button showing "Class 4B · 14 students", items as `menuitemradio` (check icon and bold name on the current class), then "New class…" and "Manage classes". One class still renders as a menu so "New class…" is reachable. **Accepts**: buttons, keyboard (APG Menu Button).

## Roster — `.mn-roster`

The class list.

- Anatomy: `.mn-roster__toolbar` (search, filter chips "Not started · In progress · Done · Past due date", "Add students" with the share code), then an `mn-table` with one row per student: `.mn-roster__student` (`mn-avatar` initials and name, links to the student detail), `.mn-roster__activity` ("Last practised Tuesday", "3 days this week"), `.mn-roster__assignment` (status of the current assignment as an `mn-badge` with words and "2 of 3 Tries"), and a row menu ("More actions for Maya": Message, Move to another class, Remove from class…).
- Sort: name (default), last active, assignment status. The table never offers sort by grade or accuracy.
- Tokens: compact `density-row-height`, `surface-card`, `border`, `muted` header; badges as in [data-display.md](data-display.md#badge--mn-badge).
- States: populated; filtered to nothing ("No students match 'Not started'. Clear filters."); empty (an `mn-empty-state` with the class code); loading (skeleton rows); error (alert).
- **Never colour alone**: status words and icons on every badge.

## Student summary — `.mn-student-summary`

The head of a student detail page.

- Anatomy: `.mn-student-summary__name` (avatar and name as the `h1`, class), `.mn-student-summary__activity` (an `mn-practice-week` in read-only form plus "42 minutes this week"), `.mn-student-summary__focus` (the student's own Trainers at a glance: one line per Trainer with Level and best grade, and "Worth a review" items from their skill map with a `highlight` fill behind the words and a key-black arrow), `.mn-student-summary__note` (the teacher's private note, an `mn-textarea`, "Only you can see this").
- Comparisons are with the student's own past only ("Intervals best: B in March, A now").
- Tokens: `surface-panel`, `border`, `foreground`, `highlight` (review items only).

## Assignment builder — `.mn-assignment-builder`

Set practice for a class or chosen students.

- Anatomy, in order (a form panel with a sticky summary tray):
  1. `.mn-assignment-builder__trainer`: Trainer choice (an `mn-select` or chips: "Intervals").
  2. `.mn-assignment-builder__level`: an `mn-level-picker` with each Level's description, or "Custom set" (for Trainers that allow it: clefs, note range, Interval names, Keys, Terms by grade; each a chip group).
  3. `.mn-assignment-builder__settings`: Tries required (an `mn-number-stepper`, 1–10), pass mark as a grade ("At least grade B", optional), timing ("Timing counts toward the grade" switch, off by default), input routes allowed (checkboxes; buttons is always allowed).
  4. `.mn-assignment-builder__recipients`: "Whole class" or chosen students (checkbox list in a sheet: "Choose students").
  5. `.mn-assignment-builder__due`: due date (optional) with the note "Students can still practise after the date".
  6. `.mn-assignment-builder__summary`: a `mn-tray` docked to the bottom with the assignment in one sentence ("Intervals, Level 2, 3 Tries, at least B, due Friday 21 Nov, for 14 students") and `.mn-assignment-builder__actions` ("Save draft", primary "Send assignment").
- A live preview: one sample Question plate from the chosen Level, labelled "(example Question)".
- States: new, editing, invalid (inline field errors: "Choose at least one Level or a custom set"), sending (`aria-busy`), sent (toast "Assignment sent to 14 students." with Undo), failed (alert; nothing sent).
- **Accepts**: buttons, keyboard. No drag-and-drop ordering.

## Assignment row — `.mn-assignment-row`

One assignment in a list (teacher's assignments, a student's detail, and the learner's home).

- Anatomy: `.mn-assignment-row__title` ("Intervals · Level 2 · 3 Tries"), `.mn-assignment-row__due` ("Due Fri 21 Nov" or "No due date"), `.mn-assignment-row__progress` (teacher: "9 of 14 students done" as an `mn-progress`; learner: "2 of 3 Tries"), `.mn-assignment-row__status` (`mn-badge`: "Draft" outline, "Sent" info, "Done" success, "Past due date" warning on teacher pages; learners see "Due Friday" and never "late").
- Built on `mn-list-row`; whole row opens the assignment's results.

## Share code — `.mn-share-code`

How students join a class or open an assignment.

- Anatomy: `.mn-share-code__code` (six letters in `code` type, spaced for reading aloud: "KXP RMV"; also a link), `.mn-share-code__copy` (an icon button "Copy class code" with status "Copied" in words).
- Codes avoid confusable letters (no I, L, O, 0, 1).

## Results table — `.mn-results-table`

Results for one assignment or one class across assignments.

- Anatomy: `.mn-results-table__filter` (Trainer, assignment, date range, student status), an `mn-table` with students as rows (alphabetical) and assignments or Tries as columns, each `.mn-results-table__cell` showing the best grade (`mn-grade` in `numeral-md`), "2 of 3 Tries" and a status word; cells open the student's Attempts (`.mn-results-table__drill`, a link); and `.mn-results-table__export` ("Download CSV", "Print").
- Column summaries show counts of statuses ("9 done · 3 in progress · 2 not started"), never a class average ranked against students.
- A cell for a not-started assignment says "Not started" in words; empty cells never imply failure.
- Sort: student name, or status per column. No sort by grade.
- Tokens: compact density, `surface-card`, `border`, `muted` header, `foreground` for grades (no grade colours).
- Accessibility: column headers `scope="col"`, student names `scope="row"`, the table in a focusable scroll region on narrow screens.

## Agent recipe

1. Wrap teacher pages in `data-density="compact"`; never Junior or Stand.
2. Roster → student detail → assignment builder → results; one class at a time through `mn-class-switcher`.
3. Sort by name or status only; never rank students.
4. State due dates and statuses in neutral words; learners never see "late".
5. Every table has loading, empty and error states, and CSV export where results are shown.
