'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { exitThen, usePresence } from '../../../controllers/useMotion';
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

/** dialog-enter: rises from the centre with its scrim; Close, Escape or an action sends it away faster. */
export function DialogDemo() {
  const { ref, open, close } = useExitingDialog();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  return (
    <>
      <div className="mn-mdemo-toolbar">
        <button ref={triggerRef} type="button" className="mn-button mn-button--secondary" onClick={open}>
          Stop this Try…
        </button>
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
        <div className="mn-dialog__head">
          <h2 id={titleId} className="mn-preview-heading-md">
            Stop for now?
          </h2>
          <button type="button" className="mn-icon-button" aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="mn-dialog__body">
          <p>Your 6 answers so far are saved in History. You can start this Level again from Home.</p>
        </div>
        <div className="mn-dialog__actions">
          <button type="button" className="mn-button mn-button--secondary" onClick={close} autoFocus>
            Keep going
          </button>
          <button type="button" className="mn-button" onClick={close}>
            Stop for now
          </button>
        </div>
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
