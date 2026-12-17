import { useCallback, useMemo, useRef, useState } from 'react';

/*
 * Controller "table-selection" (components/controllers.json): none ⇄ some ⇄ all.
 * Rows are ticked by id, so the selection survives sorting, filtering and searching. The sticky tray shows the count and
 * the bulk actions while anything is selected; a finished bulk action clears the selection and shows one toast with Undo.
 */
export type TableSelectionState = 'none' | 'some' | 'all';

export function useTableSelection(rowIds: string[]) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const [announcement, setAnnouncement] = useState('');
  const selectAllRef = useRef<HTMLInputElement | null>(null);

  // Only rows that still exist count (a removed student drops out of the selection).
  const live = useMemo(() => rowIds.filter((id) => selected.has(id)), [rowIds, selected]);
  const state: TableSelectionState = live.length === 0 ? 'none' : live.length === rowIds.length ? 'all' : 'some';

  const commit = useCallback((next: Set<string>, message?: string) => {
    setSelected(next);
    setAnnouncement(message ?? `${next.size} selected.`);
  }, []);

  const toggleRow = (id: string) => {
    const next = new Set(live);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    commit(next);
  };

  const toggleAll = () => commit(state === 'all' ? new Set() : new Set(rowIds));

  const clear = () => {
    commit(new Set(), 'Selection cleared.');
    selectAllRef.current?.focus();
  };

  /** A bulk action finished: clear without an announcement of our own (its toast speaks). */
  const bulkDone = () => {
    setSelected(new Set());
    setAnnouncement('');
    selectAllRef.current?.focus();
  };

  return {
    state,
    selected: live,
    announcement,
    toggleRow,
    toggleAll,
    clear,
    bulkDone,
    isSelected: (id: string) => selected.has(id),
    selectAllProps: {
      ref: selectAllRef,
      type: 'checkbox' as const,
      checked: state === 'all',
      'aria-checked': state === 'some' ? ('mixed' as const) : state === 'all',
      onChange: toggleAll,
    },
    rowProps: (id: string) => ({ 'data-state': selected.has(id) ? 'selected' : undefined }),
    /** The tray renders only while something is selected. */
    trayHidden: state === 'none',
  };
}
