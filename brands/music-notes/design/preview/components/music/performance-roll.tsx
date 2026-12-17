'use client';

import { type CSSProperties } from 'react';
import { MusicIcon, type MusicIconName } from './icons';
import { useKnob } from './hooks';
import { Staff, type StaffBar } from './staff';
import { midiOf, parsePitch, pitchFromMidi, pitchLabel, type Clef } from './theory';

export interface RollNote {
  pitch: string;
  /** Onset in beats from the start. */
  start: number;
  /** Length in beats. */
  length: number;
}

export interface PlayedNote extends RollNote {
  /** Mic route: how far from the written pitch, in cents (+ sharp, − flat). */
  cents?: number;
}

export type RollResult = 'right' | 'wrong-pitch' | 'missed' | 'early' | 'late' | 'flat' | 'sharp';

export interface PerformanceRollProps {
  /** What was played ("Sight-reading line, Try 3"). */
  label: string;
  /** The written notes, in order. */
  expected: RollNote[];
  /** What was played for each written note, by index; null when it was missed. */
  played: (PlayedNote | null)[];
  /** Played notes that match no written note. */
  extra?: PlayedNote[];
  /** Crotchet beats a minute: timing words are in milliseconds. */
  tempo: number;
  /** The Level's on-time window, ± ms. */
  windowMs?: number;
  /** The Level's in-tune tolerance, ± cents. */
  toleranceCents?: number;
  /** The written plate, shown beside the roll. */
  bars?: StaffBar[];
  clef?: Clef;
  time?: [number, number];
}

interface Judged {
  result: RollResult;
  words: string;
  short: string;
}

const ICON: Record<RollResult, MusicIconName> = { right: 'check', 'wrong-pitch': 'cross', missed: 'dash', early: 'clock', late: 'clock', flat: 'arrow-down', sharp: 'arrow-up' };

function judge(expected: RollNote, played: PlayedNote | null, tempo: number, windowMs: number, toleranceCents: number, junior: boolean): Judged {
  if (!played) return { result: 'missed', words: 'Missed.', short: 'Missed' };
  const name = pitchLabel(parsePitch(played.pitch));
  if (midiOf(parsePitch(played.pitch)) !== midiOf(parsePitch(expected.pitch))) return { result: 'wrong-pitch', words: `You played ${name}.`, short: name };
  const offset = Math.round(((played.start - expected.start) * 60000) / tempo);
  const cents = played.cents ?? 0;
  const timing = Math.abs(offset) <= windowMs ? 'on time' : junior ? `a little ${offset < 0 ? 'early' : 'late'}` : `${Math.abs(offset)} ms ${offset < 0 ? 'early' : 'late'}`;
  const tuning = Math.abs(cents) <= toleranceCents ? 'in tune' : junior ? `a little ${cents < 0 ? 'flat' : 'sharp'}` : `${Math.abs(cents)} cents ${cents < 0 ? 'flat' : 'sharp'}`;
  const words = `${timing[0].toUpperCase()}${timing.slice(1)}, ${tuning}.`;
  if (Math.abs(offset) > windowMs) return { result: offset < 0 ? 'early' : 'late', words, short: `${offset > 0 ? '+' : '−'}${Math.abs(offset)}` };
  if (Math.abs(cents) > toleranceCents) return { result: cents < 0 ? 'flat' : 'sharp', words, short: `${cents > 0 ? '+' : '−'}${Math.abs(cents)}¢` };
  return { result: 'right', words, short: 'Right' };
}

/**
 * Expected-vs-played roll: each written note as an outlined box and what was played as a filled bar on the same pitch
 * rows and beat grid, beside the written plate. Every note's result is a glyph on the roll and a sentence in the list.
 */
export function PerformanceRoll({ label, expected, played, extra = [], tempo, windowMs = 60, toleranceCents = 15, bars, clef = 'treble', time }: PerformanceRollProps) {
  const knob = useKnob();
  const glyphOnly = knob === 'stand' || knob === 'junior';
  const judged = expected.map((note, i) => judge(note, played[i] ?? null, tempo, windowMs, toleranceCents, knob === 'junior'));
  const allPlayed = [...played.filter((note): note is PlayedNote => note !== null), ...extra];
  const midis = [...new Set([...expected, ...allPlayed].map((note) => midiOf(parsePitch(note.pitch))))].sort((a, b) => b - a);
  const row = (pitch: string) => midis.indexOf(midiOf(parsePitch(pitch)));
  const total = Math.ceil(Math.max(...[...expected, ...allPlayed].map((note) => note.start + note.length)));
  const right = judged.filter((j) => j.result === 'right').length;

  return (
    <section className="mn-performance-roll" aria-label={label}>
      {bars ? (
        <div className="mn-performance-roll__staff">
          <Staff clef={clef} time={time} bars={bars} description={`${label}: the written notes.`} />
        </div>
      ) : null}
      <div className="mn-performance-roll__lane" aria-hidden="true" style={{ '--rows': midis.length, '--total': total } as CSSProperties}>
        <div data-part="pitches">
          {midis.map((midi) => (
            <span key={midi}>{pitchLabel(pitchFromMidi(midi))}</span>
          ))}
        </div>
        <div data-part="plot">
          {Array.from({ length: total + 1 }, (_, beat) => (
            <span key={beat} data-part="beat" style={{ '--x': beat } as CSSProperties} />
          ))}
          {expected.map((note, i) => (
            <span key={`e${i}`} className="mn-performance-roll__expected" data-result={judged[i].result} style={{ '--x': note.start, '--w': note.length, '--row': row(note.pitch) } as CSSProperties}>
              {i + 1}
            </span>
          ))}
          {played.map((note, i) =>
            note ? (
              <span key={`p${i}`} className="mn-performance-roll__played" data-result={judged[i].result} style={{ '--x': note.start, '--w': note.length, '--row': row(note.pitch) } as CSSProperties} />
            ) : null,
          )}
          {extra.map((note, i) => (
            <span key={`x${i}`} className="mn-performance-roll__played" data-result="extra" style={{ '--x': note.start, '--w': note.length, '--row': row(note.pitch) } as CSSProperties} />
          ))}
          {expected.map((note, i) => (
            <span key={`m${i}`} className="mn-performance-roll__mark" data-result={judged[i].result} style={{ '--x': note.start, '--row': row(note.pitch) } as CSSProperties}>
              <MusicIcon name={ICON[judged[i].result]} />
              {!glyphOnly ? <span>{judged[i].short}</span> : null}
            </span>
          ))}
        </div>
      </div>
      <p className="mn-performance-roll__legend">
        <span>
          <span data-part="key-expected" aria-hidden="true" /> Outline: written
        </span>
        <span>
          <span data-part="key-played" aria-hidden="true" /> Filled: you played
        </span>
        <span>
          {right} of {expected.length} right{extra.length ? ` · ${extra.length} extra ${extra.length === 1 ? 'note' : 'notes'}` : ''}
        </span>
      </p>
      <ol className="mn-performance-roll__list" aria-label={`${label}, note by note`}>
        {expected.map((note, i) => (
          <li key={i} data-result={judged[i].result}>
            <MusicIcon name={ICON[judged[i].result]} />
            <span>
              <strong>{pitchLabel(parsePitch(note.pitch))}</strong> {judged[i].result === 'right' ? 'Right: ' : ''}
              {judged[i].words}
            </span>
          </li>
        ))}
        {extra.map((note, i) => (
          <li key={`x${i}`} data-result="extra">
            <MusicIcon name="cross" />
            <span>
              <strong>Extra</strong> {pitchLabel(parsePitch(note.pitch))} where no note is written.
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
