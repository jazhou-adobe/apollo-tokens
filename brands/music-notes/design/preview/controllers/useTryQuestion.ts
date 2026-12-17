import { useCallback, useEffect, useReducer, useRef } from 'react';

/*
 * Controller "try-question" (components/controllers.json).
 * presenting → ready ⇄ part-answered → checking → feedback → presenting (next) | finished; paused on a lost audio
 * route; "Stop for now" → stopped from any live state, with no confirmation.
 * Every answer route (key release, shortcut, piano, MIDI, mic, tap) calls `record`, which fires answer-part or answer
 * exactly like the pointer does. A wrong answer is data for the feedback panel: nothing here shakes, times out or opens.
 */
export type TryQuestionState = 'presenting' | 'ready' | 'part-answered' | 'checking' | 'feedback' | 'paused' | 'stopped' | 'finished';
export type QuestionResult = 'correct' | 'incorrect' | 'partial';
export type AnswerRoute = 'buttons' | 'audio';

export type TryQuestionEvent =
  | { type: 'presented' }
  | { type: 'answer-part'; value: string }
  | { type: 'answer'; value: string }
  | { type: 'undo-part' }
  | { type: 'checked'; result: QuestionResult }
  | { type: 'hint' }
  | { type: 'replay' }
  | { type: 'next' }
  | { type: 'auto-advance' }
  | { type: 'input-lost' }
  | { type: 'input-restored' }
  | { type: 'use-buttons' }
  | { type: 'stop' };

export type TryQuestionContext = {
  state: TryQuestionState;
  /** Zero-based Question index. */
  index: number;
  total: number;
  /** Parts recorded so far for this Question (one for a single-part Question once answered). */
  parts: string[];
  result: QuestionResult | null;
  hinted: boolean;
  route: AnswerRoute;
};

/** The transition table of try-question, exactly as controllers.json lists it. Unlisted pairs leave the context as is. */
export function tryQuestionTransition(ctx: TryQuestionContext, event: TryQuestionEvent): TryQuestionContext {
  const { state } = ctx;
  switch (event.type) {
    case 'presented':
      return state === 'presenting' ? { ...ctx, state: 'ready', parts: [], result: null, hinted: false } : ctx;
    case 'answer-part':
      if (state === 'ready' || state === 'part-answered') return { ...ctx, state: 'part-answered', parts: [...ctx.parts, event.value] };
      return ctx;
    case 'undo-part':
      if (state !== 'part-answered') return ctx;
      return ctx.parts.length > 1 ? { ...ctx, parts: ctx.parts.slice(0, -1) } : { ...ctx, state: 'ready', parts: [] };
    case 'answer':
      if (state === 'ready' || state === 'part-answered') return { ...ctx, state: 'checking', parts: [...ctx.parts, event.value] };
      return ctx;
    case 'checked':
      return state === 'checking' ? { ...ctx, state: 'feedback', result: event.result } : ctx;
    case 'hint':
      return state === 'ready' || state === 'part-answered' ? { ...ctx, hinted: true } : ctx;
    case 'replay':
      return ctx; // ready, part-answered and feedback stay where they are; the sound is a side effect
    case 'next':
    case 'auto-advance':
      if (state !== 'feedback') return ctx;
      return ctx.index + 1 < ctx.total ? { ...ctx, state: 'presenting', index: ctx.index + 1 } : { ...ctx, state: 'finished' };
    case 'input-lost':
      return (state === 'ready' || state === 'part-answered') && ctx.route === 'audio' ? { ...ctx, state: 'paused' } : ctx;
    case 'input-restored':
      return state === 'paused' ? { ...ctx, state: ctx.parts.length ? 'part-answered' : 'ready' } : ctx;
    case 'use-buttons':
      return state === 'paused' ? { ...ctx, state: ctx.parts.length ? 'part-answered' : 'ready', route: 'buttons' } : ctx;
    case 'stop':
      return state !== 'stopped' && state !== 'finished' ? { ...ctx, state: 'stopped' } : ctx;
  }
}

export type TryQuestionOptions = {
  total: number;
  /** How many parts Question `index` takes (1 for a single answer, the number of Intervals, the notes in a bar). */
  partsFor: (index: number) => number;
  /** Compare the recorded parts with Question `index`. Local and synchronous; a held mic note settles before `record`. */
  check: (index: number, parts: string[]) => QuestionResult;
  route?: AnswerRoute;
  /** Auto-advance read time in seconds; null (the default) leaves it off. Only offered with a hands-free route. */
  autoAdvanceSeconds?: number | null;
  onReplay?: (index: number, state: TryQuestionState) => void;
  /** The Attempt is handed to try-result. */
  onEnd?: (outcome: 'finished' | 'stopped', ctx: TryQuestionContext) => void;
};

export function useTryQuestion({ total, partsFor, check, route = 'buttons', autoAdvanceSeconds = null, onReplay, onEnd }: TryQuestionOptions) {
  const [ctx, dispatch] = useReducer(tryQuestionTransition, {
    state: 'presenting',
    index: 0,
    total,
    parts: [],
    result: null,
    hinted: false,
    route,
  });
  const questionRef = useRef<HTMLElement | null>(null);
  const nextRef = useRef<HTMLButtonElement | null>(null);
  const readTimer = useRef<number | undefined>(undefined);

  // presenting → ready once the plate is drawn (one frame; the fold-up motion never delays it). Focus the Question.
  useEffect(() => {
    if (ctx.state !== 'presenting') return;
    const frame = requestAnimationFrame(() => {
      dispatch({ type: 'presented' });
      questionRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [ctx.state, ctx.index]);

  // checking → feedback: the comparison is local; focus moves to "Next Question".
  useEffect(() => {
    if (ctx.state !== 'checking') return;
    dispatch({ type: 'checked', result: check(ctx.index, ctx.parts) });
  }, [ctx.state, ctx.index, ctx.parts, check]);

  useEffect(() => {
    if (ctx.state === 'feedback') nextRef.current?.focus();
  }, [ctx.state]);

  // Optional auto-advance: only in feedback, only when turned on; restartReadTime() gives the learner more time.
  const startReadTime = useCallback(() => {
    window.clearTimeout(readTimer.current);
    if (autoAdvanceSeconds === null) return;
    readTimer.current = window.setTimeout(() => dispatch({ type: 'auto-advance' }), autoAdvanceSeconds * 1000);
  }, [autoAdvanceSeconds]);

  useEffect(() => {
    if (ctx.state === 'feedback') startReadTime();
    return () => window.clearTimeout(readTimer.current);
  }, [ctx.state, startReadTime]);

  useEffect(() => {
    if (ctx.state === 'finished' || ctx.state === 'stopped') onEnd?.(ctx.state, ctx);
  }, [ctx.state]);

  /** Every route answers through here: answer-part while parts remain after this one, answer for the last. */
  const record = useCallback(
    (value: string) => {
      const remaining = partsFor(ctx.index) - ctx.parts.length - 1;
      dispatch(remaining > 0 ? { type: 'answer-part', value } : { type: 'answer', value });
    },
    [ctx.index, ctx.parts.length, partsFor],
  );

  return {
    ...ctx,
    dispatch,
    record,
    undoPart: () => dispatch({ type: 'undo-part' }),
    hint: () => dispatch({ type: 'hint' }),
    replay: () => {
      if (ctx.state === 'ready' || ctx.state === 'part-answered' || ctx.state === 'feedback') onReplay?.(ctx.index, ctx.state);
      dispatch({ type: 'replay' });
    },
    next: () => dispatch({ type: 'next' }),
    stop: () => dispatch({ type: 'stop' }),
    inputLost: () => dispatch({ type: 'input-lost' }),
    inputRestored: () => dispatch({ type: 'input-restored' }),
    answerWithButtons: () => dispatch({ type: 'use-buttons' }),
    restartReadTime: startReadTime,
    questionRef,
    nextRef,
    /** Spread on mn-question: the state is observable and the region is focusable by script only. */
    regionProps: { 'data-state': ctx.state, tabIndex: -1, 'aria-busy': ctx.state === 'checking' },
  };
}
