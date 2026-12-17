import { withBase } from '../../paths';
import type { AnswerInput, AttributeSpec, ComponentCategory, ComponentSpec } from '../../spec-types';
import { Section } from '../primitives';
import { COLOUR_ROLES, SPEC_FAMILIES, type SpecFamily } from './data';
import { CodeList, Facts, SpecList, SpecTable } from './scaffold';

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

/** The sidebar index: every family file, then every component in it. */
export const SPEC_SECTIONS = [
  { id: 'reading', label: 'Reading a spec' },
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
          ]}
        />
      </header>

      <div className="mn-preview-stack">
        <h4 className="mn-preview-label">Anatomy</h4>
        <SpecTable
          caption={`${spec.name} anatomy (${spec.anatomy.length} parts)`}
          head={['Part', 'Selector', 'Required', 'Description']}
          rows={spec.anatomy.map((part) => [part.part, <code key="selector">{part.selector}</code>, part.required ? 'Yes' : 'No', part.description])}
        />
      </div>

      <div className="mn-preview-stack">
        <h4 className="mn-preview-label">Attributes</h4>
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
      </div>

      <div className="mn-preview-stack">
        <h4 className="mn-preview-label">Design bindings</h4>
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
      </div>

      <div className="mn-preview-stack">
        <h4 className="mn-preview-label">States</h4>
        <SpecTable
          caption={`${spec.name} states (${spec.states.length})`}
          head={['State', 'Trigger', 'Visual (with the non-colour cue)', 'ARIA']}
          rows={spec.states.map((state) => [<code key="id">{state.id}</code>, state.trigger, state.visual, state.aria ?? '—'])}
        />
      </div>

      <div className="mn-spec-columns">
        <div className="mn-preview-stack">
          <h4 className="mn-preview-label">Knobs</h4>
          <Facts
            items={[
              { term: 'Junior', value: spec.knobs.junior },
              { term: 'Stand', value: spec.knobs.stand },
            ]}
          />
        </div>
        {spec.inputs?.length ? (
          <div className="mn-preview-stack">
            <h4 className="mn-preview-label">Answer routes</h4>
            <SpecList items={spec.inputs.map((input) => `${INPUT_LABEL[input]} (${input})`)} />
          </div>
        ) : null}
        <div className="mn-preview-stack">
          <h4 className="mn-preview-label">Accessibility</h4>
          <SpecList items={spec.a11y} />
        </div>
        <div className="mn-preview-stack">
          <h4 className="mn-preview-label">Do</h4>
          <SpecList items={spec.usage.do} />
        </div>
        <div className="mn-preview-stack">
          <h4 className="mn-preview-label">Don&apos;t</h4>
          <SpecList items={spec.usage.dont} />
        </div>
      </div>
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
      <nav aria-label={`${family.label} components`}>
        <ul className="mn-spec-index">
          {family.components.map((spec) => (
            <li key={spec.id}>
              <a href={`#${spec.id}`}>{spec.name}</a>
            </li>
          ))}
        </ul>
      </nav>
      {family.components.map((spec) => (
        <SpecArticle key={spec.id} spec={spec} />
      ))}
    </Section>
  );
}

export function ReadingSection() {
  return (
    <Section id="reading" title="Reading a spec" lead="Every spec has the same blocks, in the same order.">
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
