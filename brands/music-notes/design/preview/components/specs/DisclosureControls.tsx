'use client';

import { useEffect } from 'react';

// The reference routes fold their heavy tables and diagrams into <details data-spec-detail>. Deep links must still land
// and nothing may become unreachable: on load and on every hash change, the details holding (or being) the target open
// and the target scrolls into view; printing opens every one and restores them after. The two buttons open or close
// them all at once for a reader who wants the whole document.

const SELECTOR = 'details[data-spec-detail]';

function openTarget() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  const target = id ? document.getElementById(id) : null;
  if (!target) return;
  let opened = false;
  for (let node: HTMLElement | null = target; node; node = node.parentElement) {
    if (node instanceof HTMLDetailsElement && !node.open) {
      node.open = true;
      opened = true;
    }
  }
  if (opened) target.scrollIntoView();
}

function setAll(open: boolean) {
  for (const details of document.querySelectorAll<HTMLDetailsElement>(SELECTOR)) details.open = open;
}

export function DisclosureControls() {
  useEffect(() => {
    openTarget();
    let reopen: HTMLDetailsElement[] = [];
    const beforePrint = () => {
      reopen = [...document.querySelectorAll<HTMLDetailsElement>(SELECTOR)].filter((details) => !details.open);
      for (const details of reopen) details.open = true;
    };
    const afterPrint = () => {
      for (const details of reopen) details.open = false;
      reopen = [];
    };
    window.addEventListener('hashchange', openTarget);
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    return () => {
      window.removeEventListener('hashchange', openTarget);
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint', afterPrint);
    };
  }, []);
  return (
    <div className="mn-preview-row">
      <button type="button" className="mn-button mn-button--secondary" data-size="sm" onClick={() => setAll(true)}>
        Open every table
      </button>
      <button type="button" className="mn-button mn-button--secondary" data-size="sm" onClick={() => setAll(false)}>
        Close every table
      </button>
    </div>
  );
}
