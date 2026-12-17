'use client';

import { useEffect, useState } from 'react';
import { Icon } from './Icon';

export type RoleSwatch = { role: string; description: string };
export type GatePair = { foreground: string; background: string; kind: 'text' | 'notation' | 'non-text'; minimum: number };

type Rgb = [number, number, number];

// Reads each role as the browser resolves it (a probe element's computed colour), so the read-out is exact whatever
// form the CSS pipeline writes the value in, and follows theme, world and colour-option changes live.
function readRoles(roles: string[]): Record<string, Rgb> {
  const probe = document.createElement('span');
  probe.hidden = true;
  document.body.append(probe);
  const values: Record<string, Rgb> = {};
  for (const role of roles) {
    probe.style.color = `var(--mn-${role})`;
    const channels = getComputedStyle(probe).color.match(/[\d.]+/g)?.map(Number) ?? [];
    if (channels.length >= 3) values[role] = [channels[0], channels[1], channels[2]];
  }
  probe.remove();
  return values;
}

function luminance([r, g, b]: Rgb) {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function ratio(a: Rgb, b: Rgb) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

const toHex = (rgb: Rgb) => `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;
// Truncated, never rounded up, like the validator.
const formatRatio = (value: number) => (Math.floor(value * 100) / 100).toFixed(2);

const KIND_LABEL: Record<GatePair['kind'], string> = {
  text: 'Text, 4.5:1: every role on its foreground, and the documented text pairs',
  notation: 'Notation, 7:1: score-foreground on every plane notation sits on',
  'non-text': 'Non-text, 3:1: boundaries, staff lines, working inks, piano keys and chart series',
};

function useRoleValues(roles: string[]) {
  const [values, setValues] = useState<Record<string, Rgb>>({});
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setValues(readRoles(roles));
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });
    return () => observer.disconnect();
  }, [roles]);
  return values;
}

/** Every colour role of whichever theme, world or colour option is painted on <html>, with its value. */
export function RoleSwatches({ groups }: { groups: { label: string; roles: RoleSwatch[] }[] }) {
  const [roles] = useState(() => groups.flatMap((group) => group.roles.map((swatch) => swatch.role)));
  const values = useRoleValues(roles);
  return (
    <div className="mn-preview-stack" data-gap="loose">
      {groups.map((group) => (
        <div key={group.label} className="mn-preview-stack">
          <h4 className="mn-preview-label">{group.label}</h4>
          <ul className="mn-preview-swatches">
            {group.roles.map((swatch) => (
              <li key={swatch.role} className="mn-preview-swatch">
                <span className="mn-preview-swatch__chip" style={{ background: `var(--mn-${swatch.role})` }} aria-hidden="true" />
                <code>--mn-{swatch.role}</code>
                <span className="mn-preview-caption">{values[swatch.role] ? toHex(values[swatch.role]) : 'Measuring'}</span>
                <span className="mn-preview-caption">{swatch.description}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Every contrast gate pair from tokens.json, measured live in the painted theme with the WCAG formula. */
export function ContrastGates({ pairs }: { pairs: GatePair[] }) {
  const [roles] = useState(() => [...new Set(pairs.flatMap((pair) => [pair.foreground, pair.background]))]);
  const values = useRoleValues(roles);
  const kinds = (['text', 'notation', 'non-text'] as const).filter((kind) => pairs.some((pair) => pair.kind === kind));
  const measured = pairs.map((pair) => {
    const a = values[pair.foreground];
    const b = values[pair.background];
    const value = a && b ? ratio(a, b) : Number.NaN;
    return { ...pair, value, pass: value >= pair.minimum };
  });
  const ready = measured.every((pair) => !Number.isNaN(pair.value));
  const failing = measured.filter((pair) => !pair.pass).length;

  return (
    <div className="mn-preview-stack" data-gap="loose">
      <p className="mn-preview-caption" role="status">
        {ready ? `${measured.length} pairs measured in this theme: ${failing ? `${failing} below the gate` : 'every pair passes'}.` : 'Measuring the painted theme.'}
      </p>
      {kinds.map((kind) => (
        <div key={kind} className="mn-table__scroll" role="region" aria-label={KIND_LABEL[kind]} tabIndex={0}>
          <table className="mn-table">
            <caption>{KIND_LABEL[kind]}</caption>
            <thead>
              <tr>
                <th scope="col">Sample</th>
                <th scope="col">Pair</th>
                <th scope="col" data-numeric="true">
                  Ratio
                </th>
                <th scope="col" data-numeric="true">
                  Gate
                </th>
                <th scope="col">Result</th>
              </tr>
            </thead>
            <tbody>
              {measured
                .filter((pair) => pair.kind === kind)
                .map((pair) => (
                  <tr key={`${pair.foreground}/${pair.background}`}>
                    <td>
                      <span className="mn-preview-gate-sample" data-kind={pair.kind} style={{ background: `var(--mn-${pair.background})`, color: `var(--mn-${pair.foreground})` }} aria-hidden="true">
                        {pair.kind === 'notation' ? <span className="font-music">{'\uE050\uE0A4'}</span> : pair.kind === 'text' ? 'Aa 7' : <span className="mn-preview-gate-sample__rule" />}
                      </span>
                    </td>
                    <th scope="row">
                      <code>{pair.foreground}</code> {pair.kind === 'non-text' ? 'against' : 'on'} <code>{pair.background}</code>
                    </th>
                    <td data-numeric="true">{Number.isNaN(pair.value) ? 'Measuring' : `${formatRatio(pair.value)}:1`}</td>
                    <td data-numeric="true">{pair.minimum}:1</td>
                    <td>
                      {Number.isNaN(pair.value) ? null : (
                        <span className="mn-preview-gate-result" data-pass={pair.pass ? 'true' : 'false'}>
                          <Icon name={pair.pass ? 'check' : 'warning'} /> {pair.pass ? 'Passes' : 'Below the gate'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
