import { useId, useMemo, useState, type FocusEvent, type KeyboardEvent } from 'react';

/*
 * Controller "combobox" (components/controllers.json): closed ⇄ open | no-match, APG editable combobox with list
 * autocomplete and manual selection. Focus stays in the input; aria-activedescendant moves through the options. Arrow
 * keys never choose: Enter or a click does. Escape closes, and a second Escape (closed) clears the value.
 */
export type ComboboxState = 'closed' | 'open' | 'no-match';
export type ComboboxOption = { value: string; label: string };

export function useCombobox(options: ComboboxOption[], { initial = null as string | null, onChange }: { initial?: string | null; onChange?: (value: string | null) => void } = {}) {
  const [state, setState] = useState<ComboboxState>('closed');
  const [chosen, setChosen] = useState<string | null>(initial);
  const [text, setText] = useState(() => options.find((o) => o.value === initial)?.label ?? '');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const [announcement, setAnnouncement] = useState('');
  const base = useId();

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);

  const optionId = (index: number) => `${base}-option-${index}`;

  const open = (moveToChosen: boolean) => {
    const at = options.findIndex((o) => o.value === chosen);
    setQuery('');
    setActive(moveToChosen ? Math.max(0, at) : -1);
    setState('open');
  };

  const close = () => {
    setState('closed');
    setActive(-1);
    setQuery('');
  };

  const choose = (index: number) => {
    const option = visible[index];
    if (!option) return;
    setChosen(option.value);
    setText(option.label);
    onChange?.(option.value);
    close();
  };

  const type = (next: string) => {
    setText(next);
    setQuery(next);
    const q = next.trim().toLowerCase();
    const matches = q ? options.filter((o) => o.label.toLowerCase().includes(q)).length : options.length;
    setActive(-1);
    setState(matches ? 'open' : 'no-match');
    setAnnouncement(matches ? `${matches} option${matches === 1 ? '' : 's'}.` : 'No options. Choose Other to type your own.');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const count = visible.length;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (state === 'closed') open(!event.altKey);
        else if (state === 'open') setActive((i) => (i + 1) % count);
        break;
      case 'ArrowUp':
        if (state !== 'open') return;
        event.preventDefault();
        setActive((i) => (i <= 0 ? count - 1 : i - 1));
        break;
      case 'Enter':
        if (state !== 'open' || active < 0) return;
        event.preventDefault();
        choose(active);
        break;
      case 'Escape':
        event.preventDefault();
        if (state === 'closed') {
          setChosen(null);
          setText('');
          onChange?.(null);
        } else {
          close();
          setText(options.find((o) => o.value === chosen)?.label ?? '');
        }
        break;
    }
  };

  return {
    state,
    chosen,
    visible,
    active,
    announcement,
    toggle: () => (state === 'closed' ? open(true) : close()),
    inputProps: {
      role: 'combobox' as const,
      value: text,
      'aria-expanded': state !== 'closed',
      'aria-controls': `${base}-listbox`,
      'aria-autocomplete': 'list' as const,
      'aria-activedescendant': state === 'open' && active >= 0 ? optionId(active) : undefined,
      'data-state': state,
      onChange: (event: { target: { value: string } }) => type(event.target.value),
      onKeyDown,
      /** Tab or a click outside: close without choosing, keeping the last chosen value. */
      onBlur: (event: FocusEvent<HTMLInputElement>) => {
        if (state === 'closed') return;
        if (event.relatedTarget instanceof Node && document.getElementById(`${base}-listbox`)?.contains(event.relatedTarget)) return;
        close();
        setText(options.find((o) => o.value === chosen)?.label ?? '');
      },
    },
    listboxProps: { id: `${base}-listbox`, role: 'listbox' as const, hidden: state === 'closed' },
    optionProps: (index: number) => ({
      id: optionId(index),
      role: 'option' as const,
      'aria-selected': visible[index]?.value === chosen,
      'data-active': index === active ? true : undefined,
      // Keep focus in the input: choose on pointer down before the input blurs.
      onPointerDown: (event: { preventDefault: () => void }) => {
        event.preventDefault();
        choose(index);
      },
    }),
  };
}
