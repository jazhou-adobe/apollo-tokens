import type { Metadata } from 'next';
import { PreviewShell } from '../../../preview/components/PreviewShell';
import { ALL_SPECS, SPEC_FAMILIES } from '../../../preview/components/specs/data';
import { LiveTokenValues } from '../../../preview/components/specs/LiveTokenValues';
import { RouteHeader } from '../../../preview/components/specs/scaffold';
import { ReadingSection, SPEC_SECTIONS, SpecFamilySection, SpecIndexSection } from '../../../preview/components/specs/SpecSections';

export const metadata: Metadata = { title: 'Component specs · Music Notes Design System' };

// Static route: renders components/specs/*.json; no auth, database, cookies, server actions, or APIs.
export const dynamic = 'force-static';

export default function ComponentSpecsPage() {
  return (
    <PreviewShell current="/design/specs" sections={SPEC_SECTIONS}>
      <RouteHeader title="Component specs" folds>
        All {ALL_SPECS.length} Music Notes components in {SPEC_FAMILIES.length} families: their parts, every attribute they accept, the token behind each visual
        property with its value in the theme you have chosen, every state, what the Junior and Stand knobs change, the answer routes they take, and the
        controllers that drive them. The source of truth is <code>components/specs/*.json</code>; this page renders it directly. Start at the index; each
        spec&apos;s tables are folded and every one has its own link.
      </RouteHeader>
      <ReadingSection />
      <SpecIndexSection />
      {SPEC_FAMILIES.map((family) => (
        <SpecFamilySection key={family.slug} family={family} />
      ))}
      <LiveTokenValues />
    </PreviewShell>
  );
}
