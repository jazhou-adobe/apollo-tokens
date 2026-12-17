'use client';

import { useId } from 'react';
import { MusicIcon } from './icons';
import { useKnob } from './hooks';

export type HintState = 'off' | 'available' | 'shown';
export type HintGrade = 'none' | 'counts';

export interface HintProps {
  state: HintState;
  /** The Level's hint in one sentence: a landmark note, the note names, the first letter. */
  hint: string;
  /** Whether using the hint changes the grade: `none` (free) or `counts` (the Question is not counted as right). */
  grade: HintGrade;
  /** Why hints are off ("Hints are off at this Level."). */
  offReason?: string;
  onShow?: () => void;
}

const GRADE_WORDS: Record<HintGrade, { adult: string; junior: string }> = {
  none: { adult: "Using a hint doesn't change your grade.", junior: 'Hints are free at this Level.' },
  counts: { adult: 'A Question answered with a hint is marked "Hint used" and does not count as right.', junior: 'With a hint, this Question does not count as right.' },
};

/**
 * Hint control: offers the Level's hint, says before it is used whether it affects the grade, and shows it once.
 * A shown hint stays shown for the Question; the plate draws its target with mn-highlight and a "Hint" mark.
 */
export function Hint({ state, hint, grade, offReason = 'Hints are off at this Level.', onShow }: HintProps) {
  const junior = useKnob() === 'junior';
  const gradeId = useId();
  const textId = useId();
  const off = state === 'off';
  const shown = state === 'shown';
  return (
    <div className="mn-hint" data-state={state} data-grade={grade}>
      <button
        type="button"
        className="mn-button mn-button--secondary mn-hint__toggle"
        aria-expanded={off ? undefined : shown}
        aria-controls={shown ? textId : undefined}
        aria-disabled={off || shown ? 'true' : undefined}
        aria-describedby={gradeId}
        aria-keyshortcuts={off ? undefined : 'H'}
        onClick={() => {
          if (state === 'available') onShow?.();
        }}
      >
        <MusicIcon name={off ? 'prohibited' : shown ? 'check' : 'arrow-down'} />
        {off ? 'No hint' : shown ? 'Hint shown' : 'Show a hint'}
        {state === 'available' ? (
          <kbd className="mn-kbd" aria-hidden="true">
            H
          </kbd>
        ) : null}
      </button>
      <p id={gradeId} className="mn-hint__grade">
        {off ? offReason : junior ? GRADE_WORDS[grade].junior : GRADE_WORDS[grade].adult}
      </p>
      {shown ? (
        <p id={textId} className="mn-hint__text" role="status">
          <strong data-part="label">Hint</strong> {hint}
        </p>
      ) : null}
    </div>
  );
}
