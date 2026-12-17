import answerWidgets from '../../../components/specs/answer-widgets.json';
import audioInputWidgets from '../../../components/specs/audio-input-widgets.json';
import containersAndPrimitives from '../../../components/specs/containers-and-primitives.json';
import dataDisplay from '../../../components/specs/data-display.json';
import inputs from '../../../components/specs/inputs.json';
import navigationAndChrome from '../../../components/specs/navigation-and-chrome.json';
import notationWidgets from '../../../components/specs/notation-widgets.json';
import overlays from '../../../components/specs/overlays.json';
import progressWidgets from '../../../components/specs/progress-widgets.json';
import teacherWidgets from '../../../components/specs/teacher-widgets.json';
import structuresJson from '../../../patterns/page-structures.json';
import tokens from '../../../tokens/tokens.json';
import type { ComponentSpec, ComponentSpecs, PageStructures } from '../../spec-types';

/*
 * The three reference routes render the machine-readable files directly, so a page and its JSON never disagree:
 *   /design/specs    → components/specs/*.json, one entry per file below, in the order of the components/*.md families
 *   /design/pages    → patterns/page-structures.json
 *   /design/behavior → components/controllers.json (imported by BehaviorSections.tsx)
 * JSON imports widen string unions, so each is asserted to its preview/spec-types.ts shape; the validator checks the values.
 */

/** One components/specs/<slug>.json file: the family doc it mirrors and its components. */
export type SpecFamily = { slug: string; doc: string; label: string; components: ComponentSpec[] };

// Labels follow the components/*.md titles; a file's own `family` string is not used for display.
const FAMILY_FILES: [string, string, ComponentSpecs][] = [
  ['containers-and-primitives', 'Containers and primitives', containersAndPrimitives as ComponentSpecs],
  ['inputs', 'Inputs', inputs as ComponentSpecs],
  ['navigation-and-chrome', 'Navigation and chrome', navigationAndChrome as ComponentSpecs],
  ['overlays', 'Overlays', overlays as ComponentSpecs],
  ['data-display', 'Data display', dataDisplay as ComponentSpecs],
  ['notation-widgets', 'Notation widgets', notationWidgets as ComponentSpecs],
  ['answer-widgets', 'Answer widgets', answerWidgets as ComponentSpecs],
  ['audio-input-widgets', 'Audio input widgets', audioInputWidgets as ComponentSpecs],
  ['progress-widgets', 'Progress widgets', progressWidgets as ComponentSpecs],
  ['teacher-widgets', 'Teacher widgets', teacherWidgets as ComponentSpecs],
];

export const SPEC_FAMILIES: SpecFamily[] = FAMILY_FILES.map(([slug, label, file]) => ({
  slug,
  doc: `components/${slug}.md`,
  label,
  components: file.components,
}));

export const ALL_SPECS: ComponentSpec[] = SPEC_FAMILIES.flatMap((family) => family.components);

export const SPEC_BY_ID = new Map(ALL_SPECS.map((spec) => [spec.id, spec]));

export const PAGE_STRUCTURES: PageStructures = structuresJson as PageStructures;

/** Semantic colour roles: their bindings get a live swatch beside the value. */
export const COLOUR_ROLES = new Set(Object.keys(tokens.semantic.color));
