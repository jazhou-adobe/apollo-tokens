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

function context() {
  audio ??= new AudioContext();
  if (audio.state === 'suspended') void audio.resume();
  return audio;
}

function beep(frequency: number, seconds: number, level: number) {
  audio = context();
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

/** One sounding step of a Question: its notes sound together (a chord) for `seconds`; no notes is a rest. */
export interface SoundStep {
  midis: number[];
  seconds: number;
}

/**
 * Plays steps one after another on the device (call only from a user gesture: nothing autoplays). `onStep` gets each
 * step's index as it starts; `onEnd` runs after the last. Returns a stop function that silences everything at once.
 */
export function playSteps(steps: SoundStep[], onStep: (index: number) => void, onEnd: () => void): () => void {
  const ctx = context();
  const out = ctx.createGain();
  out.gain.value = 0.18;
  out.connect(ctx.destination);
  const timers: number[] = [];
  let at = ctx.currentTime + 0.05;
  let delay = 50;
  steps.forEach((step, index) => {
    for (const midi of step.midis) {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(1 / Math.max(1, step.midis.length), at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, at + step.seconds * 0.95);
      oscillator.connect(gain).connect(out);
      oscillator.start(at);
      oscillator.stop(at + step.seconds);
    }
    timers.push(window.setTimeout(() => onStep(index), delay));
    at += step.seconds;
    delay += step.seconds * 1000;
  });
  timers.push(window.setTimeout(onEnd, delay));
  return () => {
    timers.forEach((timer) => window.clearTimeout(timer));
    out.gain.setValueAtTime(0, ctx.currentTime);
    out.disconnect();
  };
}
