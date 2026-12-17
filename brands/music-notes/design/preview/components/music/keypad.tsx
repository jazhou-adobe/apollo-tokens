'use client';

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { MusicIcon } from './icons';
import { GLYPH } from './smufl';

export type KeypadVariant = 'letters' | 'accidentals' | 'interval-size' | 'interval-number' | 'interval-name' | 'chord-quality' | 'keys' | 'time-class' | 'choices' | 'verdict';
export type KeyResult = 'correct' | 'incorrect' | 'revealed';

export interface KeypadKey {
  id: string;
  /** The answer in words or signs. */
  label: ReactNode;
  /** The words for a purely graphical label (a Bravura sign): the sign is hidden from assistive technology and these words stand in for it. */
  name?: string;
  caption?: string;
  /** The shortcut cap ("A", "1"). */
  kbd?: string;
  /** Draw the label in font-music (a Bravura sign or Ornament). */
  music?: boolean;
  /** Keys grid: the letter column and accidental row this Key sits in. */
  column?: string;
  row?: 'natural' | 'flat' | 'sharp';
}

const music = (glyph: string) => <span data-music="true">{glyph}</span>;

export const ACCIDENTAL_KEYS: KeypadKey[] = [
  { id: 'natural', label: music(GLYPH.accidental.natural), name: 'Natural', kbd: '1' },
  { id: 'sharp', label: music(GLYPH.accidental.sharp), name: 'Sharp', kbd: '2' },
  { id: 'flat', label: music(GLYPH.accidental.flat), name: 'Flat', kbd: '3' },
];
export const DOUBLE_ACCIDENTAL_KEYS: KeypadKey[] = [
  { id: 'double-sharp', label: music(GLYPH.accidental['double-sharp']), name: 'Double sharp', kbd: '4' },
  { id: 'double-flat', label: music(GLYPH.accidental['double-flat']), name: 'Double flat', kbd: '5' },
];

const MAJOR_KEYS = ['C', 'C♭', 'C♯', 'D', 'D♭', 'E', 'E♭', 'F', 'F♯', 'G', 'G♭', 'A', 'A♭', 'B', 'B♭'];
const MINOR_KEYS = ['C', 'C♯', 'D', 'D♯', 'E', 'E♭', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'A♭', 'B', 'B♭'];
/** The 15 Keys of a mode as a letter-by-accidental grid. */
export function keyGrid(mode: 'major' | 'minor'): KeypadKey[] {
  // The name is the label as printed ("C♭"), then the mode, unprinted.
  return (mode === 'major' ? MAJOR_KEYS : MINOR_KEYS).map((name) => ({
    id: name,
    label: (
      <>
        {name}
        <span className="mn-visually-hidden"> {mode}</span>
      </>
    ),
    column: name[0],
    row: name.endsWith('♭') ? 'flat' : name.endsWith('♯') ? 'sharp' : 'natural',
  }));
}

export const DEFAULT_KEYS: Partial<Record<KeypadVariant, KeypadKey[]>> = {
  letters: ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((letter) => ({ id: letter, label: letter, kbd: letter })),
  accidentals: ACCIDENTAL_KEYS,
  'interval-size': [
    { id: 'semitone', label: 'Semitone', caption: 'minor 2nd · augmented unison', kbd: '1' },
    { id: 'tone', label: 'Tone', caption: 'major 2nd · diminished 3rd', kbd: '2' },
    { id: 'tone-and-a-half', label: '1.5 tones', caption: 'minor 3rd · augmented 2nd', kbd: '3' },
  ],
  'interval-number': [
    { id: '2', label: '2nd', kbd: '2' },
    { id: '3', label: '3rd', kbd: '3' },
    { id: '4', label: '4th', kbd: '4' },
    { id: '5', label: '5th', kbd: '5' },
    { id: '6', label: '6th', kbd: '6' },
    { id: '7', label: '7th', kbd: '7' },
    { id: '8', label: 'Octave', kbd: '8' },
  ],
  // Ear training: name an Interval you hear by its full Interval name (the Level shows only its own names).
  'interval-name': [
    { id: 'm2', label: 'minor 2nd', caption: '1 semitone' },
    { id: 'M2', label: 'major 2nd', caption: '2 semitones' },
    { id: 'm3', label: 'minor 3rd', caption: '3 semitones' },
    { id: 'M3', label: 'major 3rd', caption: '4 semitones' },
    { id: 'P4', label: 'perfect 4th', caption: '5 semitones' },
    { id: 'TT', label: 'tritone', caption: 'augmented 4th · diminished 5th' },
    { id: 'P5', label: 'perfect 5th', caption: '7 semitones' },
    { id: 'm6', label: 'minor 6th', caption: '8 semitones' },
    { id: 'M6', label: 'major 6th', caption: '9 semitones' },
    { id: 'm7', label: 'minor 7th', caption: '10 semitones' },
    { id: 'M7', label: 'major 7th', caption: '11 semitones' },
    { id: 'P8', label: 'octave', caption: '12 semitones' },
  ],
  // Ear training: name the quality of a triad you hear; the caption names how its 3rds stack.
  'chord-quality': [
    { id: 'major', label: 'Major', caption: 'major 3rd, then minor 3rd', kbd: '1' },
    { id: 'minor', label: 'Minor', caption: 'minor 3rd, then major 3rd', kbd: '2' },
    { id: 'diminished', label: 'Diminished', caption: 'two minor 3rds', kbd: '3' },
    { id: 'augmented', label: 'Augmented', caption: 'two major 3rds', kbd: '4' },
  ],
  keys: keyGrid('major'),
  'time-class': [
    { id: 'simple-duple', label: 'Simple duple', caption: '2 beats, each split in two', kbd: '1' },
    { id: 'simple-triple', label: 'Simple triple', caption: '3 beats, each split in two', kbd: '2' },
    { id: 'simple-quadruple', label: 'Simple quadruple', caption: '4 beats, each split in two', kbd: '3' },
    { id: 'compound-duple', label: 'Compound duple', caption: '2 beats, each split in three', kbd: '4' },
    { id: 'compound-triple', label: 'Compound triple', caption: '3 beats, each split in three', kbd: '5' },
    { id: 'compound-quadruple', label: 'Compound quadruple', caption: '4 beats, each split in three', kbd: '6' },
  ],
  verdict: [
    { id: 'matched', label: 'Matched', kbd: 'M' },
    { id: 'differed', label: 'Differed', kbd: 'D' },
  ],
};

const RESULT_WORD: Record<KeyResult, string> = { correct: 'Right', incorrect: 'Your answer', revealed: 'Answer' };
const RESULT_ICON = { correct: 'check', incorrect: 'cross', revealed: 'check-outline' } as const;
const GRID_ROWS: NonNullable<KeypadKey['row']>[] = ['natural', 'flat', 'sharp'];

export interface KeypadProps {
  variant: KeypadVariant;
  /** The prompt the group answers ("Interval size"). */
  label: string;
  keys?: KeypadKey[];
  results?: Record<string, KeyResult>;
  /** Part of a multi-part answer, before submit (aria-pressed). */
  selected?: string;
  /** The Question is answered: keys without a result wait for Next. */
  answered?: boolean;
  /** Every key waits, with this reason ("Choose a letter first"). */
  disabledReason?: string;
  /** Shortcut caps on keys (hidden on touch-only devices and by default in Junior). */
  showKbd?: boolean;
  onAnswer?: (id: string) => void;
}

/** A group of answer keys for one kind of answer. Activation on release (click); keys never move after the Question appears. */
export function Keypad({ variant, label, keys = DEFAULT_KEYS[variant] ?? [], results = {}, selected, answered, disabledReason, showKbd = true, onAnswer }: KeypadProps) {
  const reasonId = useId();
  const labelId = useId();
  const [focusId, setFocusId] = useState<string>(keys[0]?.id ?? '');
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const focusKey = (id: string | undefined) => {
    if (!id) return;
    setFocusId(id);
    refs.current.get(id)?.focus();
  };
  const grid = variant === 'keys' || variant === 'time-class';
  const radio = variant === 'choices';
  const role = grid ? 'grid' : radio ? 'radiogroup' : 'toolbar';

  // Roving focus: one tab stop; arrows move (grid arrows move by row and column).
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, key: KeypadKey) => {
    const index = keys.indexOf(key);
    let target: KeypadKey | undefined;
    if (variant === 'keys') {
      const columns = [...new Set(keys.map((k) => k.column))];
      const column = columns.indexOf(key.column);
      const row = GRID_ROWS.indexOf(key.row ?? 'natural');
      const at = (c: number, r: number) => keys.find((k) => k.column === columns[c] && k.row === GRID_ROWS[r]);
      if (event.key === 'ArrowRight') for (let c = column + 1; c < columns.length && !target; c++) target = at(c, row) ?? at(c, 0);
      if (event.key === 'ArrowLeft') for (let c = column - 1; c >= 0 && !target; c--) target = at(c, row) ?? at(c, 0);
      if (event.key === 'ArrowDown') for (let r = row + 1; r < GRID_ROWS.length && !target; r++) target = at(column, r);
      if (event.key === 'ArrowUp') for (let r = row - 1; r >= 0 && !target; r--) target = at(column, r);
    } else if (variant === 'time-class') {
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[event.key];
      if (step !== undefined) target = keys[index + step];
    } else {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (step !== undefined) target = keys[(index + step + keys.length) % keys.length];
    }
    if (event.key === 'Home') target = keys[0];
    if (event.key === 'End') target = keys[keys.length - 1];
    if (target) {
      event.preventDefault();
      focusKey(target.id);
    }
  };

  const renderKey = (key: KeypadKey) => {
    const result = results[key.id];
    const waiting = !!disabledReason || (answered && !result);
    const pressed = selected === key.id;
    return (
      <button
        key={key.id}
        ref={(element) => {
          if (element) refs.current.set(key.id, element);
          else refs.current.delete(key.id);
        }}
        type="button"
        className="mn-keypad__key"
        role={grid ? 'gridcell' : radio ? 'radio' : undefined}
        aria-checked={radio ? pressed || result !== undefined : undefined}
        aria-pressed={!radio && !grid && selected !== undefined ? pressed : undefined}
        aria-selected={grid ? pressed || result !== undefined : undefined}
        aria-disabled={waiting ? 'true' : undefined}
        aria-describedby={disabledReason ? reasonId : undefined}
        aria-keyshortcuts={key.kbd}
        data-result={result}
        tabIndex={key.id === focusId ? 0 : -1}
        onKeyDown={(event) => onKeyDown(event, key)}
        onFocus={() => setFocusId(key.id)}
        onClick={() => {
          if (!waiting) onAnswer?.(key.id);
        }}
      >
        {showKbd && key.kbd ? (
          <kbd className="mn-kbd" aria-hidden="true">
            {key.kbd}
          </kbd>
        ) : null}
        <span className="mn-keypad__label">
          {key.name ? (
            <>
              <span aria-hidden="true">{key.label}</span>
              <span className="mn-visually-hidden">{key.name}</span>
            </>
          ) : (
            key.label
          )}
        </span>
        {key.caption ? <span className="mn-keypad__caption">{key.caption}</span> : null}
        {pressed && !result ? (
          <span className="mn-keypad__mark" data-mark="selected">
            <MusicIcon name="check" />
            <span>Chosen</span>
          </span>
        ) : null}
        {result ? (
          <span className="mn-keypad__mark">
            <MusicIcon name={RESULT_ICON[result]} />
            <span>{RESULT_WORD[result]}</span>
          </span>
        ) : null}
      </button>
    );
  };

  let body: ReactNode;
  if (variant === 'keys') {
    const columns = [...new Set(keys.map((k) => k.column))];
    body = columns.map((column) => (
      <div key={column} className="mn-keypad__column" role="row" aria-label={`${column} column`}>
        {GRID_ROWS.map((row) => {
          const key = keys.find((k) => k.column === column && k.row === row);
          return key ? renderKey(key) : <span key={row} className="mn-keypad__key" data-empty="true" role="gridcell" aria-hidden="true" />;
        })}
      </div>
    ));
  } else if (variant === 'time-class') {
    body = [keys.slice(0, 3), keys.slice(3, 6)].map((row, i) => (
      <div key={i} className="mn-keypad__row" role="row">
        {row.map(renderKey)}
      </div>
    ));
  } else {
    body = <div className="mn-keypad__row">{keys.map(renderKey)}</div>;
  }

  return (
    <div className={`mn-keypad mn-keypad--${variant}`} role={role} aria-labelledby={labelId}>
      <span id={labelId} className="mn-visually-hidden">
        {label}
      </span>
      {body}
      {disabledReason ? (
        <p id={reasonId} className="mn-keypad__caption" data-reason="true">
          {disabledReason}
        </p>
      ) : null}
    </div>
  );
}
