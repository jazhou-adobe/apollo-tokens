# Teacher blueprints

Teacher pages. Every teacher region sets `data-density="compact"` on the page and uses Light or Dark; teacher pages never use Junior or Stand. Shared regions: `mn-skip-link`; `mn-app-bar` marked "Teacher" with `mn-class-switcher` and `mn-account-menu`; `mn-side-nav` (Classes, Students, Assignments, Results; a `start` `mn-sheet` below `lg`); one `mn-page` with `mn-page__title` and `mn-page__feedback`; the optional `mn-footer` after `main`. **No page ranks students** ([teacher-widgets.md](../components/teacher-widgets.md)).

One layout class is defined here because only these blueprints use it:

## Workspace — `.mn-workspace`

The two-region teacher layout beside the side nav: `.mn-workspace__main` (the table or form) and `.mn-workspace__aside` (context: the selected student's summary, the assignment preview). From `lg` they sit side by side within `content-max`, the aside at `sidebar-width`; below `lg` the aside follows the main region. Gap `density-gap` (compact).

---

## Classes

The teacher's classes: list, create, edit (coverage P-02; the side nav's "Classes"). Per-class Levels and allowed answer routes follow research §1 (SRF limits Levels per class).

- Regions: `mn-page__head` ("Classes", primary "New class"); a **lead** only when there is news ("Class 4B has 2 students waiting to join."); an `mn-table` of classes: name (links to the roster), students count, share code (`mn-share-code`), current assignment in words, row menu ("Edit class", "Archive class…"); below it, the **class form** in an `mn-sheet` (`end` from `md`, `bottom` below; the blueprint shows the sheet's panel inline, held to the reading measure like every editable form) for New and Edit: name (`mn-input`), year or group (optional), **Levels** per Trainer (an `mn-chip-group` per Trainer: "Intervals: Levels 1–3"), **Allowed answer routes** (`mn-checkbox` list; Buttons is always on and disabled with the reason "Buttons are always allowed"), Save / Cancel; invalid shows an `mn-error-summary` at the top of the sheet.
- Components: `mn-table`, `mn-share-code`, `mn-menu`, `mn-sheet`, `mn-field`, `mn-input`, `mn-chip-group`, `mn-chip`, `mn-checkbox`, `mn-error-summary`, `mn-button`, `mn-toast`, `mn-dialog` (archive), `mn-empty-state`, `mn-skeleton`, `mn-footer`.
- States: no classes ("No classes yet." with "New class"); loading; error; creating, saving (`aria-busy` on Save); saved (toast "Class 4B saved."); invalid ("Enter a class name." in the summary and beside the field); archive (`role="alertdialog"`: "Archive Class 4B? Students keep their own History; the class stops taking new Tries."); offline (read-only, New class disabled with the reason).
- Sort: class name (default) or year. Never by results.

## Assignments

Every assignment, by class (coverage P-03; the side nav's "Assignments"); the builder returns here.

- Regions: `mn-page__head` ("Assignments", class filter `mn-select` "Class 4B", primary "New assignment" to the builder); `mn-tabs` by status: **Drafts**, **Open**, **Past due date**, **Closed**, each with its count in the tab label ("Open (2)"); each panel a list of `mn-assignment-row`s (teacher audience): title, due date in words, "9 of 14 students done" as `mn-progress`, status badge; row menu ("Edit", "Close assignment", "Delete draft…").
- Components: `mn-select`, `mn-tabs`, `mn-assignment-row`, `mn-progress`, `mn-badge`, `mn-menu`, `mn-button`, `mn-empty-state`, `mn-skeleton`, `mn-toast`, `mn-dialog`, `mn-footer`.
- States: per tab empty ("No drafts." / "Nothing past its due date."); loading; error; closed ("Closed: students can still practise, but Tries no longer count."); offline (read-only).
- "Past due date" is a neutral status: still open for Tries, sorted by due date; never "late".

## Students

Every student across the teacher's classes (coverage P-04; the side nav's "Students").

- Regions: `mn-page__head` ("Students", total count); toolbar: `mn-search` ("Search students", live count "4 students", no-match line), class filter chips, assignment status chips; an `mn-table` with row selection (`.mn-table__select`): name and avatar (links to student detail), classes, last practised, current assignment status in words; the bulk `mn-tray` "3 selected" with "Assign…", "Move to class…", "Remove from class…".
- Components: `mn-search`, `mn-chip-group`, `mn-table`, `mn-checkbox`, `mn-avatar`, `mn-badge`, `mn-tray`, `mn-menu`, `mn-button`, `mn-empty-state`, `mn-skeleton`, `mn-dialog`, `mn-footer`.
- States: no students ("No students yet. Share a class code."); no match ("No students match 'Zo'. Clear the search."); loading; error; offline (read-only; selection disabled with the reason).
- Sort: name (default), last active, class. Never by grade or accuracy.

## Class roster

- Regions: `mn-page__head` ("Class 4B", student count, `mn-share-code` for joining); a **lead**: one finding sentence about the current assignment ("Week 3, Intervals Level 2: 9 of 14 have finished; 3 haven't started yet.", counts only, never names ranked) and one primary `mn-button` ("See the results"); then `mn-roster` (`mn-roster__toolbar`, table rows with `mn-roster__student`, `mn-roster__activity`, `mn-roster__assignment`, row `mn-menu`) at full width. No side box repeating the assignment: the lead states it once.
- Components: `mn-class-switcher`, `mn-share-code`, `mn-roster`, `mn-table`, `mn-avatar`, `mn-badge`, `mn-chip-group`, `mn-input`, `mn-menu`, `mn-button`, `mn-empty-state`, `mn-skeleton`, `mn-dialog` (remove student).
- States: no students (empty state with the class code); filtered to nothing; loading; error; offline ("You're offline. Showing the roster saved on this device; changes are paused."); remove student (`role="alertdialog"` naming the student: "Remove Maya from Class 4B? Her Attempts stay in her own History.").
- Sort: name (default), last active, assignment status. Never by grade or accuracy.

## Student detail

One student's work.

- Regions: `mn-breadcrumbs` (Class 4B › Maya); `mn-student-summary` (`__name`, `__activity` with a read-only `mn-practice-week`, `__focus`, `__note`); `mn-tabs`: **Assignments** (list of `mn-assignment-row` with the student's progress), **Attempts** (`mn-attempt-row` list; an Attempt opens the read-only Try result with every Question plate and `mn-note-mark`s), **Statistics** (the learner's `mn-chart`s, read-only).
- Components: `mn-breadcrumbs`, `mn-student-summary`, `mn-practice-week`, `mn-highlight` (review items), `mn-textarea`, `mn-tabs`, `mn-assignment-row`, `mn-attempt-row`, `mn-grade`, `mn-chart`, `mn-legend`, `mn-table`, `mn-empty-state`, `mn-skeleton`.
- States: no Attempts ("Maya hasn't started a Try yet."); loading; error; student left the class ("Maya left Class 4B on 3 Nov. Her past work is shown read-only.").
- An Attempt opened from the Attempts tab shows the read-only Try result with an `mn-attempt-comment` (edit) above the breakdown: the teacher marks one bar and writes one sentence for the student (coverage G-23); "Print" on the Attempt opens the [print report](system-blueprints.md#print-report).
- Copy compares the student with their own past only.

## Assignment builder

- Regions: `mn-breadcrumbs` (Assignments › New); `mn-workspace__main` with `mn-assignment-builder` (`__trainer`, `__level`, `__settings`, `__recipients`, `__due`); `mn-workspace__aside` with an example Question (`mn-staff` labelled "(example Question)"); `mn-assignment-builder__summary` tray docked to the bottom with `__actions`.
- Components: `mn-assignment-builder`, `mn-select`, `mn-chip-group`, `mn-chip`, `mn-level-picker`, `mn-number-stepper`, `mn-switch`, `mn-checkbox`, `mn-sheet` (choose students), `mn-input` (date), `mn-field`, `mn-staff`, `mn-tray`, `mn-button`, `mn-toast`, `mn-alert`.
- States: new; editing a draft; invalid (field errors naming the fix); sending (`aria-busy`); sent (toast with Undo; returns to the roster); failed (alert; nothing sent); editing a sent assignment ("Changes apply to Tries from now on. Finished Tries keep their grades.").

## Results

- Regions: `mn-page__head` with `mn-results-table__export`; `mn-results-table` (`__filter`, table with `__cell` and `__drill`); column status counts.
- Components: `mn-results-table`, `mn-table`, `mn-grade`, `mn-badge`, `mn-chip-group`, `mn-select`, `mn-date-field`, `mn-button`, `mn-empty-state`, `mn-skeleton`.
- "Print" opens the [print report](system-blueprints.md#print-report) for the class.
- States: no assignments ("No assignments yet." with "New assignment"); loading; error; export preparing (`aria-busy` on the button).

## Density

`data-density="compact"` lowers `density-inset`, `density-gap`, `density-row-height` and `type-body-size`; `control-size-sm` stays at or above 24 CSS px. Notation in teacher previews keeps base `staff-space`.
