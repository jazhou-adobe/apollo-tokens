import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

/*
 * Controller "menu-button" (components/controllers.json): closed ⇄ open, APG Menu Button.
 * Enter, Space or Down opens on the first item (Up on the last); arrows wrap; Home/End; typed letters jump; Escape closes
 * to the trigger; Tab closes and moves on; choosing runs the item and returns focus to the trigger, unless the item opens
 * a dialog (its label ends in "…"), which takes focus itself.
 */
export type MenuButtonState = 'closed' | 'open';
export type MenuItem = { label: string; opensDialog?: boolean; run: () => void };

export function useMenuButton(items: MenuItem[], { initialItem = 0 }: { initialItem?: number } = {}) {
  const [state, setState] = useState<MenuButtonState>('closed');
  const [active, setActive] = useState(0);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const menuId = useId();

  useEffect(() => {
    if (state === 'open') itemRefs.current[active]?.focus();
  }, [state, active]);

  const openAt = useCallback((index: number) => {
    setActive(index);
    setState('open');
  }, []);

  const close = useCallback((returnFocus: boolean) => {
    setState('closed');
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  // A click outside closes without stealing focus from where the click landed.
  useEffect(() => {
    if (state !== 'open') return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !itemRefs.current.some((item) => item?.contains(target))) close(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [state, close]);

  const choose = (index: number) => {
    const item = items[index];
    close(!item.opensDialog);
    item.run();
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openAt(initialItem);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openAt(items.length - 1);
    }
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const last = items.length - 1;
    const moves: Record<string, number> = { ArrowDown: active === last ? 0 : active + 1, ArrowUp: active === 0 ? last : active - 1, Home: 0, End: last };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close(true);
    } else if (event.key === 'Tab') {
      close(false);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(active);
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
      const letter = event.key.toLowerCase();
      const order = items.map((_, i) => (active + 1 + i) % items.length);
      const match = order.find((i) => items[i].label.toLowerCase().startsWith(letter));
      if (match !== undefined) setActive(match);
    }
  };

  return {
    state,
    active,
    triggerProps: {
      ref: triggerRef,
      'aria-haspopup': 'menu' as const,
      'aria-expanded': state === 'open',
      'aria-controls': menuId,
      onClick: () => (state === 'open' ? close(true) : openAt(initialItem)),
      onKeyDown: onTriggerKeyDown,
    },
    menuProps: { id: menuId, role: 'menu' as const, hidden: state === 'closed', onKeyDown: onMenuKeyDown },
    itemProps: (index: number) => ({
      ref: (element: HTMLElement | null) => {
        itemRefs.current[index] = element;
      },
      role: 'menuitem' as const,
      tabIndex: index === active ? 0 : -1,
      onClick: () => choose(index),
    }),
  };
}
