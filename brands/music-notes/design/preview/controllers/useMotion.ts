import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';

/*
 * Shared motion plumbing (components/motion.json, foundations/motion.md) for components that animate from script, that
 * must stay mounted while they animate out, or that follow the audio clock. CSS-only motion needs none of this: the
 * recipes in preview/music-notes-motion.css read the tokens directly.
 *
 * Tokens are read from the element's computed style, not :root, so a region that overrides them (the slow-motion
 * inspector on /design/motion, reduced motion's one-millisecond collapse) slows or stops script motion exactly like CSS motion.
 */

export type MotionDuration = 'fast' | 'standard' | 'panel' | 'flash' | 'pulse' | 'stagger';
export type MotionEasing = 'standard' | 'enter' | 'exit' | 'linear' | 'drawer';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
/** Staggered siblings stop adding delay after this many steps (motion.json: capped at six). */
export const STAGGER_CAP = 6;

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Live prefers-reduced-motion. False during server render. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

/** prefers-reduced-motion right now, outside React (event handlers, the audio clock). */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_QUERY).matches;
}

/**
 * A --mn-motion-* duration in milliseconds as resolved on `element` (one under reduced motion). The token may be a
 * calc() (the slow-motion inspector multiplies it), so a probe inside `element` lets the browser resolve it to seconds.
 */
export function motionMs(element: Element, key: MotionDuration): number {
  const host = element instanceof HTMLElement ? element : element.parentElement;
  if (!host) return 0;
  const probe = document.createElement('span');
  probe.style.transitionDuration = `var(--mn-motion-${key})`;
  host.appendChild(probe);
  const resolved = getComputedStyle(probe).transitionDuration;
  probe.remove();
  const value = Number.parseFloat(resolved);
  if (Number.isNaN(value)) return 0;
  return resolved.endsWith('ms') ? value : value * 1000;
}

/** A --mn-easing-* curve as a CSS timing function, for element.animate(). */
export function motionEasing(element: Element, key: MotionEasing): string {
  return getComputedStyle(element).getPropertyValue(`--mn-easing-${key}`).trim();
}

/** The delay for the `index`th staggered sibling, capped at STAGGER_CAP steps. */
export function staggerMs(element: Element, index: number): number {
  return motionMs(element, 'stagger') * Math.min(Math.max(index, 0), STAGGER_CAP);
}

/**
 * Numbers the elements matching `selector` inside `root` in document order by setting `variable` (default --mark-index),
 * which a stagger recipe multiplies by --mn-motion-stagger (per-note marks). Call it in a layout effect, before paint.
 */
export function staggerIndex(root: ParentNode, selector: string, variable = '--mark-index') {
  root.querySelectorAll<HTMLElement | SVGElement>(selector).forEach((element, index) => element.style.setProperty(variable, String(index)));
}

/** Scroll an element into view: smooth normally, instant under reduced motion (skill map focus). */
export function scrollIntoViewCalm(element: Element, block: ScrollLogicalPosition = 'nearest') {
  element.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block, inline: 'nearest' });
}

/**
 * Play-cursor position for the scrolling score. Gliding: the position follows the audio clock continuously (the linear
 * rate). Reduced motion: it steps, snapping to the start of the note the clock is in. `onsets` are note starts in the
 * same unit as `position` (quavers), sorted.
 */
export function playCursorPosition(position: number, onsets: readonly number[], reduced: boolean): number {
  if (!reduced) return position;
  let at = onsets[0] ?? 0;
  for (const onset of onsets) {
    if (onset > position) break;
    at = onset;
  }
  return at;
}

/** A meter value smoothed by CSS normally; under reduced motion snapped to quarters of the track (level meter). */
export function meterValue(level: number, reduced: boolean): number {
  const clamped = Math.min(Math.max(level, 0), 1);
  return reduced ? Math.floor(clamped * 4) / 4 : clamped;
}

/**
 * Run an exit, then call `done`: sets data-presence="closing" (unless the element already names its exit, such as a
 * toast's "replaced" or "dismissed") so the recipe's exit animation runs, and calls `done` on the element's own
 * animationend or transitionend, or after the exit duration plus a frame if nothing runs (reduced motion, display:
 * none). Returns a cancel function that clears the "closing" it set and keeps the element.
 *
 *   exitThen(dialog, 'fast', () => dialog.close());
 */
export function exitThen(element: HTMLElement, exit: MotionDuration, done: () => void): () => void {
  const owned = !element.dataset.presence || element.dataset.presence === 'open';
  if (owned) element.dataset.presence = 'closing';
  let finished = false;
  const finish = (event?: Event) => {
    if (finished || (event && event.target !== element)) return;
    finished = true;
    cleanup();
    if (owned) delete element.dataset.presence;
    done();
  };
  const timer = window.setTimeout(finish, motionMs(element, exit) + 50);
  element.addEventListener('animationend', finish);
  element.addEventListener('transitionend', finish);
  function cleanup() {
    window.clearTimeout(timer);
    element.removeEventListener('animationend', finish);
    element.removeEventListener('transitionend', finish);
  }
  return () => {
    if (finished) return;
    finished = true;
    cleanup();
    if (owned) delete element.dataset.presence;
  };
}

export type PresenceState = 'open' | 'closing' | 'closed';

/**
 * Keeps an element mounted while it animates out. Entry needs no script: the recipe's enter animation runs on mount.
 *
 *   const presence = usePresence<HTMLDivElement>(open);
 *   {presence.mounted && <div ref={presence.ref} data-presence={presence.state}>…</div>}
 *
 * CSS styles [data-presence='closing'] with the exit. The element unmounts on its own animationend or transitionend, or
 * after the exit duration token plus a frame if nothing runs.
 */
export function usePresence<T extends HTMLElement>(open: boolean, exit: MotionDuration = 'fast') {
  const ref = useRef<T>(null);
  const [state, setState] = useState<PresenceState>(open ? 'open' : 'closed');

  // Adjust state during render (not in an effect) so the closing frame paints with the element still mounted.
  const [lastOpen, setLastOpen] = useState(open);
  if (open !== lastOpen) {
    setLastOpen(open);
    setState(open ? 'open' : state === 'closed' ? 'closed' : 'closing');
  }

  useEffect(() => {
    if (state !== 'closing') return;
    const element = ref.current;
    if (!element) {
      setState('closed');
      return;
    }
    const done = (event?: Event) => {
      if (event && event.target !== element) return;
      setState('closed');
    };
    const timer = window.setTimeout(done, motionMs(element, exit) + 50);
    element.addEventListener('animationend', done);
    element.addEventListener('transitionend', done);
    return () => {
      window.clearTimeout(timer);
      element.removeEventListener('animationend', done);
      element.removeEventListener('transitionend', done);
    };
  }, [state, exit]);

  return { ref: ref as RefObject<T | null>, state, mounted: state !== 'closed' };
}

/**
 * Replays a one-shot CSS animation: use `run` as the React key of the animated element, and `replay()` remounts it so
 * the animation starts over. Used by the next Question (keyed per Question), milestones and the demos' Replay buttons.
 */
export function useReplay() {
  const [run, setRun] = useState(0);
  const replay = useCallback(() => setRun((value) => value + 1), []);
  return { run, replay };
}

/**
 * A press state for keys driven by the keyboard (letter shortcuts, Space on the tap pad): sets data-pressing="true" on
 * the element for one --mn-motion-fast so the recipe's press scale shows, as :active does for a pointer.
 */
export function pressBriefly(element: HTMLElement | null) {
  if (!element) return;
  element.dataset.pressing = 'true';
  window.setTimeout(() => {
    delete element.dataset.pressing;
  }, motionMs(element, 'fast') + 50);
}
