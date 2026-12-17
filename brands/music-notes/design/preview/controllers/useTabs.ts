import { useId, useRef, useState, type KeyboardEvent } from 'react';

/*
 * Controller "tabs" (components/controllers.json): resting ⇄ navigating, APG Tabs with automatic activation.
 * One tab stop; Left/Right move and select (wrapping), Home/End jump; Tab goes into the selected panel.
 */
export type TabsState = 'resting' | 'navigating';

export function useTabs(count: number, initial = 0) {
  const [selected, setSelected] = useState(initial);
  const [state, setState] = useState<TabsState>('resting');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();

  const select = (index: number) => {
    setSelected(index);
    setState('navigating');
    tabRefs.current[index]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const last = count - 1;
    const moves: Record<string, number> = { ArrowRight: selected === last ? 0 : selected + 1, ArrowLeft: selected === 0 ? last : selected - 1, Home: 0, End: last };
    if (!(event.key in moves)) return;
    event.preventDefault();
    select(moves[event.key]);
  };

  return {
    state,
    selected,
    listProps: {
      role: 'tablist' as const,
      onKeyDown,
      onFocus: () => setState('navigating'),
      onBlur: () => setState('resting'),
    },
    tabProps: (index: number) => ({
      ref: (element: HTMLButtonElement | null) => {
        tabRefs.current[index] = element;
      },
      id: `${base}-tab-${index}`,
      role: 'tab' as const,
      'aria-selected': index === selected,
      'aria-controls': `${base}-panel-${index}`,
      tabIndex: index === selected ? 0 : -1,
      onClick: () => select(index),
    }),
    panelProps: (index: number) => ({
      id: `${base}-panel-${index}`,
      role: 'tabpanel' as const,
      'aria-labelledby': `${base}-tab-${index}`,
      tabIndex: 0,
      hidden: index !== selected,
    }),
  };
}
