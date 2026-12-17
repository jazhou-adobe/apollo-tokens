import type { ReactNode } from 'react';
import { Illustrative, Section, StateLabel, SubSection } from './primitives';
import { LandmarkScope } from './landmark-scope';
import { Calibration, CountIn, InputSource, LevelMeter, Metronome, MicChip, MidiStatus, PermissionCard, PitchMeter, TapPad, type CalibrationState, type LevelState, type MicState, type MidiState, type PermissionState, type PitchState } from './music/audio';
import { CalibrationFlow, InputSourceFlow, MeterSimulator, MicChipToggle } from './music/audio-demos';
import { IntervalNumberQuestion, IntervalSizeQuestion, KeypadStates, KeysQuestion, NoteNameQuestion, PianoQuestion, SelectableQuestion, TermQuestion, TimeClassQuestion, VerdictQuestion } from './music/demos';
import { Feedback, ShortcutHints } from './music/feedback';
import { Piano } from './music/piano';
import { ScoreScroll } from './music/score-scroll';
import { Staff, type StaffBar } from './music/staff';
import { EarTrainingDemo, FingerboardQuestion, HintQuestion, InstrumentJudgeDemo, SpanQuestion } from './music/coverage-demos';
import { Fingerboard } from './music/fingerboard';
import { Hint } from './music/hint';
import { Keypad } from './music/keypad';
import { PerformanceRoll } from './music/performance-roll';
import { Playback, type PlaybackState } from './music/playback';
import { ScorePages } from './music/score-pages';

export const MUSIC_WIDGET_INDEX: { id: string; label: string }[] = [
  { id: 'mw-staff', label: 'Staff' },
  { id: 'mw-decorations', label: 'Cursor, highlight, note marks' },
  { id: 'mw-selectable', label: 'Selectable staff' },
  { id: 'mw-score-scroll', label: 'Scrolling score' },
  { id: 'mw-intonation', label: 'Intonation marks' },
  { id: 'mw-span', label: 'Span marking' },
  { id: 'mw-score-pages', label: 'Paged score' },
  { id: 'mw-performance-roll', label: 'Expected-vs-played roll' },
  { id: 'mw-keypad', label: 'Answer keypads' },
  { id: 'mw-keypad-states', label: 'Keypad states' },
  { id: 'mw-ear-training', label: 'Ear training' },
  { id: 'mw-hint', label: 'Hint control' },
  { id: 'mw-fingerboard', label: 'String fingerboard' },
  { id: 'mw-piano', label: 'On-screen piano' },
  { id: 'mw-feedback', label: 'Feedback panel' },
  { id: 'mw-shortcuts', label: 'Shortcut hints' },
  { id: 'mw-playback', label: 'Question playback' },
  { id: 'mw-instrument', label: 'Instrument and transposition' },
  { id: 'mw-input-source', label: 'Input source' },
  { id: 'mw-permission', label: 'Permission card' },
  { id: 'mw-midi', label: 'MIDI status' },
  { id: 'mw-mic', label: 'Mic chip and meters' },
  { id: 'mw-calibration', label: 'Calibration' },
  { id: 'mw-metronome', label: 'Metronome and count-in' },
  { id: 'mw-tap-pad', label: 'Tap pad' },
];

// ---------- notation fixtures (illustrative) ----------

const SCALE_BARS: StaffBar[] = [
  { notes: [{ pitch: 'G4' }, { pitch: 'A4' }, { pitch: 'B4' }, { pitch: 'C5' }] },
  { notes: [{ pitch: 'D5', duration: 'eighth' }, { pitch: 'E5', duration: 'eighth' }, { pitch: 'F#5', duration: 'eighth' }, { pitch: 'G5', duration: 'eighth' }, { pitch: 'A5', duration: 'half' }] },
  { notes: [{ pitch: 'G5', duration: 'quarter', dotted: true }, { pitch: 'F5', duration: 'eighth' }, { pitch: 'E5' }, { pitch: 'C6' }], term: { kind: 'dynamic', text: 'mf' } },
  { notes: [{ pitch: 'G4', duration: 'whole' }], term: { kind: 'sign', text: 'fermata' }, barline: 'final' },
];

const CLEF_SPECIMENS: { clef: 'treble' | 'bass' | 'alto' | 'tenor'; keySignature: number; time: [number, number]; bars: StaffBar[]; words: string }[] = [
  {
    clef: 'treble',
    keySignature: 4,
    time: [3, 4],
    bars: [{ notes: [{ pitch: 'C#4' }, { pitch: 'E4' }, { pitch: 'G#4' }] }, { notes: [{ pitch: 'B5', duration: 'half', dotted: true }], barline: 'final' }],
    words: 'Treble clef, E major (four sharps), 3/4: C♯ on a ledger line below, E, G♯; then a dotted minim B above the staff.',
  },
  {
    clef: 'bass',
    keySignature: -5,
    time: [4, 4],
    bars: [{ notes: [{ pitch: 'Db3', duration: 'eighth' }, { pitch: 'F3', duration: 'eighth' }, { pitch: 'Ab3', duration: 'eighth' }, { pitch: 'Dn3', duration: 'eighth' }, { pitch: 'E2', duration: 'half' }] }, { notes: [{ rest: true, duration: 'half' }, { pitch: 'C4' }, { rest: true }], barline: 'final' }],
    words: 'Bass clef, D♭ major (five flats), 4/4: beamed quavers with a D natural, a low E on a ledger line, rests and middle C above.',
  },
  {
    clef: 'alto',
    keySignature: 3,
    time: [6, 8],
    bars: [{ notes: [{ pitch: 'C4', duration: 'eighth' }, { pitch: 'D4', duration: 'eighth' }, { pitch: 'E4', duration: 'eighth' }, { pitch: 'F#4', duration: 'quarter', dotted: true }] }, { notes: [{ pitch: 'A4', duration: 'half', dotted: true }], barline: 'final' }],
    words: 'Alto clef, A major (three sharps), 6/8: three quavers beamed together, a dotted crotchet, then a dotted minim.',
  },
  {
    clef: 'tenor',
    keySignature: -2,
    time: [2, 2],
    bars: [{ notes: [{ pitch: 'Bb3', duration: 'half' }, { pitch: 'Eb4', duration: 'half' }] }, { notes: [{ pitch: 'D4', duration: 'whole' }], barline: 'final' }],
    words: 'Tenor clef, B♭ major (two flats), 2/2: B♭ and E♭ minims, then a semibreve D.',
  },
];

const GRAND_UPPER: StaffBar[] = [
  { notes: [{ pitch: 'E5' }, { pitch: 'D5' }, { pitch: 'C5' }, { pitch: 'D5' }] },
  { notes: [{ pitch: 'E5', duration: 'half' }, { pitch: 'E5', duration: 'half' }], barline: 'repeat-end' },
];
const GRAND_LOWER: StaffBar[] = [{ notes: [{ pitch: 'C3', duration: 'whole' }] }, { notes: [{ pitch: 'G2', duration: 'half' }, { pitch: 'C3', duration: 'half' }] }];

const RHYTHM_BARS: StaffBar[] = [
  { notes: [{ duration: 'quarter' }, { duration: 'eighth' }, { duration: 'eighth' }, { duration: 'quarter', dotted: true }, { duration: 'eighth' }], barline: 'repeat-start' },
  { notes: [{ duration: 'half' }, { rest: true, duration: 'quarter' }, { duration: 'quarter' }], barline: 'repeat-end' },
];

const MARK_BARS: StaffBar[] = [
  {
    notes: [
      { pitch: 'G4', mark: { result: 'correct', label: 'Right' } },
      { pitch: 'A4', mark: { result: 'incorrect', label: 'You played B', short: 'B' }, ghost: 'B4' },
      { pitch: 'C5', mark: { result: 'missed', label: 'Missed' } },
      { pitch: 'B4', mark: { result: 'hint', label: 'Hint used' }, name: true },
    ],
  },
  {
    notes: [
      { pitch: 'D5', mark: { result: 'early', label: '−85 ms early', short: '−85', outside: true } },
      { pitch: 'C5', mark: { result: 'on-time', label: 'On time' } },
      { pitch: 'B4', mark: { result: 'late', label: '+40 ms late', short: '+40' } },
      { pitch: 'G4' },
    ],
    barline: 'final',
  },
];

const CURSOR_BARS: StaffBar[] = [
  { notes: [{ pitch: 'E4' }, { pitch: 'G4' }, { pitch: 'C5' }, { pitch: 'E5' }] },
  { notes: [{ pitch: 'D5', duration: 'half' }, { pitch: 'B4', duration: 'half' }], barline: 'final' },
];

const INTONATION_BARS: StaffBar[] = [
  {
    notes: [
      { pitch: 'A4', mark: { result: 'correct', label: 'In tune' } },
      { pitch: 'B4', mark: { result: 'sharp', label: '12 cents sharp', short: '+12' } },
      { pitch: 'C5', mark: { result: 'flat', label: '28 cents flat', short: '−28', outside: true } },
      { pitch: 'D5', mark: { result: 'sharp', label: '31 cents sharp', short: '+31', outside: true } },
    ],
    barline: 'final',
  },
];

/** Twelve bars in G major, phrased in twos: a scan-drill excerpt too long for one Stand plate. */
const PAGED_BARS: StaffBar[] = [
  { notes: [{ pitch: 'G4' }, { pitch: 'B4' }, { pitch: 'D5' }, { pitch: 'B4' }] },
  { notes: [{ pitch: 'C5', duration: 'half' }, { pitch: 'A4', duration: 'half' }] },
  { notes: [{ pitch: 'B4' }, { pitch: 'G4' }, { pitch: 'A4' }, { pitch: 'F#4' }] },
  { notes: [{ pitch: 'G4', duration: 'whole' }], barline: 'double' },
  { notes: [{ pitch: 'D5' }, { pitch: 'C5' }, { pitch: 'B4' }, { pitch: 'A4' }] },
  { notes: [{ pitch: 'B4', duration: 'half' }, { pitch: 'G4', duration: 'half' }] },
  { notes: [{ pitch: 'E5' }, { pitch: 'D5' }, { pitch: 'C5' }, { pitch: 'B4' }] },
  { notes: [{ pitch: 'A4', duration: 'whole' }], barline: 'double' },
  { notes: [{ pitch: 'G4' }, { pitch: 'A4' }, { pitch: 'B4' }, { pitch: 'C5' }] },
  { notes: [{ pitch: 'D5', duration: 'half' }, { pitch: 'G5', duration: 'half' }] },
  { notes: [{ pitch: 'F#5' }, { pitch: 'D5' }, { pitch: 'A4' }, { pitch: 'F#4' }] },
  { notes: [{ pitch: 'G4', duration: 'whole' }], barline: 'final' },
];

const ROLL_BARS: StaffBar[] = [
  { notes: [{ pitch: 'C4' }, { pitch: 'D4' }, { pitch: 'E4' }, { pitch: 'F4' }] },
  { notes: [{ pitch: 'G4', duration: 'half' }, { pitch: 'E4' }, { pitch: 'C4' }], barline: 'final' },
];
const ROLL_EXPECTED = [
  { pitch: 'C4', start: 0, length: 1 },
  { pitch: 'D4', start: 1, length: 1 },
  { pitch: 'E4', start: 2, length: 1 },
  { pitch: 'F4', start: 3, length: 1 },
  { pitch: 'G4', start: 4, length: 2 },
  { pitch: 'E4', start: 6, length: 1 },
  { pitch: 'C4', start: 7, length: 1 },
];
const ROLL_PLAYED = [
  { pitch: 'C4', start: 0.02, length: 0.9, cents: 4 },
  { pitch: 'D4', start: 1.15, length: 0.8, cents: -6 },
  { pitch: 'E4', start: 2, length: 0.9, cents: -22 },
  { pitch: 'F#4', start: 3, length: 0.9, cents: 2 },
  { pitch: 'G4', start: 4.03, length: 1.9, cents: 8 },
  null,
  { pitch: 'C4', start: 6.9, length: 1, cents: 0 },
];

const PLAYBACK_STATES: { state: PlaybackState; title: string }[] = [
  { state: 'loading', title: 'loading' },
  { state: 'ready', title: 'ready' },
  { state: 'playing', title: 'playing (bar 2 sounding)' },
  { state: 'ended', title: 'ended · one replay used' },
];
const INNER_HEARING_BARS: StaffBar[] = [
  { notes: [{ pitch: 'D4' }, { pitch: 'F#4' }, { pitch: 'A4' }, { pitch: 'F#4' }] },
  { notes: [{ pitch: 'G4' }, { pitch: 'E4' }, { pitch: 'C#5', duration: 'half' }] },
  { notes: [{ pitch: 'D5', duration: 'whole' }], barline: 'final' },
];

// ---------- static galleries ----------

function Gallery<T extends string>({ states, render }: { states: { state: T; title: string }[]; render: (state: T) => ReactNode }) {
  return (
    <div className="mn-preview-grid" data-cols="2">
      {states.map(({ state, title }) => (
        <div key={state} className="mn-preview-stack" data-gap="tight">
          <StateLabel>{title}</StateLabel>
          {render(state)}
        </div>
      ))}
    </div>
  );
}

const PERMISSION_STATES: { state: PermissionState; title: string }[] = [
  { state: 'explain', title: 'explain' },
  { state: 'requesting', title: 'requesting' },
  { state: 'granted', title: 'granted' },
  { state: 'denied', title: 'denied' },
  { state: 'blocked', title: 'blocked' },
];
const MIDI_PERMISSION_STATES: { state: PermissionState; title: string }[] = [
  { state: 'explain', title: 'explain (MIDI)' },
  { state: 'unsupported', title: 'unsupported (MIDI)' },
  { state: 'insecure', title: 'insecure (MIDI)' },
];
const MIDI_STATES: { state: MidiState; title: string }[] = [
  { state: 'not-set-up', title: 'not-set-up' },
  { state: 'requesting', title: 'requesting' },
  { state: 'connected', title: 'connected' },
  { state: 'hearing', title: 'hearing' },
  { state: 'disconnected', title: 'disconnected' },
  { state: 'denied', title: 'denied' },
  { state: 'unsupported', title: 'unsupported' },
  { state: 'fallback', title: 'fallback' },
];
const MIC_STATES: { state: MicState; title: string }[] = [
  { state: 'off', title: 'off' },
  { state: 'listening', title: 'listening' },
  { state: 'hearing', title: 'hearing' },
  { state: 'too-quiet', title: 'too-quiet' },
  { state: 'paused', title: 'paused' },
  { state: 'denied', title: 'denied' },
];
const LEVEL_STATES: { state: LevelState; title: string }[] = [
  { state: 'silent', title: 'silent' },
  { state: 'too-quiet', title: 'too-quiet' },
  { state: 'good', title: 'good' },
  { state: 'clipping', title: 'clipping' },
];
const PITCH_STATES: { state: PitchState; title: string; cents: number }[] = [
  { state: 'none', title: 'none', cents: 0 },
  { state: 'flat', title: 'flat', cents: -18 },
  { state: 'in-tune', title: 'in-tune', cents: 3 },
  { state: 'sharp', title: 'sharp', cents: 12 },
];
const CALIBRATION_STATES: { state: CalibrationState; title: string }[] = [
  { state: 'instructions', title: 'instructions' },
  { state: 'measuring', title: 'measuring' },
  { state: 'result', title: 'result' },
  { state: 'failed', title: 'failed' },
];

export function MusicWidgetsSection() {
  return (
    <Section
      id="music-widgets"
      title="Music widgets"
      lead="The reading plate, the answer area and the audio inputs. State is drawn around the notation, never in its ink."
    >
      <SubSection id="mw-staff" title="Staff" note=".mn-staff · treble, bass, alto and tenor clefs, Key signatures in standard order, Time signatures, ledger lines, accidentals, beams, rests, Terms, dynamics and Signs. Sized only by staff-space: Junior enlarges it and shows note names; Stand doubles it and keeps one or two bars a line. Systems break at phrase boundaries and never shrink notes.">
        <div className="mn-preview-row">
          <Illustrative />
        </div>
        <Staff keySignature={1} time={[4, 4]} bars={SCALE_BARS} description="Four bars in G major, 4/4: a rising line with quavers beamed in pairs, a dotted rhythm, mf, and a final G with a fermata." />
        <div className="mn-preview-grid" data-cols="2">
          {CLEF_SPECIMENS.map((specimen) => (
            <div key={specimen.clef} className="mn-preview-stack" data-gap="tight">
              <StateLabel>{specimen.clef} clef</StateLabel>
              <Staff clef={specimen.clef} keySignature={specimen.keySignature} time={specimen.time} bars={specimen.bars} description={specimen.words} />
            </div>
          ))}
        </div>
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>.mn-staff--grand</StateLabel>
            <Staff variant="grand" time={[4, 4]} bars={GRAND_UPPER} lowerBars={GRAND_LOWER} description="Grand staff, 4/4: a melody in the treble over a bass line, ending with a repeat barline." />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>.mn-staff--rhythm</StateLabel>
            <Staff variant="rhythm" time={[4, 4]} bars={RHYTHM_BARS} description="One-line rhythm staff in 4/4 between repeat barlines: crotchet, two quavers, dotted crotchet, quaver; minim, crotchet rest, crotchet." />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>Uniform stems setting</StateLabel>
            <Staff uniformStems time={[4, 4]} bars={[SCALE_BARS[0], { ...SCALE_BARS[1], barline: 'final' }]} description="The same rising line with every stem up (the uniform stems setting)." />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>Note names on</StateLabel>
            <Staff showNoteNames time={[4, 4]} bars={[{ ...CURSOR_BARS[0], barline: 'final' }]} description="E, G, C, E rising in the treble clef with each note's name under it." />
          </div>
        </div>
      </SubSection>

      <SubSection id="mw-decorations" title="Cursor, highlight and note marks" note=".mn-cursor (cyan, where you are now) · .mn-highlight (yellow fill plus an ink arrow) · .mn-note-mark (solid ring and check, dashed ring and cross with the right note as an outlined ghost, dash, timing ticks). Ink never changes colour. Stand shortens mark words and thickens the cursor.">
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>cursor · note, with a label</StateLabel>
            <Staff bars={CURSOR_BARS} cursor={{ scope: 'note', bar: 0, note: 2, label: 'Now' }} description="Four notes then two minims; the cursor is on the third note." />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>cursor · interval</StateLabel>
            <Staff bars={CURSOR_BARS} cursor={{ scope: 'interval', bar: 0, note: 1, toNote: 2 }} description="The cursor brackets the second Interval: G to C." />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>cursor · bar</StateLabel>
            <Staff bars={CURSOR_BARS} cursor={{ scope: 'bar', bar: 1, label: 'Bar 2' }} description="The cursor brackets bar 2." />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>cursor · beat</StateLabel>
            <Staff time={[4, 4]} bars={CURSOR_BARS} cursor={{ scope: 'beat', bar: 0, note: 1 }} description="A beat rule above beat 2 of bar 1." />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>cursor · question</StateLabel>
            <Staff bars={CURSOR_BARS} cursor={{ scope: 'question', bar: 0, label: 'Question 1' }} description="Two Questions on one plate; the first is outlined." />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>highlight · a hint on one note</StateLabel>
            <Staff bars={CURSOR_BARS} highlight={{ bar: 0, note: 2, label: 'Hint' }} description="The third note is highlighted as a hint." />
          </div>
        </div>
        <div className="mn-preview-stack" data-gap="tight">
          <StateLabel>note marks: correct · incorrect with ghost · missed · hint · early (outside the window) · on time · late (inside)</StateLabel>
          <Staff time={[4, 4]} bars={MARK_BARS} phrase={2} description="Eight answered notes, each with its result written under it." />
        </div>
      </SubSection>

      <SubSection id="mw-selectable" title="Selectable staff" note=".mn-staff--selectable · one tab stop: Left and Right move note by note, Up and Down between systems, 1–9 pick the nth note, Space or Enter marks it. Stand pedals send the same arrows.">
        <SelectableQuestion />
      </SubSection>

      <SubSection id="mw-score-scroll" title="Scrolling score" note=".mn-score-scroll · Play (Space) counts in a bar, then the plate glides under the play cursor; with reduced motion it pages and the cursor steps note to note. Wait mode (on by default in Junior) holds the cursor until the note is played: press its letter. Stand keeps a bar ahead in view.">
        <div className="mn-preview-row">
          <Illustrative />
        </div>
        <ScoreScroll live waitMode lookAhead={false} />
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>waiting · look-ahead mask</StateLabel>
            <ScoreScroll state="waiting" at={18} waitMode lookAhead label="Look-ahead line" />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>ended · results as note marks</StateLabel>
            <ScoreScroll state="ended" at={64} label="Finished line" />
          </div>
        </div>
      </SubSection>

      <SubSection id="mw-intonation" title="Intonation marks" note=".mn-note-mark data-result flat / sharp · the mic route found the right note, out of tune. An arrow (up: sharp, down: flat) beside the cents in words; ink inside the Level's tolerance, incorrect outside it. Stand prints the short form (+12) and the feedback sentence keeps the words.">
        <div className="mn-preview-row">
          <Illustrative />
        </div>
        <Staff time={[4, 4]} bars={INTONATION_BARS} description="Four notes played on the mic route, each with how in tune it was written under it." />
      </SubSection>

      <SubSection id="mw-span" title="Span marking" note=".mn-staff--selectable in span mode · .mn-staff__span is one bracket from the first to the last marked note, broken at a system end. Space or Enter starts a span on the focused note, Shift with Left or Right extends it, Shift-click sets its last note, Escape clears it; the span reads “Bars 2–3, notes 1–5”.">
        <SpanQuestion />
      </SubSection>

      <SubSection id="mw-score-pages" title="Paged score" note=".mn-score-pages · a page at a time; pages break only between phrases and reprint the clef and Key signature. Turn with Right, Page Down or Space (pedals), back with Left, Page Up or Shift+Space; Home and End jump. Stand holds two systems of two bars a page. Every page prints.">
        <div className="mn-preview-row">
          <Illustrative />
        </div>
        <ScorePages label="Scan drill" keySignature={1} time={[4, 4]} bars={PAGED_BARS} />
      </SubSection>

      <SubSection id="mw-performance-roll" title="Expected-vs-played roll" note=".mn-performance-roll · beside the written plate: each written note an outlined box (numbered), what was played a filled bar on the same pitch rows and beats. Each note has a glyph and short words on the roll and a sentence in the list; a wrong pitch sits on its own row, a missed note keeps a dashed outline, an extra note a dashed fill.">
        <div className="mn-preview-row">
          <Illustrative>Illustrative Try</Illustrative>
        </div>
        <PerformanceRoll label="Rising line, Try 3" time={[4, 4]} bars={ROLL_BARS} expected={ROLL_EXPECTED} played={ROLL_PLAYED} extra={[{ pitch: 'D4', start: 6.4, length: 0.4 }]} tempo={80} />
      </SubSection>

      <SubSection id="mw-keypad" title="Answer keypads" note=".mn-keypad · letters and accidentals, Interval sizes and numbers, Keys grid, Time classes, Term choices and verdicts. Each Question works with clicks or the keys shown on the caps; results show on the key, on the plate and in the feedback. Junior hides caps and shows only the Level's choices; Stand enlarges keys and accepts Space and Return for Next.">
        <div className="mn-preview-row">
          <Illustrative>Illustrative Questions</Illustrative>
        </div>
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>--letters + --accidentals (all four clefs, in turn)</StateLabel>
            <NoteNameQuestion />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>--interval-number</StateLabel>
            <IntervalNumberQuestion />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>--interval-size (three Intervals, the cursor moves on)</StateLabel>
            <IntervalSizeQuestion />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>--time-class</StateLabel>
            <TimeClassQuestion />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>--choices (a Term&apos;s Meaning)</StateLabel>
            <TermQuestion />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>--verdict</StateLabel>
            <VerdictQuestion />
          </div>
        </div>
        <div className="mn-preview-stack" data-gap="tight">
          <StateLabel>--keys (a letter, then 1 ♮ · 2 ♯ · 3 ♭; arrows move in the grid)</StateLabel>
          <KeysQuestion />
        </div>
      </SubSection>

      <SubSection id="mw-keypad-states" title="Keypad states" note="Default, selected, correct, incorrect with the revealed answer, and disabled with its reason. Correct is a filled key with a check and “Right”; the revealed answer is an outline with “Answer”.">
        <KeypadStates />
      </SubSection>

      <SubSection id="mw-ear-training" title="Ear training" note="A listening Question is .mn-playback above the answer area, then the answer route, then feedback that names the fact. Interval by Interval name (.mn-keypad--interval-name), chord quality (.mn-keypad--chord-quality), rhythm (which bar you heard, .mn-keypad--choices), melody dictation (piano, MIDI or letters onto the staff). Nothing plays until you press Play; Replay is counted.">
        <div className="mn-preview-row">
          <Illustrative>Illustrative Questions</Illustrative>
        </div>
        <EarTrainingDemo />
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>--chord-quality · revealed answer</StateLabel>
            <Keypad variant="chord-quality" label="Chord quality example" results={{ major: 'incorrect', minor: 'revealed' }} answered />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>--interval-name · all twelve</StateLabel>
            <Keypad variant="interval-name" label="Interval name example" />
          </div>
        </div>
      </SubSection>

      <SubSection id="mw-hint" title="Hint control" note=".mn-hint · off, available and shown. Before it is used it says whether it changes the grade; once shown it stays for the Question, the plate highlights the target and the feedback says “Hint used”. H shows it while the Question owns focus.">
        <HintQuestion />
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>available · counts</StateLabel>
            <Hint state="available" grade="counts" hint="Middle C sits on the ledger line below the staff." />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>shown · free</StateLabel>
            <Hint state="shown" grade="none" hint="Middle C sits on the ledger line below the staff." />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>off</StateLabel>
            <Hint state="off" grade="none" hint="" />
          </div>
        </div>
      </SubSection>

      <SubSection id="mw-fingerboard" title="String fingerboard" note=".mn-fingerboard · strings as rows (highest at the top, as in tablature), Open then each first-position stop; the nut is the heavy line after Open, frets show only on guitar. Display draws finger numbers; answer makes every stop a button in a grid (arrows move, Enter chooses). Right is a filled disc and “Right”, the revealed answer an outlined stop and “Answer”, your wrong stop a dashed outline and “Your answer”.">
        <div className="mn-preview-row">
          <Illustrative>Illustrative fingering</Illustrative>
        </div>
        <FingerboardQuestion />
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>display · violin, D major scale on D and A</StateLabel>
            <Fingerboard instrument="violin" label="D major, first position: D and A strings" stops={['D4:0', 'D4:2', 'D4:4', 'D4:5', 'A4:0', 'A4:2', 'A4:4', 'A4:5']} />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>display · cello with a mic echo (heard)</StateLabel>
            <Fingerboard instrument="cello" label="C major on the C string, mic listening" stops={['C2:0', 'C2:2', 'C2:4', 'C2:5']} heard="C2:4" />
          </div>
        </div>
      </SubSection>

      <SubSection id="mw-piano" title="On-screen piano" note=".mn-piano · press a key, or use Left and Right by semitone and Enter. Black keys take pointer input when they are at least 24 CSS px wide (they derive from piano-key-width); the row shows as many octaves as fit and the octave buttons move the range rather than shrinking keys. Junior widens keys and names every key; Stand uses it as an echo.">
        <PianoQuestion />
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>heard · hint · names on</StateLabel>
            <Piano octaves={1} showLabels keys={{ E4: { state: 'heard' }, 'F#4': { state: 'hint' } }} />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>incorrect · revealed</StateLabel>
            <Piano octaves={1} keys={{ A4: { result: 'incorrect' }, 'Bb4': { result: 'revealed' } }} />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>correct · pressed</StateLabel>
            <Piano octaves={1} keys={{ D4: { result: 'correct' }, G4: { state: 'pressed' } }} />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>echo (MIDI or mic; no touch)</StateLabel>
            <Piano octaves={1} echo keys={{ 'D4': { state: 'heard' }, 'F#4': { state: 'heard' } }} />
          </div>
        </div>
      </SubSection>

      <SubSection id="mw-feedback" title="Feedback panel" note=".mn-feedback · the verdict, the musical fact and, after anything wrong, the right answer. Never a red or green panel, never a shake. Stand puts the mark, verdict and fact on one line and leaves the answer on the plate.">
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>correct</StateLabel>
            <LandmarkScope name="Right">
              <Feedback result="correct" verdict="Right" fact="E to C is a minor 6th up." />
            </LandmarkScope>
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>incorrect, with Why?</StateLabel>
            <LandmarkScope name="Not this time">
              <Feedback result="incorrect" verdict="Not this time" fact="E to C is a minor 6th up." answer="You chose 5th. It's a 6th." why="Count the letters from E up to C, including both: E F G A B C is six." />
            </LandmarkScope>
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>partial · hinted</StateLabel>
            <LandmarkScope name="Partial, hinted">
              <Feedback result="partial" verdict="3 of 4 right" fact="Six sharps is F♯ major." answer="Question 2: you chose C♯ major. It's F♯ major." hinted />
            </LandmarkScope>
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>Junior copy</StateLabel>
            <LandmarkScope name="Junior copy">
              <Feedback result="incorrect" verdict="Nearly" fact="That note is F♯." answer="You chose G. It's F♯." />
            </LandmarkScope>
          </div>
        </div>
      </SubSection>

      <SubSection id="mw-shortcuts" title="Shortcut hints" note=".mn-shortcut-hints · collapsed under the answer area; hidden on touch-only devices and by default in Junior; Stand lists only the pedal keys.">
        <ShortcutHints
          open
          items={[
            { keys: ['A', '–', 'G'], action: 'Note letters' },
            { keys: ['1', '♮', '2', '♯', '3', '♭'], action: 'Accidentals' },
            { keys: ['H'], action: 'Hint' },
            { keys: ['↵', 'Space'], action: 'Next Question', pedal: true },
            { keys: ['←'], action: 'Replay', pedal: true },
          ]}
        />
      </SubSection>

      <SubSection id="mw-playback" title="Question playback" note=".mn-playback · plays a plate, a starting pitch, a tonic chord, an Interval, a melody or a rhythm on this device, only after you press Play (or Space on the region): nothing autoplays. While playing, the sounding bar carries the bar cursor (a bracket, never a fill behind notation). Replay is counted; Slower plays at two thirds of the tempo. Inner hearing reads silently first.">
        <div className="mn-preview-row">
          <Illustrative />
        </div>
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>Starting pitch</StateLabel>
            <Playback label="Play the starting pitch" content="pitch" notes={[['A4']]} replays={3} />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>Tonic chord</StateLabel>
            <Playback label="Play the tonic chord" content="chord" notes={[['D4', 'F#4', 'A4']]} />
          </div>
        </div>
        <div className="mn-preview-stack" data-gap="tight">
          <StateLabel>Inner hearing: tonic chord, 20 seconds of silent reading, then the plate</StateLabel>
          <Playback label="Inner hearing" content="plate" bars={INNER_HEARING_BARS} keySignature={2} time={[4, 4]} tonic={['D4', 'F#4', 'A4']} readSeconds={20} replays={1} description="Three bars in D major, 4/4: read them silently, then hear them." />
        </div>
        <Gallery states={PLAYBACK_STATES} render={(state) => <Playback label={`Playback, ${state}`} content="plate" bars={INNER_HEARING_BARS.slice(0, 2)} keySignature={2} time={[4, 4]} state={state} replaysUsed={1} soundingBar={1} description="Two bars in D major." />} />
        <div className="mn-preview-stack" data-gap="tight">
          <StateLabel>reading · countdown</StateLabel>
          <Playback label="Playback, reading" content="plate" bars={INNER_HEARING_BARS} keySignature={2} time={[4, 4]} state="reading" readSeconds={20} secondsLeft={14} description="Three bars in D major." />
        </div>
      </SubSection>

      <SubSection id="mw-instrument" title="Instrument and transposition" note=".mn-instrument-picker · the brief's seven instruments with their clefs, the transposition in words with written and sounding notes, and a typical written range. Mic and MIDI judge the written note through the transposition: simulate the mic to see a Clarinet in B♭ marked right for the note it reads.">
        <InstrumentJudgeDemo />
      </SubSection>

      <SubSection id="mw-input-source" title="Input source" note=".mn-input-source · choose how to answer. Picking MIDI or Microphone opens the permission card inline. The browser's answer is simulated here; Web MIDI support is detected for real. Stand lists hands-free routes first.">
        <InputSourceFlow />
        <div className="mn-preview-stack" data-gap="tight">
          <StateLabel>A rhythm Trainer, with an unavailable route</StateLabel>
          <InputSource options={['tap', 'keyboard', 'midi', 'mic']} value="tap" unavailable={{ mic: 'Not available in this browser' }} />
        </div>
      </SubSection>

      <SubSection id="mw-permission" title="Permission card" note=".mn-permission-card · asked only after the learner picks mic or MIDI; every state in words; warning tone for denied, blocked, unsupported and insecure, never destructive. Junior shortens the reason and names a grown-up.">
        <Gallery states={PERMISSION_STATES} render={(state) => <PermissionCard device="mic" state={state} />} />
        <Gallery states={MIDI_PERMISSION_STATES} render={(state) => <PermissionCard device="midi" state={state} />} />
      </SubSection>

      <SubSection id="mw-midi" title="MIDI status" note=".mn-midi-status · full form in settings, compact in the Try bar. A disconnect pauses the Question inline and offers buttons.">
        <Gallery states={MIDI_STATES} render={(state) => <MidiStatus state={state} />} />
        <div className="mn-preview-row">
          <MidiStatus compact state="connected" device="P-45" />
          <MidiStatus compact state="hearing" device="P-45" heard="D4" />
        </div>
      </SubSection>

      <SubSection id="mw-mic" title="Mic chip, level meter and pitch meter" note=".mn-mic-chip · .mn-level-meter · .mn-pitch-meter. No glowing dots or peak flashes: an icon, a word and a boundary. Drag the simulated inputs to move through the states.">
        <div className="mn-preview-grid" data-cols="2">
          <MeterSimulator />
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>Toggle (pause listening)</StateLabel>
            <MicChipToggle />
          </div>
        </div>
        <Gallery states={MIC_STATES} render={(state) => <MicChip state={state} />} />
        <Gallery states={LEVEL_STATES} render={(state) => <LevelMeter state={state} />} />
        <Gallery states={PITCH_STATES.map(({ state, title }) => ({ state, title }))} render={(state) => <PitchMeter state={state} cents={PITCH_STATES.find((p) => p.state === state)!.cents} />} />
      </SubSection>

      <SubSection id="mw-calibration" title="Calibration" note=".mn-calibration · level, pitch and tap timing in three steps. Start runs a simulated measurement; Retry shows the failure copy. Junior adds the grown-up path.">
        <CalibrationFlow />
        <Gallery states={CALIBRATION_STATES.filter((s) => s.state !== 'instructions')} render={(state) => <Calibration state={state} />} />
      </SubSection>

      <SubSection id="mw-metronome" title="Metronome and count-in" note=".mn-metronome · .mn-count-in · the current beat takes the cyan boundary; nothing flashes; above 180 beats a minute only the downbeat changes. The first bar is a count-in. Sound plays only after you press Start.">
        <Metronome live />
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>running · beat 3</StateLabel>
            <Metronome state="running" current={2} />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>muted (visual beats only)</StateLabel>
            <Metronome state="muted" current={0} beats={3} tempo={96} />
          </div>
        </div>
        <Gallery
          states={[
            { state: 'waiting', title: 'count-in · waiting' },
            { state: 'counting', title: 'count-in · counting' },
            { state: 'done', title: 'count-in · done' },
          ]}
          render={(state) => <CountIn state={state as 'waiting' | 'counting' | 'done'} current={2} />}
        />
      </SubSection>

      <SubSection id="mw-tap-pad" title="Tap pad" note=".mn-tap-pad · Start (or Space on the pad), count in, then tap with a pointer or Space. Ticks sit under the written rhythm: on time, early, late and extra each have a position, a glyph and words; missed notes carry a mark. Junior keeps offsets in the disclosure; Stand enlarges the pad.">
        <div className="mn-preview-row">
          <Illustrative />
        </div>
        <TapPad live />
        <div className="mn-preview-stack" data-gap="tight">
          <StateLabel>scored (illustrative Try)</StateLabel>
          <TapPad state="scored" />
        </div>
        <div className="mn-preview-grid" data-cols="2">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>count-in</StateLabel>
            <TapPad state="count-in" />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>listening</StateLabel>
            <TapPad state="listening" />
          </div>
        </div>
      </SubSection>
    </Section>
  );
}
