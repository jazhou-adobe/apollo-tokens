'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { staggerIndex, useReplay } from '../../../controllers/useMotion';
import { Icon } from '../../Icon';
import { Feedback } from '../../music/feedback';
import { Keypad, type KeyResult } from '../../music/keypad';
import { Piano } from '../../music/piano';
import { Hint } from '../../music/hint';
import { Staff, type StaffBar, type StaffSpan } from '../../music/staff';
import { pitchLabel } from '../../music/theory';

// Live demos for the Answering group (components/motion.json). Each wraps the real widget in its recipe class.

/** keypad-press: hold a key; press quickly several times to see each press retarget. */
export function KeypadPressDemo() {
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <div className="mn-preview-stack">
      <div className="mn-motion-keypad-press">
        <Keypad variant="letters" label="Note name" onAnswer={setChosen} />
      </div>
      <p className="mn-mdemo-readout" role="status">
        {chosen ? `Pressed ${chosen}.` : 'Nothing pressed yet.'}
      </p>
    </div>
  );
}

/** piano-press: touch keys; each dips from its top edge. */
export function PianoPressDemo() {
  const [played, setPlayed] = useState<string | null>(null);
  return (
    <div className="mn-preview-stack">
      <div className="mn-motion-piano-press">
        <Piano from="C4" octaves={1} showLabels onKey={(pitch) => setPlayed(pitchLabel(pitch))} />
      </div>
      <p className="mn-mdemo-readout" role="status">
        {played ? `Played ${played}.` : 'Nothing played yet.'}
      </p>
    </div>
  );
}

const PHRASE = ['C4', 'E4', 'G4', 'E4', 'C4'];

/** piano-echo: a simulated MIDI phrase lights each heard key in turn; the echo piano takes no touch. */
export function PianoEchoDemo() {
  const [heard, setHeard] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  const play = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    PHRASE.forEach((note, index) => {
      timers.current.push(window.setTimeout(() => setHeard(note), index * 450));
      timers.current.push(window.setTimeout(() => setHeard((current) => (current === note ? null : current)), index * 450 + 350));
    });
  };
  return (
    <div className="mn-preview-stack">
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--secondary" onClick={play}>
          <Icon name="midi" className="mn-button__icon" />
          <span>Play C E G E C on MIDI</span>
        </button>
      </div>
      <div className="mn-motion-piano-echo">
        <Piano from="C4" octaves={1} echo sound={false} keys={heard ? { [heard]: { state: 'heard' } } : {}} />
      </div>
    </div>
  );
}

const RIGHT = '6';

/** answer-mark: answer right or wrong; marks land in place identically. Next Question clears them. */
export function AnswerMarkDemo() {
  const [results, setResults] = useState<Record<string, KeyResult>>({});
  const [question, setQuestion] = useState(1);
  const answered = Object.keys(results).length > 0;
  const answer = (id: string) => {
    if (answered) return;
    setResults(id === RIGHT ? { [id]: 'correct' } : { [id]: 'incorrect', [RIGHT]: 'revealed' });
  };
  return (
    <div className="mn-preview-stack">
      <p className="mn-preview-label">Question {question}: E up to C. Which number?</p>
      <div className="mn-motion-answer-mark" key={question}>
        <Keypad variant="interval-number" label="Interval number" results={results} answered={answered} onAnswer={answer} />
      </div>
      <div className="mn-mdemo-toolbar">
        <button
          type="button"
          className="mn-button mn-button--secondary"
          disabled={!answered}
          onClick={() => {
            setResults({});
            setQuestion(question + 1);
          }}
        >
          Next Question
        </button>
        <span className="mn-preview-caption">Try a wrong number: the right key gains its Answer outline the same calm way.</span>
      </div>
    </div>
  );
}

const MARKED: StaffBar[] = [
  {
    notes: [
      { pitch: 'E4', duration: 'quarter', mark: { result: 'correct', label: 'Right' } },
      { pitch: 'G4', duration: 'quarter', mark: { result: 'correct', label: 'Right' } },
      { pitch: 'B4', duration: 'quarter', ghost: 'C5', mark: { result: 'incorrect', label: 'It was C', short: 'C' } },
      { pitch: 'D5', duration: 'quarter', mark: { result: 'correct', label: 'Right' } },
    ],
  },
  {
    notes: [
      { pitch: 'F4', duration: 'quarter', mark: { result: 'correct', label: 'Right' } },
      { pitch: 'A4', duration: 'quarter', mark: { result: 'missed', label: 'Missed' } },
      { pitch: 'C5', duration: 'half', mark: { result: 'correct', label: 'Right' } },
    ],
    barline: 'final',
  },
];

/** note-mark-reveal: marks land left to right, one stagger apart (capped at six). */
export function NoteMarkDemo() {
  const { run, replay } = useReplay();
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (ref.current) staggerIndex(ref.current, '.mn-note-mark');
  }, [run]);
  return (
    <div className="mn-preview-stack">
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--secondary" onClick={replay}>
          <Icon name="replay" className="mn-button__icon" />
          <span>Mark the line again</span>
        </button>
      </div>
      <div ref={ref} key={run} className="mn-motion-note-mark">
        <Staff time={[4, 4]} bars={MARKED} description="Treble staff, two bars of four-four: E, G, B, D, then F, A, and a half-note C. Each note carries its mark." />
      </div>
      <p className="mn-mdemo-readout">6 of 7 right. B should have been C; A was missed.</p>
    </div>
  );
}

/** feedback-reveal: the panel rises below the answer; right and wrong move the same. */
export function FeedbackRevealDemo() {
  const [shown, setShown] = useState<'none' | 'correct' | 'incorrect'>('none');
  const [run, setRun] = useState(0);
  const show = (result: 'correct' | 'incorrect') => {
    setShown(result);
    setRun(run + 1);
  };
  return (
    <div className="mn-preview-stack">
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--secondary" onClick={() => show('correct')}>
          Answer right
        </button>
        <button type="button" className="mn-button mn-button--secondary" onClick={() => show('incorrect')}>
          Answer wrong
        </button>
      </div>
      {shown === 'none' ? (
        <p className="mn-mdemo-readout">No answer yet.</p>
      ) : (
        <div key={run} className="mn-motion-feedback">
          <Feedback
            result={shown}
            verdict={shown === 'correct' ? 'Right' : 'Not this time'}
            fact="E up to C is a minor 6th: eight semitones, six letter names."
            answer={shown === 'incorrect' ? 'You chose 5th. It is a 6th.' : undefined}
            why="Count the letter names E F G A B C: six, so it is a 6th. Eight semitones make it minor."
            onNext={() => setShown('none')}
            onReplay={() => setRun(run + 1)}
          />
        </div>
      )}
    </div>
  );
}

const RUN: StaffBar[] = [
  { notes: [{ pitch: 'C4' }, { pitch: 'E4' }, { pitch: 'G4' }, { pitch: 'E4' }] },
  { notes: [{ pitch: 'D4' }, { pitch: 'E4' }, { pitch: 'F4' }, { pitch: 'G4' }] },
  { notes: [{ pitch: 'A4', duration: 'half' }, { pitch: 'G4', duration: 'half' }], barline: 'final' },
];

/** span-mark: the real span-marking staff; the bracket fades in on every start or change and never travels. */
export function SpanMarkDemo() {
  const [round, setRound] = useState(0);
  const [span, setSpan] = useState<StaffSpan | null>(null);
  return (
    <div className="mn-preview-stack">
      <div className="mn-motion-span-mark">
        <Staff key={round} variant="selectable" selectMode="span" time={[4, 4]} bars={RUN} onSpan={setSpan} description="Three bars in C major, 4/4. Mark a run of notes." />
      </div>
      <div className="mn-mdemo-toolbar">
        <button
          type="button"
          className="mn-button mn-button--ghost"
          onClick={() => {
            setRound(round + 1);
            setSpan(null);
          }}
        >
          <Icon name="undo" className="mn-button__icon" />
          <span>Clear the span</span>
        </button>
      </div>
      <p className="mn-mdemo-readout" role="status">
        {span ? `Marked: ${span.words}.` : 'Nothing marked yet.'}
      </p>
    </div>
  );
}

const HINT_PLATE: StaffBar[] = [{ notes: [{ pitch: 'D3', duration: 'whole' }], barline: 'final' }];

/** hint-reveal: the real Hint control; the hint text and the plate's highlight fade in together, once per Question. */
export function HintRevealDemo() {
  const [round, setRound] = useState(0);
  const [shown, setShown] = useState(false);
  return (
    <div className="mn-preview-stack">
      <div key={round} className="mn-motion-hint-reveal mn-preview-stack">
        <Staff clef="bass" bars={HINT_PLATE} highlight={shown ? { bar: 0, note: 0, label: 'Hint' } : undefined} description="One note in the bass clef." />
        <Hint state={shown ? 'shown' : 'available'} grade="none" hint="The bass clef's dots sit either side of F, the 4th line. Count down from there." onShow={() => setShown(true)} />
      </div>
      <div className="mn-mdemo-toolbar">
        <button
          type="button"
          className="mn-button mn-button--ghost"
          onClick={() => {
            setRound(round + 1);
            setShown(false);
          }}
        >
          <Icon name="undo" className="mn-button__icon" />
          <span>Next Question</span>
        </button>
      </div>
    </div>
  );
}
