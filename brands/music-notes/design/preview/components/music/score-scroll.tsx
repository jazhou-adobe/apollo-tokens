'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Icon } from '../Icon';
import { engraveSystems, quaversOf, type EngraveOptions, type StaffBar } from './engrave';
import { click, useKnob, useReducedMotion } from './hooks';
import { Staff } from './staff';
import { CountIn, TempoMark } from './timing';
import { parsePitch } from './theory';

export type ScrollState = 'ready' | 'count-in' | 'running' | 'waiting' | 'paused' | 'ended';

const n = (pitch: string, duration: 'quarter' | 'half' | 'whole' = 'quarter') => ({ pitch, duration });

/** An illustrative eight-bar sight-reading line in C major, phrased 2 + 2 + 2 + 2. */
export const SCROLL_PASSAGE: StaffBar[] = [
  { notes: [n('C4'), n('D4'), n('E4'), n('F4')] },
  { notes: [n('G4', 'half'), n('E4', 'half')] },
  { notes: [n('A4'), n('G4'), n('F4'), n('E4')] },
  { notes: [n('D4', 'whole')] },
  { notes: [n('E4'), n('G4'), n('C5'), n('B4')] },
  { notes: [n('A4', 'half'), n('F4', 'half')] },
  { notes: [n('G4'), n('E4'), n('D4'), n('B3')] },
  { notes: [n('C4', 'whole')], barline: 'final' },
];

const OPTIONS: EngraveOptions = { clef: 'treble', lowerClef: 'bass', keySignature: 0, time: [4, 4], rhythm: false, grand: false, uniformStems: false, showNoteNames: false };
const BAR_QUAVERS = 8;
const LOOK_AHEAD_UNITS = 5;

export interface ScoreScrollProps {
  /** A working line: Play, count-in, a cursor driven by the clock, Wait mode answered with the letter keys. */
  live?: boolean;
  /** Static state for the gallery. */
  state?: ScrollState;
  /** Static: where the cursor is, in quavers from the start. */
  at?: number;
  waitMode?: boolean;
  /** Look-ahead reading: the notes just ahead of the cursor are covered. */
  lookAhead?: boolean;
  tempo?: number;
  bars?: StaffBar[];
  label?: string;
}

/** A longer passage read in time: the plate moves under a fixed play cursor (pages and steps under reduced motion). */
export function ScoreScroll({ live = false, state: shownState = 'ready', at = 0, waitMode: initialWait, lookAhead = false, tempo = 72, bars = SCROLL_PASSAGE, label = 'Sight-reading line' }: ScoreScrollProps) {
  const knob = useKnob();
  const reduced = useReducedMotion();
  const [waitMode, setWaitMode] = useState(initialWait ?? knob === 'junior');
  const [phase, setPhase] = useState<ScrollState>(live ? 'ready' : shownState);
  const [position, setPosition] = useState(live ? 0 : at);
  const [countBeat, setCountBeat] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [windowUnits, setWindowUnits] = useState(40);
  const plateRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef(position);
  const nextNoteRef = useRef(0);
  const quaverMs = 30000 / tempo;

  const system = useMemo(() => engraveSystems(bars, undefined, bars.length, OPTIONS)[0], [bars]);
  const notes = useMemo(() => {
    const list: { onset: number; letter: string; bar: number }[] = [];
    bars.forEach((bar, b) => {
      let onset = b * BAR_QUAVERS;
      for (const note of bar.notes) {
        if (note.pitch) list.push({ onset, letter: parsePitch(note.pitch).letter, bar: b });
        onset += quaversOf(note);
      }
    });
    return list;
  }, [bars]);
  const total = bars.length * BAR_QUAVERS;

  // Plate width in staff spaces, re-measured on resize and knob change.
  useEffect(() => {
    const plate = plateRef.current;
    if (!plate) return;
    const measure = () => {
      const svg = plate.querySelector('svg');
      if (!svg) return;
      const unit = svg.getBoundingClientRect().width / system.width;
      if (unit > 0) setWindowUnits(plate.clientWidth / unit);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(plate);
    return () => observer.disconnect();
  }, [system, knob]);

  const xAt = useCallback(
    (quaver: number) => {
      const bar = system.bars[Math.max(0, Math.min(system.bars.length - 1, Math.floor(quaver / BAR_QUAVERS)))];
      return bar.quaverX(Math.min(BAR_QUAVERS, quaver - bar.index * BAR_QUAVERS)) + 0.59;
    },
    [system],
  );

  // The clock: count-in, then the cursor moves with time; Wait mode holds it on each note until it is played.
  useEffect(() => {
    if (!live || (phase !== 'count-in' && phase !== 'running')) return;
    let frame = 0;
    let last = performance.now();
    let countStart = last;
    let lastBeat = -1;
    const step = (now: number) => {
      const dt = now - last;
      last = now;
      if (phase === 'count-in') {
        const beat = Math.floor((now - countStart) / (2 * quaverMs));
        if (beat !== lastBeat) {
          lastBeat = beat;
          if (beat < 4) {
            setCountBeat(beat);
            click(beat === 0);
          }
        }
        if (beat >= 4) {
          setPhase('running');
          return;
        }
      } else {
        let next = positionRef.current + dt / quaverMs;
        const upcoming = notes[nextNoteRef.current];
        if (upcoming && next >= upcoming.onset) {
          if (waitMode) {
            next = upcoming.onset;
            positionRef.current = next;
            setPosition(next);
            setPhase('waiting');
            return;
          }
          nextNoteRef.current++;
        }
        if (next >= total) {
          positionRef.current = total;
          setPosition(total);
          setPhase('ended');
          return;
        }
        positionRef.current = next;
        setPosition(next);
      }
      frame = requestAnimationFrame(step);
    };
    countStart = performance.now();
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [live, phase, quaverMs, notes, total, waitMode]);

  const restart = () => {
    positionRef.current = 0;
    nextNoteRef.current = 0;
    setPosition(0);
    setWrong(null);
    setPhase('count-in');
  };
  const playPause = () => {
    if (phase === 'ready' || phase === 'ended') restart();
    else if (phase === 'running' || phase === 'count-in' || phase === 'waiting') setPhase('paused');
    else if (phase === 'paused') setPhase(notes[nextNoteRef.current] && waitMode && positionRef.current >= notes[nextNoteRef.current].onset ? 'waiting' : 'running');
  };
  const answer = (letter: string) => {
    const upcoming = notes[nextNoteRef.current];
    if (phase !== 'waiting' || !upcoming) return;
    if (letter === upcoming.letter) {
      nextNoteRef.current++;
      positionRef.current = upcoming.onset + 0.01;
      setWrong(null);
      setPhase('running');
    } else setWrong(letter);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!live) return;
    const onButton = (event.target as HTMLElement).closest('button, input, select');
    if ((event.key === ' ' || event.key === 'PageDown') && !onButton) {
      event.preventDefault();
      playPause();
    } else if ((event.key === 'ArrowLeft' || event.key === 'PageUp') && !onButton) {
      event.preventDefault();
      restart();
    } else if (/^[a-g]$/i.test(event.key) && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      answer(event.key.toUpperCase());
    }
  };

  // Cursor and viewport geometry in staff spaces. Continuous: the plate glides under a fixed cursor. Reduced motion:
  // the cursor steps note to note and the plate pages a screen at a time. Stand keeps a bar ahead in view.
  const currentNote = [...notes].reverse().find((note) => note.onset <= position + 0.001) ?? notes[0];
  const cursorX = reduced ? xAt(currentNote.onset) : xAt(position);
  const maxShift = Math.max(0, system.width - windowUnits);
  const anchor = windowUnits * (knob === 'stand' ? 0.25 : 0.33);
  const page = windowUnits * 0.8;
  // Paging keeps the stepped cursor between a two-space margin and the page edge.
  const shift = Math.min(maxShift, Math.max(0, reduced ? Math.floor((cursorX - 2) / page) * page : cursorX - anchor));
  const screenX = cursorX - shift;
  const currentBar = Math.min(bars.length - 1, Math.floor(position / BAR_QUAVERS));
  const status: Record<ScrollState, string> = {
    ready: 'Press Play or Space to start. A count-in comes first.',
    'count-in': 'Count-in: start on the beat after 4.',
    running: `Bar ${currentBar + 1}`,
    waiting: `Play ${currentNote.letter}${wrong ? ` — that was ${wrong}` : ''}${live ? ` (press ${currentNote.letter})` : ''}`,
    paused: `Paused at bar ${currentBar + 1}`,
    ended: 'End of the line.',
  };
  const shownBars = useMemo(() => {
    if (live || shownState !== 'ended') return bars;
    // Illustrative results after the line ends.
    return bars.map((bar, b) => ({
      ...bar,
      notes: bar.notes.map((note, i) => (b === 6 && i === 3 ? { ...note, mark: { result: 'incorrect' as const, label: 'You played A', short: 'A' } } : b === 2 && i === 1 ? { ...note, mark: { result: 'correct' as const, label: 'Right' } } : note)),
    }));
  }, [bars, live, shownState]);
  const description = `${label}: treble clef, 4/4, ${bars.length} bars in C major.${lookAhead ? ' Covered: the notes just ahead of the cursor; read ahead.' : ''}`;
  const staff = useMemo(
    () => <Staff bars={shownBars} time={[4, 4]} showNoteNames={false} noWrap description={description} />,
    [shownBars, description],
  );

  return (
    <div className="mn-score-scroll" data-state={phase} data-motion={reduced ? 'step' : 'glide'} onKeyDown={onKeyDown}>
      {phase === 'count-in' ? <CountIn state="counting" current={live ? countBeat : 1} /> : null}
      <div ref={plateRef} data-part="plate">
        <div className="mn-score-scroll__viewport" style={{ '--shift': shift } as CSSProperties}>
          {staff}
        </div>
        {lookAhead && phase !== 'ended' ? <div className="mn-score-scroll__mask" style={{ '--x': screenX + 0.9, '--w': LOOK_AHEAD_UNITS } as CSSProperties} aria-hidden="true" /> : null}
        {phase !== 'ready' && phase !== 'count-in' ? <div className="mn-score-scroll__play-cursor" style={{ '--x': screenX, '--top': -system.minY } as CSSProperties} aria-hidden="true" /> : null}
      </div>
      <p className="mn-preview-caption" role="status" aria-live="polite">
        {status[phase]}
      </p>
      <div className="mn-score-scroll__controls">
        <button type="button" className="mn-button" onClick={live ? playPause : undefined} aria-disabled={live ? undefined : 'true'}>
          <Icon name={phase === 'running' || phase === 'waiting' || phase === 'count-in' ? 'pause' : 'play'} />
          {phase === 'running' || phase === 'waiting' || phase === 'count-in' ? 'Pause' : 'Play'}
          <kbd className="mn-kbd" aria-hidden="true">
            Space
          </kbd>
        </button>
        <button type="button" className="mn-button mn-button--secondary" onClick={live ? restart : undefined} aria-disabled={live ? undefined : 'true'}>
          <Icon name="replay" />
          Replay
          <kbd className="mn-kbd" aria-hidden="true">
            ←
          </kbd>
        </button>
        <TempoMark tempo={tempo} />
        <button type="button" role="switch" className="mn-switch" aria-checked={waitMode} onClick={() => live && setWaitMode(!waitMode)}>
          <span>Wait mode</span>
          <span aria-hidden="true">{waitMode ? 'On' : 'Off'}</span>
        </button>
        {live && phase === 'waiting' ? (
          <button type="button" className="mn-button mn-button--ghost" onClick={() => answer(currentNote.letter)}>
            Simulate playing {currentNote.letter}
          </button>
        ) : null}
      </div>
    </div>
  );
}
