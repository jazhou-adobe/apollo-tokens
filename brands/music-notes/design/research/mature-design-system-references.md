# Mature design-system references

## Scope and source posture

Official design-system docs, W3C and community-group specifications, and first-party tooling docs. The goal is to borrow the **artifact shape** Music Notes needs (principles, tokens, themes, component anatomy, patterns, accessibility, preview, agent rules), not another system's look. Adapted from Splitbook's survey in this repo; every source below was re-checked for this brand.

## Reference set

| Reference | URL | What Music Notes borrows |
|---|---|---|
| Material Design 3 | https://m3.material.io/ | Foundations, styles and components as separate layers; component usage guidance at scale. |
| IBM Carbon | https://carbondesignsystem.com/ | Foundations, components, patterns and data visualisation as distinct sections; contribution paths. |
| Carbon MCP | https://www.carbondesignsystem.com/getting-started/carbon-mcp/overview | Precedent for giving AI clients source-of-truth components, tokens and guidance. |
| Adobe Spectrum | https://spectrum.adobe.com/ | One connected system across platforms, backed by tokens and guidance. |
| Spectrum design tokens | https://spectrum.adobe.com/page/design-tokens/ | Global → semantic → component token tiers; semantic names describe purpose, not value. |
| Atlassian design tokens | https://atlassian.design/foundations/design-tokens/ | Names that carry foundation, property and modifier; themes as collections of token values (light, dark, density, motion). |
| GOV.UK Design System | https://design-system.service.gov.uk/ | Styles, components and task patterns kept separate; accessibility as strategy; lifecycle and contribution. |
| Shopify Polaris | https://shopify.dev/docs/api/polaris | One language across several product surfaces. |
| Microsoft Fluent 2 | https://fluent2.microsoft.design/ | Product-neutral language with platform-specific implementations. |
| DTCG Format Module 2025.10 | https://www.designtokens.org/TR/2025.10/format/ | Typed tokens with `$value`, `$type`, `$description`; aliases; groups do not imply type. |
| SMuFL | https://www.smufl.org/ | A shared notation glyph layout and the staff-space unit, so notation sizing is one token. |
| Open UI | https://open-ui.org/ | Component specs as parts, states, behaviours and accessibility requirements. |
| WCAG 2.2 | https://www.w3.org/TR/WCAG22/ | Accessibility baseline. |
| WAI-ARIA APG | https://www.w3.org/WAI/ARIA/apg/ | Widget roles, names, keyboard support (radio groups for answer keypads, sliders for tempo, live regions for answer feedback). |
| Storybook | https://storybook.js.org/docs/writing-stories | Rendered component states as structured examples. |
| Figma Code Connect | https://developers.figma.com/docs/code-connect/ | Mapping design components to code for agents. |

## 1. Principles and product language

GOV.UK ties its system to design principles and an accessibility strategy; Spectrum frames itself as a shared language across products. Music Notes' equivalent is the **Engraver's Proof** metaphor, the one-ink-one-job rule (key black for notation and type, cyan for the cursor, yellow for the teacher's highlighter), "a wrong answer is information", and the good-instrument-teacher voice ([brief](../brief.md), [design-language.md](../foundations/design-language.md)). Agents and humans need the same decision lens when two layouts compete.

## 2. Foundations and tokens

Spectrum separates global, semantic and component tokens; Atlassian chooses tokens by meaning, not visual match; DTCG 2025.10 standardises typed, described tokens with aliases. Music Notes keeps primitives authoring-only, exposes semantic roles (55 colour roles in the brief) and adds component tokens only where a stable contract is needed (`staff-space`, `keypad-key-size`, `piano-key-width`, `tap-pad-size`, `meter-height`). See [theme-token-architecture-sources.md](theme-token-architecture-sources.md) and [token-taxonomy.md](../tokens/token-taxonomy.md).

## 3. Theming and customization rails

Atlassian describes themes as token collections for mode, contrast, density and motion. Music Notes' rails are deliberately few: **Light** and **Dark** palettes; two size **knobs**, **Junior** (younger learners) and **Stand** (read at 60–90 cm on a music stand), that work in any theme or world; **compact** density for teacher pages only; and **worlds** that may change only type, shape and depth. Fixed rails stop a theme from breaking notation contrast, the staff scale or target size.

## 4. Typography, numerals and notation

Material, GOV.UK and Atlassian treat typography as a foundation with tokens for family, size, weight and line height. Music Notes adds a tabular **numeral scale** (`numeral-xl|lg|md`) because reading a Try grade or a count at a glance is a different job from reading a sentence, and a separate **notation scale** (`staff-space`, Bravura at 4 × staff space) that the knobs enlarge together with text, following SMuFL's staff-space grid and the large-staff evidence in [comparable-apps.md](comparable-apps.md) ([typography.md](../foundations/typography.md)).

## 5. Component anatomy and behavior

Open UI specifies controls by parts, states, behaviours and accessibility; APG gives roles and keyboard maps. Every Music Notes component doc lists anatomy, variants, states, token bindings, the inputs it accepts (buttons, keyboard, on-screen piano, MIDI, mic, tap) and the APG pattern it follows; domain widgets (staff renderer, answer keypad, on-screen piano, MIDI and mic status, metronome, tap pad) add instrument-in-hand rules ([components/](../components/)).

## 6. Patterns and page templates

GOV.UK and Carbon separate components from task patterns. Music Notes' blueprints are grouped by actor: learner, teacher (compact) and system ([patterns/](../patterns/)), each with regions, states and its knob behaviour.

## 7. Accessibility baseline

WCAG 2.2 AA is the baseline and APG the behaviour reference. Music Notes adds the brief's learner conditions: notation at 7:1 in every theme and world, right and wrong never by colour alone and never a red/green pair, ≥ 44 px targets (56 px and up in Junior and Stand), a non-audio alternative for every audio input, explicit mic and MIDI permission states including unsupported, page-turner pedal keys in Stand, and no coloured staff lines ([accessibility.md](../foundations/accessibility.md); evidence in [comparable-apps.md](comparable-apps.md)).

## 8. Preview and gallery tooling

Storybook and Spectrum show components live with their props. Music Notes uses a Next.js preview route (port 3400, basePath `/music-notes`) with theme, knob and colour switchers, a worlds gallery and an overview, the same mechanics as Splitbook's preview.

## 9. Guidance for agents generating screens

Carbon MCP and Figma Code Connect give agents source-of-truth components and tokens. Music Notes' [agent contract](../agent-contract/) gives a numbered flow, allowed tokens, forbidden patterns and worked examples; the validator rejects raw values outside `tokens/`.
