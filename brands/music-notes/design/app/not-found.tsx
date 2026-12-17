import { Icon } from '../preview/components/Icon';
import { withBase } from '../preview/paths';

export default function NotFound() {
  return (
    <main className="mn-preview-landing" id="main">
      <div className="mn-empty-state">
        <span className="mn-empty-state__mark" aria-hidden="true">
          <Icon name="search" />
        </span>
        <h1 className="mn-empty-state__title">We can&apos;t find that page</h1>
        <p className="mn-empty-state__body">It may have moved, or the link may be incomplete.</p>
        <div className="mn-empty-state__action">
          <a className="mn-button" href={withBase('/design')}>
            Go to the design system
          </a>
        </div>
      </div>
    </main>
  );
}
