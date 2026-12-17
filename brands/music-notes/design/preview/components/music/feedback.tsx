'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from '../Icon';
import { MusicIcon } from './icons';
import { useKnob } from './hooks';
import { useLandmarkName } from '../landmark-scope';

export type FeedbackResult = 'correct' | 'incorrect' | 'partial';

export interface FeedbackProps {
  result: FeedbackResult;
  /** One word or count: "Right", "Not this time", "3 of 4 right" (Junior: "Nearly"). */
  verdict: string;
  /** The musical fact in one sentence. */
  fact: string;
  /** After anything wrong: "You chose 5th. It's a 6th." */
  answer?: string;
  /** One more sentence behind "Why?". */
  why?: ReactNode;
  hinted?: boolean;
  /** Move focus to Next Question when the panel appears (interactive Questions only, never on page load). */
  focusNext?: boolean;
  /** The Next action's words (default "Next Question"; Review mistakes says "Next mistake"). */
  nextLabel?: string;
  onNext?: () => void;
  onReplay?: () => void;
}

const MARK_ICON = { correct: 'check', incorrect: 'cross', partial: 'partial' } as const;

/** What happens after every answer: the verdict, the musical fact and the right answer. Never a red or green panel. */
export function Feedback({ result, verdict, fact, answer, why, hinted, focusNext, nextLabel = 'Next Question', onNext, onReplay }: FeedbackProps) {
  const nextRef = useRef<HTMLButtonElement>(null);
  const stand = useKnob() === 'stand';
  const landmarkName = useLandmarkName('Feedback');
  useEffect(() => {
    if (focusNext) nextRef.current?.focus();
  }, [focusNext]);
  return (
    <section className="mn-feedback" data-result={result} data-state={hinted ? 'hinted' : undefined} aria-label={landmarkName}>
      <div role="status">
        <span className="mn-feedback__mark">
          <MusicIcon name={MARK_ICON[result]} />
        </span>
        <p className="mn-feedback__verdict">
          {verdict}
          {hinted ? <span> · Hint used</span> : null}
        </p>
        <p className="mn-feedback__fact">{fact}</p>
        {answer && !stand ? <p className="mn-feedback__answer">{answer}</p> : null}
        {answer && stand ? <p className="mn-visually-hidden">{answer}</p> : null}
      </div>
      {why ? (
        <details className="mn-disclosure mn-feedback__why">
          <summary>
            <Icon name="chevron-right" />
            Why?
          </summary>
          <div>{why}</div>
        </details>
      ) : null}
      <div className="mn-feedback__actions">
        <button ref={nextRef} type="button" className="mn-button" onClick={onNext}>
          {nextLabel}
          <kbd className="mn-kbd" aria-hidden="true">
            ↵
          </kbd>
        </button>
        <button type="button" className="mn-button mn-button--secondary" onClick={onReplay}>
          Replay
        </button>
      </div>
    </section>
  );
}

export interface ShortcutItem {
  keys: string[];
  action: string;
  /** Page-turner pedal keys (Space, Return, arrows): the only items Stand lists. */
  pedal?: boolean;
}

/** The keyboard map for the current Question type, collapsed under the answer area. */
export function ShortcutHints({ items, open }: { items: ShortcutItem[]; open?: boolean }) {
  const stand = useKnob() === 'stand';
  const shown = stand ? items.filter((item) => item.pedal) : items;
  return (
    <details className="mn-disclosure mn-shortcut-hints" open={open}>
      <summary>
        <Icon name="chevron-right" />
        Keyboard shortcuts
      </summary>
      <div className="mn-tray">
        <ul className="mn-shortcut-hints__list">
          {shown.map((item) => (
            <li key={item.action} className="mn-shortcut-hints__item">
              <span>
                {item.keys.map((key, i) => (
                  <kbd key={i} className="mn-kbd">
                    {key}
                  </kbd>
                ))}
              </span>
              <span>{item.action}</span>
            </li>
          ))}
        </ul>
        <a className="mn-shortcut-hints__remap" href="#music-shortcuts">
          Change or turn off shortcuts
        </a>
      </div>
    </details>
  );
}
