import type { Metadata } from 'next';
import { Icon } from '../../preview/components/Icon';
import { RegisterMark } from '../../preview/components/primitives';
import { WorldCard } from '../../preview/components/WorldCard';
import { withBase } from '../../preview/paths';
import { WORLDS } from '../../preview/themes';

export const metadata: Metadata = { title: 'Music Notes seeded worlds' };

// Static route. Each card frames /specimen?theme=<world>[&palette=<id>], so every world renders live and independently of
// the page theme. Worlds appear here once registered in preview/themes.ts (WORLD_FILES) and app/globals.css.
export const dynamic = 'force-static';

export default function WorldsPage() {
  return (
    <main className="mn-preview-gallery" id="main" aria-labelledby="worlds-title">
      <header className="mn-preview-stack" data-gap="loose">
        <span className="mn-preview-row" data-align="center">
          <RegisterMark />
          <span className="mn-preview-kicker">Seeded worlds</span>
        </span>
        <h1 id="worlds-title" className="mn-preview-display">
          Worlds
        </h1>
        <p className="mn-preview-body-lg mn-preview-measure">
          A world re-skins the same components, tokens and accessibility gates: palette, faces, shape, depth, texture and one signature, with four colour options.
          Notation stays Bravura at full contrast on an opaque plate, every ink keeps its one job, and spacing, targets, the knobs and motion stay system-wide.
        </p>
        <nav className="mn-preview-row" aria-label="Other previews">
          <a className="mn-button mn-button--secondary" href={withBase('/overview')}>
            Every theme and knob
          </a>
          <a className="mn-button mn-button--secondary" href={withBase('/design')}>
            Open the design system
          </a>
        </nav>
      </header>

      {WORLDS.length ? (
        <ol className="mn-preview-gallery__grid">
          {WORLDS.map((world) => (
            <WorldCard key={world.slug} world={world} />
          ))}
        </ol>
      ) : (
        <div className="mn-empty-state">
          <span className="mn-empty-state__mark" aria-hidden="true">
            <Icon name="map" />
          </span>
          <h2 className="mn-empty-state__title">No worlds registered yet</h2>
          <p className="mn-empty-state__body mn-preview-measure">
            A world is two files in tokens/worlds/ (slug.json and slug.css), one line in preview/themes.ts and one import in app/globals.css. The validator holds it to
            every gate the core themes pass. Until one is registered, the two core themes are on the overview.
          </p>
          <div className="mn-empty-state__action">
            <a className="mn-button" href={withBase('/overview')}>
              See the core themes
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
