'use client';

import { useState } from 'react';
import { withBase } from '../paths';
import type { World } from '../themes';

// One /worlds gallery card, led by the world itself: a name and one sentence, then a live /specimen frame in the
// chosen colour option. The signature and the colour options follow.
export function WorldCard({ world }: { world: World }) {
  const [paletteId, setPaletteId] = useState('');
  const palette = world.palettes.find((option) => option.id === paletteId) ?? world.palettes[0];
  const query = new URLSearchParams({ theme: world.value });
  if (paletteId) query.set('palette', paletteId);
  const summary = /^[^.]*\./.exec(world.idea)?.[0] ?? world.idea;

  return (
    <li className="mn-card mn-preview-world">
      <div className="mn-card__head">
        <h2 className="mn-preview-heading-md">{world.label}</h2>
        <p className="mn-preview-caption">{summary}</p>
      </div>
      <iframe className="mn-preview-world__frame" src={withBase(`/specimen?${query}`)} title={`${world.label}, ${palette.label}: live Try specimen, illustrative Question`} loading="lazy" />
      <div className="mn-card__body">
        <p>
          <strong>Signature:</strong> {world.signature}
        </p>
        {world.palettes.length > 1 && (
          <fieldset className="mn-preview-fieldset">
            <legend className="mn-field__label">Colour</legend>
            {world.palettes.map((option) => (
              <label key={option.id || 'default'} className="mn-radio">
                <input type="radio" name={`palette-${world.slug}`} checked={option.id === paletteId} onChange={() => setPaletteId(option.id)} />
                <span className="mn-preview-swatch-strip" aria-hidden="true">
                  {option.swatches.map((swatch) => (
                    <span key={swatch.role} style={{ background: swatch.value }} />
                  ))}
                </span>
                <span>{option.id ? option.label : `${option.label} (recommended)`}</span>
              </label>
            ))}
          </fieldset>
        )}
        <p className="mn-preview-caption">
          World {world.order} · {palette.label} · {palette.colorScheme} theme
        </p>
      </div>
      <div className="mn-card__actions">
        <a className="mn-button mn-button--secondary" href={withBase(`/design?${query}`)}>
          Open the full system
        </a>
        <a className="mn-button mn-button--secondary" href={withBase(`/specimen?${query}`)}>
          Open the specimen
        </a>
      </div>
    </li>
  );
}
