import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import {
  DEFAULT_THEME,
  DENSITY_STORAGE_KEY,
  DENSITY_VALUES,
  KNOB_STORAGE_KEY,
  KNOB_VALUES,
  PALETTE_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from '../preview/theme-constants';
import { PALETTE_IDS, THEMES } from '../preview/themes';
import { coreFontVariables, worldFontVariables } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Music Notes Design System',
  description:
    "Music Notes design system preview: Engraver's Proof tokens, the Light and Dark themes, the Junior and Stand knobs, components, music and progress widgets, blueprints, and the agent recipe.",
};

// Apply theme, colour option, knob and density before first paint so the page never flashes the wrong palette or size.
// ?theme=<value> previews a theme without saving it (gallery frames and thumbnails use this) and shows its default
// colours unless ?palette=<id> names another; without ?theme, the saved theme and that theme's saved palette win.
// ?knob=junior|stand and ?density=compact preview a knob or density the same way; otherwise the saved preview choice
// applies (a ?theme= preview ignores saved knob and density, so thumbnails stay comparable).
const themeScript = `(function(){try{var d=document.documentElement,s=new URLSearchParams(location.search),v=${JSON.stringify(
  THEMES.map((theme) => theme.value),
)},p=${JSON.stringify(PALETTE_IDS)},q=s.get('theme'),t=v.indexOf(q)>-1?q:localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(v.indexOf(t)>-1)d.dataset.theme=t;else t=d.dataset.theme;var ids=p[t]||[],c=s.get('palette');if(ids.indexOf(c)<0){var saved={};try{saved=JSON.parse(localStorage.getItem(${JSON.stringify(
  PALETTE_STORAGE_KEY,
)})||'{}')||{}}catch(e){}c=s.has('theme')?null:saved[t]}if(ids.indexOf(c)>-1)d.dataset.palette=c;var k=s.has('knob')?s.get('knob'):s.has('theme')?null:localStorage.getItem(${JSON.stringify(
  KNOB_STORAGE_KEY,
)});if(${JSON.stringify(KNOB_VALUES)}.indexOf(k)>-1)d.dataset.knob=k;var n=s.has('density')?s.get('density'):s.has('theme')?null:localStorage.getItem(${JSON.stringify(
  DENSITY_STORAGE_KEY,
)});if(${JSON.stringify(DENSITY_VALUES)}.indexOf(n)>-1)d.dataset.density=n;}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-AU" data-theme={DEFAULT_THEME} className={`${coreFontVariables} ${worldFontVariables}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
