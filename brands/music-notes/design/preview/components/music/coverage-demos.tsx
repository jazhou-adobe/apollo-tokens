'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Question, nextHint, replayHint } from './demos';
import { Fingerboard, BOARDS, pitchAtStop, type StringInstrument } from './fingerboard';
import { Hint, type HintGrade } from './hint';
import { InstrumentPicker } from './instrument';
import { INSTRUMENTS, soundingOf, writtenFromHeard, type InstrumentId } from './instruments';
import { DEFAULT_KEYS, Keypad, type KeyResult, type KeypadKey, type KeypadVariant } from './keypad';
import { Piano } from './piano';
import { Playback } from './playback';
import { Staff, type StaffBar, type StaffSpan } from './staff';
import { midiOf, parsePitch, pitchFromMidi, pitchLabel, type Pitch } from './theory';
import { MusicIcon } from './icons';

// Working Questions for the coverage additions: ear training (name what you hear, melody dictation), span marking,
// fingerboard answers, the hint control and the instrument's transposition. All Questions are illustrative.

/** A small controlled chip radio group (preview chooser between demo modes). */
function ChipChoice<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  const labelId = useId();
  const refs = useRef(new Map<T, HTMLButtonElement>());
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = options[(index + step + options.length) % options.length].id;
    onChange(next);
    refs.current.get(next)?.focus();
  };
  return (
    <div className="mn-preview-stack" data-gap="tight">
      <span id={labelId} className="mn-field__label">
        {label}
      </span>
      <div className="mn-chip-group" role="radiogroup" aria-labelledby={labelId}>
        {options.map((option, index) => (
          <button
            key={option.id}
            ref={(element) => {
              if (element) refs.current.set(option.id, element);
              else refs.current.delete(option.id);
            }}
            type="button"
            role="radio"
            className="mn-chip"
            aria-checked={option.id === value}
            tabIndex={option.id === value ? 0 : -1}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {option.id === value ? <MusicIcon name="check" /> : null}
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------- ear training: name what you hear ----------

export type EarKind = 'interval' | 'chord' | 'rhythm' | 'melody';

interface HeardQuestion {
  notes: string[][];
  beats?: number[];
  answer: string;
  fact: string;
}

const RHYTHM_CHOICES: StaffBar[] = [
  { notes: [{ duration: 'quarter' }, { duration: 'quarter' }, { duration: 'half' }], barline: 'double' },
  { notes: [{ duration: 'quarter' }, { duration: 'eighth' }, { duration: 'eighth' }, { duration: 'half' }], barline: 'double' },
  { notes: [{ duration: 'half' }, { duration: 'quarter' }, { duration: 'eighth' }, { duration: 'eighth' }], barline: 'final' },
];
const RHYTHM_KEYS: KeypadKey[] = [
  { id: '1', label: 'Bar 1', caption: 'crotchet, crotchet, minim', kbd: '1' },
  { id: '2', label: 'Bar 2', caption: 'crotchet, two quavers, minim', kbd: '2' },
  { id: '3', label: 'Bar 3', caption: 'minim, crotchet, two quavers', kbd: '3' },
];

const EAR: Record<Exclude<EarKind, 'melody'>, { prompt: string; content: 'interval' | 'chord' | 'rhythm'; play: string; variant: KeypadVariant; keys: KeypadKey[]; label: string; questions: HeardQuestion[]; it: (word: string) => string }> = {
  interval: {
    prompt: 'Listen, then name the Interval.',
    content: 'interval',
    play: 'Play the Interval',
    variant: 'interval-name',
    keys: (DEFAULT_KEYS['interval-name'] ?? []).filter((key) => ['m3', 'M3', 'P4', 'P5', 'M6', 'P8'].includes(key.id)),
    label: 'Interval name',
    questions: [
      { notes: [['C4'], ['A4']], answer: 'M6', fact: 'C up to A is a major 6th: 9 semitones.' },
      { notes: [['E4'], ['G4']], answer: 'm3', fact: 'E up to G is a minor 3rd: 3 semitones.' },
      { notes: [['D4'], ['A4']], answer: 'P5', fact: 'D up to A is a perfect 5th: 7 semitones.' },
      { notes: [['F4'], ['Bb4']], answer: 'P4', fact: 'F up to B♭ is a perfect 4th: 5 semitones.' },
    ],
    it: (word) => `It's a ${word}.`,
  },
  chord: {
    prompt: 'Listen, then name the chord quality.',
    content: 'chord',
    play: 'Play the chord',
    variant: 'chord-quality',
    keys: DEFAULT_KEYS['chord-quality'] ?? [],
    label: 'Chord quality',
    questions: [
      { notes: [['C4', 'E4', 'G4']], answer: 'major', fact: 'C E G is a major triad: a major 3rd, then a minor 3rd.' },
      { notes: [['A3', 'C4', 'E4']], answer: 'minor', fact: 'A C E is a minor triad: a minor 3rd, then a major 3rd.' },
      { notes: [['B3', 'D4', 'F4']], answer: 'diminished', fact: 'B D F is a diminished triad: two minor 3rds.' },
      { notes: [['C4', 'E4', 'G#4']], answer: 'augmented', fact: 'C E G♯ is an augmented triad: two major 3rds.' },
    ],
    it: (word) => `It's ${word.toLowerCase()}.`,
  },
  rhythm: {
    prompt: 'Listen, then choose the bar you heard.',
    content: 'rhythm',
    play: 'Play the rhythm',
    variant: 'choices',
    keys: RHYTHM_KEYS,
    label: 'Which bar did you hear?',
    questions: [
      { notes: [['E5'], ['E5'], ['E5'], ['E5']], beats: [1, 0.5, 0.5, 2], answer: '2', fact: 'Bar 2 is a crotchet, two quavers, then a minim.' },
      { notes: [['E5'], ['E5'], ['E5'], ['E5']], beats: [2, 1, 0.5, 0.5], answer: '3', fact: 'Bar 3 is a minim, a crotchet, then two quavers.' },
      { notes: [['E5'], ['E5'], ['E5']], beats: [1, 1, 2], answer: '1', fact: 'Bar 1 is two crotchets, then a minim.' },
    ],
    it: (word) => `It's ${word}.`,
  },
};

function NameItQuestion({ kind }: { kind: Exclude<EarKind, 'melody'> }) {
  const setup = EAR[kind];
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [replayRequest, setReplayRequest] = useState(0);
  const question = setup.questions[index % setup.questions.length];
  const correct = chosen === question.answer;
  const results: Record<string, KeyResult> = chosen ? (correct ? { [chosen]: 'correct' } : { [chosen]: 'incorrect', [question.answer]: 'revealed' }) : {};
  const word = (id: string) => String(setup.keys.find((key) => key.id === id)?.label ?? id);
  const answer = (id: string) => {
    if (!chosen) setChosen(id);
  };
  // After answering an Interval, the two notes appear on a plate so the learner sees what they heard.
  const shownPlate =
    kind === 'interval' && chosen ? (
      <Staff
        bars={[{ notes: [{ pitch: question.notes[0][0], duration: 'half', name: true }, { pitch: question.notes[1][0], duration: 'half', name: true, mark: correct ? { result: 'correct', label: 'Right' } : { result: 'incorrect', label: word(question.answer), short: question.answer } }], barline: 'final' }]}
        description="The two notes you heard, now written."
      />
    ) : kind === 'rhythm' ? (
      <Staff variant="rhythm" time={[4, 4]} bars={RHYTHM_CHOICES} description="Three bars of rhythm on one line, bar 1, bar 2 and bar 3. One of them plays." />
    ) : null;
  return (
    <Question
      prompt={setup.prompt}
      plate={
        <div className="mn-preview-stack" data-gap="tight">
          <Playback key={index} label={setup.play} content={setup.content} notes={question.notes} beats={question.beats} tempo={kind === 'rhythm' ? 80 : 72} replayRequest={replayRequest} />
          {shownPlate}
        </div>
      }
      answer={<Keypad variant={setup.variant} label={setup.label} keys={setup.keys} results={results} answered={!!chosen} onAnswer={answer} />}
      feedback={
        chosen
          ? {
              result: correct ? 'correct' : 'incorrect',
              verdict: correct ? 'Right' : 'Not this time',
              fact: question.fact,
              answer: correct ? undefined : `You chose ${word(chosen)}. ${setup.it(word(question.answer))}`,
              focusNext: true,
              onReplay: () => setReplayRequest((n) => n + 1),
              onNext: () => {
                setIndex(index + 1);
                setChosen(null);
              },
            }
          : null
      }
      hints={[{ keys: ['Space'], action: 'Play (on the Play button)', pedal: true }, ...(kind === 'interval' ? [] : [{ keys: ['1', '–', String(setup.keys.length)], action: 'Choose an answer' }]), replayHint, nextHint]}
      onShortcut={(key) => {
        if (kind !== 'interval' && /^[1-9]$/.test(key) && Number(key) <= setup.keys.length) {
          const id = setup.keys.find((k) => k.kbd === key)?.id;
          if (id) answer(id);
          return true;
        }
        return false;
      }}
    />
  );
}

// ---------- ear training: melody dictation (piano or letters onto the staff) ----------

const DICTATION = ['E4', 'D4', 'C4', 'D4'];
const pitchText = (pitch: Pitch) => `${pitch.letter}${pitch.alter > 0 ? '#'.repeat(pitch.alter) : 'b'.repeat(-pitch.alter)}${pitch.octave}`;

function DictationQuestion() {
  const [round, setRound] = useState(0);
  const [entered, setEntered] = useState<string[]>([DICTATION[0]]);
  const [checked, setChecked] = useState(false);
  const [replayRequest, setReplayRequest] = useState(0);
  const full = entered.length === DICTATION.length;
  const add = (pitch: string) => {
    if (!checked && !full) setEntered([...entered, pitch]);
  };
  // A letter lands in the octave nearest the note before it.
  const addLetter = (letter: string) => {
    const previous = midiOf(parsePitch(entered[entered.length - 1]));
    const candidates = [3, 4, 5].map((octave) => `${letter}${octave}`);
    add(candidates.reduce((best, text) => (Math.abs(midiOf(parsePitch(text)) - previous) < Math.abs(midiOf(parsePitch(best)) - previous) ? text : best)));
  };
  const removeLast = () => {
    if (!checked && entered.length > 1) setEntered(entered.slice(0, -1));
  };
  const right = entered.filter((pitch, i) => midiOf(parsePitch(pitch)) === midiOf(parsePitch(DICTATION[i]))).length;
  const bars: StaffBar[] = [
    {
      notes: entered.map((pitch, i) => ({
        pitch,
        mark: !checked || i === 0 ? undefined : midiOf(parsePitch(pitch)) === midiOf(parsePitch(DICTATION[i])) ? { result: 'correct' as const, label: 'Right' } : { result: 'incorrect' as const, label: `It was ${pitchLabel(parsePitch(DICTATION[i]))}`, short: pitchLabel(parsePitch(DICTATION[i])) },
        ghost: checked && midiOf(parsePitch(pitch)) !== midiOf(parsePitch(DICTATION[i])) ? DICTATION[i] : undefined,
      })),
      barline: 'final',
    },
  ];
  return (
    <Question
      prompt="Listen, then write the melody. The first note is given: E."
      plate={
        <div className="mn-preview-stack" data-gap="tight">
          <Playback key={round} label="Play the melody" content="melody" notes={DICTATION.map((pitch) => [pitch])} replayRequest={replayRequest} />
          <Staff key={`staff-${round}`} time={[4, 4]} bars={bars} description={`Your melody so far, in the treble clef: ${entered.map((p) => pitchLabel(parsePitch(p))).join(', ')}.`} />
          <p className="mn-preview-caption" role="status">
            {checked ? `${right} of ${DICTATION.length} notes right.` : `${entered.length} of ${DICTATION.length} notes written.`}
          </p>
        </div>
      }
      answer={
        <div className="mn-preview-stack" data-gap="tight">
          <Piano octaves={1} keys={checked ? Object.fromEntries(DICTATION.map((pitch) => [pitch, { result: 'revealed' as const }])) : {}} onKey={(pitch) => add(pitchText(pitch))} />
          <Keypad variant="letters" label="Note letter" answered={checked} disabledReason={full && !checked ? 'All four notes are written: check them, or remove the last one.' : undefined} onAnswer={addLetter} />
          <div className="mn-preview-row">
            <button type="button" className="mn-button mn-button--secondary" aria-disabled={checked || entered.length < 2 ? 'true' : undefined} onClick={removeLast}>
              Remove last note
            </button>
            <button type="button" className="mn-button" aria-disabled={!full || checked ? 'true' : undefined} onClick={() => full && setChecked(true)}>
              Check
            </button>
          </div>
        </div>
      }
      feedback={
        checked
          ? {
              result: right === DICTATION.length ? 'correct' : right > 1 ? 'partial' : 'incorrect',
              verdict: right === DICTATION.length ? 'Right' : `${right} of ${DICTATION.length} right`,
              fact: 'The melody steps down E, D, C, then back up to D.',
              answer: right === DICTATION.length ? undefined : 'The right notes are outlined on the staff with their names.',
              focusNext: true,
              onReplay: () => setReplayRequest((n) => n + 1),
              onNext: () => {
                setRound(round + 1);
                setEntered([DICTATION[0]]);
                setChecked(false);
              },
            }
          : null
      }
      hints={[{ keys: ['A', '–', 'G'], action: 'Write a note' }, { keys: ['⌫'], action: 'Remove last note' }, replayHint, nextHint]}
      onShortcut={(key) => {
        if (/^[a-g]$/i.test(key)) {
          addLetter(key.toUpperCase());
          return true;
        }
        if (key === 'Backspace') {
          removeLast();
          return true;
        }
        return false;
      }}
    />
  );
}

/** A listening Question: Question playback, an answer route and feedback that names the fact. */
export function EarQuestion({ kind = 'interval' }: { kind?: EarKind }) {
  return kind === 'melody' ? <DictationQuestion /> : <NameItQuestion kind={kind} />;
}

/** The ear-training Questions with a chooser between them. */
export function EarTrainingDemo() {
  const [kind, setKind] = useState<EarKind>('interval');
  return (
    <div className="mn-preview-stack">
      <ChipChoice
        label="Listening Question"
        value={kind}
        onChange={setKind}
        options={[
          { id: 'interval', label: 'Interval' },
          { id: 'chord', label: 'Chord quality' },
          { id: 'rhythm', label: 'Rhythm' },
          { id: 'melody', label: 'Melody dictation' },
        ]}
      />
      <EarQuestion key={kind} kind={kind} />
    </div>
  );
}

// ---------- span marking: pattern spotter ----------

const SPOTTER_BARS: StaffBar[] = [
  { notes: [{ pitch: 'C4' }, { pitch: 'E4' }, { pitch: 'G4' }, { pitch: 'E4' }] },
  { notes: [{ pitch: 'D4' }, { pitch: 'E4' }, { pitch: 'F4' }, { pitch: 'G4' }] },
  { notes: [{ pitch: 'A4', duration: 'half' }, { pitch: 'G4' }, { pitch: 'E4' }] },
  { notes: [{ pitch: 'C4', duration: 'whole' }], barline: 'final' },
];
const SPOTTER_FROM = '1:0:0';
const SPOTTER_TO = '2:0:0';
const PATTERN_KEYS: KeypadKey[] = [
  { id: 'scale', label: 'Scale', caption: 'step by step', kbd: '1' },
  { id: 'arpeggio', label: 'Arpeggio', caption: 'the notes of a chord, one at a time', kbd: '2' },
  { id: 'sequence', label: 'Sequence', caption: 'a figure repeated higher or lower', kbd: '3' },
];

export function SpanQuestion() {
  const [round, setRound] = useState(0);
  const [span, setSpan] = useState<StaffSpan | null>(null);
  const [pattern, setPattern] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const spanRight = span?.from === SPOTTER_FROM && span?.to === SPOTTER_TO;
  const correct = spanRight && pattern === 'scale';
  const bars = checked
    ? SPOTTER_BARS.map((bar, b) => ({
        ...bar,
        notes: bar.notes.map((note, i) => (b === 1 && i === 0 ? { ...note, mark: spanRight ? { result: 'correct' as const, label: 'Scale starts', short: 'Starts' } : { result: 'incorrect' as const, label: 'Scale starts here', short: 'Here' } } : b === 2 && i === 0 ? { ...note, mark: spanRight ? { result: 'correct' as const, label: 'Ends', short: 'Ends' } : { result: 'incorrect' as const, label: 'Ends here', short: 'Ends' } } : note)),
      }))
    : SPOTTER_BARS;
  const ready = !!span && !!pattern;
  return (
    <Question
      prompt="Mark the rising run, then say what it is."
      plate={
        <div className="mn-preview-stack" data-gap="tight">
          <Staff key={round} variant="selectable" selectMode="span" time={[4, 4]} bars={bars} onSpan={setSpan} description="Four bars in C major, 4/4. Mark the five notes that rise step by step." />
          <p className="mn-preview-caption" role="status">
            {span ? `Marked: ${span.words}${pattern ? `: ${pattern}` : ''}.` : 'Nothing marked yet. Choose a first note, then extend with Shift and an arrow, or Shift-click the last note.'}
          </p>
        </div>
      }
      answer={
        <div className="mn-preview-stack" data-gap="tight">
          <Keypad variant="choices" label="What is the marked run?" keys={PATTERN_KEYS} selected={checked ? undefined : (pattern ?? undefined)} results={checked ? (pattern === 'scale' ? { scale: 'correct' } : { ...(pattern ? { [pattern]: 'incorrect' as const } : {}), scale: 'revealed' }) : {}} answered={checked} onAnswer={(id) => !checked && setPattern(id)} />
          <div className="mn-preview-row">
            <button type="button" className="mn-button" aria-disabled={!ready || checked ? 'true' : undefined} onClick={() => ready && setChecked(true)}>
              Check
            </button>
          </div>
        </div>
      }
      feedback={
        checked
          ? {
              result: correct ? 'correct' : spanRight || pattern === 'scale' ? 'partial' : 'incorrect',
              verdict: correct ? 'Right' : 'Not this time',
              fact: 'Bars 2–3, notes 1–5 rise D, E, F, G, A: a scale.',
              answer: correct ? undefined : `You marked ${span?.words ?? 'nothing'}${pattern ? ` as ${pattern}` : ''}. The scale is bars 2–3, notes 1–5.`,
              focusNext: true,
              onNext: () => {
                setRound(round + 1);
                setSpan(null);
                setPattern(null);
                setChecked(false);
              },
            }
          : null
      }
      hints={[{ keys: ['←', '→'], action: 'Move note by note', pedal: true }, { keys: ['Space'], action: 'Start or clear a span', pedal: true }, { keys: ['⇧', '←', '→'], action: 'Extend the span' }, { keys: ['Esc'], action: 'Clear the span' }, { keys: ['1', '–', '3'], action: 'What it is' }]}
      onShortcut={(key) => {
        const id = PATTERN_KEYS.find((k) => k.kbd === key)?.id;
        if (id && !checked && !(document.activeElement as HTMLElement | null)?.closest('.mn-staff')) {
          setPattern(id);
          return true;
        }
        return false;
      }}
    />
  );
}

// ---------- fingerboard: pick the stop ----------

const FINGER_QUESTIONS: Record<StringInstrument, { pitch: string; clef: 'treble' | 'bass'; string: string; answer: string; fact: string }> = {
  violin: { pitch: 'B4', clef: 'treble', string: 'A4', answer: 'A4:2', fact: 'B on the A string is 1st finger, a tone above the open A.' },
  cello: { pitch: 'F3', clef: 'bass', string: 'D3', answer: 'D3:3', fact: 'F on the D string is 2nd finger, a minor 3rd above the open D.' },
  guitar: { pitch: 'C5', clef: 'treble', string: 'B4', answer: 'B4:1', fact: 'C on the B string is the 1st fret, a semitone above the open B (guitar sounds an octave lower).' },
};

export function FingerboardQuestion() {
  const [instrument, setInstrument] = useState<StringInstrument>('violin');
  const [chosen, setChosen] = useState<string | null>(null);
  const question = FINGER_QUESTIONS[instrument];
  const correct = chosen === question.answer;
  const stringLetter = parsePitch(question.string).letter;
  const name = (key: string) => {
    const [open, stop] = key.split(':');
    const column = BOARDS[instrument].columns[Number(stop) - 1]?.toLowerCase();
    return `${pitchLabel(pitchAtStop(key))} on the ${parsePitch(open).letter} string, ${stop === '0' ? 'open' : instrument === 'guitar' ? column : `finger ${column}`}`;
  };
  return (
    <div className="mn-preview-stack">
      <ChipChoice
        label="Instrument"
        value={instrument}
        onChange={(id) => {
          setInstrument(id);
          setChosen(null);
        }}
        options={[
          { id: 'violin', label: 'Violin' },
          { id: 'cello', label: 'Cello' },
          { id: 'guitar', label: 'Guitar' },
        ]}
      />
      <Question
        prompt={`Where do you play this note on the ${stringLetter} string?`}
        plate={<Staff clef={question.clef} bars={[{ notes: [{ pitch: question.pitch, duration: 'whole' }], barline: 'final' }]} description={`One note in the ${question.clef} clef.`} />}
        answer={
          <Fingerboard
            key={instrument}
            instrument={instrument}
            mode="answer"
            label={`${INSTRUMENTS[instrument].name} fingerboard, first position: pick the stop`}
            results={chosen ? (correct ? { [chosen]: 'correct' } : { [chosen]: 'incorrect', [question.answer]: 'revealed' }) : {}}
            onAnswer={(key) => !chosen && setChosen(key)}
          />
        }
        feedback={
          chosen
            ? {
                result: correct ? 'correct' : 'incorrect',
                verdict: correct ? 'Right' : 'Not this time',
                fact: question.fact,
                answer: correct ? undefined : `You chose ${name(chosen)}. It's ${name(question.answer)}.`,
                focusNext: true,
                onNext: () => setChosen(null),
              }
            : null
        }
        hints={[{ keys: ['←', '→'], action: 'Along the string' }, { keys: ['↑', '↓'], action: 'Across the strings' }, { keys: ['↵'], action: 'Choose the stop' }, nextHint]}
        onShortcut={() => false}
      />
    </div>
  );
}

// ---------- hint control in a Question ----------

export function HintQuestion({ grade = 'none' }: { grade?: HintGrade }) {
  const [round, setRound] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const pitch = round % 2 === 0 ? 'D3' : 'F3';
  const right = parsePitch(pitch).letter;
  const correct = chosen === right;
  const showHint = () => {
    if (!chosen) setHinted(true);
  };
  return (
    <Question
      prompt="Name this note."
      plate={
        <Staff
          clef="bass"
          bars={[{ notes: [{ pitch, duration: 'whole', name: hinted, mark: chosen ? (correct ? { result: 'correct', label: 'Right' } : { result: 'incorrect', label: `It was ${right}`, short: right }) : hinted ? { result: 'hint', label: 'Hint used' } : undefined }], barline: 'final' }]}
          highlight={hinted && !chosen ? { bar: 0, note: 0, label: 'Hint' } : undefined}
          description="One note in the bass clef."
        />
      }
      answer={
        <div className="mn-preview-stack" data-gap="tight">
          <Keypad variant="letters" label="Note letter" results={chosen ? (correct ? { [chosen]: 'correct' } : { [chosen]: 'incorrect', [right]: 'revealed' }) : {}} answered={!!chosen} onAnswer={(id) => !chosen && setChosen(id)} />
          <Hint state={hinted ? 'shown' : 'available'} grade={grade} hint={`The bass clef's dots sit either side of F, the 4th line. Count from there: this note is ${right}.`} onShow={showHint} />
        </div>
      }
      feedback={
        chosen
          ? {
              result: correct ? 'correct' : 'incorrect',
              verdict: correct ? 'Right' : 'Not this time',
              fact: `${right} is ${pitch === 'D3' ? 'on the middle line' : 'on the 4th line up'} in the bass clef.`,
              answer: correct ? undefined : `You chose ${chosen}. It's ${right}.`,
              hinted,
              focusNext: true,
              onNext: () => {
                setRound(round + 1);
                setHinted(false);
                setChosen(null);
              },
            }
          : null
      }
      hints={[{ keys: ['A', '–', 'G'], action: 'Note letters' }, { keys: ['H'], action: 'Show a hint' }, nextHint]}
      onShortcut={(key) => {
        if (key === 'h' || key === 'H') {
          showHint();
          return true;
        }
        if (/^[a-g]$/i.test(key)) {
          if (!chosen) setChosen(key.toUpperCase());
          return true;
        }
        return false;
      }}
    />
  );
}

// ---------- instrument and transposition: mic judges the written note ----------

export function InstrumentJudgeDemo() {
  const [instrument, setInstrument] = useState<InstrumentId>('clarinet');
  const [heard, setHeard] = useState<string | null>(null);
  const profile = INSTRUMENTS[instrument];
  const sounding = soundingOf(instrument, profile.example);
  const written = heard ? pitchLabel(pitchFromMidi(writtenFromHeard(instrument, midiOf(parsePitch(heard))), profile.flats)) : null;
  const target = pitchLabel(parsePitch(profile.example));
  return (
    <div className="mn-preview-stack">
      <InstrumentPicker
        value={instrument}
        onChange={(id) => {
          setInstrument(id);
          setHeard(null);
        }}
      />
      <div className="mn-preview-row">
        <button type="button" className="mn-button mn-button--secondary" onClick={() => setHeard(sounding)}>
          Simulate the mic hearing {sounding}
        </button>
      </div>
      <p className="mn-preview-caption" role="status">
        {heard && written ? `Heard ${heard}. For ${profile.name} that is written ${written}: ${written === target ? `the written ${target}, marked right` : 'not the written note'}.` : `Asked: play the written ${target}.`}
      </p>
    </div>
  );
}

