import { useCallback, useEffect, useRef, useState } from 'react';

/*
 * Controller "question-playback" (components/controllers.json).
 * loading → ready → (tonic →) (reading →) playing → ended; Replay while replays remain; next-question back to ready
 * (or loading). Sound starts only from a press, a replay, or a countdown a press started: nothing autoplays. A hidden tab
 * stops it. Replays and Slower never change the grade. The player functions do the sound; this hook owns the machine.
 */
export type QuestionPlaybackState = 'loading' | 'ready' | 'tonic' | 'reading' | 'playing' | 'ended';

export type QuestionPlaybackOptions = {
  /** Resolves when the Question's sound is decoded; omit when it is ready (or silent). */
  load?: () => Promise<void>;
  /** Replays the Level allows after the first play. */
  replays: number;
  /** Inner hearing: seconds of silent reading before the plate plays. */
  readSeconds?: number;
  /** Inner hearing: sound the key chord first. Resolves when it has finished. */
  playTonic?: (signal: AbortSignal) => Promise<void>;
  /** Play the Question; call onStep(index) as the audio reaches each step (the sounding bar). Resolves at the end. */
  playQuestion: (options: { slower: boolean; onStep: (index: number) => void }, signal: AbortSignal) => Promise<void>;
};

export function useQuestionPlayback({ load, replays, readSeconds, playTonic, playQuestion }: QuestionPlaybackOptions) {
  const [state, setState] = useState<QuestionPlaybackState>(load ? 'loading' : 'ready');
  const [plays, setPlays] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [step, setStep] = useState<number | null>(null);
  const [slower, setSlower] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const sound = useRef<AbortController | null>(null);
  const tick = useRef<number | undefined>(undefined);

  const silence = useCallback(() => {
    sound.current?.abort();
    sound.current = null;
    window.clearTimeout(tick.current);
    setStep(null);
  }, []);

  useEffect(() => {
    if (!load) return;
    let cancelled = false;
    void load().then(() => !cancelled && setState((s) => (s === 'loading' ? 'ready' : s)));
    return () => {
      cancelled = true;
    };
  }, [load]);

  useEffect(() => silence, [silence]);

  const startPlaying = useCallback(
    (count: number) => {
      const controller = new AbortController();
      sound.current = controller;
      setPlays(count);
      setState('playing');
      setAnnouncement('Playing the passage.');
      void playQuestion({ slower, onStep: setStep }, controller.signal).then(() => {
        if (controller.signal.aborted) return;
        sound.current = null;
        setStep(null);
        setState('ended');
        const left = replays - (count - 1);
        setAnnouncement(left > 0 ? `Played. You can replay it ${left === 1 ? 'once more' : `${left} more times`}.` : 'Played. No replays left for this Question.');
      });
    },
    [playQuestion, slower, replays],
  );

  const startReading = useCallback(
    (seconds: number) => {
      setState('reading');
      setSecondsLeft(seconds);
      setAnnouncement('Read it silently and hear it in your head.');
      const countDown = (left: number) => {
        tick.current = window.setTimeout(() => {
          if (left > 1) {
            setSecondsLeft(left - 1);
            countDown(left - 1);
          } else startPlaying(1);
        }, 1000);
      };
      countDown(seconds);
    },
    [startPlaying],
  );

  /** Play / Start / Stop: Space on the region, a pedal, or the button. */
  const press = useCallback(() => {
    if (state === 'ready') {
      if (!readSeconds) return startPlaying(1);
      if (playTonic) {
        const controller = new AbortController();
        sound.current = controller;
        setState('tonic');
        setAnnouncement('Playing the chord.');
        void playTonic(controller.signal).then(() => !controller.signal.aborted && startReading(readSeconds));
        return;
      }
      return startReading(readSeconds);
    }
    if (state === 'tonic' || state === 'reading') {
      silence();
      setState('ready');
      setAnnouncement('Stopped.');
    } else if (state === 'playing') {
      silence();
      setState('ended');
      setAnnouncement('Stopped.');
    }
  }, [state, readSeconds, playTonic, startPlaying, startReading, silence]);

  const playNow = useCallback(() => {
    if (state !== 'reading') return;
    window.clearTimeout(tick.current);
    startPlaying(1);
  }, [state, startPlaying]);

  const replay = useCallback(() => {
    if (state !== 'ended') return;
    if (plays - 1 < replays) startPlaying(plays + 1);
    else setAnnouncement('No replays left for this Question.');
  }, [state, plays, replays, startPlaying]);

  const interrupt = useCallback(() => {
    if (state === 'tonic' || state === 'reading') {
      silence();
      setState('ready');
    } else if (state === 'playing') {
      silence();
      setState('ended');
    }
  }, [state, silence]);

  useEffect(() => {
    const onVisibility = () => document.hidden && interrupt();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [interrupt]);

  /** try-question moved on: stop everything and reset the count; `soundReady` false waits for the next load. */
  const nextQuestion = useCallback(
    (soundReady: boolean) => {
      silence();
      setPlays(0);
      setAnnouncement('');
      setState(soundReady ? 'ready' : 'loading');
    },
    [silence],
  );

  return {
    state,
    plays,
    replaysLeft: Math.max(0, replays - Math.max(0, plays - 1)),
    secondsLeft,
    /** The sounding step while playing (the bar cursor follows it); null otherwise. */
    step,
    slower,
    announcement,
    press,
    playNow,
    replay,
    interrupt,
    nextQuestion,
    /** Marks loading done for a Question whose sound arrives after nextQuestion(false). */
    loaded: () => setState((s) => (s === 'loading' ? 'ready' : s)),
    toggleSlower: () => setSlower((on) => !on),
    rootProps: { 'data-state': state, 'aria-busy': state === 'loading' },
  };
}
