import type { Metadata } from 'next';
import { ActiveTheme } from '../../preview/components/ActiveTheme';
import { Illustrative } from '../../preview/components/primitives';
import { HomeSpecimen, TrySpecimen } from '../../preview/components/Specimen';
import { ThemeLink } from '../../preview/components/ThemeLink';
import { THEMES } from '../../preview/themes';

export const metadata: Metadata = { title: 'Music Notes Try specimen' };

// Static route: a full Try Question screen (answer it with the keys, 1–3, then Return or Space) and the learner home,
// composed from the music and progress widgets. Theme, colour option and knob come from the query or the saved choice.
export const dynamic = 'force-static';

export default function SpecimenPage() {
  return (
    <main className="mn-preview-specimen" id="main">
      <header className="mn-preview-stack">
        <span className="mn-preview-kicker">Specimen</span>
        <h1 className="mn-preview-heading-lg">A Try, then home</h1>
        <div className="mn-preview-row">
          <Illustrative />
          <ActiveTheme options={THEMES} lead="Specimen" />
          <ThemeLink href="/design" className="mn-link">
            Open the system
          </ThemeLink>
        </div>
      </header>
      <div className="mn-preview-specimen__screens">
        <section className="mn-preview-frame" aria-labelledby="specimen-try-title">
          <div className="mn-preview-frame__caption">
            <h2 id="specimen-try-title" className="mn-preview-label">
              Try: Question screen, buttons and keyboard
            </h2>
            <span className="mn-preview-caption">Answer both Intervals; the feedback names the fact and the right answer.</span>
          </div>
          <div className="mn-preview-frame__body" data-flush="true">
            <TrySpecimen />
          </div>
        </section>
        <section className="mn-preview-frame" aria-labelledby="specimen-home-title">
          <div className="mn-preview-frame__caption">
            <h2 id="specimen-home-title" className="mn-preview-label">
              Home
            </h2>
            <span className="mn-preview-caption">Continue card, Trainers and the gentle practice week.</span>
          </div>
          <div className="mn-preview-frame__body" data-flush="true">
            <HomeSpecimen />
          </div>
        </section>
      </div>
    </main>
  );
}
