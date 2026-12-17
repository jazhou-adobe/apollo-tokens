'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { withBase } from '../paths';

// A link to another preview route that carries the theme, colour option and knob painted on <html>, so a page reached
// through ?theme=… opens the next page in the same look. `href` is an app path; the basePath is added here.
export function ThemeLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const [target, setTarget] = useState(withBase(href));

  useEffect(() => {
    const { theme, palette, knob } = document.documentElement.dataset;
    const query = new URLSearchParams();
    if (theme) query.set('theme', theme);
    if (palette) query.set('palette', palette);
    if (knob) query.set('knob', knob);
    setTarget(withBase(`${href}?${query}`));
  }, [href]);

  return (
    <a className={className} href={target}>
      {children}
    </a>
  );
}
