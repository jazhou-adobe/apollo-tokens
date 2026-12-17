'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

export type Knob = 'junior' | 'stand' | null;

function subscribeKnob(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-knob'] });
  return () => observer.disconnect();
}

/** The root size knob (`data-knob` on <html>); null on the server and with no knob. */
export function useKnob(): Knob {
  return useSyncExternalStore(
    subscribeKnob,
    () => (document.documentElement.dataset.knob as Knob) ?? null,
    () => null,
  );
}

/** True when the learner asked for reduced motion: script-driven motion steps instead of gliding. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

// Sounds are made on the device after a user gesture; nothing plays until the learner presses something.
let audio: AudioContext | null = null;

function beep(frequency: number, seconds: number, level: number) {
  audio ??= new AudioContext();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(level, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + seconds);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + seconds + 0.01);
}

/** The metronome and count-in click; the downbeat is higher. */
export function click(accent: boolean) {
  beep(accent ? 1760 : 1320, 0.05, 0.25);
}

/** A short piano-key tone for a MIDI note number. */
export function tone(midi: number) {
  beep(440 * 2 ** ((midi - 69) / 12), 0.6, 0.2);
}
