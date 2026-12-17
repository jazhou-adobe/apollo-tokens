import type { ReactNode } from 'react';
import motionJson from '../../../components/motion.json';
import tokens from '../../../tokens/tokens.json';
import { withBase } from '../../paths';
import type { Motion, MotionPattern } from '../../spec-types';
import { MotionTracks } from '../MotionDemos';
import { Section } from '../primitives';
import { CodeList, Facts, SpecTable } from '../specs/scaffold';
import { DEMOS } from './catalogue';

// /design/motion renders every table and spec from components/motion.json, so the page and the machine-readable
// catalogue can never disagree. Only the live demos (./catalogue) are hand-written, one per pattern id.

const MOTION: Motion = motionJson as Motion;

type TokenEntry = { $value: string | number | number[]; $description?: string };
const DURATIONS: Record<string, TokenEntry> = tokens.primitive.motion;
const EASINGS: Record<string, TokenEntry> = tokens.primitive.easing;
const COMPONENT_TOKENS: Record<string, TokenEntry> = tokens.component;
const TRAVEL = ['press-scale', 'enter-scale', 'enter-offset'].map((key) => [key, COMPONENT_TOKENS[key]] as const);

const PURPOSE = new Map(MOTION.purposes.map((purpose) => [purpose.id, purpose.label]));
const TIER = new Map(MOTION.budget.map((tier) => [tier.id, tier.label]));

export const MOTION_SECTIONS = [
  { id: 'motion-principles', label: 'Principles' },
  { id: 'motion-budget', label: 'Motion budget' },
  { id: 'motion-tokens', label: 'Motion tokens' },
  ...MOTION.groups.map((group) => ({
    id: `motion-${group.id}`,
    label: group.label,
    items: MOTION.patterns.filter((pattern) => pattern.group === group.id).map((pattern) => ({ id: `motion-${pattern.id}`, label: pattern.name })),
  })),
  { id: 'motion-never', label: 'What never moves' },
];

export const MOTION_COUNTS = { patterns: MOTION.patterns.length, groups: MOTION.groups.length };

export function MotionPrinciplesSection() {
  return (
    <Section id="motion-principles" title="Principles" lead="These rules apply to every pattern and win over any local flourish.">
      <ol className="mn-spec-list">
        {MOTION.principles.map((principle) => {
          const split = principle.indexOf(': ');
          return (
            <li key={principle}>
              <strong>{principle.slice(0, split)}.</strong> {principle.slice(split + 2)}
            </li>
          );
        })}
      </ol>
    </Section>
  );
}

export function MotionBudgetSection() {
  return (
    <Section
      id="motion-budget"
      title="Motion budget"
      lead="Decide whether something moves before deciding how: find how often it happens, then name its job. If the tier does not allow it or no job fits, it does not move."
    >
      <SpecTable caption="Frequency tiers and what each may move" head={['Tier', 'How often', 'Rule', 'Examples']} rows={MOTION.budget.map((tier) => [tier.label, tier.frequency, tier.rule, tier.examples])} />
      <SpecTable caption="Purposes: every pattern names one" head={['Purpose', 'Job']} rows={MOTION.purposes.map((purpose) => [purpose.label, purpose.description])} />
    </Section>
  );
}

export function MotionTokensSection() {
  const durations = Object.fromEntries(Object.entries(DURATIONS).map(([key, token]) => [key, String(token.$value)]));
  return (
    <Section
      id="motion-tokens"
      title="Motion tokens"
      lead="Every duration collapses to a single millisecond under reduced motion. Worlds cannot override any of them, so every theme moves the same way."
    >
      <MotionTracks durations={durations} />
      <SpecTable caption="Durations" head={['Token', 'Value', 'Use']} rows={Object.entries(DURATIONS).map(([key, token]) => [<code key="t">--mn-motion-{key}</code>, String(token.$value), token.$description ?? ''])} />
      <SpecTable
        caption="Easing curves"
        head={['Token', 'Value', 'Use']}
        rows={Object.entries(EASINGS).map(([key, token]) => [
          <code key="t">--mn-easing-{key}</code>,
          Array.isArray(token.$value) ? `cubic-bezier(${token.$value.join(', ')})` : String(token.$value),
          token.$description ?? '',
        ])}
      />
      <SpecTable caption="Travel and scale" head={['Token', 'Value', 'Use']} rows={TRAVEL.map(([key, token]) => [<code key="t">--mn-{key}</code>, String(token?.$value ?? ''), token?.$description ?? ''])} />
    </Section>
  );
}

function tokenName(prefix: string, key: string, none: string): ReactNode {
  return key === 'none' ? none : <code>{`--mn-${prefix}-${key}`}</code>;
}

function PatternArticle({ pattern }: { pattern: MotionPattern }) {
  const titleId = `motion-${pattern.id}-title`;
  const demo = DEMOS[pattern.id];
  return (
    <article id={`motion-${pattern.id}`} className="mn-mdemo-pattern" aria-labelledby={titleId}>
      <header className="mn-preview-stack" data-gap="tight">
        <h3 id={titleId} className="mn-preview-heading-md">
          {pattern.name}
        </h3>
        <p className="mn-preview-measure">{pattern.summary}</p>
        <ul className="mn-mdemo-facts" aria-label={`${pattern.name} at a glance`}>
          <li className="mn-badge">{PURPOSE.get(pattern.purpose)}</li>
          <li className="mn-badge">{TIER.get(pattern.frequency)}</li>
          <li className="mn-badge">{tokenName('motion', pattern.duration, 'No duration')}</li>
          <li className="mn-badge">{tokenName('easing', pattern.easing, 'No curve')}</li>
        </ul>
      </header>
      <div className="mn-mdemo-layout">
        <div className="mn-mdemo-stage" role="group" aria-label={`${pattern.name} demo`}>
          <p className="mn-mdemo-stage__intro">{demo?.intro ?? 'No demo yet.'}</p>
          {demo?.node}
        </div>
        <Facts
          items={[
            { term: 'Trigger', value: pattern.trigger },
            { term: 'Enter', value: pattern.enter },
            { term: 'Exit', value: pattern.exit },
            { term: 'Interruption', value: pattern.interrupt },
            { term: 'Reduced motion', value: pattern.reducedMotion },
            { term: 'Accessibility', value: pattern.accessibility },
            { term: 'Animates', value: <CodeList items={pattern.properties} /> },
            { term: 'Recipe', value: <code>.{pattern.className}</code> },
            { term: 'Applies to', value: <CodeList items={pattern.appliesTo} href={(id) => withBase(`/design/specs#${id}`)} /> },
            {
              term: 'Controller',
              value: pattern.controller ? <CodeList items={[pattern.controller]} href={(id) => withBase(`/design/behavior#${id}`)} /> : <span className="mn-preview-caption">None</span>,
            },
          ]}
        />
      </div>
    </article>
  );
}

export function MotionGroupSections() {
  return (
    <>
      {MOTION.groups.map((group) => (
        <Section key={group.id} id={`motion-${group.id}`} title={group.label} lead={group.summary}>
          <div className="mn-mdemo-group">
            {MOTION.patterns
              .filter((pattern) => pattern.group === group.id)
              .map((pattern) => (
                <PatternArticle key={pattern.id} pattern={pattern} />
              ))}
          </div>
        </Section>
      ))}
    </>
  );
}

export function MotionNeverSection() {
  return (
    <Section id="motion-never" title="What never moves" lead="Leaving these still is a design decision, not a gap.">
      <SpecTable caption="Changes that stay instant" head={['What', 'Why']} rows={MOTION.never.map((entry) => [entry.what, entry.why])} />
    </Section>
  );
}
