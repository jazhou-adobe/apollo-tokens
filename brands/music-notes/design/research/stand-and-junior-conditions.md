# Stand and Junior conditions: evidence for the two knobs

Research behind the **Stand** (`data-knob="stand"`) and **Junior** (`data-knob="junior"`) size knobs in [`brief.md`](../brief.md). Sources were read on 2026-12-17. Every claim links to the page it came from; `[inference]` marks a design conclusion drawn from cited facts. Several sources are shared with [`comparable-apps.md`](comparable-apps.md) §4, which this page extends. The rules these findings produce are in [`foundations/accessibility.md`](../foundations/accessibility.md) and [`foundations/typography.md`](../foundations/typography.md#notation-sizing).

---

## 1. Reading distance

| Finding | Source |
|---|---|
| Visual acuity depends on the visual angle a character subtends, so the size needed to read text grows in proportion to viewing distance. | [Material Design: designing text for visual acuity](https://m3.material.io/blog/designing-text-visual-acuity-research) |
| Human-factors guidance sets a minimum character height of **16 minutes of arc** for readable displayed text, with a maximum of 24 minutes of arc. | [NUREG-0700 Rev. 3, §1.3.1-4 Character Size for Text Readability](https://www.nrc.gov/docs/ML1815/ML18158A333.pdf) |
| ISO/DIS 13406-2 (quoted in an automotive display paper) gives 16′ as the minimum for Latin characters and **20′–22′** as the preferred range. | [Automotive Display Size Determination Method](https://s205.q4cdn.com/875277771/files/doc_downloads/technical-papers/Automotive-Display-Size-Determination-Method.pdf) |
| Interfaces read from far away (the "10-foot" TV UI) use low density, few elements on screen and larger type. | [Amazon Fire TV design and UX guidelines](https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines.html) |
| Musicians read music at a longer distance than a book, and are told to set the stand at eye level or slightly below so they need not turn or crane. | [International Musician: Curb eye strain](https://internationalmusician.org/curb-eye-strain-with-proper-lighting-preventive-measures/) |
| The ABRSM theory app's store listing says notation is "best viewed on a tablet": phone-sized notation is too small even in the hand. | [ABRSM Music Theory Trainer, Google Play](https://play.google.com/store/apps/details?id=org.abrsm.theoryworks&hl=en_US) |

**Worked numbers** `[inference]`. A character height *h* at distance *d* subtends 2·atan(*h* / 2*d*). At the 16′ minimum:

| Distance | 16′ minimum height | 20′ preferred height |
|---|---|---|
| 40 cm (device in the hand) | about 1.9 mm | about 2.3 mm |
| 60 cm (near edge of Stand) | about 2.8 mm | about 3.5 mm |
| 90 cm (far edge of Stand) | about 4.2 mm | about 5.2 mm |

The far Stand distance needs about **2.25×** the size that suffices in the hand. That is the basis for Stand's rule that `staff-space` is at least twice the base, with text, labels and numerals raised alongside (`type-body-size`, `type-label-size`, `type-numeral-xl-size`, `type-numeral-lg-size`). The figures above are geometry from the cited thresholds, not measurements of Music Notes users.

## 2. Staff size and large-print music

UKAAF's guidance on **Modified Stave Notation** (MSN, large-print music) is the closest standard for enlarging notation. From [UKAAF B016, Modified Stave Notation (2019)](https://www.ukaaf.org/wp-content/uploads/2020/02/B016-UKAAF-Modified-Stave-Notation-March-2019.pdf):

| Finding | Section |
|---|---|
| Stave size is set to the individual reader and "now often measured in mms"; once stave size changes, "all symbols are altered in proportion". | §5.3 |
| Experiment with thickening staff lines and stems; check dots and accidentals (especially natural vs sharp) are clear enough. | §5.3–5.5 |
| Spacing between notes is "one of the greatest areas of variability"; putting more bars on a line moves notes closer together. | §5.4 |
| Layout should follow the music: "A piece that is sixteen bars long is often arranged in four, four-bar phrases, one line of music for each phrase." | §5.8 |
| Fewer lines per page can make finding the next system easier. | §5.3 |
| In electronic scores the reader may scroll with "a foot pedal page turner or software where the notation scrolls as it plays". | §5.7 |
| Some readers prefer cream or yellow paper, coloured filters, or inverse (white on black) notation. | §5.7 |
| Scores are labelled by stave size, e.g. "Handel Adagio 20 mm stave", as in RNIB's large-print library. | §7 |

RNIB's MSN guide adds that simply photocopying music larger gives "huge sheets of paper that fall off the music stand" with big empty spaces, which is why MSN re-lays out the music rather than scaling the page ([RNIB: Modified stave notation](https://www.rnib.org.uk/living-with-sight-loss/education-and-learning/music-education/modified-stave-notation)).

SMuFL defines a font's em as the height of the five-line staff, so glyphs scale with a single staff-size value and line thicknesses are given in staff spaces in the font's `engravingDefaults` metadata ([SMuFL specification: glyph registration and metrics](https://w3c-cg.github.io/smufl/latest/specification/scoring-metrics-glyph-registration.html)).

**Design consequences** `[inference]`:

- One size scale for notation (`staff-space`), separate from text, which both knobs raise; everything on the plate scales from it (UKAAF §5.3, SMuFL).
- Fewer bars per line, never narrower bars; systems break at phrase boundaries (§5.4, §5.8).
- Scrolling or page-turn by pedal is a recognised large-print reading method (§5.7), so Stand's scrolling score and pedal keys fit MSN practice.
- A page tint option is reasonable (§5.7), but the plate stays full-contrast and staff lines stay uncoloured (see §4).

## 3. Hands-busy input

| Finding | Source |
|---|---|
| Page-turner pedals are "simplified keyboards" that send arrow keys, Space, Return or Page Up/Down; forScore turns pages on those keys by default. | [forScore: page turners](http://forscore.co/documentation/page-turners) |
| flowkey's Wait Mode stops the score until the right notes are played, so the instrument drives progress. | [flowkey](https://www.flowkey.com/) |
| A cable (USB/MIDI) gives exact pitch and timing and real-time feedback; the mic works for acoustic pianos, best with wired headphones in a quiet room. | [Playground Sessions support](https://support.playgroundsessions.com/hc/en-us/articles/40387576759956-What-is-the-difference-between-feedback-and-scoring-from-my-device-s-microphone-and-connecting-with-a-cable) |
| Web MIDI is not Baseline; `requestMIDIAccess` needs a secure context and may prompt. | [MDN Web MIDI API](https://developer.mozilla.org/docs/Web/API/Web_MIDI_API), [MDN requestMIDIAccess](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/requestMIDIAccess) |
| Ask for permissions after a user action, explain the benefit, and offer an alternative. | [web.dev: permissions best practices](https://web.dev/articles/permissions-best-practices) |
| All functionality must be keyboard operable; single-character shortcuts must be possible to turn off or remap. | [WCAG 2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [WCAG 2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) |
| Time limits must be adjustable, extendable or removable. | [WCAG 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) |

**Design consequences** `[inference]`: in Stand the instrument answers (MIDI, mic) or a tap/pedal does; Space, Return and arrows move on, so any pedal works without set-up; MIDI has an explicit unsupported state with alternatives; auto-advance is optional and adjustable; nothing mid-Try needs a precise touch.

## 4. Dyslexia and notation

| Finding | Source |
|---|---|
| In a study of 72 Dutch children aged 8–13, enlarged staves and uniform stem direction reduced reading mistakes; coloured staff lines did not help and were sometimes counterproductive. | [Flach, Timmermans & Korpershoek (2016), International Journal of Music Education](https://journals.sagepub.com/doi/10.1177/0255761414546245) |
| Keep instructions short, chunk material, and use colour or overlays only where the individual finds them useful. | [British Dyslexia Association: music and dyslexia](https://www.bdadyslexia.org.uk/advice/educators/music-and-dyslexia-1-1) |

**Design consequences**: larger staves (both knobs, plus a staff-size setting), an optional uniform-stems rendering, no coloured staff lines, an optional page tint chosen by the learner, one-line instructions.

## 5. Children's UI

| Finding | Source |
|---|---|
| Children find large targets easy to tap, but dragging is hard for young children; children aged 6–8 manage simple clicks and simple keyboard use. | [NN/g: Children's UX and physical development](https://www.nngroup.com/articles/children-ux-physical-development/), [NN/g: Children on the web report](https://www.nngroup.com/reports/children-on-the-web/) |
| Minimum target size is 24 × 24 CSS px; the enhanced size is 44 × 44. | [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [WCAG 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) |
| Gamified apps for children can use "exit dark patterns" that make it hard to stop. | [IDC paper on exit dark patterns](https://dl.acm.org/doi/full/10.1145/3773077.3806127) |
| Note Rush lets teachers hide the timer "to gently engage those just starting out", and offers plain traditional notation as an equal alternative to cartoon themes. | [Note Rush](https://noterush.app/) |
| MuseScore's trainer and Playground Sessions show note names that learners are encouraged to turn off as they improve. | [MuseScore note reading trainer](https://musescore.com/tools/note-reading-trainer), [Playground review](https://pianistscompass.org/reviews/apps/playground-sessions) |
| iOS parental controls can block mic access, which needs its own recovery message. | [Simply Piano help: microphone access](https://piano-help.hellosimply.com/en/articles/12647864-enable-microphone-access-for-simply-piano) |

**Design consequences** `[inference]`: Junior raises `button-min-target` to at least 56 CSS px (above the 44 px enhanced size, since 7-year-olds are less precise) along with keypad keys, piano keys, the tap pad, `staff-space`, spacing and type; no drag, swipe or long-press answers; only the Level's choices on screen; timer hidden by default; note-name hints on by default and fading; "Stop for now" always one tap away with no guilt copy; a "blocked by parental controls" mic state that names a grown-up; no mascots.

## 6. What the knobs override

| Token | Junior | Stand | Why |
|---|---|---|---|
| `button-min-target` | ≥ 56 CSS px | ≥ 56 CSS px | §5 (motor precision); §1 (target visible at distance, touch only as fallback) |
| `keypad-key-size` | Larger | Larger | §5; §1 (labels readable at distance) |
| `piano-key-width` | Larger | — | §5. Stand uses the piano as an echo, not a touch surface (§3) |
| `tap-pad-size` | Larger | Larger | §5; §3 (a glance-free target when not using Space or a pedal) |
| `staff-space` | Larger | ≥ 2 × base | §1 worked numbers, §2, §4 |
| `density-inset`, `density-gap` | Larger | — | §5 (spacing between targets) |
| `type-body-size` | Larger | Larger | §1, §5 |
| `type-heading-lg-size` | Larger | — | §5 |
| `type-label-size` | — | Larger | §1 (key labels and marks at distance) |
| `type-numeral-xl-size`, `type-numeral-lg-size` | — | Larger | §1 (grade, Question count, count-in beats at distance) |

## 7. Gaps

- No source measured the reading distance of a tablet on a music stand; 60–90 cm is the owner's working range in the brief. A future usability check should measure it with learners on piano, strings and wind.
- No study was found on staff size for screen-based (rather than printed) notation at distance; the numbers in §1 apply general character-size thresholds to notation `[inference]`.
- Mic pitch-detection accuracy depends on instrument, room and device; Music Notes makes no accuracy claim.
