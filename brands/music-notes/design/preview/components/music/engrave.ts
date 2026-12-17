// Engraves bars into positioned glyphs, lines and decorations for one system (one line of bars). Pure: no React, no DOM.
// Units are staff spaces; staff 0's top line is y = 0. Everything the renderer draws comes from here, so the layout is
// testable and identical on server and client.

import { ACCIDENTAL_WIDTH, ENGRAVING, GLYPH, WIDTH } from './smufl';
import {
  CLEF_Y,
  KEY_SIGNATURE_POSITIONS,
  QUAVERS,
  accidentalFor,
  keyAlterations,
  noteName,
  parsePitch,
  pitchWords,
  staffPosition,
  yOfPosition,
  type Accidental,
  type Clef,
  type Duration,
  type Pitch,
} from './theory';

/** `flat` / `sharp`: the right pitch, out of tune (mic route): "12 cents sharp". */
export type NoteResult = 'correct' | 'incorrect' | 'missed' | 'early' | 'late' | 'on-time' | 'hint' | 'flat' | 'sharp';

export interface NoteMark {
  result: NoteResult;
  /** Words on the mark: "Right", "It was G", "Missed", "−85 ms early", "Hint used". */
  label: string;
  /** Stand-length label ("G", "−85"); the full words stay in the feedback sentence. */
  short?: string;
  /** Timing and intonation marks: the offset fell outside the Level's window or tolerance (drawn in `incorrect`). */
  outside?: boolean;
}

export interface StaffNote {
  /** "C4", "F#4", "Bb3". Ignored on a rhythm staff; omit for a rest. */
  pitch?: string;
  duration?: Duration;
  dotted?: boolean;
  rest?: boolean;
  /** Selectable staff: chosen before submit. */
  selected?: boolean;
  /** Look-ahead: covered by the score-scroll mask. */
  masked?: boolean;
  /** Show this note's name under it even when names are off (a hint). */
  name?: boolean;
  /** The right pitch after a wrong answer, drawn as an outlined ghost notehead with its name. */
  ghost?: string;
  mark?: NoteMark;
}

export type Barline = 'single' | 'double' | 'final' | 'repeat-start' | 'repeat-end';

export interface StaffTerm {
  kind: 'term' | 'dynamic' | 'sign';
  /** A Term ("rit."), a dynamic key ("mf") or a Sign or Ornament name ("fermata", "trill"). */
  text: string;
}

export interface StaffBar {
  notes: StaffNote[];
  barline?: Barline;
  term?: StaffTerm;
}

export interface EngraveOptions {
  clef: Clef;
  lowerClef: Clef;
  keySignature: number;
  time?: [number, number];
  rhythm: boolean;
  grand: boolean;
  uniformStems: boolean;
  showNoteNames: boolean;
  /** Proportional spacing in staff spaces per quaver (tap timelines); default is engraved spacing. */
  proportional?: number;
  /**
   * Horizontal engraving spacing: 1 is the engraved default. The staff lowers it (never staff-space) when a lone bar is
   * wider than the plate; below 1, mark labels alternate between two rows so neighbouring words need no extra width.
   */
  spacing?: number;
  /** Marks print their Stand-length `short` label. */
  shortLabels?: boolean;
}

export interface Glyph {
  x: number;
  y: number;
  text: string;
}

export interface NoteLayout {
  bar: number;
  index: number;
  staff: 0 | 1;
  /** Order in the whole passage, for roving focus. */
  order: number;
  x: number;
  y: number;
  width: number;
  rest: boolean;
  head: Glyph;
  dot?: Glyph;
  accidental?: Glyph & { name: Accidental };
  ledgers: { y: number; x1: number; x2: number }[];
  stem?: { x: number; y1: number; y2: number };
  flag?: Glyph;
  name?: { x: number; y: number; text: string };
  ghost?: { cx: number; cy: number; accidental?: Glyph; ledgers: { y: number; x1: number; x2: number }[]; name: { x: number; y: number; text: string } };
  mark?: NoteMark & { cx: number; glyphY: number; labelX: number; labelY: number; ringR: number; tickX?: number; tickY1?: number; tickY2?: number };
  box: { x0: number; y0: number; x1: number; y1: number };
  /** Onset in quavers from the bar start. */
  onset: number;
  words: string;
  source: StaffNote;
}

export interface BeamLayout {
  points: string;
}

export interface BarLayout {
  index: number;
  x0: number;
  x1: number;
  barline: Barline;
  term?: { kind: StaffTerm['kind']; x: number; y: number; text: string; words: string };
  /** x of each beat (for the beat cursor and tap ticks). */
  beats: number[];
  /** x of a quaver onset, interpolated (for timing ticks on proportional staves). */
  quaverX: (quaver: number) => number;
}

export interface SystemLayout {
  width: number;
  minY: number;
  maxY: number;
  staffX0: number;
  staffTops: number[];
  lineYs: number[][];
  header: Glyph[];
  brace?: { x: number; y: number; scale: number };
  bars: BarLayout[];
  notes: NoteLayout[];
  beams: BeamLayout[];
}

const SPACING: Record<Duration, number> = { whole: 4.6, half: 3.4, quarter: 2.6, eighth: 2 };
const LABEL_EM = 1.15; // label text size on the plate, in staff spaces
const CHAR = 0.6 * LABEL_EM;
const GRAND_GAP = 10;

const CLEF_GLYPH: Record<Clef, { glyph: string; width: number }> = {
  treble: { glyph: GLYPH.gClef, width: WIDTH.gClef },
  bass: { glyph: GLYPH.fClef, width: WIDTH.fClef },
  alto: { glyph: GLYPH.cClef, width: WIDTH.cClef },
  tenor: { glyph: GLYPH.cClef, width: WIDTH.cClef },
};

const TERM_WORDS: Record<StaffTerm['kind'], string> = { term: 'Term', dynamic: 'Dynamic', sign: 'Sign' };

export const quaversOf = (note: StaffNote) => QUAVERS[note.duration ?? 'quarter'] * (note.dotted ? 1.5 : 1);

/** Quavers per beat: a dotted crotchet in compound time, else the denominator's note. */
export const beatQuavers = (time?: [number, number]) => (!time ? 2 : time[1] === 8 && time[0] % 3 === 0 && time[0] > 3 ? 3 : 8 / time[1]);

function headerGlyphs(clef: Clef, staffTop: number, x: number, keySignature: number, rhythm: boolean, spacing: number) {
  const glyphs: Glyph[] = [];
  if (rhythm) {
    glyphs.push({ x: x + 0.6 * spacing, y: staffTop + 2, text: GLYPH.percussionClef });
    return { glyphs, end: x + 0.6 * spacing + WIDTH.percussionClef + spacing };
  }
  const { glyph, width } = CLEF_GLYPH[clef];
  glyphs.push({ x: x + 0.6 * spacing, y: staffTop + CLEF_Y[clef], text: glyph });
  let cursor = x + 0.6 * spacing + width + 0.8 * spacing;
  const kind = keySignature > 0 ? 'sharp' : 'flat';
  const step = (kind === 'sharp' ? WIDTH.sharp : WIDTH.flat) + 0.1;
  for (const position of KEY_SIGNATURE_POSITIONS[clef][kind].slice(0, Math.abs(keySignature))) {
    glyphs.push({ x: cursor, y: staffTop + yOfPosition(position), text: GLYPH.accidental[kind] });
    cursor += step;
  }
  return { glyphs, end: cursor + (keySignature ? 0.7 : 0) };
}

function timeGlyphs(time: [number, number], staffTop: number, x: number, spacing: number) {
  const glyphs: Glyph[] = [];
  const rows: [string, number][] = [[String(time[0]), staffTop + 1], [String(time[1]), staffTop + 3]];
  const width = Math.max(...rows.map(([digits]) => digits.length)) * WIDTH.timeSigDigit;
  for (const [digits, y] of rows) {
    const rowWidth = digits.length * WIDTH.timeSigDigit;
    [...digits].forEach((digit, i) => glyphs.push({ x: x + (width - rowWidth) / 2 + i * WIDTH.timeSigDigit, y, text: GLYPH.timeSigDigit(Number(digit)) }));
  }
  return { glyphs, end: x + width + 1.2 * spacing };
}

interface Event {
  note: StaffNote;
  staff: 0 | 1;
  index: number;
  onset: number;
  pitch?: Pitch;
  accidental?: Accidental;
}

function stemDirection(positions: number[], options: EngraveOptions): 'up' | 'down' {
  if (options.uniformStems || options.rhythm) return 'up';
  const high = Math.max(...positions) - 4;
  const low = 4 - Math.min(...positions);
  // A note on the middle line (or a group balanced around it) takes a down stem.
  return high >= low ? 'down' : 'up';
}

/** Engraves one system. `first` adds the time signature; `startOrder` numbers notes across systems. */
export function engraveSystem(bars: { index: number; upper: StaffBar; lower?: StaffBar }[], first: boolean, options: EngraveOptions, startOrder = 0): SystemLayout {
  const staffCount = options.grand ? 2 : 1;
  const staffTops = options.grand ? [0, GRAND_GAP] : [0];
  const clefs: Clef[] = [options.clef, options.lowerClef];
  const staffX0 = options.grand ? 1.6 : 0;
  const spacing = options.spacing ?? 1;
  const tight = spacing < 1;
  const labelOf = (mark: NoteMark) => (options.shortLabels && mark.short ? mark.short : mark.label);
  // White space after a notehead at the tightest; 0.6 of a space down to spacing 0.5, then down to 0.4.
  const clearance = Math.min(0.6, Math.max(0.4, 1.2 * spacing));
  const header: Glyph[] = [];
  let headerEnd = staffX0;
  for (let s = 0; s < staffCount; s++) {
    const result = headerGlyphs(clefs[s], staffTops[s], staffX0, options.rhythm ? 0 : options.keySignature, options.rhythm, spacing);
    header.push(...result.glyphs);
    headerEnd = Math.max(headerEnd, result.end);
  }
  if (first && options.time) {
    let end = headerEnd;
    for (let s = 0; s < staffCount; s++) {
      const result = timeGlyphs(options.time, staffTops[s], headerEnd, spacing);
      header.push(...result.glyphs);
      end = Math.max(end, result.end);
    }
    headerEnd = end;
  }

  const notes: NoteLayout[] = [];
  const beams: BeamLayout[] = [];
  const barLayouts: BarLayout[] = [];
  const key = keyAlterations(options.rhythm ? 0 : options.keySignature);
  const beat = beatQuavers(options.time);
  const barQuavers = options.time ? (options.time[0] * 8) / options.time[1] : 8;
  let x = headerEnd;
  let order = startOrder;
  let minY = -1;
  let maxY = staffTops[staffCount - 1] + 5;
  // Tight spacing: labelled onsets alternate label rows; only the last label on each row constrains the next.
  const labelRowOf = new Map<StaffNote, number>();
  const lastOnRow: ({ x: number; half: number } | null)[] = [null, null];
  let labelled = 0;

  for (const { index: barIndex, upper, lower } of bars) {
    const repeatStart = upper.barline === 'repeat-start';
    const barX0 = x;

    // Collect events with onsets and the accidentals they need (key, then earlier alterations in the bar).
    const events: Event[] = [];
    [upper, lower].forEach((bar, staffIndex) => {
      if (!bar) return;
      const state = new Map<string, number>();
      let onset = 0;
      bar.notes.forEach((note, index) => {
        const event: Event = { note, staff: staffIndex as 0 | 1, index, onset };
        if (!note.rest && note.pitch && !options.rhythm) {
          const pitch = parsePitch(note.pitch);
          const slot = `${pitch.letter}${pitch.octave}`;
          const current = state.get(slot) ?? key[pitch.letter];
          if (pitch.alter !== current) event.accidental = accidentalFor(pitch.alter);
          state.set(slot, pitch.alter);
          event.pitch = pitch;
        }
        events.push(event);
        onset += quaversOf(note);
      });
    });

    // One x per onset, shared by both staves of a grand staff.
    const onsets = [...new Set(events.map((event) => event.onset))].sort((a, b) => a - b);
    const onsetX = new Map<number, number>();
    // Half the widest mark label at each onset: labels are centred under their notes.
    const labelHalf = onsets.map((onset) => Math.max(0, ...events.filter((event) => event.onset === onset && event.note.mark).map((event) => (labelOf(event.note.mark!).length * CHAR) / 2)));
    // The first label may reach back past the barline; the previous bar's last label stops before it.
    x += Math.max((repeatStart ? 2.2 : 1.2) * spacing, tight ? 0 : (labelHalf[0] ?? 0) - 0.3);
    for (const [onsetIndex, onset] of onsets.entries()) {
      const here = events.filter((event) => event.onset === onset);
      const accidentalRoom = Math.max(0, ...here.map((event) => (event.accidental ? ACCIDENTAL_WIDTH[event.accidental] + 0.3 : 0)));
      x += accidentalRoom;
      if (tight && labelHalf[onsetIndex]) {
        const row = labelled++ % 2;
        const previous = lastOnRow[row];
        if (previous) x = Math.max(x, previous.x + previous.half + labelHalf[onsetIndex] + 0.6);
        lastOnRow[row] = { x, half: labelHalf[onsetIndex] };
        for (const event of here) if (event.note.mark) labelRowOf.set(event.note, row);
      }
      onsetX.set(onset, x);
      const shortest = Math.min(...here.map((event) => quaversOf(event.note)));
      const shortestEvent = here.find((event) => quaversOf(event.note) === shortest)!;
      const widestHead = Math.max(...here.map((event) => (event.note.duration === 'whole' ? WIDTH.noteheadWhole : WIDTH.noteheadBlack)));
      const dotted = here.some((event) => event.note.dotted);
      let advance = options.proportional
        ? shortest * options.proportional
        : Math.max(
            (SPACING[shortestEvent.note.duration ?? 'quarter'] + (shortestEvent.note.dotted ? 0.7 : 0)) * spacing,
            // Tightest: clear the notehead (and dot), and under tight spacing the barline after the bar's last note.
            widestHead + (dotted ? 0.7 : 0) + clearance + (tight && onsetIndex === onsets.length - 1 ? clearance : 0),
          );
      for (const event of here) {
        const head = event.note.duration === 'whole' ? WIDTH.noteheadWhole : WIDTH.noteheadBlack;
        if (event.note.ghost) advance = Math.max(advance, head + 3.4);
        if (options.showNoteNames || event.note.name) advance = Math.max(advance, 2.4);
      }
      if (!tight) {
        const nextHalf = labelHalf[onsetIndex + 1] ?? (labelHalf[onsetIndex] ? 0.6 : 0);
        if (labelHalf[onsetIndex] || nextHalf) advance = Math.max(advance, labelHalf[onsetIndex] + nextHalf + 0.6);
      }
      x += advance;
    }
    x += 0.2;
    const barX1 = Math.max(x, barX0 + 5);
    x = barX1;

    const quaverX = (quaver: number) => {
      if (options.proportional) return (onsetX.get(0) ?? barX0 + 1.2) + quaver * options.proportional;
      const known = onsets.map((onset) => [onset, onsetX.get(onset)!] as const).concat([[barQuavers, barX1 - 0.6]]);
      for (let i = 0; i < known.length - 1; i++) {
        const [a, ax] = known[i];
        const [b, bx] = known[i + 1];
        if (quaver >= a && quaver <= b) return ax + ((quaver - a) / (b - a || 1)) * (bx - ax);
      }
      return known[known.length - 1][1];
    };
    const beats: number[] = [];
    for (let q = 0; q < barQuavers; q += beat) beats.push(quaverX(q));

    // Place each event.
    const barNotes: NoteLayout[] = [];
    for (const event of events) {
      const top = staffTops[event.staff];
      const clef = clefs[event.staff];
      const noteX = onsetX.get(event.onset)!;
      const duration = event.note.duration ?? 'quarter';
      const rest = !!event.note.rest || (!options.rhythm && !event.pitch);
      const headWidth = duration === 'whole' ? WIDTH.noteheadWhole : WIDTH.noteheadBlack;
      const position = options.rhythm ? 4 : event.pitch ? staffPosition(event.pitch, clef) : 4;
      const y = top + yOfPosition(position);
      const layout: NoteLayout = {
        bar: barIndex,
        index: event.index,
        staff: event.staff,
        order: 0,
        x: noteX,
        y,
        width: headWidth,
        rest,
        head: { x: noteX, y, text: '' },
        ledgers: [],
        box: { x0: noteX, y0: y - 0.6, x1: noteX + headWidth, y1: y + 0.6 },
        onset: event.onset,
        words: '',
        source: event.note,
      };
      if (rest) {
        const restGlyph = { whole: GLYPH.restWhole, half: GLYPH.restHalf, quarter: GLYPH.restQuarter, eighth: GLYPH.rest8th }[duration];
        const restY = top + (duration === 'whole' ? 1 : 2);
        layout.head = { x: noteX, y: restY, text: restGlyph };
        layout.box = { x0: noteX - 0.1, y0: top + 0.6, x1: noteX + WIDTH.restQuarter + 0.1, y1: top + 3.4 };
        layout.words = `${duration === 'eighth' ? 'quaver' : { whole: 'semibreve', half: 'minim', quarter: 'crotchet' }[duration]} rest`;
      } else {
        layout.head.text = duration === 'whole' ? GLYPH.noteheadWhole : duration === 'half' ? GLYPH.noteheadHalf : GLYPH.noteheadBlack;
        layout.words = event.pitch ? pitchWords(event.pitch) : `${duration === 'eighth' ? 'quaver' : { whole: 'semibreve', half: 'minim', quarter: 'crotchet' }[duration]}`;
        if (event.accidental) {
          const width = ACCIDENTAL_WIDTH[event.accidental];
          layout.accidental = { x: noteX - width - 0.2, y, text: GLYPH.accidental[event.accidental], name: event.accidental };
          layout.box.x0 = noteX - width - 0.2;
          layout.box.y0 = Math.min(layout.box.y0, y - 1.6);
          layout.box.y1 = Math.max(layout.box.y1, y + 1.4);
        }
        if (!options.rhythm) layout.ledgers = ledgerLines(position, top, noteX, headWidth);
      }
      if (event.note.dotted) {
        const dotY = rest ? top + 1.5 : Math.abs(position) % 2 === 0 ? y - 0.5 : y;
        layout.dot = { x: noteX + headWidth + 0.35, y: dotY, text: GLYPH.augmentationDot };
        layout.box.x1 += 0.8;
      }
      barNotes.push(layout);
    }

    // Stems, flags and beams, per staff.
    for (let s = 0; s < staffCount; s++) {
      const top = staffTops[s];
      const staffNotes = barNotes.filter((note) => note.staff === s && !note.rest && note.source.duration !== 'whole');
      const groups = new Map<number, NoteLayout[]>();
      for (const note of staffNotes) {
        if (note.source.duration === 'eighth' && !note.source.dotted) {
          const group = Math.floor(note.onset / beat);
          groups.set(group, [...(groups.get(group) ?? []), note]);
        }
      }
      const beamed = new Set<NoteLayout>();
      for (const group of groups.values()) {
        // A beam group is a run of consecutive quavers inside one beat.
        const runs: NoteLayout[][] = [];
        for (const note of group) {
          const run = runs[runs.length - 1];
          const previous = run?.[run.length - 1];
          if (previous && barNotes.find((n) => n.staff === s && n.index === previous.index + 1) === note) run.push(note);
          else runs.push([note]);
        }
        for (const run of runs.filter((r) => r.length > 1)) {
          run.forEach((note) => beamed.add(note));
          const direction = stemDirection(run.map((note) => 8 - (note.y - top) * 2), options);
          const xs = run.map((note) => (direction === 'up' ? note.x + WIDTH.noteheadBlack - ENGRAVING.stemThickness / 2 : note.x + ENGRAVING.stemThickness / 2));
          const sign = direction === 'up' ? -1 : 1;
          const first = run[0];
          const last = run[run.length - 1];
          const span = xs[xs.length - 1] - xs[0] || 1;
          const slope = Math.max(-1, Math.min(1, (last.y - first.y) / 2)) / span;
          const ends = run.map((note, i) => note.y + sign * ENGRAVING.stemLength - slope * (xs[i] - xs[0]));
          const intercept = direction === 'up' ? Math.min(...ends, top + 2) : Math.max(...ends, top + 2);
          const beamY = (bx: number) => intercept + slope * (bx - xs[0]);
          run.forEach((note, i) => {
            note.stem = { x: xs[i], y1: note.y + sign * WIDTH.stemAnchorY, y2: beamY(xs[i]) };
            extendBox(note, note.stem.y2);
          });
          const t = ENGRAVING.beamThickness * -sign;
          const x1 = xs[0] - ENGRAVING.stemThickness / 2;
          const x2 = xs[xs.length - 1] + ENGRAVING.stemThickness / 2;
          beams.push({ points: `${x1},${beamY(xs[0])} ${x2},${beamY(xs[xs.length - 1])} ${x2},${beamY(xs[xs.length - 1]) + t} ${x1},${beamY(xs[0]) + t}` });
        }
      }
      for (const note of staffNotes) {
        if (beamed.has(note)) continue;
        const position = 8 - (note.y - top) * 2;
        const direction = stemDirection([position], options);
        const middle = top + 2;
        if (direction === 'up') {
          const x = note.x + WIDTH.noteheadBlack - ENGRAVING.stemThickness / 2;
          const y2 = Math.min(note.y - ENGRAVING.stemLength, middle);
          note.stem = { x, y1: note.y - WIDTH.stemAnchorY, y2 };
          if (note.source.duration === 'eighth') note.flag = { x: x - ENGRAVING.stemThickness / 2, y: y2, text: GLYPH.flag8thUp };
        } else {
          const x = note.x + ENGRAVING.stemThickness / 2;
          const y2 = Math.max(note.y + ENGRAVING.stemLength, middle);
          note.stem = { x, y1: note.y + WIDTH.stemAnchorY, y2 };
          if (note.source.duration === 'eighth') note.flag = { x: x - ENGRAVING.stemThickness / 2, y: y2, text: GLYPH.flag8thDown };
        }
        extendBox(note, note.stem.y2);
        if (note.flag) note.box.x1 = Math.max(note.box.x1, note.stem.x + 1.1);
      }
    }

    // Names, ghosts and marks, now that stems are known.
    for (const note of barNotes) {
      const top = staffTops[note.staff];
      const bottom = top + 4;
      const lowest = Math.max(bottom, note.box.y1, ...note.ledgers.map((ledger) => ledger.y));
      let below = lowest + 1.9;
      if (!note.rest && !options.rhythm && (options.showNoteNames || note.source.name)) {
        const pitch = parsePitch(note.source.pitch!);
        note.name = { x: note.x + note.width / 2, y: below, text: noteName(pitch) };
        below += 1.6;
      }
      if (note.source.ghost && !options.rhythm) {
        const ghostPitch = parsePitch(note.source.ghost);
        const position = staffPosition(ghostPitch, clefs[note.staff]);
        const cy = top + yOfPosition(position);
        let gx = note.x + note.width + 1.4;
        const keyAlter = key[ghostPitch.letter];
        const accidental = ghostPitch.alter !== keyAlter ? accidentalFor(ghostPitch.alter) : undefined;
        let accidentalGlyph: Glyph | undefined;
        if (accidental) {
          accidentalGlyph = { x: gx, y: cy, text: GLYPH.accidental[accidental] };
          gx += ACCIDENTAL_WIDTH[accidental] + 0.2;
        }
        const cx = gx + WIDTH.noteheadBlack / 2;
        note.ghost = {
          cx,
          cy,
          accidental: accidentalGlyph,
          ledgers: ledgerLines(position, top, gx, WIDTH.noteheadBlack),
          name: { x: cx, y: Math.max(below, cy + 2), text: noteName(ghostPitch) },
        };
      }
      if (note.source.mark) {
        const cx = note.x + note.width / 2;
        const mark = note.source.mark;
        const timing = mark.result === 'early' || mark.result === 'late';
        const lineY = options.rhythm ? top + 2 : top;
        let glyphY: number;
        let labelY: number;
        if (options.rhythm) {
          const highest = Math.min(top + 0.5, note.box.y0);
          glyphY = highest - 1.4;
          labelY = glyphY - 1.2;
        } else {
          const afterGhost = note.ghost ? Math.max(below, note.ghost.name.y + 1.2) : below;
          glyphY = afterGhost + 0.4;
          labelY = glyphY + 1.9;
        }
        note.mark = {
          ...mark,
          label: labelOf(mark),
          cx,
          glyphY,
          labelX: cx,
          labelY,
          ringR: note.width / 2 + 0.55,
          ...(timing
            ? {
                tickX: mark.result === 'early' ? note.x - 0.7 : note.x + note.width + 0.7,
                tickY1: lineY - 1.8,
                tickY2: lineY - 0.3,
              }
            : {}),
        };
      }
    }

    // Term, dynamic or Sign on the bar.
    let term: BarLayout['term'];
    if (upper.term) {
      const termX = (onsetX.get(0) ?? barX0 + 1.2) - (upper.term.kind === 'term' ? 0.2 : 0);
      const highest = Math.min(-0.6, ...barNotes.filter((note) => note.staff === 0).map((note) => note.box.y0));
      const lowest = Math.max(4.6, ...barNotes.filter((note) => note.staff === 0).map((note) => note.box.y1));
      const y = upper.term.kind === 'dynamic' ? lowest + 2.6 : highest - 1.4;
      term = { kind: upper.term.kind, x: termX, y, text: upper.term.text, words: `${TERM_WORDS[upper.term.kind]} ${upper.term.text}` };
    }

    barNotes.sort((a, b) => a.onset - b.onset || a.staff - b.staff);
    for (const note of barNotes) note.order = order++;
    notes.push(...barNotes);
    barLayouts.push({ index: barIndex, x0: barX0, x1: barX1, barline: upper.barline ?? 'single', term, beats, quaverX });
  }

  // Names and marks read as rows: each sits on the lowest line any note in the system needs (rhythm marks: highest).
  for (let s = 0; s < staffCount; s++) {
    const staffNotes = notes.filter((note) => note.staff === s);
    const named = staffNotes.filter((note) => note.name);
    const nameRow = Math.max(0, ...named.map((note) => note.name!.y));
    for (const note of named) note.name!.y = nameRow;
    for (const note of staffNotes) if (note.ghost) note.ghost.name.y = Math.max(nameRow, note.ghost.name.y);
    const marked = staffNotes.filter((note) => note.mark);
    if (!marked.length) continue;
    const ghostRow = Math.max(0, ...staffNotes.filter((note) => note.ghost).map((note) => note.ghost!.name.y));
    // A second label row (tight spacing) sits one label line further from the staff.
    const rowShift = (note: NoteLayout) => (labelRowOf.get(note.source) ?? 0) * 1.5;
    if (options.rhythm) {
      const glyphRow = Math.min(...marked.map((note) => note.mark!.glyphY));
      for (const note of marked) Object.assign(note.mark!, { glyphY: glyphRow, labelY: glyphRow - 1.2 - rowShift(note) });
    } else {
      const glyphRow = Math.max(nameRow ? nameRow + 1.6 : 0, ghostRow ? ghostRow + 1.6 : 0, ...marked.map((note) => note.mark!.glyphY));
      for (const note of marked) Object.assign(note.mark!, { glyphY: glyphRow, labelY: glyphRow + 1.9 + rowShift(note) });
    }
  }
  // Tight spacing keeps every label inside the system rather than widening it.
  if (tight) {
    for (const note of notes) {
      if (!note.mark) continue;
      const half = (note.mark.label.length * CHAR) / 2;
      note.mark.labelX = Math.max(staffX0 + half, Math.min(x + 0.4 - half, note.mark.cx));
    }
  }

  // Vertical extents of everything drawn.
  for (const note of notes) {
    minY = Math.min(minY, note.box.y0, note.mark ? note.mark.labelY - 1.2 : 0, note.mark?.tickY1 ?? 0);
    maxY = Math.max(maxY, note.box.y1, note.name ? note.name.y + 0.6 : 0, note.ghost ? note.ghost.name.y + 0.6 : 0, note.mark ? note.mark.labelY + 0.6 : 0);
  }
  for (const bar of barLayouts) {
    if (bar.term) {
      minY = Math.min(minY, bar.term.y - 1.4);
      maxY = Math.max(maxY, bar.term.y + 1);
    }
  }
  // A proportional timeline carries tap ticks and their words under the line.
  if (options.proportional) maxY = Math.max(maxY, staffTops[staffCount - 1] + 6.6);
  const lineYs = staffTops.map((top) => (options.rhythm ? [top + 2] : [0, 1, 2, 3, 4].map((line) => top + line)));
  return {
    width: x + 0.4,
    minY: minY - 2.4,
    maxY: maxY + 0.8,
    staffX0,
    staffTops,
    lineYs,
    header,
    brace: options.grand ? { x: 0.2, y: staffTops[1] + 4, scale: (staffTops[1] + 4) / 4 } : undefined,
    bars: barLayouts,
    notes,
    beams,
  };
}

function extendBox(note: NoteLayout, y: number) {
  note.box.y0 = Math.min(note.box.y0, y);
  note.box.y1 = Math.max(note.box.y1, y);
}

function ledgerLines(position: number, top: number, x: number, headWidth: number) {
  const ledgers: { y: number; x1: number; x2: number }[] = [];
  const x1 = x - ENGRAVING.legerLineExtension;
  const x2 = x + headWidth + ENGRAVING.legerLineExtension;
  for (let p = -2; p >= position; p -= 2) ledgers.push({ y: top + yOfPosition(p), x1, x2 });
  for (let p = 10; p <= position; p += 2) ledgers.push({ y: top + yOfPosition(p), x1, x2 });
  return ledgers;
}

/** Breaks bars into systems of `perSystem` bars. */
export function engraveSystems(upper: StaffBar[], lower: StaffBar[] | undefined, perSystem: number, options: EngraveOptions): SystemLayout[] {
  const systems: SystemLayout[] = [];
  let order = 0;
  for (let start = 0; start < upper.length; start += perSystem) {
    const slice = upper.slice(start, start + perSystem).map((bar, i) => ({ index: start + i, upper: bar, lower: lower?.[start + i] }));
    const system = engraveSystem(slice, start === 0, options, order);
    order += system.notes.length;
    systems.push(system);
  }
  return systems;
}
