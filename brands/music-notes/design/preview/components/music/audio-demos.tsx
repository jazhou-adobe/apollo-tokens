'use client';

import { useEffect, useId, useState, type CSSProperties } from 'react';
import { Calibration, InputSource, LevelMeter, MicChip, PermissionCard, PitchMeter, type CalibrationState, type InputRoute, type LevelState, type MicState, type PermissionState } from './audio';

// Interactive audio-input demos. Nothing here opens a real microphone or MIDI port: the browser's answer is simulated
// so every state can be shown; only Web MIDI support is detected for real.

const SIMULATED_WAIT = 1200;

export function InputSourceFlow() {
  const [route, setRoute] = useState<InputRoute>('buttons');
  const [card, setCard] = useState<PermissionState | null>(null);
  const [browserAnswer, setBrowserAnswer] = useState<'allow' | 'block'>('allow');
  const [midiSupported, setMidiSupported] = useState(true);
  const [ready, setReady] = useState<Partial<Record<InputRoute, string>>>({});

  useEffect(() => setMidiSupported('requestMIDIAccess' in navigator), []);
  useEffect(() => {
    if (card !== 'requesting') return;
    const timer = window.setTimeout(() => setCard(browserAnswer === 'allow' ? 'granted' : 'denied'), SIMULATED_WAIT);
    return () => window.clearTimeout(timer);
  }, [card, browserAnswer]);

  const device = route === 'midi' ? 'midi' : 'mic';
  const choose = (next: InputRoute) => {
    setRoute(next);
    if (next === 'midi' || next === 'mic') setCard(ready[next] ? null : next === 'midi' && !midiSupported ? 'unsupported' : 'explain');
    else setCard(null);
  };
  const onAction = (action: string) => {
    if (action === 'Continue' || action === 'Try again') setCard('requesting');
    else if (action === 'Cancel') setCard('explain');
    else if (action === 'Done' || action === 'Calibrate' || action === 'Test') {
      setReady({ ...ready, [device]: 'Ready' });
      setCard(null);
    } else if (action === 'Use on-screen piano') choose('piano');
    else if (action === 'Use microphone') choose('mic');
    else choose('buttons');
  };

  return (
    <div className="mn-preview-stack">
      <InputSource
        options={['buttons', 'keyboard', 'piano', 'midi', 'mic']}
        value={route}
        status={{ ...ready, ...(midiSupported ? {} : { midi: 'Not available in this browser' }) }}
        onChange={choose}
      />
      {card ? <PermissionCard device={device} state={card} focusOnChange onAction={onAction} /> : null}
      <fieldset className="mn-preview-row" data-align="center">
        <legend className="mn-preview-caption">Demo only: simulate the browser&apos;s answer</legend>
        {(['allow', 'block'] as const).map((answer) => (
          <button key={answer} type="button" className="mn-chip" aria-pressed={browserAnswer === answer} onClick={() => setBrowserAnswer(answer)}>
            {answer === 'allow' ? 'Allow' : 'Block'}
          </button>
        ))}
      </fieldset>
    </div>
  );
}

/** A simulated input: drag the level and the tuning to see each meter state. */
export function MeterSimulator() {
  const [level, setLevel] = useState(62);
  const [cents, setCents] = useState(12);
  const levelState: LevelState = level === 0 ? 'silent' : level < 25 ? 'too-quiet' : level > 90 ? 'clipping' : 'good';
  const pitchState = level === 0 ? 'none' : Math.abs(cents) <= 10 ? 'in-tune' : cents < 0 ? 'flat' : 'sharp';
  const chip: MicState = level === 0 ? 'listening' : level < 25 ? 'too-quiet' : 'hearing';
  const levelId = useId();
  const centsId = useId();
  const centsWords = `${cents > 0 ? `+${cents}` : cents < 0 ? `−${-cents}` : '0'} cents`;
  return (
    <div className="mn-preview-stack">
      <MicChip state={chip} note="A4" />
      <LevelMeter state={levelState} level={level / 100} hearingPitch={levelState === 'good'} />
      <PitchMeter state={pitchState} note="A4" cents={cents} />
      <div className="mn-preview-grid" data-cols="2">
        <div className="mn-slider" style={{ '--mn-slider-fill': `${level}%` } as CSSProperties}>
          <label htmlFor={levelId} className="mn-field__label">
            Simulated level
          </label>
          <input id={levelId} type="range" min={0} max={100} value={level} aria-valuetext={`Level ${level}%`} onChange={(event) => setLevel(Number(event.target.value))} />
          <output htmlFor={levelId} className="mn-slider__value">
            Level {level}%
          </output>
        </div>
        <div className="mn-slider" style={{ '--mn-slider-fill': `${cents + 50}%` } as CSSProperties}>
          <label htmlFor={centsId} className="mn-field__label">
            Simulated tuning
          </label>
          <input id={centsId} type="range" min={-50} max={50} value={cents} aria-valuetext={centsWords} onChange={(event) => setCents(Number(event.target.value))} />
          <output htmlFor={centsId} className="mn-slider__value">
            {centsWords}
          </output>
        </div>
      </div>
    </div>
  );
}

export function MicChipToggle() {
  const [paused, setPaused] = useState(false);
  return <MicChip state={paused ? 'paused' : 'listening'} onToggle={() => setPaused(!paused)} />;
}

export function CalibrationFlow() {
  const [state, setState] = useState<CalibrationState>('instructions');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (state !== 'measuring') return;
    // The demo's second run fails, to show the recovery copy.
    const timer = window.setTimeout(() => setState(attempt % 2 === 1 ? 'failed' : 'result'), SIMULATED_WAIT * 2);
    return () => window.clearTimeout(timer);
  }, [state, attempt]);
  return (
    <Calibration
      state={state}
      onAction={(action) => {
        if (action === 'Start' || action === 'Retry') {
          setAttempt(attempt + (action === 'Retry' ? 1 : 0));
          setState('measuring');
        } else setState('instructions');
      }}
    />
  );
}
