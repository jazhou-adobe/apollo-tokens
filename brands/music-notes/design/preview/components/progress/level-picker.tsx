'use client';

import type { KeyboardEvent, ReactNode } from 'react';
import { Icon } from '../Icon';
import { StateShape } from './shapes';
import type { LevelOption } from './fixtures';

// Level picker (components/progress-widgets.md): a radio group of Level cards, never locked.

const LEVEL_STATUS_ICON: Partial<Record<NonNullable<LevelOption['state']>, ReactNode>> = {
  suggested: <Icon name="arrow-right" />,
  secure: <StateShape shape="filled-check" />,
  custom: <Icon name="user" />,
};

/** Arrow keys move within the native radio group; Enter starts the Try with the chosen Level (startHref). */
export function LevelPicker({ name, options, label = 'Level', limit, startHref }: { name: string; options: LevelOption[]; label?: string; limit?: number; startHref?: string }) {
  const shown = limit ? options.slice(0, limit) : options;
  return (
    <fieldset
      className="mn-level-picker"
      role="radiogroup"
      aria-labelledby={`${name}-label`}
      onKeyDown={(event: KeyboardEvent<HTMLFieldSetElement>) => {
        if (event.key !== 'Enter' || !startHref) return;
        event.preventDefault();
        window.location.hash = startHref;
      }}
    >
      <legend id={`${name}-label`} className="mn-field__label">
        {label}
      </legend>
      <div data-part="options">
        {shown.map((option) => (
          <label key={option.id} className="mn-level-picker__option" data-state={option.state}>
            <input type="radio" name={name} value={option.id} defaultChecked={option.state === 'current'} />
            <span data-part="check">
              <Icon name="check" />
            </span>
            <span className="mn-level-picker__name">{option.name}</span>
            {option.grade ? (
              <span className="mn-badge mn-level-picker__grade" data-tone="outline">
                <Icon name="flag" /> {option.grade}
              </span>
            ) : null}
            <span data-part="description">{option.description}</span>
            <span className="mn-level-picker__status">
              {option.state ? LEVEL_STATUS_ICON[option.state] : null}
              {option.status}
            </span>
            {option.harder ? (
              <span data-part="note">
                <Icon name="info" /> Harder than your last Level
              </span>
            ) : null}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

