'use client';

import { useEffect, useState } from 'react';
import {
  DEFAULT_THEME,
  DENSITIES,
  DENSITY_STORAGE_KEY,
  DENSITY_VALUES,
  KNOBS,
  KNOB_STORAGE_KEY,
  KNOB_VALUES,
  PALETTE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  readSavedPalettes,
  store,
  type ThemeOption,
} from '../theme-constants';

// Theme menu and colour menu (worlds only). The root attributes are set before paint by the inline script in
// app/layout.tsx; this component syncs to them after mount and writes them back on change.
export function ThemeSwitcher({ options }: { options: ThemeOption[] }) {
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [palette, setPalette] = useState('');

  useEffect(() => {
    const root = document.documentElement;
    if (options.some((option) => option.value === root.dataset.theme)) setTheme(root.dataset.theme ?? DEFAULT_THEME);
    setPalette(root.dataset.palette ?? '');
  }, [options]);

  const active = options.find((option) => option.value === theme);
  const palettes = active?.palettes ?? [];

  function paint(nextTheme: string, nextPalette: string) {
    const root = document.documentElement;
    root.dataset.theme = nextTheme;
    if (nextPalette) root.dataset.palette = nextPalette;
    else delete root.dataset.palette;
    setTheme(nextTheme);
    setPalette(nextPalette);
  }

  function applyTheme(next: string) {
    const safe = options.some((option) => option.value === next) ? next : DEFAULT_THEME;
    const valid = options.find((option) => option.value === safe)?.palettes ?? [];
    const saved = readSavedPalettes()[safe] ?? '';
    paint(safe, valid.some((option) => option.id === saved) ? saved : '');
    store(THEME_STORAGE_KEY, safe);
  }

  function applyPalette(next: string) {
    const safe = palettes.some((option) => option.id === next) ? next : '';
    paint(theme, safe);
    const saved = readSavedPalettes();
    if (safe) saved[theme] = safe;
    else delete saved[theme];
    store(PALETTE_STORAGE_KEY, JSON.stringify(saved));
  }

  const groups = [...new Set(options.map((option) => option.group))];

  return (
    <div className="mn-preview-switcher">
      <div className="mn-field">
        <label htmlFor="theme-select" className="mn-field__label">
          Theme
        </label>
        <select id="theme-select" className="mn-select" value={theme} aria-describedby="theme-idea" onChange={(event) => applyTheme(event.target.value)}>
          {groups.map((group) => (
            <optgroup key={group} label={group}>
              {options
                .filter((option) => option.group === group)
                .map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <p id="theme-idea" className="mn-field__hint mn-preview-theme-idea">
          {active?.idea}
        </p>
      </div>
      {palettes.length > 1 && (
        <div className="mn-field">
          <label htmlFor="palette-select" className="mn-field__label">
            Colour
          </label>
          <select id="palette-select" className="mn-select" value={palette} onChange={(event) => applyPalette(event.target.value)}>
            {palettes.map((option) => (
              <option key={option.id || 'default'} value={option.id}>
                {option.id ? option.label : `${option.label} (recommended)`}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

// A root attribute switch (knob or density): a native select that writes data-<name> on <html> and saves the choice.
function RootSwitch({
  id,
  label,
  attribute,
  storageKey,
  values,
  options,
  hint,
}: {
  id: string;
  label: string;
  attribute: 'knob' | 'density';
  storageKey: string;
  values: string[];
  options: readonly { value: string; label: string }[];
  hint: string;
}) {
  const [value, setValue] = useState('');

  useEffect(() => {
    setValue(document.documentElement.dataset[attribute] ?? '');
  }, [attribute]);

  function apply(next: string) {
    const root = document.documentElement;
    const safe = values.includes(next) ? next : '';
    if (safe) root.dataset[attribute] = safe;
    else delete root.dataset[attribute];
    setValue(safe);
    store(storageKey, safe || null);
  }

  return (
    <div className="mn-field">
      <label htmlFor={id} className="mn-field__label">
        {label}
      </label>
      <select id={id} className="mn-select" value={value} aria-describedby={`${id}-hint`} onChange={(event) => apply(event.target.value)}>
        {options.map((option) => (
          <option key={option.value || 'none'} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <p id={`${id}-hint`} className="mn-field__hint">
        {hint}
      </p>
    </div>
  );
}

/** Size knob: none, Junior or Stand. Palette-independent, so it applies on top of any theme or world. */
export function KnobSwitch() {
  return (
    <RootSwitch
      id="knob-select"
      label="Knob"
      attribute="knob"
      storageKey={KNOB_STORAGE_KEY}
      values={KNOB_VALUES}
      options={KNOBS}
      hint="Junior makes targets, keys, staff and type larger for children. Stand doubles the staff and enlarges numerals for reading at a distance."
    />
  );
}

/** Density: default, or compact (teacher pages only). */
export function DensitySwitch() {
  return (
    <RootSwitch
      id="density-select"
      label="Density"
      attribute="density"
      storageKey={DENSITY_STORAGE_KEY}
      values={DENSITY_VALUES}
      options={DENSITIES}
      hint="Compact belongs to teacher pages only: tighter rows and type, targets never below 24 CSS pixels."
    />
  );
}
