import type { Metadata } from 'next';
import { MotionInspector } from '../../../preview/components/motion/MotionInspector';
import {
  MOTION_COUNTS,
  MOTION_SECTIONS,
  MotionBudgetSection,
  MotionGroupSections,
  MotionNeverSection,
  MotionPrinciplesSection,
  MotionTokensSection,
} from '../../../preview/components/motion/MotionSections';
import { PreviewShell } from '../../../preview/components/PreviewShell';
import { RouteHeader } from '../../../preview/components/specs/scaffold';

export const metadata: Metadata = { title: 'Motion and interaction · Music Notes Design System' };

// Static route: every table comes from components/motion.json; demos run on illustrative data.
export const dynamic = 'force-static';

export default function MotionPage() {
  return (
    <PreviewShell current="/design/motion" sections={MOTION_SECTIONS}>
      <RouteHeader title="Motion and interaction">
        How Music Notes answers a press, follows the music, enters and leaves, and marks a rare milestone: {MOTION_COUNTS.patterns} patterns in {MOTION_COUNTS.groups}{' '}
        groups, each with its trigger, job, tokens, interruption rule and reduced-motion fallback, read from <code>components/motion.json</code>. Every demo runs on the
        recipe classes in <code>preview/music-notes-motion.css</code> and replays on demand; slow motion runs them four times slower. Motion is system-wide, so switching
        theme or world changes nothing here except Pop-up Score&apos;s one signature fold.
      </RouteHeader>
      <MotionInspector>
        <MotionPrinciplesSection />
        <MotionBudgetSection />
        <MotionTokensSection />
        <MotionGroupSections />
        <MotionNeverSection />
      </MotionInspector>
    </PreviewShell>
  );
}
