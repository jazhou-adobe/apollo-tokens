// Pitch spelling and staff geometry for the preview's notation renderer. Units are staff spaces; the top staff line
// sits at y = 0 and the bottom line at y = 4 (SVG y grows downwards).

export type Clef = 'treble' | 'bass' | 'alto' | 'tenor';
export type Accidental = 'double-flat' | 'flat' | 'natural' | 'sharp' | 'double-sharp';

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
export type Letter = (typeof LETTERS)[number];

export interface Pitch {
  letter: Letter;
  /** Semitone alteration: −2 … +2. */
  alter: number;
  octave: number;
}

const ALTER_TEXT: Record<string, number> = { '': 0, '#': 1, '♯': 1, '##': 2, x: 2, b: -1, '♭': -1, bb: -2, n: 0, '♮': 0 };

/** Parses "C4", "F#4", "Bb3", "Ebb4", "F##4", "Fx4", "Bn4" (explicit natural). */
export function parsePitch(text: string): Pitch {
  const match = /^([A-G])(##|bb|#|b|x|n|♯|♭|♮)?(-?\d)$/.exec(text.trim());
  if (!match) throw new Error(`Unreadable pitch "${text}"`);
  return { letter: match[1] as Letter, alter: ALTER_TEXT[match[2] ?? ''], octave: Number(match[3]) };
}

export const diatonic = (pitch: Pitch) => pitch.octave * 7 + LETTERS.indexOf(pitch.letter);
export const midiOf = (pitch: Pitch) => (pitch.octave + 1) * 12 + [0, 2, 4, 5, 7, 9, 11][LETTERS.indexOf(pitch.letter)] + pitch.alter;

/** The pitch on each clef's bottom staff line. */
const CLEF_BOTTOM: Record<Clef, Pitch> = {
  treble: { letter: 'E', alter: 0, octave: 4 },
  bass: { letter: 'G', alter: 0, octave: 2 },
  alto: { letter: 'F', alter: 0, octave: 3 },
  tenor: { letter: 'D', alter: 0, octave: 3 },
};

/** Staff position: diatonic steps above the bottom line (0 = bottom line, 8 = top line). */
export const staffPosition = (pitch: Pitch, clef: Clef) => diatonic(pitch) - diatonic(CLEF_BOTTOM[clef]);
export const yOfPosition = (position: number) => 4 - position / 2;

/** Where each clef's glyph origin sits (SMuFL: the line the clef names). */
export const CLEF_Y: Record<Clef, number> = { treble: 3, bass: 1, alto: 2, tenor: 1 };

// Standard key-signature placement, as staff positions (sharps F C G D A E B; flats B E A D G C F). Tenor sharps start low.
export const KEY_SIGNATURE_POSITIONS: Record<Clef, { sharp: number[]; flat: number[] }> = {
  treble: { sharp: [8, 5, 9, 6, 3, 7, 4], flat: [4, 7, 3, 6, 2, 5, 1] },
  bass: { sharp: [6, 3, 7, 4, 1, 5, 2], flat: [2, 5, 1, 4, 0, 3, -1] },
  alto: { sharp: [7, 4, 8, 5, 2, 6, 3], flat: [3, 6, 2, 5, 1, 4, 0] },
  tenor: { sharp: [2, 6, 3, 7, 4, 8, 5], flat: [5, 8, 4, 7, 3, 6, 2] },
};

const SHARP_ORDER: Letter[] = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];

/** The alteration a key signature gives each letter. `fifths` is −7 (seven flats) … +7 (seven sharps). */
export function keyAlterations(fifths: number): Record<Letter, number> {
  const result = { C: 0, D: 0, E: 0, F: 0, G: 0, A: 0, B: 0 } as Record<Letter, number>;
  if (fifths > 0) SHARP_ORDER.slice(0, fifths).forEach((letter) => (result[letter] = 1));
  if (fifths < 0) [...SHARP_ORDER].reverse().slice(0, -fifths).forEach((letter) => (result[letter] = -1));
  return result;
}

export const accidentalFor = (alter: number): Accidental =>
  (({ [-2]: 'double-flat', [-1]: 'flat', 0: 'natural', 1: 'sharp', 2: 'double-sharp' }) as Record<number, Accidental>)[alter];

const SIGN_TEXT: Record<number, string> = { [-2]: '♭♭', [-1]: '♭', 0: '', 1: '♯', 2: '𝄪' };
const SIGN_WORD: Record<number, string> = { [-2]: ' double flat', [-1]: ' flat', 0: '', 1: ' sharp', 2: ' double sharp' };

/** "F♯" (no octave), for note-name overlays and answers. */
export const noteName = (pitch: Pitch) => `${pitch.letter}${SIGN_TEXT[pitch.alter]}`;
/** "F♯4". */
export const pitchLabel = (pitch: Pitch) => `${noteName(pitch)}${pitch.octave}`;
/** "F sharp 4", the accessible name of a key or note. */
export const pitchWords = (pitch: Pitch) => `${pitch.letter}${SIGN_WORD[pitch.alter]} ${pitch.octave}`;

/** Duration in quavers (eighth notes). */
export type Duration = 'whole' | 'half' | 'quarter' | 'eighth';
export const QUAVERS: Record<Duration, number> = { whole: 8, half: 4, quarter: 2, eighth: 1 };

/** Pitch from a MIDI note number, spelled with sharps ("C♯4") or flats when `flats` is set. */
export function pitchFromMidi(midi: number, flats = false): Pitch {
  const octave = Math.floor(midi / 12) - 1;
  const pc = midi % 12;
  const sharpNames: [Letter, number][] = [['C', 0], ['C', 1], ['D', 0], ['D', 1], ['E', 0], ['F', 0], ['F', 1], ['G', 0], ['G', 1], ['A', 0], ['A', 1], ['B', 0]];
  const flatNames: [Letter, number][] = [['C', 0], ['D', -1], ['D', 0], ['E', -1], ['E', 0], ['F', 0], ['G', -1], ['G', 0], ['A', -1], ['A', 0], ['B', -1], ['B', 0]];
  const [letter, alter] = (flats ? flatNames : sharpNames)[pc];
  return { letter, alter, octave };
}

export const isBlackKey = (midi: number) => [1, 3, 6, 8, 10].includes(midi % 12);
