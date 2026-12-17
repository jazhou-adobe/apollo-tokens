import { useCallback, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';

/*
 * Controller "answer-shortcuts" (components/controllers.json): inactive ⇄ active, off, remapping.
 * Answer keys belong to the Question: the handler is spread on the Question region (mn-question), never on window or
 * document. It acts only while focus is inside that region, never with Ctrl/Alt/Meta, never in a text field, and leaves
 * Enter/Space native on a focused button. A shortcut fires the same action the on-screen key fires.
 */
export type AnswerShortcutsState = 'inactive' | 'active' | 'off' | 'remapping';

/** Key (as KeyboardEvent.key, letters upper-cased) → action id ("letter-A", "size-1", "next", "hint"). */
export type ShortcutBindings = Record<string, string>;

const TEXT_TARGET = 'input, textarea, select, [contenteditable="true"]';

const normalise = (key: string) => (key.length === 1 ? key.toUpperCase() : key);

export type AnswerShortcutsOptions = {
  bindings: ShortcutBindings;
  /** Fire the mapped action; return false when the matching on-screen key is aria-disabled (the key stays native). */
  onAction: (action: string) => boolean;
  /** The learner's setting; false starts in "off". */
  enabled?: boolean;
  onBindingsChange?: (bindings: ShortcutBindings) => void;
};

export function useAnswerShortcuts({ bindings, onAction, enabled = true, onBindingsChange }: AnswerShortcutsOptions) {
  const [state, setState] = useState<AnswerShortcutsState>(enabled ? 'inactive' : 'off');
  const [remapAction, setRemapAction] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const regionRef = useRef<HTMLElement | null>(null);

  const onFocus = useCallback(() => setState((s) => (s === 'inactive' ? 'active' : s)), []);

  const onBlur = useCallback((event: FocusEvent<HTMLElement>) => {
    const region = event.currentTarget;
    if (event.relatedTarget instanceof Node && region.contains(event.relatedTarget)) return;
    if (event.relatedTarget === null) {
      // Focus is falling to the body (a focused key was removed): hand it back to the Question region.
      queueMicrotask(() => {
        if (document.activeElement === document.body && region.isConnected) region.focus();
      });
    }
    setState((s) => (s === 'active' ? 'inactive' : s));
  }, []);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (state !== 'active' || event.ctrlKey || event.altKey || event.metaKey) return;
      const target = event.target as HTMLElement;
      if (target.closest(TEXT_TARGET)) return;
      const key = normalise(event.key);
      if ((key === 'Enter' || key === ' ') && target.closest('button, a')) return; // native activation
      const action = bindings[key];
      if (action === undefined) return;
      if (onAction(action)) event.preventDefault();
    },
    [state, bindings, onAction],
  );

  const turnOff = () => {
    if (state === 'remapping') return;
    setState('off');
    setMessage('Keyboard shortcuts off.');
  };

  const turnOn = () => {
    if (state !== 'off') return;
    setState('inactive');
    setMessage('Keyboard shortcuts on.');
  };

  const startRemap = (action: string, actionLabel: string) => {
    if (state !== 'inactive') return;
    setRemapAction(action);
    setState('remapping');
    setMessage(`Press the new key for ${actionLabel}.`);
  };

  const cancelRemap = () => {
    if (state !== 'remapping') return;
    setRemapAction(null);
    setState('inactive');
    setMessage('');
  };

  /** Spread on the "Change" button while remapping: the next key is the offer. */
  const onRemapKeyDown = (event: KeyboardEvent<HTMLElement>, labels: Record<string, string>) => {
    if (state !== 'remapping' || remapAction === null) return;
    event.preventDefault();
    const key = normalise(event.key);
    if (key === 'Escape') return cancelRemap();
    if (key === 'Tab' || event.ctrlKey || event.altKey || event.metaKey) {
      setMessage(`${key === 'Tab' ? 'Tab moves between controls' : 'That key belongs to the browser'}, so it can't be a shortcut. Choose another key.`);
      return;
    }
    const taken = bindings[key];
    if (taken !== undefined && taken !== remapAction) {
      setMessage(`${key === ' ' ? 'Space' : key} is already ${labels[taken] ?? taken}. Choose another key, or change ${labels[taken] ?? taken} first.`);
      return;
    }
    const next = Object.fromEntries(Object.entries(bindings).filter(([, action]) => action !== remapAction));
    next[key] = remapAction;
    onBindingsChange?.(next);
    setMessage(`${labels[remapAction] ?? remapAction} is now on ${key === ' ' ? 'Space' : key}.`);
    setRemapAction(null);
    setState('inactive');
  };

  return {
    state,
    /** Polite status text for the settings row or the hints. */
    message,
    remapAction,
    turnOff,
    turnOn,
    startRemap,
    cancelRemap,
    onRemapKeyDown,
    regionRef,
    /** Spread on the Question region only. */
    regionProps: state === 'off' ? {} : { onFocus, onBlur, onKeyDown },
  };
}
