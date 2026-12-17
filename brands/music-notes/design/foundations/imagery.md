# Imagery

Music Notes' imagery is the music: the staff, the keyboard, the marks a teacher makes. There are no photos and no mascots in the core product. This page covers what pictures may appear, emblems, avatars, alt text and placeholders.

## What may appear

| Kind | Where | Rule |
|---|---|---|
| Notation | Every plate | Bravura on `score`; the content, not decoration |
| On-screen piano | Answer area, settings, MIDI test | Flat engraved keys on `key-white` and `key-black`; no gloss, reflections or wood grain |
| Charts | Statistics, History, teacher results | SVG on tokens with markers, dashes or direct labels |
| Trainer emblems | Trainer tiles, skill map nodes, milestones | One engraved or cut-paper emblem per Trainer (see below) |
| Crop and register marks | Cropped cards, section openings | The core ornament ([design-language.md](design-language.md#crop-marks-and-register-marks)) |
| Avatars | Account menu, teacher roster | Initials only |
| Empty-state marks | Empty states | One small emblem; optional |

## Emblems: engraved or cut-paper only

Each Trainer has one emblem drawn from music itself: a tenor C clef for the Tenor clef Trainer, two stacked noteheads for Intervals, a key signature fragment for Key & time signatures, a fermata for Terms & signs, a crotchet-and-quavers figure for the rhythm Trainers.

- **Engraved** (core): key-black line work in `foreground` at `border-width-*`, built from Bravura glyphs or simple engraved strokes. One ink; `cursor` or `highlight` only when the emblem itself is showing "current" or "look here".
- **Cut-paper** (Junior and the Pop-up Score world): flat paper shapes with a crisp edge, filled with `surface-*` and `chart-1` … `chart-5`, outlined in `foreground`. Still a musical object, never a creature.
- An emblem sits beside the Trainer's name in words; it is never the only label. Decorative emblems are `aria-hidden`.

## Never

- **Mascots or characters**: no animals, monsters, smiling notes or instruments with faces, in any knob or world.
- **Photos of children** or of anyone. Music Notes never asks for, uploads or shows photos of learners.
- Stock music photography (hands on keys, concert halls), glossy 3D pianos, ink splats, sparkles.
- Trophies, medals, flames, gems, hearts, coins, crowns or other reward imagery.
- Exam-board logos (AMEB, ABRSM, Trinity) or any other brand mark. Grade labels are words ("AMEB Grade 3").
- Gradients, glow, grain or noise in the core.

## Avatars

- **Initials** on `surface-panel` with a ring from `chart-1` … `chart-5` chosen by a stable hash of the account ID; the ring tells people apart and means nothing else. Sizes `avatar-size-sm|md|lg`.
- Decorative beside the name (`aria-hidden`); the name is the accessible text. Children's avatars are never photos.

## Alt text

| Figure | Do | Don't |
|---|---|---|
| A Question plate | "Bass clef. Two notes: F on the 4th line, then A in the top space." (never the answer) | "A staff with notes." |
| A reviewed plate | "Bar 2: you played A, it was G. Bars 1, 3 and 4 right." | "Red and green notes." |
| Accuracy chart | "Intervals accuracy, Level 2: 60% in the first week of March, 85% in the last week (example data)." | "A line going up." |
| Practice week | "Practised on Monday, Wednesday and Thursday this week, 42 minutes in all." | "Three filled circles." |

Every chart also has a one-sentence finding and a data table.

## Placeholders

- **Loading**: hold the final shape (`chart-height`, a staff at the current `staff-space`) with a `muted` block and the words "Loading your History…". The pulse runs three times on `motion-pulse` and stops under reduced motion.
- **Not enough data**: a dashed panel saying what is missing and the next step: "Finish a Try at any Level to see Statistics here."
- **Sound loading**: "Loading piano sounds…" with the Try still answerable by buttons.
- Never an empty box or a broken-image icon.

## Formats

| Kind | Format |
|---|---|
| Notation | SVG generated from SMuFL glyphs in `font-music` (recolours with theme) |
| Emblems, icons, marks, charts | Inline SVG on tokens |
| Exported reports (teacher) | PDF or CSV with the finding sentence included |
