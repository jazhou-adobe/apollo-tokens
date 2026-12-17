import { useCallback, useEffect, useRef, useState } from 'react';

/*
 * Controller "mic-permission" (components/controllers.json).
 * not-set-up → explain → requesting → granted | denied | blocked; unsupported when there is no getUserMedia or no secure
 * context; then listening ⇄ hearing / too-quiet ⇄ paused during a Try; lost when the track ends; fallback to buttons
 * from every failure. The browser is asked only from "Continue" on the explain card. Pitch and level analysis run on the
 * device; the detector reports into pitch() / silence() / quiet().
 */
export type MicState =
  | 'not-set-up'
  | 'explain'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'blocked'
  | 'unsupported'
  | 'listening'
  | 'hearing'
  | 'too-quiet'
  | 'paused'
  | 'lost'
  | 'fallback';

const LIVE: MicState[] = ['listening', 'hearing', 'too-quiet', 'paused'];

export function useMicPermission() {
  const [state, setState] = useState<MicState>('not-set-up');
  const [heard, setHeard] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [stream, setStream] = useState<MediaStream | null>(null);
  /** granted → done collapses the card to "Microphone on. Calibrate". */
  const [collapsed, setCollapsed] = useState(false);
  const attempt = useRef(0);
  const titleRef = useRef<HTMLElement | null>(null);

  const stopStream = useCallback((target: MediaStream | null) => target?.getTracks().forEach((track) => track.stop()), []);

  useEffect(() => () => stopStream(stream), [stream, stopStream]);

  // Focus moves to the card title when the card itself changes state after the learner acted.
  useEffect(() => {
    if (state === 'requesting' || state === 'granted' || state === 'denied' || state === 'blocked') titleRef.current?.focus();
  }, [state]);

  const adopt = useCallback((next: MediaStream) => {
    next.getAudioTracks()[0]?.addEventListener('ended', () => {
      setState((s) => (LIVE.includes(s) ? 'lost' : s));
      setStream(null);
    });
    setStream(next);
  }, []);

  const chooseMic = useCallback(async () => {
    if (state !== 'not-set-up' && state !== 'fallback') return;
    if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
      setState('unsupported');
      setAnnouncement("This browser can't use the microphone here.");
      return;
    }
    if (state === 'not-set-up') {
      const status = await navigator.permissions?.query({ name: 'microphone' as PermissionName }).catch(() => null);
      if (status?.state === 'granted') {
        adopt(await navigator.mediaDevices.getUserMedia({ audio: true }));
        setState('granted');
        setAnnouncement('Microphone on.');
        return;
      }
      setAnnouncement('Microphone needs setting up. Continue below.');
    }
    setState('explain');
  }, [state, adopt]);

  const request = useCallback(async () => {
    const id = ++attempt.current;
    setState('requesting');
    try {
      const next = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (id !== attempt.current) return stopStream(next); // cancelled while the prompt was open
      adopt(next);
      setState('granted');
    } catch (error) {
      if (id !== attempt.current) return;
      const name = error instanceof DOMException ? error.name : '';
      const status = await navigator.permissions?.query({ name: 'microphone' as PermissionName }).catch(() => null);
      setState(name === 'NotAllowedError' && status?.state === 'denied' ? 'denied' : 'blocked');
    }
  }, [adopt, stopStream]);

  const continueSetUp = useCallback(() => state === 'explain' && void request(), [state, request]);
  const retry = useCallback(() => (state === 'denied' || state === 'lost') && void request(), [state, request]);

  const cancel = useCallback(() => {
    if (state !== 'requesting') return;
    attempt.current++;
    setState('explain');
  }, [state]);

  const answerWithButtons = useCallback(() => {
    if (!['explain', 'denied', 'blocked', 'unsupported', 'lost'].includes(state)) return;
    stopStream(stream);
    setStream(null);
    setState('fallback');
    setAnnouncement('Answering with buttons.');
  }, [state, stream, stopStream]);

  return {
    state,
    heard,
    announcement,
    stream,
    titleRef,
    chooseMic,
    continueSetUp,
    retry,
    cancel,
    answerWithButtons,
    collapsed,
    done: () => state === 'granted' && setCollapsed(true),
    startListening: () => setState((s) => (s === 'granted' ? 'listening' : s)),
    pauseListening: () => setState((s) => (s === 'listening' || s === 'hearing' || s === 'too-quiet' ? 'paused' : s)),
    resumeListening: () => setState((s) => (s === 'paused' ? 'listening' : s)),
    /** The detector found a stable pitch ("G4"). */
    pitch: (note: string) => {
      if (state !== 'listening' && state !== 'hearing' && state !== 'too-quiet') return;
      setHeard(note);
      setState('hearing');
    },
    silence: () => setState((s) => (s === 'hearing' ? 'listening' : s)),
    quiet: () => {
      if (state !== 'listening') return;
      setState('too-quiet');
      setAnnouncement('Too quiet. Move closer or play louder.');
    },
    /** Spread on mn-permission-card / mn-mic-chip. */
    cardProps: { 'data-state': state, 'aria-busy': state === 'requesting' },
  };
}
