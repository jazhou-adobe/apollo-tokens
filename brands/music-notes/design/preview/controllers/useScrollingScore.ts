import { useCallback, useEffect, useRef, useState } from 'react';
import { useCountIn } from './useCountIn';

/*
 * Controller "score-playback" (components/controllers.json) for mn-score-scroll.
 * loading → ready → count-in → running ⇄ waiting (Wait mode) → ended; pause, a hidden tab or a lost input → paused;
 * Play from paused resumes with a one-bar count-in from the start of the current bar. Inputs are recorded silently and
 * marked only when the line ends. The cursor position comes from the clock (an AudioContext in the product).
 */
export type ScorePlaybackState = 'loading' | 'ready' | 'count-in' | 'running' | 'waiting' | 'paused' | 'ended';
export type NoteMark = 'correct' | 'incorrect' | 'missed';

export type ScoreNote = { beat: number; pitch: string };
export type NoteOutcome = { mark: NoteMark; heard: string | null; offsetMs: number | null };

export type ScrollingScoreOptions = {
  notes: ScoreNote[];
  /** Crotchet beats a minute. */
  tempo: number;
  beatsPerBar?: number;
  waitMode?: boolean;
  /** Resolves when the passage's sounds are decoded; omit for a silent passage. */
  load?: () => Promise<void>;
  click?: (accent: boolean) => void;
  muted?: boolean;
  /** Tolerance for "the right note at the right time" when Wait mode is off. */
  matchWindowMs?: number;
  calibrationOffsetMs?: number;
  now?: () => number;
};

export function useScrollingScore({
  notes,
  tempo,
  beatsPerBar = 4,
  waitMode: initialWait = false,
  load,
  click,
  muted,
  matchWindowMs = 250,
  calibrationOffsetMs = 0,
  now = () => performance.now(),
}: ScrollingScoreOptions) {
  const [state, setState] = useState<ScorePlaybackState>(load ? 'loading' : 'ready');
  const [waitMode, setWaitModeState] = useState(initialWait);
  /** Cursor position in beats from the start of the passage. */
  const [position, setPosition] = useState(0);
  /** Index of the note the cursor is on (or due next). */
  const [current, setCurrent] = useState(0);
  const [outcomes, setOutcomes] = useState<(NoteOutcome | null)[]>(() => notes.map(() => null));
  const [status, setStatus] = useState('Press Play or Space to start.');
  const beatMs = 60000 / tempo;
  const lastBeat = notes.length ? notes[notes.length - 1].beat + 1 : 0;
  const clock = useRef({ origin: 0, from: 0 }); // origin: clock time at beat `from`
  const frame = useRef(0);
  const live = useRef({ state, current, waitMode, outcomes });
  live.current = { state, current, waitMode, outcomes };

  useEffect(() => {
    if (!load) return;
    let cancelled = false;
    void load().then(() => !cancelled && setState((s) => (s === 'loading' ? 'ready' : s)));
    return () => {
      cancelled = true;
    };
  }, [load]);

  const barStart = (beat: number) => Math.floor(beat / beatsPerBar) * beatsPerBar;
  const barLabel = (beat: number) => `bar ${Math.floor(beat / beatsPerBar) + 1}`;

  const end = useCallback(() => {
    cancelAnimationFrame(frame.current);
    const final = live.current.outcomes.map((outcome) => outcome ?? { mark: 'missed' as const, heard: null, offsetMs: null });
    setOutcomes(final);
    setState('ended');
    const right = final.filter((o) => o.mark === 'correct').length;
    const missed = final.filter((o) => o.mark === 'missed').length;
    setStatus(`${right} of ${notes.length} notes right${missed ? `, ${missed} missed` : ''}.`);
  }, [notes.length]);

  // running: move the cursor with the clock; in Wait mode hold on a note that is due and not yet played.
  const run = useCallback(() => {
    const tick = () => {
      const beat = clock.current.from + (now() - clock.current.origin) / beatMs;
      const { current: index, waitMode: waiting, outcomes: done } = live.current;
      if (waiting && index < notes.length && beat >= notes[index].beat && !done[index]) {
        setPosition(notes[index].beat);
        setState('waiting');
        setStatus(`Play ${notes[index].pitch}.`);
        return;
      }
      if (beat >= lastBeat) return end();
      setPosition(beat);
      const next = notes.findIndex((note) => note.beat + 0.5 > beat);
      if (next >= 0 && next !== index) setCurrent(next);
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [beatMs, notes, lastBeat, end, now]);

  const countIn = useCountIn({
    beats: beatsPerBar,
    tempo,
    click,
    muted,
    now,
    onDone: (at) => {
      clock.current = { origin: at, from: clock.current.from };
      setState('running');
      setStatus('');
      run();
    },
  });

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const play = useCallback(() => {
    if (state === 'ready') {
      clock.current.from = 0;
      setState('count-in');
      countIn.start();
    } else if (state === 'paused') {
      clock.current.from = barStart(position);
      setPosition(clock.current.from);
      countIn.reset();
      setState('count-in');
      countIn.start();
    }
  }, [state, position, countIn]);

  const stopClock = useCallback(
    (reason?: string) => {
      cancelAnimationFrame(frame.current);
      if (state === 'count-in') {
        countIn.cancel();
        setState('ready');
        return;
      }
      if (state !== 'running' && state !== 'waiting') return;
      setState('paused');
      setStatus(`${reason ? `${reason} ` : ''}Paused at ${barLabel(position)}.`);
    },
    [state, position, countIn],
  );

  const pause = useCallback(() => stopClock(), [stopClock]);
  /** A hidden tab, or a lost MIDI/mic route (pass its words: "MIDI keyboard disconnected."). */
  const interrupt = useCallback((reason?: string) => stopClock(reason), [stopClock]);

  useEffect(() => {
    const onVisibility = () => document.hidden && interrupt();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [interrupt]);

  /** A MIDI note, mic pitch, tap or letter for the passage. */
  const notePlayed = useCallback(
    (pitch: string) => {
      if (state === 'waiting') {
        const index = current;
        if (pitch !== notes[index].pitch) {
          setStatus(`Heard ${pitch}. Play ${notes[index].pitch}.`);
          return;
        }
        const nextOutcomes = outcomes.map((o, i) => (i === index ? { mark: 'correct' as const, heard: pitch, offsetMs: null } : o));
        setOutcomes(nextOutcomes);
        live.current.outcomes = nextOutcomes;
        if (index === notes.length - 1) return end();
        setCurrent(index + 1);
        clock.current = { origin: now(), from: notes[index].beat };
        setState('running');
        setStatus('');
        run();
      } else if (state === 'running') {
        const atBeat = clock.current.from + (now() - calibrationOffsetMs - clock.current.origin) / beatMs;
        let nearest = -1;
        let distance = Infinity;
        notes.forEach((note, i) => {
          const d = Math.abs(note.beat - atBeat) * beatMs;
          if (!outcomes[i] && d < distance) {
            nearest = i;
            distance = d;
          }
        });
        if (nearest < 0 || distance > matchWindowMs) return;
        const offsetMs = Math.round((atBeat - notes[nearest].beat) * beatMs);
        const mark: NoteMark = pitch === notes[nearest].pitch ? 'correct' : 'incorrect';
        setOutcomes((all) => all.map((o, i) => (i === nearest ? { mark, heard: pitch, offsetMs } : o)));
      }
    },
    [state, current, notes, outcomes, end, run, now, calibrationOffsetMs, beatMs, matchWindowMs],
  );

  const replay = useCallback(() => {
    if (state !== 'paused' && state !== 'ended') return;
    cancelAnimationFrame(frame.current);
    countIn.reset();
    setOutcomes(notes.map(() => null));
    setPosition(0);
    setCurrent(0);
    clock.current = { origin: 0, from: 0 };
    setState('ready');
    setStatus('Press Play or Space to start.');
  }, [state, notes, countIn]);

  const setWaitMode = useCallback(
    (on: boolean) => {
      if (state === 'ready' || state === 'paused') setWaitModeState(on);
    },
    [state],
  );

  return {
    state,
    waitMode,
    position,
    current,
    outcomes,
    /** Status line text (role="status"); per-note results are never announced one by one. */
    status,
    countIn,
    play,
    pause,
    interrupt,
    notePlayed,
    replay,
    setWaitMode,
    rootProps: { 'data-state': state },
  };
}
