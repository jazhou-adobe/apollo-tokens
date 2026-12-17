import { useCallback, useRef, useState } from 'react';

/*
 * Controller "grown-up-gate" (components/controllers.json): closed → asking ⇄ wrong → passed.
 * Under Junior only: before mic or MIDI set-up, external links and data deletion, a modal asks for a four-digit number
 * written in words, typed as digits. A miss gives a new number; there is no lockout, no timer and no try count. Without
 * Junior the guarded action runs at once. Passing runs only the action it guarded.
 */
export type GrownUpGateState = 'closed' | 'asking' | 'wrong' | 'passed';

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const TEENS = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function belowHundred(n: number) {
  if (n < 10) return ONES[n];
  if (n < 20) return TEENS[n - 10];
  return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '');
}

/** 4072 → "four thousand and seventy-two". */
export function numberInWords(n: number) {
  const thousands = Math.floor(n / 1000);
  const hundreds = Math.floor((n % 1000) / 100);
  const rest = n % 100;
  const parts = [`${ONES[thousands]} thousand`];
  if (hundreds) parts.push(`${ONES[hundreds]} hundred`);
  if (rest) parts.push(`${hundreds || thousands ? 'and ' : ''}${belowHundred(rest)}`);
  return parts.join(' ');
}

const pickNumber = () => 1000 + Math.floor(Math.random() * 9000);

export function useGrownUpGate({ junior }: { junior: boolean }) {
  const [state, setState] = useState<GrownUpGateState>('closed');
  const [number, setNumber] = useState(pickNumber);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const answerRef = useRef<HTMLInputElement | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const guarded = useRef<(() => void) | null>(null);

  /** The guarded action: runs at once without Junior, otherwise after the check. */
  const request = useCallback(
    (action: () => void) => {
      if (!junior) return action();
      if (state === 'asking' || state === 'wrong') return;
      guarded.current = action;
      trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setNumber(pickNumber());
      setAnswer('');
      setError(null);
      setState('asking');
      dialogRef.current?.showModal();
      answerRef.current?.focus();
    },
    [junior, state],
  );

  const submit = () => {
    if (state !== 'asking' && state !== 'wrong') return;
    const digits = answer.replace(/\s/g, '');
    if (digits === '') {
      setError('Type the number as digits, for example 4072.');
      answerRef.current?.focus();
      return;
    }
    if (digits === String(number)) {
      dialogRef.current?.close();
      setState('passed');
      setError(null);
      const action = guarded.current;
      guarded.current = null;
      action?.();
      return;
    }
    setNumber(pickNumber());
    setAnswer('');
    setError("That number doesn't match. Here is a new one to type.");
    setAnnouncement("That number doesn't match. Here is a new one to type.");
    setState('wrong');
    answerRef.current?.focus();
  };

  const cancel = () => {
    if (state !== 'asking' && state !== 'wrong') return;
    dialogRef.current?.close();
    guarded.current = null;
    setState('closed');
    trigger.current?.focus();
  };

  return {
    state,
    words: numberInWords(number),
    answer,
    error,
    announcement,
    request,
    submit,
    cancel,
    dialogRef,
    dialogProps: {
      ref: dialogRef,
      'data-state': state,
      // Escape fires the native cancel event: route it through cancel() so focus returns to the trigger.
      onCancel: (event: { preventDefault: () => void }) => {
        event.preventDefault();
        cancel();
      },
    },
    answerProps: {
      ref: answerRef,
      inputMode: 'numeric' as const,
      autoComplete: 'off',
      value: answer,
      'aria-invalid': error ? true : undefined,
      onChange: (event: { target: { value: string } }) => setAnswer(event.target.value),
      onKeyDown: (event: { key: string; preventDefault: () => void }) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        submit();
      },
    },
  };
}
