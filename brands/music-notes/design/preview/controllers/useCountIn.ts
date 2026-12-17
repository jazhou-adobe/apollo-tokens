import { useCallback, useEffect, useRef, useState } from 'react';

/*
 * Controller "count-in" (components/controllers.json): waiting → counting → done; cancel returns to waiting.
 * One bar, counted on the audio clock (falls back to performance.now before any sound has played). Each beat is
 * scheduled from the start time, so counts never drift. Announced once on start, never per beat.
 */
export type CountInState = 'waiting' | 'counting' | 'done';

export type CountInOptions = {
  beats?: number;
  /** Crotchet beats a minute. */
  tempo: number;
  /** Called on the last beat's end: the first note or tap is due now. */
  onDone?: (startedAt: number) => void;
  /** The click; accent on beat 1. Not called when the metronome is muted (the count-in still runs). */
  click?: (accent: boolean) => void;
  muted?: boolean;
  /** The clock in milliseconds (an AudioContext's currentTime × 1000 in the product). */
  now?: () => number;
};

export function useCountIn({ beats = 4, tempo, onDone, click, muted = false, now = () => performance.now() }: CountInOptions) {
  const [state, setState] = useState<CountInState>('waiting');
  /** 1-based current count while counting; 0 otherwise. */
  const [current, setCurrent] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef({ onDone, click, muted, now });
  latest.current = { onDone, click, muted, now };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = useCallback(() => {
    if (state !== 'waiting') return;
    const beatLength = 60000 / tempo;
    const startedAt = latest.current.now();
    setState('counting');
    setAnnouncement(`Count-in, ${beats} beats.`);
    const tick = (count: number) => {
      if (count > beats) {
        setState('done');
        setCurrent(0);
        latest.current.onDone?.(startedAt + beats * beatLength);
        return;
      }
      setCurrent(count);
      if (!latest.current.muted) latest.current.click?.(count === 1);
      const due = startedAt + count * beatLength;
      timer.current = window.setTimeout(() => tick(count + 1), Math.max(0, due - latest.current.now()));
    };
    tick(1);
  }, [state, tempo, beats]);

  const cancel = useCallback(() => {
    if (state === 'waiting') return;
    window.clearTimeout(timer.current);
    setState('waiting');
    setCurrent(0);
  }, [state]);

  const reset = useCallback(() => {
    if (state !== 'done') return;
    setState('waiting');
  }, [state]);

  return {
    state,
    current,
    beats,
    /** Polite, once per start; render in a status region that is present from first paint. */
    announcement,
    start,
    cancel,
    reset,
    label: `Get ready: one bar of ${beats}`,
  };
}
