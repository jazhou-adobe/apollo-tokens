'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './Icon';
import { useLandmarkName } from './landmark-scope';
import { MidiStatus } from './music/audio';
import { Piano } from './music/piano';
import { Staff } from './music/staff';
import { pitchFromMidi, pitchWords, type Clef, type Pitch } from './music/theory';
import { NotationSample } from './NotationSample';
import { ListRow } from './primitives';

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
  const navName = useLandmarkName('Teacher');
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
            <nav className="mn-side-nav" aria-label={navName}>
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

// ---------- coverage additions: error summary, date field, range picker, search, combobox, row selection, banner, grown-up check ----------

export type SummaryError = { fieldId: string; message: string };

/** Moves focus to a field from an error summary link, scrolling its label into view (GOV.UK behaviour). */
function focusField(fieldId: string) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  const label = document.querySelector(`label[for="${fieldId}"]`) ?? field.closest('fieldset')?.querySelector('legend') ?? field;
  label.scrollIntoView({ block: 'start' });
  field.focus({ preventScroll: true });
}

/** GOV.UK error summary: one linked line per field error, focused when it appears after a submit. */
export function ErrorSummary({ errors, focusOnMount = true, title = 'There is a problem' }: { errors: SummaryError[]; focusOnMount?: boolean; title?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (focusOnMount) ref.current?.focus();
  }, [focusOnMount, errors]);
  return (
    <div ref={ref} className="mn-error-summary" role="alert" tabIndex={-1} aria-labelledby={titleId}>
      <h2 id={titleId} className="mn-error-summary__title">
        <Icon name="warning" />
        {title}
      </h2>
      <ul className="mn-error-summary__list">
        {errors.map((error) => (
          <li key={error.fieldId}>
            <a
              href={`#${error.fieldId}`}
              onClick={(event) => {
                event.preventDefault();
                focusField(error.fieldId);
              }}
            >
              {error.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

const WORDS_FORMAT = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const SHORT_FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const DAY_MS = 86_400_000;

function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "Fri 12 Mar": weekday, day and month, the way a teacher writes a due date. */
export function dateInWords(value: string): string | null {
  const date = parseIsoDate(value);
  return date ? WORDS_FORMAT.format(date) : null;
}

/** One date: a native date input with the date in words under it ("Due Fri 12 Mar"). */
export function DateField({ id, label, hint, defaultValue, error, prefix, onChange }: { id: string; label: string; hint?: string; defaultValue: string; error?: string; prefix?: string; onChange?: (value: string) => void }) {
  const [value, setValue] = useState(defaultValue);
  const words = dateInWords(value);
  const describedBy = [hint ? `${id}-hint` : '', `${id}-words`, error ? `${id}-error` : ''].filter(Boolean).join(' ');
  return (
    <div className="mn-field mn-date-field">
      <label htmlFor={id} className="mn-field__label">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mn-field__hint">
          {hint}
        </p>
      ) : null}
      <input
        id={id}
        type="date"
        className="mn-input mn-date-field__input"
        value={value}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        onChange={(event) => {
          setValue(event.target.value);
          onChange?.(event.target.value);
        }}
      />
      <p id={`${id}-words`} className="mn-date-field__words">
        <Icon name="calendar" />
        {words ? `${prefix ? `${prefix} ` : ''}${words}` : 'No date chosen yet'}
      </p>
      {error ? (
        <p id={`${id}-error`} className="mn-field__error">
          <Icon name="close" /> {error}
        </p>
      ) : null}
    </div>
  );
}

/** A date range (History and results filters): two native dates in a fieldset; the end can't come before the start. */
export function DateRangeField({ legend, defaultFrom, defaultTo }: { legend: string; defaultFrom: string; defaultTo: string }) {
  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);
  const base = useId();
  const start = parseIsoDate(from);
  const end = parseIsoDate(to);
  const backwards = !!start && !!end && end < start;
  const days = start && end && !backwards ? Math.round((end.getTime() - start.getTime()) / DAY_MS) + 1 : null;
  const words = start && end && !backwards ? `${SHORT_FORMAT.format(start)} to ${SHORT_FORMAT.format(end)}, ${days} ${days === 1 ? 'day' : 'days'}` : null;
  return (
    <fieldset className="mn-date-field" data-range="true" aria-describedby={`${base}-words${backwards ? ` ${base}-error` : ''}`}>
      <legend className="mn-field__label">{legend}</legend>
      <div className="mn-date-field__range">
        <div className="mn-field">
          <label htmlFor={`${base}-from`} className="mn-field__label">
            From
          </label>
          <input id={`${base}-from`} type="date" className="mn-input mn-date-field__input" value={from} onChange={(event) => setFrom(event.target.value)} />
        </div>
        <div className="mn-field">
          <label htmlFor={`${base}-to`} className="mn-field__label">
            To
          </label>
          <input
            id={`${base}-to`}
            type="date"
            className="mn-input mn-date-field__input"
            value={to}
            min={from || undefined}
            aria-invalid={backwards ? 'true' : undefined}
            aria-describedby={backwards ? `${base}-error` : undefined}
            onChange={(event) => setTo(event.target.value)}
          />
        </div>
      </div>
      <p id={`${base}-words`} className="mn-date-field__words">
        <Icon name="calendar" />
        {words ?? 'Choose both dates'}
      </p>
      {backwards ? (
        <p id={`${base}-error`} className="mn-field__error">
          <Icon name="close" /> Choose an end date on or after {start ? SHORT_FORMAT.format(start) : 'the start date'}.
        </p>
      ) : null}
    </fieldset>
  );
}

// Note range picker

const SPELL: Record<number, string> = { [-1]: 'b', 0: '', 1: '#' };
const staffPitch = (pitch: Pitch) => `${pitch.letter}${SPELL[pitch.alter] ?? ''}${pitch.octave}`;
const pitchShort = (pitch: Pitch) => `${pitch.letter}${pitch.alter === 1 ? '♯' : pitch.alter === -1 ? '♭' : ''}${pitch.octave}`;

type RangeState = 'choosing' | 'listening-low' | 'listening-high' | 'heard';

/**
 * Lowest and highest note: two steppers under a small staff showing both notes, or (with MIDI) "Play your lowest and
 * highest key". In the preview the on-screen piano stands in for the MIDI keyboard.
 */
export function RangePicker({
  legend = 'Your note range',
  clef = 'treble',
  limits = [55, 88],
  initial = [55, 76],
  midi = 'connected',
}: {
  legend?: string;
  clef?: Clef;
  /** Lowest and highest MIDI note numbers the instrument can reach. */
  limits?: [number, number];
  initial?: [number, number];
  midi?: 'connected' | 'unsupported' | 'none';
}) {
  const [low, setLow] = useState(initial[0]);
  const [high, setHigh] = useState(initial[1]);
  const [state, setState] = useState<RangeState>('choosing');
  const base = useId();
  const statusRef = useRef<HTMLParagraphElement>(null);
  const lowPitch = pitchFromMidi(low);
  const highPitch = pitchFromMidi(high);

  function heardKey(_: Pitch, number: number) {
    if (state === 'listening-low') {
      setLow(number);
      setState('listening-high');
    } else if (state === 'listening-high') {
      setLow(Math.min(low, number));
      setHigh(Math.max(low, number));
      setState('heard');
    }
  }

  const status: Record<RangeState, string> = {
    choosing: 'Choose with the buttons, or play the keys.',
    'listening-low': 'Play your lowest key.',
    'listening-high': `Heard ${pitchShort(lowPitch)}. Now play your highest key.`,
    heard: `Your range is ${pitchShort(lowPitch)} to ${pitchShort(highPitch)}.`,
  };

  function end(which: 'low' | 'high') {
    const value = which === 'low' ? low : high;
    const set = which === 'low' ? setLow : setHigh;
    const min = which === 'low' ? limits[0] : low + 1;
    const max = which === 'low' ? high - 1 : limits[1];
    const pitch = pitchFromMidi(value);
    const id = `${base}-${which}`;
    const name = which === 'low' ? 'Lowest note' : 'Highest note';
    const reason = value <= min ? (which === 'low' ? 'The lowest note this instrument plays.' : 'Just above your lowest note.') : value >= max ? (which === 'low' ? 'Just below your highest note.' : 'The highest note this instrument plays.') : '';
    function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
      const moves: Record<string, number> = { ArrowUp: 1, ArrowDown: -1, PageUp: 12, PageDown: -12 };
      if (event.key in moves) set(Math.min(max, Math.max(min, value + moves[event.key])));
      else if (event.key === 'Home') set(min);
      else if (event.key === 'End') set(max);
      else return;
      event.preventDefault();
    }
    return (
      <div className="mn-range-picker__end">
        <label htmlFor={id} className="mn-field__label">
          {name}
        </label>
        <div className="mn-number-stepper">
          <button type="button" className="mn-number-stepper__decrement" aria-label={`${name} lower`} aria-disabled={value <= min ? 'true' : undefined} aria-describedby={reason && value <= min ? `${id}-reason` : undefined} onClick={() => value > min && set(value - 1)}>
            <Icon name="minus" />
          </button>
          <input
            id={id}
            className="mn-input mn-number-stepper__value mn-range-picker__value"
            role="spinbutton"
            readOnly
            aria-valuenow={value}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuetext={pitchWords(pitch)}
            value={pitchShort(pitch)}
            onKeyDown={onKeyDown}
          />
          <button type="button" className="mn-number-stepper__increment" aria-label={`${name} higher`} aria-disabled={value >= max ? 'true' : undefined} aria-describedby={reason && value >= max ? `${id}-reason` : undefined} onClick={() => value < max && set(value + 1)}>
            <Icon name="plus" />
          </button>
        </div>
        {reason ? (
          <p id={`${id}-reason`} className="mn-field__hint">
            {reason}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <fieldset className="mn-range-picker" data-state={state}>
      <legend className="mn-field__label">{legend}</legend>
      <div className="mn-range-picker__staff">
        <Staff
          clef={clef}
          bars={[{ notes: [{ pitch: staffPitch(lowPitch), duration: 'whole', name: true }] }, { notes: [{ pitch: staffPitch(highPitch), duration: 'whole', name: true }], barline: 'final' }]}
          description={`${clef[0].toUpperCase()}${clef.slice(1)} clef. Lowest note ${pitchWords(lowPitch)}, highest note ${pitchWords(highPitch)}.`}
          phrase={2}
        />
      </div>
      <div className="mn-range-picker__ends">
        {end('low')}
        {end('high')}
      </div>
      {midi === 'none' ? null : (
        <div className="mn-range-picker__listen">
          <MidiStatus state={midi === 'connected' ? 'connected' : 'unsupported'} compact={midi === 'connected'} />
          {midi === 'connected' ? (
            <>
              <button
                type="button"
                className={state === 'choosing' || state === 'heard' ? 'mn-button mn-button--secondary' : 'mn-button mn-button--ghost'}
                onClick={() => {
                  setState(state === 'choosing' || state === 'heard' ? 'listening-low' : 'choosing');
                  statusRef.current?.focus();
                }}
              >
                <Icon name={state === 'choosing' || state === 'heard' ? 'midi' : 'close'} className="mn-button__icon" />
                <span>{state === 'choosing' ? 'Play your lowest and highest key' : state === 'heard' ? 'Play them again' : 'Stop listening'}</span>
              </button>
              <p ref={statusRef} className="mn-range-picker__status" role="status" tabIndex={-1}>
                {state === 'listening-low' || state === 'listening-high' ? <Icon name="midi" /> : state === 'heard' ? <Icon name="check" /> : <Icon name="info" />}
                <span>{status[state]}</span>
              </p>
              {state === 'listening-low' || state === 'listening-high' ? (
                <div className="mn-preview-stack" data-gap="tight">
                  <span className="mn-preview-caption">Preview: the on-screen piano stands in for your MIDI keyboard.</span>
                  <Piano from="C3" octaves={3} onKey={heardKey} />
                </div>
              ) : null}
            </>
          ) : (
            <p className="mn-range-picker__status">
              <Icon name="info" />
              <span>Choose your notes with the buttons above instead.</span>
            </p>
          )}
        </div>
      )}
    </fieldset>
  );
}

/** Search field: clear button, a live count in words and a no-match line that offers a way back. */
export function SearchField({
  label,
  items,
  noun,
  placeholder,
  onQueryChange,
  showList = true,
  count: countOverride,
}: {
  label: string;
  items: string[];
  noun: [string, string];
  placeholder?: string;
  /** Called with every new query, so a table below can filter itself. */
  onQueryChange?: (query: string) => void;
  /** Render the matching names as list rows; false when another component shows the results. */
  showList?: boolean;
  /** Number of matches when another component filters (defaults to matches among `items`). */
  count?: number;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const trimmed = query.trim().toLowerCase();
  const matches = trimmed ? items.filter((item) => item.toLowerCase().includes(trimmed)) : items;
  const matchCount = countOverride ?? matches.length;
  const count = `${matchCount} ${matchCount === 1 ? noun[0] : noun[1]}`;
  function update(next: string) {
    setQuery(next);
    onQueryChange?.(next);
  }
  function clear() {
    update('');
    inputRef.current?.focus();
  }
  return (
    <div className="mn-search">
      <label htmlFor={id} className="mn-field__label">
        {label}
      </label>
      <div className="mn-search__box">
        <Icon name="search" className="mn-search__icon" />
        <input
          ref={inputRef}
          id={id}
          type="search"
          className="mn-input mn-search__input"
          value={query}
          placeholder={placeholder}
          autoComplete="off"
          aria-describedby={`${id}-count`}
          onChange={(event) => update(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && query) {
              event.preventDefault();
              clear();
            }
          }}
        />
        <button type="button" className="mn-icon-button mn-search__clear" aria-label="Clear search" hidden={!query} onClick={clear}>
          <Icon name="close" />
        </button>
      </div>
      <p id={`${id}-count`} className="mn-search__count" role="status">
        {trimmed ? (matchCount ? `${count} match “${query.trim()}”` : `No ${noun[1]} match “${query.trim()}” (${items.length} in total)`) : count}
      </p>
      {matchCount ? (
        showList ? (
          <ul className="mn-preview-list">
            {matches.map((item) => (
              <ListRow key={item} title={item} />
            ))}
          </ul>
        ) : null
      ) : (
        <div className="mn-search__empty">
          <p>
            No {noun[1]} called “{query.trim()}”. Check the spelling, or search by first name.
          </p>
          <button type="button" className="mn-button mn-button--secondary" data-size="sm" onClick={clear}>
            Clear search
          </button>
        </div>
      )}
    </div>
  );
}

/** APG editable combobox with list autocomplete: type to filter, arrows move, Enter chooses, Escape closes then clears. */
export function Combobox({ label, options, hint, defaultValue = '', otherLabel }: { label: string; options: string[]; hint?: string; defaultValue?: string; otherLabel?: string }) {
  const [value, setValue] = useState(defaultValue);
  const [chosen, setChosen] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const listId = `${id}-listbox`;
  const typed = value.trim().toLowerCase();
  const filtering = typed && value !== chosen;
  const shown = filtering ? options.filter((option) => option.toLowerCase().includes(typed)) : options;
  const otherChosen = !!otherLabel && chosen === otherLabel;
  useDismiss(open, () => setOpen(false), wrapRef);

  function choose(option: string) {
    setValue(option);
    setChosen(option);
    setOpen(false);
    setActive(-1);
    inputRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        if (!event.altKey) setActive(Math.max(0, shown.indexOf(chosen)));
      } else setActive((active + 1) % Math.max(1, shown.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActive(active <= 0 ? shown.length - 1 : active - 1);
    } else if (event.key === 'Enter') {
      if (open && active >= 0 && shown[active]) {
        event.preventDefault();
        choose(shown[active]);
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (open) setOpen(false);
      else {
        setValue('');
        setChosen('');
      }
      setActive(-1);
    } else if (event.key === 'Tab') setOpen(false);
  }

  const describedBy = [hint ? `${id}-hint` : '', otherChosen ? `${id}-other-note` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className="mn-field">
      <label htmlFor={id} className="mn-field__label">
        {label}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mn-field__hint">
          {hint}
        </p>
      ) : null}
      <div ref={wrapRef} className="mn-combobox">
        <input
          ref={inputRef}
          id={id}
          className="mn-input mn-combobox__input"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && active >= 0 && shown[active] ? `${id}-option-${active}` : undefined}
          aria-describedby={describedBy}
          autoComplete="off"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onClick={() => setOpen(!open)}
          onKeyDown={onKeyDown}
        />
        <button type="button" className="mn-icon-button mn-combobox__toggle" tabIndex={-1} aria-label={`Show all ${label.toLowerCase()} options`} aria-expanded={open} aria-controls={listId} onClick={() => { setOpen(!open); inputRef.current?.focus(); }}>
          <Icon name="chevron-down" />
        </button>
        <ul id={listId} className="mn-combobox__listbox" role="listbox" aria-label={label} hidden={!open}>
          {shown.map((option, index) => (
            <li
              key={option}
              id={`${id}-option-${index}`}
              className="mn-combobox__option"
              role="option"
              aria-selected={option === chosen}
              data-active={index === active ? 'true' : undefined}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
            >
              {option === chosen ? <Icon name="check" /> : <span aria-hidden="true" />}
              <span>{option}</span>
            </li>
          ))}
          {shown.length ? null : (
            <li className="mn-combobox__empty" role="presentation">
              Nothing called “{value.trim()}”.{otherLabel ? ` Choose ${otherLabel} to type your own.` : ''}
            </li>
          )}
        </ul>
      </div>
      <p className="mn-visually-hidden" role="status">
        {open && filtering ? `${shown.length} ${shown.length === 1 ? 'option' : 'options'}` : ''}
      </p>
      {otherChosen ? (
        <div className="mn-field">
          <label htmlFor={`${id}-other`} className="mn-field__label">
            Your instrument
          </label>
          <p id={`${id}-other-note`} className="mn-field__hint">
            Trainers still work; mic answers use concert pitch until your teacher sets a transposition.
          </p>
          <input id={`${id}-other`} className="mn-input" placeholder="For example, oboe" aria-describedby={`${id}-other-note`} />
        </div>
      ) : null}
    </div>
  );
}

export type SelectableRow = { id: string; name: string; cells: ReactNode[] };

/** Table row selection with a sticky bulk tray ("3 selected"); select-all goes mixed when some rows are chosen. */
export function SelectableTable({ caption, columns, rows, actions = ['Assign…', 'Move to class…', 'Remove from class…'] }: { caption: string; columns: string[]; rows: SelectableRow[]; actions?: string[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const allRef = useRef<HTMLInputElement>(null);
  const all = selected.length === rows.length && rows.length > 0;
  const some = selected.length > 0 && !all;
  useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = some;
  }, [some]);
  const toggle = (rowId: string) => setSelected(selected.includes(rowId) ? selected.filter((item) => item !== rowId) : [...selected, rowId]);
  const names = rows.filter((row) => selected.includes(row.id)).map((row) => row.name);
  const regionName = useLandmarkName(caption);
  return (
    <div className="mn-preview-stack">
      <div className="mn-table__scroll" role="region" aria-label={regionName} tabIndex={0}>
        <table className="mn-table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col" className="mn-table__select">
                <label className="mn-checkbox">
                  <input ref={allRef} type="checkbox" checked={all} aria-checked={some ? 'mixed' : all} onChange={() => setSelected(all ? [] : rows.map((row) => row.id))} />
                  <span className="mn-visually-hidden">Select all {rows.length} students</span>
                </label>
              </th>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const on = selected.includes(row.id);
              return (
                <tr key={row.id} data-state={on ? 'selected' : undefined}>
                  <td className="mn-table__select">
                    <label className="mn-checkbox">
                      <input type="checkbox" checked={on} onChange={() => toggle(row.id)} />
                      <span className="mn-visually-hidden">Select {row.name}</span>
                    </label>
                  </td>
                  <th scope="row">{row.name}</th>
                  {row.cells.map((cell, index) => (
                    <td key={index}>{cell}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mn-tray" data-sticky="true" hidden={!selected.length}>
        <span className="mn-tray__label" role="status">
          <strong>{selected.length} selected</strong>
          {names.length ? <span className="mn-visually-hidden">: {names.join(', ')}</span> : null}
        </span>
        <div className="mn-tray__actions">
          {actions.map((action) => (
            <button key={action} type="button" className={action.startsWith('Remove') ? 'mn-button mn-button--destructive' : 'mn-button mn-button--secondary'} data-size="sm">
              {action}
            </button>
          ))}
          <button type="button" className="mn-button mn-button--ghost" data-size="sm" onClick={() => setSelected([])}>
            Clear selection
          </button>
        </div>
      </div>
    </div>
  );
}

/** Page-wide notice: stays until the person dismisses it; never timed, never shown during a Try. */
export function Banner({ tone = 'info', title, children, action, live = false, className }: { tone?: 'info' | 'warning' | 'destructive'; title: string; children?: ReactNode; action?: ReactNode; live?: boolean; className?: string }) {
  const [shown, setShown] = useState(true);
  const againRef = useRef<HTMLButtonElement>(null);
  if (!shown) {
    return (
      <button
        ref={againRef}
        type="button"
        className="mn-button mn-button--ghost"
        data-size="sm"
        onClick={() => setShown(true)}
      >
        Show the “{title}” notice again (preview only)
      </button>
    );
  }
  return (
    <div className={className ? `mn-banner ${className}` : 'mn-banner'} data-tone={tone === 'info' ? undefined : tone} role={live ? 'status' : undefined}>
      <span className="mn-banner__mark">
        <Icon name={tone === 'info' ? 'info' : tone === 'warning' ? 'warning' : 'close'} />
      </span>
      <div className="mn-banner__body">
        <p className="mn-banner__title">
          {title}
        </p>
        {children ? <p>{children}</p> : null}
        {action ? <div className="mn-banner__actions">{action}</div> : null}
      </div>
      <button
        type="button"
        className="mn-icon-button mn-banner__dismiss"
        aria-label={`Dismiss: ${title}`}
        onClick={() => {
          setShown(false);
          requestAnimationFrame(() => againRef.current?.focus());
        }}
      >
        <Icon name="close" />
      </button>
    </div>
  );
}

// Grown-up check

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function underHundred(value: number) {
  return value < 20 ? ONES[value] : `${TENS[Math.floor(value / 10)]}${value % 10 ? `-${ONES[value % 10]}` : ''}`;
}

/** 1000–9999 in British English words: "four thousand, two hundred and seven". */
export function numberInWords(value: number) {
  const thousands = Math.floor(value / 1000);
  const hundreds = Math.floor((value % 1000) / 100);
  const rest = value % 100;
  const parts = [`${ONES[thousands]} thousand`];
  if (hundreds) parts.push(`${ONES[hundreds]} hundred${rest ? ` and ${underHundred(rest)}` : ''}`);
  else if (rest) parts.push(`and ${underHundred(rest)}`);
  return hundreds ? parts.join(', ') : parts.join(' ');
}

const GATE_NUMBERS = [4207, 7316, 2894, 6052, 9143, 3608];

const GATE_COPY = {
  mic: { title: 'Ask a grown-up to set up the microphone', why: 'Music Notes listens on this device only. Nothing is recorded or sent anywhere. A grown-up decides whether to allow it.', done: 'Microphone set-up is open.' },
  midi: { title: 'Ask a grown-up to connect a MIDI keyboard', why: 'Your browser will ask for permission to use MIDI devices. A grown-up decides whether to allow it.', done: 'MIDI set-up is open.' },
  link: { title: 'Ask a grown-up before leaving Music Notes', why: 'This link opens a website that Music Notes does not look after.', done: 'The link would open in a new tab now.' },
  delete: { title: "Ask a grown-up to delete Sam's practice History", why: 'Deleting History removes every Try and Attempt on this device. It cannot be undone.', done: 'The delete confirmation would open now.' },
} as const;

/**
 * Grown-up check (Junior only): before mic or MIDI set-up, external links and deleting data. A number written in words
 * to type as digits: easy for an adult, slow for a young child, and never a timed puzzle. Not security; a speed bump.
 */
export function GrownUpGate({ purpose, triggerLabel }: { purpose: keyof typeof GATE_COPY; triggerLabel: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(false);
  const [passed, setPassed] = useState(false);
  const titleId = useId();
  const fieldId = useId();
  const copy = GATE_COPY[purpose];
  const target = GATE_NUMBERS[round % GATE_NUMBERS.length];
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="mn-button mn-button--secondary"
        onClick={() => {
          setAnswer('');
          setError(false);
          setPassed(false);
          ref.current?.showModal();
        }}
      >
        <Icon name={purpose === 'mic' ? 'mic' : purpose === 'midi' ? 'midi' : purpose === 'link' ? 'external' : 'trash'} className="mn-button__icon" />
        <span>{triggerLabel}</span>
      </button>
      {passed ? (
        <p className="mn-preview-caption" role="status">
          Grown-up check passed. {copy.done}
        </p>
      ) : null}
      <dialog ref={ref} className="mn-dialog mn-grown-up-gate" aria-labelledby={titleId} aria-describedby={`${fieldId}-why`} onClose={() => triggerRef.current?.focus()}>
        <form
          method="dialog"
          className="mn-preview-contents"
          noValidate
          onSubmit={(event) => {
            if (answer.replace(/\D/g, '') === String(target)) {
              setPassed(true);
              return;
            }
            event.preventDefault();
            setError(true);
            setAnswer('');
            setRound(round + 1);
            document.getElementById(fieldId)?.focus();
          }}
        >
          <div className="mn-dialog__head">
            <h2 id={titleId} className="mn-preview-heading-md">
              {copy.title}
            </h2>
            <button type="button" className="mn-icon-button" aria-label="Close" onClick={() => ref.current?.close()}>
              <Icon name="close" />
            </button>
          </div>
          <div className="mn-dialog__body">
            <p id={`${fieldId}-why`} className="mn-grown-up-gate__why">
              {copy.why}
            </p>
            <div className="mn-field">
              <label htmlFor={fieldId} className="mn-field__label">
                Grown-ups: type this number in digits
              </label>
              <p id={`${fieldId}-question`} className="mn-grown-up-gate__question">
                {numberInWords(target)}
              </p>
              <input
                id={fieldId}
                className="mn-input mn-grown-up-gate__answer"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                value={answer}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={`${fieldId}-question${error ? ` ${fieldId}-error` : ''}`}
                onChange={(event) => setAnswer(event.target.value)}
              />
              {error ? (
                <p id={`${fieldId}-error`} className="mn-field__error">
                  <Icon name="close" /> That number doesn&apos;t match. Here is a new one to type.
                </p>
              ) : null}
            </div>
          </div>
          <div className="mn-dialog__actions">
            <button type="button" className="mn-button mn-button--secondary" onClick={() => ref.current?.close()}>
              Cancel
            </button>
            <button type="submit" className="mn-button">
              Continue
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

/** Opens the browser's print dialog; the print stylesheet does the rest. Hidden from print itself. */
export function PrintButton({ label = 'Print this report' }: { label?: string }) {
  return (
    <button type="button" className="mn-button mn-button--secondary" data-print="hide" onClick={() => window.print()}>
      <span>{label}</span>
    </button>
  );
}

/** A small "New assignment" form: submit with gaps to see the error summary take focus and link to each field. */
export function ErrorSummaryFormDemo() {
  const [errors, setErrors] = useState<SummaryError[]>([]);
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState('');
  const [attempts, setAttempts] = useState('0');
  const base = useId();
  const nameId = `${base}-name`;
  const attemptsId = `${base}-attempts`;
  const nameError = errors.find((error) => error.fieldId === nameId)?.message;
  const attemptsError = errors.find((error) => error.fieldId === attemptsId)?.message;
  return (
    <form
      className="mn-preview-stack"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const next: SummaryError[] = [];
        if (!name.trim()) next.push({ fieldId: nameId, message: 'Enter a name for the assignment, for example Week 3: Intervals.' });
        const count = Number(attempts);
        if (!/^\d+$/.test(attempts) || count < 1 || count > 10) next.push({ fieldId: attemptsId, message: 'Enter a number of Tries from 1 to 10.' });
        setErrors(next);
        setSaved(next.length === 0);
      }}
    >
      {errors.length ? <ErrorSummary errors={errors} /> : null}
      <div className="mn-field">
        <label htmlFor={nameId} className="mn-field__label">
          Assignment name
        </label>
        {nameError ? (
          <p id={`${nameId}-error`} className="mn-field__error">
            <Icon name="close" /> {nameError}
          </p>
        ) : null}
        <input id={nameId} className="mn-input" value={name} aria-invalid={nameError ? 'true' : undefined} aria-describedby={nameError ? `${nameId}-error` : undefined} onChange={(event) => setName(event.target.value)} />
      </div>
      <div className="mn-field">
        <label htmlFor={attemptsId} className="mn-field__label">
          Tries each student should make
        </label>
        {attemptsError ? (
          <p id={`${attemptsId}-error`} className="mn-field__error">
            <Icon name="close" /> {attemptsError}
          </p>
        ) : null}
        <input id={attemptsId} className="mn-input mn-date-field__input" inputMode="numeric" value={attempts} aria-invalid={attemptsError ? 'true' : undefined} aria-describedby={attemptsError ? `${attemptsId}-error` : undefined} onChange={(event) => setAttempts(event.target.value)} />
      </div>
      <div className="mn-preview-row">
        <button type="submit" className="mn-button">
          Save assignment
        </button>
      </div>
      <p className="mn-preview-caption" role="status">
        {saved ? 'Assignment saved (example).' : ''}
      </p>
    </form>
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
