'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './Icon';
import { NotationSample } from './NotationSample';

// Interactive core components for the /design preview: the parts that need state or keyboard behaviour (APG patterns).
// Each one renders only mn-* classes from the Class index, with state on ARIA or data-* attributes.

// ---------- inputs ----------

export function Switch({ label, defaultOn = false }: { label: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button type="button" role="switch" className="mn-switch" aria-checked={on} onClick={() => setOn(!on)}>
      <span>{label}</span>
      <span aria-hidden="true">{on ? 'On' : 'Off'}</span>
    </button>
  );
}

/** Single-select chips: the radio group pattern (arrows move and select, Tab leaves the group). */
export function ChipRadioGroup({ label, options, defaultValue, glyphs }: { label: string; options: string[]; defaultValue: string; glyphs?: Record<string, string> }) {
  const [value, setValue] = useState(defaultValue);
  const labelId = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  function onKeyDown(event: KeyboardEvent, index: number) {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    setValue(options[next]);
    refs.current[next]?.focus();
  }
  return (
    <div className="mn-preview-stack" data-gap="tight">
      <span id={labelId} className="mn-field__label">
        {label}
      </span>
      <div className="mn-chip-group" role="radiogroup" aria-labelledby={labelId}>
        {options.map((option, index) => {
          const checked = option === value;
          return (
            <button
              key={option}
              ref={(node) => {
                refs.current[index] = node;
              }}
              type="button"
              role="radio"
              className="mn-chip"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => setValue(option)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              {checked ? <Icon name="check" /> : null}
              {glyphs?.[option] ? (
                <span className="font-music mn-preview-chip-glyph" aria-hidden="true">
                  {glyphs[option]}
                </span>
              ) : null}
              <span>{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Multi-select chips: a labelled group of toggle buttons. */
export function ChipToggleGroup({ label, options, defaultValues }: { label: string; options: string[]; defaultValues: string[] }) {
  const [values, setValues] = useState(defaultValues);
  const labelId = useId();
  return (
    <div className="mn-preview-stack" data-gap="tight">
      <span id={labelId} className="mn-field__label">
        {label}
      </span>
      <div className="mn-chip-group" role="group" aria-labelledby={labelId}>
        {options.map((option) => {
          const pressed = values.includes(option);
          return (
            <button
              key={option}
              type="button"
              className="mn-chip"
              aria-pressed={pressed}
              onClick={() => setValues(pressed ? values.filter((item) => item !== option) : [...values, option])}
            >
              {pressed ? <Icon name="check" /> : null}
              <span>{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function RadioGroup({ legend, name, options, defaultValue }: { legend: string; name: string; options: string[]; defaultValue: string }) {
  const [value, setValue] = useState(defaultValue);
  return (
    <fieldset className="mn-preview-fieldset">
      <legend className="mn-field__label">{legend}</legend>
      {options.map((option) => (
        <label key={option} className="mn-radio">
          <input type="radio" name={name} value={option} checked={value === option} onChange={() => setValue(option)} />
          <span>{option}</span>
        </label>
      ))}
    </fieldset>
  );
}

const STAFF_SIZES = ['Small', 'Medium', 'Large'];
const STAFF_SCALE = ['1', '1.5', '2'];

/** The staff-size slider with its live one-bar preview staff. */
export function StaffSizeSlider() {
  const [index, setIndex] = useState(1);
  const id = useId();
  const valueText = `Staff size: ${STAFF_SIZES[index].toLowerCase()}`;
  return (
    <div className="mn-slider" style={{ '--mn-slider-fill': `${(index / (STAFF_SIZES.length - 1)) * 100}%` } as CSSProperties}>
      <label htmlFor={id} className="mn-field__label">
        Staff size
      </label>
      <input id={id} type="range" min={0} max={STAFF_SIZES.length - 1} step={1} value={index} aria-valuetext={valueText} onChange={(event) => setIndex(Number(event.target.value))} />
      <output htmlFor={id} className="mn-slider__value">
        {valueText}
      </output>
      <div className="mn-preview-plate" style={{ '--mn-preview-staff-scale': STAFF_SCALE[index] } as CSSProperties}>
        <NotationSample label={`One bar at ${STAFF_SIZES[index].toLowerCase()} staff size: G, B, D, G.`} notes={[{ step: 2 }, { step: 4 }, { step: 6 }, { step: 9 }]} />
      </div>
    </div>
  );
}

export function VolumeSlider() {
  const [value, setValue] = useState(70);
  const id = useId();
  return (
    <div className="mn-slider" style={{ '--mn-slider-fill': `${value}%` } as CSSProperties}>
      <label htmlFor={id} className="mn-field__label">
        Metronome volume
      </label>
      <input id={id} type="range" min={0} max={100} step={5} value={value} aria-valuetext={`Volume ${value}%`} onChange={(event) => setValue(Number(event.target.value))} />
      <output htmlFor={id} className="mn-slider__value">
        Volume {value}%
      </output>
    </div>
  );
}

const QUARTER_NOTE = '\uECA5';

/** Tempo stepper: the APG spinbutton on the value, icon buttons either side. */
export function TempoStepper({ min = 40, max = 100, step = 2, initial = 72 }: { min?: number; max?: number; step?: number; initial?: number }) {
  const [value, setValue] = useState(initial);
  const id = useId();
  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const moves: Record<string, number> = { ArrowUp: step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 };
    if (event.key in moves) setValue(clamp(value + moves[event.key]));
    else if (event.key === 'Home') setValue(min);
    else if (event.key === 'End') setValue(max);
    else return;
    event.preventDefault();
  }
  const valueText = `${value} crotchet beats a minute`;
  return (
    <div className="mn-field">
      <label htmlFor={id} className="mn-field__label">
        Tempo
      </label>
      <p id={`${id}-hint`} className="mn-field__hint">
        Tempo in crotchet beats a minute.
        {value === min ? ' Slowest tempo for this Level.' : value === max ? ' Fastest tempo for this Level.' : ''}
      </p>
      <div className="mn-number-stepper">
        <button
          type="button"
          className="mn-number-stepper__decrement"
          aria-label={`Slower, ${clamp(value - step)} a minute`}
          aria-disabled={value === min ? 'true' : undefined}
          aria-describedby={`${id}-hint`}
          onClick={() => setValue(clamp(value - step))}
        >
          <Icon name="minus" />
        </button>
        <span className="mn-preview-row" data-align="center" data-gap="tight">
          <span className="font-music mn-preview-tempo-glyph" aria-hidden="true">
            {QUARTER_NOTE}
          </span>
          <span aria-hidden="true">=</span>
          <input
            id={id}
            className="mn-input mn-number-stepper__value"
            role="spinbutton"
            inputMode="numeric"
            aria-valuenow={value}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuetext={valueText}
            aria-describedby={`${id}-hint`}
            value={value}
            onChange={(event) => {
              const next = Number(event.target.value.replace(/\D/g, ''));
              if (!Number.isNaN(next)) setValue(next);
            }}
            onBlur={() => setValue(clamp(value))}
            onKeyDown={onKeyDown}
          />
        </span>
        <button
          type="button"
          className="mn-number-stepper__increment"
          aria-label={`Faster, ${clamp(value + step)} a minute`}
          aria-disabled={value === max ? 'true' : undefined}
          aria-describedby={`${id}-hint`}
          onClick={() => setValue(clamp(value + step))}
        >
          <Icon name="plus" />
        </button>
      </div>
    </div>
  );
}

// ---------- navigation ----------

export function Tabs({ label, tabs }: { label: string; tabs: { id: string; label: string; content: ReactNode }[] }) {
  const [selected, setSelected] = useState(tabs[0].id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  function onKeyDown(event: KeyboardEvent, index: number) {
    const last = tabs.length - 1;
    const target = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index - 1 + tabs.length) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? last : -1;
    if (target < 0) return;
    event.preventDefault();
    setSelected(tabs[target].id);
    refs.current[target]?.focus();
  }
  return (
    <div className="mn-tabs">
      <div className="mn-tabs__list" role="tablist" aria-label={label}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`${base}-${tab.id}-tab`}
            className="mn-tabs__tab"
            aria-selected={tab.id === selected}
            aria-controls={`${base}-${tab.id}-panel`}
            tabIndex={tab.id === selected ? 0 : -1}
            onClick={() => setSelected(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div key={tab.id} id={`${base}-${tab.id}-panel`} className="mn-tabs__panel" role="tabpanel" aria-labelledby={`${base}-${tab.id}-tab`} tabIndex={0} hidden={tab.id !== selected}>
          {tab.content}
        </div>
      ))}
    </div>
  );
}

// ---------- menus ----------

type MenuItem =
  | { kind: 'item'; label: string; icon?: 'settings' | 'user' | 'trash' | 'edit' | 'external' | 'history'; destructive?: boolean }
  | { kind: 'radio'; label: string; checked: boolean; group: string }
  | { kind: 'separator' };

function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) close();
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open, close, ref]);
}

/** APG Menu Button: arrows wrap, Home/End jump, letters move to a match, Escape closes and returns focus. */
export function MenuButton({ trigger, label, items, className, iconOnly }: { trigger: ReactNode; label: string; items: MenuItem[]; className?: string; iconOnly?: boolean }) {
  const [open, setOpen] = useState(false);
  const [checked, setChecked] = useState(() => items.find((item): item is Extract<MenuItem, { kind: 'radio' }> => item.kind === 'radio' && item.checked)?.label ?? '');
  const wrapRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const menuId = useId();
  const actionable = items.map((item, index) => (item.kind === 'separator' ? -1 : index)).filter((index) => index >= 0);

  const close = () => setOpen(false);
  useDismiss(open, close, wrapRef);

  function focusItem(position: number) {
    const index = actionable[(position + actionable.length) % actionable.length];
    itemRefs.current[index]?.focus();
  }

  function openAt(position: number) {
    setOpen(true);
    requestAnimationFrame(() => focusItem(position));
  }

  function onTriggerKey(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openAt(0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openAt(-1);
    }
  }

  function onMenuKey(event: KeyboardEvent) {
    const current = actionable.indexOf(itemRefs.current.findIndex((node) => node === document.activeElement));
    if (event.key === 'ArrowDown') focusItem(current + 1);
    else if (event.key === 'ArrowUp') focusItem(current - 1);
    else if (event.key === 'Home') focusItem(0);
    else if (event.key === 'End') focusItem(-1);
    else if (event.key === 'Escape') {
      close();
      triggerRef.current?.focus();
    } else if (event.key === 'Tab') close();
    else if (event.key.length === 1 && /\S/.test(event.key)) {
      const key = event.key.toLowerCase();
      const match = actionable.findIndex((index, position) => {
        const item = items[index];
        return position > current && item.kind !== 'separator' && item.label.toLowerCase().startsWith(key);
      });
      if (match >= 0) focusItem(match);
      return;
    } else return;
    event.preventDefault();
  }

  function choose(item: MenuItem) {
    if (item.kind === 'radio') setChecked(item.label);
    close();
    triggerRef.current?.focus();
  }

  return (
    <span ref={wrapRef} className={className}>
      <button
        ref={triggerRef}
        type="button"
        className={iconOnly ? 'mn-icon-button' : 'mn-button mn-button--ghost'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={iconOnly ? label : undefined}
        onClick={() => (open ? close() : openAt(0))}
        onKeyDown={onTriggerKey}
      >
        {trigger}
      </button>
      <div id={menuId} className="mn-menu" role="menu" aria-label={label} hidden={!open} onKeyDown={onMenuKey}>
        {items.map((item, index) =>
          item.kind === 'separator' ? (
            <hr key={index} className="mn-divider" role="separator" />
          ) : (
            <button
              key={item.label}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              className="mn-menu__item"
              role={item.kind === 'radio' ? 'menuitemradio' : 'menuitem'}
              aria-checked={item.kind === 'radio' ? checked === item.label : undefined}
              data-tone={item.kind === 'item' && item.destructive ? 'destructive' : undefined}
              tabIndex={-1}
              onClick={() => choose(item)}
            >
              {item.kind === 'radio' ? checked === item.label ? <Icon name="check" /> : <span className="mn-preview-icon-gap" aria-hidden="true" /> : item.icon ? <Icon name={item.icon} /> : null}
              <span>{item.label}</span>
            </button>
          ),
        )}
      </div>
    </span>
  );
}

export function AccountMenu() {
  return (
    <MenuButton
      className="mn-account-menu"
      label="Account: Alex Rivera"
      trigger={
        <>
          <span className="mn-avatar" data-size="sm" data-hue={2} aria-hidden="true">
            AR
          </span>
          <span>Alex Rivera</span>
          <Icon name="chevron-down" />
        </>
      }
      items={[
        { kind: 'item', label: 'Settings', icon: 'settings' },
        { kind: 'radio', label: 'Alex (adult learner)', checked: true, group: 'learner' },
        { kind: 'radio', label: 'Sam (Junior)', checked: false, group: 'learner' },
        { kind: 'item', label: 'Teacher view', icon: 'user' },
        { kind: 'separator' },
        { kind: 'item', label: 'Sign out', icon: 'external' },
      ]}
    />
  );
}

export function RowOverflowMenu({ name }: { name: string }) {
  return (
    <MenuButton
      className="mn-preview-anchor"
      iconOnly
      label={`More actions for ${name}`}
      trigger={<Icon name="menu" />}
      items={[
        { kind: 'item', label: 'Open History', icon: 'history' },
        { kind: 'item', label: 'Rename…', icon: 'edit' },
        { kind: 'separator' },
        { kind: 'item', label: 'Remove from class…', icon: 'trash', destructive: true },
      ]}
    />
  );
}

// ---------- overlays ----------

function useDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const open = () => ref.current?.showModal();
  const close = () => {
    ref.current?.close();
  };
  return { ref, triggerRef, open, close };
}

/** Destructive confirmation: alertdialog, focus starts on Cancel, the button names the result, working and failed states. */
export function DeleteDialogDemo() {
  const { ref, triggerRef, open, close } = useDialog();
  const [state, setState] = useState<'idle' | 'working' | 'failed'>('idle');
  const titleId = useId();
  const descId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="mn-button mn-button--destructive"
        onClick={() => {
          setState('idle');
          open();
          cancelRef.current?.focus();
        }}
      >
        <Icon name="trash" className="mn-button__icon" />
        <span>Delete assignment…</span>
      </button>
      <dialog
        ref={ref}
        className="mn-dialog"
        role="alertdialog"
        aria-labelledby={titleId}
        aria-describedby={descId}
        aria-busy={state === 'working' ? 'true' : undefined}
        onCancel={(event) => {
          if (state === 'working') event.preventDefault();
        }}
        onClose={() => triggerRef.current?.focus()}
      >
        <div className="mn-dialog__head">
          <h2 id={titleId} className="mn-preview-heading-md">
            Delete the Week 3 assignment?
          </h2>
          <button type="button" className="mn-icon-button" aria-label="Close" onClick={close} disabled={state === 'working'}>
            <Icon name="close" />
          </button>
        </div>
        <div className="mn-dialog__body">
          <p id={descId}>12 students lose it from their home screen. Attempts they already made stay in their History.</p>
          {state === 'failed' ? (
            <div className="mn-alert" data-tone="destructive" role="alert">
              <span className="mn-alert__mark">
                <Icon name="close" />
              </span>
              <div className="mn-alert__body">
                <strong className="mn-preview-label">We couldn&apos;t delete it</strong>
                <p>Nothing changed. Check your connection and try again.</p>
              </div>
            </div>
          ) : null}
        </div>
        <div className="mn-dialog__actions">
          <button ref={cancelRef} type="button" className="mn-button mn-button--secondary" onClick={close} autoFocus disabled={state === 'working'}>
            Cancel
          </button>
          <button
            type="button"
            className="mn-button mn-button--destructive"
            aria-busy={state === 'working' ? 'true' : undefined}
            onClick={() => {
              setState('working');
              // Preview only: the illustrative delete fails once, so the failed state can be seen.
              window.setTimeout(() => setState('failed'), 900);
            }}
          >
            <Icon name="trash" className="mn-button__icon" />
            <span>{state === 'working' ? 'Deleting…' : 'Delete assignment'}</span>
          </button>
        </div>
      </dialog>
    </>
  );
}

/** Task dialog: focus starts in the first field. */
export function RenameDialogDemo() {
  const { ref, triggerRef, open, close } = useDialog();
  const titleId = useId();
  const fieldId = useId();
  return (
    <>
      <button ref={triggerRef} type="button" className="mn-button mn-button--secondary" onClick={open}>
        <Icon name="edit" className="mn-button__icon" />
        <span>Rename assignment…</span>
      </button>
      <dialog ref={ref} className="mn-dialog" aria-labelledby={titleId} onClose={() => triggerRef.current?.focus()}>
        <form method="dialog" className="mn-preview-contents">
          <div className="mn-dialog__head">
            <h2 id={titleId} className="mn-preview-heading-md">
              Rename assignment
            </h2>
            <button type="button" className="mn-icon-button" aria-label="Close" onClick={close}>
              <Icon name="close" />
            </button>
          </div>
          <div className="mn-dialog__body">
            <div className="mn-field">
              <label htmlFor={fieldId} className="mn-field__label">
                Name
              </label>
              <p id={`${fieldId}-hint`} className="mn-field__hint">
                Students see this on their home screen.
              </p>
              <input id={fieldId} className="mn-input" defaultValue="Week 3: Intervals, Level 2" aria-describedby={`${fieldId}-hint`} autoFocus />
            </div>
          </div>
          <div className="mn-dialog__actions">
            <button type="button" className="mn-button mn-button--secondary" onClick={close}>
              Cancel
            </button>
            <button type="submit" className="mn-button">
              Save name
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

const SHEETS = {
  end: { title: 'Edit students for Week 3', open: 'Edit students…', action: 'Save students' },
  bottom: { title: 'Filter History', open: 'Filters…', action: 'Show 12 Attempts' },
  start: { title: 'Teacher navigation', open: 'Open navigation', action: 'Close navigation' },
} as const;

export function SheetDemo({ side }: { side: keyof typeof SHEETS }) {
  const { ref, triggerRef, open, close } = useDialog();
  const titleId = useId();
  const sheet = SHEETS[side];
  return (
    <>
      <button ref={triggerRef} type="button" className="mn-button mn-button--secondary" onClick={open}>
        <span>{sheet.open}</span>
      </button>
      <dialog ref={ref} className="mn-sheet" data-side={side} aria-labelledby={titleId} onClose={() => triggerRef.current?.focus()}>
        <div className="mn-dialog__head">
          <h2 id={titleId} className="mn-preview-heading-md">
            {sheet.title}
          </h2>
          <button type="button" className="mn-icon-button" aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="mn-dialog__body">
          {side === 'start' ? (
            <nav className="mn-side-nav" aria-label="Teacher">
              {['Classes', 'Students', 'Assignments', 'Results'].map((item, index) => (
                <a key={item} className="mn-side-nav__item" href="#cc-overlays" aria-current={index === 2 ? 'page' : undefined} onClick={close}>
                  {item}
                </a>
              ))}
            </nav>
          ) : side === 'bottom' ? (
            <ChipToggleGroup label="Trainer" options={['Intervals', 'Key signatures', 'Rhythm', 'Terms and Signs']} defaultValues={['Intervals']} />
          ) : (
            <div className="mn-preview-stack">
              {['Maya', 'Jun', 'Priya', 'Tom'].map((name, index) => (
                <label key={name} className="mn-checkbox">
                  <input type="checkbox" defaultChecked={index < 3} />
                  <span>{name}</span>
                </label>
              ))}
            </div>
          )}
        </div>
        <div className="mn-dialog__actions">
          {side === 'start' ? null : (
            <button type="button" className="mn-button mn-button--secondary" onClick={close}>
              Cancel
            </button>
          )}
          <button type="button" className="mn-button" onClick={close}>
            {sheet.action}
          </button>
        </div>
      </dialog>
    </>
  );
}

/** Toggletip: an icon-only help button opens a non-modal bubble; its text goes into a status paragraph on open. */
export function Toggletip({ term, children }: { term: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const close = () => setOpen(false);
  useDismiss(open, close, wrapRef);
  return (
    <span ref={wrapRef} className="mn-preview-anchor" onKeyDown={(event) => event.key === 'Escape' && close()}>
      <button type="button" className="mn-icon-button" data-size="sm" aria-label={`What is ${term}?`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="info" />
      </button>
      <span className="mn-popover" hidden={!open}>
        <span role="status">{open ? children : null}</span>
      </span>
    </span>
  );
}

/** Label tooltip: repeats the icon button's name on hover or focus; Escape dismisses; hoverable; touch never opens it. */
export function TooltipButton({ icon, label }: { icon: 'replay' | 'settings' | 'metronome'; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="mn-preview-anchor"
      onPointerEnter={(event) => event.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      <button type="button" className="mn-icon-button" aria-label={label}>
        <Icon name={icon} />
      </button>
      <span className="mn-tooltip" aria-hidden="true" hidden={!open}>
        {label}
      </span>
    </span>
  );
}

/** One toast region, empty at first paint; a newer toast replaces the older; nothing leaves on a timer. */
export function ToastDemo() {
  const [toast, setToast] = useState<{ tone?: 'success' | 'warning'; text: string; undo: boolean } | null>(null);
  return (
    <>
      <div className="mn-preview-row">
        <button type="button" className="mn-button" onClick={() => setToast({ tone: 'success', text: 'Assignment sent to 12 students.', undo: true })}>
          Send assignment
        </button>
        <button type="button" className="mn-button mn-button--secondary" onClick={() => setToast({ text: 'Settings saved.', undo: false })}>
          Save settings
        </button>
        <button type="button" className="mn-button mn-button--secondary" onClick={() => setToast({ tone: 'warning', text: 'Piano sounds are still loading. You can answer with the buttons.', undo: false })}>
          Show a warning toast
        </button>
      </div>
      <div className="mn-toast-region" role="status">
        {toast ? (
          <div className="mn-toast" data-tone={toast.tone}>
            <Icon name={toast.tone === 'warning' ? 'warning' : toast.tone === 'success' ? 'check' : 'info'} />
            <span>{toast.text}</span>
            {toast.undo ? (
              <button type="button" className="mn-button mn-button--ghost" data-size="sm" onClick={() => setToast({ text: 'Assignment not sent.', undo: false })}>
                Undo
              </button>
            ) : null}
            <button type="button" className="mn-icon-button" data-size="sm" aria-label="Dismiss" onClick={() => setToast(null)}>
              <Icon name="close" />
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}

// ---------- buttons ----------

export function ToggleButtonDemo() {
  const [pressed, setPressed] = useState(false);
  return (
    <button type="button" className="mn-button mn-button--secondary" aria-pressed={pressed} onClick={() => setPressed(!pressed)}>
      {pressed ? <Icon name="check" className="mn-button__icon" /> : null}
      <span>Show note names</span>
    </button>
  );
}

export function BusyButtonDemo() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      className="mn-button"
      aria-busy={busy ? 'true' : undefined}
      onClick={() => {
        if (busy) return;
        setBusy(true);
        window.setTimeout(() => setBusy(false), 1600);
      }}
    >
      <span>{busy ? 'Saving…' : 'Save assignment'}</span>
    </button>
  );
}
