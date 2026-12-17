'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '../Icon';
import { MusicIcon } from './icons';
import { click } from './hooks';
import { GLYPH } from './smufl';
import { Staff, type StaffBar } from './staff';
import type { SystemLayout } from './engrave';

// ---------- count-in ----------

export type CountInState = 'waiting' | 'counting' | 'done';

/** The visible "get ready" before anything timed. Sits above the plate; announced once, not per beat. */
export function CountIn({ state, beats = 4, current = 0 }: { state: CountInState; beats?: number; current?: number }) {
  const label = state === 'waiting' ? 'Press Space or Start to begin' : state === 'done' ? 'Play now' : `Get ready: one bar of ${beats}`;
  return (
    <div className="mn-count-in" data-state={state}>
      <p className="mn-count-in__label">{label}</p>
      <ol aria-hidden="true">
        {Array.from({ length: beats }, (_, beat) => (
          <li key={beat} className="mn-count-in__beat" aria-current={state === 'counting' && beat === current ? 'true' : undefined}>
            {beat + 1}
          </li>
        ))}
      </ol>
      <span className="mn-visually-hidden" role="status">
        {state === 'counting' ? `Count-in, ${beats} beats` : ''}
      </span>
    </div>
  );
}

// ---------- metronome ----------

export type MetronomeState = 'stopped' | 'count-in' | 'running' | 'muted';
type ClickPattern = 'every' | 'backbeat' | 'bar' | 'after-count-in';

const PATTERNS: { id: ClickPattern; label: string }[] = [
  { id: 'every', label: 'Every beat' },
  { id: 'backbeat', label: 'Beats 2 and 4' },
  { id: 'bar', label: 'Once a bar' },
  { id: 'after-count-in', label: 'Silent after count-in' },
];
const TEMPO_MIN = 40;
const TEMPO_MAX = 200;
/** Above this many beats a minute only the downbeat changes state. */
const DOWNBEAT_ONLY = 180;

/** The crotchet = tempo mark: Bravura's metronome note and a tabular numeral. */
export function TempoMark({ tempo }: { tempo: number }) {
  return (
    <span className="mn-metronome__tempo">
      <span data-music="true" aria-hidden="true">
        {GLYPH.metNoteQuarterUp}
      </span>
      <span aria-hidden="true"> = {tempo}</span>
      <span className="mn-visually-hidden">Tempo: {tempo} crotchet beats a minute</span>
    </span>
  );
}

export interface MetronomeProps {
  state?: MetronomeState;
  tempo?: number;
  beats?: number;
  /** Current beat, 0-based. */
  current?: number;
  /** A working metronome with Start/Stop, the tempo stepper and the sound toggle. */
  live?: boolean;
}

export function Metronome({ state: shownState = 'stopped', tempo: initialTempo = 72, beats = 4, current: shownCurrent = 0, live = false }: MetronomeProps) {
  const [tempo, setTempo] = useState(initialTempo);
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(0);
  const [bar, setBar] = useState(0);
  const [sound, setSound] = useState(shownState !== 'muted');
  const [pattern, setPattern] = useState<ClickPattern>('every');

  useEffect(() => {
    if (!live || !running) return;
    let count = 0;
    const tick = () => {
      const b = count % beats;
      const barNumber = Math.floor(count / beats);
      setBeat(b);
      setBar(barNumber);
      const audible =
        sound && (barNumber === 0 || pattern === 'every' || (pattern === 'backbeat' && (b === 1 || b === 3)) || (pattern === 'bar' && b === 0));
      if (audible) click(b === 0);
      count++;
    };
    tick();
    const timer = window.setInterval(tick, 60000 / tempo);
    return () => window.clearInterval(timer);
  }, [live, running, tempo, beats, sound, pattern]);

  const state: MetronomeState = live ? (!running ? 'stopped' : bar === 0 ? 'count-in' : sound ? 'running' : 'muted') : shownState;
  const current = live ? beat : shownCurrent;
  const active = state !== 'stopped';
  const fast = tempo > DOWNBEAT_ONLY;
  const step = (delta: number) => setTempo((t) => Math.max(TEMPO_MIN, Math.min(TEMPO_MAX, t + delta)));
  const onStepperKey = (event: KeyboardEvent<HTMLInputElement>) => {
    const action = { ArrowUp: () => step(1), ArrowDown: () => step(-1), PageUp: () => step(10), PageDown: () => step(-10), Home: () => setTempo(TEMPO_MIN), End: () => setTempo(TEMPO_MAX) }[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  };

  return (
    <div className="mn-metronome" data-state={state}>
      <div className="mn-preview-row" data-align="center">
        <TempoMark tempo={tempo} />
        {live ? (
          <div className="mn-number-stepper">
            <button type="button" className="mn-number-stepper__decrement" aria-label={`Slower, ${tempo - 1} beats a minute`} aria-disabled={tempo <= TEMPO_MIN ? 'true' : undefined} onClick={() => step(-1)}>
              <MusicIcon name="dash" />
            </button>
            <input
              className="mn-number-stepper__value mn-input"
              inputMode="numeric"
              role="spinbutton"
              aria-label="Tempo, beats a minute"
              aria-valuemin={TEMPO_MIN}
              aria-valuemax={TEMPO_MAX}
              aria-valuenow={tempo}
              value={tempo}
              onChange={(event) => {
                const value = Number(event.target.value.replace(/\D/g, ''));
                if (value) setTempo(Math.min(TEMPO_MAX, value));
              }}
              onBlur={() => setTempo((t) => Math.max(TEMPO_MIN, t))}
              onKeyDown={onStepperKey}
            />
            <button type="button" className="mn-number-stepper__increment" aria-label={`Faster, ${tempo + 1} beats a minute`} aria-disabled={tempo >= TEMPO_MAX ? 'true' : undefined} onClick={() => step(1)}>
              <svg className="mn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" focusable="false">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>
        ) : null}
      </div>
      <ol className="mn-metronome__beats" aria-label={`Beats in the bar${active ? `, beat ${current + 1}` : ''}`}>
        {Array.from({ length: beats }, (_, i) => {
          const isCurrent = active && i === current && (!fast || i === 0);
          return (
            <li key={i} className="mn-metronome__beat" data-downbeat={i === 0 ? 'true' : undefined} aria-current={isCurrent ? 'true' : undefined}>
              {i + 1}
            </li>
          );
        })}
      </ol>
      <p className="mn-preview-caption" role="status">
        {state === 'stopped' ? 'Stopped' : state === 'count-in' ? 'Count-in' : state === 'muted' ? 'Sound off · beats still show' : `Beat ${current + 1} of ${beats}`}
        {fast && active ? ' · above 180 a minute, only the downbeat changes' : ''}
      </p>
      <div className="mn-preview-row" data-align="center">
        {live ? (
          <button type="button" className="mn-button" onClick={() => setRunning((r) => !r)}>
            {running ? 'Stop' : 'Start'}
          </button>
        ) : null}
        <button type="button" className="mn-metronome__toggle mn-button mn-button--secondary" aria-pressed={sound} onClick={() => live && setSound((s) => !s)}>
          {sound ? <MusicIcon name="check" /> : null}
          Sound {sound ? 'on' : 'off'}
        </button>
        {live ? (
          <label className="mn-preview-row" data-align="center">
            <span className="mn-preview-label">Clicks</span>
            <select className="mn-select" value={pattern} onChange={(event) => setPattern(event.target.value as ClickPattern)}>
              {PATTERNS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
    </div>
  );
}

// ---------- tap pad ----------

export type TapState = 'waiting' | 'count-in' | 'listening' | 'scored';
export type TapResult = 'on-time' | 'early' | 'late' | 'extra';

/** Onsets in quavers of the written rhythm below, at 4/4. */
const q = (duration: 'quarter' | 'eighth' | 'half') => ({ duration });
export const TAP_RHYTHM: StaffBar[] = [{ notes: [q('quarter'), q('quarter'), q('eighth'), q('eighth'), q('quarter')] }, { notes: [q('half'), q('quarter'), q('quarter')], barline: 'final' }];
const ONSETS = [0, 2, 4, 5, 6, 8, 12, 14];
const RHYTHM_QUAVERS = 16;
/** The Level's on-time window and the furthest a tap can be from a note and still belong to it. */
const ON_TIME_MS = 75;
const MATCH_MS = 250;

interface Tap {
  /** Position in quavers from the first beat. */
  at: number;
  result: TapResult;
  offsetMs: number;
}

interface Scored {
  taps: Tap[];
  missed: number[];
}

/** Illustrative scored Try: offsets in milliseconds against each written note (null = missed), plus one extra tap. */
const FIXTURE_OFFSETS: (number | null)[] = [-20, -85, 30, 120, null, 10, -40, 25];
const FIXTURE_EXTRA = [10.6];

function score(tapTimesQ: number[], quaverMs: number): Scored {
  const used = new Set<number>();
  const taps: Tap[] = [];
  const missed: number[] = [];
  ONSETS.forEach((onset, note) => {
    let best = -1;
    let bestDistance = Infinity;
    tapTimesQ.forEach((time, i) => {
      const distance = Math.abs(time - onset) * quaverMs;
      if (!used.has(i) && distance < bestDistance) {
        best = i;
        bestDistance = distance;
      }
    });
    if (best < 0 || bestDistance > MATCH_MS) {
      missed.push(note);
      return;
    }
    used.add(best);
    const offsetMs = Math.round((tapTimesQ[best] - onset) * quaverMs);
    taps.push({ at: tapTimesQ[best], offsetMs, result: Math.abs(offsetMs) <= ON_TIME_MS ? 'on-time' : offsetMs < 0 ? 'early' : 'late' });
  });
  tapTimesQ.forEach((time, i) => {
    if (!used.has(i)) taps.push({ at: time, offsetMs: 0, result: 'extra' });
  });
  return { taps, missed };
}

const fixtureScore = (quaverMs: number): Scored =>
  score([...FIXTURE_OFFSETS.flatMap((offset, i) => (offset === null ? [] : [ONSETS[i] + offset / quaverMs])), ...FIXTURE_EXTRA], quaverMs);

const formatOffset = (ms: number) => `${ms < 0 ? '−' : '+'}${Math.abs(ms)} ms`;

function summaryOf({ taps, missed }: Scored) {
  const count = (result: TapResult) => taps.filter((tap) => tap.result === result).length;
  const parts = [`${count('on-time')} of ${ONSETS.length} on time`];
  if (count('early')) parts.push(`${count('early')} early`);
  if (count('late')) parts.push(`${count('late')} late`);
  if (missed.length) parts.push(`${missed.length} missed`);
  if (count('extra')) parts.push(`${count('extra')} extra ${count('extra') === 1 ? 'tap' : 'taps'}`);
  return parts.join(' · ');
}

const TICK_PATH: Partial<Record<TapResult, string>> = { 'on-time': 'M-0.5 0 -0.15 0.38 0.55 -0.42', extra: 'M-0.4 -0.4 0.4 0.4M0.4 -0.4 -0.4 0.4' };

function Ticks({ system, taps }: { system: SystemLayout; taps: Tap[] }) {
  const xAt = (at: number) => {
    const bar = system.bars[Math.max(0, Math.min(system.bars.length - 1, Math.floor(at / 8)))];
    return bar.quaverX(at - bar.index * 8);
  };
  return (
    <g>
      {taps.map((tap, i) => {
        const x = xAt(tap.at) + 0.59;
        return (
          <g key={i} className="mn-tap-pad__tick" data-result={tap.result} data-outside={tap.result === 'early' || tap.result === 'late' ? 'true' : undefined}>
            <line x1={x} x2={x} y1={2.5} y2={3.8} strokeWidth={0.24} />
            {TICK_PATH[tap.result] ? <path d={TICK_PATH[tap.result]} transform={`translate(${x} 4.9)`} strokeWidth={0.22} /> : null}
            {tap.result === 'early' || tap.result === 'late' ? (
              <text x={x} y={5.4} fontSize={1} textAnchor="middle">
                {formatOffset(tap.offsetMs)}
              </text>
            ) : null}
            {tap.result === 'extra' ? (
              <text x={x} y={6.5} fontSize={1} textAnchor="middle">
                Extra tap
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

export interface TapPadProps {
  /** A working pad: Start, count-in, tap with a pointer or Space, then timing feedback. */
  live?: boolean;
  state?: TapState;
  /** Calibration form: the pad and its summary, no written rhythm. */
  compact?: boolean;
  /** Calibration failed: too few taps heard. */
  failed?: boolean;
  tempo?: number;
}

/** Tap-the-rhythm against the metronome, with timing feedback in words, positions and glyphs. */
export function TapPad({ live = false, state: shownState = 'waiting', compact = false, failed = false, tempo = 72 }: TapPadProps) {
  const quaverMs = 30000 / tempo;
  const [state, setState] = useState<TapState>(live ? 'waiting' : shownState);
  const [countBeat, setCountBeat] = useState(0);
  const [result, setResult] = useState<Scored | null>(live ? null : shownState === 'scored' ? fixtureScore(quaverMs) : null);
  const [tapCount, setTapCount] = useState(live ? 0 : shownState === 'listening' ? 3 : 0);
  const startRef = useRef(0);
  const tapsRef = useRef<number[]>([]);

  const start = useCallback(() => {
    tapsRef.current = [];
    setTapCount(0);
    setResult(null);
    setCountBeat(0);
    setState('count-in');
    startRef.current = performance.now() + 4 * 2 * quaverMs;
  }, [quaverMs]);

  useEffect(() => {
    if (!live || (state !== 'count-in' && state !== 'listening')) return;
    let lastBeat = -99;
    const timer = window.setInterval(() => {
      const elapsedQ = (performance.now() - startRef.current) / quaverMs;
      const beatIndex = Math.floor(elapsedQ / 2);
      if (beatIndex !== lastBeat) {
        lastBeat = beatIndex;
        if (beatIndex < RHYTHM_QUAVERS / 2) click(((beatIndex % 4) + 4) % 4 === 0);
        if (beatIndex < 0) setCountBeat(beatIndex + 4);
      }
      if (elapsedQ >= 0 && state === 'count-in') setState('listening');
      if (elapsedQ > RHYTHM_QUAVERS + MATCH_MS / quaverMs + 1) {
        setResult(score(tapsRef.current, quaverMs));
        setState('scored');
      }
    }, 20);
    return () => window.clearInterval(timer);
  }, [live, state, quaverMs]);

  const tap = () => {
    if (!live) return;
    if (state === 'waiting' || state === 'scored') {
      start();
      return;
    }
    if (state !== 'listening') return;
    tapsRef.current.push((performance.now() - startRef.current) / quaverMs);
    setTapCount(tapsRef.current.length);
  };

  const shownResult = compact && state === 'scored' && !live ? null : result;
  const bars: StaffBar[] = TAP_RHYTHM.map((bar, b) => ({
    ...bar,
    notes: bar.notes.map((note, i) => {
      const noteIndex = TAP_RHYTHM.slice(0, b).reduce((sum, previous) => sum + previous.notes.length, 0) + i;
      return shownResult?.missed.includes(noteIndex) ? { ...note, mark: { result: 'missed' as const, label: 'Missed' } } : note;
    }),
  }));
  const label = state === 'listening' ? 'Tapping…' : state === 'count-in' ? 'Get ready' : 'Tap with Space';
  const summary = compact
    ? failed
      ? '3 of 8 taps heard'
      : state === 'scored'
        ? '8 of 8 taps heard · offset 42 ms'
        : state === 'listening'
          ? `${tapCount || 3} taps so far`
          : 'Tap along to 8 clicks'
    : state === 'scored' && result
      ? summaryOf(result)
      : state === 'listening'
        ? `${tapCount} ${tapCount === 1 ? 'tap' : 'taps'} so far`
        : state === 'count-in'
          ? 'Count-in: first tap on the beat after 4'
          : `Tap the rhythm at ${tempo} crotchets a minute. On time means within ${ON_TIME_MS} ms of the note.`;

  const extra: ReactNode = live ? (
    state === 'scored' ? (
      <button type="button" className="mn-button mn-button--secondary" onClick={start}>
        Try again
      </button>
    ) : state === 'waiting' ? (
      <button type="button" className="mn-button" onClick={start}>
        Start
      </button>
    ) : null
  ) : null;

  return (
    <div className="mn-tap-pad" data-state={state} data-compact={compact ? 'true' : undefined}>
      {!compact && (state === 'count-in' || (!live && shownState === 'count-in')) ? <CountIn state="counting" current={live ? countBeat : 2} /> : null}
      {!compact ? (
        <div className="mn-tap-pad__timeline">
          <Staff
            variant="rhythm"
            time={[4, 4]}
            bars={bars}
            proportional={3.4}
            maxBarsPerSystem={2}
            description="Rhythm to tap, 4/4: crotchet, crotchet, two quavers, crotchet; minim, crotchet, crotchet."
            overlay={shownResult ? (system) => <Ticks system={system} taps={shownResult.taps} /> : undefined}
          />
        </div>
      ) : null}
      <button
        type="button"
        className="mn-tap-pad__target"
        onPointerDown={(event) => {
          if (event.button === 0) tap();
        }}
        onKeyDown={(event) => {
          if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            if (!event.repeat) tap();
          }
        }}
      >
        <MusicIcon name="tap" />
        <span className="mn-tap-pad__label">{label}</span>
      </button>
      <p className="mn-tap-pad__summary" role="status">
        {summary}
      </p>
      {!compact && shownResult && shownResult.taps.some((t) => t.result === 'early' || t.result === 'late') ? (
        <details className="mn-disclosure">
          <summary>
            <Icon name="chevron-right" />
            Timing for each tap
          </summary>
          <ul>
            {shownResult.taps
              .filter((t) => t.result !== 'extra')
              .map((t, i) => (
                <li key={i}>
                  Tap {i + 1}: {t.result === 'on-time' ? 'on time' : t.result} <code>{formatOffset(t.offsetMs)}</code>
                </li>
              ))}
          </ul>
        </details>
      ) : null}
      {extra}
    </div>
  );
}
