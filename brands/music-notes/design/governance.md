# Governance

## Source of truth

This folder is the Music Notes brand master. [`brief.md`](brief.md) is the contract; `tokens/tokens.json` is the source for every value; the docs in `foundations/`, `components/`, `patterns/` and `agent-contract/` explain how to use them; `validation/validate-design-system.mjs` enforces what can be checked mechanically. When a doc and the brief disagree, the brief wins until the owner changes it.

## Ownership

| Area | Owner | Changes need |
|---|---|---|
| `brief.md` (direction, roles, knobs, worlds, voice) | The owner | The owner's decision, recorded in the brief |
| `tokens/` | Design-system maintainers | A brief-compatible reason, the validator passing in every theme, knob and world colour option |
| `foundations/`, `components/`, `patterns/`, `agent-contract/` | Design-system maintainers | The matching token, preview and validator changes in the same change |
| `app/`, `preview/` | Design-system maintainers | Every component and state visible in Light, Dark, Junior and Stand |
| `validation/` | Design-system maintainers | A failing fixture in the test file for each new rule |

## Change process

A change updates every layer it touches, in the same change:

1. **Brief** first, when it changes a decision (roles, knobs, worlds, voice, input routes). Only the owner changes the brief.
2. **Tokens** (`tokens.json`, then regenerate `themes.css` and the Tailwind bridge) when it changes a value or adds a role. A new role gets a `$description` naming its one job and the contrast gate that applies, and is defined in every theme and world colour option.
3. **Foundations** when it changes the metaphor, voice, type, notation sizing, motion or accessibility rules.
4. **Component docs** when it changes anatomy, variants, states, token bindings, input routes or keyboard behaviour, and the **Class index** in `agent-contract/screen-generation-rules.md` when a class is added or removed.
5. **Blueprints** when it changes a page composition or its states.
6. **Preview** so people and agents can see it in Light, Dark, Junior, Stand, compact and every world.
7. **Validator** when the rule can be checked.

Then run `npm run check` and review the changed pages at desk and phone widths, by keyboard and with reduced motion.

Rules that never bend:

- Each ink keeps its one job: key black is the music, cyan is where you are, yellow is what to look at.
- Notation stays Bravura at 7:1 on an opaque plate; staff lines are never coloured.
- A wrong answer is information: it shows the right answer and never shakes, buzzes or turns the screen red. Right and wrong are never colour alone.
- Every audio route has a non-audio alternative on the same screen.
- No XP, leagues, hearts, streak loss, rankings or guilt copy.
- No other product's name in UI, copy or artifacts.

## Review checklist

1. Does it keep the Engraver's Proof direction quiet and exact, with crop and register marks as the only ornament?
2. Does every colour use match its role's one job?
3. Does it work in Light, Dark, Junior, Stand, compact (teacher pages) and every world?
4. Are empty, loading, error, offline, permission and input-paused states covered?
5. Does it pass contrast, notation 7:1, focus, target size, non-colour cues and reduced motion?
6. Is the copy in a good teacher's voice, with glossary words and no exclamation marks?
7. Does the validator pass?

## Adding a world

1. Owner decision in the brief: slug, idea, signature. The one world built is Pop-up Score (`music-notes-pop-up-score`).
2. `tokens/worlds/<slug>.json` and `tokens/worlds/<slug>.css`, exactly four colour options (the recommended default, two alternatives, `original`), overrides limited to type, shape and depth, never `font-music`.
3. Load any new face in `app/fonts.ts`, import the stylesheet in `app/globals.css`, register the JSON in `preview/themes.ts`, and run the validator. The steps are in [tokens/token-taxonomy.md](tokens/token-taxonomy.md#how-to-add-a-world).

A product adopts at most one world, in one colour option, after owner sign-off. The knobs and compact density still apply on top of it.

## Versioning

Artifacts are versioned by repository history. Record changes as Added, Changed, Deprecated, Removed and Fixed.

## Adoption guidance

Sub-apps adopt Music Notes by **copying**, never by package or git dependency. Copied files are read-only in the app and record their source commit; changes go to this folder first. The first adopter will be the `music-notes` app beside this repository.

**Default theme for new sub-apps: `music-notes-pop-up-score`** in its recommended colour option (Recital programme), the owner's choice (brief, "Default theme"). `music-notes-light` and `music-notes-dark` stay available; a world colour option is set with `data-palette` (`night`, `conservatoire`, `original`).

**Use the skill.** From the repository root, `node .skills/apply-apollo-theme/scripts/theme-manifest.mjs music-notes [theme] [colour-option]` prints the `<html>` attributes, the knobs and densities, the stylesheets in import order, every file to copy, and the exact `next/font` calls; `.skills/apply-apollo-theme/SKILL.md` wires them and lists the checks. What it resolves today:

| Copy | Why |
|---|---|
| `tokens/themes.css`, `tokens/tailwind-theme.css`, `tokens/tokens.json` | Runtime variables, the Tailwind bridge, the source values |
| `preview/music-notes-components.css`, `preview/domain/*.css`, `preview/music-notes-motion.css` | Core components, music/progress/teacher widgets, motion recipes; import in that order with `layer(components)` |
| `tokens/worlds/pop-up-score.{css,json}` (when the world is adopted) | The world's theme block, colour options and skin; imported unlayered after the components |
| `app/fonts/Bravura.woff2`, `app/fonts/OFL-Bravura.txt` and the `next/font` calls in `app/fonts.ts` | Instrument Sans, IBM Plex Mono, Bravura (and Alegreya for the world) as `--font-*` variables; keep the Bravura licence and link it from the app's About page |
| `preview/spec-types.ts`, `preview/controllers/` | The schema of the machine-readable specs and the reference controller hooks |
| `components/`, `patterns/`, `foundations/`, `agent-contract/screen-generation-rules.md` | Specs (incl. `components/specs/*.json`, `controllers.json`, `motion.json`, `patterns/page-structures.json`), blueprints and the agent contract |

Never copy `preview/music-notes-preview.css`, `preview/music-notes-specs.css`, `preview/music-notes-motion-demo.css`, `app/` pages, `research/`, `archive/` or `validation/`.

**Wire it:** `data-theme` (and `data-palette`) on `<html>`; `data-knob="junior"` or `"stand"` on `<html>` from the learner's settings (one at a time, in any theme or world); `data-density="compact"` on teacher regions only. Product work that needs a design decision cites the file and section it follows here and raises any gap as a change to this folder rather than a one-off in the product.

**Check after adopting:** type check and build; at 1440 and 390 px the `<html>` attributes match the manifest, every `--font-*` variable resolves, axe reports no violations, nothing scrolls sideways, Junior and Stand enlarge targets and the staff, and reduced motion collapses every `--mn-motion-*` duration to 1ms.
