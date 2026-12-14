# Status: Simplified surfaces

Status of [simplified-surfaces.md](simplified-surfaces.md) (hermes-hub `web/preview/GAPS.md`, "Simplified surfaces"). Every item is in the component CSS or the Flight Director skin itself, documented, and visible at `/design` in every theme, world colour option and density, so the Hub can delete its "Simplified surfaces (v3)" glue block by re-copying the files the manifest lists.

## Items

| # | Item | CSS | Specified in |
|---|---|---|---|
| 1 | App bar without a bottom rule; Flight Director without rivets, bevel, or ring and glow on the pending count; connection without an edge in the app bar | `preview/hermes-components.css` `.hh-app-bar`, `.hh-app-bar .hh-connection`; `tokens/worlds/flight-director.css` `.hh-app-bar` rule removed, `.hh-app-bar .hh-live-value[data-live='true']` | [navigation-and-chrome.md](../components/navigation-and-chrome.md) App bar, [status-widgets.md](../components/status-widgets.md) Connection |
| 2 | Default button without an edge at rest | `.hh-button:not([data-variant], [aria-pressed='true'], :hover)` | [containers-and-primitives.md](../components/containers-and-primitives.md) Button |
| 3 | Feed index plane and unframed entries | `.hh-feed-index`, `.hh-feed-index-link` (and `:hover`, `[aria-current='location']`) | [feed-widgets.md](../components/feed-widgets.md) Feed index |
| 4 | Chip fill | `.hh-chip`, `.hh-chip[aria-pressed='true']` | [inputs.md](../components/inputs.md) Chip |
| 5 | Round without section rules or raised shadow; "Current" word | `.hh-strip`, `.hh-strip-body`, `.hh-round-head`, `.hh-question` (+ `.hh-question + .hh-question`), `.hh-round-note`, `.hh-advisor-row`, `.hh-answer-bar[data-sticky='true']` | [round-widgets.md](../components/round-widgets.md) Strip, Page-scroll Round, Question |
| 6 | Option rows spaced, not divided | `.hh-option + .hh-option`; `.hh-approve-pair > .hh-option` resets the gap | [round-widgets.md](../components/round-widgets.md) Option |
| 7 | Attachment without outline or head rule | `.hh-attachment`, `.hh-attachment-head` | [round-widgets.md](../components/round-widgets.md) Attachment |

Preview: the current Question in `#cmd-round` (Feed specimen) and every `QuestionBlock` Round now print "Current" in the meta row.

## Hub glue → master

Once the Hub re-copies, it deletes the whole "Simplified surfaces (v3 …)" block at the end of `web/src/app.css`. One markup note: the master styles `.hh-feed-index` itself as the card plane, so the Hub's extra `.hh-panel` on the index is redundant (harmless; `.hh-feed-index` clears the panel border). `Question.tsx` already prints "Current" with `hh-mono-sm hh-caps`, matching the documented markup.

## Contract notes

- No token was added or changed; no colour role, contrast pair, motion, density or layout changed.
- The world intensity budget ([governance.md](../governance.md) Adding a world, [design-language.md](../foundations/design-language.md) Worlds) puts world material on page edges and the bay floor; dropping the app bar's rivets and bevel spends less, not more, so neither text changed. The Flight Director sidebar keeps its rivets and the app bar keeps the wide-face brand.
- Non-colour cues are unchanged: In view still prints its words, the current Question now prints "Current", pressed chips keep the check icon, chosen and recommended rows keep their thick boundaries.
