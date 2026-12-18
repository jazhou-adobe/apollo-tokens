import { withBase } from '../../paths';
import type { AnswerInput, AttributeSpec, ComponentCategory, ComponentSpec } from '../../spec-types';
import { Section } from '../primitives';
import { ALL_SPECS, COLOUR_ROLES, SPEC_FAMILIES, type SpecFamily } from './data';
import { CodeList, Facts, plural, SpecDetails, SpecDisclosure, SpecList, SpecTable } from './scaffold';

// /design/specs renders components/specs/*.json as-is: edit the JSON, not this file, to change a spec.

const CATEGORY_LABEL: Record<ComponentCategory, string> = {
  container: 'Container',
  layout: 'Layout',
  action: 'Action',
  input: 'Input',
  overlay: 'Overlay',
  feedback: 'Feedback',
  navigation: 'Navigation',
  content: 'Content',
  data: 'Data',
  notation: 'Notation',
  answer: 'Answer',
  audio: 'Audio input',
  progress: 'Progress',
  teacher: 'Teacher',
};

const INPUT_LABEL: Record<AnswerInput, string> = {
  buttons: 'On-screen buttons',
  keyboard: 'Computer keyboard',
  piano: 'On-screen piano',
  midi: 'MIDI keyboard',
  mic: 'Microphone',
  tap: 'Tap pad',
};

export const familyAnchor = (family: SpecFamily) => `family-${family.slug}`;

const FAMILY_OF = new Map(SPEC_FAMILIES.flatMap((family) => family.components.map((spec) => [spec.id, family] as const)));

/** The sidebar index: every family file, then every component in it. */
export const SPEC_SECTIONS = [
  { id: 'reading', label: 'Reading a spec' },
  { id: 'index', label: 'Index' },
  ...SPEC_FAMILIES.map((family) => ({
    id: familyAnchor(family),
    label: family.label,
    items: family.components.map((spec) => ({ id: spec.id, label: spec.name })),
  })),
];

function formatDefault(value: AttributeSpec['default']) {
  if (value === undefined) return '—';
  if (value === null) return 'null';
  return String(value);
}

function TokenCell({ token }: { token: string }) {
  return (
    <span className="mn-spec-token">
      {COLOUR_ROLES.has(token) ? <span className="mn-spec-chip" style={{ background: `var(--mn-${token})` }} aria-hidden="true" /> : null}
      <code>--mn-{token}</code>
    </span>
  );
}

function SpecArticle({ spec }: { spec: ComponentSpec }) {
  const titleId = `${spec.id}-title`;
  return (
    <article id={spec.id} className="mn-spec-article" aria-labelledby={titleId}>
      <header className="mn-preview-stack">
        <h3 id={titleId} className="mn-preview-heading-md">
          {spec.name}
        </h3>
        <p className="mn-preview-measure">{spec.summary}</p>
        <Facts
          items={[
            { term: 'Id', value: <code>{spec.id}</code> },
            { term: 'Category', value: CATEGORY_LABEL[spec.category] },
            { term: 'Element', value: <code>{spec.element}</code> },
            { term: 'Root class', value: <code>.{spec.className}</code> },
            { term: 'Defined in', value: <code>{spec.doc}</code> },
            {
              term: 'Controllers',
              value: spec.controllers.length ? <CodeList items={spec.controllers} href={(id) => withBase(`/design/behavior#${id}`)} /> : 'None: presentational',
            },
            { term: 'States', value: <CodeList items={spec.states.map((state) => state.id)} /> },
            ...(spec.inputs?.length ? [{ term: 'Answer routes', value: spec.inputs.map((input) => `${INPUT_LABEL[input]} (${input})`).join(', ') }] : []),
          ]}
        />
      </header>

      <div className="mn-preview-stack">
        <h4 className="mn-preview-label">Knobs</h4>
        <Facts
          items={[
            { term: 'Junior', value: spec.knobs.junior },
            { term: 'Stand', value: spec.knobs.stand },
          ]}
        />
      </div>

      <SpecDetails>
        <SpecDisclosure id={`${spec.id}-anatomy`} label="Anatomy" count={plural(spec.anatomy.length, 'part')}>
          <SpecTable
            caption={`${spec.name} anatomy (${spec.anatomy.length} parts)`}
            head={['Part', 'Selector', 'Required', 'Description']}
            rows={spec.anatomy.map((part) => [part.part, <code key="selector">{part.selector}</code>, part.required ? 'Yes' : 'No', part.description])}
          />
        </SpecDisclosure>
        <SpecDisclosure id={`${spec.id}-attributes`} label="Attributes" count={plural(spec.attributes.length, 'attribute')}>
          <SpecTable
            caption={`${spec.name} attributes (${spec.attributes.length})`}
            wide
            head={['Attribute', 'Type', 'Values', 'Default', 'Required', 'DOM', 'Notes']}
            rows={spec.attributes.map((attribute) => [
              <code key="name">{attribute.name}</code>,
              attribute.type,
              attribute.values?.length ? <code key="values">{attribute.values.join(' | ')}</code> : '—',
              <code key="default">{formatDefault(attribute.default)}</code>,
              attribute.required ? 'Yes' : 'No',
              attribute.dom,
              <div key="notes" className="mn-spec-cell">
                <p>{attribute.description}</p>
                {attribute.rules?.length ? <SpecList items={attribute.rules} /> : null}
              </div>,
            ])}
          />
        </SpecDisclosure>
        <SpecDisclosure id={`${spec.id}-bindings`} label="Design bindings" count={plural(spec.design.length, 'token binding')}>
          <SpecTable
            caption={`${spec.name} token bindings (${spec.design.length})`}
            wide
            head={['Part', 'Property', 'Token', 'Value now', 'When']}
            rows={spec.design.map((binding) => [
              binding.part,
              <code key="property">{binding.property}</code>,
              <TokenCell key="token" token={binding.token} />,
              <code key="value" className="mn-spec-value" data-live-token={binding.token} />,
              binding.when ?? 'always',
            ])}
          />
        </SpecDisclosure>
        <SpecDisclosure id={`${spec.id}-states`} label="States" count={plural(spec.states.length, 'state')}>
          <SpecTable
            caption={`${spec.name} states (${spec.states.length})`}
            head={['State', 'Trigger', 'Visual (with the non-colour cue)', 'ARIA']}
            rows={spec.states.map((state) => [<code key="id">{state.id}</code>, state.trigger, state.visual, state.aria ?? '—'])}
          />
        </SpecDisclosure>
        <SpecDisclosure id={`${spec.id}-a11y`} label="Accessibility" count={plural(spec.a11y.length, 'rule')}>
          <SpecList items={spec.a11y} />
        </SpecDisclosure>
        <SpecDisclosure id={`${spec.id}-usage`} label="Do and don’t" count={`${spec.usage.do.length} do · ${spec.usage.dont.length} don’t`}>
          <div className="mn-spec-columns">
            <div className="mn-preview-stack">
              <h4 className="mn-preview-label">Do</h4>
              <SpecList items={spec.usage.do} />
            </div>
            <div className="mn-preview-stack">
              <h4 className="mn-preview-label">Don&apos;t</h4>
              <SpecList items={spec.usage.dont} />
            </div>
          </div>
        </SpecDisclosure>
      </SpecDetails>
    </article>
  );
}

export function SpecFamilySection({ family }: { family: SpecFamily }) {
  const id = familyAnchor(family);
  return (
    <Section
      id={id}
      title={family.label}
      lead={
        <>
          {family.components.length} components from <code>{family.doc}</code>, specified in <code>components/specs/{family.slug}.json</code>.
        </>
      }
    >
      {family.components.map((spec) => (
        <SpecArticle key={spec.id} spec={spec} />
      ))}
    </Section>
  );
}

/** One line per component with its key facts; names link to the full spec. */
export function SpecIndexSection() {
  return (
    <Section
      id="index"
      title="Index"
      lead={`All ${ALL_SPECS.length} components, one line each. A name opens the full spec; its anatomy, attributes, design bindings, states, accessibility and usage are folded and open on demand or by link (#<id>-anatomy, -attributes, -bindings, -states, -a11y, -usage).`}
    >
      <SpecTable
        caption={`All ${ALL_SPECS.length} components`}
        wide
        head={['Component', 'Family', 'Category', 'Element', 'Controllers', 'Size']}
        rows={ALL_SPECS.map((spec) => {
          const family = FAMILY_OF.get(spec.id);
          return [
            <a key="name" className="mn-link" href={`#${spec.id}`}>
              {spec.name}
            </a>,
            family ? (
              <a key="family" className="mn-link" href={`#${familyAnchor(family)}`}>
                {family.label}
              </a>
            ) : (
              '—'
            ),
            CATEGORY_LABEL[spec.category],
            <code key="element">{spec.element}</code>,
            spec.controllers.length ? <CodeList key="controllers" items={spec.controllers} href={(id) => withBase(`/design/behavior#${id}`)} /> : '—',
            `${plural(spec.anatomy.length, 'part')} · ${plural(spec.attributes.length, 'attribute')} · ${plural(spec.design.length, 'binding')} · ${plural(spec.states.length, 'state')}`,
          ];
        })}
      />
    </Section>
  );
}

export function ReadingSection() {
  return (
    <Section id="reading" title="Reading a spec" lead="Every spec has the same blocks, in the same order. The summary, facts (with its states and answer routes) and knobs are always shown; the tables, accessibility notes and usage rules are folded below them.">
      <dl className="mn-spec-facts mn-preview-measure" data-stacked="true">
        <div>
          <dt>Anatomy</dt>
          <dd>Each part, the selector that styles it in the component stylesheets, and whether it is always present.</dd>
        </div>
        <div>
          <dt>Attributes</dt>
          <dd>
            The whole configurable surface. The DOM column says how each one reaches the markup: an attribute, ARIA, a data attribute, text, or a child element.
          </dd>
        </div>
        <div>
          <dt>Design bindings</dt>
          <dd>
            One row per visual property of each part and the token behind it. <em>Value now</em> is what the token computes to in the theme, colour option, knob
            and density chosen in the sidebar; colour roles show a swatch. <em>When</em> narrows a row to a variant, a state, a knob or reduced motion.
          </dd>
        </div>
        <div>
          <dt>States</dt>
          <dd>What triggers each state, what changes on screen besides colour, and the ARIA that carries it.</dd>
        </div>
        <div>
          <dt>Knobs and answer routes</dt>
          <dd>How Junior and Stand change the component, and which of the six answer routes it accepts.</dd>
        </div>
        <div>
          <dt>Controllers</dt>
          <dd>
            Links to the state machines on{' '}
            <a className="mn-link" href={withBase('/design/behavior')}>
              Controller logic
            </a>
            : what clicking, typing, playing, tapping and timers do.
          </dd>
        </div>
      </dl>
    </Section>
  );
}
