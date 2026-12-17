'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { useLandmarkLabel } from '../landmark-scope';
import { StateShape, type StateShapeName } from './shapes';
import { EMBLEMS, type SkillNode } from './fixtures';

// Skill map (components/progress-widgets.md): a list of groups, never a free graph and never locked. Keyboard follows a
// roving tab stop per group: arrows move within a group, Home/End jump, Tab moves between groups.

const SHAPE: Record<SkillNode['state'], StateShapeName> = {
  'not-started': 'outline',
  'in-progress': 'half',
  secure: 'filled-check',
  'needs-review': 'arrow',
  current: 'here',
};

function SkillGroup({ id, title, nodes, headingLevel, href }: { id: string; title: string; nodes: SkillNode[]; headingLevel: 'h3' | 'h4'; href: string }) {
  const H = headingLevel;
  const initial = Math.max(
    0,
    nodes.findIndex((node) => node.state === 'current'),
  );
  const [active, setActive] = useState(initial);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const label = useLandmarkLabel(`${id}-title`, title);

  function onKeyDown(event: KeyboardEvent<HTMLOListElement>) {
    const last = nodes.length - 1;
    const next =
      event.key === 'ArrowDown' || event.key === 'ArrowRight'
        ? Math.min(last, active + 1)
        : event.key === 'ArrowUp' || event.key === 'ArrowLeft'
          ? Math.max(0, active - 1)
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    links.current[next]?.focus();
  }

  return (
    <section className="mn-skill-map__group" {...label}>
      <H id={`${id}-title`} data-part="title">
        {title}
      </H>
      <ol onKeyDown={onKeyDown}>
        {nodes.map((node, index) => (
          <li key={node.id}>
            <a
              ref={(element) => {
                links.current[index] = element;
              }}
              className="mn-skill-map__node"
              data-state={node.state}
              href={href}
              tabIndex={index === active ? 0 : -1}
              aria-current={node.state === 'current' ? 'step' : undefined}
              onFocus={() => setActive(index)}
            >
              <span data-part="emblem" aria-hidden="true">
                {EMBLEMS[node.emblem]}
              </span>
              <span data-part="name">{node.name}</span>
              <span className="mn-skill-map__status">
                <StateShape shape={SHAPE[node.state]} />
                <span>{node.status}</span>
              </span>
              {node.suggested ? (
                <span data-part="suggested">
                  <StateShape shape="arrow" /> Suggested next
                </span>
              ) : null}
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function SkillMap({ groups, headingLevel = 'h3', href = '#bp-trainer-start', label = 'Skill map' }: { groups: { id: string; title: string; nodes: SkillNode[] }[]; headingLevel?: 'h3' | 'h4'; href?: string; label?: string }) {
  return (
    <div className="mn-skill-map" role="group" aria-label={label}>
      {groups.map((group) => (
        <SkillGroup key={group.id} {...group} id={`${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${group.id}`} headingLevel={headingLevel} href={href} />
      ))}
    </div>
  );
}
