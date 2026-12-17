# Agent rules for the Music Notes design system

Read [brief.md](brief.md) first; it outranks everything else. The full screen-building flow is [agent-contract/screen-generation-rules.md](agent-contract/screen-generation-rules.md). This is the summary.

## Building a screen

1. Name the actor (child, teen exam student, adult learner, teacher), the goal and the setting (desk, in hand, on a music stand). Pick one blueprint from `patterns/` (learner, teacher or system).
2. Set `data-theme` on `<html>` only: the owner's default for new sub-apps is the `music-notes-pop-up-score` world (Recital programme colours; `data-palette` picks `night`, `conservatoire` or `original`); the core themes are `music-notes-light` (the preview's default) and `music-notes-dark`. Add `data-knob="junior"` for children 7–12 or `data-knob="stand"` when the device sits on a music stand, never both. Put `data-density="compact"` on teacher pages only, never on a Try or a learner page.
3. Compose from `.mn-*` components and the music, progress and teacher widgets (`components/*.md`, live at `/design`). Use only classes in the Class index; state goes on ARIA or `data-*` attributes, never on a class. Never hand-roll a staff, keypad, piano, meter, tap pad, dialog, menu or chart.
4. Use semantic tokens (`--mn-*` or the Tailwind bridge's semantic utilities) only. No hex, colour functions, px/rem/ms literals, unitless weights or line heights, raw easings, Tailwind arbitrary values or palette utilities outside `tokens/`. No `background-clip: text`, no `backdrop-filter`.
5. Three inks, one job each: key black is the music and the type, `cursor` (cyan) is where the learner is now, `highlight` (yellow) is what to look at and always sits under an ink mark. `correct` and `incorrect` always carry a ✓ or ✗ mark and words; `listening` is live mic or MIDI only; `milestone` is a rare celebration only; `incorrect` is never `destructive`.
6. Never carry state by colour alone. A wrong answer shows the right answer and why; it never shakes, buzzes, flashes or turns the screen red.
7. Notation is Bravura (`font-music`), sized by `--mn-staff-space`, black-on-light or light-on-dark at 7:1 on an opaque `score` plate. Staff lines are never coloured. Icons are SVG; never a Unicode glyph as an icon.
8. Declare the input routes (buttons, keyboard, on-screen piano, MIDI, mic, tap). Whenever an audio route is on screen a non-audio route is too; mic and MIDI permission, unsupported and disconnected states are explicit.
9. During a Try: the Try bar only, no overlays opening on their own, none at all under Stand; targets 44 CSS px (56 in Junior and Stand, 24 floor in compact).
10. Copy: a good instrument teacher. Warm, exact, brief; names the musical fact; no exclamation marks outside a rare milestone title. Glossary words: Trainer, Level, Try, Question, Attempt, Interval, Interval size, Interval name, Spelling, Key signature, Key, Time signature, Time class, Term, Sign, Meaning, Ornament. No XP, leagues, hearts, streak loss or rankings. Label fixture data as illustrative.

## Worlds

A new or retired world touches `tokens/worlds/<slug>.{json,css}`, `WORLD_FILES` in `preview/themes.ts`, its `@import` in `app/globals.css`, and its faces in `app/fonts.ts`; the validator fails on any registry or font mismatch. Retired worlds move to `archive/worlds/<slug>/`. Worlds never override `font-music`, motion, spacing, density or component sizes.

## Checks before you hand off

Run `npm run check` (validator, its tests, type check, build). Then open the changed pages at `http://localhost:3400/music-notes/design` (and `/design/specs`, `/design/pages`, `/design/behavior`, `/design/motion` when you change the JSON specs) in Light, Dark and Pop-up Score, with each knob, at desk and phone widths, by keyboard and with reduced motion.

Machine-readable specs live beside the docs and must change with them: `components/specs/*.json` (one per family), `components/controllers.json`, `components/motion.json`, `patterns/page-structures.json`, all typed by `preview/spec-types.ts`. Adopting the system in a sub-app: `governance.md` → Adoption guidance and `.skills/apply-apollo-theme` at the repository root.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
