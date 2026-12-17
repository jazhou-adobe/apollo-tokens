// Line icons on a 24-unit grid, drawn in currentColor at --mn-icon-size (.mn-icon). Decorative by default (aria-hidden);
// pass `label` when the icon is the only content of its control. Icons never stand in for notation: clefs, notes and
// accidentals on a plate are Bravura glyphs in font-music.

export type IconName =
  | 'plus'
  | 'minus'
  | 'check'
  | 'close'
  | 'chevron-down'
  | 'chevron-right'
  | 'chevron-left'
  | 'menu'
  | 'search'
  | 'info'
  | 'warning'
  | 'offline'
  | 'user'
  | 'settings'
  | 'home'
  | 'history'
  | 'chart'
  | 'play'
  | 'stop'
  | 'pause'
  | 'lock'
  | 'mic'
  | 'midi'
  | 'piano'
  | 'keyboard'
  | 'metronome'
  | 'replay'
  | 'undo'
  | 'arrow-right'
  | 'external'
  | 'calendar'
  | 'clock'
  | 'trash'
  | 'edit'
  | 'flag'
  | 'star'
  | 'filter'
  | 'map'
  | 'sun'
  | 'moon';

const PATHS: Record<IconName, string> = {
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  check: 'M5 12.5 10 17 19 7',
  close: 'M6 6l12 12M18 6 6 18',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-right': 'M9 6l6 6-6 6',
  'chevron-left': 'M15 6l-6 6 6 6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4',
  info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v6M12 7.5v.5',
  warning: 'M12 4 2.5 20h19L12 4ZM12 10v4M12 17v.5',
  offline: 'M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4-2.4M19 13a10 10 0 0 0-2.6-1.8M2 9.5a15 15 0 0 1 4.5-2.8M22 9.5A15 15 0 0 0 11 5.1M12 20h.01',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21a8 8 0 0 1 16 0',
  settings: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
  home: 'M4 11 12 4l8 7v9H4v-9ZM10 20v-5h4v5',
  history: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4M12 8v4l3 2',
  chart: 'M4 4v16h16M8 16v-4M12 16V8M16 16v-6',
  play: 'M7 5v14l12-7L7 5Z',
  stop: 'M6 6h12v12H6z',
  pause: 'M8 5v14M16 5v14',
  lock: 'M6 11h12v9H6v-9ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3M9 21h6',
  midi: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM7.5 12h.01M16.5 12h.01M9 8.5h.01M15 8.5h.01M12 7h.01M10 17h4',
  piano: 'M3 5h18v14H3ZM9 12v7M15 12v7M7 5v7h4V5M13 5v7h4V5',
  keyboard: 'M3 7h18v10H3ZM7 10.5h.01M11 10.5h.01M15 10.5h.01M8 14h8',
  metronome: 'M9.5 3h5L19 21H5L9.5 3ZM6.5 15h11M12 15l4-9',
  replay: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4M10 9v6l5-3-5-3Z',
  undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  'arrow-right': 'M5 12h14M13 6l6 6-6 6',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5H5V6h5',
  calendar: 'M4 6h16v14H4ZM4 10h16M8 3v4M16 3v4',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  edit: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z',
  filter: 'M4 5h16l-6 8v6l-4-2v-4L4 5Z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
};

export function Icon({ name, label, className }: { name: IconName; label?: string; className?: string }) {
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
      <path d={PATHS[name]} />
    </svg>
  );
}
