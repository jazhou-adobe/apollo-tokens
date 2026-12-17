import controllersJson from '../../../components/controllers.json';
import { withBase } from '../../paths';
import type { Controllers, ControllerSpec } from '../../spec-types';
import { Section } from '../primitives';
import { BEHAVIOR_DEMOS } from './behavior-demos';
import { SPEC_BY_ID } from './data';
import { CodeList, Facts, SpecList, SpecTable } from './scaffold';
import { StateDiagram } from './StateDiagram';

// /design/behavior renders every table from components/controllers.json, so the page and the file cannot disagree.
// Only the live demos are hand-written; each runs a reference hook from preview/controllers/ and reports its state id.
const CONTROLLERS = controllersJson as Controllers;

export const BEHAVIOR_SECTIONS = [
  { id: 'principles', label: 'Principles' },
  { id: 'controllers', label: 'Controllers', items: CONTROLLERS.controllers.map((controller) => ({ id: controller.id, label: controller.name })) },
];

function ControllerArticle({ controller }: { controller: ControllerSpec }) {
  const titleId = `${controller.id}-title`;
  const demo = BEHAVIOR_DEMOS[controller.id];
  return (
    <article id={controller.id} className="mn-spec-article" aria-labelledby={titleId}>
      <header className="mn-preview-stack">
        <h3 id={titleId} className="mn-preview-heading-lg">
          {controller.name}
        </h3>
        <p className="mn-preview-body-lg mn-preview-measure">{controller.summary}</p>
        <Facts
          items={[
            { term: 'Id', value: <code>{controller.id}</code> },
            { term: 'Initial state', value: <code>{controller.initial}</code> },
            {
              term: 'Applies to',
              value: <CodeList items={controller.appliesTo} href={(id) => withBase(`/design/specs#${id}`)} />,
            },
            ...(controller.inputs?.length ? [{ term: 'Answer routes', value: <CodeList items={controller.inputs} /> }] : []),
            {
              term: 'Reference implementation',
              value: controller.implementation ? <code>{controller.implementation}</code> : 'None yet: the tables are the contract',
            },
          ]}
        />
      </header>

      <div className="mn-spec-behavior">
        <StateDiagram controller={controller} live={Boolean(demo)} />
        <div className="mn-preview-stack">
          <h4 className="mn-preview-label">Live demo</h4>
          {demo ? (
            <div className="mn-spec-demo">
              <p className="mn-preview-caption">{demo.intro}</p>
              {demo.node}
            </div>
          ) : (
            <div className="mn-spec-demo">
              <p className="mn-preview-caption">
                No live demo on this page: the tables below are the contract
                {controller.appliesTo[0] ? (
                  <>
                    , and the components it drives are specified under{' '}
                    <a className="mn-link" href={withBase(`/design/specs#${controller.appliesTo[0]}`)}>
                      {SPEC_BY_ID.get(controller.appliesTo[0])?.name ?? controller.appliesTo[0]}
                    </a>
                  </>
                ) : null}
                .
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mn-preview-stack">
        <h4 className="mn-preview-label">States</h4>
        <SpecTable
          caption={`${controller.name} states (initial: ${controller.initial})`}
          head={['State', 'Meaning', 'UI', 'ARIA']}
          rows={controller.states.map((state) => [<code key="id">{state.id}</code>, state.description, state.ui, state.aria ?? '—'])}
        />
      </div>

      <div className="mn-preview-stack">
        <h4 className="mn-preview-label">Events</h4>
        <SpecTable
          caption={`${controller.name} events`}
          head={['Event', 'Trigger', 'Meaning']}
          rows={controller.events.map((event) => [<code key="id">{event.id}</code>, event.trigger, event.description])}
        />
      </div>

      <div className="mn-preview-stack">
        <h4 className="mn-preview-label">Transitions</h4>
        <SpecTable
          caption={`${controller.name} transitions (${controller.transitions.length})`}
          wide
          head={['From', 'Event', 'Guard', 'To', 'Effects', 'Announce', 'Focus']}
          rows={controller.transitions.map((transition) => [
            <code key="from">{transition.from === '*' ? '* (any)' : transition.from}</code>,
            <code key="event">{transition.event}</code>,
            transition.guard ?? '—',
            <code key="to">{transition.to}</code>,
            <SpecList key="effects" items={transition.effects} />,
            transition.announce ?? '—',
            transition.focus ?? 'Does not move',
          ])}
        />
      </div>

      {controller.validation?.length ? (
        <div className="mn-preview-stack">
          <h4 className="mn-preview-label">Validation rules</h4>
          <SpecTable
            caption={`${controller.name} validation rules`}
            head={['Rule', 'Applies to', 'Check', 'Message']}
            rows={controller.validation.map((rule) => [<code key="id">{rule.id}</code>, rule.appliesTo, rule.check, rule.message])}
          />
        </div>
      ) : null}

      {controller.keyboard?.length ? (
        <div className="mn-preview-stack">
          <h4 className="mn-preview-label">Keyboard</h4>
          <SpecTable
            caption={`${controller.name} keyboard`}
            head={['Key', 'Action']}
            rows={controller.keyboard.map((binding) => [
              <kbd key="key" className="mn-kbd">
                {binding.key}
              </kbd>,
              binding.action,
            ])}
          />
        </div>
      ) : null}

      <div className="mn-preview-stack">
        <h4 className="mn-preview-label">Invariants</h4>
        <SpecList items={controller.invariants} />
      </div>
    </article>
  );
}

export function PrinciplesSection() {
  return (
    <Section id="principles" title="Principles" lead="These rules apply to every controller and win over any local shortcut.">
      <ol className="mn-spec-list mn-preview-measure">
        {CONTROLLERS.principles.map((principle) => {
          // Principles read "Lead: detail"; the lead is bolded so the list scans.
          const split = principle.indexOf(': ');
          return split > 0 && split < 48 ? (
            <li key={principle}>
              <strong>{principle.slice(0, split)}.</strong> {principle.slice(split + 2)}
            </li>
          ) : (
            <li key={principle}>{principle}</li>
          );
        })}
      </ol>
    </Section>
  );
}

export function ControllerSections() {
  return (
    <Section
      id="controllers"
      title="Controllers"
      lead={`${CONTROLLERS.controllers.length} state machines: what clicking, typing, playing, tapping and timers do. Each lists its states with their UI and ARIA, its events, every transition with the announcement and focus move, its keyboard and its invariants.`}
    >
      {CONTROLLERS.controllers.map((controller) => (
        <ControllerArticle key={controller.id} controller={controller} />
      ))}
    </Section>
  );
}
