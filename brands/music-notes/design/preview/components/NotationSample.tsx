import type { CSSProperties } from 'react';

/*
 * A preview-only engraved specimen for the foundations, /tile and the hero: a treble staff with a few notes, drawn as SVG
 * in staff-space units. SMuFL sets 1 em = one staff height (4 staff spaces), so Bravura text at font-size 4 sits on the
 * staff with no fudge factor; each glyph's baseline is the line or space it belongs to. Line, ledger and stem
 * thicknesses come from Bravura's engravingDefaults (staffLineThickness 0.13, legerLineThickness 0.16, stemThickness
 * 0.12, in staff spaces). The product's staff renderer is the mn-staff widget (components/notation-widgets.md); this
 * file only shows how notation is sized.
 */

export type SampleNote = { step: number; accidental?: 'sharp' | 'flat' | 'natural'; state?: 'cursor' | 'highlight' };

const GLYPH = {
  gClef: '\uE050',
  timeSig4: '\uE084',
  noteheadBlack: '\uE0A4',
  sharp: '\uE262',
  flat: '\uE260',
  natural: '\uE261',
} as const;

// Staff spaces. The five lines sit at y = 2 … 6 inside an 8-space-tall box, leaving one ledger line of room each way.
const TOP = 2;
const BOTTOM = 6;
const NOTEHEAD_WIDTH = 1.18;
const STEM = 3.5;

/** `step` counts diatonic steps above the bottom line (E4 in treble clef): 0 = E4, 2 = G4, -2 = C4. */
export function NotationSample({ notes, label, timeSignature = true }: { notes: SampleNote[]; label: string; timeSignature?: boolean }) {
  const start = timeSignature ? 7 : 5;
  const gap = 3.2;
  const width = start + notes.length * gap + 1.5;
  return (
    <svg
      className="mn-preview-notation"
      viewBox={`0 0 ${width} 8`}
      style={{ '--mn-preview-staff-width': width } as CSSProperties}
      role="img"
      aria-label={label}
    >
      {notes.map((note, index) => {
        const x = start + index * gap;
        return note.state === 'highlight' ? <rect key={`h${index}`} className="mn-preview-notation__highlight" x={x - 0.9} y={0.6} width={NOTEHEAD_WIDTH + 1.8} height={6.8} /> : null;
      })}
      {[0, 1, 2, 3, 4].map((line) => (
        <line key={line} className="mn-preview-notation__line" x1={0} x2={width} y1={TOP + line} y2={TOP + line} strokeWidth={0.13} />
      ))}
      <line className="mn-preview-notation__line" x1={width - 0.1} x2={width - 0.1} y1={TOP} y2={BOTTOM} strokeWidth={0.16} />
      <text className="mn-preview-notation__glyph" x={0.6} y={BOTTOM - 1} fontSize={4}>
        {GLYPH.gClef}
      </text>
      {timeSignature ? (
        <>
          <text className="mn-preview-notation__glyph" x={4.2} y={TOP + 1} fontSize={4}>
            {GLYPH.timeSig4}
          </text>
          <text className="mn-preview-notation__glyph" x={4.2} y={TOP + 3} fontSize={4}>
            {GLYPH.timeSig4}
          </text>
        </>
      ) : null}
      {notes.map((note, index) => {
        const x = start + index * gap;
        const y = BOTTOM - note.step / 2;
        const ledgers = [];
        for (let ledger = BOTTOM + 1; ledger <= y; ledger += 1) ledgers.push(ledger);
        for (let ledger = TOP - 1; ledger >= y; ledger -= 1) ledgers.push(ledger);
        const stemUp = y >= TOP + 2;
        return (
          <g key={index}>
            {note.state === 'cursor' ? <rect className="mn-preview-notation__cursor" x={x - 0.55} y={0.35} width={NOTEHEAD_WIDTH + 1.1} height={7.3} rx={0.3} strokeWidth={0.22} /> : null}
            {ledgers.map((ledger) => (
              <line key={ledger} className="mn-preview-notation__line" x1={x - 0.4} x2={x + NOTEHEAD_WIDTH + 0.4} y1={ledger} y2={ledger} strokeWidth={0.16} />
            ))}
            {note.accidental ? (
              <text className="mn-preview-notation__glyph" x={x - 1.1} y={y} fontSize={4}>
                {GLYPH[note.accidental]}
              </text>
            ) : null}
            <text className="mn-preview-notation__glyph" x={x} y={y} fontSize={4}>
              {GLYPH.noteheadBlack}
            </text>
            <line
              className="mn-preview-notation__stem"
              x1={stemUp ? x + NOTEHEAD_WIDTH - 0.06 : x + 0.06}
              x2={stemUp ? x + NOTEHEAD_WIDTH - 0.06 : x + 0.06}
              y1={stemUp ? y - 0.17 : y + 0.17}
              y2={stemUp ? y - STEM : y + STEM}
              strokeWidth={0.12}
            />
          </g>
        );
      })}
    </svg>
  );
}
