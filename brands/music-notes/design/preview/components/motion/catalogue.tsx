import { AnswerMarkDemo, FeedbackRevealDemo, HintRevealDemo, KeypadPressDemo, NoteMarkDemo, PianoEchoDemo, PianoPressDemo, SpanMarkDemo } from './demos/answering';
import { BannerDemo, BulkTrayDemo, DialogDemo, DisclosureDemo, MenuDemo, PopoverDemo, SheetDemo, SkeletonDemo, TabsDemo, ToastDemo } from './demos/presence';
import { MilestoneDemo, PracticeLogDemo, PracticeWeekDemo, SkillMapDemo, TryStepDemo } from './demos/progress';
import { CursorAdvanceDemo, HighlightDemo, PageTurnDemo, PlaybackBarDemo, PlayCursorDemo, QuestionSwapDemo } from './demos/reading';
import { CountInDemo, LevelMeterDemo, ListeningDemo, MetronomeDemo, PitchNeedleDemo, TapHitDemo, TapMarkDemo } from './demos/timing';
import type { MotionDemo } from './types';

// One live demo per pattern id in components/motion.json. Each wraps the real widget in its recipe class from
// preview/music-notes-motion.css; the intro says what to do.
export const DEMOS: Record<string, MotionDemo> = {
  'keypad-press': { intro: 'Press and hold a letter, then tap several quickly: each press retargets from where the key is.', node: <KeypadPressDemo /> },
  'piano-press': { intro: 'Touch the keys. Each dips from its top edge while held and comes straight back up.', node: <PianoPressDemo /> },
  'piano-echo': { intro: 'Play a simulated MIDI phrase. The echo piano lights each heard key and lets it go on note-off; it takes no touch.', node: <PianoEchoDemo /> },
  'answer-mark': { intro: 'Answer with any number. A right and a wrong answer land the same calm way; nothing shakes.', node: <AnswerMarkDemo /> },
  'note-mark-reveal': { intro: 'Mark the line again: each note’s mark lands left to right, one stagger apart.', node: <NoteMarkDemo /> },
  'span-mark': { intro: 'Click a note, then Shift-click another (or Shift and an arrow): the bracket fades in on each change and never travels between ends. Under reduced motion it appears at once.', node: <SpanMarkDemo /> },
  'hint-reveal': { intro: 'Show a hint: its text and the plate highlight fade in together and stay for the Question. Next Question lets you show it again. Under reduced motion they appear at once.', node: <HintRevealDemo /> },
  'feedback-reveal': { intro: 'Answer right, then wrong. The panel rises into place the same way for both.', node: <FeedbackRevealDemo /> },
  'question-swap': { intro: 'Press Next Question: the prompt and plate fade in where the last ones were. Switch to Pop-up Score to see its fold on top.', node: <QuestionSwapDemo /> },
  'cursor-advance': { intro: 'Answer each note: the cursor glides to the next one, across the barline too.', node: <CursorAdvanceDemo /> },
  'highlight-appear': { intro: 'Ask for a Hint: the highlight fades in behind its note, once.', node: <HighlightDemo /> },
  'page-turn': { intro: 'Turn pages with the buttons or the arrow keys on the page, quickly too: each new page slides in from the side you turned towards and the old one is gone at once. Under reduced motion it just appears.', node: <PageTurnDemo /> },
  'playback-bar': { intro: 'Press Play: the bar cursor follows the sound from bar to bar and goes when it ends. Under reduced motion it jumps bar to bar.', node: <PlaybackBarDemo /> },
  'play-cursor': { intro: 'Press Play: the score moves under a fixed cursor at the tempo. Turn on reduced motion to see it step.', node: <PlayCursorDemo /> },
  'count-in-pulse': { intro: 'Start the count-in: each numeral takes the boundary and settles on its beat.', node: <CountInDemo /> },
  'metronome-beat': { intro: 'Start the metronome. Beats change state; nothing flashes or glows.', node: <MetronomeDemo /> },
  'tap-hit': { intro: 'Press Start, then tap the pad (or press Space) with the rhythm. The pad compresses on each tap.', node: <TapHitDemo /> },
  'tap-timing-mark': { intro: 'Score the line again: each tick and its timing glyph fade in where it landed.', node: <TapMarkDemo /> },
  'level-meter': { intro: 'Sing a simulated phrase: the fill follows the level, smoothed, with no peak flash.', node: <LevelMeterDemo /> },
  'pitch-needle': { intro: 'Go flatter and sharper: the needle glides to each estimate.', node: <PitchNeedleDemo /> },
  'listening-breath': { intro: 'Start listening: the mic icon breathes three times and rests. Play G and Hearing replaces it.', node: <ListeningDemo /> },
  'dialog-enter': { intro: 'Rename the assignment, then Save, Cancel, Close or Escape: it leaves faster than it came. Open it again while it closes and it stays.', node: <DialogDemo /> },
  'sheet-slide': { intro: 'Open each sheet: it slides from its own edge and back to the same edge.', node: <SheetDemo /> },
  'banner-enter': { intro: 'Lose the connection: the banner fades in place. Send a newer notice: the text changes without replaying. Dismiss removes it at once; show it again to replay. Under reduced motion it appears at once.', node: <BannerDemo /> },
  'bulk-tray-enter': { intro: 'Tick a row: the tray rises in. Clear the selection: it sinks away; tick again while it leaves and it stays. Under reduced motion it appears and goes at once.', node: <BulkTrayDemo /> },
  'popover-origin': { intro: 'Press the info button: the toggletip grows out of its corner and shrinks back into it.', node: <PopoverDemo /> },
  'menu-origin': { intro: 'Open the sort menu, then choose or press Escape: it shrinks back under its button.', node: <MenuDemo /> },
  'toast-replace': { intro: 'Press one button, then another: the new toast rises while the old one steps back. Dismiss sinks it.', node: <ToastDemo /> },
  'disclosure-unfold': { intro: 'Open Why?: the chevron turns and the explanation fades in below.', node: <DisclosureDemo /> },
  'tabs-switch': { intro: 'Switch tabs with a pointer or the arrow keys: the underline changes and the panel fades in.', node: <TabsDemo /> },
  'skeleton-loading': { intro: 'Load again: the rows breathe three times while busy, then the History fades in where they were.', node: <SkeletonDemo /> },
  'try-progress-step': { intro: 'Press Next Question: the answered step inks and the boundary moves on.', node: <TryStepDemo /> },
  'practice-week-fill': { intro: 'Open Home again: the week’s marks fade in left to right.', node: <PracticeWeekDemo /> },
  'skill-map-focus': { intro: 'Find where I am: the current skill scrolls into view and its Here mark fades in.', node: <SkillMapDemo /> },
  'practice-log-entry': { intro: 'Add to log: the new entry fades in at the top while the rest stay put. Delete one, then Undo: it comes back in place the same way. Under reduced motion entries appear at once.', node: <PracticeLogDemo /> },
  milestone: { intro: 'Earn it again: the card appears and the emblem settles once. Continue fades it away.', node: <MilestoneDemo /> },
};
