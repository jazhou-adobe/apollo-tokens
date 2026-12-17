'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { withBase } from '../paths';
import type { WorldPalette } from '../themes';

export type OverviewItem = { value: string; label: string; core: boolean; palettes: WorldPalette[] };

const KNOB_COLUMNS = [
  { value: '', label: 'No knob' },
  { value: 'junior', label: 'Junior' },
  { value: 'stand', label: 'Stand' },
] as const;

// Every world lists its colour options in the same order: the recommended default, two alternatives, then the original.
const POSITIONS = ['Recommended', 'Alternative A', 'Alternative B', 'Original'];

// Every theme (rows) at every knob (columns), each a live /tile thumbnail.
export function OverviewGrid({ items, worldCount }: { items: OverviewItem[]; worldCount: number }) {
  const [position, setPosition] = useState(0);
  return (
    <main className="mn-preview-overview" id="main" aria-labelledby="overview-title">
      <header className="mn-preview-overview__head">
        <div className="mn-preview-stack" data-gap="tight">
          <span className="mn-preview-kicker">Overview</span>
          <h1 id="overview-title" className="mn-preview-heading-lg">
            Every theme at every knob
          </h1>
          <p className="mn-preview-caption mn-preview-measure">
            {items.length} {items.length === 1 ? 'theme' : 'themes'} ({items.length - worldCount} core, {worldCount} seeded {worldCount === 1 ? 'world' : 'worlds'}), each without a knob, at
            Junior and at Stand. The same Question card re-renders from the same tokens. Select a tile to open the design system in that look.
          </p>
        </div>
        {worldCount ? (
          <fieldset className="mn-preview-row mn-preview-fieldset">
            <legend className="mn-field__label">Colour for every world</legend>
            {POSITIONS.map((label, index) => (
              <label key={label} className="mn-radio">
                <input type="radio" name="overview-colour" checked={position === index} onChange={() => setPosition(index)} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
        ) : null}
        <nav className="mn-preview-row" aria-label="Other previews">
          <a className="mn-link" href={withBase('/design')}>
            Design system
          </a>
          <a className="mn-link" href={withBase('/worlds')}>
            World gallery
          </a>
        </nav>
      </header>
      {items.map((item) => {
        const palette = item.palettes[Math.min(position, Math.max(item.palettes.length - 1, 0))];
        return (
          <section key={item.value} className="mn-preview-overview__row" aria-labelledby={`${item.value}-row`}>
            <h2 id={`${item.value}-row`} className="mn-preview-heading-md">
              {item.label}
              {palette ? <span className="mn-preview-caption"> · {palette.label}</span> : <span className="mn-preview-caption"> · core theme</span>}
            </h2>
            <ul className="mn-preview-overview__grid">
              {KNOB_COLUMNS.map((knob) => (
                <Tile key={knob.value || 'none'} item={item} palette={palette} knob={knob} />
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}

function Tile({ item, palette, knob }: { item: OverviewItem; palette?: WorldPalette; knob: (typeof KNOB_COLUMNS)[number] }) {
  const frameRef = useRef<HTMLAnchorElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(0);

  // The thumbnail renders at the virtual viewport set by --mn-layout-thumbnail-*; scale it to the tile's width.
  useEffect(() => {
    const frame = frameRef.current;
    const iframe = iframeRef.current;
    if (!frame || !iframe) return;
    const measure = () => setScale(frame.clientWidth / iframe.offsetWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  const query = new URLSearchParams({ theme: item.value });
  if (palette?.id) query.set('palette', palette.id);
  if (knob.value) query.set('knob', knob.value);
  const name = `${item.label}${palette ? `, ${palette.label}` : ''}, ${knob.label}`;

  return (
    <li className="mn-preview-overview__tile">
      {/* Mouse shortcut to the caption link's target; the frame itself is inert, so keyboard and screen readers use the caption. */}
      <a ref={frameRef} className="mn-preview-overview__frame" href={withBase(`/design?${query}`)} tabIndex={-1} aria-hidden="true">
        <iframe
          ref={iframeRef}
          className="mn-preview-overview__iframe"
          src={withBase(`/tile?${query}`)}
          title={`${name} thumbnail`}
          inert
          style={{ '--mn-preview-scale': scale } as CSSProperties}
        />
      </a>
      <a className="mn-link mn-preview-label" href={withBase(`/design?${query}`)}>
        {knob.label}
        <span className="mn-visually-hidden">, {name}: open the design system</span>
      </a>
    </li>
  );
}
