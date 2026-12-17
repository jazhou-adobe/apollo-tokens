'use client';

import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { Feedback, ShortcutHints, type FeedbackProps, type ShortcutItem } from './feedback';
import { Keypad, keyGrid, type KeyResult, type KeypadVariant } from './keypad';
import { Piano } from './piano';
import { Staff, type StaffBar, type StaffCursor, type StaffHighlight } from './staff';
import { LETTERS, midiOf, noteName, parsePitch, pitchLabel, staffPosition, type Clef } from './theory';
import { useKnob } from './hooks';

// Working Questions for the preview: every answer route the keypads, piano and plate offer, with results on the keys,
// marks on the plate and one feedback panel. All Questions are illustrative.

const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th'];

/** "on the 2nd line up", "in the space above the staff", "on the 1st ledger line below the staff". */
function placeWords(pitchText: string, clef: Clef) {
  const p = staffPosition(parsePitch(pitchText), clef);
  if (p >= 0 && p <= 8) return p % 2 === 0 ? `on the ${ORDINAL[p / 2]} line up` : `in the ${ORDINAL[(p - 1) / 2]} space up`;
  const above = p > 8;
  const beyond = above ? p - 8 : -p;
  if (beyond % 2 === 1 && beyond === 1) return `in the space ${above ? 'above' : 'below'} the staff`;
  const ledgers = Math.floor(beyond / 2);
  return beyond % 2 === 0
    ? `on the ${ORDINAL[ledgers - 1]} ledger line ${above ? 'above' : 'below'} the staff`
    : `just ${above ? 'above' : 'below'} the ${ORDINAL[ledgers - 1]} ledger line ${above ? 'above' : 'below'} the staff`;
}

const NEXT_KEYS = ['PageDown'];

/** The Question shell: prompt, plate, answer area, feedback and shortcut hints. Answer shortcuts work only while focus
 * is in the plate or answer area (never page-wide, never from the feedback panel or the hints); Next keys work anywhere
 * in the Question; Space/Return on the focused button stay native. */
export function Question({
  prompt,
  plate,
  answer,
  feedback,
  hints,
  onShortcut,
}: {
  prompt: string;
  plate: ReactNode;
  answer: ReactNode;
  feedback?: FeedbackProps | null;
  hints: ShortcutItem[];
  onShortcut: (key: string) => boolean;
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // A widget inside (playback, paged score) already used the key.
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if ((event.target as HTMLElement).closest('input, select, textarea')) return;
    if (feedback && NEXT_KEYS.includes(event.key)) {
      event.preventDefault();
      feedback.onNext?.();
      return;
    }
    if ((event.target as HTMLElement).closest('.mn-feedback, .mn-shortcut-hints')) return;
    if (onShortcut(event.key)) event.preventDefault();
  };
  return (
    <div className="mn-preview-stack" role="group" aria-label={`Question: ${prompt}`} onKeyDown={onKeyDown}>
      <p className="mn-preview-body-lg">{prompt}</p>
      {plate}
      {answer}
      {feedback ? <Feedback {...feedback} /> : null}
      <ShortcutHints items={hints} />
    </div>
  );
}

export const nextHint: ShortcutItem = { keys: ['↵', 'Space'], action: 'Next Question', pedal: true };
export const replayHint: ShortcutItem = { keys: ['←'], action: 'Replay', pedal: true };

// ---------- note names: letters + accidentals, all four clefs ----------

const NOTE_QUESTIONS: { pitch: string; clef: Clef }[] = [
  { pitch: 'F#4', clef: 'treble' },
  { pitch: 'Bb2', clef: 'bass' },
  { pitch: 'C4', clef: 'alto' },
  { pitch: 'Eb4', clef: 'tenor' },
  { pitch: 'A5', clef: 'treble' },
];
const ACCIDENTAL_ALTER: Record<string, number> = { natural: 0, sharp: 1, flat: -1 };
const ACCIDENTAL_SHORTCUT: Record<string, string> = { '1': 'natural', '2': 'sharp', '3': 'flat', '#': 'sharp' };

export function NoteNameQuestion() {
  const [index, setIndex] = useState(0);
  const [letter, setLetter] = useState<string | null>(null);
  const [answered, setAnswered] = useState<{ letter: string; accidental: string } | null>(null);
  const question = NOTE_QUESTIONS[index % NOTE_QUESTIONS.length];
  const pitch = parsePitch(question.pitch);
  const rightAccidental = Object.keys(ACCIDENTAL_ALTER).find((key) => ACCIDENTAL_ALTER[key] === pitch.alter)!;
  const right = noteName(pitch);

  const chooseLetter = (value: string) => {
    if (!answered) setLetter(value);
  };
  const chooseAccidental = (value: string) => {
    if (!letter || answered) return;
    setAnswered({ letter, accidental: value });
  };
  const next = () => {
    setIndex(index + 1);
    setLetter(null);
    setAnswered(null);
  };

  const correct = answered && answered.letter === pitch.letter && answered.accidental === rightAccidental;
  const chosenName = answered ? noteName({ letter: answered.letter as (typeof LETTERS)[number], alter: ACCIDENTAL_ALTER[answered.accidental], octave: 4 }) : '';
  const letterResults: Record<string, KeyResult> = {};
  const accidentalResults: Record<string, KeyResult> = {};
  if (answered) {
    if (answered.letter === pitch.letter) letterResults[pitch.letter] = 'correct';
    else {
      letterResults[answered.letter] = 'incorrect';
      letterResults[pitch.letter] = 'revealed';
    }
    if (answered.accidental === rightAccidental) accidentalResults[rightAccidental] = 'correct';
    else {
      accidentalResults[answered.accidental] = 'incorrect';
      accidentalResults[rightAccidental] = 'revealed';
    }
  }
  const bars: StaffBar[] = [
    {
      notes: [
        {
          pitch: question.pitch,
          duration: 'whole',
          mark: answered ? (correct ? { result: 'correct', label: 'Right' } : { result: 'incorrect', label: `It was ${right}`, short: right }) : undefined,
          ghost: undefined,
        },
      ],
      barline: 'final',
    },
  ];
  const place = placeWords(question.pitch, question.clef);
  return (
    <Question
      prompt="Name this note: its letter, then its accidental."
      plate={
        <Staff
          clef={question.clef}
          bars={bars}
          description={`A note in the ${question.clef} clef, ${place}, with an accidental before it.`}
          cursor={answered ? undefined : { scope: 'note', bar: 0, note: 0 }}
        />
      }
      answer={
        <div className="mn-preview-stack" data-gap="tight">
          <Keypad variant="letters" label="Note letter" selected={answered ? undefined : (letter ?? undefined)} results={letterResults} answered={!!answered} onAnswer={chooseLetter} />
          <Keypad
            variant="accidentals"
            label="Accidental"
            results={accidentalResults}
            answered={!!answered}
            disabledReason={letter || answered ? undefined : 'Choose a letter first'}
            onAnswer={chooseAccidental}
          />
        </div>
      }
      feedback={
        answered
          ? {
              result: correct ? 'correct' : 'incorrect',
              verdict: correct ? 'Right' : 'Not this time',
              fact: `${right} is ${place} in the ${question.clef} clef.`,
              answer: correct ? undefined : `You chose ${chosenName}. It's ${right}.`,
              why: `The ${question.clef} clef names its line: ${{ treble: 'G on the 2nd line', bass: 'F on the 4th line', alto: 'middle C on the 3rd line', tenor: 'middle C on the 4th line' }[question.clef]}. Count up or down from there.`,
              focusNext: true,
              onNext: next,
            }
          : null
      }
      hints={[{ keys: ['A', '–', 'G'], action: 'Note letters' }, { keys: ['1', '♮', '2', '♯', '3', '♭'], action: 'Accidentals' }, nextHint]}
      onShortcut={(key) => {
        const upper = key.toUpperCase();
        if (/^[A-G]$/.test(upper)) {
          chooseLetter(upper);
          return true;
        }
        if (ACCIDENTAL_SHORTCUT[key]) {
          chooseAccidental(ACCIDENTAL_SHORTCUT[key]);
          return true;
        }
        return false;
      }}
    />
  );
}

// ---------- interval number ----------

const INTERVAL_QUESTIONS = [
  { from: 'E4', to: 'C5', number: '6', fact: 'E to C is a minor 6th up.' },
  { from: 'D4', to: 'A4', number: '5', fact: 'D to A is a perfect 5th up.' },
  { from: 'G4', to: 'B4', number: '3', fact: 'G to B is a major 3rd up.' },
  { from: 'F4', to: 'F5', number: '8', fact: 'F to F is an octave up.' },
];
const NUMBER_WORD: Record<string, string> = { '2': '2nd', '3': '3rd', '4': '4th', '5': '5th', '6': '6th', '7': '7th', '8': 'octave' };

export function IntervalNumberQuestion() {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const question = INTERVAL_QUESTIONS[index % INTERVAL_QUESTIONS.length];
  const correct = chosen === question.number;
  const results: Record<string, KeyResult> = chosen ? (correct ? { [chosen]: 'correct' } : { [chosen]: 'incorrect', [question.number]: 'revealed' }) : {};
  const answer = (value: string) => {
    if (!chosen) setChosen(value);
  };
  return (
    <Question
      prompt="What is the Interval number?"
      plate={
        <Staff
          bars={[{ notes: [{ pitch: question.from, duration: 'half' }, { pitch: question.to, duration: 'half', mark: chosen ? (correct ? { result: 'correct', label: 'Right' } : { result: 'incorrect', label: `It's a ${NUMBER_WORD[question.number]}`, short: NUMBER_WORD[question.number] }) : undefined }], barline: 'final' }]}
          description="Two notes, one after the other, in the treble clef."
          cursor={chosen ? undefined : { scope: 'interval', bar: 0, note: 0, toNote: 1 }}
        />
      }
      answer={<Keypad variant="interval-number" label="Interval number" results={results} answered={!!chosen} onAnswer={answer} />}
      feedback={
        chosen
          ? {
              result: correct ? 'correct' : 'incorrect',
              verdict: correct ? 'Right' : 'Not this time',
              fact: question.fact,
              answer: correct ? undefined : `You chose ${NUMBER_WORD[chosen]}. It's a ${NUMBER_WORD[question.number]}.`,
              why: 'Count the letters from the lower note to the upper note, including both.',
              focusNext: true,
              onNext: () => {
                setIndex(index + 1);
                setChosen(null);
              },
            }
          : null
      }
      hints={[{ keys: ['2', '–', '8'], action: '2nd to octave' }, nextHint]}
      onShortcut={(key) => {
        if (/^[2-8]$/.test(key)) {
          answer(key);
          return true;
        }
        return false;
      }}
    />
  );
}

// ---------- interval size: one answer per Interval, the cursor moves on ----------

const SIZE_NOTES = ['D4', 'E4', 'F4', 'G#4'];
const SIZE_ANSWERS = ['tone', 'semitone', 'tone-and-a-half'];
const SIZE_WORD: Record<string, string> = { semitone: 'semitone', tone: 'tone', 'tone-and-a-half': '1.5 tones' };
const SIZE_FACTS = ['D to E is a tone (major 2nd).', 'E to F is a semitone (minor 2nd).', 'F to G♯ is 1.5 tones (augmented 2nd).'];

export function IntervalSizeQuestion() {
  const [answers, setAnswers] = useState<string[]>([]);
  const done = answers.length === SIZE_ANSWERS.length;
  const current = answers.length;
  const rightCount = answers.filter((a, i) => a === SIZE_ANSWERS[i]).length;
  const last = answers.length - 1;
  const results: Record<string, KeyResult> =
    last < 0 ? {} : answers[last] === SIZE_ANSWERS[last] ? { [answers[last]]: 'correct' } : { [answers[last]]: 'incorrect', [SIZE_ANSWERS[last]]: 'revealed' };
  const answer = (value: string) => {
    if (!done) setAnswers([...answers, value]);
  };
  const wrong = answers.map((a, i) => (a === SIZE_ANSWERS[i] ? null : i)).filter((i): i is number => i !== null);
  return (
    <Question
      prompt={done ? 'All three Intervals answered.' : `Interval ${current + 1} of 3: what size is it?`}
      plate={
        <Staff
          bars={[
            {
              notes: SIZE_NOTES.map((pitch, i) => ({
                pitch,
                duration: 'quarter' as const,
                mark: i > 0 && answers[i - 1] ? (answers[i - 1] === SIZE_ANSWERS[i - 1] ? { result: 'correct' as const, label: 'Right' } : { result: 'incorrect' as const, label: SIZE_WORD[SIZE_ANSWERS[i - 1]] }) : undefined,
              })),
              barline: 'final',
            },
          ]}
          description="Four notes rising in the treble clef: three Intervals, each between neighbouring notes."
          cursor={done ? undefined : { scope: 'interval', bar: 0, note: current, toNote: current + 1 }}
        />
      }
      answer={<Keypad variant="interval-size" label="Interval size" results={done ? {} : results} answered={done} onAnswer={answer} />}
      feedback={
        done
          ? {
              result: rightCount === 3 ? 'correct' : rightCount === 0 ? 'incorrect' : 'partial',
              verdict: `${rightCount} of 3 right`,
              fact: wrong.length ? SIZE_FACTS[wrong[0]] : 'Tone, semitone, 1.5 tones: the start of a harmonic minor scale.',
              answer: wrong.length ? wrong.map((i) => `Interval ${i + 1}: you chose ${SIZE_WORD[answers[i]]}. It's ${SIZE_WORD[SIZE_ANSWERS[i]]}.`).join(' ') : undefined,
              focusNext: true,
              onNext: () => setAnswers([]),
            }
          : null
      }
      hints={[{ keys: ['1', '2', '3'], action: 'Semitone, Tone, 1.5 tones' }, nextHint]}
      onShortcut={(key) => {
        const value = { '1': 'semitone', '2': 'tone', '3': 'tone-and-a-half' }[key];
        if (value) answer(value);
        return !!value;
      }}
    />
  );
}

// ---------- keys grid ----------

const KEY_QUESTIONS = [
  { fifths: -3, key: 'E♭', fact: 'Three flats is E♭ major.' },
  { fifths: 6, key: 'F♯', fact: 'Six sharps is F♯ major.' },
  { fifths: 2, key: 'D', fact: 'Two sharps is D major.' },
];

export function KeysQuestion() {
  const [index, setIndex] = useState(0);
  const [letter, setLetter] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const question = KEY_QUESTIONS[index % KEY_QUESTIONS.length];
  const keys = keyGrid('major');
  const correct = chosen === question.key;
  const results: Record<string, KeyResult> = chosen ? (correct ? { [chosen]: 'correct' } : { [chosen]: 'incorrect', [question.key]: 'revealed' }) : {};
  const answer = (value: string) => {
    if (!chosen) setChosen(value);
  };
  return (
    <Question
      prompt="Which major Key has this Key signature?"
      plate={<Staff keySignature={question.fifths} bars={[{ notes: [], barline: 'final' }]} description={`A Key signature of ${Math.abs(question.fifths)} ${question.fifths < 0 ? 'flats' : 'sharps'} in the treble clef.`} />}
      answer={<Keypad variant="keys" label="Major Key" keys={keys} results={results} answered={!!chosen} selected={letter && !chosen ? letter : undefined} onAnswer={answer} />}
      feedback={
        chosen
          ? {
              result: correct ? 'correct' : 'incorrect',
              verdict: correct ? 'Right' : 'Not this time',
              fact: question.fact,
              answer: correct ? undefined : `You chose ${chosen} major. It's ${question.key} major.`,
              why: question.fifths > 0 ? 'The last sharp is the 7th note of the scale: the Key is a semitone above it.' : 'The second-last flat names the Key.',
              focusNext: true,
              onNext: () => {
                setIndex(index + 1);
                setChosen(null);
                setLetter(null);
              },
            }
          : null
      }
      hints={[{ keys: ['A', '–', 'G'], action: 'Letter' }, { keys: ['1', '♮', '2', '♯', '3', '♭'], action: 'Then its accidental' }, { keys: ['←', '→', '↑', '↓'], action: 'Move in the grid' }, nextHint]}
      onShortcut={(key) => {
        const upper = key.toUpperCase();
        if (/^[A-G]$/.test(upper)) {
          setLetter(upper);
          return true;
        }
        const sign = { '1': '', '2': '♯', '3': '♭' }[key];
        if (sign !== undefined && letter) {
          const name = `${letter}${sign}`;
          if (keys.some((k) => k.id === name)) answer(name);
          return true;
        }
        return false;
      }}
    />
  );
}

// ---------- time class ----------

const TIME_QUESTIONS: { time: [number, number]; answer: string; fact: string; bar: StaffBar }[] = [
  { time: [6, 8], answer: 'compound-duple', fact: '6/8 is compound duple: two beats, each split in three.', bar: { notes: Array.from({ length: 6 }, (_, i) => ({ pitch: ['A4', 'B4', 'C5', 'B4', 'A4', 'G4'][i], duration: 'eighth' as const })), barline: 'final' } },
  { time: [3, 4], answer: 'simple-triple', fact: '3/4 is simple triple: three beats, each split in two.', bar: { notes: [{ pitch: 'D5' }, { pitch: 'B4' }, { pitch: 'G4' }], barline: 'final' } },
];

export function TimeClassQuestion() {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const question = TIME_QUESTIONS[index % TIME_QUESTIONS.length];
  const correct = chosen === question.answer;
  const results: Record<string, KeyResult> = chosen ? (correct ? { [chosen]: 'correct' } : { [chosen]: 'incorrect', [question.answer]: 'revealed' }) : {};
  const answer = (value: string) => {
    if (!chosen) setChosen(value);
  };
  const ids = ['simple-duple', 'simple-triple', 'simple-quadruple', 'compound-duple', 'compound-triple', 'compound-quadruple'];
  return (
    <Question
      prompt="What Time class is this Time signature?"
      plate={<Staff time={question.time} bars={[question.bar]} description={`One bar in ${question.time[0]}/${question.time[1]}.`} />}
      answer={<Keypad variant="time-class" label="Time class" results={results} answered={!!chosen} onAnswer={answer} />}
      feedback={
        chosen
          ? {
              result: correct ? 'correct' : 'incorrect',
              verdict: correct ? 'Right' : 'Not this time',
              fact: question.fact,
              answer: correct ? undefined : `You chose ${chosen.replace('-', ' ')}. It's ${question.answer.replace('-', ' ')}.`,
              focusNext: true,
              onNext: () => {
                setIndex(index + 1);
                setChosen(null);
              },
            }
          : null
      }
      hints={[{ keys: ['1', '–', '6'], action: 'Time classes, simple then compound' }, nextHint]}
      onShortcut={(key) => {
        const value = ids[Number(key) - 1];
        if (/^[1-6]$/.test(key) && value) answer(value);
        return /^[1-6]$/.test(key);
      }}
    />
  );
}

// ---------- Terms: multiple choice with a highlighted Term ----------

const TERM_CHOICES = [
  { id: 'slower', label: 'Gradually slower', kbd: '1' },
  { id: 'faster', label: 'Gradually faster', kbd: '2' },
  { id: 'softer', label: 'Gradually softer', kbd: '3' },
  { id: 'held', label: 'Hold the note longer', kbd: '4' },
];

export function TermQuestion() {
  const [chosen, setChosen] = useState<string | null>(null);
  const correct = chosen === 'slower';
  const results: Record<string, KeyResult> = chosen ? (correct ? { [chosen]: 'correct' } : { [chosen]: 'incorrect', slower: 'revealed' }) : {};
  const answer = (value: string) => {
    if (!chosen) setChosen(value);
  };
  return (
    <Question
      prompt="What does this Term mean?"
      plate={
        <Staff
          time={[4, 4]}
          bars={[
            { notes: [{ pitch: 'G4' }, { pitch: 'A4' }, { pitch: 'B4' }, { pitch: 'C5' }] },
            { notes: [{ pitch: 'D5' }, { pitch: 'C5' }, { pitch: 'B4', duration: 'half' }], term: { kind: 'term', text: 'rit.' }, barline: 'final' },
          ]}
          highlight={{ bar: 1, label: 'This Term' }}
          description="Two bars in the treble clef with a Term printed above the second bar."
        />
      }
      answer={<Keypad variant="choices" label="Meaning" keys={TERM_CHOICES} results={results} answered={!!chosen} onAnswer={answer} />}
      feedback={
        chosen
          ? {
              result: correct ? 'correct' : 'incorrect',
              verdict: correct ? 'Right' : 'Not this time',
              fact: 'rit. (ritardando) means gradually slower.',
              answer: correct ? undefined : `You chose “${TERM_CHOICES.find((c) => c.id === chosen)!.label}”. It means gradually slower.`,
              focusNext: true,
              onNext: () => setChosen(null),
            }
          : null
      }
      hints={[{ keys: ['1', '–', '4'], action: 'Choices' }, nextHint]}
      onShortcut={(key) => {
        const value = TERM_CHOICES.find((c) => c.kbd === key)?.id;
        if (value) answer(value);
        return !!value;
      }}
    />
  );
}

// ---------- verdict: matched or differed ----------

export function VerdictQuestion() {
  const [chosen, setChosen] = useState<string | null>(null);
  const correct = chosen === 'differed';
  const results: Record<string, KeyResult> = chosen ? (correct ? { [chosen]: 'correct' } : { [chosen]: 'incorrect', differed: 'revealed' }) : {};
  const answer = (value: string) => {
    if (!chosen) setChosen(value);
  };
  return (
    <Question
      prompt="Compare the two bars. Did the second match the first?"
      plate={
        <Staff
          time={[2, 4]}
          bars={[
            { notes: [{ pitch: 'E4', duration: 'eighth' }, { pitch: 'F4', duration: 'eighth' }, { pitch: 'G4' }], barline: 'double' },
            { notes: [{ pitch: 'E4', duration: 'eighth' }, { pitch: 'F#4', duration: 'eighth', mark: chosen ? { result: 'hint', label: 'Changed' } : undefined }, { pitch: 'G4' }], barline: 'final' },
          ]}
          highlight={chosen ? { bar: 1, note: 1 } : undefined}
          description="Two bars of quavers and a crotchet in 2/4, separated by a double barline."
        />
      }
      answer={<Keypad variant="verdict" label="Matched or differed" results={results} answered={!!chosen} onAnswer={answer} />}
      feedback={
        chosen
          ? {
              result: correct ? 'correct' : 'incorrect',
              verdict: correct ? 'Right' : 'Not this time',
              fact: 'The second bar has F♯ where the first has F.',
              answer: correct ? undefined : 'You chose Matched. They differed.',
              focusNext: true,
              onNext: () => setChosen(null),
            }
          : null
      }
      hints={[{ keys: ['M'], action: 'Matched' }, { keys: ['D'], action: 'Differed' }, nextHint]}
      onShortcut={(key) => {
        const value = { m: 'matched', d: 'differed' }[key.toLowerCase()];
        if (value) answer(value);
        return !!value;
      }}
    />
  );
}

// ---------- piano answer ----------

const PIANO_QUESTIONS = ['G4', 'F#4', 'D5', 'Bb4'];

export function PianoQuestion() {
  const [index, setIndex] = useState(0);
  const [played, setPlayed] = useState<{ label: string; midi: number } | null>(null);
  const target = PIANO_QUESTIONS[index % PIANO_QUESTIONS.length];
  const targetPitch = parsePitch(target);
  // Pitch, not Spelling: G♭4 played for F♯4 is right on a keyboard.
  const same = !!played && played.midi === midiOf(targetPitch);
  const keys: Record<string, { result?: KeyResult }> = played ? (same ? { [played.label]: { result: 'correct' } } : { [played.label]: { result: 'incorrect' }, [target]: { result: 'revealed' } }) : {};
  const right = pitchLabel(targetPitch);
  return (
    <Question
      prompt="Play this note on the piano."
      plate={
        <Staff
          bars={[{ notes: [{ pitch: target, duration: 'whole', mark: played ? (same ? { result: 'correct', label: 'Right' } : { result: 'incorrect', label: `You played ${played.label}`, short: played.label }) : undefined }], barline: 'final' }]}
          description="One note in the treble clef."
          cursor={played ? undefined : { scope: 'note', bar: 0, note: 0 }}
        />
      }
      answer={
        <Piano
          keys={keys}
          onKey={(pitch, midi) => {
            if (!played) setPlayed({ label: pitchLabel(pitch), midi });
          }}
        />
      }
      feedback={
        played
          ? {
              result: same ? 'correct' : 'incorrect',
              verdict: same ? 'Right' : 'Not this time',
              fact: `${right} is ${placeWords(target, 'treble')} in the treble clef.`,
              answer: same ? undefined : `You played ${played.label}. It's ${right}.`,
              focusNext: true,
              onNext: () => {
                setIndex(index + 1);
                setPlayed(null);
              },
            }
          : null
      }
      hints={[{ keys: ['←', '→'], action: 'Move by a semitone' }, { keys: ['↵'], action: 'Play the focused key' }, nextHint, replayHint]}
      onShortcut={() => false}
    />
  );
}

// ---------- selectable staff: pick the notes that changed ----------

const SELECT_BARS: StaffBar[] = [
  { notes: [{ pitch: 'C5' }, { pitch: 'B4' }, { pitch: 'A4' }, { pitch: 'G4' }], barline: 'double' },
  { notes: [{ pitch: 'C5' }, { pitch: 'B4' }, { pitch: 'A4' }, { pitch: 'F#4' }], barline: 'final' },
];
/** `bar:index:staff` of the changed note. */
const CHANGED = '1:3:0';

export function SelectableQuestion() {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const correct = picked.length === 1 && picked[0] === CHANGED;
  // After Check: the changed note carries the result; any other marked note says it matched.
  const bars = checked
    ? SELECT_BARS.map((bar, b) => ({
        ...bar,
        notes: bar.notes.map((note, i) => {
          const key = `${b}:${i}:0`;
          if (key === CHANGED) return { ...note, mark: picked.includes(key) ? { result: 'correct' as const, label: 'Changed' } : { result: 'incorrect' as const, label: 'Changed here', short: 'Here' } };
          if (picked.includes(key)) return { ...note, mark: { result: 'incorrect' as const, label: 'Same as bar 1', short: 'Same' } };
          return note;
        }),
      }))
    : SELECT_BARS;
  return (
    <Question
      prompt="Mark the note in bar 2 that differs from bar 1."
      plate={
        <Staff
          key={round}
          variant="selectable"
          bars={bars}
          description="Two bars of four crotchets in the treble clef. Mark the notes in bar 2 that differ from bar 1."
          onSelect={setPicked}
        />
      }
      answer={
        <div className="mn-preview-row">
          <button type="button" className="mn-button" aria-disabled={picked.length === 0 ? 'true' : undefined} onClick={() => picked.length && setChecked(true)}>
            Check
          </button>
          <span className="mn-preview-caption">{picked.length ? `${picked.length} marked` : 'Nothing marked yet'}</span>
        </div>
      }
      feedback={
        checked
          ? {
              result: correct ? 'correct' : 'incorrect',
              verdict: correct ? 'Right' : 'Not this time',
              fact: 'Bar 2 ends on F♯ where bar 1 ends on G.',
              answer: correct ? undefined : 'The changed note is the last one in bar 2.',
              focusNext: true,
              onNext: () => {
                setChecked(false);
                setPicked([]);
                setRound(round + 1);
              },
            }
          : null
      }
      hints={[{ keys: ['←', '→'], action: 'Move note by note', pedal: true }, { keys: ['1', '–', '8'], action: 'Mark the nth note' }, { keys: ['Space'], action: 'Mark or unmark', pedal: true }]}
      onShortcut={() => false}
    />
  );
}

// ---------- static keypad states ----------

export function KeypadStates() {
  const junior = useKnob() === 'junior';
  const states: { title: string; variant: KeypadVariant; props: Partial<Parameters<typeof Keypad>[0]> }[] = [
    { title: 'Default', variant: 'interval-number', props: {} },
    { title: 'Selected, before submit (aria-pressed)', variant: 'letters', props: { selected: 'F' } },
    { title: 'Correct (filled, check, "Right")', variant: 'interval-number', props: { results: { '6': 'correct' }, answered: true } },
    { title: 'Incorrect, with the revealed answer (outline, "Answer")', variant: 'interval-number', props: { results: { '5': 'incorrect', '6': 'revealed' }, answered: true } },
    { title: 'Disabled with its reason', variant: 'accidentals', props: { disabledReason: 'Choose a letter first' } },
  ];
  return (
    <div className="mn-preview-stack">
      {states.map((state) => (
        <div key={state.title} className="mn-preview-stack" data-gap="tight">
          <span className="mn-preview-state-label">{state.title}</span>
          <Keypad variant={state.variant} label={`${state.title} example`} showKbd={!junior} {...state.props} />
        </div>
      ))}
    </div>
  );
}
