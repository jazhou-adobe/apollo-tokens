'use client';

import { useState } from 'react';
import { Icon } from '../../Icon';
import { ScoreScroll } from '../../music/score-scroll';
import { Staff, type StaffBar } from '../../music/staff';

// Live demos for the Reading the staff group (components/motion.json).

const QUESTIONS: { prompt: string; bars: StaffBar[]; description: string }[] = [
  { prompt: 'Name the Interval from E to C.', bars: [{ notes: [{ pitch: 'E4', duration: 'half' }, { pitch: 'C5', duration: 'half' }], barline: 'final' }], description: 'Treble staff: E, then C a sixth above.' },
  { prompt: 'Name the Interval from G to B.', bars: [{ notes: [{ pitch: 'G4', duration: 'half' }, { pitch: 'B4', duration: 'half' }], barline: 'final' }], description: 'Treble staff: G, then B a third above.' },
  { prompt: 'Name the Interval from D to A.', bars: [{ notes: [{ pitch: 'D4', duration: 'half' }, { pitch: 'A4', duration: 'half' }], barline: 'final' }], description: 'Treble staff: D, then A a fifth above.' },
];

/** question-swap: the next Question fades in where the last one was. Try it in Pop-up Score to see the world's fold. */
export function QuestionSwapDemo() {
  const [index, setIndex] = useState(0);
  const question = QUESTIONS[index % QUESTIONS.length];
  return (
    <div className="mn-preview-stack">
      <div key={index} className="mn-question mn-motion-question">
        <p className="mn-question__prompt">
          Question {index + 1}: {question.prompt}
        </p>
        <div className="mn-question__plate">
          <Staff bars={question.bars} description={question.description} />
        </div>
      </div>
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button" onClick={() => setIndex(index + 1)}>
          Next Question
        </button>
      </div>
    </div>
  );
}

const LINE: StaffBar[] = [
  { notes: [{ pitch: 'C4', duration: 'quarter' }, { pitch: 'D4', duration: 'quarter' }, { pitch: 'E4', duration: 'quarter' }, { pitch: 'F4', duration: 'quarter' }] },
  { notes: [{ pitch: 'G4', duration: 'quarter' }, { pitch: 'A4', duration: 'quarter' }, { pitch: 'B4', duration: 'quarter' }, { pitch: 'C5', duration: 'quarter' }], barline: 'final' },
];
const NOTE_NAMES = LINE.flatMap((bar) => bar.notes.map((note) => note.pitch ?? ''));

/** cursor-advance: each answer glides the cursor to the next note; it never travels back across the line. */
export function CursorAdvanceDemo() {
  const [at, setAt] = useState(0);
  const bar = Math.floor(at / 4);
  const note = at % 4;
  const last = at === NOTE_NAMES.length - 1;
  return (
    <div className="mn-preview-stack">
      <div className="mn-motion-cursor">
        <Staff time={[4, 4]} bars={LINE} cursor={{ scope: 'note', bar, note }} description={`Treble staff, a C major scale over two bars. The cursor is on note ${at + 1}, ${NOTE_NAMES[at]}.`} />
      </div>
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button" disabled={last} onClick={() => setAt(at + 1)}>
          Answer {NOTE_NAMES[at].replace(/\d/, '')}
        </button>
        <button type="button" className="mn-button mn-button--ghost" onClick={() => setAt(0)}>
          <Icon name="undo" className="mn-button__icon" />
          <span>Start the line again</span>
        </button>
      </div>
    </div>
  );
}

const HINT_BARS: StaffBar[] = [{ notes: [{ pitch: 'F4', duration: 'quarter' }, { pitch: 'A4', duration: 'quarter' }, { pitch: 'C5', duration: 'quarter' }, { pitch: 'E5', duration: 'quarter' }], barline: 'final' }];

/** highlight-appear: Hint fades the highlight in behind its note; it never pulses. */
export function HighlightDemo() {
  const [hint, setHint] = useState(0);
  return (
    <div className="mn-preview-stack">
      <div className="mn-motion-highlight" key={hint}>
        <Staff
          time={[4, 4]}
          bars={HINT_BARS}
          highlight={hint ? { bar: 0, note: 2, label: 'Look here' } : undefined}
          description={`Treble staff: F, A, C, E.${hint ? ' C is highlighted.' : ''}`}
        />
      </div>
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--secondary" onClick={() => setHint(hint + 1)}>
          {hint ? 'Show the hint again' : 'Hint'}
        </button>
        {hint ? (
          <button type="button" className="mn-button mn-button--ghost" onClick={() => setHint(0)}>
            Clear
          </button>
        ) : null}
      </div>
      <p className="mn-mdemo-readout" role="status">
        {hint ? 'Hint: the third note is the root of the chord.' : ''}
      </p>
    </div>
  );
}

/** play-cursor: the real scrolling score; press Play. Under reduced motion it steps from note to note. */
export function PlayCursorDemo() {
  return (
    <div className="mn-motion-play-cursor">
      <ScoreScroll live tempo={72} label="Sight-reading line, motion demo" />
    </div>
  );
}
