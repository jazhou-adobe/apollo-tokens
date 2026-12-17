'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../Icon';
import { CountIn, Metronome, TapPad, type CountInState } from '../../music/timing';
import { LevelMeter, MicChip, PitchMeter, type LevelState } from '../../music/audio';

// Live demos for the Time and sound group (components/motion.json). Beats come from a timer standing in for the audio clock.

const BEAT_MS = 60000 / 80;

/** count-in-pulse: one bar at 80 beats a minute; each numeral settles on its beat. */
export function CountInDemo() {
  const [state, setState] = useState<CountInState>('waiting');
  const [beat, setBeat] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(timer.current), []);
  const start = () => {
    window.clearInterval(timer.current);
    let count = 0;
    setBeat(0);
    setState('counting');
    timer.current = window.setInterval(() => {
      count += 1;
      if (count >= 4) {
        window.clearInterval(timer.current);
        setState('done');
      } else setBeat(count);
    }, BEAT_MS);
  };
  return (
    <div className="mn-preview-stack">
      <div className="mn-motion-count-in">
        <CountIn state={state} current={beat} />
      </div>
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button" onClick={start}>
          <Icon name="play" className="mn-button__icon" />
          <span>{state === 'waiting' ? 'Start the count-in' : 'Count in again'}</span>
        </button>
      </div>
    </div>
  );
}

/** metronome-beat: the working metronome; beats change state, never flash. */
export function MetronomeDemo() {
  return (
    <div className="mn-motion-metronome">
      <Metronome live tempo={80} />
    </div>
  );
}

/** tap-hit: the working tap pad. Press Start, then tap with a pointer or Space. */
export function TapHitDemo() {
  return (
    <div className="mn-motion-tap-hit mn-motion-tap-mark">
      <TapPad live tempo={72} />
    </div>
  );
}

/** tap-timing-mark: a scored line; each tick and its timing glyph fade in where they landed. */
export function TapMarkDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="mn-preview-stack">
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--secondary" onClick={() => setRun(run + 1)}>
          <Icon name="replay" className="mn-button__icon" />
          <span>Score the line again</span>
        </button>
      </div>
      <div key={run} className="mn-motion-tap-mark">
        <TapPad state="scored" tempo={72} />
      </div>
    </div>
  );
}

const PHRASE_LEVELS = [0.1, 0.45, 0.7, 0.62, 0.8, 0.55, 0.3, 0];

/** level-meter: a sung phrase simulated as level updates; the fill follows, smoothed, never flashing at its peak. */
export function LevelMeterDemo() {
  const [level, setLevel] = useState(0);
  const state: LevelState = level === 0 ? 'silent' : level < 0.25 ? 'too-quiet' : level > 0.9 ? 'clipping' : 'good';
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);
  const sing = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = PHRASE_LEVELS.map((value, index) => window.setTimeout(() => setLevel(value), index * 220));
  };
  return (
    <div className="mn-preview-stack">
      <div className="mn-motion-level-meter">
        <LevelMeter state={state} level={level} />
      </div>
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--secondary" onClick={sing}>
          <Icon name="mic" className="mn-button__icon" />
          <span>Sing a phrase</span>
        </button>
        <button type="button" className="mn-button mn-button--ghost" onClick={() => setLevel(0.98)}>
          Too loud
        </button>
        <button type="button" className="mn-button mn-button--ghost" onClick={() => setLevel(0)}>
          Silence
        </button>
      </div>
    </div>
  );
}

const TUNINGS = [-28, -12, -4, 2, 14, 31];

/** pitch-needle: the needle glides to each estimate; In tune carries a mark, never a glow. */
export function PitchNeedleDemo() {
  const [step, setStep] = useState(2);
  const cents = TUNINGS[step];
  const state = Math.abs(cents) <= 10 ? 'in-tune' : cents < 0 ? 'flat' : 'sharp';
  return (
    <div className="mn-preview-stack">
      <div className="mn-motion-pitch-needle">
        <PitchMeter state={state} note="A4" cents={cents} />
      </div>
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--secondary" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Flatter
        </button>
        <button type="button" className="mn-button mn-button--secondary" disabled={step === TUNINGS.length - 1} onClick={() => setStep(step + 1)}>
          Sharper
        </button>
      </div>
    </div>
  );
}

/** listening-breath: three breaths when the mic starts listening, then rest; hearing a note stops it. */
export function ListeningDemo() {
  const [state, setState] = useState<'off' | 'listening' | 'hearing'>('off');
  const [run, setRun] = useState(0);
  return (
    <div className="mn-preview-stack">
      <div key={run} className="mn-motion-listening">
        <MicChip state={state} note="G4" />
      </div>
      <div className="mn-mdemo-toolbar">
        <button
          type="button"
          className="mn-button mn-button--secondary"
          onClick={() => {
            setState('listening');
            setRun(run + 1);
          }}
        >
          <Icon name="mic" className="mn-button__icon" />
          <span>Start listening</span>
        </button>
        <button type="button" className="mn-button mn-button--ghost" disabled={state === 'off'} onClick={() => setState('hearing')}>
          Play G
        </button>
      </div>
    </div>
  );
}
