'use client';

import { useId, useState, type ReactNode } from 'react';
import { Icon } from './Icon';

type Entry = { id: string; label: string };
type Section = Entry & { items?: readonly Entry[] };

// The sidebar's controls, page list and on-this-page index. Below lg the sidebar stacks above the page, so everything
// below the theme menu folds behind one toggle and the page heading stays in the first viewport; from lg it all shows
// and the sidebar scrolls on its own.
export function SidebarIndex({ sections, pages }: { sections: readonly Section[]; pages: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className="mn-preview-toc-wrap" data-open={open ? 'true' : 'false'}>
      <button type="button" className="mn-button mn-button--secondary mn-preview-toc-toggle" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'menu'} className="mn-button__icon" />
        <span>Controls and contents</span>
      </button>
      <div id={panelId} className="mn-preview-toc-panel">
        {pages}
        {sections.length ? (
          <nav className="mn-preview-toc" aria-label="On this page">
            <ol>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>
                    <strong>{section.label}</strong>
                  </a>
                  {section.items?.length ? (
                    <ol>
                      {section.items.map((item) => (
                        <li key={item.id}>
                          <a href={`#${item.id}`}>{item.label}</a>
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
      </div>
    </div>
  );
}
