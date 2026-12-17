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

1. Owner decision in the brief: slug, idea, signature. The one world planned is Pop-up Score (`music-notes-pop-up-score`).
2. `tokens/worlds/<slug>.json` and `tokens/worlds/<slug>.css`, exactly four colour options (the recommended default, two alternatives, `original`), overrides limited to type, shape and depth, never `font-music`.
3. Load any new face in `app/fonts.ts`, import the stylesheet in `app/globals.css`, register the JSON in `preview/themes.ts`, and run the validator. The steps are in [tokens/token-taxonomy.md](tokens/token-taxonomy.md#how-to-add-a-world).

A product adopts at most one world, in one colour option, after owner sign-off. The knobs and compact density still apply on top of it.

## Versioning

Artifacts are versioned by repository history. Record changes as Added, Changed, Deprecated, Removed and Fixed.

## Adoption

**Not adopted yet.** Nothing here is consumed by a Music Notes product. When a sub-app (the first will be the `music-notes` app beside this repository) adopts the system, it copies; it never imports across repositories:

| Copy | Why |
|---|---|
| `tokens/themes.css` and `tokens/tailwind-theme.css` | Runtime variables and the Tailwind bridge |
| `preview/music-notes-components.css` | The core components |
| `preview/domain/music.css` and `preview/domain/progress.css` | Music, progress and teacher widgets |
| `app/fonts/Bravura.woff2` and `app/fonts/OFL-Bravura.txt` | The notation face and its licence |
| The `next/font` calls in `app/fonts.ts` | Instrument Sans, IBM Plex Mono and Bravura as `--font-*` variables |
| `tokens/worlds/<slug>.css` (only if a world is adopted) | The world's theme block, palettes and skin |

Never copy `preview/music-notes-preview.css`, `app/` pages, `research/`, `archive/` or `validation/`. Set `data-theme`, and where it applies `data-knob` and `data-density`, on `<html>`. Product work that needs a design decision should cite the file and section it follows here, and raise any gap as a change to this folder rather than a one-off in the product.
