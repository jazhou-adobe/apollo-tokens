import type { ControllerSpec } from '../../spec-types';

// A controller's state machine drawn as SVG: states on an ellipse, the "from any state" transitions from a hub in the
// middle, the initial state entered from a filled dot. Edges between the same two states merge into one labelled arrow.
// The transition table beside it carries the same facts for assistive technology; the figure is named by its caption.
// The live demo's readout marks the current node by setting data-current on [data-state-node].

const WIDTH = 960;
// Above this many arrows the event names would collide; each arrow keeps its <title> and the table names every event.
const LABEL_LIMIT = 16;
const NODE_HEIGHT = 36;
const CHAR_WIDTH = 7.4;
const BEND = 22;
const ANY = '*';

type Point = { x: number; y: number };
type Node = Point & { id: string; halfWidth: number };

/** Where the ray from a node's centre towards `toward` leaves its box. */
function boxExit(node: Node, toward: Point, gap = 4): Point {
  const dx = toward.x - node.x;
  const dy = toward.y - node.y;
  const scale = Math.min(1, dx ? (node.halfWidth + gap) / Math.abs(dx) : Infinity, dy ? (NODE_HEIGHT / 2 + gap) / Math.abs(dy) : Infinity);
  return { x: node.x + dx * scale, y: node.y + dy * scale };
}

function label(events: string[]) {
  return events.length > 2 ? `${events.slice(0, 2).join(', ')} +${events.length - 2}` : events.join(', ');
}

export function StateDiagram({ controller, live }: { controller: ControllerSpec; live: boolean }) {
  const { states, transitions, initial, id } = controller;
  const hasAny = transitions.some((transition) => transition.from === ANY);
  const count = states.length;
  const radiusY = count <= 2 ? 0 : Math.max(90, Math.min(320, count * 30));
  const radiusX = WIDTH / 2 - 160;
  const centre = { x: WIDTH / 2, y: radiusY + 60 };
  const height = centre.y * 2;

  const nodes = new Map<string, Node>(
    states.map((state, index) => {
      const angle = count <= 2 ? (index === 0 ? Math.PI : 0) : -Math.PI / 2 + (index / count) * Math.PI * 2;
      const halfWidth = Math.max(44, (state.id.length * CHAR_WIDTH) / 2 + 14);
      return [state.id, { id: state.id, x: centre.x + Math.cos(angle) * radiusX, y: centre.y + Math.sin(angle) * radiusY, halfWidth }];
    }),
  );
  if (hasAny) nodes.set(ANY, { id: ANY, ...centre, halfWidth: 46 });

  const edges = new Map<string, { from: string; to: string; events: string[] }>();
  for (const transition of transitions) {
    const key = `${transition.from}→${transition.to}`;
    const edge = edges.get(key) ?? { from: transition.from, to: transition.to, events: [] };
    if (!edge.events.includes(transition.event)) edge.events.push(transition.event);
    edges.set(key, edge);
  }

  const showLabels = edges.size <= LABEL_LIMIT;
  const start = nodes.get(initial);
  const marker = `${id}-arrow`;

  return (
    <figure className="mn-preview-stack mn-spec-diagram-figure">
      <figcaption className="mn-preview-label">
        State diagram: {states.length} states, {transitions.length} transitions{live ? '; the live demo marks the current state' : ''}
        {showLabels ? '' : '. Hover an arrow for its events; the transition table lists them all'}
      </figcaption>
      <div className="mn-spec-diagram-scroll" role="region" aria-label={`${controller.name} state diagram`} tabIndex={0}>
        <svg className="mn-spec-diagram" viewBox={`0 0 ${WIDTH} ${height}`} role="img" aria-labelledby={`${id}-diagram-title`} data-machine={id}>
          <title id={`${id}-diagram-title`}>{`${controller.name}: ${states.length} states, ${transitions.length} transitions, starting in ${initial}.`}</title>
          <defs>
            <marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10Z" className="mn-spec-diagram__head" />
            </marker>
          </defs>
          {[...edges.values()].map((edge) => {
            const from = nodes.get(edge.from);
            const to = nodes.get(edge.to);
            if (!from || !to) return null;
            const text = label(edge.events);
            if (from === to) {
              const top = from.y - NODE_HEIGHT / 2;
              return (
                <g key={`${edge.from}-${edge.to}`} className="mn-spec-diagram__edge">
                  <title>{`${edge.from} on ${edge.events.join(', ')} stays in ${edge.to}`}</title>
                  <path
                    d={`M${from.x - 14} ${top}C${from.x - 34} ${top - 42} ${from.x + 34} ${top - 42} ${from.x + 14} ${top - 2}`}
                    markerEnd={`url(#${marker})`}
                  />
                  {showLabels ? (
                    <text x={from.x} y={top - 36} textAnchor="middle">
                      {text}
                    </text>
                  ) : null}
                </g>
              );
            }
            const a = boxExit(from, to);
            const b = boxExit(to, from);
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const length = Math.hypot(dx, dy) || 1;
            const control = { x: (a.x + b.x) / 2 - (dy / length) * BEND, y: (a.y + b.y) / 2 + (dx / length) * BEND };
            const mid = { x: 0.25 * a.x + 0.5 * control.x + 0.25 * b.x, y: 0.25 * a.y + 0.5 * control.y + 0.25 * b.y };
            return (
              <g key={`${edge.from}-${edge.to}`} className="mn-spec-diagram__edge" data-any={edge.from === ANY ? 'true' : undefined}>
                <title>{`${edge.from === ANY ? 'Any state' : edge.from} on ${edge.events.join(', ')} goes to ${edge.to}`}</title>
                <path d={`M${a.x} ${a.y}Q${control.x} ${control.y} ${b.x} ${b.y}`} markerEnd={`url(#${marker})`} />
                {showLabels ? (
                  <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="middle">
                    {text}
                  </text>
                ) : null}
              </g>
            );
          })}
          {start ? (
            <g className="mn-spec-diagram__start">
              <circle cx={start.x - start.halfWidth - 26} cy={start.y} r="5" />
              <path d={`M${start.x - start.halfWidth - 20} ${start.y}H${start.x - start.halfWidth - 3}`} markerEnd={`url(#${marker})`} />
            </g>
          ) : null}
          {[...nodes.values()].map((node) => (
            <g
              key={node.id}
              className="mn-spec-diagram__node"
              data-state-node={node.id === ANY ? undefined : node.id}
              data-any={node.id === ANY ? 'true' : undefined}
              data-initial={node.id === initial ? 'true' : undefined}
            >
              <rect x={node.x - node.halfWidth} y={node.y - NODE_HEIGHT / 2} width={node.halfWidth * 2} height={NODE_HEIGHT} rx="6" />
              <text x={node.x} y={node.y} textAnchor="middle" dominantBaseline="central">
                {node.id === ANY ? 'any state' : node.id}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </figure>
  );
}
