import type { Metadata } from 'next';
import { PreviewShell } from '../../../preview/components/PreviewShell';
import { BEHAVIOR_SECTIONS, ControllerIndexSection, ControllerSections, PrinciplesSection } from '../../../preview/components/specs/BehaviorSections';
import { RouteHeader } from '../../../preview/components/specs/scaffold';

export const metadata: Metadata = { title: 'Controller logic · Music Notes Design System' };

// Static route: tables come from components/controllers.json; demos run the reference hooks on illustrative data.
export const dynamic = 'force-static';

export default function BehaviorPage() {
  return (
    <PreviewShell current="/design/behavior" sections={BEHAVIOR_SECTIONS}>
      <RouteHeader title="Controller logic" folds>
        What every Music Notes element does when a learner clicks, types, plays a key, sings into the microphone, taps a rhythm or waits on a timer. Each
        controller is a state machine read from <code>components/controllers.json</code>: its states with their UI and ARIA, its events, every transition with
        the announcement and the focus move, its keyboard and invariants, a diagram, and a live demo whose readout follows the real state. Start at the index;
        each controller shows its summary, implementation, keyboard and demo, and folds its invariants, diagram and tables behind their own links.
      </RouteHeader>
      <PrinciplesSection />
      <ControllerIndexSection />
      <ControllerSections />
    </PreviewShell>
  );
}
