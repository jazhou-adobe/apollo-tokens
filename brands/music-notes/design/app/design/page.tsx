import type { Metadata } from 'next';
import { AgentRecipeSection } from '../../preview/components/AgentRecipeSection';
import { BlueprintSections } from '../../preview/components/BlueprintSections';
import { CoreComponentsSection } from '../../preview/components/CoreComponentsSection';
import { ColourRoles, ContrastSection, Knobs, NotationSizing, SpaceAndShape, TypeScale } from '../../preview/components/FoundationSections';
import { Icon } from '../../preview/components/Icon';
import { MotionSection } from '../../preview/components/MotionSection';
import { MusicWidgetsSection } from '../../preview/components/MusicWidgetsSection';
import { NotationSample } from '../../preview/components/NotationSample';
import { Illustrative, Section } from '../../preview/components/primitives';
import { PreviewShell } from '../../preview/components/PreviewShell';
import { ProgressWidgetsSection } from '../../preview/components/ProgressWidgetsSection';
import { ThemeLink } from '../../preview/components/ThemeLink';
import { SECTIONS } from '../../preview/fixtures';

export const metadata: Metadata = { title: 'Music Notes Design System' };

// Static route: fixtures only, no auth, database, cookies, server actions, or APIs.
export const dynamic = 'force-static';

export default function DesignPreviewPage() {
  return (
    <PreviewShell current="/design" sections={SECTIONS}>
      <header className="mn-preview-hero" aria-labelledby="page-title">
        <div className="mn-preview-hero__text">
          <h1 id="page-title" className="mn-preview-display">
            The ink is the music. The cursor is where you are. The highlight is what to look at.
          </h1>
          <p className="mn-preview-body-lg mn-preview-measure">
            The design system for Music Notes&apos; theory and sight-reading Trainers. Switch theme, colour and knob in the sidebar; every example re-renders from the same
            tokens.
          </p>
        </div>
        <figure className="mn-preview-hero__proof">
          <figcaption className="mn-preview-body-lg">Name the Interval from the cursor to the highlighted note.</figcaption>
          <div className="mn-preview-plate">
            <NotationSample
              label="Treble staff in four-four time: E, G, then B inside the cursor, then D highlighted."
              notes={[{ step: 0 }, { step: 2 }, { step: 4, state: 'cursor' }, { step: 6, state: 'highlight' }]}
            />
          </div>
          <p className="mn-preview-answer" data-result="correct">
            <Icon name="check" /> B to D is a minor 3rd: three semitones, three letter names.
          </p>
          <div className="mn-preview-row" data-align="center">
            <ThemeLink href="/specimen" className="mn-link">
              Open the full Try specimen
            </ThemeLink>
            <Illustrative />
          </div>
        </figure>
      </header>
      <Section id="foundations" title="Foundations" lead="Three inks with one job each, measured contrast, type, notation size and the two size knobs.">
        <ColourRoles />
        <ContrastSection />
        <TypeScale />
        <NotationSizing />
        <SpaceAndShape />
        <Knobs />
      </Section>
      <CoreComponentsSection />
      <MusicWidgetsSection />
      <ProgressWidgetsSection />
      <BlueprintSections />
      <MotionSection />
      <AgentRecipeSection />
    </PreviewShell>
  );
}
