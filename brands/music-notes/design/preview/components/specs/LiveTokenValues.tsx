'use client';

import { useEffect } from 'react';

// Fills every [data-live-token] element with the value its custom property computes to at that spot, and refills them
// when the theme, colour option, knob or density on <html> changes. Read on the element itself, so knob and density
// scopes resolve the way the component sees them. Mounted once per page; the server renders the cells empty.
const WATCHED = ['data-theme', 'data-palette', 'data-knob', 'data-density'];

function fill() {
  for (const element of document.querySelectorAll<HTMLElement>('[data-live-token]')) {
    const value = getComputedStyle(element).getPropertyValue(`--mn-${element.dataset.liveToken}`).trim();
    element.textContent = value || 'set by the component scope';
  }
}

export function LiveTokenValues() {
  useEffect(() => {
    fill();
    const observer = new MutationObserver(fill);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: WATCHED });
    return () => observer.disconnect();
  }, []);
  return null;
}
