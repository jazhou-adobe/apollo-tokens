'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { Icon } from './Icon';

const DURATIONS = ['fast', 'standard', 'panel', 'flash'] as const;
const EASINGS = ['standard', 'enter', 'exit', 'linear', 'drawer'] as const;

/** Each duration and easing token moving one mark across a rule. Transform only; reduced motion makes it jump. */
export function MotionTracks({ durations }: { durations: Record<string, string> }) {
  const [run, setRun] = useState(false);
  return (
    <div className="mn-preview-stack">
      <div className="mn-preview-row">
        <button type="button" className="mn-button" aria-pressed={run} onClick={() => setRun(!run)}>
          <Icon name={run ? 'undo' : 'play'} className="mn-button__icon" />
          <span>{run ? 'Send the marks back' : 'Run every token'}</span>
        </button>
      </div>
      <div className="mn-preview-grid" data-cols="2">
        <ul className="mn-preview-motion">
          {DURATIONS.map((name) => (
            <li key={name}>
              <span className="mn-preview-motion__name">
                <code>motion-{name}</code> <span className="mn-preview-caption">{durations[name]}, easing-standard</span>
              </span>
              <span className="mn-preview-motion__track" data-run={run ? 'true' : 'false'}>
                <span className="mn-preview-motion__mark" style={{ '--mn-preview-duration': `var(--mn-motion-${name})`, '--mn-preview-easing': 'var(--mn-easing-standard)' } as CSSProperties} />
              </span>
            </li>
          ))}
        </ul>
        <ul className="mn-preview-motion">
          {EASINGS.map((name) => (
            <li key={name}>
              <span className="mn-preview-motion__name">
                <code>easing-{name}</code> <span className="mn-preview-caption">on motion-panel</span>
              </span>
              <span className="mn-preview-motion__track" data-run={run ? 'true' : 'false'}>
                <span className="mn-preview-motion__mark" style={{ '--mn-preview-duration': 'var(--mn-motion-panel)', '--mn-preview-easing': `var(--mn-easing-${name})` } as CSSProperties} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The frequent moments: a key press, the next Question entering, the answer marks landing, the skeleton pulse. */
export function MotionMoments() {
  const [question, setQuestion] = useState(3);
  const [answered, setAnswered] = useState<'none' | 'right' | 'wrong'>('none');
  const [pulse, setPulse] = useState(0);
  return (
    <div className="mn-preview-grid" data-cols="2">
      <div className="mn-card">
        <div className="mn-card__head">
          <h4 className="mn-preview-heading-md">Press and settle</h4>
          <p className="mn-preview-caption">press-scale on motion-fast, interruptible: press again mid-way and it retargets.</p>
        </div>
        <div className="mn-card__body mn-preview-row">
          <button type="button" className="mn-button">
            Press me
          </button>
          <button type="button" className="mn-button mn-button--secondary">
            And me
          </button>
        </div>
      </div>
      <div className="mn-card">
        <div className="mn-card__head">
          <h4 className="mn-preview-heading-md">Next Question enters</h4>
          <p className="mn-preview-caption">enter-offset and enter-scale on motion-standard with easing-enter. Notes fade in; nothing slides across the staff.</p>
        </div>
        <div className="mn-card__body mn-preview-stack">
          <p key={question} className="mn-preview-enter mn-preview-body-lg">
            Question {question} of 10: name the Interval.
          </p>
          <div>
            <button type="button" className="mn-button mn-button--secondary" onClick={() => setQuestion(question === 10 ? 1 : question + 1)}>
              Next Question
            </button>
          </div>
        </div>
      </div>
      <div className="mn-card">
        <div className="mn-card__head">
          <h4 className="mn-preview-heading-md">Answer marks land in place</h4>
          <p className="mn-preview-caption">Opacity on motion-flash, once. A wrong answer never shakes, buzzes or turns the screen red.</p>
        </div>
        <div className="mn-card__body mn-preview-stack">
          <div className="mn-preview-row">
            <button type="button" className="mn-button mn-button--secondary" onClick={() => setAnswered('right')}>
              Answer right
            </button>
            <button type="button" className="mn-button mn-button--secondary" onClick={() => setAnswered('wrong')}>
              Answer wrong
            </button>
          </div>
          <p role="status" className="mn-preview-row" data-align="center">
            {answered === 'none' ? (
              <span className="mn-preview-caption">No answer yet.</span>
            ) : (
              <span key={answered + question} className="mn-preview-flash mn-preview-answer" data-result={answered === 'right' ? 'correct' : 'incorrect'}>
                <Icon name={answered === 'right' ? 'check' : 'close'} />
                {answered === 'right' ? 'Right: E to C is a minor 6th.' : 'Your answer: major 6th. It is a minor 6th: E to C is eight semitones.'}
              </span>
            )}
          </p>
        </div>
      </div>
      <div className="mn-card">
        <div className="mn-card__head">
          <h4 className="mn-preview-heading-md">Skeleton pulse</h4>
          <p className="mn-preview-caption">motion-pulse, three times, then still. The words carry the state.</p>
        </div>
        <div className="mn-card__body mn-preview-stack" aria-busy="true">
          <span className="mn-preview-caption">Loading your History…</span>
          <span key={pulse} className="mn-skeleton" data-shape="row" />
          <span key={`b${pulse}`} className="mn-skeleton" data-shape="row" />
          <div>
            <button type="button" className="mn-button mn-button--ghost" onClick={() => setPulse(pulse + 1)}>
              Pulse again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Reads prefers-reduced-motion live, so the note below the demos says what this browser does. */
export function ReducedMotionNote() {
  const [reduced, setReduced] = useState<boolean | null>(null);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return (
    <div className="mn-alert" role="status">
      <span className="mn-alert__mark">
        <Icon name="info" />
      </span>
      <div className="mn-alert__body">
        <strong className="mn-preview-label">
          {reduced === null ? 'Reduced motion' : reduced ? 'Reduced motion is on in this browser' : 'Reduced motion is off in this browser'}
        </strong>
        <p>
          With prefers-reduced-motion: reduce, every --mn-motion-* duration collapses to 1 millisecond in tokens/themes.css, so each demo above jumps to its end state. The
          play cursor steps from note to note instead of gliding, and meters update in steps. Meaning never rides on motion: every state has a mark, a word or a number.
        </p>
      </div>
    </div>
  );
}
