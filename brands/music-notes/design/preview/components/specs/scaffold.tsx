import type { ReactNode } from 'react';
import { Icon } from '../Icon';
import { DisclosureControls } from './DisclosureControls';

// Shared scaffolding for the three reference routes (/design/specs, /design/pages, /design/behavior). Wide tables
// scroll inside a named, focusable region (.mn-table__scroll), never the page. Heavy blocks fold into SpecDisclosure:
// each has its own id, so `#<item>-<block>` links open it (DisclosureControls).

export function SpecTable({ caption, head, rows, wide }: { caption: string; head: string[]; rows: ReactNode[][]; wide?: boolean }) {
  return (
    <div className="mn-table__scroll" role="region" aria-label={caption} tabIndex={0}>
      <table className="mn-table mn-spec-table" data-wide={wide ? 'true' : undefined}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th key={cellIndex} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={cellIndex}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A plain bulleted list; renders "None" when empty. */
export function SpecList({ items }: { items: readonly ReactNode[] }) {
  if (!items.length) return <span className="mn-preview-caption">None</span>;
  return (
    <ul className="mn-spec-list">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

/** Ids as inline code, optionally linked (href receives the id). */
export function CodeList({ items, href }: { items: readonly string[]; href?: (item: string) => string }) {
  if (!items.length) return <span className="mn-preview-caption">None</span>;
  return (
    <ul className="mn-spec-inline">
      {items.map((item) => (
        <li key={item}>
          {href ? (
            <a className="mn-link" href={href(item)}>
              <code>{item}</code>
            </a>
          ) : (
            <code>{item}</code>
          )}
        </li>
      ))}
    </ul>
  );
}

/** A term/description grid for the facts at the head of a spec, archetype or controller. */
export function Facts({ items }: { items: { term: string; value: ReactNode }[] }) {
  return (
    <dl className="mn-spec-facts">
      {items.map((item) => (
        <div key={item.term}>
          <dt>{item.term}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A collapsed block of an item (a table, a diagram): the summary names it and its size; `id` makes it linkable. */
export function SpecDisclosure({ id, label, count, children }: { id: string; label: string; count?: string; children: ReactNode }) {
  return (
    <details id={id} className="mn-disclosure mn-spec-disclosure" data-spec-detail="">
      <summary>
        <Icon name="chevron-right" />
        {label}
        {count ? <span className="mn-spec-disclosure__count">{count}</span> : null}
      </summary>
      <div className="mn-preview-stack">{children}</div>
    </details>
  );
}

/** A run of SpecDisclosures sharing their rules, like an accordion. */
export function SpecDetails({ children }: { children: ReactNode }) {
  return <div className="mn-spec-details">{children}</div>;
}

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** A route intro: h1, a lead paragraph and, on a route with folded tables, the buttons that open or close them all. */
export function RouteHeader({ title, folds, children }: { title: string; folds?: boolean; children: ReactNode }) {
  return (
    <header className="mn-preview-stack" aria-labelledby="page-title">
      <h1 id="page-title" className="mn-preview-display">
        {title}
      </h1>
      <p className="mn-preview-body-lg mn-preview-measure">{children}</p>
      {folds ? <DisclosureControls /> : null}
    </header>
  );
}
