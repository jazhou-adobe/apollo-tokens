'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { exitThen, usePresence } from '../../../controllers/useMotion';
import { useTableSelection } from '../../../controllers/useTableSelection';
import { Banner } from '../../demos';
import { Icon } from '../../Icon';

// Live demos for the Enter and leave group (components/motion.json). Overlays are contained in their demo stage.

/** Close a native dialog after its recipe's exit has run. */
function useExitingDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelExit = useRef<(() => void) | null>(null);
  const open = () => {
    cancelExit.current?.();
    cancelExit.current = null;
    ref.current?.showModal();
  };
  const close = () => {
    const dialog = ref.current;
    if (!dialog?.open || dialog.dataset.presence === 'closing') return;
    cancelExit.current = exitThen(dialog, 'fast', () => dialog.close());
  };
  return { ref, open, close };
}

/**
 * dialog-enter: rises from the centre with its scrim; Close, Escape or an action sends it away faster.
 * A task dialog (rename an assignment), never a Try action: "Stop for now" never confirms (components/overlays.md).
 */
export function DialogDemo() {
  const { ref, open, close } = useExitingDialog();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const fieldId = useId();
  const [name, setName] = useState('Week 3: Intervals, Level 2');
  // A task dialog focuses its first field on open (modal-dialog); the motion never delays it.
  const openDialog = () => {
    if (inputRef.current) inputRef.current.value = name;
    open();
    inputRef.current?.focus();
    inputRef.current?.select();
  };
  return (
    <>
      <div className="mn-mdemo-toolbar">
        <button ref={triggerRef} type="button" className="mn-button mn-button--secondary" onClick={openDialog}>
          <Icon name="edit" className="mn-button__icon" />
          <span>Rename assignment…</span>
        </button>
        <p className="mn-preview-caption">
          Assignment: <strong>{name}</strong>
        </p>
      </div>
      <dialog
        ref={ref}
        className="mn-dialog mn-motion-dialog"
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => triggerRef.current?.focus()}
      >
        <form
          className="mn-preview-contents"
          onSubmit={(event) => {
            event.preventDefault();
            const next = inputRef.current?.value.trim();
            if (next) setName(next);
            close();
          }}
        >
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
              <input ref={inputRef} id={fieldId} className="mn-input" defaultValue={name} aria-describedby={`${fieldId}-hint`} />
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

const SIDES = [
  { side: 'end', label: 'From the end edge', title: 'Choose students' },
  { side: 'bottom', label: 'From the bottom', title: 'Practice settings' },
  { side: 'start', label: 'From the start edge', title: 'Teacher menu' },
] as const;

/** sheet-slide: each sheet slides in from its own edge and back to it. */
export function SheetDemo() {
  const { ref, open, close } = useExitingDialog();
  const [side, setSide] = useState<(typeof SIDES)[number]>(SIDES[0]);
  const triggers = useRef(new Map<string, HTMLButtonElement>());
  const titleId = useId();
  return (
    <>
      <div className="mn-mdemo-toolbar">
        {SIDES.map((entry) => (
          <button
            key={entry.side}
            ref={(element) => {
              if (element) triggers.current.set(entry.side, element);
            }}
            type="button"
            className="mn-button mn-button--secondary"
            onClick={() => {
              setSide(entry);
              open();
            }}
          >
            {entry.label}
          </button>
        ))}
      </div>
      <dialog
        ref={ref}
        className="mn-sheet mn-motion-sheet"
        data-side={side.side}
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => triggers.current.get(side.side)?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="mn-dialog__head">
          <h2 id={titleId} className="mn-preview-heading-md">
            {side.title}
          </h2>
          <button type="button" className="mn-icon-button" aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="mn-dialog__body">
          <p>Slides in on the drawer curve and back to the edge it came from, faster.</p>
        </div>
        <div className="mn-dialog__actions">
          <button type="button" className="mn-button" onClick={close}>
            Done
          </button>
        </div>
      </dialog>
    </>
  );
}

/** popover-origin: a toggletip grows out of its button's corner and shrinks back into it. */
export function PopoverDemo() {
  const [open, setOpen] = useState(false);
  const presence = usePresence<HTMLSpanElement>(open);
  const wrapRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);
  return (
    <p className="mn-preview-row" data-align="center">
      <span>A fermata holds the note longer than written</span>
      <span ref={wrapRef} className="mn-mdemo-anchor" onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}>
        <button type="button" className="mn-icon-button" data-size="sm" aria-label="What is a fermata?" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name="info" />
        </button>
        {presence.mounted ? (
          <span ref={presence.ref} className="mn-popover mn-motion-popover" data-presence={presence.state}>
            <span role="status">{open ? 'Fermata: hold this note or rest for longer than its value, at the performer’s judgement.' : null}</span>
          </span>
        ) : null}
      </span>
    </p>
  );
}

const MENU_ITEMS = ['Sort by date', 'Sort by Trainer', 'Sort by grade'];

/** menu-origin: grows out of the corner under its button; choosing or Escape shrinks it back. */
export function MenuDemo() {
  const [open, setOpen] = useState(false);
  const [sort, setSort] = useState(MENU_ITEMS[0]);
  const presence = usePresence<HTMLDivElement>(open);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();
  useEffect(() => {
    if (open) itemRefs.current[MENU_ITEMS.indexOf(sort)]?.focus();
  }, [open, sort]);
  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };
  const onMenuKey = (event: KeyboardEvent) => {
    const index = itemRefs.current.indexOf(document.activeElement as HTMLButtonElement);
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step !== undefined) {
      event.preventDefault();
      itemRefs.current[(index + step + MENU_ITEMS.length) % MENU_ITEMS.length]?.focus();
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      close();
    }
  };
  return (
    <div className="mn-mdemo-toolbar">
      <span className="mn-mdemo-anchor">
        <button
          ref={buttonRef}
          type="button"
          className="mn-button mn-button--secondary"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen(!open)}
        >
          <Icon name="filter" className="mn-button__icon" />
          <span>{sort}</span>
        </button>
        {presence.mounted ? (
          <div ref={presence.ref} id={menuId} className="mn-menu mn-motion-menu" role="menu" aria-label="Sort History" data-presence={presence.state} onKeyDown={onMenuKey}>
            {MENU_ITEMS.map((item, index) => (
              <button
                key={item}
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                type="button"
                className="mn-menu__item"
                role="menuitemradio"
                aria-checked={item === sort}
                tabIndex={-1}
                onClick={() => {
                  setSort(item);
                  close();
                }}
              >
                {item}
              </button>
            ))}
          </div>
        ) : null}
      </span>
    </div>
  );
}

type Presence = 'open' | 'replaced' | 'dismissed';
type ShownToast = { id: number; text: string; tone?: 'success' | 'warning'; presence: Presence };

const TOASTS = [
  { label: 'Send assignment', text: 'Assignment sent to 12 students.', tone: 'success' },
  { label: 'Save settings', text: 'Settings saved.' },
  { label: 'Sounds loading', text: 'Piano sounds are still loading. You can answer with the buttons.', tone: 'warning' },
] as const;

/** toast-replace: a new toast rises over the old, which steps back; Dismiss sinks it the way it came. */
export function ToastDemo() {
  const [toasts, setToasts] = useState<ShownToast[]>([]);
  const nextId = useRef(1);
  const regionRef = useRef<HTMLDivElement>(null);

  const leave = (presence: Exclude<Presence, 'open'>) => setToasts((list) => list.map((toast) => (toast.presence === 'open' ? { ...toast, presence } : toast)));
  const show = (text: string, tone?: 'success' | 'warning') => {
    leave('replaced');
    setToasts((list) => [...list, { id: nextId.current++, text, tone, presence: 'open' }]);
  };

  // Unmount each leaving toast when its exit animation ends.
  useEffect(() => {
    const region = regionRef.current;
    if (!region) return;
    const cancels = [...region.querySelectorAll<HTMLElement>('.mn-toast:not([data-presence="open"])')].map((element) =>
      exitThen(element, 'fast', () => setToasts((list) => list.filter((toast) => String(toast.id) !== element.dataset.toastId))),
    );
    return () => cancels.forEach((cancel) => cancel());
  }, [toasts]);

  return (
    <div className="mn-mdemo-toast-stage">
      <div className="mn-mdemo-toolbar">
        {TOASTS.map((source) => (
          <button key={source.label} type="button" className="mn-button mn-button--secondary" onClick={() => show(source.text, 'tone' in source ? source.tone : undefined)}>
            {source.label}
          </button>
        ))}
      </div>
      <div ref={regionRef} className="mn-toast-region mn-motion-toast" role="status">
        {toasts.map((toast) => {
          const leaving = toast.presence !== 'open';
          return (
            <div key={toast.id} className="mn-toast" data-tone={toast.tone} data-toast-id={toast.id} data-presence={toast.presence} aria-hidden={leaving || undefined} inert={leaving || undefined}>
              <Icon name={toast.tone === 'warning' ? 'warning' : toast.tone === 'success' ? 'check' : 'info'} />
              <span>{toast.text}</span>
              <button type="button" className="mn-icon-button" data-size="sm" aria-label="Dismiss" onClick={() => leave('dismissed')}>
                <Icon name="close" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** disclosure-unfold: the chevron turns and the content fades in below the summary. */
export function DisclosureDemo() {
  return (
    <details className="mn-disclosure mn-motion-disclosure">
      <summary>
        <Icon name="chevron-right" />
        Why is E to C a minor 6th?
      </summary>
      <div>
        <p>Count the letter names E F G A B C: six, so it is a 6th. E to C spans eight semitones, one fewer than a major 6th, so it is minor.</p>
      </div>
    </details>
  );
}

const TABS = [
  { id: 'week', label: 'This week', body: '4 days practised, 52 minutes in all.' },
  { id: 'month', label: 'This month', body: '15 days practised, 3 hours 10 minutes in all.' },
  { id: 'all', label: 'All time', body: '61 days practised since September.' },
];

/** tabs-switch: the underline changes by colour; the new panel fades in. */
export function TabsDemo() {
  const [selected, setSelected] = useState(TABS[0].id);
  const base = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = (index + step + TABS.length) % TABS.length;
    setSelected(TABS[next].id);
    tabRefs.current[next]?.focus();
  };
  return (
    <div className="mn-tabs mn-motion-tabs">
      <div className="mn-tabs__list" role="tablist" aria-label="Practice time">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            id={`${base}-${tab.id}-tab`}
            type="button"
            role="tab"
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
      {TABS.map((tab) => (
        <div key={tab.id} id={`${base}-${tab.id}-panel`} className="mn-tabs__panel" role="tabpanel" aria-labelledby={`${base}-${tab.id}-tab`} tabIndex={0} hidden={tab.id !== selected}>
          <p>{tab.body}</p>
        </div>
      ))}
    </div>
  );
}

const HISTORY = ['Intervals · Level 2 · Grade B', 'Key signatures · Level 1 · Grade A', 'Rhythm · Level 1 · Grade C'];

/** skeleton-loading: three bounded breaths while busy; the rows fade in in the same space. */
export function SkeletonDemo() {
  const [busy, setBusy] = useState(true);
  const timer = useRef<number | undefined>(undefined);
  const load = () => {
    window.clearTimeout(timer.current);
    setBusy(true);
    timer.current = window.setTimeout(() => setBusy(false), 2400);
  };
  useEffect(() => {
    load();
    return () => window.clearTimeout(timer.current);
  }, []);
  return (
    <div className="mn-preview-stack">
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--secondary" onClick={load}>
          <Icon name="replay" className="mn-button__icon" />
          <span>Load again</span>
        </button>
        <span className="mn-preview-caption" role="status">
          {busy ? 'Loading your History…' : 'History loaded.'}
        </span>
      </div>
      <ul className="mn-mdemo-loading mn-motion-skeleton" aria-busy={busy} aria-label="History">
        {HISTORY.map((row) => (busy ? <li key={row} className="mn-skeleton" data-shape="row" /> : <li key={row}>{row}</li>))}
      </ul>
    </div>
  );
}

const NOTICES = [
  { tone: 'warning', title: 'You are offline', body: 'Tries still work. Your Attempts save on this device and sync when you are back online.' },
  { tone: 'info', title: 'Back online', body: 'Saving the Attempts kept on this device.' },
] as const;

/** banner-enter: the real Banner fades in place above the page; a newer notice changes the text without replaying. */
export function BannerDemo() {
  const [notice, setNotice] = useState<number | null>(null);
  const shown = notice === null ? null : NOTICES[notice];
  return (
    <div className="mn-preview-stack">
      <div className="mn-mdemo-toolbar">
        <button type="button" className="mn-button mn-button--secondary" onClick={() => setNotice(notice === null ? 0 : (notice + 1) % NOTICES.length)}>
          {notice === null ? 'Lose the connection' : 'Send a newer notice'}
        </button>
        {notice !== null ? (
          <button type="button" className="mn-button mn-button--ghost" onClick={() => setNotice(null)}>
            <Icon name="undo" className="mn-button__icon" />
            <span>Clear the notice</span>
          </button>
        ) : null}
      </div>
      {/* One Banner instance for every notice: a newer one replaces its text without replaying the fade. */}
      {shown ? (
        <Banner className="mn-motion-banner" tone={shown.tone} title={shown.title} live>
          {shown.body}
        </Banner>
      ) : null}
    </div>
  );
}

const STUDENTS = [
  { id: 'ava', name: 'Ava Chen', level: 'Intervals, Level 2' },
  { id: 'sam', name: 'Sam Okafor', level: 'Note names, Level 3' },
  { id: 'lior', name: 'Lior Ben-David', level: 'Rhythm, Level 1' },
];
const STUDENT_IDS = STUDENTS.map((student) => student.id);

/** bulk-tray-enter: ticking the first row lifts the tray in; clearing the selection sinks it away; a tick while it leaves keeps it. */
export function BulkTrayDemo() {
  const selection = useTableSelection(STUDENT_IDS);
  const presence = usePresence<HTMLDivElement>(!selection.trayHidden);
  // While the tray sinks away it keeps the last count it showed, so "0 selected" never flashes.
  const shownCount = useRef(0);
  if (selection.selected.length) shownCount.current = selection.selected.length;
  return (
    <div className="mn-preview-stack">
      <div className="mn-table__scroll" role="region" aria-label="Students in Class 4B" tabIndex={0}>
        <table className="mn-table">
          <caption>Students in Class 4B (example data)</caption>
          <thead>
            <tr>
              <th scope="col" className="mn-table__select">
                <label className="mn-checkbox">
                  <input {...selection.selectAllProps} />
                  <span className="mn-visually-hidden">Select all {STUDENTS.length} students</span>
                </label>
              </th>
              <th scope="col">Student</th>
              <th scope="col">Working on</th>
            </tr>
          </thead>
          <tbody>
            {STUDENTS.map((student) => (
              <tr key={student.id} {...selection.rowProps(student.id)}>
                <td className="mn-table__select">
                  <label className="mn-checkbox">
                    <input type="checkbox" checked={selection.isSelected(student.id)} onChange={() => selection.toggleRow(student.id)} />
                    <span className="mn-visually-hidden">Select {student.name}</span>
                  </label>
                </td>
                <th scope="row">{student.name}</th>
                <td>{student.level}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {presence.mounted ? (
        <div ref={presence.ref} className="mn-tray mn-motion-bulk-tray" data-sticky="true" data-presence={presence.state}>
          <span className="mn-tray__label">
            <strong>{shownCount.current} selected</strong>
          </span>
          <div className="mn-tray__actions">
            <button type="button" className="mn-button mn-button--secondary" data-size="sm">
              Assign…
            </button>
            <button type="button" className="mn-button mn-button--ghost" data-size="sm" onClick={selection.clear}>
              Clear selection
            </button>
          </div>
        </div>
      ) : null}
      <p className="mn-visually-hidden" role="status">
        {selection.announcement}
      </p>
    </div>
  );
}
