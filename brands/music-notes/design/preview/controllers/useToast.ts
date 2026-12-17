import { useSyncExternalStore, type FocusEvent } from 'react';

/*
 * Controller "toast" (components/controllers.json): hidden ⇄ shown, one toast at a time.
 * The page has one polite role="status" region (mn-toast-region, rendered empty at first paint). Showing a toast replaces
 * any toast already there; nothing leaves on a timer, only Dismiss, the toast's action (Undo) or a newer toast. A toast
 * never takes focus. While a Try is in progress toasts are dropped: saves are silent and problems are inline.
 */
export type ToastTone = 'success' | 'info' | 'warning';
export type ToastAction = { label: string; run: () => ToastInput | void };
export type ToastInput = { tone: ToastTone; message: string; action?: ToastAction };
export type Toast = ToastInput & { id: number };
export type ToastState = 'hidden' | 'shown';

let current: Toast | null = null;
let nextId = 1;
let tryInProgress = false;
/** Where focus was before it entered the toast; it goes back there when the toast leaves. */
let focusBefore: HTMLElement | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function leave(next: Toast | null) {
  const hadFocus = typeof document !== 'undefined' && document.activeElement?.closest('.mn-toast');
  current = next;
  emit();
  if (hadFocus && focusBefore?.isConnected) focusBefore.focus();
  focusBefore = null;
}

/** The page's single toast slot. Call from any event handler; the region renders whatever is current. */
export const toaster = {
  show(input: ToastInput) {
    if (tryInProgress) return; // hidden → hidden: dropped during a Try
    if (current) leave({ ...input, id: nextId++ });
    else {
      current = { ...input, id: nextId++ };
      emit();
    }
  },
  dismiss(id?: number) {
    if (!current || (id !== undefined && id !== current.id)) return;
    leave(null);
  },
  /** Run the toast's action; a follow-up toast it returns replaces this one, otherwise the toast leaves. */
  act(id: number) {
    if (!current || current.id !== id || !current.action) return;
    const followUp = current.action.run();
    leave(followUp ? { ...followUp, id: nextId++ } : null);
  },
  /** try-question sets this while a Try runs. */
  setTryInProgress(value: boolean) {
    tryInProgress = value;
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  current: () => current,
};

export function useToast() {
  const toast = useSyncExternalStore(toaster.subscribe, toaster.current, () => null);
  return {
    state: (toast ? 'shown' : 'hidden') as ToastState,
    toast,
    show: toaster.show,
    dismiss: toaster.dismiss,
    act: toaster.act,
    /** Spread on mn-toast: remembers where focus came from when the person tabs into it. */
    toastProps: {
      onFocus: (event: FocusEvent<HTMLElement>) => {
        if (event.relatedTarget instanceof HTMLElement && !event.currentTarget.contains(event.relatedTarget)) focusBefore = event.relatedTarget;
      },
    },
  };
}
