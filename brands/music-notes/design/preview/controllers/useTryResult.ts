import { useCallback, useEffect, useRef, useState } from 'react';

/*
 * Controller "try-result" (components/controllers.json).
 * saving → finished | stopped (saved) | saved-offline | save-failed; retry and back-online return to saving; leave from
 * any state. The result is shown and announced once on arrival, with focus on its heading; the save runs behind it.
 * Actions are never dimmed: only "Review mistakes" waits for the save.
 */
export type TryResultState = 'saving' | 'finished' | 'stopped' | 'saved-offline' | 'save-failed' | 'left';
export type TryOutcome = 'finished' | 'stopped';
export type TryResultAction = 'try-again' | 'choose-level' | 'home' | 'review-mistakes';

export type TryResultOptions = {
  outcome: TryOutcome;
  answered: number;
  total: number;
  right: number;
  grade: 'A' | 'B' | 'C' | 'D' | null;
  /** Save the Attempt; reject with a TypeError (fetch's network failure) when offline. */
  save: (signal: AbortSignal) => Promise<void>;
  milestone?: { title: string } | null;
  onLeave: (action: TryResultAction) => void;
  timeoutMs?: number;
};

const TIMEOUT = Symbol('timeout');

export function useTryResult({ outcome, answered, total, right, grade, save, milestone = null, onLeave, timeoutMs = 10000 }: TryResultOptions) {
  const [state, setState] = useState<TryResultState>('saving');
  const [milestoneShown, setMilestoneShown] = useState(false);
  const showGrade = outcome === 'finished' || answered * 2 >= total;
  const arrival =
    outcome === 'finished'
      ? `${showGrade && grade ? `Grade ${grade}. ` : ''}${right} of ${total} right.`
      : `Stopped after ${answered} Questions. ${right} of ${answered} right. Saved in History.`;
  const [announcement, setAnnouncement] = useState(arrival);
  const [alert, setAlert] = useState('');
  const headingRef = useRef<HTMLElement | null>(null);
  const inFlight = useRef(false);

  useEffect(() => headingRef.current?.focus(), []);

  const runSave = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setState('saving');
    const controller = new AbortController();
    const { promise: timeout, reject } = Promise.withResolvers<never>();
    const timer = window.setTimeout(() => {
      reject(TIMEOUT);
      controller.abort();
    }, timeoutMs);
    try {
      if (!navigator.onLine) throw new TypeError('offline');
      await Promise.race([save(controller.signal), timeout]);
      setState(outcome);
      setAlert('');
      if (outcome === 'finished' && milestone) {
        setMilestoneShown(true);
        setAnnouncement(milestone.title);
      }
    } catch (reason) {
      if (reason instanceof TypeError) {
        setState('saved-offline');
        setAnnouncement('Saved on this device. It will sync later.');
      } else {
        setState('save-failed');
        setAlert('Kept on this device. Try again later.');
      }
    } finally {
      window.clearTimeout(timer);
      inFlight.current = false;
    }
  }, [save, outcome, milestone, timeoutMs]);

  // Saving starts once, on arrival.
  useEffect(() => {
    void runSave();
  }, []);

  useEffect(() => {
    if (state !== 'saved-offline') return;
    const onOnline = () => void runSave();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [state, runSave]);

  const saved = state === 'finished' || state === 'stopped';

  return {
    state,
    showGrade,
    /** Polite: the arrival result once, then only non-routine save outcomes. */
    announcement,
    /** Assertive: only when the save did not happen. */
    alert,
    milestoneShown,
    headingRef,
    /** "Review mistakes" is offered once the Attempt is saved and something was answered. */
    canReviewMistakes: saved && answered > 0,
    retry: () => state === 'save-failed' && void runSave(),
    dismissMilestone: () => {
      if (state !== 'finished') return;
      setMilestoneShown(false);
      headingRef.current?.focus();
    },
    leave: (action: TryResultAction) => {
      if (action === 'review-mistakes' && !saved) return;
      setState('left');
      onLeave(action);
    },
    rootProps: { 'data-state': state, 'aria-busy': state === 'saving' },
  };
}
