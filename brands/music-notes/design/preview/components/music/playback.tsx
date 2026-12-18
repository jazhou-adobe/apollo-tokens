'use client';

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '../Icon';
import { Landmark } from '../landmark-scope';
import { quaversOf, type StaffBar } from './engrave';
import { playSteps, useKnob, type SoundStep } from './hooks';
import { Staff } from './staff';
import { midiOf, parsePitch, type Clef } from './theory';

export type PlaybackState = 'loading' | 'ready' | 'reading' | 'playing' | 'ended';
export type PlaybackContent = 'plate' | 'pitch' | 'chord' | 'interval' | 'melody' | 'rhythm';

export interface PlaybackProps {
  /** What the button plays, as a name for the region: "Play the Interval". */
  label: string;
  content: PlaybackContent;
  /** One array of pitches per step, sounding together: [['C4'], ['A4']] (an Interval) or [['C4', 'E4', 'G4']] (a chord). Ignored when `bars` is set. */
  notes?: string[][];
  /** Beats per step for `notes` (default: 2 for a pitch or chord, 1 otherwise). */
  beats?: number[];
  /** The plate that is played. While playing, the sounding bar carries the bar cursor. Omit it when the Question is heard, not read. */
  bars?: StaffBar[];
  clef?: Clef;
  keySignature?: number;
  time?: [number, number];
  /** The plate's description (what to read, never the answer). */
  description?: string;
  /** Replays the Level allows after the first play. */
  replays?: number;
  /** Inner hearing: a silent reading countdown before the plate plays, with "Play it now". */
  readSeconds?: number;
  /** Inner hearing: the tonic chord sounds first, so the key is in the ear before reading. */
  tonic?: string[];
  /** Crotchet beats a minute. */
  tempo?: number;
  /** A static state for galleries: nothing sounds and the controls are inert. */
  state?: PlaybackState;
  /** Static: replays already used. */
  replaysUsed?: number;
  /** Static `playing`: the sounding bar. */
  soundingBar?: number;
  /** Static `reading`: seconds left. */
  secondsLeft?: number;
  onEnded?: () => void;
  /** Bump to replay from another control (the feedback panel's Replay); it counts as a replay. */
  replayRequest?: number;
}

const WHAT: Record<PlaybackContent, string> = {
  plate: 'the passage',
  pitch: 'the starting note',
  chord: 'the chord',
  interval: 'the Interval',
  melody: 'the melody',
  rhythm: 'the rhythm',
};
/** A rhythm staff has no pitch: its notes sound on one woodblock-like pitch. */
const RHYTHM_MIDI = 76;
/** "Slower" plays at two thirds of the tempo. */
const SLOWER = 2 / 3;

interface Step {
  midis: number[];
  beats: number;
  bar?: number;
}

function stepsOf(bars: StaffBar[] | undefined, notes: string[][] | undefined, beats: number[] | undefined, content: PlaybackContent): Step[] {
  if (bars) {
    return bars.flatMap((bar, b) =>
      bar.notes.map((note) => ({ midis: note.rest ? [] : [note.pitch ? midiOf(parsePitch(note.pitch)) : RHYTHM_MIDI], beats: quaversOf(note) / 2, bar: b })),
    );
  }
  const fallback = content === 'pitch' || content === 'chord' ? 2 : 1;
  return (notes ?? []).map((pitches, i) => ({ midis: pitches.map((p) => midiOf(parsePitch(p))), beats: beats?.[i] ?? fallback }));
}

/**
 * Question playback: plays a plate, a starting pitch, a chord, an Interval, a melody or a rhythm on the device. Sound
 * starts only from a press (Play, Space or a pedal on the region); nothing autoplays. Replays are counted per Question.
 */
export function Playback({
  label,
  content,
  notes,
  beats,
  bars,
  clef = 'treble',
  keySignature = 0,
  time,
  description,
  replays = 2,
  readSeconds,
  tonic,
  tempo = 72,
  state: shownState,
  replaysUsed: shownReplays = 0,
  soundingBar = 1,
  secondsLeft: shownSeconds,
  onEnded,
  replayRequest = 0,
}: PlaybackProps) {
  const live = shownState === undefined;
  const knob = useKnob();
  const stand = knob === 'stand';
  const countId = useId();
  const [phase, setPhase] = useState<PlaybackState>(shownState ?? 'ready');
  const [plays, setPlays] = useState(live ? 0 : shownState === 'ended' || shownReplays > 0 ? shownReplays + 1 : 0);
  const [bar, setBar] = useState<number | undefined>(live ? undefined : soundingBar);
  const [secondsLeft, setSecondsLeft] = useState(shownSeconds ?? readSeconds ?? 0);
  // Junior plays slower by default; the learner can still switch it off.
  const [slowerChoice, setSlower] = useState<boolean | null>(null);
  const slower = slowerChoice ?? knob === 'junior';
  const stopRef = useRef<(() => void) | null>(null);
  const steps = useMemo(() => stepsOf(bars, notes, beats, content), [bars, notes, beats, content]);
  const replaysLeft = Math.max(0, replays - Math.max(0, plays - 1));
  const canPlay = phase === 'ready' || phase === 'reading' || (phase === 'ended' && replaysLeft > 0);

  const secondsPerBeat = (60 / tempo) / (slower ? SLOWER : 1);
  const sound = (list: Step[], then: () => void) => {
    stopRef.current?.();
    const sounding: SoundStep[] = list.map((step) => ({ midis: step.midis, seconds: step.beats * secondsPerBeat }));
    stopRef.current = playSteps(sounding, (index) => setBar(list[index].bar), () => {
      stopRef.current = null;
      then();
    });
  };
  const playMain = () => {
    setPlays((n) => n + 1);
    setPhase('playing');
    sound(steps, () => {
      setBar(undefined);
      setPhase('ended');
      onEnded?.();
    });
  };
  const primary = () => {
    if (!live) return;
    if (phase === 'playing') {
      stopRef.current?.();
      stopRef.current = null;
      setBar(undefined);
      setPhase(plays > 0 ? 'ended' : 'ready');
      return;
    }
    if (!canPlay) return;
    if (phase === 'ready' && plays === 0 && readSeconds) {
      // Inner hearing: the key chord (if any), then the silent read, then the plate.
      const startReading = () => {
        setSecondsLeft(readSeconds);
        setPhase('reading');
      };
      if (tonic?.length) {
        setPhase('playing');
        sound([{ midis: tonic.map((p) => midiOf(parsePitch(p))), beats: 3 }], startReading);
      } else startReading();
      return;
    }
    playMain();
  };

  // The silent-reading countdown: one step a second; at zero the plate plays (the press that started it was the gesture).
  useEffect(() => {
    if (!live || phase !== 'reading') return;
    if (secondsLeft <= 0) {
      playMain();
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
    // playMain reads current state; the countdown only re-arms on its own ticks.
  }, [live, phase, secondsLeft]);

  useEffect(() => () => stopRef.current?.(), []);

  // Replay asked for by the feedback panel (a press there is the gesture).
  const lastRequest = useRef(replayRequest);
  useEffect(() => {
    if (replayRequest === lastRequest.current) return;
    lastRequest.current = replayRequest;
    if (live && phase === 'ended' && replaysLeft > 0) playMain();
    // Only a new request replays.
  }, [replayRequest]);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!live || event.metaKey || event.ctrlKey || event.altKey) return;
    const onControl = (event.target as HTMLElement).closest('button, input, select, textarea');
    if (event.key === ' ' && !onControl) {
      event.preventDefault();
      primary();
    } else if ((event.key === 'ArrowLeft' || event.key === 'PageUp') && phase === 'ended' && replaysLeft > 0) {
      event.preventDefault();
      playMain();
    }
  };

  const what = WHAT[content];
  const status: Record<PlaybackState, string> = {
    loading: 'Getting the sound ready…',
    ready: readSeconds ? `Press Start or Space. ${tonic?.length ? 'You hear the key chord, then' : 'Then'} read silently for ${readSeconds} seconds before it plays.` : `Press Play or Space to hear ${what}.`,
    reading: `Read it silently and hear it in your head. It plays when the count reaches 0, or press Play it now.`,
    playing: `Playing ${what}.`,
    ended: replaysLeft > 0 ? `Played. You can replay it ${replaysLeft === 1 ? 'once more' : `${replaysLeft} more times`}.` : 'Played. No replays left for this Question.',
  };
  const primaryLabel: Record<PlaybackState, string> = {
    loading: 'Play',
    ready: readSeconds ? 'Start' : 'Play',
    reading: 'Play it now',
    playing: 'Stop',
    ended: 'Replay',
  };
  const inert = !live || phase === 'loading' || (phase === 'ended' && replaysLeft === 0);
  const cursorBar = phase === 'playing' ? bar : undefined;

  return (
    <Landmark as="section" className="mn-playback" data-state={phase} data-content={content} name={label} aria-busy={phase === 'loading' ? true : undefined} onKeyDown={onKeyDown}>
      {bars ? (
        <Staff
          clef={clef}
          keySignature={keySignature}
          time={time}
          variant={content === 'rhythm' ? 'rhythm' : 'default'}
          bars={bars}
          description={description ?? `The plate for ${what}.`}
          cursor={cursorBar !== undefined ? { scope: 'bar', bar: cursorBar, label: stand ? undefined : 'Playing' } : undefined}
        />
      ) : null}
      {phase === 'reading' ? (
        <p className="mn-playback__countdown">
          <span aria-hidden="true">{secondsLeft}</span>
          <span>{secondsLeft === 1 ? 'second' : 'seconds'} to read silently</span>
        </p>
      ) : null}
      <p className="mn-playback__status" role="status">
        {status[phase]}
      </p>
      <div className="mn-playback__controls">
        <button
          type="button"
          className={phase === 'ended' ? 'mn-button mn-button--secondary' : 'mn-button'}
          aria-disabled={inert ? 'true' : undefined}
          aria-describedby={phase === 'ended' ? countId : undefined}
          onClick={primary}
        >
          <Icon name={phase === 'playing' ? 'stop' : phase === 'ended' ? 'replay' : 'play'} />
          {primaryLabel[phase]}
          {!stand ? (
            <kbd className="mn-kbd" aria-hidden="true">
              {phase === 'ended' ? '←' : 'Space'}
            </kbd>
          ) : null}
        </button>
        <button type="button" role="switch" className="mn-switch" aria-checked={slower} aria-disabled={live ? undefined : 'true'} onClick={() => live && setSlower(!slower)}>
          <span>Slower</span>
          <span aria-hidden="true">{slower ? 'On' : 'Off'}</span>
        </button>
        {plays > 0 ? (
          <span id={countId} className="mn-playback__count">
            {replaysLeft === 0 ? 'No replays left' : `Replays left: ${replaysLeft} of ${replays}`}
          </span>
        ) : null}
      </div>
    </Landmark>
  );
}
