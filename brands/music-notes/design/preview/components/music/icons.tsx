// Result and input-state icons for the music widgets, on the same 24-unit line grid as preview/components/Icon.tsx and
// drawn in currentColor. Decorative by default; an icon is never the only cue (words always sit beside it).

export type MusicIconName = 'buttons' | 'check' | 'cross' | 'check-outline' | 'partial' | 'dash' | 'mic' | 'mic-off' | 'cable' | 'cable-off' | 'prohibited' | 'tap' | 'headphones' | 'arrow-down' | 'arrow-up' | 'clock';

const STROKES: Record<MusicIconName, string> = {
  buttons: 'M4 4h7v7H4V4ZM13 4h7v7h-7V4ZM4 13h7v7H4v-7ZM13 13h7v7h-7v-7Z',
  check: 'M4.5 12.5 9.5 17.5 19.5 6.5',
  cross: 'M6 6l12 12M18 6 6 18',
  'check-outline': 'M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19ZM7.5 12.5l3 3 6-6.5',
  partial: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
  dash: 'M6 12h12',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7',
  'mic-off': 'M3 3l18 18M9 9v3a3 3 0 0 0 5 2.2M15 10V6a3 3 0 0 0-5.7-1.3M5.5 11a6.5 6.5 0 0 0 10.6 5M18.5 11c0 .9-.2 1.8-.5 2.6M12 17.5V21M8.5 21h7',
  cable: 'M7 3v5M11 3v5M5 8h8v4a4 4 0 0 1-8 0V8ZM9 16v2a3 3 0 0 0 3 3h3a3 3 0 0 0 3-3V4',
  'cable-off': 'M3 3l18 18M7 3v4M11 3v5M13 8v4a4 4 0 0 1-6.9 2.8M5 8v1M9 16v2a3 3 0 0 0 3 3h3a2.9 2.9 0 0 0 2.3-1.1M18 15V4',
  prohibited: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM5.6 5.6l12.8 12.8',
  tap: 'M9 11V5a2 2 0 0 1 4 0v6M13 10.5V9a2 2 0 0 1 4 0v4.5a7 7 0 0 1-7 7h-.5a6 6 0 0 1-5-2.7L3 15a1.8 1.8 0 0 1 3-2l3 3.5',
  headphones: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v6H4v-6ZM17 15h3v6h-3v-6Z',
  'arrow-down': 'M12 5v14M6 13l6 6 6-6',
  'arrow-up': 'M12 19V5M6 11l6-6 6 6',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3.5 2',
};

// Filled parts (the solid half of "partly right").
const FILLS: Partial<Record<MusicIconName, string>> = {
  partial: 'M12 3a9 9 0 0 0 0 18V3Z',
};

export function MusicIcon({ name, label, className }: { name: MusicIconName; label?: string; className?: string }) {
  return (
    <svg
      className={className ? `mn-icon ${className}` : 'mn-icon'}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path d={STROKES[name]} />
      {FILLS[name] ? <path d={FILLS[name]} fill="currentColor" stroke="none" /> : null}
    </svg>
  );
}
