import type { Metadata } from 'next';
import { AgentRecipeSection } from '../../preview/components/AgentRecipeSection';
import { BlueprintSections } from '../../preview/components/BlueprintSections';
import { CoreComponentsSection } from '../../preview/components/CoreComponentsSection';
import { ColourRoles, ContrastSection, Knobs, NotationSizing, SpaceAndShape, TypeScale } from '../../preview/components/FoundationSections';
import { Icon } from '../../preview/components/Icon';
import { MotionSection } from '../../preview/components/MotionSection';
import { MusicWidgetsSection } from '../../preview/components/MusicWidgetsSection';
import { NotationSample } from '../../preview/components/NotationSample';
import { CropMarks, Illustrative, Section } from '../../preview/components/primitives';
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
          <span className="mn-preview-kicker">Music Notes · Engraver&apos;s Proof</span>
          <h1 id="page-title" className="mn-preview-display">
            Black is the music. Cyan is where you are. Yellow is what to look at.
          </h1>
          <p className="mn-preview-body-lg mn-preview-measure">
            A music engraver&apos;s print proof in three inks on off-white stock, framed by crop and register marks. The design system for music theory and sight-reading
            Trainers: tokens, the Light and Dark themes, the Junior and Stand knobs, components, music and progress widgets, blueprints and the agent recipe. Switch theme
            and knob in the sidebar; every example re-renders from the same tokens.
          </p>
        </div>
        <figure className="mn-card mn-preview-hero__proof">
          <CropMarks />
          <figcaption className="mn-preview-row" data-justify="between" data-align="center">
            <span className="mn-preview-label">Intervals · Level 2 · Question 3 of 10</span>
            <Illustrative />
          </figcaption>
          <p className="mn-preview-body-lg">Name the Interval from the cursor to the highlighted note.</p>
          <div className="mn-preview-plate">
            <NotationSample
              label="Treble staff in four-four time: E, G, then B inside the cyan cursor, then D highlighted in yellow."
              notes={[{ step: 0 }, { step: 2 }, { step: 4, state: 'cursor' }, { step: 6, state: 'highlight' }]}
            />
          </div>
          <p className="mn-preview-answer" data-result="correct">
            <Icon name="check" /> B to D is a minor 3rd: three semitones, three letter names.
          </p>
          <ThemeLink href="/specimen" className="mn-link">
            Open the full Try specimen
          </ThemeLink>
        </figure>
      </header>
      <Section id="foundations" kicker="Foundations" title="Foundations" lead="Three inks with one job each, the contrast gates, type and numerals, notation sizing by staff-space, the proof's shapes, and the two size knobs.">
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
