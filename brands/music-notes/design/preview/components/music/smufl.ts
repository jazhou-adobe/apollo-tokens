// Bravura (SMuFL) code points and engraving defaults used by the notation renderer. Glyphs are drawn as text in
// font-music at font-size 4 staff spaces (SMuFL: 1 em = one staff height). Metrics in staff spaces, from Bravura's
// bravura_metadata.json (engravingDefaults, glyphBBoxes, glyphsWithAnchors).

export const GLYPH = {
  brace: '\uE000',
  gClef: '\uE050',
  cClef: '\uE05C',
  fClef: '\uE062',
  percussionClef: '\uE069',
  timeSigDigit: (digit: number) => String.fromCodePoint(0xe080 + digit),
  noteheadWhole: '\uE0A2',
  noteheadHalf: '\uE0A3',
  noteheadBlack: '\uE0A4',
  augmentationDot: '\uE1E7',
  flag8thUp: '\uE240',
  flag8thDown: '\uE241',
  accidental: {
    flat: '\uE260',
    natural: '\uE261',
    sharp: '\uE262',
    'double-sharp': '\uE263',
    'double-flat': '\uE264',
  },
  restWhole: '\uE4E3',
  restHalf: '\uE4E4',
  restQuarter: '\uE4E5',
  rest8th: '\uE4E6',
  /** The crotchet of a metronome mark ("crotchet = 72"): metNoteQuarterUp. */
  metNoteQuarterUp: '\uECA5',
} as const;

/** Dynamics drawn in Bravura (the kerned pairs where SMuFL has them). */
export const DYNAMIC_GLYPH: Record<string, string> = {
  pp: '\uE52B',
  p: '\uE520',
  mp: '\uE52C',
  mf: '\uE52D',
  f: '\uE522',
  ff: '\uE52F',
  sfz: '\uE539',
};

/** Signs and Ornaments by name. */
export const SIGN_GLYPH: Record<string, string> = {
  fermata: '\uE4C0',
  accent: '\uE4A0',
  staccato: '\uE4A2',
  tenuto: '\uE4A4',
  segno: '\uE047',
  coda: '\uE048',
  trill: '\uE566',
  turn: '\uE567',
  'upper mordent': '\uE56C',
  mordent: '\uE56D',
};

export const ENGRAVING = {
  staffLineThickness: 0.13,
  stemThickness: 0.12,
  legerLineThickness: 0.16,
  legerLineExtension: 0.4,
  beamThickness: 0.5,
  thinBarlineThickness: 0.16,
  thickBarlineThickness: 0.5,
  barlineSeparation: 0.4,
  repeatBarlineDotSeparation: 0.16,
  stemLength: 3.5,
  minStemLength: 2.5,
} as const;

export const WIDTH = {
  noteheadBlack: 1.18,
  noteheadWhole: 1.688,
  /** Stem anchors on noteheadBlack / noteheadHalf: stemUpSE.y and stemDownNW.y. */
  stemAnchorY: 0.168,
  gClef: 2.684,
  fClef: 2.756,
  cClef: 2.796,
  percussionClef: 1.0,
  sharp: 0.996,
  flat: 0.904,
  natural: 0.672,
  doubleSharp: 0.988,
  doubleFlat: 1.644,
  timeSigDigit: 1.8,
  restWhole: 1.128,
  restQuarter: 1.08,
} as const;

export const ACCIDENTAL_WIDTH: Record<keyof typeof GLYPH.accidental, number> = {
  flat: WIDTH.flat,
  natural: WIDTH.natural,
  sharp: WIDTH.sharp,
  'double-sharp': WIDTH.doubleSharp,
  'double-flat': WIDTH.doubleFlat,
};
