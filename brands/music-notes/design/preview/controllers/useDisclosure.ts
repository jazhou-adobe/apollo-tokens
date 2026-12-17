import { useRef, useState } from 'react';

/*
 * Controller "disclosure" (components/controllers.json): collapsed ⇄ expanded.
 * The person's toggle keeps focus on the button. reveal() is for another controller opening it on the person's behalf
 * (try-question "Answer with buttons"): it opens and moves focus to the first control inside.
 */
export type DisclosureState = 'collapsed' | 'expanded';

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function useDisclosure(initiallyOpen = false) {
  const [state, setState] = useState<DisclosureState>(initiallyOpen ? 'expanded' : 'collapsed');
  const regionRef = useRef<HTMLDivElement | null>(null);
  const expanded = state === 'expanded';

  return {
    state,
    expanded,
    regionRef,
    toggle: () => setState(expanded ? 'collapsed' : 'expanded'),
    reveal: () => {
      setState('expanded');
      // The region renders on the next frame when it was collapsed.
      requestAnimationFrame(() => regionRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus());
    },
    buttonProps: { 'aria-expanded': expanded, onClick: () => setState(expanded ? 'collapsed' : 'expanded') },
    regionProps: { ref: regionRef, hidden: !expanded },
  };
}
