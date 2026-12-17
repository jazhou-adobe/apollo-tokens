import { useCallback, useEffect, useRef, useState } from 'react';

/*
 * Controller "async-action" (components/controllers.json): idle | unavailable → busy → succeeded | failed.
 * Activation while busy is ignored (no double submit); the trigger keeps focus with aria-busy and aria-disabled, never the
 * disabled attribute. Every request has a timeout path. "Saved" stays until the next activation; nothing leaves on a timer.
 */
export type AsyncActionState = 'idle' | 'unavailable' | 'busy' | 'succeeded' | 'failed';
export type AsyncFailure = 'error' | 'timeout';

export type AsyncActionOptions = {
  /** When set, the action is unavailable and this reason is described on the trigger ("Choose a Trainer first"). */
  unavailableReason?: string | null;
  timeoutMs?: number;
};

const TIMEOUT = Symbol('timeout');

export function useAsyncAction<T>(action: (signal: AbortSignal) => Promise<T>, { unavailableReason = null, timeoutMs = 10000 }: AsyncActionOptions = {}) {
  const [state, setState] = useState<AsyncActionState>(unavailableReason ? 'unavailable' : 'idle');
  const [failure, setFailure] = useState<AsyncFailure | null>(null);
  const busy = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // enable / disable follow the precondition; a running request is never interrupted by it.
  useEffect(() => {
    setState((s) => (unavailableReason && s === 'idle' ? 'unavailable' : !unavailableReason && s === 'unavailable' ? 'idle' : s));
  }, [unavailableReason]);

  const run = useCallback(async (): Promise<T | undefined> => {
    if (busy.current || unavailableReason) return undefined;
    busy.current = true;
    setFailure(null);
    setState('busy');
    const controller = new AbortController();
    const { promise: timeout, reject } = Promise.withResolvers<never>();
    const timer = window.setTimeout(() => {
      reject(TIMEOUT);
      controller.abort();
    }, timeoutMs);
    try {
      const result = await Promise.race([action(controller.signal), timeout]);
      if (mounted.current) setState('succeeded');
      return result;
    } catch (reason) {
      if (mounted.current) {
        setFailure(reason === TIMEOUT ? 'timeout' : 'error');
        setState('failed');
      }
      return undefined;
    } finally {
      window.clearTimeout(timer);
      busy.current = false;
    }
  }, [action, unavailableReason, timeoutMs]);

  return {
    state,
    failure,
    run,
    /** Spread on the trigger; pair aria-describedby with the reason when unavailable. */
    buttonProps: {
      'aria-busy': state === 'busy',
      'aria-disabled': state === 'busy' || state === 'unavailable',
      'data-state': state,
      onClick: () => void run(),
    },
  };
}
