# Smoke report

Last verified state of the Music Notes design system (2026-12-18, after Phases 5–8). Re-run and update this file after any large change.

## Gates (in `brands/music-notes/design`)

| Gate | Result |
|---|---|
| `npm run validate` | Passed. 51 artifacts; 2 core themes + 1 world with 3 extra colour options; 55 roles; 68 contrast pairs per colour set; 2 size knobs; 147 source files scanned for raw values. References: 107 component specs in 10 families, 59 controllers, 36 motion patterns, 20 page archetypes. |
| `npm run test:validator` | 87 / 87 passed. |
| `npm run typecheck` | Clean. |
| `next build` | Passed; 12 static routes. |
| Repository `npm run check` (hub, apply-theme manifests, every brand's fast gates) | Passed. |

## Browser smoke (through the hub, `HUB_PORT=3010 npm run smoke -- music-notes`)

34 / 34 loads clean at 1440 and 390 px: no console errors, no failed requests, no sideways scroll.

| Routes | Themes and knobs |
|---|---|
| `/overview`, `/worlds`, `/design`, `/specimen` | Default (Light) and the brand default (`music-notes-pop-up-score`) |
| `/design/specs`, `/design/pages`, `/design/behavior`, `/design/motion` | Light; `/design/specs` also with Stand |
| `/design` | Junior; Stand; Junior in Dark; Stand in Pop-up Score; Junior in Pop-up Score Night practice |
| `/specimen` | Stand in Pop-up Score |

Splitbook and Hermes previews: 24 / 24 clean on the same hub.

## Fixed during this pass

- Ear-training keypad rows (`mn-keypad--interval-name`, `--chord-quality`) built fixed three-column grids under Junior (532 px at a 390 px viewport); they now wrap like other keypad rows without going below `--mn-keypad-key-size`.
- Date range fields overflowed by 5 px under Stand at 390 px; From and To now stack in narrow columns.
- Practice log entries now carry `data-new` so the `practice-log-entry` motion pattern enters only the saved or restored entry.
- The hub now routes Next's dev-overlay assets (`/__nextjs_font/…`) to the brand whose page requested them.

## Fonts

Every weight the tokens name ships: Instrument Sans 400/600/700 (regular, bold, heavy), IBM Plex Mono 400/600 (code is regular), Bravura (one weight, self-hosted with its SIL OFL licence), and the Pop-up Score world's Alegreya 400/700/800 (its bold and heavy overrides).

## Not verified

- Print styles render as specified only in a print preview; headless Chrome checks cover them as screen rules, not a printed page.
- Mic pitch detection and real MIDI devices: the preview simulates their states; permission prompts are real.
- Reduced motion was verified by reading tokens (every `--mn-motion-*` collapses to 1ms) and on `/specimen`; not every `/design/motion` demo was replayed under it.
