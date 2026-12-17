// Theme contract shared by the root layout, preview pages, and the client switchers.
// Keep this module free of token JSON so client bundles stay small; option lists are built server-side in preview/themes.ts.

export type ThemeGroup = 'Core' | 'Seeded worlds';

/** One colour option of a world. The default palette has id '' (no data-palette attribute). */
export type PaletteOption = { id: string; label: string };

export type ThemeOption = { value: string; label: string; group: ThemeGroup; idea: string; palettes: PaletteOption[] };

export const DEFAULT_THEME = 'music-notes-light';
export const THEME_STORAGE_KEY = 'music-notes-preview-theme';
/** JSON map of theme value → chosen palette id, so each world remembers its own colour option. */
export const PALETTE_STORAGE_KEY = 'music-notes-preview-palettes';

/**
 * Size knob, applied as data-knob on <html>: palette-independent, one at a time, in any theme or world. Junior for
 * children 7–12; Stand for a device on a music stand at 60–90 cm.
 */
export const KNOB_STORAGE_KEY = 'music-notes-preview-knob';
export const KNOBS = [
  { value: '', label: 'None' },
  { value: 'junior', label: 'Junior (children 7–12)' },
  { value: 'stand', label: 'Stand (music stand, 60–90 cm)' },
] as const;
export const KNOB_VALUES: string[] = KNOBS.map((knob) => knob.value).filter(Boolean);

/** Density, applied as data-density on <html>. Compact belongs to teacher pages only. */
export const DENSITY_STORAGE_KEY = 'music-notes-preview-density';
export const DENSITIES = [
  { value: '', label: 'Default' },
  { value: 'compact', label: 'Compact (teacher pages)' },
] as const;
export const DENSITY_VALUES: string[] = DENSITIES.map((density) => density.value).filter(Boolean);

export function readSavedPalettes(): Record<string, string> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(PALETTE_STORAGE_KEY) ?? '{}');
    return saved && typeof saved === 'object' ? (saved as Record<string, string>) : {};
  } catch {
    return {};
  }
}

/** Saves a preview choice; storage can be unavailable (private mode), and the choice still applies for this visit. */
export function store(key: string, value: string | null) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Ignored on purpose: see above.
  }
}
