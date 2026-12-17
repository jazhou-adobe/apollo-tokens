import { useId, useState } from 'react';

/*
 * Controller "field-validation" (components/controllers.json): pristine → dirty → valid | invalid.
 * Never validates while pristine; first on blur after typing; once invalid, on every input so the error clears the moment
 * it is fixed; submit validates whatever the state. Choice controls (select, checkbox, radio, chips) have no typing
 * phase and validate at once. The message names the problem and the fix.
 */
export type FieldState = 'pristine' | 'dirty' | 'valid' | 'invalid';
export type FieldKind = 'text' | 'choice';

/** Returns null when valid, or the message ("Enter a class code of 6 letters, for example KXPRMV."). */
export type Validator<T> = (value: T) => string | null;

export function useFieldValidation<T = string>(initial: T, validate: Validator<T>, { kind = 'text' as FieldKind, hintId }: { kind?: FieldKind; hintId?: string } = {}) {
  const [value, setValue] = useState<T>(initial);
  const [state, setState] = useState<FieldState>('pristine');
  const [error, setError] = useState<string | null>(null);
  const errorId = useId();

  const check = (next: T): FieldState => {
    const message = validate(next);
    setError(message);
    return message ? 'invalid' : 'valid';
  };

  const input = (next: T) => {
    setValue(next);
    if (kind === 'choice' || state === 'invalid') setState(check(next));
    else if (state === 'pristine' || state === 'valid') setState('dirty');
  };

  const blur = () => {
    if (state === 'dirty') setState(check(value));
  };

  /** Validate now (form submit); returns true when valid. */
  const submit = () => {
    const next = check(value);
    setState(next);
    return next === 'valid';
  };

  const describedBy = [hintId, state === 'invalid' ? errorId : null].filter(Boolean).join(' ') || undefined;

  return {
    value,
    state,
    error: state === 'invalid' ? error : null,
    errorId,
    input,
    blur,
    submit,
    /** Spread on the control; render `error` in .mn-field__error with id={errorId}. */
    controlProps: {
      'aria-invalid': state === 'invalid' ? true : undefined,
      'aria-describedby': describedBy,
      'data-state': state,
      onBlur: blur,
    },
  };
}
