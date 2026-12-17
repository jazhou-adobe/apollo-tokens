import { useCallback, useEffect, useRef, useState } from 'react';

/*
 * Controller "modal-dialog" (components/controllers.json): closed → open → working → closed | failed.
 * A native <dialog> opened with showModal(): the page is inert behind the scrim. Initial focus: [data-autofocus] (Cancel
 * on a destructive confirmation, the first field on a task dialog), else the first focusable. Escape is ignored while
 * working. Focus returns to the trigger, or to `returnFocus` when the trigger is gone. Opening pauses anything timed on
 * the page beneath (onPauseTimed); nothing resumes until the person presses Play.
 */
export type DialogState = 'closed' | 'open' | 'working' | 'failed';
export type DialogFailure = 'error' | 'timeout';

export type DialogOptions = {
  /** The server call behind Confirm; omit for a local choice that closes at once. */
  confirm?: (signal: AbortSignal) => Promise<void>;
  onConfirmed?: () => void;
  /** True when the dialog has typed changes, so a scrim click must not close it. */
  hasTypedChanges?: () => boolean;
  onPauseTimed?: () => void;
  /** Where focus goes when the trigger no longer exists (the notice that replaced the object, the list heading). */
  returnFocus?: () => HTMLElement | null;
  timeoutMs?: number;
};

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
const TIMEOUT = Symbol('timeout');

export function useDialog({ confirm, onConfirmed, hasTypedChanges, onPauseTimed, returnFocus, timeoutMs = 10000 }: DialogOptions = {}) {
  const [state, setState] = useState<DialogState>('closed');
  const [failure, setFailure] = useState<DialogFailure | null>(null);
  const ref = useRef<HTMLDialogElement | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const busy = useRef(false);

  const restoreFocus = useCallback(() => {
    const target = trigger.current?.isConnected ? trigger.current : returnFocus?.();
    target?.focus();
  }, [returnFocus]);

  const close = useCallback(() => {
    if (busy.current) return; // Escape, Close and Cancel are ignored while working
    ref.current?.close();
    setState('closed');
    setFailure(null);
    restoreFocus();
  }, [restoreFocus]);

  const open = useCallback(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    onPauseTimed?.();
    dialog.showModal();
    setState('open');
    (dialog.querySelector<HTMLElement>('[data-autofocus]') ?? dialog.querySelector<HTMLElement>(FOCUSABLE))?.focus();
  }, [onPauseTimed]);

  // The native cancel event (Escape) goes through the same guard.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onCancel = (event: Event) => {
      event.preventDefault();
      close();
    };
    dialog.addEventListener('cancel', onCancel);
    return () => dialog.removeEventListener('cancel', onCancel);
  }, [close]);

  const runConfirm = useCallback(async () => {
    if (busy.current) return; // no double submit
    if (!confirm) {
      ref.current?.close();
      setState('closed');
      onConfirmed?.();
      restoreFocus();
      return;
    }
    busy.current = true;
    setFailure(null);
    setState('working');
    const controller = new AbortController();
    const { promise: timeout, reject } = Promise.withResolvers<never>();
    const timer = window.setTimeout(() => {
      reject(TIMEOUT);
      controller.abort();
    }, timeoutMs);
    try {
      await Promise.race([confirm(controller.signal), timeout]);
      busy.current = false;
      ref.current?.close();
      setState('closed');
      onConfirmed?.();
      restoreFocus();
    } catch (reason) {
      busy.current = false;
      setFailure(reason === TIMEOUT ? 'timeout' : 'error');
      setState('failed');
    } finally {
      window.clearTimeout(timer);
    }
  }, [confirm, onConfirmed, restoreFocus, timeoutMs]);

  return {
    state,
    failure,
    ref,
    open,
    close,
    confirm: () => void runConfirm(),
    /** Spread on the <dialog>: a click on the scrim (the dialog element itself) closes unless typing would be lost. */
    dialogProps: {
      ref,
      'data-state': state,
      'aria-busy': state === 'working',
      onClick: (event: { target: EventTarget; currentTarget: EventTarget }) => {
        if (event.target === event.currentTarget && state === 'open' && !hasTypedChanges?.()) close();
      },
    },
    confirmProps: { 'aria-busy': state === 'working', 'aria-disabled': state === 'working', onClick: () => void runConfirm() },
  };
}
