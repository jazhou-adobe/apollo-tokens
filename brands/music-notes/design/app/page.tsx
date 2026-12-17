import { NotationSample } from '../preview/components/NotationSample';
import { CropMarks } from '../preview/components/primitives';
import { withBase } from '../preview/paths';

export default function Home() {
  return (
    <main className="mn-preview-landing" id="main">
      <div className="mn-preview-landing__sheet">
        <CropMarks />
        <header className="mn-preview-stack" data-gap="loose">
          <h1 className="mn-preview-display">Read it, name it, play it.</h1>
          <p className="mn-preview-body-lg mn-preview-measure">
            The system behind Music Notes&apos; theory and sight-reading Trainers: ink for the music, a cursor for where you are, a highlighter for what to look at, and nothing else that shouts.
          </p>
        </header>
        <div className="mn-preview-plate" aria-hidden="true">
          <NotationSample label="" notes={[{ step: -2 }, { step: 0 }, { step: 2 }, { step: 4, state: 'cursor' }, { step: 7 }]} />
        </div>
        <nav className="mn-preview-row" aria-label="Previews">
          <a className="mn-button" href={withBase('/design')}>
            Open the design system
          </a>
          <a className="mn-button mn-button--secondary" href={withBase('/specimen')}>
            Try specimen
          </a>
          <a className="mn-button mn-button--secondary" href={withBase('/overview')}>
            Every theme and knob
          </a>
          <a className="mn-button mn-button--ghost" href={withBase('/worlds')}>
            Seeded worlds
          </a>
        </nav>
      </div>
    </main>
  );
}
