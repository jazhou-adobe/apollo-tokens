import type { CSSProperties, ReactNode } from 'react';
import tokens from '../../tokens/tokens.json';
import { ContrastGates, RoleSwatches, type GatePair, type RoleSwatch } from './ContrastSwatches';
import { NotationSample } from './NotationSample';
import { Button, SubSection } from './primitives';

// Foundations of the /design page, read straight from tokens/tokens.json so the preview can never drift from it.

type Described = { $value: unknown; $description: string };
const colour = tokens.semantic.color as Record<string, Described>;
const role = (name: string): RoleSwatch => ({ role: name, description: colour[name]?.$description ?? '' });
type Dimension = { $value: string | number };
const component: Record<string, Dimension> = tokens.component;
const density: Record<string, Dimension> = tokens.density;
const knobs = tokens.knobs as unknown as Record<string, { overrides: Record<string, Dimension> }>;
const pairOf = (name: string) => [name, `${name}-foreground`];

const ROLE_GROUPS: { label: string; roles: RoleSwatch[] }[] = [
  {
    label: 'The three proof inks and the reading plate',
    roles: ['foreground', 'score', 'score-foreground', 'staff-line', 'cursor', 'cursor-foreground', 'highlight', 'highlight-foreground'].map(role),
  },
  { label: 'Answers, input and celebration', roles: [...pairOf('correct'), ...pairOf('incorrect'), ...pairOf('listening'), ...pairOf('milestone')].map(role) },
  { label: 'Piano keys', roles: [...pairOf('key-white'), ...pairOf('key-black')].map(role) },
  {
    label: 'Proof stock: page and surfaces',
    roles: ['background', ...pairOf('surface-card'), ...pairOf('surface-panel'), ...pairOf('surface-shelf'), ...pairOf('surface-tray')].map(role),
  },
  {
    label: 'Actions and system',
    roles: [...pairOf('primary'), ...pairOf('secondary'), ...pairOf('muted'), ...pairOf('accent'), ...pairOf('destructive'), 'border', 'input', 'ring'].map(role),
  },
  { label: 'Status', roles: [...pairOf('success'), ...pairOf('warning'), ...pairOf('info')].map(role) },
  { label: 'Utility and charts', roles: ['shadow', 'scrim', 'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5'].map(role) },
];

// Every gate the validator measures: each <role>/<role>-foreground pair, foreground on background, and the documented
// pairs in tokens.json → contrast.
function gatePairs(): GatePair[] {
  const seen = new Set<string>();
  const pairs: GatePair[] = [];
  const add = (foreground: string, background: string, kind: GatePair['kind'], minimum: number) => {
    const key = `${kind}:${foreground}/${background}`;
    if (seen.has(key)) return;
    seen.add(key);
    pairs.push({ foreground, background, kind, minimum });
  };
  const { text, notation, nonText } = tokens.contrast;
  add('foreground', 'background', 'text', text.minimum);
  for (const name of Object.keys(colour)) if (colour[`${name}-foreground`]) add(`${name}-foreground`, name, 'text', text.minimum);
  for (const [foreground, background] of text.pairs) add(foreground, background, 'text', text.minimum);
  for (const [foreground, background] of notation.pairs) add(foreground, background, 'notation', notation.minimum);
  for (const [foreground, background] of nonText.pairs) add(foreground, background, 'non-text', nonText.minimum);
  return pairs;
}

const INKS = [
  { role: 'foreground', name: 'Key black', job: 'Notation and type.', never: 'Lightened to grey for style on a reading plate.' },
  { role: 'cursor', name: 'Cyan', job: 'Where the learner is now: the current note, bar, beat or Question.', never: 'A link, a primary fill, “correct”, or keyboard focus.' },
  { role: 'highlight', name: 'Yellow', job: 'The teacher’s highlighter: look at this, fix this. Always under an ink mark.', never: 'A line, an underline, a warning or the only signal.' },
];

export function ColourRoles() {
  return (
    <SubSection id="colour-roles" title="Three inks, one job each" note="Every swatch reads the painted theme. Switch theme or colour option in the sidebar and the values follow.">
      <ul className="mn-preview-inks">
        {INKS.map((ink) => (
          <li key={ink.role} className="mn-preview-ink">
            <span className="mn-preview-ink__chip" data-role={ink.role} aria-hidden="true" />
            <div className="mn-preview-stack" data-gap="tight">
              <h4 className="mn-preview-heading-md">{ink.name}</h4>
              <code>--mn-{ink.role}</code>
              <p>{ink.job}</p>
              <p className="mn-preview-caption">Never: {ink.never}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mn-preview-plate-demo">
        <div className="mn-preview-plate">
          <NotationSample
            label="Treble staff in four-four time: E, G, B with the cyan cursor around it, and D highlighted in yellow."
            notes={[{ step: 0 }, { step: 2 }, { step: 4, state: 'cursor' }, { step: 6, state: 'highlight' }]}
          />
        </div>
        <ul className="mn-preview-plate-key">
          <li>
            <span className="mn-preview-plate-key__mark" data-role="cursor" aria-hidden="true" />
            <span>
              <strong>Cyan ring</strong> around B: you are here. One cursor per plate; it moves.
            </span>
          </li>
          <li>
            <span className="mn-preview-plate-key__mark" data-role="highlight" aria-hidden="true" />
            <span>
              <strong>Yellow fill</strong> behind D, with this ink label: look at the 4th line. A highlight stays until dealt with.
            </span>
          </li>
        </ul>
      </div>
      <RoleSwatches groups={ROLE_GROUPS} />
    </SubSection>
  );
}

export function ContrastSection() {
  return (
    <SubSection
      id="contrast"
      title="Contrast gates, measured live"
      note="Every gate pair in tokens.json, measured in the painted theme with the WCAG formula. Ratios are truncated, never rounded up, as the validator does."
    >
      <ContrastGates pairs={gatePairs()} />
    </SubSection>
  );
}

type TypeToken = { $value: { fontSize: string; lineHeight: number; fontWeight: string }; $description: string };
const typography = tokens.typography as Record<string, TypeToken>;
const weightName = (alias: string) => alias.replace(/[{}]/g, '').split('.').pop();

const TYPE_SAMPLES: Record<string, ReactNode> = {
  display: 'Intervals',
  'heading-lg': 'Key signatures',
  'heading-md': 'Level 2: major and minor 3rds',
  'body-lg': 'Name the size of each Interval, left to right.',
  body: 'E to C is a minor 6th up: eight semitones, six letter names.',
  'body-sm': 'Tempo in crotchet beats a minute.',
  label: 'Interval size',
  code: '−85 ms early · KXPRMV',
  'numeral-xl': 'B',
  'numeral-lg': '3 of 10',
  'numeral-md': '0123456789',
};

export function TypeScale() {
  return (
    <SubSection
      id="type"
      title="Type and numerals"
      note="Instrument Sans for every word and numeral, IBM Plex Mono for timings and codes. Numerals are tabular lining figures, so columns and timers never jitter."
    >
      <dl className="mn-preview-type-scale">
        {Object.entries(typography).map(([name, token]) => (
          <div key={name} className="mn-preview-type-row">
            <dt>
              <code>type-{name}</code>
              <span className="mn-preview-caption">
                {token.$value.fontSize} / {token.$value.lineHeight} / {weightName(token.$value.fontWeight)}
              </span>
              <span className="mn-preview-caption">{token.$description}</span>
            </dt>
            <dd
              style={
                {
                  fontFamily: `var(--mn-type-${name}-family)`,
                  fontSize: `var(--mn-type-${name}-size)`,
                  lineHeight: `var(--mn-type-${name}-line-height)`,
                  fontWeight: `var(--mn-type-${name}-weight)`,
                } as CSSProperties
              }
            >
              {TYPE_SAMPLES[name] ?? name}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mn-preview-glyph-test">
        <h4 className="mn-preview-label">Glyph test at label and numeral size</h4>
        <p className="mn-preview-glyph-test__row">1 l I · 0 O · 6 8 9 · A B C D E F G · F♯ B♭ E♮</p>
        <p className="mn-preview-glyph-test__row" data-size="numeral">
          1 l I 0 O 6 8 9
        </p>
      </div>
    </SubSection>
  );
}

export function NotationSizing() {
  return (
    <SubSection
      id="notation"
      title="Notation sizing"
      note="Notation has its own scale. The unit is --mn-staff-space, the gap between two staff lines: a staff is four of them, and Bravura is set at four staff spaces so its glyphs land on the lines. Junior and Stand raise staff-space together with text."
    >
      <div className="mn-preview-knob-columns">
        {[
          { knob: undefined, title: 'Base', note: `staff-space ${component['staff-space'].$value}: as many bars as fit` },
          { knob: 'junior', title: 'Junior', note: `staff-space ${knobs.junior.overrides['staff-space'].$value}: fewer bars per line` },
          { knob: 'stand', title: 'Stand', note: `staff-space ${knobs.stand.overrides['staff-space'].$value}: 2 × base, read at 60–90 cm` },
        ].map((column) => (
          <figure key={column.title} className="mn-preview-knob-column" data-knob={column.knob}>
            <figcaption className="mn-preview-stack" data-gap="tight">
              <span className="mn-preview-label">{column.title}</span>
              <span className="mn-preview-caption">{column.note}</span>
            </figcaption>
            <div className="mn-preview-plate">
              <NotationSample label={`${column.title} staff: treble clef, C, E and G.`} notes={[{ step: -2 }, { step: 0 }, { step: 2 }]} timeSignature={false} />
            </div>
          </figure>
        ))}
      </div>
      <ul className="mn-preview-rules">
        <li>Staff lines are never coloured, not as a hint, a dyslexia aid or a world. Larger staves and fewer bars per line are the aid.</li>
        <li>Fewer bars, not smaller notes: when space runs out, wrap at a phrase boundary or scroll; never shrink staff-space below the knob.</li>
        <li>Line, ledger and stem thickness come from Bravura&apos;s engraving defaults, in staff spaces, never hand-tuned.</li>
      </ul>
    </SubSection>
  );
}

const SPACE_KEYS = ['1', '2', '3', '4', '5', '6', '8', '10', '12', '16'];
const RADII = ['sm', 'md', 'lg', 'pill'];
const BORDERS = ['thin', 'thick', 'heavy'];

export function SpaceAndShape() {
  return (
    <SubSection id="space-shape" title="Space, shape and depth" note="Proof sheets are cut, not moulded: small radii, flat surfaces, one tight contact shadow for things that float.">
      <div className="mn-preview-grid" data-cols="2">
        <div className="mn-preview-stack">
          <h4 className="mn-preview-label">Space rail</h4>
          <ul className="mn-preview-space">
            {SPACE_KEYS.map((key) => (
              <li key={key}>
                <code>space-{key}</code>
                <span className="mn-preview-space__bar" style={{ inlineSize: `var(--mn-space-${key})` }} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
        <div className="mn-preview-stack" data-gap="loose">
          <div className="mn-preview-stack">
            <h4 className="mn-preview-label">Radius</h4>
            <ul className="mn-preview-shapes">
              {RADII.map((key) => (
                <li key={key} style={{ borderRadius: `var(--mn-radius-${key})` }}>
                  <code>radius-{key}</code>
                </li>
              ))}
            </ul>
          </div>
          <div className="mn-preview-stack">
            <h4 className="mn-preview-label">Border width</h4>
            <ul className="mn-preview-shapes">
              {BORDERS.map((key) => (
                <li key={key} style={{ borderWidth: `var(--mn-border-width-${key})` }}>
                  <code>border-width-{key}</code>
                </li>
              ))}
            </ul>
          </div>
          <div className="mn-preview-stack">
            <h4 className="mn-preview-label">Elevation</h4>
            <ul className="mn-preview-shapes">
              <li style={{ boxShadow: 'var(--mn-elevation-raised)' }}>
                <code>elevation-raised</code>
                <span className="mn-preview-caption">Sticky trays</span>
              </li>
              <li style={{ boxShadow: 'var(--mn-elevation-overlay)' }}>
                <code>elevation-overlay</code>
                <span className="mn-preview-caption">Dialogs, menus</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </SubSection>
  );
}


function baseValue(key: string) {
  if (key.startsWith('type-')) return typography[key.slice(5, -5)]?.$value.fontSize;
  if (key.startsWith('density-')) return density[key.slice(8)]?.$value;
  return component[key]?.$value;
}

const readable = (value: string | number | undefined) => String(value ?? '').replace(/calc\(var\(--mn-button-min-target\) \* ([\d.]+)\)/, '$1 × target');

export function Knobs() {
  const keys = [...new Set([...Object.keys(knobs.junior.overrides), ...Object.keys(knobs.stand.overrides)])].filter((key) => !key.startsWith('control-size'));
  return (
    <SubSection
      id="knobs"
      title="Junior and Stand knobs"
      note="Two size knobs on <html data-knob>, palette-independent, one at a time, in any theme or world. Each column below sets the knob on its own wrapper, so all three render at once."
    >
      <div className="mn-preview-knob-columns">
        {[
          { knob: undefined, title: 'No knob', who: 'Adults and teens at a desk.' },
          { knob: 'junior', title: 'Junior', who: 'Children 7–12: bigger targets and type, fewer choices, warmer copy.' },
          { knob: 'stand', title: 'Stand', who: 'Device on a music stand: big staff and numerals, hands-free input first.' },
        ].map((column) => (
          <figure key={column.title} className="mn-preview-knob-column" data-knob={column.knob}>
            <figcaption className="mn-preview-stack" data-gap="tight">
              <span className="mn-preview-label">{column.title}</span>
              <span className="mn-preview-caption">{column.who}</span>
            </figcaption>
            <p className="mn-preview-knob-body">Name the Interval.</p>
            <span className="mn-numeral" data-size="lg">
              3 of 10
            </span>
            <Button>Next Question</Button>
          </figure>
        ))}
      </div>
      <div className="mn-table__scroll" role="region" aria-label="Knob token overrides" tabIndex={0}>
        <table className="mn-table">
          <caption>Token overrides per knob (tokens.json → knobs)</caption>
          <thead>
            <tr>
              <th scope="col">Token</th>
              <th scope="col" data-numeric="true">
                Base
              </th>
              <th scope="col" data-numeric="true">
                Junior
              </th>
              <th scope="col" data-numeric="true">
                Stand
              </th>
            </tr>
          </thead>
          <tbody>
            {keys.map((key) => (
              <tr key={key}>
                <th scope="row">
                  <code>{key}</code>
                </th>
                <td data-numeric="true">{readable(baseValue(key))}</td>
                <td data-numeric="true">{knobs.junior.overrides[key]?.$value ?? 'Base'}</td>
                <td data-numeric="true">{knobs.stand.overrides[key]?.$value ?? 'Base'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SubSection>
  );
}
