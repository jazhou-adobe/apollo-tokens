'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { MusicIcon, type MusicIconName } from './icons';
import { tone, useKnob } from './hooks';
import type { KeyResult } from './keypad';
import { isBlackKey, midiOf, noteName, parsePitch, pitchFromMidi, pitchLabel, type Pitch } from './theory';

export interface PianoKeyState {
  state?: 'heard' | 'hint' | 'pressed';
  result?: KeyResult;
}

export interface PianoProps {
  /** The lowest C shown ("C4"). */
  from?: string;
  /** Octaves wanted; fewer show (with octave buttons) when the row is narrower than the keys. */
  octaves?: number;
  /** Note names on every key; defaults on under Junior. C is always named. */
  showLabels?: boolean;
  /** Per-key states and results, keyed by pitch ("G4", "F#4"). */
  keys?: Record<string, PianoKeyState>;
  /** Echo only (Stand, MIDI or mic): shows what was heard and takes no touch. */
  echo?: boolean;
  /** Play a short tone on press. */
  sound?: boolean;
  onKey?: (pitch: Pitch, midi: number) => void;
}

const MARK: Record<string, { icon: MusicIconName; word: string }> = {
  heard: { icon: 'mic', word: 'Heard' },
  hint: { icon: 'arrow-down', word: 'Hint' },
  correct: { icon: 'check', word: 'Right' },
  incorrect: { icon: 'cross', word: 'Played' },
  revealed: { icon: 'check-outline', word: 'Answer' },
};
const LOWEST_OCTAVE = 1;
const HIGHEST_OCTAVE = 7;

/** A flat engraved keyboard: answers by key, and echoes what MIDI or the mic hears. */
export function Piano({ from = 'C4', octaves = 2, showLabels, keys = {}, echo: echoProp = false, sound = true, onKey }: PianoProps) {
  const knob = useKnob();
  // Stand reads from a music stand: the piano only echoes MIDI or the mic and takes no touch.
  const echo = echoProp || knob === 'stand';
  const labels = showLabels ?? knob === 'junior';
  const base = parsePitch(from);
  const [startOctave, setStartOctave] = useState(base.octave);
  const [visible, setVisible] = useState(octaves);
  const [blackTappable, setBlackTappable] = useState(true);
  const [pressed, setPressed] = useState<number | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const keyRefs = useRef(new Map<number, HTMLElement>());

  const states = new Map<number, PianoKeyState>(Object.entries(keys).map(([pitch, state]) => [midiOf(parsePitch(pitch)), state]));
  const firstMarked = Math.min(...states.keys());

  // Show as many octaves as fit at the knob's key width; keep marked keys in view.
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const measure = () => {
      const white = row.querySelector<HTMLElement>('[data-color="white"]');
      const black = row.querySelector<HTMLElement>('[data-color="black"]');
      if (!white) return;
      const fits = Math.max(1, Math.min(octaves, Math.floor((row.parentElement!.clientWidth + 1) / (white.offsetWidth * 7))));
      setVisible(fits);
      // A black key's hit target is one white key wide (never overlapping its neighbours); it takes pointer input only
      // when that meets the context's button-min-target. Resolve the token by measuring it.
      if (black) {
        const probe = document.createElement('span');
        probe.style.cssText = 'position:absolute;visibility:hidden;inline-size:var(--mn-button-min-target)';
        row.append(probe);
        setBlackTappable(black.offsetWidth >= probe.offsetWidth);
        probe.remove();
      }
      if (fits < octaves && Number.isFinite(firstMarked)) setStartOctave(Math.floor(firstMarked / 12) - 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row.parentElement!);
    return () => observer.disconnect();
  }, [octaves, firstMarked, knob]);

  const low = (startOctave + 1) * 12;
  const high = low + visible * 12 - 1;
  const midis = Array.from({ length: high - low + 1 }, (_, i) => low + i);
  const [focusMidi, setFocusMidi] = useState(low);
  const focusable = midis.includes(focusMidi) ? focusMidi : low;
  const rangeWords = `${pitchLabel(pitchFromMidi(low))} to ${pitchLabel(pitchFromMidi(high))}`;
  const heard = midis.filter((midi) => states.get(midi)?.state === 'heard').map((midi) => pitchLabel(pitchFromMidi(midi)));

  const play = (midi: number) => {
    if (sound) tone(midi);
    onKey?.(pitchFromMidi(midi), midi);
  };
  const moveTo = (midi: number) => {
    const target = Math.max(low, Math.min(high, midi));
    setFocusMidi(target);
    keyRefs.current.get(target)?.focus();
  };

  let whiteIndex = 0;
  const keyElements = midis.map((midi) => {
    const black = isBlackKey(midi);
    const pitch = pitchFromMidi(midi);
    const flatSpelling = black ? pitchFromMidi(midi, true) : null;
    const state = states.get(midi);
    const isPressed = pressed === midi || state?.state === 'pressed';
    const markKey = state?.result ?? (state?.state === 'heard' || state?.state === 'hint' ? state.state : undefined);
    const mark = markKey ? MARK[markKey] : null;
    const position = black ? whiteIndex : whiteIndex++;
    // Black keys name both spellings, one per line; C names its octave. The accessible name is this label as printed
    // (with its octave when the print leaves it off), then the mark's word: "C4", "F♯ or G♭ 4, Answer".
    const showLabel = labels || (!black && pitch.letter === 'C');
    const octave = <span className={showLabel ? 'mn-visually-hidden' : undefined}>{pitch.octave}</span>;
    const label = black ? (
      <>
        <span>{noteName(pitch)}</span>
        <span className="mn-visually-hidden"> or </span>
        <span>{noteName(flatSpelling!)}</span>
        <span className="mn-visually-hidden"> {pitch.octave}</span>
      </>
    ) : pitch.letter === 'C' ? (
      pitchLabel(pitch)
    ) : (
      <>
        {noteName(pitch)}
        {octave}
      </>
    );
    const common = {
      className: black ? 'mn-piano__key mn-piano__key--black' : 'mn-piano__key',
      'data-color': black ? 'black' : 'white',
      'data-state': isPressed ? 'pressed' : state?.state === 'heard' || state?.state === 'hint' ? state.state : undefined,
      'data-result': state?.result,
      style: black ? ({ '--white-index': position } as CSSProperties) : undefined,
    };
    const inner = (
      <>
        <span className={showLabel ? 'mn-piano__label' : 'mn-visually-hidden'}>{label}</span>
        {mark ? (
          <span className="mn-piano__mark">
            <MusicIcon name={mark.icon} />
            <span>
              <span className="mn-visually-hidden">, </span>
              {mark.word}
            </span>
          </span>
        ) : null}
      </>
    );
    if (echo) {
      return (
        <span key={midi} {...common} aria-hidden="true">
          {inner}
        </span>
      );
    }
    return (
      <button
        key={midi}
        {...common}
        ref={(element) => {
          if (element) keyRefs.current.set(midi, element);
          else keyRefs.current.delete(midi);
        }}
        type="button"
        aria-pressed={isPressed}
        tabIndex={midi === focusable ? 0 : -1}
        onFocus={() => setFocusMidi(midi)}
        onPointerDown={() => setPressed(midi)}
        onPointerUp={() => setPressed(null)}
        onPointerLeave={() => setPressed(null)}
        onClick={() => play(midi)}
        onKeyDown={(event) => {
          const target = { ArrowRight: midi + 1, ArrowLeft: midi - 1, Home: low, End: high }[event.key];
          if (target !== undefined) {
            event.preventDefault();
            moveTo(target);
          }
        }}
      >
        {inner}
      </button>
    );
  });

  return (
    <div className="mn-piano" role="group" aria-label={echo ? `Piano echo, ${rangeWords}${heard.length ? `: heard ${heard.join(', ')}` : ''}` : `Piano, ${rangeWords}`} data-echo={echo ? 'true' : undefined}>
      <div className="mn-piano__range">
        <button type="button" className="mn-button mn-button--ghost" aria-disabled={startOctave <= LOWEST_OCTAVE ? 'true' : undefined} onClick={() => startOctave > LOWEST_OCTAVE && setStartOctave(startOctave - 1)}>
          Lower octave
        </button>
        <span className="mn-preview-caption" aria-live="polite">
          {pitchLabel(pitchFromMidi(low))}–{pitchLabel(pitchFromMidi(high))}
        </span>
        <button type="button" className="mn-button mn-button--ghost" aria-disabled={startOctave + visible > HIGHEST_OCTAVE ? 'true' : undefined} onClick={() => startOctave + visible <= HIGHEST_OCTAVE && setStartOctave(startOctave + 1)}>
          Higher octave
        </button>
      </div>
      <div ref={rowRef} className="mn-piano__keys" role={echo ? undefined : 'toolbar'} aria-label={echo ? undefined : 'Keys'} data-black-tappable={blackTappable ? undefined : 'false'}>
        {keyElements}
      </div>
    </div>
  );
}
