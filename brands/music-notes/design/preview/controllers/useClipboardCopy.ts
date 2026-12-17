import { useCallback, useState } from 'react';

/*
 * Controllers "clipboard-copy" and "share-code-copy" (components/controllers.json): ready → copying → copied | failed.
 * "Copied" stays until the next copy (never removed on a timer). When the clipboard refuses, the visible text is selected
 * so it can be copied by hand.
 */
export type ClipboardCopyState = 'ready' | 'copying' | 'copied' | 'failed';

export function useClipboardCopy({ copiedMessage, failedMessage = "Couldn't copy. The text is selected." }: { copiedMessage: string; failedMessage?: string }) {
  const [state, setState] = useState<ClipboardCopyState>('ready');
  const [announcement, setAnnouncement] = useState('');

  /** Copy `text`; `visible` is the element showing it, selected on failure. */
  const copy = useCallback(
    async (text: string, visible?: HTMLElement | null) => {
      if (state === 'copying') return;
      setState('copying');
      try {
        if (!navigator.clipboard) throw new Error('no clipboard');
        await navigator.clipboard.writeText(text);
        setState('copied');
        setAnnouncement(copiedMessage);
      } catch {
        if (visible) window.getSelection()?.selectAllChildren(visible);
        setState('failed');
        setAnnouncement(failedMessage);
      }
    },
    [state, copiedMessage, failedMessage],
  );

  return { state, announcement, copy, buttonProps: { 'aria-busy': state === 'copying', 'data-state': state } };
}
