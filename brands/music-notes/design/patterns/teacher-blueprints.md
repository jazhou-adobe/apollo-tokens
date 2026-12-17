# Teacher blueprints

Teacher pages. Every teacher region sets `data-density="compact"` on the page and uses Light or Dark; teacher pages never use Junior or Stand. Shared regions: `mn-skip-link`; `mn-app-bar` marked "Teacher" with `mn-class-switcher` and `mn-account-menu`; `mn-side-nav` (Classes, Students, Assignments, Results; a `start` `mn-sheet` below `lg`); one `mn-page` with `mn-page__title` and `mn-page__feedback`. **No page ranks students** ([teacher-widgets.md](../components/teacher-widgets.md)).

One layout class is defined here because only these blueprints use it:

## Workspace — `.mn-workspace`

The two-region teacher layout beside the side nav: `.mn-workspace__main` (the table or form) and `.mn-workspace__aside` (context: the selected student's summary, the assignment preview). From `lg` they sit side by side within `content-max`, the aside at `sidebar-width`; below `lg` the aside follows the main region. Gap `density-gap` (compact).

---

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
- Copy compares the student with their own past only.

## Assignment builder

- Regions: `mn-breadcrumbs` (Assignments › New); `mn-workspace__main` with `mn-assignment-builder` (`__trainer`, `__level`, `__settings`, `__recipients`, `__due`); `mn-workspace__aside` with an example Question (`mn-staff` labelled "(example Question)"); `mn-assignment-builder__summary` tray docked to the bottom with `__actions`.
- Components: `mn-assignment-builder`, `mn-select`, `mn-chip-group`, `mn-chip`, `mn-level-picker`, `mn-number-stepper`, `mn-switch`, `mn-checkbox`, `mn-sheet` (choose students), `mn-input` (date), `mn-field`, `mn-staff`, `mn-tray`, `mn-button`, `mn-toast`, `mn-alert`.
- States: new; editing a draft; invalid (field errors naming the fix); sending (`aria-busy`); sent (toast with Undo; returns to the roster); failed (alert; nothing sent); editing a sent assignment ("Changes apply to Tries from now on. Finished Tries keep their grades.").

## Results

- Regions: `mn-page__head` with `mn-results-table__export`; `mn-results-table` (`__filter`, table with `__cell` and `__drill`); column status counts.
- Components: `mn-results-table`, `mn-table`, `mn-grade`, `mn-badge`, `mn-chip-group`, `mn-select`, `mn-button`, `mn-empty-state`, `mn-skeleton`.
- States: no assignments ("No assignments yet." with "New assignment"); loading; error; export preparing (`aria-busy` on the button).

## Density

`data-density="compact"` lowers `density-inset`, `density-gap`, `density-row-height` and `type-body-size`; `control-size-sm` stays at or above 24 CSS px. Notation in teacher previews keeps base `staff-space`.
