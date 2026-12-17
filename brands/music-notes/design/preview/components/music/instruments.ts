// Instrument profiles: the brief's first instruments, their clefs, written-vs-sounding transposition and a typical
// written range. Mic and MIDI judge the written note: a heard pitch is moved by the transposition before it is compared
// with the staff. Ranges are illustrative full ranges; a Level uses less.

import { midiOf, parsePitch, pitchFromMidi, pitchLabel, type Clef } from './theory';

export type InstrumentId = 'piano' | 'violin' | 'cello' | 'guitar' | 'flute' | 'clarinet' | 'trumpet';

export interface Instrument {
  id: InstrumentId;
  name: string;
  /** Clefs the instrument reads, most used first. */
  clefs: Clef[];
  /** Words for the clefs ("Bass, tenor and treble clefs"). */
  clefWords: string;
  /** Semitones from written to sounding pitch: 0, −2 (B♭ instruments), −12 (guitar). */
  transpose: number;
  /** Lowest and highest written note (illustrative full range). */
  range: [string, string];
  /** Spell sounding pitches with flats (B♭ instruments). */
  flats?: boolean;
  /** A written note used to show the transposition. */
  example: string;
}

export const INSTRUMENTS: Record<InstrumentId, Instrument> = {
  piano: { id: 'piano', name: 'Piano', clefs: ['treble', 'bass'], clefWords: 'Treble and bass clefs (grand staff)', transpose: 0, range: ['A0', 'C8'], example: 'C4' },
  violin: { id: 'violin', name: 'Violin', clefs: ['treble'], clefWords: 'Treble clef', transpose: 0, range: ['G3', 'E7'], example: 'A4' },
  cello: { id: 'cello', name: 'Cello', clefs: ['bass', 'tenor', 'treble'], clefWords: 'Bass, tenor and treble clefs', transpose: 0, range: ['C2', 'A5'], example: 'A3' },
  guitar: { id: 'guitar', name: 'Guitar', clefs: ['treble'], clefWords: 'Treble clef (sounds an octave lower)', transpose: -12, range: ['E3', 'B5'], example: 'E4' },
  flute: { id: 'flute', name: 'Flute', clefs: ['treble'], clefWords: 'Treble clef', transpose: 0, range: ['C4', 'C7'], example: 'A4' },
  clarinet: { id: 'clarinet', name: 'Clarinet in B♭', clefs: ['treble'], clefWords: 'Treble clef', transpose: -2, range: ['E3', 'C7'], flats: true, example: 'C5' },
  trumpet: { id: 'trumpet', name: 'Trumpet in B♭', clefs: ['treble'], clefWords: 'Treble clef', transpose: -2, range: ['F#3', 'C6'], flats: true, example: 'C5' },
};

export const INSTRUMENT_ORDER: InstrumentId[] = ['piano', 'violin', 'cello', 'guitar', 'flute', 'clarinet', 'trumpet'];

/** "Clarinet in B♭ sounds a tone lower than written." */
export function transpositionWords(id: InstrumentId) {
  const instrument = INSTRUMENTS[id];
  if (instrument.transpose === 0) return `${instrument.name} sounds as written.`;
  const size = { [-2]: 'a tone', [-12]: 'an octave', [-9]: 'a major 6th', [-7]: 'a perfect 5th' }[instrument.transpose] ?? `${-instrument.transpose} semitones`;
  return `${instrument.name} sounds ${size} lower than written.`;
}

/** The sounding pitch of a written note ("C5" on Clarinet in B♭ → "B♭4"). */
export function soundingOf(id: InstrumentId, written: string) {
  const instrument = INSTRUMENTS[id];
  return pitchLabel(pitchFromMidi(midiOf(parsePitch(written)) + instrument.transpose, instrument.flats));
}

/** The written note the mic or MIDI should compare with the staff, from a heard MIDI note. */
export function writtenFromHeard(id: InstrumentId, heardMidi: number) {
  return heardMidi - INSTRUMENTS[id].transpose;
}

/** "Written range: E3 to C7." */
export function rangeWords(id: InstrumentId) {
  const [low, high] = INSTRUMENTS[id].range.map((text) => pitchLabel(parsePitch(text)));
  return `Written range: ${low} to ${high}.`;
}
