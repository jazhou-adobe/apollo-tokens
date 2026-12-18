import type { Metadata } from 'next';
import { PreviewShell } from '../../../preview/components/PreviewShell';
import { PAGE_STRUCTURES } from '../../../preview/components/specs/data';
import {
  ArchetypeArticles,
  ArchetypesSection,
  CommonalitySection,
  ConventionsSection,
  LayoutsSection,
  PAGE_SECTIONS,
} from '../../../preview/components/specs/PageStructureSections';
import { RouteHeader } from '../../../preview/components/specs/scaffold';

export const metadata: Metadata = { title: 'Page structures · Music Notes Design System' };

// Static route: renders patterns/page-structures.json; no auth, database, cookies, server actions, or APIs.
export const dynamic = 'force-static';

const VARIANT_COUNT = PAGE_STRUCTURES.archetypes.reduce((count, archetype) => count + (archetype.variants?.length ?? 0), 0);

export default function PageStructuresPage() {
  return (
    <PreviewShell current="/design/pages" sections={PAGE_SECTIONS}>
      <RouteHeader title="Page structures" folds>
        The anatomy every Music Notes page shares, the {PAGE_STRUCTURES.layouts.length} body layouts, the {PAGE_STRUCTURES.archetypes.length} page archetypes
        built from them with their {VARIANT_COUNT} variants, and the {PAGE_STRUCTURES.conventions.length} conventions every page follows. Source:{' '}
        <code>patterns/page-structures.json</code>. Component names link to their specs; controllers link to their logic. Archetypes at a glance is the
        index; each archetype folds its regions and wireframe, and each variant its resolved structure, behind their own links.
      </RouteHeader>
      <CommonalitySection />
      <LayoutsSection />
      <ArchetypesSection />
      <ArchetypeArticles />
      <ConventionsSection />
    </PreviewShell>
  );
}
