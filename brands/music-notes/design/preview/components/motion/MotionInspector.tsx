'use client';

import { useState, type ReactNode } from 'react';
import { useReducedMotion } from '../../controllers/useMotion';
import { Icon } from '../Icon';

/*
 * Slow-motion inspector for /design/motion. Slowing sets data-slow on the scope; music-notes-motion-demo.css then
 * multiplies every --mn-motion-* duration inside the body by its --mdemo-factor (4), so CSS recipes and script motion
 * that reads tokens through motionMs() both run four times slower: a feel check without DevTools. Reduced motion stays
 * authoritative: its one-millisecond collapse, multiplied, is still instant.
 */
export function MotionInspector({ children }: { children: ReactNode }) {
  const [slow, setSlow] = useState(false);
  const reduced = useReducedMotion();
  return (
    <div className="mn-mdemo-scope" data-slow={slow ? 'true' : undefined}>
      <div className="mn-mdemo-inspector" role="group" aria-label="Motion inspector">
        <button type="button" className="mn-button mn-button--secondary" aria-pressed={slow} onClick={() => setSlow(!slow)}>
          <Icon name="clock" className="mn-button__icon" />
          <span>Slow motion ×4</span>
        </button>
        <p className="mn-preview-caption" role="status">
          Reduced motion is <strong>{reduced ? 'on' : 'off'}</strong> in this browser
          {reduced ? ': every duration collapses to a single millisecond, so each demo shows its end state at once.' : '. Turn it on in your system settings to see each fallback.'}
        </p>
      </div>
      <div className="mn-mdemo-body">{children}</div>
    </div>
  );
}
