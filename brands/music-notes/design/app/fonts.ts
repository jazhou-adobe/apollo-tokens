import { Alegreya, IBM_Plex_Mono, Instrument_Sans } from 'next/font/google';
import localFont from 'next/font/local';

/*
 * Core faces (tokens/themes.css → --mn-font-*). Only the weights the tokens name are fetched, so no weight is synthesised.
 * - Instrument Sans (UI, display and every numeral role): a crisp grotesk with tabular figures (tnum). Tokens ask for
 *   400 (regular), 600 (bold) and 700 (heavy).
 * - IBM Plex Mono (timings, MIDI device IDs, share codes): 400 and 600. Loads when a page renders it.
 * - Bravura (notation only): Steinberg's SMuFL reference font, SIL OFL 1.1 (licence in app/fonts/OFL-Bravura.txt),
 *   self-hosted from app/fonts/Bravura.woff2 (redist/woff of github.com/steinbergmedia/bravura). SMuFL glyphs live in
 *   the Private Use Area, so a fallback face would show empty boxes: display 'block' waits for Bravura instead, and no
 *   fallback metrics are generated. Worlds never override it.
 */
const instrumentSans = Instrument_Sans({ subsets: ['latin'], weight: ['400', '600', '700'], display: 'swap', variable: '--font-instrument-sans' });
const ibmPlexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '600'], display: 'swap', preload: false, variable: '--font-ibm-plex-mono' });
const bravura = localFont({
  src: './fonts/Bravura.woff2',
  display: 'block',
  adjustFontFallback: false,
  variable: '--font-bravura',
});

export const coreFontVariables = [instrumentSans, ibmPlexMono, bravura].map((font) => font.variable).join(' ');

/*
 * Faces for seeded worlds (tokens/worlds/*). When a world needs a face: add one next/font call here with
 * preload: false and a variable named --font-<family>, add it to this list, and reference var(--font-<family>) from the
 * world's font and type overrides (never font-music). next/font requires literal options, so each call spells them out.
 * - Alegreya (Pop-up Score: UI, display and numerals; SIL OFL 1.1): a calligraphic book serif made for literature, set
 *   like a printed concert programme. The world asks for 400 (regular), 700 (bold) and 800 (heavy), roman and italic
 *   (the world sets its numerals in italic).
 */
const alegreya = Alegreya({ subsets: ['latin'], weight: ['400', '700', '800'], style: ['normal', 'italic'], display: 'swap', preload: false, variable: '--font-alegreya' });
const worldFonts: { variable: string }[] = [alegreya];

export const worldFontVariables = worldFonts.map((font) => font.variable).join(' ');
