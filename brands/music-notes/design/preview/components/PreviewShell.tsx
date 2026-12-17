import type { ReactNode } from 'react';
import { withBase } from '../paths';
import { THEMES } from '../themes';
import { SidebarIndex } from './SidebarIndex';
import { DensitySwitch, KnobSwitch, ThemeSwitcher } from './ThemeSwitcher';

// Plain anchors on purpose: a full load lets the layout script apply ?theme= previews. Hrefs are app paths (compared with
// `current`); withBase adds the basePath when rendering.
export const REFERENCE_PAGES = [
  { href: '/design', label: 'Design system' },
  { href: '/design/specs', label: 'Component specs' },
  { href: '/design/pages', label: 'Page structures' },
  { href: '/design/behavior', label: 'Controller logic' },
  { href: '/design/motion', label: 'Motion' },
  { href: '/specimen', label: 'Try specimen' },
  { href: '/overview', label: 'Every theme and knob' },
  { href: '/worlds', label: 'Seeded worlds' },
] as const;

export type ReferenceHref = (typeof REFERENCE_PAGES)[number]['href'];

export type PageSection = { id: string; label: string; items?: readonly { id: string; label: string }[] };

export function PreviewShell({ current, sections, children }: { current: ReferenceHref; sections: readonly PageSection[]; children: ReactNode }) {
  return (
    <div className="mn-preview-shell">
      <a className="mn-skip-link" href="#main">
        Skip to main content
      </a>
      <aside className="mn-preview-sidebar" aria-label="Preview controls">
        <a className="mn-preview-brand" href={withBase('/')}>
          <span className="mn-preview-brand__name">Music Notes</span>
          <span className="mn-preview-caption">Engraver&apos;s Proof design system</span>
        </a>
        <ThemeSwitcher options={THEMES} />
        <SidebarIndex
          sections={sections}
          pages={
            <>
              <KnobSwitch />
              <DensitySwitch />
              <nav className="mn-preview-pages" aria-label="Design system pages">
                {REFERENCE_PAGES.map((page) => (
                  <a key={page.href} href={withBase(page.href)} aria-current={page.href === current ? 'page' : undefined}>
                    {page.label}
                  </a>
                ))}
              </nav>
            </>
          }
        />
      </aside>
      <main className="mn-preview-main" id="main" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
