// State shapes for the progress widgets: the outline, half and filled-with-check discs of the skill map and practice week,
// the rest-day dash, and the chart markers. Drawn in currentColor at --mn-icon-size, always beside words.

export type StateShapeName = 'outline' | 'half' | 'filled-check' | 'dash' | 'arrow' | 'here';

export function StateShape({ shape }: { shape: StateShapeName }) {
  return (
    <svg className="mn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {shape === 'outline' ? <circle cx="12" cy="12" r="8" /> : null}
      {shape === 'half' ? (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4a8 8 0 0 0 0 16Z" fill="currentColor" />
        </>
      ) : null}
      {shape === 'filled-check' ? (
        <>
          <circle cx="12" cy="12" r="9" fill="currentColor" />
          <path d="M7.5 12.5 10.5 15.5 16.5 9" style={{ stroke: 'var(--mn-background)' }} />
        </>
      ) : null}
      {shape === 'dash' ? <path d="M7 12h10" /> : null}
      {shape === 'arrow' ? <path d="M4 12h15M13 6l6 6-6 6" /> : null}
      {shape === 'here' ? (
        <>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" fill="currentColor" />
        </>
      ) : null}
    </svg>
  );
}

export type MarkerName = 'circle' | 'square' | 'triangle' | 'diamond' | 'cross';

/** One chart marker in a 12-unit box, the same shapes as the legend's keys. */
export function ChartMarker({ marker }: { marker: MarkerName }) {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      {marker === 'circle' ? <circle cx="6" cy="6" r="4" /> : null}
      {marker === 'square' ? <rect x="2" y="2" width="8" height="8" /> : null}
      {marker === 'triangle' ? <path d="M6 1.5l4.5 8.5h-9Z" /> : null}
      {marker === 'diamond' ? <path d="M6 1l5 5-5 5-5-5Z" /> : null}
      {marker === 'cross' ? <path d="M2 2l8 8M10 2l-8 8" /> : null}
    </svg>
  );
}

/** Two overlapping sheets: the copy action of the share code. */
export function CopyIcon() {
  return (
    <svg className="mn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="8" y="8" width="12" height="12" rx="1.5" />
      <path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" />
    </svg>
  );
}
