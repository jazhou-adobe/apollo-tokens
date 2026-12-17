import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useCountIn } from './useCountIn';

/*
 * Controller "tap-rhythm" (components/controllers.json): waiting → count-in → listening → scored.
 * Taps during the count-in are ignored. Taps are recorded on the clock minus the calibration offset; when the last note's
 * onset plus the match window has passed, each written note is matched to its nearest unused tap within the match window
 * and scored on time / early / late against the Level's on-time window; unmatched notes are missed, unmatched taps extra.
 * The pad is the only control that acts on press (pointerdown), because timing needs the press moment.
 */
export type TapRhythmState = 'waiting' | 'count-in' | 'listening' | 'scored';
export type TapResult = 'on-time' | 'early' | 'late' | 'extra';

export type ScoredTap = { atMs: number; result: TapResult; offsetMs: number; note: number | null };
export type TapScore = { taps: ScoredTap[]; missed: number[]; summary: string };

export type TimingWindows = {
  /** |offset| at or below this is on time. From the Level; wider at Junior Levels. */
  onTimeWindowMs: number;
  /** The furthest a tap can be from a note and still belong to it. */
  matchWindowMs: number;
};

/** Score taps against written onsets (both in milliseconds from the first beat after the count-in). */
export function scoreTaps(onsetsMs: number[], tapsMs: number[], { onTimeWindowMs, matchWindowMs }: TimingWindows): TapScore {
  const used = new Set<number>();
  const taps: ScoredTap[] = [];
  const missed: number[] = [];
  onsetsMs.forEach((onset, note) => {
    let best = -1;
    let bestDistance = Infinity;
    tapsMs.forEach((time, i) => {
      const distance = Math.abs(time - onset);
      if (!used.has(i) && distance < bestDistance) {
        best = i;
        bestDistance = distance;
      }
    });
    if (best < 0 || bestDistance > matchWindowMs) {
      missed.push(note);
      return;
    }
    used.add(best);
    const offsetMs = Math.round(tapsMs[best] - onset);
    const result: TapResult = Math.abs(offsetMs) <= onTimeWindowMs ? 'on-time' : offsetMs < 0 ? 'early' : 'late';
    taps.push({ atMs: tapsMs[best], result, offsetMs, note });
  });
  tapsMs.forEach((time, i) => {
    if (!used.has(i)) taps.push({ atMs: time, result: 'extra', offsetMs: 0, note: null });
  });
  taps.sort((a, b) => a.atMs - b.atMs);
  const count = (result: TapResult) => taps.filter((tap) => tap.result === result).length;
  const parts = [`${count('on-time')} of ${onsetsMs.length} on time`];
  if (count('early')) parts.push(`${count('early')} early`);
  if (count('late')) parts.push(`${count('late')} late`);
  if (missed.length) parts.push(`${missed.length} missed`);
  if (count('extra')) parts.push(`${count('extra')} extra`);
  return { taps, missed, summary: parts.join(', ') + '.' };
}

export type TapRhythmOptions = TimingWindows & {
  /** Written note onsets in milliseconds from the first beat after the count-in. */
  onsetsMs: number[];
  tempo: number;
  beats?: number;
  /** Measured by calibration; subtracted from every tap. */
  calibrationOffsetMs?: number;
  click?: (accent: boolean) => void;
  muted?: boolean;
  now?: () => number;
  /** The scored result goes to try-question as its answer. */
  onScored?: (score: TapScore) => void;
};

export function useTapRhythm({ onsetsMs, tempo, beats = 4, onTimeWindowMs, matchWindowMs, calibrationOffsetMs = 0, click, muted, now = () => performance.now(), onScored }: TapRhythmOptions) {
  const [state, setState] = useState<TapRhythmState>('waiting');
  const [taps, setTaps] = useState<number[]>([]);
  const [score, setScore] = useState<TapScore | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const origin = useRef(0);
  const recorded = useRef<number[]>([]);
  const endTimer = useRef<number | undefined>(undefined);

  const countIn = useCountIn({
    beats,
    tempo,
    click,
    muted,
    now,
    onDone: (firstBeatAt) => {
      origin.current = firstBeatAt;
      recorded.current = [];
      setTaps([]);
      setState('listening');
      const passageEnd = Math.max(0, ...onsetsMs) + matchWindowMs;
      endTimer.current = window.setTimeout(() => {
        const result = scoreTaps(onsetsMs, recorded.current, { onTimeWindowMs, matchWindowMs });
        setScore(result);
        setState('scored');
        setAnnouncement(result.summary);
        onScored?.(result);
      }, Math.max(0, origin.current + passageEnd - now()));
    },
  });

  useEffect(() => () => window.clearTimeout(endTimer.current), []);

  const start = useCallback(() => {
    if (state !== 'waiting') return;
    setState('count-in');
    setAnnouncement('');
    countIn.start();
  }, [state, countIn]);

  const tap = useCallback(() => {
    if (state !== 'listening') return; // count-in taps are ignored, never early or extra
    const at = now() - origin.current - calibrationOffsetMs;
    recorded.current = [...recorded.current, at];
    setTaps(recorded.current);
  }, [state, now, calibrationOffsetMs]);

  const cancel = useCallback(() => {
    if (state === 'count-in') {
      countIn.cancel();
      setState('waiting');
    } else if (state === 'listening') {
      window.clearTimeout(endTimer.current);
      recorded.current = [];
      setTaps([]);
      setState('waiting');
      setAnnouncement('Stopped. Press Space to start again.');
    }
  }, [state, countIn]);

  const reset = useCallback(() => {
    if (state !== 'scored') return;
    setScore(null);
    setTaps([]);
    countIn.reset();
    setState('waiting');
  }, [state, countIn]);

  // A hidden tab cancels the run.
  useEffect(() => {
    const onVisibility = () => document.hidden && cancel();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [cancel]);

  return {
    state,
    countIn,
    /** Raw tap times (ms after the first beat, calibration-corrected) while listening; ticks without results. */
    taps,
    score,
    announcement,
    start,
    tap,
    cancel,
    reset,
    /** Spread on mn-tap-pad__target. Space starts in waiting and taps in listening; auto-repeat is ignored. */
    padProps: {
      'data-state': state,
      onPointerDown: () => (state === 'waiting' ? start() : tap()),
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
        if (event.key !== ' ' || event.repeat) return;
        event.preventDefault();
        if (state === 'waiting') start();
        else tap();
      },
    },
  };
}
