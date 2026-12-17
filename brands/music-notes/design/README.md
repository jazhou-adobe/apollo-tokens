# Music Notes design system

The brand master for every Music Notes app (music theory and sight-reading Trainers for instrument learners): tokens, the two core themes and two size knobs, the seeded-world contract, components and music, progress and teacher widgets, blueprints, the agent contract, a live preview, and a validator that gates all of it.

## Start here

1. Read [brief.md](brief.md). It is the contract; if anything here disagrees with it, the brief wins.
2. Read [foundations/design-language.md](foundations/design-language.md) for the Engraver's Proof direction, then [tokens/token-taxonomy.md](tokens/token-taxonomy.md) for every token, role, knob and gate.
3. Building a screen? Follow [agent-contract/screen-generation-rules.md](agent-contract/screen-generation-rules.md) (summary in [AGENTS.md](AGENTS.md)).
4. Open the preview and switch theme and knob while you read.

## Run the preview

```sh
cd brands/music-notes/design
npm install
npm run dev          # http://localhost:3400/music-notes/design
```

Through the shared preview hub at the repository root (`npm run preview`), the same pages are at `http://localhost:3000/music-notes/design`.

| Command | What it does |
|---|---|
| `npm run dev` | Preview server on port 3400, under the basePath `/music-notes`. |
| `npm run build` / `npm start` | Production build, then serve on port 3400 (also under `/music-notes`). |
| `npm run validate` | The design-system validator: token contract, CSS parity, contrast (text, notation, non-text), the Junior and Stand knobs, compact density and target floors, reduced motion, world rules, class coverage, style bans, glyph and copy guards, raw values. |
| `npm run test:validator` | Proves each validator rule fails on a broken fixture. |
| `npm run typecheck` | Type check. |
| `npm run check` | All of the above, then a production build. |

## Routes

The app is served under the Next.js basePath `/music-notes` (set once in `next.config.mjs`, exposed as `process.env.BASE_PATH`; raw links and iframe sources go through `withBase` in `preview/paths.ts`). The routes below are relative to that base.

Every route accepts `?theme=<value>` and, for worlds, `?palette=<id>`; `?knob=junior|stand` and `?density=compact` preview a knob or density. All are applied before first paint and not saved; the sidebar controls save the choice.

| Route | Shows |
|---|---|
| `/` | The landing sheet with links to every preview. |
| `/design` | The system. It opens on the direction itself (a crop-marked Question with the cyan cursor and the yellow highlighter), then Foundations (the three inks, every colour role, every contrast gate measured live, type and numerals, notation sizing by staff-space, space and shape, the Junior and Stand knobs), Core components, Music widgets, Progress and teacher widgets, Blueprints, Motion and the Agent recipe. The sidebar holds the theme, colour, knob and density switches and an index with every component one click away. |
| `/specimen` | A full Try Question screen and the learner home screen, composed from the music and progress widgets. |
| `/overview` | Every theme at every knob on one screen, as live `/tile` thumbnails. |
| `/tile` | The thumbnail composition `/overview` frames. |
| `/worlds` | The seeded-world gallery. It shows an empty state until a world is registered. |

## Theme contract

| Attribute | Values | Where |
|---|---|---|
| `data-theme` | `music-notes-light` (preview default, also `:root`), `music-notes-dark`, `music-notes-pop-up-score` (the default for new sub-apps) | `<html>` only |
| `data-palette` | a world's colour option id | `<html>`, beside a world theme |
| `data-knob` | `junior` (children 7–12), `stand` (device on a music stand) | `<html>`; one at a time, any theme or world |
| `data-density` | `compact` | teacher pages only |

- Variables are `--mn-*`. Components are `.mn-<component>` with parts `__<part>` and variants `--<variant>`; state is on ARIA attributes or `data-state`, results on `data-result`, tone on `data-tone`, size on `data-size`.
- Faces: Instrument Sans (UI and numerals), IBM Plex Mono (timings and codes), Bravura (notation, self-hosted in `app/fonts/` under the SIL Open Font License 1.1, see `app/fonts/OFL-Bravura.txt`).

## Layout of this folder

| Path | Holds |
|---|---|
| `tokens/` | `tokens.json` (DTCG source), `themes.css` (runtime variables), `tailwind-theme.css` (Tailwind 4 bridge), `token-taxonomy.md`, `worlds/` |
| `foundations/`, `components/`, `patterns/`, `agent-contract/`, `governance.md` | The written system |
| `research/` | Sources the docs cite, and the world previews |
| `archive/` | Retired world candidates (preview only) |
| `app/`, `preview/` | The Next.js 16 preview. `preview/music-notes-components.css`, `preview/domain/music.css` and `preview/domain/progress.css` are the shippable component stylesheets; `preview/music-notes-preview.css` is preview-only |
| `validation/` | Validator and its tests |

## Register a world

Two files in `tokens/worlds/`, one import in `app/globals.css`, one line in `preview/themes.ts`. The steps are in [tokens/token-taxonomy.md → How to add a world](tokens/token-taxonomy.md#how-to-add-a-world).
