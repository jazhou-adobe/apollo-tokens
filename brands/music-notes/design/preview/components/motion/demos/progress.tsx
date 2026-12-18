'use client';

import { useRef, useState, type MouseEvent } from 'react';
import { exitThen, scrollIntoViewCalm, useReplay } from '../../../controllers/useMotion';
import { Icon } from '../../Icon';
import { PracticeLog } from '../../progress/coverage';
import { PRACTICE_WEEK, SKILL_GROUPS } from '../../progress/fixtures';
import { SkillMap } from '../../progress/skill-map';
import { Milestone, PracticeWeek, TryProgress } from '../../progress/widgets';

// Live demos for the Progress and milestones group (components/motion.json).

const TOTAL = 10;

/** try-progress-step: Next inks the answered step and moves the cyan boundary; sizes change at once. */
export function TryStepDemo() {
  const [current, setCurrent] = useState(3);
  return (
    <div className="mn-preview-stack">
      <div className="mn-motion-try-step">
        <TryProgress current={current} total={TOTAL} />
      </div>
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button" disabled={current === TOTAL} onClick={() => setCurrent(current + 1)}>
          Next Question
        </button>
        <button type="button" className="mn-button mn-button--ghost" onClick={() => setCurrent(1)}>
          <Icon name="undo" className="mn-button__icon" />
          <span>Start again</span>
        </button>
      </div>
    </div>
  );
}

/** practice-week-fill: the day marks fade in left to right, one stagger apart. */
export function PracticeWeekDemo() {
  const { run, replay } = useReplay();
  return (
    <div className="mn-preview-stack">
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--secondary" onClick={replay}>
          <Icon name="replay" className="mn-button__icon" />
          <span>Open Home again</span>
        </button>
      </div>
      <div key={run} className="mn-motion-practice-week">
        <PracticeWeek days={PRACTICE_WEEK} summary="4 days this week, 52 minutes." goal="Goal: 4 days a week." headingLevel="h4" />
      </div>
    </div>
  );
}

/** skill-map-focus: arriving scrolls the current skill into view and its Here mark fades in. */
export function SkillMapDemo() {
  const { run, replay } = useReplay();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="mn-preview-stack">
      <div className="mn-mdemo-toolbar">
        <button
          type="button"
          className="mn-button mn-button--secondary"
          onClick={() => {
            replay();
            window.requestAnimationFrame(() => {
              const current = ref.current?.querySelector<HTMLElement>(".mn-skill-map__node[data-state='current']");
              if (!current) return;
              scrollIntoViewCalm(current);
              current.focus({ preventScroll: true });
            });
          }}
        >
          <Icon name="map" className="mn-button__icon" />
          <span>Find where I am</span>
        </button>
      </div>
      <div ref={ref} key={run} className="mn-motion-skill-map">
        <SkillMap groups={SKILL_GROUPS} headingLevel="h4" label="Skill map, motion demo" />
      </div>
    </div>
  );
}

/** milestone: rare and calm; the emblem settles once. Continue fades the card away. */
export function MilestoneDemo() {
  const { run, replay } = useReplay();
  const [shown, setShown] = useState(true);
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const wrapper = event.currentTarget;
    if (!(event.target as Element).closest('.mn-milestone__dismiss')) return;
    exitThen(wrapper, 'fast', () => setShown(false));
  };
  return (
    <div className="mn-preview-stack">
      <div className="mn-mdemo-toolbar">
        <button
          type="button"
          className="mn-button mn-button--secondary"
          onClick={() => {
            setShown(true);
            replay();
          }}
        >
          <Icon name="replay" className="mn-button__icon" />
          <span>Earn it again</span>
        </button>
      </div>
      {shown ? (
        <div key={run} className="mn-motion-milestone" onClick={onClick}>
          <Milestone emblem="intervals" title="Grade A at Level 2" fact="Intervals, Level 2: grade A for the first time. Level 3 is open." headingLevel="h4" />
        </div>
      ) : (
        <p className="mn-mdemo-readout">Back to the Try result. Press Earn it again to replay.</p>
      )}
    </div>
  );
}

/** practice-log-entry: the real practice log; the entry just saved or restored fades in, and nothing else in the list moves. */
export function PracticeLogDemo() {
  const { run, replay } = useReplay();
  return (
    <div className="mn-preview-stack">
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--ghost" onClick={replay}>
          <Icon name="undo" className="mn-button__icon" />
          <span>Reset the log</span>
        </button>
      </div>
      <PracticeLog key={run} headingLevel="h4" />
    </div>
  );
}
