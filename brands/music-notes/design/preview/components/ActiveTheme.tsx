'use client';

import { useEffect, useState } from 'react';
import type { ThemeOption } from '../theme-constants';

// Names the theme, colour option and knob painted on <html> (set before paint from the query or the saved choice).
export function ActiveTheme({ options, id, lead }: { options: ThemeOption[]; id?: string; lead?: string }) {
  const [text, setText] = useState(lead ?? 'Music Notes');

  useEffect(() => {
    const root = document.documentElement;
    const read = () => {
      const theme = options.find((option) => option.value === root.dataset.theme);
      if (!theme) return;
      const palette = theme.palettes.find((option) => option.id === (root.dataset.palette ?? ''));
      const knob = root.dataset.knob ? `${root.dataset.knob === 'junior' ? 'Junior' : 'Stand'} knob` : '';
      setText([lead, theme.label, palette?.label, knob].filter(Boolean).join(' · '));
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-palette', 'data-knob'] });
    return () => observer.disconnect();
  }, [options, lead]);

  return (
    <p id={id} className="mn-preview-caption">
      {text}
    </p>
  );
}
