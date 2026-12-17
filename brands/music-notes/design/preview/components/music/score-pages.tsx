'use client';

import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { Icon } from '../Icon';
import { useKnob } from './hooks';
import { Staff, type StaffBar } from './staff';
import type { Clef } from './theory';

export interface ScorePagesProps {
  bars: StaffBar[];
  clef?: Clef;
  keySignature?: number;
  time?: [number, number];
  /** Bars per phrase: pages break only between phrases. */
  phrase?: number;
  /** Bars a page holds before rounding down to whole phrases (default from the knob: 8, Junior 4, Stand 4). */
  barsPerPage?: number;
  /** What the passage is ("Scan drill"); each page's description adds its bars. */
  label: string;
  /** Static: the page shown in a gallery. */
  page?: number;
}

/**
 * Paged score: a multi-system excerpt shown a page at a time, turned with pedal keys (Space, arrows, Page Up/Down) or
 * buttons. Pages break between phrases; every page reprints clef and Key signature. All pages print.
 */
export function ScorePages({ bars, clef = 'treble', keySignature = 0, time, phrase = 2, barsPerPage, label, page: initialPage = 0 }: ScorePagesProps) {
  const knob = useKnob();
  const statusId = useId();
  const wanted = barsPerPage ?? (knob === 'stand' || knob === 'junior' ? 4 : 8);
  const perPage = Math.max(phrase, wanted - (wanted % phrase));
  const pages = useMemo(() => {
    const list: { from: number; bars: StaffBar[] }[] = [];
    for (let from = 0; from < bars.length; from += perPage) list.push({ from, bars: bars.slice(from, from + perPage) });
    return list;
  }, [bars, perPage]);
  const [current, setCurrent] = useState(initialPage);
  const page = Math.min(current, pages.length - 1);
  const [turn, setTurn] = useState<'next' | 'previous' | undefined>(undefined);

  const go = (to: number) => {
    const target = Math.max(0, Math.min(pages.length - 1, to));
    if (target === page) return;
    setTurn(target > page ? 'next' : 'previous');
    setCurrent(target);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const onButton = (event.target as HTMLElement).closest('button');
    const step = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[event.key] ?? (event.key === ' ' && !onButton ? (event.shiftKey ? -1 : 1) : undefined);
    if (step !== undefined) {
      event.preventDefault();
      go(page + step);
    } else if ((event.key === 'Home' || event.key === 'End') && !onButton) {
      event.preventDefault();
      go(event.key === 'Home' ? 0 : pages.length - 1);
    }
  };

  const words = (index: number) => {
    const { from, bars: pageBars } = pages[index];
    return `Page ${index + 1} of ${pages.length}: bars ${from + 1}–${from + pageBars.length}`;
  };

  return (
    <section className="mn-score-pages" aria-label={label} onKeyDown={onKeyDown}>
      {pages.map((entry, index) => (
        <div
          key={entry.from}
          className="mn-score-pages__page"
          hidden={index !== page}
          data-turn={index === page ? turn : undefined}
          tabIndex={index === page ? 0 : undefined}
          aria-describedby={statusId}
        >
          <Staff
            clef={clef}
            keySignature={keySignature}
            time={index === 0 ? time : undefined}
            phrase={phrase}
            bars={entry.bars}
            description={`${label}. ${words(index)}.`}
          />
        </div>
      ))}
      <div className="mn-score-pages__controls">
        <button type="button" className="mn-button mn-button--secondary" aria-disabled={page === 0 ? 'true' : undefined} onClick={() => go(page - 1)}>
          <Icon name="chevron-left" />
          Previous page
        </button>
        <p id={statusId} className="mn-score-pages__status" role="status">
          Page {page + 1} of {pages.length}
          <span className="mn-visually-hidden">, bars {pages[page].from + 1} to {pages[page].from + pages[page].bars.length}</span>
        </p>
        <button type="button" className="mn-button" aria-disabled={page === pages.length - 1 ? 'true' : undefined} onClick={() => go(page + 1)}>
          Next page
          <Icon name="chevron-right" />
          {knob !== 'stand' ? (
            <kbd className="mn-kbd" aria-hidden="true">
              →
            </kbd>
          ) : null}
        </button>
      </div>
    </section>
  );
}
