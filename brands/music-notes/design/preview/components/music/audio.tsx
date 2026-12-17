'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Icon, type IconName } from '../Icon';
import { MusicIcon, type MusicIconName } from './icons';
import { useKnob } from './hooks';
import { TapPad } from './timing';

export { CountIn, Metronome, TapPad, TempoMark } from './timing';

// ---------- input source ----------

export type InputRoute = 'buttons' | 'keyboard' | 'piano' | 'midi' | 'mic' | 'tap';

const ROUTES: Record<InputRoute, { name: string; line: string; icon: { app?: IconName; music?: MusicIconName }; handsFree?: boolean }> = {
  buttons: { name: 'Buttons', line: 'Tap or click the answer', icon: { music: 'buttons' } },
  keyboard: { name: 'Keyboard letters', line: 'Type A–G, or the number on each key', icon: { app: 'keyboard' } },
  piano: { name: 'On-screen piano', line: 'Press the key you read', icon: { app: 'piano' } },
  midi: { name: 'MIDI keyboard', line: 'Most exact for pitch and timing', icon: { app: 'midi' }, handsFree: true },
  mic: { name: 'Microphone', line: 'Play your instrument', icon: { music: 'mic' }, handsFree: true },
  tap: { name: 'Tap', line: 'Tap the rhythm, or press Space', icon: { music: 'tap' }, handsFree: true },
};

const DEFAULT_STATUS: Record<InputRoute, string> = { buttons: 'Ready', keyboard: 'Ready', piano: 'Ready', midi: 'Not set up', mic: 'Not set up', tap: 'Ready' };

function RouteIcon({ route }: { route: InputRoute }) {
  const { icon } = ROUTES[route];
  return icon.app ? <Icon name={icon.app} /> : <MusicIcon name={icon.music!} />;
}

export interface InputSourceProps {
  /** The routes this Trainer supports, in Trainer order. */
  options: InputRoute[];
  value?: InputRoute;
  /** Status words per route ("Ready", "Not set up"). */
  status?: Partial<Record<InputRoute, string>>;
  /** Routes that can't be used here, with the reason ("Not available in this browser"). */
  unavailable?: Partial<Record<InputRoute, string>>;
  onChange?: (route: InputRoute) => void;
}

/** "Answer with": a radio group of large route cards. Choosing MIDI or Microphone opens the permission card inline. */
export function InputSource({ options, value, status = {}, unavailable = {}, onChange }: InputSourceProps) {
  const knob = useKnob();
  const labelId = useId();
  const refs = useRef(new Map<InputRoute, HTMLButtonElement>());
  // Stand lists the hands-free routes first.
  const ordered = knob === 'stand' ? [...options.filter((r) => ROUTES[r].handsFree), ...options.filter((r) => !ROUTES[r].handsFree)] : options;
  const chosen = value ?? ordered.find((route) => !unavailable[route]);
  const choose = (route: InputRoute) => {
    if (!unavailable[route]) onChange?.(route);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, route: InputRoute) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const enabled = ordered.filter((r) => !unavailable[r]);
    const next = enabled[(enabled.indexOf(route) + step + enabled.length) % enabled.length];
    refs.current.get(next)?.focus();
    choose(next);
  };
  return (
    <div className="mn-input-source" role="radiogroup" aria-labelledby={labelId}>
      <p id={labelId} className="mn-preview-label">
        Answer with
      </p>
      {ordered.map((route) => {
        const checked = route === chosen;
        const reason = unavailable[route];
        const words = reason ?? status[route] ?? DEFAULT_STATUS[route];
        return (
          <button
            key={route}
            ref={(element) => {
              if (element) refs.current.set(route, element);
              else refs.current.delete(route);
            }}
            type="button"
            role="radio"
            className="mn-input-source__option"
            aria-checked={checked}
            aria-disabled={reason ? 'true' : undefined}
            tabIndex={checked ? 0 : -1}
            onClick={() => choose(route)}
            onKeyDown={(event) => onKeyDown(event, route)}
          >
            <RouteIcon route={route} />
            <span data-part="text">
              <strong>{ROUTES[route].name}</strong>
              <span>{ROUTES[route].line}</span>
              {knob === 'stand' && (route === 'midi' || route === 'mic') ? <span>Recommended on a music stand</span> : null}
              <span className="mn-input-source__status">{words}</span>
            </span>
            {checked ? <MusicIcon name="check" /> : null}
          </button>
        );
      })}
    </div>
  );
}

// ---------- permission card ----------

export type PermissionState = 'explain' | 'requesting' | 'granted' | 'denied' | 'blocked' | 'unsupported' | 'insecure';
export type PermissionDevice = 'mic' | 'midi';

interface PermissionCopy {
  title: string;
  reason: string;
  junior?: string;
  steps?: string[];
  actions: string[];
}

const PERMISSION: Record<PermissionDevice, Record<PermissionState, PermissionCopy>> = {
  mic: {
    explain: {
      title: 'Use your microphone',
      reason: 'Music Notes listens for the notes you play. Sound is analysed on this device and never recorded or sent. Your browser will ask to use the microphone.',
      junior: 'Music Notes listens to the notes you play. Nothing is recorded.',
      actions: ['Continue', 'Use buttons instead'],
    },
    requesting: { title: 'Waiting for your browser…', reason: 'Choose Allow in the box your browser shows.', actions: ['Cancel'] },
    granted: { title: 'Microphone on.', reason: 'Play any note to check the level.', actions: ['Calibrate', 'Done'] },
    denied: {
      title: 'Microphone access is off for this site.',
      reason: 'You can turn it on again, or answer with buttons.',
      steps: ['Select the site settings icon beside the address.', 'Set Microphone to Allow.', 'Come back here and choose Try again.'],
      actions: ['Try again', 'Use buttons instead'],
    },
    blocked: {
      title: 'The microphone is blocked on this device.',
      reason: 'A device setting or parental controls block the microphone. A grown-up can allow it in Settings.',
      actions: ['Use buttons instead'],
    },
    unsupported: {
      title: "This browser can't use the microphone.",
      reason: 'You can answer with buttons, keyboard letters or the on-screen piano.',
      actions: ['Use on-screen piano', 'Use buttons instead'],
    },
    insecure: { title: 'The microphone needs a secure (https) connection.', reason: 'Open Music Notes from its https address, or answer with the on-screen piano.', actions: ['Use on-screen piano'] },
  },
  midi: {
    explain: {
      title: 'Connect a MIDI keyboard',
      reason: 'Music Notes reads which keys you press on your MIDI keyboard. Nothing is recorded or sent. Your browser will ask to use MIDI devices.',
      junior: 'Music Notes reads the keys you press. Nothing is recorded.',
      actions: ['Continue', 'Use buttons instead'],
    },
    requesting: { title: 'Waiting for your browser…', reason: 'Choose Allow in the box your browser shows.', actions: ['Cancel'] },
    granted: { title: 'MIDI keyboard connected.', reason: 'Press any key to test it.', actions: ['Test', 'Done'] },
    denied: {
      title: 'MIDI access is off for this site.',
      reason: 'You can turn it on again, or answer with buttons.',
      steps: ['Select the site settings icon beside the address.', 'Set MIDI devices to Allow.', 'Come back here and choose Try again.'],
      actions: ['Try again', 'Use buttons instead'],
    },
    blocked: {
      title: 'MIDI is blocked on this device.',
      reason: 'A device setting or parental controls block MIDI devices. A grown-up can allow them in Settings.',
      actions: ['Use buttons instead'],
    },
    unsupported: {
      title: "This browser can't use MIDI keyboards.",
      reason: 'You can answer with the on-screen piano, keyboard letters or the microphone.',
      actions: ['Use on-screen piano', 'Use microphone'],
    },
    insecure: { title: 'MIDI needs a secure (https) connection.', reason: 'Open Music Notes from its https address, or answer with the on-screen piano.', actions: ['Use on-screen piano'] },
  },
};

const WARNING_STATES: PermissionState[] = ['denied', 'blocked', 'unsupported', 'insecure'];

export interface PermissionCardProps {
  device: PermissionDevice;
  state: PermissionState;
  /** Move focus to the title on a state change (interactive flows; never on page load). */
  focusOnChange?: boolean;
  onAction?: (action: string) => void;
}

/** The pre-prompt and recovery card for mic and MIDI: inline, never a dialog. */
export function PermissionCard({ device, state, focusOnChange, onAction }: PermissionCardProps) {
  const junior = useKnob() === 'junior';
  const titleRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const copy = PERMISSION[device][state];
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (focusOnChange) titleRef.current?.focus();
  }, [state, focusOnChange]);
  const warning = WARNING_STATES.includes(state);
  return (
    <section className="mn-permission-card" data-state={state} data-tone={warning ? 'warning' : 'info'} aria-busy={state === 'requesting' ? 'true' : undefined}>
      <span data-part="disc" aria-hidden="true">
        {state === 'blocked' || state === 'unsupported' ? <MusicIcon name="prohibited" /> : warning ? <Icon name="warning" /> : device === 'mic' ? <MusicIcon name="mic" /> : <Icon name="midi" />}
      </span>
      <div role="status">
        <h4 ref={titleRef} className="mn-permission-card__title" tabIndex={-1}>
          {copy.title}
        </h4>
        <p className="mn-permission-card__reason">{junior && copy.junior ? copy.junior : copy.reason}</p>
      </div>
      {state === 'granted' ? (
        <div className="mn-preview-stack" data-gap="tight">
          {device === 'mic' ? (
            <>
              <MicChip state="listening" />
              <LevelMeter state="good" />
            </>
          ) : (
            <MidiStatus state="connected" device="P-45 (example device)" />
          )}
        </div>
      ) : null}
      {copy.steps ? (
        <ol className="mn-permission-card__steps">
          {copy.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : null}
      <div className="mn-permission-card__actions">
        {copy.actions.map((action, i) => (
          <button key={action} type="button" className={i === 0 && copy.actions.length > 1 ? 'mn-button' : 'mn-button mn-button--secondary'} onClick={() => onAction?.(action)}>
            {action}
          </button>
        ))}
      </div>
    </section>
  );
}

// ---------- MIDI status ----------

export type MidiState = 'not-set-up' | 'requesting' | 'connected' | 'hearing' | 'disconnected' | 'denied' | 'unsupported' | 'fallback';

const MIDI_ICON: Record<MidiState, MusicIconName> = {
  'not-set-up': 'cable-off',
  requesting: 'cable',
  connected: 'cable',
  hearing: 'cable',
  disconnected: 'cable-off',
  denied: 'prohibited',
  unsupported: 'prohibited',
  fallback: 'cable-off',
};

const MIDI_ACTIONS: Record<MidiState, string[]> = {
  'not-set-up': ['Connect'],
  requesting: [],
  connected: ['Choose device', 'Test'],
  hearing: ['Choose device'],
  disconnected: ['Reconnect', 'Answer with buttons'],
  denied: ['Try again', 'Use buttons instead'],
  unsupported: ['Use on-screen piano'],
  fallback: ['Reconnect MIDI'],
};

export interface MidiStatusProps {
  state: MidiState;
  /** Try-bar form: "MIDI" and the device's short name. */
  compact?: boolean;
  device?: string;
  /** Hearing: the key that is down ("G4"). */
  heard?: string;
  onAction?: (action: string) => void;
}

export function MidiStatus({ state, compact, device = 'P-45 (example device)', heard = 'G4', onAction }: MidiStatusProps) {
  const message: Record<MidiState, string> = {
    'not-set-up': 'No MIDI keyboard set up',
    requesting: 'Waiting for your browser…',
    connected: compact ? `MIDI · ${device}` : 'Connected',
    hearing: compact ? `MIDI · Heard ${heard}` : `Heard ${heard}`,
    disconnected: 'Disconnected. The Question is paused.',
    denied: 'MIDI access is off for this site.',
    unsupported: "This browser can't use MIDI keyboards.",
    fallback: 'Answering with buttons',
  };
  const actions = compact && (state === 'connected' || state === 'hearing') ? [] : MIDI_ACTIONS[state];
  return (
    <div className="mn-midi-status" data-state={state} data-compact={compact ? 'true' : undefined} role="status" aria-busy={state === 'requesting' ? 'true' : undefined}>
      <MusicIcon name={MIDI_ICON[state]} />
      {!compact && (state === 'connected' || state === 'hearing') ? <span className="mn-midi-status__device">{device}</span> : null}
      <span className="mn-midi-status__message">{message[state]}</span>
      {actions.length ? (
        <span className="mn-midi-status__actions">
          {actions.map((action, i) => (
            <button key={action} type="button" className={i === 0 ? 'mn-button mn-button--secondary' : 'mn-button mn-button--ghost'} data-size="sm" onClick={() => onAction?.(action)}>
              {action}
            </button>
          ))}
        </span>
      ) : null}
    </div>
  );
}

// ---------- mic chip ----------

export type MicState = 'off' | 'listening' | 'hearing' | 'too-quiet' | 'paused' | 'denied';

export function MicChip({ state, note = 'G4', onToggle }: { state: MicState; note?: string; onToggle?: () => void }) {
  const stand = useKnob() === 'stand';
  const label: Record<MicState, string> = {
    off: 'Mic off',
    listening: 'Listening',
    hearing: `Hearing ${note}`,
    'too-quiet': 'Too quiet',
    paused: 'Paused',
    denied: 'Mic not allowed',
  };
  const content = (
    <>
      <span className="mn-mic-chip__icon">
        <MusicIcon name={state === 'off' || state === 'denied' || state === 'paused' ? 'mic-off' : 'mic'} />
      </span>
      <span className="mn-mic-chip__label">{label[state]}</span>
    </>
  );
  // A toggle to pause listening; read-only under Stand during a Try (pausing is "Stop for now").
  if (!onToggle || stand || state === 'denied' || state === 'off') {
    return (
      <span className="mn-mic-chip" data-state={state} role="status">
        {content}
      </span>
    );
  }
  return (
    <button type="button" className="mn-mic-chip" data-state={state} aria-pressed={state === 'paused'} aria-label={`Pause listening, ${label[state]}`} onClick={onToggle}>
      {content}
    </button>
  );
}

// ---------- level meter ----------

export type LevelState = 'silent' | 'too-quiet' | 'good' | 'clipping';

const LEVEL_WORDS: Record<LevelState, string> = { silent: 'No sound yet', 'too-quiet': 'Quiet', good: 'Good', clipping: 'Too loud — move the device back' };
const LEVEL_DEFAULT: Record<LevelState, number> = { silent: 0, 'too-quiet': 0.14, good: 0.62, clipping: 0.98 };
/** Band edges on the track: quiet below, too loud above. */
const LEVEL_BANDS = [0.25, 0.9];

/** The mic input-activity meter: is sound reaching the app? */
export function LevelMeter({ state, level = LEVEL_DEFAULT[state], hearingPitch = state === 'good' }: { state: LevelState; level?: number; hearingPitch?: boolean }) {
  return (
    <div className="mn-level-meter" data-state={state} data-hearing={hearingPitch ? 'true' : undefined}>
      <div className="mn-level-meter__track" role="meter" aria-label="Input level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)} aria-valuetext={LEVEL_WORDS[state]}>
        <span className="mn-level-meter__fill" style={{ '--level': level } as CSSProperties} />
        {LEVEL_BANDS.map((edge) => (
          <span key={edge} data-part="tick" style={{ '--at': edge } as CSSProperties} />
        ))}
      </div>
      <span className="mn-level-meter__label">{LEVEL_WORDS[state]}</span>
    </div>
  );
}

// ---------- pitch meter ----------

export type PitchState = 'none' | 'flat' | 'in-tune' | 'sharp';

/** In-tune band: within this many cents of centre. */
const IN_TUNE_CENTS = 10;

export function PitchMeter({ state, note = 'A4', cents = 0 }: { state: PitchState; note?: string; cents?: number }) {
  const amount = Math.abs(Math.round(cents));
  const signed = `${cents < 0 ? '−' : '+'}${amount}`;
  const words = state === 'none' ? 'Play a note' : state === 'in-tune' ? 'In tune' : `${signed} cents, a little ${state}`;
  const valueText = state === 'none' ? 'No note yet' : `${note}, ${state === 'in-tune' ? 'in tune' : `${amount} cents ${state}`}`;
  return (
    <div className="mn-pitch-meter" data-state={state}>
      <span className="mn-pitch-meter__note" aria-hidden="true">
        {state === 'none' ? '–' : note}
      </span>
      <div className="mn-pitch-meter__scale" role="meter" aria-label="Tuning" aria-valuemin={-50} aria-valuemax={50} aria-valuenow={state === 'none' ? 0 : Math.round(cents)} aria-valuetext={valueText}>
        <span data-part="band" style={{ '--band': IN_TUNE_CENTS / 50 } as CSSProperties} />
        <span data-part="centre" />
        {state === 'none' ? null : <span className="mn-pitch-meter__needle" style={{ '--cents': Math.max(-50, Math.min(50, cents)) / 50 } as CSSProperties} />}
        <span data-part="flat">Flat</span>
        <span data-part="sharp">Sharp</span>
      </div>
      <span className="mn-pitch-meter__cents">
        {state === 'in-tune' ? <MusicIcon name="check" /> : null}
        <span>{words}</span>
      </span>
    </div>
  );
}

// ---------- calibration ----------

export type CalibrationState = 'instructions' | 'measuring' | 'result' | 'failed';

export function Calibration({ state, onAction }: { state: CalibrationState; onAction?: (action: string) => void }) {
  const junior = useKnob() === 'junior';
  const actions: Record<CalibrationState, string[]> = {
    instructions: ['Start', 'Skip'],
    measuring: ['Skip'],
    result: ['Done', 'Retry'],
    failed: ['Retry', 'Skip'],
  };
  const measuring = state === 'measuring';
  const done = state === 'result' || state === 'failed';
  const steps: { title: string; widget: ReactNode }[] = [
    { title: 'Play any note', widget: <LevelMeter state={measuring || done ? 'good' : 'silent'} /> },
    { title: 'Play A', widget: <PitchMeter state={measuring || done ? 'in-tune' : 'none'} note="A4" cents={4} /> },
    { title: 'Tap along to 8 clicks', widget: <TapPad state={measuring ? 'listening' : done ? 'scored' : 'waiting'} compact failed={state === 'failed'} /> },
  ];
  return (
    <section className="mn-calibration" data-state={state} aria-busy={measuring ? 'true' : undefined}>
      {junior ? <p className="mn-preview-caption">Ask a grown-up to help set up.</p> : null}
      <ol className="mn-calibration__steps">
        {steps.map((step) => (
          <li key={step.title}>
            <strong>{step.title}</strong>
            {step.widget}
          </li>
        ))}
      </ol>
      <p className="mn-preview-caption">
        <MusicIcon name="headphones" /> Wired headphones help the mic hear only your instrument.
      </p>
      {state === 'result' ? (
        <p className="mn-calibration__result" role="status">
          Your setup hears notes well. Timing offset: <code>42 ms</code>, now corrected.
        </p>
      ) : null}
      {state === 'failed' ? (
        <p className="mn-calibration__result" role="status">
          We couldn&apos;t hear enough taps. Try tapping on the clicks, or skip and use buttons.
        </p>
      ) : null}
      {measuring ? (
        <p className="mn-calibration__result" role="status">
          Listening… keep playing and tapping.
        </p>
      ) : null}
      <div className="mn-calibration__actions">
        {actions[state].map((action, i) => (
          <button key={action} type="button" className={i === 0 ? 'mn-button' : 'mn-button mn-button--secondary'} onClick={() => onAction?.(action)}>
            {action}
          </button>
        ))}
      </div>
    </section>
  );
}
