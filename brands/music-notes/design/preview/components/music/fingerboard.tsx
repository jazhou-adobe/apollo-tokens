'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { MusicIcon } from './icons';
import { useKnob } from './hooks';
import type { KeyResult } from './keypad';
import { midiOf, parsePitch, pitchFromMidi, pitchLabel, pitchWords } from './theory';

export type StringInstrument = 'violin' | 'cello' | 'guitar';

interface Board {
  name: string;
  /** Open strings, lowest first (guitar: written pitch, an octave above sounding). */
  strings: string[];
  /** One header per stop after the open string, in finger-pattern words. */
  columns: string[];
  /** The finger number for each stop after the open string. */
  fingers: number[];
  /** Fretted (guitar) boards draw frets between stops; bowed boards draw none. */
  fretted: boolean;
}

/** First position on each board (illustrative fingering; a teacher may finger differently). */
export const BOARDS: Record<StringInstrument, Board> = {
  violin: { name: 'Violin', strings: ['G3', 'D4', 'A4', 'E5'], columns: ['Low 1', '1', 'Low 2', 'High 2', '3', 'High 3', '4'], fingers: [1, 1, 2, 2, 3, 3, 4], fretted: false },
  cello: { name: 'Cello', strings: ['C2', 'G2', 'D3', 'A3'], columns: ['Back 1', '1', '2', '3', '4', 'Ext 4'], fingers: [1, 1, 2, 3, 4, 4], fretted: false },
  guitar: { name: 'Guitar', strings: ['E3', 'A3', 'D4', 'G4', 'B4', 'E5'], columns: ['Fret 1', 'Fret 2', 'Fret 3', 'Fret 4', 'Fret 5'], fingers: [1, 2, 3, 4, 4], fretted: true },
};

const RESULT_WORD: Record<KeyResult, string> = { correct: 'Right', incorrect: 'Your answer', revealed: 'Answer' };
const RESULT_ICON = { correct: 'check', incorrect: 'cross', revealed: 'check-outline' } as const;

/** The written pitch at a stop: "A4:2" → B4. */
export function pitchAtStop(key: string) {
  const [open, stop] = key.split(':');
  return pitchFromMidi(midiOf(parsePitch(open)) + Number(stop));
}

export interface FingerboardProps {
  instrument: StringInstrument;
  /** `display` shows fingered stops; `answer` makes every stop a button (pick a stop). */
  mode?: 'display' | 'answer';
  /** What the board shows or asks ("D major scale, first position"). */
  label: string;
  /** Display: stops to draw with their finger numbers, keyed "<open string>:<semitones>" ("A4:2"; 0 is the open string). */
  stops?: string[];
  results?: Record<string, KeyResult>;
  /** Mic echo: the stop the mic heard. */
  heard?: string;
  /** Note names in every stop; defaults on under Junior. */
  showNames?: boolean;
  onAnswer?: (key: string) => void;
}

/** String fingerboard: strings as rows (highest at the top, as in tablature), the open string then each stop of first position. */
export function Fingerboard({ instrument, mode = 'display', label, stops = [], results = {}, heard, showNames, onAnswer }: FingerboardProps) {
  const knob = useKnob();
  const board = BOARDS[instrument];
  const labelId = useId();
  const names = showNames ?? knob === 'junior';
  const answer = mode === 'answer';
  const rows = [...board.strings].reverse();
  const columnCount = board.columns.length + 1;
  const answered = Object.keys(results).length > 0;
  const [focus, setFocus] = useState({ row: 0, column: 0 });
  const refs = useRef(new Map<string, HTMLButtonElement>());
  // A board wider than the column scrolls inside itself; in display mode it then takes focus so arrows can scroll it.
  const boardRef = useRef<HTMLDivElement>(null);
  const [overflowing, setOverflowing] = useState(false);
  useEffect(() => {
    const element = boardRef.current;
    if (!element) return;
    const measure = () => setOverflowing(element.scrollWidth > element.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [instrument]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, row: number, column: number) => {
    const move: Record<string, [number, number]> = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] };
    let next: { row: number; column: number } | null = null;
    if (move[event.key]) next = { row: Math.max(0, Math.min(rows.length - 1, row + move[event.key][0])), column: Math.max(0, Math.min(columnCount - 1, column + move[event.key][1])) };
    if (event.key === 'Home') next = { row, column: 0 };
    if (event.key === 'End') next = { row, column: columnCount - 1 };
    if (!next) return;
    event.preventDefault();
    setFocus(next);
    refs.current.get(`${next.row}:${next.column}`)?.focus();
  };

  return (
    <div className="mn-fingerboard" data-instrument={instrument} data-mode={mode}>
      <p id={labelId} className="mn-fingerboard__label">
        {label}
      </p>
      <div
        ref={boardRef}
        className="mn-fingerboard__board"
        role="grid"
        aria-labelledby={labelId}
        aria-readonly={answer ? undefined : true}
        tabIndex={!answer && overflowing ? 0 : undefined}
        data-overflow={overflowing ? 'true' : undefined}
        style={{ '--stops': columnCount } as CSSProperties}
      >
        <div className="mn-fingerboard__positions" role="row">
          <span role="columnheader" data-part="corner">
            <span className="mn-visually-hidden">String</span>
          </span>
          <span role="columnheader">Open</span>
          {board.columns.map((column) => (
            <span key={column} role="columnheader">
              {column}
            </span>
          ))}
        </div>
        {rows.map((open, row) => {
          const openPitch = parsePitch(open);
          const stringName = `${openPitch.letter} string`;
          return (
            <div key={open} className="mn-fingerboard__string" role="row">
              <span role="rowheader" data-part="name">
                {openPitch.letter}
                <span className="mn-visually-hidden"> string</span>
              </span>
              {Array.from({ length: columnCount }, (_, stop) => {
                const key = `${open}:${stop}`;
                const pitch = pitchAtStop(key);
                const finger = stop === 0 ? 0 : board.fingers[stop - 1];
                const fingerWords = stop === 0 ? 'open' : instrument === 'guitar' ? `${board.columns[stop - 1].toLowerCase()}, finger ${finger}` : `finger ${board.columns[stop - 1].toLowerCase()}`;
                const result = results[key];
                const shown = stops.includes(key) || result === 'correct' || result === 'revealed';
                const isHeard = heard === key;
                const content = (
                  <>
                    {shown ? (
                      <span className="mn-fingerboard__finger" data-open={stop === 0 ? 'true' : undefined} aria-hidden="true">
                        {finger}
                      </span>
                    ) : null}
                    {names || shown || result ? (
                      <span data-part="note" aria-hidden="true">
                        {pitchLabel(pitch)}
                      </span>
                    ) : null}
                    {result ? (
                      <span className="mn-fingerboard__mark">
                        <MusicIcon name={RESULT_ICON[result]} />
                        <span>{RESULT_WORD[result]}</span>
                      </span>
                    ) : isHeard ? (
                      <span className="mn-fingerboard__mark">
                        <MusicIcon name="mic" />
                        <span>Heard</span>
                      </span>
                    ) : null}
                    <span className="mn-visually-hidden">
                      {`${stringName}, ${fingerWords}: ${pitchWords(pitch)}`}
                      {shown && !result ? ', fingered' : ''}
                    </span>
                  </>
                );
                const common = { className: 'mn-fingerboard__stop', 'data-stop': stop, 'data-result': result, 'data-state': isHeard ? 'heard' : shown ? 'fingered' : undefined } as const;
                return answer ? (
                  <button
                    key={key}
                    {...common}
                    ref={(element) => {
                      if (element) refs.current.set(`${row}:${stop}`, element);
                      else refs.current.delete(`${row}:${stop}`);
                    }}
                    type="button"
                    role="gridcell"
                    aria-selected={result !== undefined}
                    aria-disabled={answered && !result ? 'true' : undefined}
                    tabIndex={focus.row === row && focus.column === stop ? 0 : -1}
                    onFocus={() => setFocus({ row, column: stop })}
                    onKeyDown={(event) => onKeyDown(event, row, stop)}
                    onClick={() => {
                      if (!answered) onAnswer?.(key);
                    }}
                  >
                    {content}
                  </button>
                ) : (
                  <span key={key} {...common} role="gridcell">
                    {content}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
