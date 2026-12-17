import { useCallback, useEffect, useRef, useState } from 'react';

/*
 * Controller "midi-connection" (components/controllers.json).
 * not-set-up → unsupported | insecure | explain → requesting (connecting) → connected | no-device | denied;
 * connected ⇄ hearing on note-on/off; a lost input is "disconnected" and pauses the Question inline; every failure offers
 * a fallback route. Failure is never silent.
 */
export type MidiState =
  | 'not-set-up'
  | 'unsupported'
  | 'insecure'
  | 'explain'
  | 'requesting'
  | 'no-device'
  | 'connected'
  | 'hearing'
  | 'disconnected'
  | 'denied'
  | 'fallback';

export type MidiNote = { number: number; name: string };

const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
export const midiNoteName = (number: number) => `${NAMES[number % 12]}${Math.floor(number / 12) - 1}`;

export type MidiConnectionOptions = {
  /** Every note-on goes to the answer controller (try-question record / score-playback / tap-rhythm). */
  onNote?: (note: MidiNote) => void;
  /** The chosen input went away or came back mid-Try: try-question input-lost / input-restored. */
  onLost?: () => void;
  onRestored?: () => void;
  /** Remembered device id. */
  preferredId?: string;
};

export function useMidiConnection({ onNote, onLost, onRestored, preferredId }: MidiConnectionOptions = {}) {
  const [state, setState] = useState<MidiState>('not-set-up');
  const [inputs, setInputs] = useState<MIDIInput[]>([]);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [heard, setHeard] = useState<MidiNote | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const access = useRef<MIDIAccess | null>(null);
  const down = useRef(new Set<number>());
  const attempt = useRef(0);
  const callbacks = useRef({ onNote, onLost, onRestored });
  callbacks.current = { onNote, onLost, onRestored };
  const stateRef = useRef(state);
  stateRef.current = state;

  const device = inputs.find((input) => input.id === deviceId) ?? null;

  // Listen to the chosen input's messages.
  useEffect(() => {
    if (!device) return;
    const onMessage = (event: MIDIMessageEvent) => {
      const data = event.data;
      if (!data || data.length < 3) return;
      const command = data[0] & 0xf0;
      const number = data[1];
      if (command === 0x90 && data[2] > 0) {
        down.current.add(number);
        const note = { number, name: midiNoteName(number) };
        setHeard(note);
        setState((s) => (s === 'connected' || s === 'hearing' ? 'hearing' : s));
        if (stateRef.current === 'connected' || stateRef.current === 'hearing') callbacks.current.onNote?.(note);
      } else if (command === 0x80 || command === 0x90) {
        down.current.delete(number);
        if (down.current.size === 0) setState((s) => (s === 'hearing' ? 'connected' : s));
      }
    };
    device.addEventListener('midimessage', onMessage);
    return () => device.removeEventListener('midimessage', onMessage);
  }, [device]);

  const refresh = useCallback(
    (midi: MIDIAccess) => {
      const list = [...midi.inputs.values()].filter((input) => input.state === 'connected');
      setInputs(list);
      return list;
    },
    [],
  );

  const onStateChange = useCallback(
    (event: Event) => {
      const midi = access.current;
      if (!midi) return;
      const port = (event as MIDIConnectionEvent).port;
      const list = refresh(midi);
      const current = stateRef.current;
      if (port?.type !== 'input') return;
      if (port.state === 'disconnected' && port.id === deviceId && (current === 'connected' || current === 'hearing')) {
        down.current.clear();
        setState('disconnected');
        callbacks.current.onLost?.();
      } else if (port.state === 'connected') {
        if (current === 'no-device' || current === 'disconnected') {
          setDeviceId(current === 'disconnected' && list.some((i) => i.id === deviceId) ? deviceId : port.id);
          setState('connected');
          setAnnouncement(`Connected: ${port.name ?? 'MIDI keyboard'}.`);
          if (current === 'disconnected') callbacks.current.onRestored?.();
        } else if (current === 'fallback') {
          setAnnouncement('MIDI keyboard found.');
        }
      }
    },
    [deviceId, refresh],
  );

  useEffect(() => {
    const midi = access.current;
    if (!midi) return;
    midi.addEventListener('statechange', onStateChange);
    return () => midi.removeEventListener('statechange', onStateChange);
  }, [onStateChange, state]);

  const request = useCallback(async () => {
    const id = ++attempt.current;
    setState('requesting');
    try {
      const midi = await navigator.requestMIDIAccess();
      if (id !== attempt.current) return; // cancelled: wait for Continue again
      access.current = midi;
      const list = refresh(midi);
      if (list.length === 0) return setState('no-device');
      setDeviceId((list.find((input) => input.id === preferredId) ?? list[0]).id);
      setState('connected');
    } catch {
      if (id === attempt.current) setState('denied');
    }
  }, [preferredId, refresh]);

  const supported = () => typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';

  return {
    state,
    device,
    inputs,
    heard,
    announcement,
    chooseMidi: () => {
      if (state !== 'not-set-up') return;
      if (!supported()) {
        setState('unsupported');
        setAnnouncement("This browser can't use MIDI keyboards.");
      } else if (!window.isSecureContext) {
        setState('insecure');
        setAnnouncement('MIDI needs a secure (https) connection.');
      } else {
        setState('explain');
        setAnnouncement('MIDI keyboard needs setting up. Continue below.');
      }
    },
    continueSetUp: () => state === 'explain' && void request(),
    cancel: () => {
      if (state !== 'requesting') return;
      attempt.current++;
      setState('explain');
    },
    /** Reconnect, Try again, or Reconnect MIDI. */
    reconnect: () => {
      if (state === 'no-device' || state === 'disconnected' || state === 'denied' || (state === 'fallback' && supported() && window.isSecureContext)) void request();
    },
    chooseDevice: (id: string) => {
      if (state !== 'connected') return;
      const input = inputs.find((i) => i.id === id);
      if (!input) return;
      setDeviceId(id);
      setAnnouncement(`Connected: ${input.name ?? 'MIDI keyboard'}.`);
    },
    /** "Use buttons instead", "Answer with buttons", "Use on-screen piano", "Use microphone". */
    fallBack: (routeLabel = 'buttons') => {
      if (!['explain', 'no-device', 'disconnected', 'denied', 'unsupported', 'insecure'].includes(state)) return;
      setState('fallback');
      setAnnouncement(`Answering with ${routeLabel}.`);
    },
    statusProps: { 'data-state': state, 'aria-busy': state === 'requesting' },
  };
}
