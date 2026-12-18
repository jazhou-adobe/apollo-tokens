'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { DYNAMIC_GLYPH, ENGRAVING, GLYPH, SIGN_GLYPH } from './smufl';
import { engraveSystems, type BarLayout, type EngraveOptions, type NoteLayout, type NoteResult, type StaffBar, type SystemLayout } from './engrave';
import { useKnob } from './hooks';
import type { Clef } from './theory';

export type { StaffBar, StaffNote, NoteMark, NoteResult, StaffTerm, Barline } from './engrave';

export type CursorScope = 'note' | 'interval' | 'bar' | 'beat' | 'question';

export interface StaffCursor {
  scope: CursorScope;
  bar: number;
  /** The note (note, interval start) or beat (beat scope) in the bar. */
  note?: number;
  /** Interval scope: the second note. */
  toNote?: number;
  /** Rare words on the cursor: "Now", "Bar 3". */
  label?: string;
}

export interface StaffHighlight {
  bar: number;
  /** A note in the bar; omit for the bar's Term or Sign (or the whole bar when it has none). */
  note?: number;
  label?: string;
}

/** A marked run of notes on a selectable staff in span mode: first and last note keys (`bar:index:staff`) and its words. */
export interface StaffSpan {
  from: string;
  to: string;
  /** "Bars 2–3, notes 1–5": bars of the first and last note; notes counted from the first bar's first note. */
  words: string;
}

export interface StaffProps {
  variant?: 'default' | 'rhythm' | 'grand' | 'selectable';
  clef?: Clef;
  lowerClef?: Clef;
  /** −7 (seven flats) … +7 (seven sharps). */
  keySignature?: number;
  time?: [number, number];
  bars: StaffBar[];
  /** Grand staff: the bass stave's bars, aligned with `bars`. */
  lowerBars?: StaffBar[];
  /** What to read, never the answer. */
  description: string;
  /** Note names under every note; defaults on under Junior. */
  showNoteNames?: boolean;
  uniformStems?: boolean;
  cursor?: StaffCursor;
  highlight?: StaffHighlight;
  /** Bars per phrase: systems break only at phrase boundaries (a lone bar when even one phrase won't fit). */
  phrase?: number;
  maxBarsPerSystem?: number;
  /** One system holding every bar (the scrolling score's viewport); the plate never wraps. */
  noWrap?: boolean;
  /** Proportional spacing in staff spaces per quaver (tap timelines). */
  proportional?: number;
  /** Selectable staff: called with the chosen notes' `bar:index` keys. */
  onSelect?: (keys: string[]) => void;
  /** Selectable staff: pick single notes (default) or mark one span from a first to a last note (pattern spotting). */
  selectMode?: 'notes' | 'span';
  /** Span mode: called with the marked span, or null when it is cleared. */
  onSpan?: (span: StaffSpan | null) => void;
  /** Extra SVG drawn on each system in staff-space units (tap ticks), given that system's layout. */
  overlay?: (system: SystemLayout) => ReactNode;
  className?: string;
}

const LABEL_EM = 1.15;
const noteKey = (note: NoteLayout) => `${note.bar}:${note.index}:${note.staff}`;
/** Horizontal spacing tried, in order, when one bar is wider than the plate (staff-space never changes). */
const TIGHT_SPACING = [0.75, 0.5, 0.35];
/** Plate inline padding in staff spaces (music.css): default, grand, and `data-spacing="tight"`. */
const PLATE_PADDING = { default: 3, grand: 2.5, tight: 1 };

export function Staff({
  variant = 'default',
  clef = 'treble',
  lowerClef = 'bass',
  keySignature = 0,
  time,
  bars,
  lowerBars,
  description,
  showNoteNames,
  uniformStems = false,
  cursor,
  highlight,
  phrase = 2,
  maxBarsPerSystem = 4,
  noWrap = false,
  proportional,
  onSelect,
  selectMode = 'notes',
  onSpan,
  overlay,
  className,
}: StaffProps) {
  const knob = useKnob();
  const descriptionId = useId();
  const figureRef = useRef<HTMLElement>(null);
  const selectable = variant === 'selectable';
  const rhythm = variant === 'rhythm';
  const grand = variant === 'grand';
  const cap = noWrap ? bars.length : Math.min(maxBarsPerSystem, knob === 'stand' ? 2 : 4, bars.length);
  const [perSystem, setPerSystem] = useState(cap);
  const [spacing, setSpacing] = useState(1);
  const [overflowing, setOverflowing] = useState(false);

  const [timeTop, timeBottom] = time ?? [];
  const options: EngraveOptions = useMemo(
    () => ({
      clef,
      lowerClef,
      keySignature,
      time: timeTop && timeBottom ? [timeTop, timeBottom] : undefined,
      rhythm,
      grand,
      uniformStems,
      showNoteNames: showNoteNames ?? knob === 'junior',
      shortLabels: knob === 'stand',
      proportional,
    }),
    [clef, lowerClef, keySignature, timeTop, timeBottom, rhythm, grand, uniformStems, showNoteNames, knob, proportional],
  );
  const systems = useMemo(
    () => engraveSystems(bars, grand ? lowerBars : undefined, Math.max(1, Math.min(perSystem, cap)), { ...options, spacing }),
    [bars, lowerBars, grand, perSystem, cap, options, spacing],
  );

  // Fit systems to the plate at the knob's staff-space, never shrinking the notes: as many phrases per line as fit;
  // when even one bar is too wide (a short Question on a Stand phone), tighten horizontal spacing; only then scroll.
  const fit = useCallback(() => {
    const figure = figureRef.current;
    const svg = figure?.querySelector('svg');
    if (!figure || !svg || noWrap) return;
    const unit = svg.getBoundingClientRect().width / systems[0].width;
    const available = (padding: number) => figure.clientWidth - padding * unit;
    const widest = (n: number, at: number) => Math.max(...engraveSystems(bars, grand ? lowerBars : undefined, n, { ...options, spacing: at }).map((system) => system.width)) * unit;
    const candidates: number[] = [];
    for (let n = cap - (cap % phrase || 0); n >= phrase; n -= phrase) candidates.push(n);
    if (!candidates.includes(cap)) candidates.unshift(cap);
    candidates.push(1);
    const roomy = available(grand ? PLATE_PADDING.grand : PLATE_PADDING.default);
    const chosen = candidates.find((n) => widest(n, 1) <= roomy);
    const tightened = chosen === undefined ? TIGHT_SPACING.find((at) => widest(1, at) <= available(PLATE_PADDING.tight)) : undefined;
    setPerSystem(chosen ?? 1);
    setSpacing(tightened ?? 1);
  }, [systems, cap, phrase, bars, lowerBars, grand, options, noWrap]);

  useEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;
    fit();
    const observer = new ResizeObserver(() => fit());
    observer.observe(figure);
    return () => observer.disconnect();
  }, [fit]);

  // The plate is the only scroll owner: when its systems really overflow it becomes a focusable, named scroll region.
  useEffect(() => {
    const figure = figureRef.current;
    if (!figure) return;
    const measure = () => setOverflowing(getComputedStyle(figure).overflowX !== 'visible' && figure.scrollWidth > figure.clientWidth + 1);
    measure();
    // The plate and its systems: a theme, world or knob can resize either without the other.
    const observer = new ResizeObserver(measure);
    observer.observe(figure);
    figure.querySelectorAll('svg').forEach((svg) => observer.observe(svg));
    return () => observer.disconnect();
  }, [systems]);

  // Selectable: chosen notes and roving focus.
  const allNotes = systems.flatMap((system) => system.notes.filter((note) => !note.rest));
  // Notes passed as `selected` seed the choice once; remount (key) to start a new Question.
  const [selected, setSelected] = useState<Set<string>>(() => new Set(systems.flatMap((system) => system.notes.filter((note) => note.source.selected).map(noteKey))));
  const [focusOrder, setFocusOrder] = useState(0);
  const noteRefs = useRef(new Map<number, SVGGElement>());
  const moveFocus = (order: number) => {
    const clamped = Math.max(0, Math.min(allNotes.length - 1, order));
    setFocusOrder(clamped);
    noteRefs.current.get(clamped)?.focus();
  };
  const toggle = (note: NoteLayout) => {
    const key = noteKey(note);
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setSelected(next);
    onSelect?.([...next]);
  };
  // Span mode: one marked run from an anchor note to an extent note (positions in allNotes).
  const spanMode = selectable && selectMode === 'span';
  const [span, setSpan] = useState<{ anchor: number; extent: number } | null>(null);
  const spanRange: [number, number] | null = span ? [Math.min(span.anchor, span.extent), Math.max(span.anchor, span.extent)] : null;
  const spanWords = (first: NoteLayout, last: NoteLayout) => {
    const inFirstBar = allNotes.filter((n) => n.bar === first.bar && n.staff === first.staff);
    const fromFirstBar = allNotes.filter((n) => n.bar >= first.bar && n.bar <= last.bar && n.staff === first.staff);
    const firstNumber = inFirstBar.indexOf(first) + 1;
    const lastNumber = fromFirstBar.indexOf(last) + 1;
    const barWords = first.bar === last.bar ? `Bar ${first.bar + 1}` : `Bars ${first.bar + 1}–${last.bar + 1}`;
    return `${barWords}, ${firstNumber === lastNumber ? `note ${firstNumber}` : `notes ${firstNumber}–${lastNumber}`}`;
  };
  const markSpan = (next: { anchor: number; extent: number } | null) => {
    setSpan(next);
    if (!next) return onSpan?.(null);
    const first = allNotes[Math.min(next.anchor, next.extent)];
    const last = allNotes[Math.max(next.anchor, next.extent)];
    onSpan?.({ from: noteKey(first), to: noteKey(last), words: spanWords(first, last) });
  };
  const startOrClearSpan = (position: number) => markSpan(span && span.anchor === position && span.extent === position ? null : { anchor: position, extent: position });

  const onNoteKey = (event: KeyboardEvent<SVGGElement>, note: NoteLayout, position: number, systemIndex: number) => {
    const key = event.key;
    if (spanMode && event.shiftKey && (key === 'ArrowRight' || key === 'ArrowLeft')) {
      event.preventDefault();
      const anchor = span?.anchor ?? position;
      const extent = Math.max(0, Math.min(allNotes.length - 1, (span?.extent ?? position) + (key === 'ArrowRight' ? 1 : -1)));
      markSpan({ anchor, extent });
      moveFocus(extent);
    } else if (spanMode && key === 'Escape' && span) {
      event.preventDefault();
      markSpan(null);
    } else if (spanMode && (key === ' ' || key === 'Enter')) {
      event.preventDefault();
      startOrClearSpan(position);
    } else if (spanMode && /^[1-9]$/.test(key) && Number(key) <= allNotes.length) {
      event.preventDefault();
      moveFocus(Number(key) - 1);
      startOrClearSpan(Number(key) - 1);
    } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
      event.preventDefault();
      moveFocus(position + (key === 'ArrowRight' ? 1 : -1));
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      const target = systems[systemIndex + (key === 'ArrowDown' ? 1 : -1)];
      if (!target) return;
      event.preventDefault();
      const inSystem = systems[systemIndex].notes.filter((n) => !n.rest).indexOf(note);
      const targetNotes = target.notes.filter((n) => !n.rest);
      moveFocus(allNotes.indexOf(targetNotes[Math.min(inSystem, targetNotes.length - 1)]));
    } else if (key === 'Home' || key === 'End') {
      event.preventDefault();
      moveFocus(key === 'Home' ? 0 : allNotes.length - 1);
    } else if (/^[1-9]$/.test(key) && Number(key) <= allNotes.length) {
      event.preventDefault();
      moveFocus(Number(key) - 1);
      toggle(allNotes[Number(key) - 1]);
    } else if (key === ' ' || key === 'Enter') {
      event.preventDefault();
      toggle(note);
    }
  };

  const nowWords = cursor ? ` Now: ${cursor.scope === 'bar' || cursor.scope === 'question' ? `bar ${cursor.bar + 1}` : cursor.scope === 'beat' ? `bar ${cursor.bar + 1}, beat ${(cursor.note ?? 0) + 1}` : `bar ${cursor.bar + 1}, note ${(cursor.note ?? 0) + 1}`}.` : '';
  const masked = systems.some((system) => system.notes.some((note) => note.source.masked)) ? ' Covered: the notes under the mask.' : '';
  const spanCaption = spanRange ? ` Marked: ${spanWords(allNotes[spanRange[0]], allNotes[spanRange[1]])}.` : '';
  const selectHelp = spanMode
    ? ' Use Left and Right to move between notes, Space or Enter to start a span, Shift with Left or Right to extend it, Escape to clear it.'
    : ' Use Left and Right to move between notes, number keys to pick a note, Space or Enter to mark it.';
  const classes = ['mn-staff', rhythm ? 'mn-staff--rhythm' : '', grand ? 'mn-staff--grand' : '', selectable ? 'mn-staff--selectable' : '', className ?? ''].filter(Boolean).join(' ');

  return (
    <figure
      ref={figureRef}
      className={classes}
      aria-labelledby={descriptionId}
      tabIndex={overflowing && !selectable ? 0 : undefined}
      data-overflow={overflowing ? 'true' : undefined}
      data-spacing={spacing < 1 ? 'tight' : undefined}
    >
      {systems.map((system, systemIndex) => (
        <System
          key={systemIndex}
          system={system}
          selectable={selectable}
          cursor={cursor}
          highlight={highlight}
          selected={spanMode ? new Set(spanRange ? allNotes.slice(spanRange[0], spanRange[1] + 1).map(noteKey) : []) : selected}
          spanRange={spanRange}
          focusOrder={focusOrder}
          positionOf={(note) => allNotes.indexOf(note)}
          registerNote={(position, element) => {
            if (element) noteRefs.current.set(position, element);
            else noteRefs.current.delete(position);
          }}
          onNoteKey={(event, note, position) => onNoteKey(event, note, position, systemIndex)}
          onNoteClick={(note, position, shift) => {
            setFocusOrder(position);
            if (!spanMode) toggle(note);
            else if (shift && span) markSpan({ anchor: span.anchor, extent: position });
            else startOrClearSpan(position);
          }}
          overlay={overlay}
        />
      ))}
      <figcaption id={descriptionId} className="mn-staff__description mn-visually-hidden">
        {description}
        {nowWords}
        {masked}
        {spanCaption}
        {selectable ? selectHelp : ''}
      </figcaption>
    </figure>
  );
}

function System({
  system,
  selectable,
  cursor,
  highlight,
  selected,
  spanRange,
  focusOrder,
  positionOf,
  registerNote,
  onNoteKey,
  onNoteClick,
  overlay,
}: {
  system: SystemLayout;
  selectable: boolean;
  cursor?: StaffCursor;
  highlight?: StaffHighlight;
  selected: Set<string>;
  spanRange?: [number, number] | null;
  focusOrder: number;
  positionOf: (note: NoteLayout) => number;
  registerNote: (position: number, element: SVGGElement | null) => void;
  onNoteKey: (event: KeyboardEvent<SVGGElement>, note: NoteLayout, position: number) => void;
  onNoteClick: (note: NoteLayout, position: number, shift: boolean) => void;
  overlay?: (system: SystemLayout) => ReactNode;
}) {
  const height = system.maxY - system.minY;
  const style = { '--staff-w': system.width, '--staff-h': height } as CSSProperties;
  const lastLine = system.lineYs[system.lineYs.length - 1];
  // A one-line rhythm staff still gets barlines and decorations a staff-height tall.
  const single = lastLine.length === 1 && system.lineYs.length === 1;
  const top = single ? lastLine[0] - 2 : system.lineYs[0][0];
  const bottom = single ? lastLine[0] + 2 : lastLine[lastLine.length - 1];
  const barTop = single ? lastLine[0] - 1 : top;
  const barBottom = single ? lastLine[0] + 1 : bottom;
  const highlightBox = highlight ? highlightTarget(system, highlight) : null;
  const cursorShape = cursor ? cursorTarget(system, cursor) : null;
  // Span bracket: from the first to the last marked note on this system; a hook only where the span starts or ends.
  const spanNotes = spanRange ? system.notes.filter((note) => !note.rest && positionOf(note) >= spanRange[0] && positionOf(note) <= spanRange[1]) : [];
  const spanShape = spanNotes.length
    ? (() => {
        const x0 = Math.min(...spanNotes.map((note) => note.box.x0)) - 0.3;
        const x1 = Math.max(...spanNotes.map((note) => note.box.x1)) + 0.3;
        const y = Math.min(top - 1.2, ...spanNotes.map((note) => note.box.y0 - 0.6));
        const opens = spanNotes.some((note) => positionOf(note) === spanRange![0]);
        const closes = spanNotes.some((note) => positionOf(note) === spanRange![1]);
        return <path d={`M${x0} ${opens ? y + 0.8 : y}V${y}H${x1}V${closes ? y + 0.8 : y}`} />;
      })()
    : null;

  return (
    <svg className="mn-staff__system" viewBox={`0 ${system.minY} ${system.width} ${height}`} style={style} aria-hidden={selectable ? undefined : true} focusable="false">
      {highlightBox ? (
        <g className="mn-highlight">
          <rect x={highlightBox.x0} y={highlightBox.y0} width={highlightBox.x1 - highlightBox.x0} height={highlightBox.y1 - highlightBox.y0} rx={0.25} />
          <path
            className="mn-highlight__mark"
            d={`M${(highlightBox.x0 + highlightBox.x1) / 2} ${highlightBox.y0 - 2.4}V${highlightBox.y0 - 0.35}M${(highlightBox.x0 + highlightBox.x1) / 2 - 0.55} ${highlightBox.y0 - 0.95}L${(highlightBox.x0 + highlightBox.x1) / 2} ${highlightBox.y0 - 0.35}L${(highlightBox.x0 + highlightBox.x1) / 2 + 0.55} ${highlightBox.y0 - 0.95}`}
            strokeWidth={0.2}
          />
          {highlight?.label ? (
            <text className="mn-highlight__label" x={(highlightBox.x0 + highlightBox.x1) / 2 + 0.7} y={highlightBox.y0 - 1.3} fontSize={LABEL_EM}>
              {highlight.label}
            </text>
          ) : null}
        </g>
      ) : null}

      <g className="mn-staff__lines">
        {system.lineYs.flat().map((y) => (
          <line key={y} x1={system.staffX0} x2={system.width - 0.4} y1={y} y2={y} strokeWidth={ENGRAVING.staffLineThickness} />
        ))}
      </g>

      {system.brace ? <text className="mn-staff__clef" fontSize={4} transform={`translate(${system.brace.x} ${system.brace.y}) scale(${Math.sqrt(system.brace.scale)} ${system.brace.scale})`}>{GLYPH.brace}</text> : null}
      {system.brace ? <rect className="mn-staff__barline" x={system.staffX0} y={top} width={ENGRAVING.thinBarlineThickness} height={bottom - top} /> : null}

      <g className="mn-staff__clef">
        {system.header
          .filter((glyph) => [GLYPH.gClef, GLYPH.fClef, GLYPH.cClef, GLYPH.percussionClef].includes(glyph.text as never))
          .map((glyph, i) => (
            <text key={i} x={glyph.x} y={glyph.y} fontSize={4}>
              {glyph.text}
            </text>
          ))}
      </g>
      <g className="mn-staff__key-signature">
        {system.header
          .filter((glyph) => glyph.text === GLYPH.accidental.sharp || glyph.text === GLYPH.accidental.flat)
          .map((glyph, i) => (
            <text key={i} x={glyph.x} y={glyph.y} fontSize={4}>
              {glyph.text}
            </text>
          ))}
      </g>
      <g className="mn-staff__time-signature">
        {system.header
          .filter((glyph) => glyph.text >= GLYPH.timeSigDigit(0) && glyph.text <= GLYPH.timeSigDigit(9))
          .map((glyph, i) => (
            <text key={i} x={glyph.x} y={glyph.y} fontSize={4}>
              {glyph.text}
            </text>
          ))}
      </g>

      {system.bars.map((bar) => (
        <BarGroup key={bar.index} bar={bar} top={barTop} bottom={barBottom} middles={system.lineYs.map((lines) => lines[Math.floor(lines.length / 2)])} current={cursor && (cursor.scope === 'bar' || cursor.scope === 'question') && cursor.bar === bar.index} />
      ))}

      {system.notes.map((note) => {
        const position = positionOf(note);
        const isSelected = selected.has(noteKey(note));
        const isCurrent = !!cursor && cursor.bar === note.bar && (cursor.scope === 'note' || cursor.scope === 'interval') && (cursor.note === note.index || cursor.toNote === note.index) && note.staff === 0;
        const isHint = !!highlight && highlight.bar === note.bar && highlight.note === note.index && note.staff === 0;
        const state = note.source.masked ? 'masked' : isCurrent ? 'current' : isSelected ? 'selected' : isHint ? 'hint' : note.source.mark ? 'answered' : undefined;
        const focusable = selectable && !note.rest;
        return (
          <g
            key={`${note.bar}-${note.staff}-${note.index}`}
            className="mn-staff__note"
            data-state={state}
            aria-current={isCurrent ? 'true' : undefined}
            ref={focusable ? (element) => registerNote(position, element) : undefined}
            role={focusable ? 'button' : undefined}
            tabIndex={focusable ? (position === focusOrder ? 0 : -1) : undefined}
            aria-pressed={focusable ? isSelected : undefined}
            aria-label={focusable ? `Bar ${note.bar + 1}, note ${note.index + 1}: ${note.words}` : undefined}
            onKeyDown={focusable ? (event) => onNoteKey(event, note, position) : undefined}
            onClick={focusable ? (event) => onNoteClick(note, position, event.shiftKey) : undefined}
          >
            {focusable ? <rect data-part="hit" x={note.box.x0 - 0.4} y={Math.min(top - 0.5, note.box.y0 - 0.4)} width={note.box.x1 - note.box.x0 + 0.8} height={Math.max(bottom + 0.5, note.box.y1 + 0.4) - Math.min(top - 0.5, note.box.y0 - 0.4)} rx={0.25} /> : null}
            {isSelected && !spanRange ? (
              <g data-part="selected">
                <rect x={note.box.x0 - 0.5} y={note.box.y0 - 0.5} width={note.box.x1 - note.box.x0 + 1} height={note.box.y1 - note.box.y0 + 1} rx={0.25} />
                <path d={`M${note.box.x1 + 0.1} ${note.box.y0 - 1.3}l0.4 0.45 0.9 -1`} strokeWidth={0.22} />
              </g>
            ) : null}
            {note.ledgers.map((ledger) => (
              <line key={ledger.y} className="mn-staff__ledger" x1={ledger.x1} x2={ledger.x2} y1={ledger.y} y2={ledger.y} strokeWidth={ENGRAVING.legerLineThickness} />
            ))}
            {note.accidental ? (
              <text className="mn-staff__accidental" x={note.accidental.x} y={note.accidental.y} fontSize={4}>
                {note.accidental.text}
              </text>
            ) : null}
            <text x={note.head.x} y={note.head.y} fontSize={4}>
              {note.head.text}
            </text>
            {note.dot ? (
              <text x={note.dot.x} y={note.dot.y} fontSize={4}>
                {note.dot.text}
              </text>
            ) : null}
            {note.stem ? <line data-part="stem" x1={note.stem.x} x2={note.stem.x} y1={note.stem.y1} y2={note.stem.y2} strokeWidth={ENGRAVING.stemThickness} /> : null}
            {note.flag ? (
              <text x={note.flag.x} y={note.flag.y} fontSize={4}>
                {note.flag.text}
              </text>
            ) : null}
            {note.name ? (
              <text className="mn-staff__note-name" x={note.name.x} y={note.name.y} fontSize={LABEL_EM} textAnchor="middle">
                {note.name.text}
              </text>
            ) : null}
            {note.ghost ? (
              <g className="mn-staff__ghost">
                {note.ghost.ledgers.map((ledger) => (
                  <line key={ledger.y} className="mn-staff__ledger" x1={ledger.x1} x2={ledger.x2} y1={ledger.y} y2={ledger.y} strokeWidth={ENGRAVING.legerLineThickness} />
                ))}
                {note.ghost.accidental ? (
                  <text className="mn-staff__accidental" x={note.ghost.accidental.x} y={note.ghost.accidental.y} fontSize={4}>
                    {note.ghost.accidental.text}
                  </text>
                ) : null}
                <ellipse cx={note.ghost.cx} cy={note.ghost.cy} rx={0.56} ry={0.4} transform={`rotate(-20 ${note.ghost.cx} ${note.ghost.cy})`} strokeWidth={0.16} />
                <text className="mn-staff__note-name" x={note.ghost.name.x} y={note.ghost.name.y} fontSize={LABEL_EM} textAnchor="middle">
                  {note.ghost.name.text}
                </text>
              </g>
            ) : null}
            {note.mark ? <Mark note={note} /> : null}
            {note.source.masked ? (
              <g className="mn-score-scroll__mask">
                <rect x={note.box.x0 - 0.5} y={top - 1} width={note.box.x1 - note.box.x0 + 1} height={bottom - top + 2} />
                <path d={`M${note.box.x0 - 0.5} ${top - 1}V${bottom + 1}M${note.box.x1 + 0.5} ${top - 1}V${bottom + 1}`} strokeDasharray="0.3 0.3" strokeWidth={0.13} />
              </g>
            ) : null}
          </g>
        );
      })}

      <g>
        {system.beams.map((beam, i) => (
          <polygon key={i} data-part="beam" points={beam.points} />
        ))}
      </g>

      {/* Keyed on the range: each change redraws the bracket, so span-mark fades it in again (components/motion.json). */}
      {spanShape ? <g key={spanRange!.join('-')} className="mn-staff__span">{spanShape}</g> : null}
      {cursorShape}
      {overlay?.(system)}
    </svg>
  );

  function cursorTarget(layout: SystemLayout, target: StaffCursor) {
    const bar = layout.bars.find((b) => b.index === target.bar);
    if (!bar) return null;
    const barNotes = layout.notes.filter((note) => note.bar === target.bar && note.staff === 0);
    const lowest = Math.max(bottom, ...barNotes.map((note) => note.box.y1));
    let shape: ReactNode;
    let labelX = bar.x0 + 0.6;
    let labelY = Math.min(top - 1.2, ...barNotes.map((note) => note.box.y0 - 1.2));
    let tx = 0;
    if (target.scope === 'note') {
      const note = barNotes.find((n) => n.index === target.note);
      if (!note) return null;
      tx = note.box.x0 - 0.35;
      shape = <rect x={0} y={note.box.y0 - 0.35} width={note.box.x1 - note.box.x0 + 0.7} height={note.box.y1 - note.box.y0 + 0.7} rx={0.25} />;
      labelX = note.box.x0;
      labelY = Math.min(labelY, note.box.y0 - 1.3);
    } else if (target.scope === 'interval') {
      const from = barNotes.find((n) => n.index === target.note);
      const to = barNotes.find((n) => n.index === target.toNote);
      if (!from || !to) return null;
      const y = Math.max(from.box.y1, to.box.y1, bottom) + 0.8;
      tx = from.x;
      shape = <path d={`M0 ${y - 0.7}V${y}H${to.x + to.width - from.x}V${y - 0.7}`} />;
      labelX = from.x;
    } else if (target.scope === 'bar') {
      const y = lowest + 0.8;
      tx = bar.x0 + 0.4;
      shape = <path d={`M0 ${y - 0.7}V${y}H${bar.x1 - bar.x0 - 0.8}V${y - 0.7}`} />;
    } else if (target.scope === 'beat') {
      const x = bar.beats[target.note ?? 0];
      tx = x + 0.6;
      shape = <path d={`M0 ${top - 2.6}V${top - 0.6}`} />;
      labelX = x + 1.2;
      labelY = top - 3.2;
    } else {
      const y0 = Math.min(top - 1, ...barNotes.map((note) => note.box.y0)) - 0.4;
      tx = bar.x0 + 0.3;
      shape = <rect x={0} y={y0} width={bar.x1 - bar.x0 - 0.6} height={lowest + 0.6 - y0} rx={0.25} />;
      labelY = y0 - 0.9;
    }
    return (
      <g className="mn-cursor" data-scope={target.scope}>
        <g style={{ transform: `translate(${tx}px, 0)` }} data-part="shape">
          {shape}
        </g>
        {target.label ? (
          <g data-part="label">
            <rect x={labelX - 0.3} y={labelY - 1.15} width={target.label.length * 0.68 + 0.6} height={1.5} rx={0.2} />
            <text x={labelX} y={labelY} fontSize={LABEL_EM}>
              {target.label}
            </text>
          </g>
        ) : null}
      </g>
    );
  }
}

function highlightTarget(system: SystemLayout, target: StaffHighlight) {
  const bar = system.bars.find((b) => b.index === target.bar);
  if (!bar) return null;
  if (target.note !== undefined) {
    const note = system.notes.find((n) => n.bar === target.bar && n.index === target.note && n.staff === 0);
    if (!note) return null;
    return { x0: note.box.x0 - 0.3, y0: note.box.y0 - 0.3, x1: note.box.x1 + 0.3, y1: Math.max(note.box.y1, note.name ? note.name.y + 0.4 : 0) + 0.3 };
  }
  if (bar.term) {
    const width = bar.term.kind === 'term' ? bar.term.text.length * 0.8 + 0.4 : 3;
    return { x0: bar.term.x - 0.4, y0: bar.term.y - 1.8, x1: bar.term.x + width, y1: bar.term.y + (bar.term.kind === 'term' ? 0.6 : 1.4) };
  }
  return { x0: bar.x0 + 0.3, y0: -0.6, x1: bar.x1 - 0.3, y1: 4.6 };
}

function BarGroup({ bar, top, bottom, middles, current }: { bar: BarLayout; top: number; bottom: number; middles: number[]; current?: boolean }) {
  const height = bottom - top;
  const x = bar.x1;
  const thin = ENGRAVING.thinBarlineThickness;
  const thick = ENGRAVING.thickBarlineThickness;
  const gap = ENGRAVING.barlineSeparation;
  const dots = (dx: number) => (
    <>
      {middles.map((middle) => (
        <g key={middle}>
          <circle cx={dx} cy={middle - 0.5} r={0.24} />
          <circle cx={dx} cy={middle + 0.5} r={0.24} />
        </g>
      ))}
    </>
  );
  return (
    <g className="mn-staff__bar" data-state={current ? 'current' : undefined} aria-current={current ? 'true' : undefined}>
      {bar.term ? <Term term={bar.term} /> : null}
      <g className="mn-staff__barline" data-type={bar.barline}>
        {bar.barline === 'repeat-start' ? (
          <>
            <rect x={bar.x0} y={top} width={thick} height={height} />
            <rect x={bar.x0 + thick + gap} y={top} width={thin} height={height} />
            {dots(bar.x0 + thick + gap + thin + 0.4)}
          </>
        ) : null}
        {bar.barline === 'single' || bar.barline === 'repeat-start' ? <rect x={x - thin} y={top} width={thin} height={height} /> : null}
        {bar.barline === 'double' ? (
          <>
            <rect x={x - thin * 2 - gap} y={top} width={thin} height={height} />
            <rect x={x - thin} y={top} width={thin} height={height} />
          </>
        ) : null}
        {bar.barline === 'final' || bar.barline === 'repeat-end' ? (
          <>
            {bar.barline === 'repeat-end' ? dots(x - thick - gap - thin - 0.4) : null}
            <rect x={x - thick - gap - thin} y={top} width={thin} height={height} />
            <rect x={x - thick} y={top} width={thick} height={height} />
          </>
        ) : null}
      </g>
    </g>
  );
}

function Term({ term }: { term: NonNullable<BarLayout['term']> }) {
  if (term.kind === 'term') {
    return (
      <text className="mn-staff__term" data-kind="term" x={term.x} y={term.y} fontSize={1.5}>
        {term.text}
      </text>
    );
  }
  const glyph = term.kind === 'dynamic' ? DYNAMIC_GLYPH[term.text] : SIGN_GLYPH[term.text];
  return (
    <text className="mn-staff__term" data-kind={term.kind} x={term.x} y={term.y} fontSize={4}>
      {glyph}
    </text>
  );
}

const MARK_PATHS: Record<string, string> = {
  check: 'M-0.62 0.02 -0.2 0.45 0.65 -0.5',
  cross: 'M-0.5 -0.5 0.5 0.5M0.5 -0.5 -0.5 0.5',
  dash: 'M-0.55 0H0.55',
  up: 'M0 0.6V-0.6M-0.45 -0.15 0 -0.6 0.45 -0.15',
  down: 'M0 -0.6V0.6M-0.45 0.15 0 0.6 0.45 0.15',
};
const MARK_GLYPH: Partial<Record<NoteResult, keyof typeof MARK_PATHS>> = { incorrect: 'cross', missed: 'dash', correct: 'check', 'on-time': 'check', sharp: 'up', flat: 'down' };

function Mark({ note }: { note: NoteLayout }) {
  const mark = note.mark!;
  const ring = mark.result === 'correct' || mark.result === 'incorrect' || mark.result === 'on-time';
  // Intonation: an arrow up (sharp) or down (flat) beside "12 cents sharp"; the pitch itself was right.
  const glyph = MARK_GLYPH[mark.result] ?? null;
  const timing = mark.result === 'early' || mark.result === 'late';
  const measured = timing || mark.result === 'flat' || mark.result === 'sharp';
  return (
    <g className="mn-note-mark" data-result={mark.result} data-outside={mark.outside ? 'true' : undefined}>
      {ring ? <circle data-part="ring" cx={note.x + note.width / 2} cy={note.y} r={mark.ringR} /> : null}
      <g className="mn-note-mark__glyph">
        {glyph ? <path d={MARK_PATHS[glyph]} transform={`translate(${mark.cx} ${mark.glyphY}) scale(1.2)`} strokeWidth={0.22} /> : null}
        {timing ? <line x1={mark.tickX} x2={mark.tickX} y1={mark.tickY1} y2={mark.tickY2} strokeWidth={0.24} /> : null}
        {mark.result === 'hint' ? (
          <text x={mark.cx} y={mark.glyphY + 0.45} fontSize={1.3} textAnchor="middle">
            H
          </text>
        ) : null}
      </g>
      <text className="mn-note-mark__label" data-type={measured ? 'code' : undefined} x={mark.labelX} y={mark.labelY} fontSize={LABEL_EM} textAnchor="middle">
        {mark.label}
      </text>
    </g>
  );
}
