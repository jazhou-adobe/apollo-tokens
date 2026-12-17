# Print foundation

Teachers print a student's report or the class results for a meeting; learners print a Try result or an Attempt to take to a lesson (research §1: EarMaster's "export to print"). Paper is the proof the design language is named after, so a printed page is plain: white stock, key-black ink, the music at full contrast, nothing that only makes sense on a screen.

The rules live in the `@media print` block at the end of [`preview/music-notes-components.css`](../preview/music-notes-components.css); the staff's own print rule (no plate tint, staff lines and notes in ink) is in [`preview/domain/music.css`](../preview/domain/music.css).

## What prints

| Page | Prints |
|---|---|
| Try result | Print header, grade, score and time in words, the per-Question breakdown with the right answers, the plate of each wrong Question |
| Attempt detail | Print header, the Attempt's Questions with answers, notation at full contrast |
| Teacher results table | Print header, the table with its caption and column units; every row, the header row repeated on each sheet |
| Student report (P-08) | Print header, assignments with status in words, Statistics tables (the tables behind each chart print; the charts print only when their marker shapes and dashes carry the series) |

## The page

- **White page, ink at full contrast.** Under `@media print` the colour roles map to the system colours `Canvas` and `CanvasText` under `color-scheme: light`, in every theme and world, Dark included. The rule uses `!important` so it wins from the components layer over the unlayered themes and world skins.
- **Notation at full contrast.** `score`, `score-foreground` and `staff-line` print as `Canvas` and `CanvasText`: the plate loses its tint, the staff lines and noteheads are ink. Bravura stays the music font; staff size stays the learner's.
- **State keeps its shape.** Result marks keep their ✓/✗ icons and words, selected rows their tick, badges their icon and word; fills drop to an ink outline. A printed page in greyscale reads the same as on screen.
- **No depth, motion or texture.** Shadows, animations, transitions and background images are off; a world's card grain and the crop marks stay on screen.

## What never prints

Skip link, app bar, side nav, bottom nav, Try bar, breadcrumbs, footer, banner, trays (including the bulk tray), toasts, tooltips, popovers, menus, the search clear button, combobox toggles, the table select column, and anything marked `data-print="hide"` (the Print button itself).

## Markup hooks

| Hook | Use |
|---|---|
| [`.mn-print-header`](../components/data-display.md#print-header--mn-print-header) | Hidden on screen. Prints first: what (`.mn-print-header__title`), whose and when (`.mn-print-header__meta`), over an ink rule |
| `data-print="hide"` | Drops any element from print |
| `data-print="keep"` | Keeps an element on one sheet (`break-inside: avoid`); table rows, cards, panels and alerts already do |

## Links and tables

- Links that leave Music Notes print their address after the words: "the SMuFL standard (https://www.smufl.org/)". In-app links print as words only.
- Wide tables lay flat (no scroll box); the header row repeats on every sheet; rows never split across sheets.

## Accessibility

- A print action is a button labelled with what prints ("Print this report"), never an icon alone; it opens the browser's dialog and adds nothing else.
- Printing is never offered on a Try screen; under Stand and Junior it behaves the same.
- The print header names the learner by first name under Junior and never names another learner on a learner's report.
