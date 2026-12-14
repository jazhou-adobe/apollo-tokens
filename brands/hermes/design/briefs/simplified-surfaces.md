# Brief: Simplified surfaces (from the hermes-hub v3 design review)

**Status:** specified and previewed; where each item lives, and which Hub glue it replaces, are in [simplified-surfaces-status.md](simplified-surfaces-status.md).

**Source:** the hermes-hub design review of 2026-12-14, where the owner approved "simplified surfaces (v3)": fewer borders and lines. The Hub shipped it as glue at the end of `web/src/app.css` (commit `f1bba7e`) and listed each rule as a proposed master change in `web/preview/GAPS.md`, section "Simplified surfaces (not yet in the master)".

Per [governance.md](../governance.md), the change updates the layers it touches: component CSS, the Flight Director skin, component docs and the preview. No token value, colour role, motion, density or layout changes.

## Rule

The holder frames the strip; a few boundaries carry meaning; every other section rule, row frame and routine shadow goes. Spacing or a surface token separates content instead.

## Kept

- The strip holder with its tab and Unanswered Policy timer.
- The thick recommended (`--hh-recommended`) and chosen (`--hh-strip-foreground`) option boundaries.
- Alert tone edges, focus rings and input edges.
- The GO / NO-GO approve console and the callsign nameplate.

## Changes

1. **App bar.** No bottom rule. Flight Director: no rivets and no bevel on the app bar; the pending `.hh-live-value` keeps its phosphor well without the ring and glow; `.hh-connection` in the app bar has no edge at rest.
2. **Default button.** No visible border at rest; the `--hh-secondary` fill is the shape. Hover and pressed keep their edges.
3. **Feed index.** One `--hh-surface-card` plane without an outline. Entries are unframed: hover `--hh-secondary`, In view `--hh-accent` plus the "In view" words, no heavier boundary.
4. **Chip.** `--hh-secondary` fill instead of an outline; pressed stays `--hh-accent`.
5. **Round.** No raised shadow on `.hh-strip`; no rules on `.hh-strip-body`, `.hh-round-head`, `.hh-question`, `.hh-round-note`, `.hh-advisor-row` or the sticky `.hh-answer-bar`; `--hh-space-6` between Questions. The current Question shows the word "Current" in `.hh-question-meta` instead of an outline.
6. **Option.** `--hh-space-1` between rows instead of a divider.
7. **Attachment.** No outline and no rule under the head; the card plane, the head and the `--hh-code` body differ by tone.
