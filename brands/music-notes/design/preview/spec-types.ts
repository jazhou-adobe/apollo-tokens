/*
 * Shared contract for the machine-readable references that sit beside the tokens:
 *   components/specs/*.json        → ComponentSpecs  (what each component is, every attribute, how tokens style each part)
 *   components/controllers.json    → Controllers     (what clicking, typing, playing, tapping and timers do: states, events, transitions)
 *   components/motion.json         → Motion          (how elements enter, leave and respond)
 *   patterns/page-structures.json  → PageStructures  (the regions every page shares, layouts, and page archetypes)
 * validation/validate-design-system.mjs checks every cross-reference between them, the component CSS, and the tokens.
 *
 * Ids: a component id is its root class without the `mn-` prefix (`.mn-keypad` → `keypad`). Controller, motion,
 * region, layout and archetype ids are kebab-case and unique within their file.
 */

// ---------- Component specs ----------

export type ComponentCategory =
  | 'container'
  | 'layout'
  | 'action'
  | 'input'
  | 'overlay'
  | 'feedback'
  | 'navigation'
  | 'content'
  | 'data'
  | 'notation'
  | 'answer'
  | 'audio'
  | 'progress'
  | 'teacher';

/** The six answer routes in the brief. */
export type AnswerInput = 'buttons' | 'keyboard' | 'piano' | 'midi' | 'mic' | 'tap';

export type AttributeType = 'enum' | 'boolean' | 'string' | 'number' | 'idref' | 'node' | 'list';

export type AttributeSpec = {
  /** API name an implementation exposes, e.g. "variant", "disabled", "clef". */
  name: string;
  type: AttributeType;
  /** Allowed values; required for "enum". */
  values?: string[];
  /** Default when omitted; an enum default must be one of `values`. */
  default?: string | number | boolean | null;
  required: boolean;
  /** How the attribute reaches the DOM: attribute, ARIA, class, data-state, text content, or child element. */
  dom: string;
  description: string;
  /** Constraints on content or combination, e.g. "Verb-first", "Requires describedBy when true". */
  rules?: string[];
};

/** `selector` uses classes styled in the component stylesheets (preview/music-notes-components.css, preview/domain/*.css). */
export type AnatomyPart = { part: string; selector: string; required: boolean; description: string };

/** One design decision: which token sets which CSS property on which part, optionally only in one variant or state. */
export type DesignBinding = {
  /** An AnatomyPart `part`. */
  part: string;
  property: string;
  /** A token name without the prefix, e.g. "surface-card", "staff-space", "radius-md" (→ --mn-<token>). */
  token: string;
  when?: string;
};

export type StateSpec = { id: string; trigger: string; visual: string; aria?: string };

export type ComponentSpec = {
  /** Root class without the `mn-` prefix; shared with controllers.json, motion.json and page-structures.json. */
  id: string;
  name: string;
  category: ComponentCategory;
  summary: string;
  /** Native element(s), e.g. "button | a". */
  element: string;
  /** Root class in the component stylesheets, without the dot. */
  className: string;
  /** The components/*.md family doc that defines it, e.g. "components/answer-widgets.md". */
  doc: string;
  anatomy: AnatomyPart[];
  attributes: AttributeSpec[];
  design: DesignBinding[];
  states: StateSpec[];
  /** How the Junior and Stand knobs change it; "No change" when they don't. */
  knobs: { junior: string; stand: string };
  /** Answer routes it accepts; present on every component that takes an answer. */
  inputs?: AnswerInput[];
  a11y: string[];
  usage: { do: string[]; dont: string[] };
  /** Controller ids from controllers.json that drive this component. */
  controllers: string[];
};

export type ComponentSpecs = { $description: string; family: string; components: ComponentSpec[] };

// ---------- Controllers ----------

export type ControllerState = { id: string; description: string; ui: string; aria?: string };

export type ControllerEvent = { id: string; trigger: string; description: string };

export type Transition = {
  /** A state id, or "*" for any state. */
  from: string;
  event: string;
  guard?: string;
  to: string;
  /** What changes: DOM, ARIA, visual state, data, focus. */
  effects: string[];
  /** Live-region text or "none". */
  announce?: string;
  /** Where focus goes, when it moves. */
  focus?: string;
};

export type ValidationRule = { id: string; appliesTo: string; check: string; message: string };

export type KeyBinding = { key: string; action: string };

export type ControllerSpec = {
  id: string;
  name: string;
  /** Component ids from components/specs/*.json. */
  appliesTo: string[];
  summary: string;
  states: ControllerState[];
  initial: string;
  events: ControllerEvent[];
  transitions: Transition[];
  validation?: ValidationRule[];
  keyboard?: KeyBinding[];
  /** Answer routes this controller listens to, for answer controllers. */
  inputs?: AnswerInput[];
  invariants: string[];
  /** Reference implementation, e.g. "preview/controllers/useTryQuestion.ts". */
  implementation?: string;
};

export type Controllers = { $description: string; principles: string[]; controllers: ControllerSpec[] };

// ---------- Motion ----------

export type MotionFrequency = 'constant' | 'frequent' | 'occasional' | 'rare';
export type MotionPurpose = 'feedback' | 'spatial' | 'state' | 'continuity' | 'explanation' | 'delight';

/** One motion pattern from components/motion.json. Duration and easing name primitive token keys, or "none". */
export type MotionPattern = {
  id: string;
  group: string;
  name: string;
  summary: string;
  /** Component ids from components/specs/*.json. */
  appliesTo: string[];
  /** Controller id from controllers.json whose state changes this motion follows. */
  controller?: string;
  trigger: string;
  frequency: MotionFrequency;
  purpose: MotionPurpose;
  properties: string[];
  /** primitive.motion key (--mn-motion-<key>) or "none". */
  duration: string;
  /** primitive.easing key (--mn-easing-<key>) or "none". */
  easing: string;
  enter: string;
  exit: string;
  interrupt: string;
  reducedMotion: string;
  accessibility: string;
  /** Recipe class in preview/music-notes-motion.css. */
  className: string;
};

export type Motion = {
  $description: string;
  principles: string[];
  budget: { id: MotionFrequency; label: string; frequency: string; rule: string; examples: string }[];
  purposes: { id: MotionPurpose; label: string; description: string }[];
  groups: { id: string; label: string; summary: string }[];
  patterns: MotionPattern[];
  never: { what: string; why: string }[];
};

// ---------- Page structures ----------

/** A region every page is built from (shell, header, feedback, body, tray, states). */
export type AnatomyRegion = {
  id: string;
  name: string;
  required: boolean;
  /** Class of the region's root in the component stylesheets, without the dot. */
  className: string;
  purpose: string;
  contains: string[];
  rules: string[];
};

export type PageLayout = { id: string; name: string; description: string; useWhen: string };

export type ArchetypeRegion = {
  /** An AnatomyRegion id. */
  region: string;
  contents: string;
  /** Component ids from components/specs/*.json. */
  components: string[];
};

/**
 * A structure that differs from its archetype in layout, regions, input route or state machine. It inherits every
 * archetype field it does not set. `regions` entries replace the archetype's entry for the same region (or add a region
 * the archetype lacks); `omitRegions` drops optional regions; every other field it sets replaces the archetype's value.
 */
export type PageVariant = {
  id: string;
  name: string;
  useWhen: string;
  /** What changes from the archetype, in words. */
  changes: string[];
  actors?: string[];
  /** A PageLayout id. */
  layout?: string;
  density?: PageArchetype['density'];
  knob?: 'junior' | 'stand';
  regions?: ArchetypeRegion[];
  /** Optional AnatomyRegion ids the variant leaves out. */
  omitRegions?: string[];
  primaryAction?: string;
  states?: string[];
  controllers?: string[];
  blueprints?: string[];
};

/** A cross-cutting page rule. `source` names the brief section, research finding or review item it comes from. */
export type PageConvention = { id: string; concern: string; rule: string; source: string };

export type PageArchetype = {
  id: string;
  name: string;
  purpose: string;
  /** learner, teacher, or system. */
  actors: string[];
  /** A PageLayout id. */
  layout: string;
  density: 'learner' | 'compact' | 'either';
  regions: ArchetypeRegion[];
  primaryAction: string;
  states: string[];
  /** Controller ids from controllers.json that run at page level. */
  controllers: string[];
  /** Blueprint headings in patterns/*-blueprints.md that are instances of this archetype. */
  blueprints: string[];
  variants?: PageVariant[];
};

export type PageStructures = {
  $description: string;
  commonality: string[];
  anatomy: AnatomyRegion[];
  layouts: PageLayout[];
  archetypes: PageArchetype[];
  conventions: PageConvention[];
};
