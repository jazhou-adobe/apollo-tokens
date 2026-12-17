# Music Notes — comparable apps research

Phase 1 starting input and Phase 6 coverage baseline for the Music Notes design system.
Sources were read on 2026-12-17. Every claim links to the page it came from. `[unverified]` marks something the linked page implies but does not state outright. `[inference]` marks a design conclusion drawn from cited facts. No user counts or ratings are repeated here.

Domain words follow the sibling app's glossary (Trainer, Level, Try, Question, Attempt). That app is a vocabulary source only; its look is not a design input.

---

## 1. App survey

Key: **In** = input methods · **FB** = feedback style · **Mot** = progress and motivation · **T** = teacher features · **UI** = notable UI patterns · **✗** = anti-pattern to avoid.

### musictheory.net (web) and Tenuto (iOS)
| | Finding |
|---|---|
| Audience | Theory students and classrooms. The exercises are free and have no ads ([FAQ](https://www.musictheory.net/faq)). |
| Core loop | Pick an exercise (note, key signature, interval, scale or chord identification and construction), customise it, then answer question after question ([exercises](https://www.musictheory.net/exercises), [customizer](https://www.musictheory.net/exercises/customize)). |
| In | On-screen answer buttons and an on-screen piano ([keyboard note ID](https://www.musictheory.net/exercises/keyboard)). There is a full **keyboard shortcut scheme**: A–G for note letters, holding ↑ or ↓ for sharp or flat, 1–8 for intervals, arrow keys and Enter for construction, Shift+R to reveal, Shift+N for a new question, Space to replay ([FAQ](https://www.musictheory.net/faq)). |
| FB | Right or wrong after each question, plus a running progress report (Shift+P) ([FAQ](https://www.musictheory.net/faq)). |
| Mot | Tenuto's Challenge Mode adds a time limit or a question limit, and you try to "beat your previous high score" ([Tenuto](https://www.musictheory.net/products/tenuto)). |
| T | Tenuto works offline and can "send an exercise progress report to your teacher" ([Tenuto](https://www.musictheory.net/products/tenuto)). |
| UI | One exercise per screen with a large staff and an answer row. Exercises can be embedded in other sites with an iframe. Uses ARIA and VoiceOver, and the ear-training exercises are meant to work with a screen reader ([FAQ](https://www.musictheory.net/faq)). |
| ✗ | Little sense of a learning path: the user picks exercises from a flat list [inference from the [exercises](https://www.musictheory.net/exercises) index]. |

### Sight Reading Factory (SRF)
| | Finding |
|---|---|
| Audience | Students, ensembles and educators on more than 30 instruments and voices ([home](https://www.sightreadingfactory.com/)). |
| Core loop | Choose an instrument and a level, generate a new exercise that sounds like real music, play it, then generate another ([home](https://www.sightreadingfactory.com/)). |
| In | Microphone recording for Auto Assessment. You can tap any note to hear it, and a tuning-fork icon plays the starting pitch ([auto assessment](https://www.sightreadingfactory.com/focus/autoAssessment)). |
| FB | After recording, a **score dialog** breaks the result down into correct, wrong or missing, early or late, and intonation errors. The annotated staff colours notes **green** (correct), **red** (wrong or missing) and **orange** (intonation or timing). A **piano-roll view** draws expected notes as outlines and played notes as fills, with an intonation line inside each note to show sharp or flat ([auto assessment](https://www.sightreadingfactory.com/focus/autoAssessment)). |
| Mot | Retry the same exercise or generate a new one. There is no streak system ([auto assessment](https://www.sightreadingfactory.com/focus/autoAssessment)). |
| T | Assignments set attempts (each attempt generates **fresh music**), a due date (late work is marked late), auto-grading at **Lenient, Moderate or Strict**, and a gradebook. Teachers can listen to each recording and reset an assignment ([assignments](https://www.sightreadingfactory.com/focus/assignmentsForEducators)). Teachers can also limit or customise the Levels each class sees ([practice settings](https://sightreadingfactory.freshdesk.com/support/solutions/articles/27000069547-how-to-associate-levels-with-a-class-practice-settings-)). |
| UI | A **"Get ready" progress bar, then visual prep beats with metronome clicks**, before recording starts. A red mic button sits in the toolbar. SRF recommends the play cursor for younger students ([auto assessment](https://www.sightreadingfactory.com/focus/autoAssessment), [assignments](https://www.sightreadingfactory.com/focus/assignmentsForEducators)). |
| ✗ | Error states are told apart by colour alone (green, red, orange), which conflicts with WCAG 1.4.1 unless a shape or label is added (see §4). |

### Simply Piano (JoyTunes / Simply)
| | Finding |
|---|---|
| Audience | Beginner to advanced piano learners, self-taught ([product](https://www.hellosimply.com/simply-piano)). |
| Core loop | Short guided steps: play along, the app listens and moves on ([basics](https://piano-help.hellosimply.com/en/articles/7943490-learning-with-simply-piano-the-basics)). |
| In | Microphone with an acoustic or digital piano, or MIDI. Help articles cover mic permission, including a **parental-controls block** on iOS ([mic access](https://piano-help.hellosimply.com/en/articles/12647864-enable-microphone-access-for-simply-piano)), and recognition tips such as tuning the piano to A=440 ([acoustic tips](https://piano-help.hellosimply.com/en/articles/6210583-ways-to-improve-note-recognition-in-simply-piano-for-ios-acoustic-piano)). |
| FB | **Blue** = correct with no hint. **Yellow** = correct after a hint. **Red** = wrong. Grey keys on the on-screen keyboard show what the app hears, and the correct key lights yellow as a hint ([basics](https://piano-help.hellosimply.com/en/articles/7943490-learning-with-simply-piano-the-basics)). |
| Mot | A daily streak needs 1 minute of practice. You hold **2 streak freezes** that are spent automatically, and the streak **resets** when they run out. A streak calendar shows practice days in yellow and protected days in blue. Streak goals bring a celebration ([daily streaks](https://piano-help.hellosimply.com/en/articles/18698511-how-do-daily-streaks-work-in-simply-piano)). Some users get weekly streaks instead ([weekly](https://piano-help.hellosimply.com/en/articles/15496066-how-do-weekly-streaks-work-in-simply-piano)). |
| T | None found. |
| ✗ | Loss-aversion streak mechanics (freezes, resets). Emoji-heavy copy ("🔥", "🎉") throughout the help pages ([daily streaks](https://piano-help.hellosimply.com/en/articles/18698511-how-do-daily-streaks-work-in-simply-piano)). |

### flowkey
| | Finding |
|---|---|
| Audience | Learners who play songs, beginner to advanced, with courses on reading sheet music. Partners with Yamaha and ABRSM ([home](https://www.flowkey.com/)). |
| Core loop | Pick a song, practise it hands separately, then hands together ([Play listing](https://play.google.com/store/apps/details?id=com.flowkey.app&hl=en)). |
| In | Microphone, or Bluetooth or USB MIDI ([Play listing](https://play.google.com/store/apps/details?id=com.flowkey.app&hl=en)). There are help pages for practising with headphones ([headphones](https://help.flowkey.com/en/articles/651019-practicing-with-headphones)). |
| FB | **Wait Mode**: the score stops until you play the right notes ([home](https://www.flowkey.com/)). |
| UI | A "Select a Hand" toggle and a waiting score cursor ([home](https://www.flowkey.com/)). |
| ✗ | One store review complains that the tempo can't be slowed for fast songs ([Play listing](https://play.google.com/store/apps/details?id=com.flowkey.app&hl=en), anecdotal). |

### Yousician
| | Finding |
|---|---|
| Audience | Guitar, piano, bass, ukulele and voice learners ([game tab](https://support.yousician.com/hc/en-us/articles/203751452-Game-tab)). |
| In | Microphone, or MIDI keyboards without built-in sound modules ([piano recognition](https://support.yousician.com/hc/en-us/articles/205909051-Piano-sound-recognition-issues)). |
| FB | An end screen gives **1 silver to 3 gold stars** and a points score, showing "Your score" next to "Your best" ([scoring](https://support.yousician.com/hc/en-us/articles/208014795-Song-scoring-and-leaderboards)). |
| Mot | Badges, **weekly** streaks, and a per-session goal measured in stars *or* minutes that you can adjust. Also Challenges and a Daily Session ([navigation](https://support.yousician.com/hc/en-us/articles/201558312-How-to-navigate-in-Yousician)). |
| UI | Audio settings include an **input-activity meter** ("dots light up with sound"), buffer size, driver choice and **latency calibration** ([game tab](https://support.yousician.com/hc/en-us/articles/203751452-Game-tab)). |
| ✗ | **Public song leaderboards** ([scoring](https://support.yousician.com/hc/en-us/articles/208014795-Song-scoring-and-leaderboards)). Arcade-style point totals. |

### Piano Marvel
| | Finding |
|---|---|
| Audience | Piano students, teachers and schools ([teachers](https://pianomarvel.com/en/teachers)). |
| Core loop | Repertoire and lessons in Practice Mode, which "waits for you to play", plus the SASR sight-reading test ([teachers](https://pianomarvel.com/en/teachers)). |
| FB/placement | The **SASR** is an adaptive test with 18 levels split into 90 sublevels, scored from 100 to 1900, with a history chart of results ([SASR](https://pianomarvel.com/en/feature/sasr)). |
| Mot | The dashboard tracks practice minutes against monthly goals. A **streak indicator is greyed out until you practise that day, then lights up**. There are leaderboards for both minutes and streaks ([dashboard](https://pianomarvel.com/en/feature/dashboard)). |
| T | Teacher software, contests, uploading your own arrangements, used in group classes ([teachers](https://pianomarvel.com/en/teachers)). |
| ✗ | Streak and practice-minute leaderboards. The "30-day SASR challenge" ([SASR](https://pianomarvel.com/en/feature/sasr)). |

### Note Rush
| | Finding |
|---|---|
| Audience | Children through to adults, and their teachers ([home](https://noterush.app/)). Built by a developer and a piano teacher in Tasmania ([home](https://noterush.app/)). |
| Core loop | A flash-card drill: a note appears and you **play it on your instrument** ([home](https://noterush.app/)). |
| In | Microphone with an acoustic instrument, or MIDI ([home](https://noterush.app/)). Bluetooth MIDI is supported ([Play listing](https://play.google.com/store/apps/details?hl=en&id=com.TGSoftware.NoteRush)). |
| FB | Instant feedback, with **stars for speed and accuracy** ([home](https://noterush.app/)). |
| Mot | Race the clock or **hide the timer** "to gently engage those just starting out" ([home](https://noterush.app/)). Drills can be timed or untimed ([Common Sense](https://www.commonsensemedia.org/app-reviews/note-rush-music-reading-game)). |
| T | Custom note sets and Levels that teachers send home ([home](https://noterush.app/)). |
| UI | Optional **landmark-note hints** that students outgrow. Optional themes (birds, space) **or plain traditional notation** ([home](https://noterush.app/)). |
| ✗ | The themes lean toward children's cartoons. Keep any illustration optional, as Note Rush does. |

### Complete Ear Trainer, Complete Music Reading Trainer and Complete Rhythm Trainer (Binary Guilt)
| | Finding |
|---|---|
| Audience | Musicians who want structured ear, reading and rhythm training ([CET](https://completeeartrainer.com/)). |
| Core loop | Chapters of drills. Each chapter opens with a **theory card** ([CET](https://completeeartrainer.com/)). |
| In | Answer buttons. The rhythm app teaches you to "read, recognize, **tap** and write rhythms" ([CRT](https://completerhythmtrainer.com/)). |
| Mot | **3 stars in every drill unlock the next chapter**, with 5 stars as "perfect". An Easy mode (12 chapters) and a Classic mode (28 chapters). Arcade mode. Custom drills ([CET](https://completeeartrainer.com/)). |
| T | Custom programmes for students, weekly drills, **private leaderboards**. Also runs in a web browser as Complete Music Trainer ([CET](https://completeeartrainer.com/)). |
| UI | Described as "Designed like a video game" with a "nice and clean user interface" ([CMRT](https://completemusicreadingtrainer.com/)). |
| ✗ | Star-gated unlocks block a learner who could already pass a later chapter [inference]. |

### Perfect Ear
| | Finding |
|---|---|
| Audience | Beginners to professionals. Teachers recommend it ([Play listing](https://play.google.com/store/apps/details?id=com.evilduck.musiciankit&hl=en_US)). |
| In | Answer buttons, **rhythm tapping**, rhythm imitation and singing into the microphone ([site](https://perfectear.app/), [Play listing](https://play.google.com/store/apps/details?id=com.evilduck.musiciankit&hl=en_US)). |
| Mot | Custom exercises, chords, scales and rhythm patterns ([Play listing](https://play.google.com/store/apps/details?id=com.evilduck.musiciankit&hl=en_US)). |
| ✗ | Reviewers report that **the metronome starts straight away** with no clear count-in, and that **it's not clear how to calibrate the microphone** ([Play reviews](https://play.google.com/store/apps/details?id=com.evilduck.musiciankit&hl=en_US), anecdotal). |

### Theta Music Trainer (web)
| | Finding |
|---|---|
| Audience | Ear-training and theory learners, and classes ([teacher guide](https://trainer.thetamusic.com/en/content/teachers-guide)). |
| Core loop | Short leveled games such as Chord Spells, Tone Trees and Key Puzzles (circle of fifths) ([piano games](https://trainer.thetamusic.com/en/content/piano-games)). |
| In | On-screen answers `[unverified]`. |
| Mot | The first three levels are free, plus weekly credits for higher levels ([teacher guide](https://trainer.thetamusic.com/en/content/teachers-guide)). |
| T | 30 student accounts, assignments and class progress tracking. **Students see a class leaderboard** ([teacher guide](https://trainer.thetamusic.com/en/content/teachers-guide)). The teacher guide sets out each game's levels in tables ([teacher guide](https://trainer.thetamusic.com/en/content/teachers-guide)). |
| ✗ | A credit meter that gates practice. Class leaderboards. |

### EarMaster (and EarMaster Cloud)
| | Finding |
|---|---|
| Audience | Schools, conservatories, choirs and studios on iOS, Android, Windows and Mac ([Cloud](https://www.earmaster.com/products/ear-training-sight-singing/earmaster-cloud-edition.html)). |
| In | Sight-singing through the microphone with feedback on pitch and rhythm ([Cloud](https://www.earmaster.com/products/ear-training-sight-singing/earmaster-cloud-edition.html)). |
| T | **Workbook Editor** (curriculum, pass mark per lesson, "send students back to practice if they fail"). **Assignment Manager** (whole class or one student). **Student Results** (percentages, filter by class, workbook or date, every attempt, export to print or CSV) ([Cloud](https://www.earmaster.com/products/ear-training-sight-singing/earmaster-cloud-edition.html)). |
| UI | A separate teacher app with a class roster: add students when they start and remove them when they leave ([Cloud](https://www.earmaster.com/products/ear-training-sight-singing/earmaster-cloud-edition.html)). |

### MuseScore note reading trainer (web)
| | Finding |
|---|---|
| Core loop | A note appears on the staff, you click the key on an on-screen piano, you hear the note and see whether you were right, and the next note appears ([trainer](https://musescore.com/tools/note-reading-trainer)). |
| UI | A single control row: Clef, Range, "Answer by", Sharps & flats, and **"Show note names"** (labelled keys that learners are told to switch off as soon as they can). A running score "0 / 0". The page teaches **landmark notes** ([trainer](https://musescore.com/tools/note-reading-trainer)). |

### Playground Sessions
| | Finding |
|---|---|
| In | **Mic Feedback** (acoustic piano, quick start) or a **cable** connection (USB or MIDI). The cable gives exact pitch and timing and **real-time feedback "not just at the end of a song or section"**. Use wired headphones in a quiet room ([support](https://support.playgroundsessions.com/hc/en-us/articles/40387576759956-What-is-the-difference-between-feedback-and-scoring-from-my-device-s-microphone-and-connecting-with-a-cable)). |
| Onboarding | Asks you to play the **lowest and highest key** to detect how many keys the keyboard has ([review](https://pianistscompass.org/reviews/apps/playground-sessions)). |
| FB | **Green** = correct, **red** = wrong, **pink** = rhythm or timing. A pop-up score at the end of each part offers repeat or next. Notation zoom. An on-screen keyboard under the score ([review](https://pianistscompass.org/reviews/apps/playground-sessions)). |
| UI | Per-lesson toggles: **metronome, backing track, count-in, finger numbers, note names, instant feedback, keyboard**, with separate volume levels. The reviewer praised fading note names out over time ([review](https://pianistscompass.org/reviews/apps/playground-sessions)). The dashboard shows playing time and note accuracy. Bootcamp levels are colour-coded ([review](https://pianistscompass.org/reviews/apps/playground-sessions)). |
| ✗ | The reviewer saw **every note green but a score of 83%**, and found timing errors scored inconsistently. A score has to be explainable from what the screen shows ([review](https://pianistscompass.org/reviews/apps/playground-sessions)). |

### Exam-prep: ABRSM and AMEB
| | Finding |
|---|---|
| ABRSM Music Theory Trainer | Grades 1–5, more than 6,000 questions, **each round unlocks the next level**. Marketed as "fun and addictive". The listing admits that notation is hard to read on phones: "best viewed on a tablet" ([Play listing](https://play.google.com/store/apps/details?id=org.abrsm.theoryworks&hl=en_US)). The package id `theoryworks` suggests it is the former *Theory Works* app `[inference]`. |
| ABRSM Music Theory Practice Platform | Practice papers that mirror the online Grade 1–5 exams, with **feedback on each question** ([platform](https://www.abrsm.org/en-us/for-learners/apps-and-practice-tools/music-theory-practice-platform)). |
| ABRSM Practice Partner | Play pieces at the original tempo or slower, with or without accompaniment, and **repeat tricky sections** ([apps page](https://www.abrsm.org/en-gb/apps-and-practice-tools)). |
| AMEB Online Theory Courses | Bite-sized lessons with unlimited practice exams for 12 months. They run on **the same software as the Online Exam**, so students get used to the exam platform ([AMEB spotlight](https://www.utas.edu.au/australian-music-examinations-board/ameb-news-and-events/ameb/spotlights/spotlight-on-online-theory-courses), [SCORE](https://score.ameb.edu.au/exams/online-theory)). |
| Design takeaway | Teens preparing for an exam want **exam-shaped practice**: grade labels (AMEB, ABRSM and Trinity grades), feedback on each question, and familiar exam answer formats `[inference]`. |

### Adjacent: forScore (music-stand reading)
Page-turner pedals are "simplified keyboards" that send **arrow keys, Space, Return or Page Up/Down**. forScore turns pages on those keys by default and also supports MIDI commands and AirPods head gestures ([forScore](http://forscore.co/documentation/page-turners)). This means a Stand-mode app gets pedal support for free if it maps those keys `[inference]`.

---

## 2. Component inventory

| Component | Seen in | States the design system must cover |
|---|---|---|
| **Notation staff / bar renderer** (SMuFL, Bravura) | All | Clef (treble, bass, alto, tenor), key and time signature, ledger lines, note `idle` / `current` / `answered-correct` / `answered-wrong` / `missed` / `hint`, zoom level, Stand scale, "show note names" overlay ([MuseScore](https://musescore.com/tools/note-reading-trainer), [Playground](https://pianistscompass.org/reviews/apps/playground-sessions)) |
| **Answer keypad** (letters, accidentals, interval and term choices) | musictheory.net, CET, Theta, ABRSM | `default` / `hover` / `focus` / `pressed` / `selected` / `correct` / `wrong` / `revealed` / `disabled`, plus a keyboard-shortcut hint on each key ([FAQ shortcuts](https://www.musictheory.net/faq)) |
| **On-screen piano** | musictheory.net, MuseScore, Simply Piano, Playground | key `idle` / `pressed` / `heard` (input echo) / `hint` / `correct` / `wrong`, optional labels, visible range, scroll ([Simply Piano](https://piano-help.hellosimply.com/en/articles/7943490-learning-with-simply-piano-the-basics)) |
| **Input source picker and status** (buttons, keyboard, piano, MIDI, mic, tap) | Playground, flowkey, Note Rush, Yousician | `not-set-up` / `requesting` / `connected (device name)` / `disconnected` / `denied` / `unsupported browser` ([Playground](https://support.playgroundsessions.com/hc/en-us/articles/40387576759956-What-is-the-difference-between-feedback-and-scoring-from-my-device-s-microphone-and-connecting-with-a-cable), [MDN Web MIDI](https://developer.mozilla.org/docs/Web/API/Web_MIDI_API)) |
| **Mic level / input-activity meter and detected-pitch readout** | Yousician, SRF | `silent` / `hearing` / `too quiet` / `clipping` / `pitch detected (note ± cents)` ([Yousician](https://support.yousician.com/hc/en-us/articles/203751452-Game-tab), [SRF intonation line](https://www.sightreadingfactory.com/focus/autoAssessment)) |
| **Tuner / intonation indicator** | SRF | `flat` / `in tune` / `sharp`, starting-pitch button ([SRF](https://www.sightreadingfactory.com/focus/autoAssessment)) |
| **Metronome and count-in** | SRF, Playground, Perfect Ear | tempo, beat-in-bar, `count-in` (visual prep beats) / `running` / `muted`, volume ([SRF](https://www.sightreadingfactory.com/focus/autoAssessment), [Playground](https://pianistscompass.org/reviews/apps/playground-sessions)) |
| **Tap-rhythm pad and timing feedback** | Perfect Ear, Complete Rhythm Trainer | `waiting` / `count-in` / `tap registered` / `early` / `on time` / `late` / `missed`, with ms offset ([Perfect Ear](https://perfectear.app/), [CRT](https://completerhythmtrainer.com/)) |
| **Play cursor and scrolling or waiting score** | flowkey, Piano Marvel, SRF | `running` / `waiting for input` (Wait Mode) / `paused` / `loop region` ([flowkey](https://www.flowkey.com/), [Piano Marvel](https://pianomarvel.com/en/teachers)) |
| **Feedback for each note or question** | All | correct, wrong, correct-after-hint (Simply Piano), timing, intonation. **Each must carry a shape or label as well as colour** ([Simply Piano](https://piano-help.hellosimply.com/en/articles/7943490-learning-with-simply-piano-the-basics), [SRF](https://www.sightreadingfactory.com/focus/autoAssessment)) |
| **Hint affordance** | Note Rush (landmarks), Simply Piano, MuseScore | `off` / `available` / `shown`, and whether a hint lowers the grade ([Note Rush](https://noterush.app/)) |
| **Practice toggles panel** | Playground, flowkey | metronome, count-in, note names, finger numbers, hands, instant feedback, timer visible ([Playground](https://pianistscompass.org/reviews/apps/playground-sessions), [Note Rush timer](https://noterush.app/)) |
| **Level picker** | SRF, CET, Theta, Note Rush | `locked?` (avoid hard locks) / `available` / `current` / `custom`, exam grade label ([SRF](https://www.sightreadingfactory.com/), [CET](https://completeeartrainer.com/)) |
| **Try progress bar / question counter** | musictheory.net, MuseScore | `n / total`, running score, optional timer ([MuseScore](https://musescore.com/tools/note-reading-trainer)) |
| **Result summary with grade** | SRF, Yousician, Playground | grade (A–D), breakdown by error type, "your best" next to "this Try", retry or next, review mistakes ([SRF](https://www.sightreadingfactory.com/focus/autoAssessment), [Yousician](https://support.yousician.com/hc/en-us/articles/208014795-Song-scoring-and-leaderboards)) |
| **Mistake review / annotated score / piano roll** | SRF | expected outline vs played fill, intonation line ([SRF](https://www.sightreadingfactory.com/focus/autoAssessment)) |
| **Practice calendar / streak** | Simply Piano, Piano Marvel, Yousician | `not practised today` (neutral, not alarming) / `practised` / rest day, month navigation ([Piano Marvel](https://pianomarvel.com/en/feature/dashboard), [Simply Piano](https://piano-help.hellosimply.com/en/articles/18698511-how-do-daily-streaks-work-in-simply-piano)) |
| **Progress chart over time** | Piano Marvel SASR, EarMaster | line or bar by date, dips shown honestly ([SASR](https://pianomarvel.com/en/feature/sasr)) |
| **Skill map / curriculum path** | CET chapters, Playground Bootcamp, AMEB courses | `not started` / `in progress` / `secure` / `needs review`, theory card per node ([CET](https://completeeartrainer.com/), [AMEB](https://www.utas.edu.au/australian-music-examinations-board/ameb-news-and-events/ameb/spotlights/spotlight-on-online-theory-courses)) |
| **Placement test** | Piano Marvel SASR, Playground key-range detection | `intro` / `adaptive question` / `result level` ([SASR](https://pianomarvel.com/en/feature/sasr), [Playground](https://pianistscompass.org/reviews/apps/playground-sessions)) |
| **Teacher roster** | EarMaster, Theta, SRF | student row: last active, assignment status, average, `late` ([EarMaster](https://www.earmaster.com/products/ear-training-sight-singing/earmaster-cloud-edition.html), [Theta](https://trainer.thetamusic.com/en/content/teachers-guide)) |
| **Assignment builder** | SRF, EarMaster, Note Rush, CET | level or custom note set, attempts, due date, strictness, pass mark ([SRF](https://www.sightreadingfactory.com/focus/assignmentsForEducators), [EarMaster](https://www.earmaster.com/products/ear-training-sight-singing/earmaster-cloud-edition.html)) |
| **Results table / export** | EarMaster, SRF gradebook | filter, per-attempt drill-down, CSV or print ([EarMaster](https://www.earmaster.com/products/ear-training-sight-singing/earmaster-cloud-edition.html)) |
| **Share progress report** | Tenuto | `ready` / `sent` ([Tenuto](https://www.musictheory.net/products/tenuto)) |
| **Permission pre-prompt** | (best practice) | `explain` / `browser prompt` / `granted` / `denied → fix steps` / `blocked by parental controls` ([web.dev](https://web.dev/articles/permissions-best-practices), [Simply Piano](https://piano-help.hellosimply.com/en/articles/12647864-enable-microphone-access-for-simply-piano)) |
| **Latency calibration** | Yousician | `instructions` / `measuring` / `result ms` / `retry` ([Yousician](https://support.yousician.com/hc/en-us/articles/203751452-Game-tab)) |
| **Celebration (rare)** | Simply Piano streak goals | Use only for milestones, and respect reduced motion ([Simply Piano](https://piano-help.hellosimply.com/en/articles/18698511-how-do-daily-streaks-work-in-simply-piano), [WCAG 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)) |

---

## 3. Page structures

| Page type | Seen in | Typical regions | Music Notes notes |
|---|---|---|---|
| **Home / dashboard** | Piano Marvel, Playground, Yousician | Continue tile, trainer tiles, practice minutes, streak, quick links ([PM dashboard](https://pianomarvel.com/en/feature/dashboard), [Playground](https://pianistscompass.org/reviews/apps/playground-sessions)) | Trainer tiles plus a calm "this week" strip. No leaderboard. |
| **Trainer start (Level picker and setup)** | SRF, MuseScore, musictheory.net customizer | Level or custom options, input picker, toggles, Start ([SRF](https://www.sightreadingfactory.com/), [MuseScore](https://musescore.com/tools/note-reading-trainer)) | Pick a Level before a Try. Show the exam grade label. |
| **Question / play screen** | All | Staff (dominant), answer area (keypad, piano or instrument), progress, input status, metronome ([musictheory.net](https://www.musictheory.net/exercises/keyboard), [SRF](https://www.sightreadingfactory.com/focus/autoAssessment)) | Stand knob: staff plus a minimal status bar, readable at 60–90 cm. |
| **Count-in / get-ready overlay** | SRF | Progress bar, then visual prep beats ([SRF](https://www.sightreadingfactory.com/focus/autoAssessment)) | Needed for tap, mic and MIDI play-through. |
| **Feedback / review** | SRF, Playground | Annotated staff, error breakdown, piano roll ([SRF](https://www.sightreadingfactory.com/focus/autoAssessment)) | Review each wrong Question. |
| **Results (end of Try)** | Yousician, Playground, SRF | Grade, breakdown, best vs now, Retry / Next / Review ([Yousician](https://support.yousician.com/hc/en-us/articles/208014795-Song-scoring-and-leaderboards)) | A–D grade, and the score must be explainable. |
| **History** | Piano Marvel SASR chart, EarMaster attempts | List of Attempts, filters, chart ([SASR](https://pianomarvel.com/en/feature/sasr), [EarMaster](https://www.earmaster.com/products/ear-training-sight-singing/earmaster-cloud-edition.html)) | Attempt list including abandoned Attempts. |
| **Statistics** | Playground dashboard, Piano Marvel | Accuracy, time, weakest items ([Playground](https://pianistscompass.org/reviews/apps/playground-sessions)) | Per-trainer accuracy, slowest notes and keys. |
| **Skill map / curriculum** | CET, Playground Bootcamp, AMEB courses | Chapters, nodes, theory cards ([CET](https://completeeartrainer.com/)) | Grade-aligned path. Never hard-locked. |
| **Settings: audio, MIDI, mic** | Yousician, Playground, flowkey | Input device, input-activity meter, latency calibration, buffer, headphones ([Yousician](https://support.yousician.com/hc/en-us/articles/203751452-Game-tab), [flowkey](https://help.flowkey.com/en/articles/651019-practicing-with-headphones)) | Includes Junior and Stand knobs, plus notation size. |
| **Permission flow** | Simply Piano help | Pre-prompt, OS prompt, denied recovery ([Simply Piano](https://piano-help.hellosimply.com/en/articles/12647864-enable-microphone-access-for-simply-piano), [web.dev](https://web.dev/articles/permissions-best-practices)) | Ask only when the user picks mic or MIDI. |
| **Onboarding / placement** | Piano Marvel SASR, Playground | Role (learner or teacher), instrument, exam board and grade, key-range or level test ([SASR](https://pianomarvel.com/en/feature/sasr), [Playground](https://pianistscompass.org/reviews/apps/playground-sessions)) | Optional, skippable. |
| **Teacher class view** | EarMaster, Theta, SRF | Roster, assignment status, results table, export ([EarMaster](https://www.earmaster.com/products/ear-training-sight-singing/earmaster-cloud-edition.html)) | No student-to-student ranking. |
| **Assignment builder** | SRF, EarMaster, Note Rush | Trainer, Level or custom set, attempts, due date, strictness ([SRF](https://www.sightreadingfactory.com/focus/assignmentsForEducators)) | Share by link or code `[inference]`. |
| **System states** | — | Empty history, offline (Tenuto works offline ([Tenuto](https://www.musictheory.net/products/tenuto))), unsupported browser (Web MIDI is not Baseline ([MDN](https://developer.mozilla.org/docs/Web/API/Web_MIDI_API))), device lost mid-Try, loading samples, error | Every input route needs a fallback to on-screen buttons. |

---

## 4. Accessibility and context findings

| Topic | Finding | Design implication |
|---|---|---|
| **Stand distance (60–90 cm)** | Visual acuity depends on the angle text subtends, so readable size grows in step with distance ([Material](https://m3.material.io/blog/designing-text-visual-acuity-research)). Interfaces read from far away use low density, few elements and larger type ([Amazon 10-ft UI](https://developer.amazon.com/docs/fire-tv/design-and-user-experience-guidelines.html)). Large-print music (MSN) is set to an **individually chosen stave height in mm**, with **fewer bars per line** and **phrase-aligned systems** ([UKAAF MSN](https://www.ukaaf.org/wp-content/uploads/2020/02/B016-UKAAF-Modified-Stave-Notation-March-2019.pdf)). The ABRSM app says phone screens are too small for notation ([ABRSM](https://play.google.com/store/apps/details?id=org.abrsm.theoryworks&hl=en_US)). | The Stand knob scales the staff space unit and the type together. Show one bar or phrase per screen. Status is reduced to glanceable glyphs. Doubling the reading distance needs roughly double the size `[inference]`. |
| **Hands-busy input** | Page-turner pedals send arrow keys, Space and Return ([forScore](http://forscore.co/documentation/page-turners)). Wait Mode moves on when the right note is played ([flowkey](https://www.flowkey.com/)). Every function must work from the keyboard, and single-key shortcuts must be possible to turn off or remap ([WCAG 2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html)). | Stand mode: the instrument (MIDI or mic) answers, a pedal key moves on, and nothing has to be touched. Make shortcuts remappable. |
| **Timing** | Users need to be able to turn off, adjust or extend time limits ([WCAG 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)). Note Rush lets you hide the timer ([Note Rush](https://noterush.app/)). | The timer is optional and hidden by default in Junior. Timing affects the grade only when the Level says so. |
| **Mic permission** | Ask after a user action, explain the benefit, offer an alternative, and never ask on page load ([web.dev](https://web.dev/articles/permissions-best-practices)). iOS parental controls can block the mic ([Simply Piano](https://piano-help.hellosimply.com/en/articles/12647864-enable-microphone-access-for-simply-piano)). | A pre-prompt card appears when "Microphone" is chosen. The denied state shows fix steps and offers on-screen buttons. A child-specific blocked state is needed. |
| **MIDI** | `requestMIDIAccess` needs a secure context and may prompt ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/requestMIDIAccess)). Web MIDI is **not Baseline** ([MDN](https://developer.mozilla.org/docs/Web/API/Web_MIDI_API)). Safari has no Web MIDI ([secondary source](https://midi.aidxn.com/blog/web-midi-browser-support-2026/), `[unverified against vendor]`). | The MIDI status component needs an `unsupported browser` state that names the alternatives. |
| **Latency and calibration** | Output latency varies by platform and hardware ([MDN outputLatency](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/outputLatency)). Yousician offers latency calibration and buffer size settings ([Yousician](https://support.yousician.com/hc/en-us/articles/203751452-Game-tab)). A cable is more accurate than a mic, and wired headphones help ([Playground](https://support.playgroundsessions.com/hc/en-us/articles/40387576759956-What-is-the-difference-between-feedback-and-scoring-from-my-device-s-microphone-and-connecting-with-a-cable)). Browser mic processing (echo cancellation, noise suppression, gain control) can be read through track settings ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/MediaTrackSettings/echoCancellation)). Users ask for mic calibration guidance ([Perfect Ear reviews](https://play.google.com/store/apps/details?id=com.evilduck.musiciankit&hl=en_US)). | A tap-along calibration screen with the offset in ms. Turn browser voice processing off for pitch detection `[inference]`. Tap timing tolerance is set per Level. |
| **Colour-blind safe right/wrong** | Colour must not be the only way to show information ([WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)). Graphical objects need 3:1 contrast ([WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)). SRF uses green, red and orange, and Playground uses green, red and pink ([SRF](https://www.sightreadingfactory.com/focus/autoAssessment), [review](https://pianistscompass.org/reviews/apps/playground-sessions)). Simply Piano avoids green for correct and uses blue ([Simply Piano](https://piano-help.hellosimply.com/en/articles/7943490-learning-with-simply-piano-the-basics)). | Right and wrong need a glyph (✓ ✗), a notehead shape change or ring, and text in the result. Avoid pairing red with green. A screen-reader status message comes with each answer ([WCAG 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)). |
| **Dyslexia and notation** | In a study of 72 Dutch children aged 8–13, **enlarged staves and all stems in one direction reduced mistakes**, while **coloured staff lines did not help and were sometimes counterproductive** ([Flach et al. 2016](https://journals.sagepub.com/doi/10.1177/0255761414546245)). BDA guidance: keep instructions short, chunk the material, use colour or overlays only if the person finds them useful ([BDA](https://www.bdadyslexia.org.uk/advice/educators/music-and-dyslexia-1-1)). | Offer a staff-size option and an optional "uniform stems" rendering. **Do not ship coloured staff lines as a dyslexia feature.** Offer an optional page tint. Keep instructions to one line. |
| **Children's UI** | Tapping big targets is easy for all children, but dragging is hard for young ones. Children aged 6–8 can manage simple clicks and simple keyboard use ([NN/g](https://www.nngroup.com/articles/children-ux-physical-development/), [report](https://www.nngroup.com/reports/children-on-the-web/)). Minimum targets are 24 px, with 44 px as the enhanced size ([WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)). Gamified apps can create "exit dark patterns" that make it hard for children to stop ([IDC paper](https://dl.acm.org/doi/full/10.1145/3773077.3806127)). | Junior: 44 px or larger targets, no drag-to-answer, fewer choices per Question, a clear way to stop and save. |
| **Motion and flashing** | Motion triggered by an interaction must be possible to turn off, and nothing may flash more than three times a second ([WCAG 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)). | The metronome pulse must not flash, even at high tempo. Celebrations respect `prefers-reduced-motion`. |
| **Screen readers** | The musictheory.net ear-training exercises are meant to work with a screen reader ([FAQ](https://www.musictheory.net/faq)). | The staff needs a text alternative (for example "Treble clef, note on 2nd line") `[inference]`. |

---

## 5. Motivation patterns

### Fits the brief (light encouragement)
| Pattern | Evidence |
|---|---|
| Practice calendar that **lights up** a day when you practise; a quiet grey state otherwise | [Piano Marvel](https://pianomarvel.com/en/feature/dashboard) (keep the indicator, drop the leaderboard) |
| **Weekly** rather than daily continuity | [Yousician](https://support.yousician.com/hc/en-us/articles/201558312-How-to-navigate-in-Yousician), [Simply Piano weekly](https://piano-help.hellosimply.com/en/articles/15496066-how-do-weekly-streaks-work-in-simply-piano) |
| A session goal the learner sets, in minutes or Questions | [Yousician](https://support.yousician.com/hc/en-us/articles/201558312-How-to-navigate-in-Yousician), [Piano Marvel monthly goals](https://pianomarvel.com/en/feature/dashboard) |
| "Your best" shown next to "this Try" (comparing with yourself only) | [Yousician](https://support.yousician.com/hc/en-us/articles/208014795-Song-scoring-and-leaderboards), [Tenuto](https://www.musictheory.net/products/tenuto) |
| Timer can be hidden, and hints fade out (landmarks, note names) | [Note Rush](https://noterush.app/), [MuseScore](https://musescore.com/tools/note-reading-trainer), [Playground](https://pianistscompass.org/reviews/apps/playground-sessions) |
| Honest progress chart that shows dips | [Piano Marvel SASR](https://pianomarvel.com/en/feature/sasr) |
| Celebration only on a rare milestone such as a goal reached | [Simply Piano streak goals](https://piano-help.hellosimply.com/en/articles/18698511-how-do-daily-streaks-work-in-simply-piano) |
| Teacher sees the work done; no ranking between students | [EarMaster](https://www.earmaster.com/products/ear-training-sight-singing/earmaster-cloud-edition.html) |
| Illustration optional, with "traditional notation" as an equal choice | [Note Rush](https://noterush.app/) |

### Avoid
| Pattern | Evidence |
|---|---|
| Leagues and leaderboards, the main source of complaints about Duolingo's gamification | [Gamification misuse study](https://arxiv.org/html/2203.16175) |
| Streak freezes, automatic resets and "keep your 🔥" loss-aversion | [Simply Piano](https://piano-help.hellosimply.com/en/articles/18698511-how-do-daily-streaks-work-in-simply-piano) |
| Streak and practice-minute leaderboards, public song leaderboards, class leaderboards | [Piano Marvel](https://pianomarvel.com/en/feature/dashboard), [Yousician](https://support.yousician.com/hc/en-us/articles/208014795-Song-scoring-and-leaderboards), [Theta](https://trainer.thetamusic.com/en/content/teachers-guide) |
| Retention mechanics that make it hard for a child to stop | [IDC exit dark patterns](https://dl.acm.org/doi/full/10.1145/3773077.3806127) |
| "Fun and addictive" framing | [ABRSM trainer listing](https://play.google.com/store/apps/details?id=org.abrsm.theoryworks&hl=en_US) |
| Hard star-gated unlocks (3★ to open the next chapter) and credits that ration practice | [CET](https://completeeartrainer.com/), [Theta](https://trainer.thetamusic.com/en/content/teachers-guide) |
| Arcade point totals that don't match what the learner saw (all green but 83%) | [Playground review](https://pianistscompass.org/reviews/apps/playground-sessions), [Yousician points](https://support.yousician.com/hc/en-us/articles/208014795-Song-scoring-and-leaderboards) |
| Cartoon mascots and themes as the default skin; emoji-laden copy | [Note Rush themes](https://noterush.app/) (optional there), [Simply Piano copy](https://piano-help.hellosimply.com/en/articles/7943490-learning-with-simply-piano-the-basics) |

---

## 6. Gaps no surveyed app covers well
- **A Stand-distance mode** as a first-class setting. Only notation zoom ([Playground](https://pianistscompass.org/reviews/apps/playground-sessions)) and large-print guidance ([UKAAF](https://www.ukaaf.org/wp-content/uploads/2020/02/B016-UKAAF-Modified-Stave-Notation-March-2019.pdf)) exist.
- **One input model across six routes** (buttons, keyboard, on-screen piano, MIDI, mic, tap). Each app supports a subset, and Playground and flowkey treat mic vs MIDI as two separate set-ups ([Playground](https://support.playgroundsessions.com/hc/en-us/articles/40387576759956-What-is-the-difference-between-feedback-and-scoring-from-my-device-s-microphone-and-connecting-with-a-cable)).
- **Theory drills plus exam-board grade labels in one calm UI.** Board apps are exam-shaped ([AMEB](https://www.utas.edu.au/australian-music-examinations-board/ameb-news-and-events/ameb/spotlights/spotlight-on-online-theory-courses), [ABRSM](https://www.abrsm.org/en-us/for-learners/apps-and-practice-tools/music-theory-practice-platform)) but aren't trainers built around a daily habit.
- **Colour-independent right/wrong** on the staff. The documented feedback of SRF, Simply Piano and Playground is described by colour alone ([SRF](https://www.sightreadingfactory.com/focus/autoAssessment), [Simply Piano](https://piano-help.hellosimply.com/en/articles/7943490-learning-with-simply-piano-the-basics), [Playground](https://pianistscompass.org/reviews/apps/playground-sessions)).
