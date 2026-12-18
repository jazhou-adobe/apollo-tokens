'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { useAnswerShortcuts } from '../../controllers/useAnswerShortcuts';
import { useAsyncAction } from '../../controllers/useAsyncAction';
import { useClipboardCopy } from '../../controllers/useClipboardCopy';
import { useCountIn } from '../../controllers/useCountIn';
import { useDialog } from '../../controllers/useDialog';
import { useDisclosure } from '../../controllers/useDisclosure';
import { useFieldValidation } from '../../controllers/useFieldValidation';
import { useMenuButton } from '../../controllers/useMenuButton';
import { useMicPermission } from '../../controllers/useMicPermission';
import { useMidiConnection } from '../../controllers/useMidiConnection';
import { useScrollingScore } from '../../controllers/useScrollingScore';
import { useTabs } from '../../controllers/useTabs';
import { useTapRhythm } from '../../controllers/useTapRhythm';
import { useToast } from '../../controllers/useToast';
import { useTryQuestion } from '../../controllers/useTryQuestion';
import { useTryResult } from '../../controllers/useTryResult';
import { Icon } from '../Icon';
import { MicChip, PermissionCard } from '../music/audio';
import { Feedback } from '../music/feedback';
import { click } from '../music/hooks';
import { Keypad } from '../music/keypad';
import { CountIn } from '../music/timing';
import { NotationSample } from '../NotationSample';
import { CopyIcon } from '../progress/shapes';
import { StateReadout } from './StateReadout';

/*
 * Live demos for /design/behavior: thin harnesses around the reference hooks in preview/controllers/. Each renders with
 * the component classes, drives the hook only through what a learner or teacher does (plus clearly labelled "Simulate"
 * buttons for what the browser, a device or the server would do), and ends in a StateReadout that follows the hook's
 * state id and marks it on the controller's diagram. Illustrative data only.
 */

/** A server stand-in: resolve or reject after a short wait, or never settle so the timeout path shows. */
type ServerReply = 'succeeds' | 'fails' | 'times out' | 'offline';
const SERVER_WAIT_MS = 900;

function fakeServer(reply: ServerReply, signal: AbortSignal) {
  const { promise, resolve, reject } = Promise.withResolvers<void>();
  if (reply === 'times out') return promise;
  const timer = window.setTimeout(() => {
    if (reply === 'succeeds') resolve();
    else reject(reply === 'offline' ? new TypeError('Failed to fetch') : new Error('Server error'));
  }, SERVER_WAIT_MS);
  signal.addEventListener('abort', () => window.clearTimeout(timer));
  return promise;
}

function ReplyPicker({ value, onChange, options, name }: { value: ServerReply; onChange: (reply: ServerReply) => void; options: ServerReply[]; name: string }) {
  return (
    <fieldset className="mn-preview-fieldset mn-preview-row">
      <legend className="mn-preview-label">Simulate the server: it</legend>
      {options.map((option) => (
        <label key={option} className="mn-preview-row" data-gap="tight">
          <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
          {option}
        </label>
      ))}
    </fieldset>
  );
}

function Simulate({ children }: { children: ReactNode }) {
  return (
    <div className="mn-preview-row">
      <span className="mn-preview-caption">Simulate:</span>
      {children}
    </div>
  );
}

function SimButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="mn-button mn-button--ghost" data-size="sm" onClick={onClick}>
      {children}
    </button>
  );
}

// ---------- try-question ----------

const QUESTIONS = [
  { step: 2, answer: 'G', label: 'Treble staff: one note on the second line.' },
  { step: 4, answer: 'B', label: 'Treble staff: one note on the middle line.' },
  { step: 5, answer: 'C', label: 'Treble staff: one note in the third space.' },
];

// A Try page moves focus to its Question (or its result heading) as it opens. On this long reference page that would
// pull the reader away from a deep link, so the hook mounts when the reader starts it, the way a Try page opens.
export function TryQuestionDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="mn-preview-stack">
      <div>
        <button type="button" className="mn-button mn-button--secondary" onClick={() => setRun(run + 1)}>
          {run ? 'Start a new Try' : 'Start a Try'}
        </button>
      </div>
      {run ? <TryQuestionHarness key={run} /> : <p className="mn-preview-caption">Not started: starting opens the first Question and moves focus to it.</p>}
    </div>
  );
}

function TryQuestionHarness() {
  const [ended, setEnded] = useState<string | null>(null);
  const try_ = useTryQuestion({
    total: QUESTIONS.length,
    partsFor: () => 1,
    check: (index, parts) => (parts[0] === QUESTIONS[index].answer ? 'correct' : 'incorrect'),
    onEnd: (outcome) => setEnded(outcome === 'finished' ? 'Try finished: the Try result takes over.' : 'Stopped for now: the Try result takes over.'),
  });
  const question = QUESTIONS[Math.min(try_.index, QUESTIONS.length - 1)];
  const answered = try_.state === 'feedback';
  const chosen = try_.parts[0];
  return (
    <div className="mn-preview-stack">
      <div
        ref={try_.questionRef as React.Ref<HTMLDivElement>}
        className="mn-question"
        aria-label={`Question ${try_.index + 1} of ${try_.total}`}
        role="group"
        {...try_.regionProps}
      >
        <p className="mn-preview-body-lg">
          Question {Math.min(try_.index + 1, try_.total)} of {try_.total}: name the note.
        </p>
        <div className="mn-preview-plate">
          <NotationSample label={question.label} notes={[{ step: question.step, state: 'highlight' }]} timeSignature={false} />
        </div>
        <Keypad
          variant="letters"
          label="Note name"
          answered={answered}
          results={
            answered && chosen
              ? { [chosen]: try_.result === 'correct' ? 'correct' : 'incorrect', ...(try_.result === 'correct' ? {} : { [question.answer]: 'revealed' }) }
              : {}
          }
          disabledReason={try_.state === 'paused' ? 'The microphone went away. Answer with buttons or reconnect.' : undefined}
          onAnswer={(id) => try_.record(id)}
        />
        {answered && try_.result ? (
          <Feedback
            result={try_.result}
            verdict={try_.result === 'correct' ? 'Right' : 'Not this time'}
            fact={`This note is ${question.answer}.`}
            answer={try_.result === 'correct' ? undefined : `You chose ${chosen}. It's ${question.answer}.`}
            hinted={try_.hinted}
            focusNext
            onNext={try_.next}
            onReplay={try_.replay}
          />
        ) : null}
        <div className="mn-preview-row">
          <button type="button" className="mn-button mn-button--secondary" onClick={try_.hint}>
            Hint
          </button>
          <button type="button" className="mn-button mn-button--ghost" onClick={try_.stop}>
            Stop for now
          </button>
        </div>
      </div>
      <Simulate>
        <SimButton onClick={try_.inputLost}>Microphone lost</SimButton>
        <SimButton onClick={try_.inputRestored}>Microphone back</SimButton>
        <SimButton onClick={try_.answerWithButtons}>Answer with buttons</SimButton>
      </Simulate>
      {ended ? <p className="mn-preview-caption">{ended}</p> : null}
      <StateReadout
        machine="try-question"
        state={try_.state}
        detail={`question ${Math.min(try_.index + 1, try_.total)} of ${try_.total}${try_.hinted ? ', hinted' : ''}`}
      />
    </div>
  );
}

// ---------- answer-shortcuts ----------

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const LETTER_LABELS = Object.fromEntries(LETTERS.map((letter) => [`letter-${letter}`, letter]));

export function AnswerShortcutsDemo() {
  const [bindings, setBindings] = useState<Record<string, string>>(Object.fromEntries(LETTERS.map((letter) => [letter, `letter-${letter}`])));
  const [last, setLast] = useState<string | null>(null);
  const shortcuts = useAnswerShortcuts({
    bindings,
    onBindingsChange: setBindings,
    onAction: (action) => {
      setLast(LETTER_LABELS[action] ?? action);
      return true;
    },
  });
  return (
    <div className="mn-preview-stack">
      <div
        className="mn-question"
        role="group"
        aria-label="Question region with answer shortcuts"
        tabIndex={-1}
        ref={shortcuts.regionRef as React.Ref<HTMLDivElement>}
        {...shortcuts.regionProps}
      >
        <p>Click a key or press a letter while focus is inside this Question. Outside it, letters do nothing.</p>
        <Keypad variant="letters" label="Note name" selected={last ?? undefined} onAnswer={(id) => setLast(id)} />
        <p className="mn-preview-caption">Last answer: {last ?? 'none yet'}</p>
      </div>
      <div className="mn-preview-row" onKeyDown={(event) => shortcuts.onRemapKeyDown(event, LETTER_LABELS)}>
        {shortcuts.state === 'off' ? (
          <button type="button" className="mn-button mn-button--secondary" onClick={shortcuts.turnOn}>
            Turn shortcuts on
          </button>
        ) : (
          <button type="button" className="mn-button mn-button--secondary" onClick={shortcuts.turnOff}>
            Turn shortcuts off
          </button>
        )}
        {shortcuts.state === 'remapping' ? (
          <button type="button" className="mn-button mn-button--ghost" onClick={shortcuts.cancelRemap}>
            Cancel remapping
          </button>
        ) : (
          <button type="button" className="mn-button mn-button--ghost" onClick={() => shortcuts.startRemap('letter-C', 'C')}>
            Remap C
          </button>
        )}
      </div>
      <p className="mn-preview-caption" role="status">
        {shortcuts.message}
      </p>
      <StateReadout machine="answer-shortcuts" state={shortcuts.state} />
    </div>
  );
}

// ---------- count-in ----------

const DEMO_TEMPO = 72;

export function CountInDemo() {
  const countIn = useCountIn({ tempo: DEMO_TEMPO, click });
  return (
    <div className="mn-preview-stack">
      <CountIn state={countIn.state} beats={countIn.beats} current={countIn.current} />
      <div className="mn-preview-row">
        <button type="button" className="mn-button" onClick={countIn.start} aria-disabled={countIn.state !== 'waiting' ? 'true' : undefined}>
          Start
        </button>
        <button type="button" className="mn-button mn-button--secondary" onClick={countIn.cancel}>
          Cancel
        </button>
        <button type="button" className="mn-button mn-button--ghost" onClick={countIn.reset}>
          Reset
        </button>
      </div>
      <p className="mn-preview-caption" role="status">
        {countIn.announcement}
      </p>
      <StateReadout
        machine="count-in"
        state={countIn.state}
        detail={countIn.state === 'counting' ? `beat ${countIn.current + 1} of ${countIn.beats}` : undefined}
      />
    </div>
  );
}

// ---------- tap-rhythm ----------

const BEAT_MS = 60000 / DEMO_TEMPO;
const RHYTHM_ONSETS = [0, 1, 2, 2.5, 3].map((beat) => beat * BEAT_MS);

export function TapRhythmDemo() {
  const tap = useTapRhythm({ onsetsMs: RHYTHM_ONSETS, tempo: DEMO_TEMPO, onTimeWindowMs: 90, matchWindowMs: 250, click });
  return (
    <div className="mn-preview-stack">
      <p>One bar: crotchet, crotchet, two quavers, crotchet. Press the pad (or Space on it) to start, wait for the count-in, then tap.</p>
      <div className="mn-tap-pad" data-state={tap.state}>
        <button type="button" className="mn-tap-pad__target" {...tap.padProps}>
          <span className="mn-tap-pad__label">
            {tap.state === 'waiting'
              ? 'Start'
              : tap.state === 'count-in'
                ? `Get ready: ${tap.countIn.current + 1}`
                : tap.state === 'listening'
                  ? 'Tap'
                  : 'Scored'}
          </span>
        </button>
        <p className="mn-tap-pad__summary" role="status">
          {tap.announcement}
        </p>
      </div>
      {tap.score ? (
        <ul className="mn-spec-list">
          {tap.score.taps.map((scored, index) => (
            <li key={index}>
              Tap {index + 1}: {scored.result}
              {scored.result === 'early' || scored.result === 'late' ? ` by ${Math.round(Math.abs(scored.offsetMs))} ms` : ''}
            </li>
          ))}
          {tap.score.missed.length ? <li>Missed notes: {tap.score.missed.map((note) => note + 1).join(', ')}</li> : null}
        </ul>
      ) : null}
      <div className="mn-preview-row">
        <button type="button" className="mn-button mn-button--secondary" onClick={tap.reset}>
          Again
        </button>
      </div>
      <StateReadout machine="tap-rhythm" state={tap.state} detail={tap.state === 'listening' ? `${tap.taps.length} taps` : undefined} />
    </div>
  );
}

// ---------- mic-permission ----------

const CARD_STATES = ['explain', 'requesting', 'granted', 'denied', 'blocked', 'unsupported'] as const;
type CardState = (typeof CARD_STATES)[number];
const CHIP_STATES = ['listening', 'hearing', 'too-quiet', 'paused'] as const;
type ChipState = (typeof CHIP_STATES)[number];

export function MicPermissionDemo() {
  const mic = useMicPermission();
  const cardState = (CARD_STATES as readonly string[]).includes(mic.state) ? (mic.state as CardState) : null;
  const chipState = (CHIP_STATES as readonly string[]).includes(mic.state) ? (mic.state as ChipState) : null;
  const onAction = (action: string) => {
    if (action === 'Continue') mic.continueSetUp();
    else if (action === 'Cancel') mic.cancel();
    else if (action === 'Try again') mic.retry();
    else if (action === 'Done' || action === 'Calibrate') {
      mic.done();
      mic.startListening();
    } else mic.answerWithButtons();
  };
  return (
    <div className="mn-preview-stack">
      {mic.state === 'not-set-up' || mic.state === 'fallback' ? (
        <div className="mn-preview-row">
          <button type="button" className="mn-button" onClick={mic.chooseMic}>
            <Icon name="mic" className="mn-button__icon" />
            <span>Answer with the microphone</span>
          </button>
          {mic.state === 'fallback' ? <span className="mn-preview-caption">Answering with buttons.</span> : null}
        </div>
      ) : null}
      {cardState ? <PermissionCard device="mic" state={cardState} onAction={onAction} /> : null}
      {chipState ? (
        <>
          <MicChip state={chipState} note={mic.heard ?? undefined} onToggle={chipState === 'paused' ? mic.resumeListening : mic.pauseListening} />
          <Simulate>
            <SimButton onClick={() => mic.pitch('G4')}>Hear G4</SimButton>
            <SimButton onClick={mic.silence}>Silence</SimButton>
            <SimButton onClick={mic.quiet}>Too quiet</SimButton>
          </Simulate>
        </>
      ) : null}
      {mic.state === 'lost' ? (
        <div className="mn-alert" data-tone="warning" role="alert">
          <span className="mn-alert__mark">
            <Icon name="warning" />
          </span>
          <div className="mn-alert__body">
            <strong className="mn-preview-label">The microphone went away.</strong>
            <div className="mn-preview-row">
              <button type="button" className="mn-button mn-button--secondary" onClick={mic.retry}>
                Try again
              </button>
              <button type="button" className="mn-button mn-button--ghost" onClick={mic.answerWithButtons}>
                Answer with buttons
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <p className="mn-preview-caption" role="status">
        {mic.announcement}
      </p>
      <p className="mn-preview-caption">Continue asks your browser for the microphone for real. Sound stays on this device.</p>
      <StateReadout machine="mic-permission" state={mic.state} detail={mic.heard ? `heard ${mic.heard}` : undefined} />
    </div>
  );
}

// ---------- midi-connection ----------

export function MidiConnectionDemo() {
  const midi = useMidiConnection();
  const actions: { label: string; run: () => void; when: readonly string[] }[] = [
    { label: 'Answer with a MIDI keyboard', run: midi.chooseMidi, when: ['not-set-up'] },
    { label: 'Continue', run: midi.continueSetUp, when: ['explain'] },
    { label: 'Cancel', run: midi.cancel, when: ['requesting'] },
    { label: 'Reconnect', run: midi.reconnect, when: ['no-device', 'disconnected', 'denied', 'fallback'] },
    { label: 'Use buttons instead', run: () => midi.fallBack('buttons'), when: ['explain', 'no-device', 'disconnected', 'denied', 'unsupported', 'insecure'] },
  ];
  return (
    <div className="mn-preview-stack">
      <div className="mn-midi-status" {...midi.statusProps}>
        <Icon name="midi" />
        <span className="mn-midi-status__message">{midi.announcement || 'MIDI keyboard not set up.'}</span>
      </div>
      {midi.state === 'connected' || midi.state === 'hearing' ? (
        <p>
          {midi.device ? `Connected: ${midi.device}.` : 'Connected.'} {midi.heard ? `Heard ${midi.heard.name}.` : 'Press any key on it.'}
        </p>
      ) : null}
      <div className="mn-preview-row">
        {actions
          .filter((action) => action.when.includes(midi.state))
          .map((action, index) => (
            <button key={action.label} type="button" className={index === 0 ? 'mn-button' : 'mn-button mn-button--secondary'} onClick={action.run}>
              {action.label}
            </button>
          ))}
      </div>
      <p className="mn-preview-caption">Continue asks your browser for MIDI access for real; without a keyboard plugged in it ends in no-device.</p>
      <StateReadout machine="midi-connection" state={midi.state} />
    </div>
  );
}

// ---------- score-playback ----------

const LINE = ['E4', 'G4', 'B4', 'G4', 'A4', 'C5', 'B4', 'G4'].map((pitch, beat) => ({ beat, pitch }));

export function ScorePlaybackDemo() {
  const score = useScrollingScore({ notes: LINE, tempo: 60, waitMode: true, click });
  const note = LINE[Math.min(score.current, LINE.length - 1)];
  return (
    <div className="mn-preview-stack" {...score.rootProps}>
      <p>Eight crotchets: {LINE.map((entry) => entry.pitch).join(', ')}. In Wait mode the cursor holds on each note until it is played.</p>
      <div className="mn-preview-row">
        <button type="button" className="mn-button" onClick={score.play}>
          Play
        </button>
        <button type="button" className="mn-button mn-button--secondary" onClick={score.pause}>
          Pause
        </button>
        <button type="button" className="mn-button mn-button--ghost" onClick={score.replay}>
          From the start
        </button>
        <label className="mn-preview-row" data-gap="tight">
          <input type="checkbox" checked={score.waitMode} onChange={(event) => score.setWaitMode(event.target.checked)} /> Wait mode
        </label>
      </div>
      <Simulate>
        <SimButton onClick={() => score.notePlayed(note.pitch)}>Play {note.pitch} (right)</SimButton>
        <SimButton onClick={() => score.notePlayed('F4')}>Play F4 (wrong)</SimButton>
        <SimButton onClick={() => score.interrupt()}>Tab hidden</SimButton>
      </Simulate>
      <p className="mn-preview-caption" role="status">
        {score.status}
      </p>
      <StateReadout machine="score-playback" state={score.state} detail={`note ${Math.min(score.current + 1, LINE.length)} of ${LINE.length}`} />
    </div>
  );
}

// ---------- try-result ----------

export function TryResultDemo() {
  const [reply, setReply] = useState<ServerReply>('succeeds');
  const [run, setRun] = useState(0);
  return (
    <div className="mn-preview-stack">
      <ReplyPicker name="try-result-reply" value={reply} onChange={setReply} options={['succeeds', 'fails', 'offline', 'times out']} />
      <div>
        <button type="button" className="mn-button mn-button--secondary" onClick={() => setRun(run + 1)}>
          {run ? 'Finish a Try again' : 'Finish a Try'}
        </button>
      </div>
      {run ? (
        <TryResultHarness key={run} reply={reply} />
      ) : (
        <p className="mn-preview-caption">Not started: finishing a Try shows its result, moves focus to the result heading and saves the Attempt.</p>
      )}
    </div>
  );
}

function TryResultHarness({ reply }: { reply: ServerReply }) {
  const [left, setLeft] = useState<string | null>(null);
  const result = useTryResult({
    outcome: 'finished',
    answered: 10,
    total: 10,
    right: 8,
    grade: 'B',
    save: (signal) => fakeServer(reply, signal),
    milestone: null,
    timeoutMs: 3000,
    onLeave: (action) => setLeft(action),
  });
  return (
    <div className="mn-preview-stack" {...result.rootProps}>
      <h4 ref={result.headingRef as React.Ref<HTMLHeadingElement>} tabIndex={-1} className="mn-preview-heading-md">
        {result.showGrade ? 'Grade B: 8 of 10 right' : '8 of 10 right'}
      </h4>
      <p className="mn-preview-caption" role="status">
        {result.announcement}
      </p>
      <div role="alert">
        {result.alert ? (
          <div className="mn-alert" data-tone="warning">
            <span className="mn-alert__mark">
              <Icon name="warning" />
            </span>
            <div className="mn-alert__body">
              <p>{result.alert}</p>
              <button type="button" className="mn-button mn-button--secondary" onClick={result.retry}>
                Try saving again
              </button>
            </div>
          </div>
        ) : null}
      </div>
      <div className="mn-preview-row">
        <button type="button" className="mn-button" onClick={() => result.leave('try-again')}>
          Try again
        </button>
        {result.canReviewMistakes ? (
          <button type="button" className="mn-button mn-button--secondary" onClick={() => result.leave('review-mistakes')}>
            Review mistakes
          </button>
        ) : null}
      </div>
      {left ? <p className="mn-preview-caption">Left with {left}.</p> : null}
      <StateReadout machine="try-result" state={result.state} />
    </div>
  );
}

// ---------- async-action ----------

export function AsyncActionDemo() {
  const [reply, setReply] = useState<ServerReply>('succeeds');
  const action = useAsyncAction((signal) => fakeServer(reply, signal), { timeoutMs: 3000 });
  return (
    <div className="mn-preview-stack">
      <ReplyPicker name="async-reply" value={reply} onChange={setReply} options={['succeeds', 'fails', 'times out']} />
      <div className="mn-preview-row">
        <button type="button" className="mn-button" {...action.buttonProps}>
          {action.state === 'busy' ? 'Saving…' : 'Save settings'}
        </button>
      </div>
      <p className="mn-preview-caption" role="status">
        {action.state === 'succeeded'
          ? 'Settings saved.'
          : action.state === 'failed'
            ? action.failure === 'timeout'
              ? 'That took too long. Nothing was lost; try again.'
              : "We couldn't save. Nothing was lost; try again."
            : ''}
      </p>
      <StateReadout machine="async-action" state={action.state} />
    </div>
  );
}

// ---------- field-validation ----------

export function FieldValidationDemo() {
  const id = useId();
  const field = useFieldValidation<string>(
    '',
    (value) => (!value.trim() ? 'Enter a class name, for example 4B.' : value.trim().length > 20 ? 'Use 20 characters or fewer.' : null),
    { hintId: `${id}-hint` },
  );
  return (
    <form
      className="mn-preview-stack"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        field.submit();
      }}
    >
      <div className="mn-field">
        <label htmlFor={id} className="mn-field__label">
          Class name
        </label>
        <p id={`${id}-hint`} className="mn-field__hint">
          Students see this on their home screen.
        </p>
        <input id={id} className="mn-input" value={field.value} onChange={(event) => field.input(event.target.value)} {...field.controlProps} />
        {field.error ? (
          <p id={field.errorId} className="mn-field__error">
            <Icon name="close" /> {field.error}
          </p>
        ) : null}
      </div>
      <div className="mn-preview-row">
        <button type="submit" className="mn-button">
          Create class
        </button>
      </div>
      <StateReadout machine="field-validation" state={field.state} />
    </form>
  );
}

// ---------- modal-dialog ----------

export function DialogDemo() {
  const [reply, setReply] = useState<ServerReply>('fails');
  const [removed, setRemoved] = useState(false);
  const titleId = useId();
  const dialog = useDialog({ confirm: (signal) => fakeServer(reply, signal), onConfirmed: () => setRemoved(true), timeoutMs: 3000 });
  return (
    <div className="mn-preview-stack">
      <ReplyPicker name="dialog-reply" value={reply} onChange={setReply} options={['succeeds', 'fails', 'times out']} />
      <div className="mn-preview-row">
        <button type="button" className="mn-button mn-button--destructive" onClick={dialog.open}>
          <Icon name="trash" className="mn-button__icon" />
          <span>Remove Mia from Class 4B…</span>
        </button>
        {removed ? <span className="mn-preview-caption">Mia was removed (illustrative).</span> : null}
      </div>
      <dialog className="mn-dialog" role="alertdialog" aria-labelledby={titleId} {...dialog.dialogProps}>
        <div className="mn-dialog__head">
          <h2 id={titleId} className="mn-preview-heading-md">
            Remove Mia from Class 4B?
          </h2>
        </div>
        <div className="mn-dialog__body">
          <p>Her Attempts stay in her own History.</p>
          {dialog.state === 'failed' ? (
            <div className="mn-alert" data-tone="destructive" role="alert">
              <span className="mn-alert__mark">
                <Icon name="close" />
              </span>
              <div className="mn-alert__body">
                <p>{dialog.failure === 'timeout' ? 'That took too long. Nothing changed.' : "We couldn't remove her. Nothing changed."}</p>
              </div>
            </div>
          ) : null}
        </div>
        <div className="mn-dialog__actions">
          <button type="button" className="mn-button mn-button--secondary" data-autofocus onClick={dialog.close}>
            Cancel
          </button>
          <button type="button" className="mn-button mn-button--destructive" {...dialog.confirmProps}>
            {dialog.state === 'working' ? 'Removing…' : 'Remove Mia'}
          </button>
        </div>
      </dialog>
      <StateReadout machine="modal-dialog" state={dialog.state} />
    </div>
  );
}

// ---------- clipboard-copy / share-code-copy ----------

export function ClipboardCopyDemo({ machine }: { machine: 'clipboard-copy' | 'share-code-copy' }) {
  const code = 'KXPRMV';
  const codeRef = useRef<HTMLElement>(null);
  const copy = useClipboardCopy({ copiedMessage: 'Class code copied.' });
  return (
    <div className="mn-preview-stack">
      <div className="mn-preview-row">
        <span className="mn-preview-label">Class code</span>
        <code ref={codeRef}>{code}</code>
        <button
          type="button"
          className="mn-button mn-button--secondary"
          onClick={() => void copy.copy(code, codeRef.current ?? undefined)}
          {...copy.buttonProps}
        >
          {copy.state === 'copied' ? <Icon name="check" className="mn-button__icon" /> : <CopyIcon />}
          <span>{copy.state === 'copied' ? 'Copied' : 'Copy code'}</span>
        </button>
      </div>
      <p className="mn-preview-caption" role="status">
        {copy.announcement}
      </p>
      <StateReadout machine={machine} state={copy.state} />
    </div>
  );
}

// ---------- disclosure ----------

export function DisclosureDemo() {
  const disclosure = useDisclosure();
  return (
    <div className="mn-preview-stack">
      <button type="button" className="mn-button mn-button--ghost" {...disclosure.buttonProps}>
        <Icon name={disclosure.expanded ? 'chevron-down' : 'chevron-right'} className="mn-button__icon" />
        <span>Why is B to D a minor 3rd?</span>
      </button>
      <div ref={disclosure.regionRef as React.Ref<HTMLDivElement>} hidden={disclosure.regionProps.hidden}>
        <p>Three semitones and three letter names: B, C, D.</p>
      </div>
      <StateReadout machine="disclosure" state={disclosure.state} />
    </div>
  );
}

// ---------- tabs ----------

const TABS = [
  { label: 'Practice', body: 'Pick a Level and start a Try.' },
  { label: 'History', body: 'Your last Tries, newest first.' },
  { label: 'Statistics', body: 'Accuracy and time by Level.' },
];

export function TabsDemo() {
  const tabs = useTabs(TABS.length);
  return (
    <div className="mn-preview-stack">
      <div className="mn-tabs">
        <div className="mn-tabs__list" aria-label="Trainer views" {...tabs.listProps}>
          {TABS.map((tab, index) => (
            <button key={tab.label} type="button" className="mn-tabs__tab" {...tabs.tabProps(index)}>
              {tab.label}
            </button>
          ))}
        </div>
        {TABS.map((tab, index) => (
          <div key={tab.label} className="mn-tabs__panel" {...tabs.panelProps(index)}>
            <p>{tab.body}</p>
          </div>
        ))}
      </div>
      <StateReadout machine="tabs" state={tabs.state} detail={`${TABS[tabs.selected].label} selected`} />
    </div>
  );
}

// ---------- menu-button ----------

export function MenuButtonDemo() {
  const [chosen, setChosen] = useState<string | null>(null);
  const items = ['Rename class', 'Copy class code', 'Archive class'].map((label) => ({ label, run: () => setChosen(label) }));
  const menu = useMenuButton(items);
  return (
    <div className="mn-preview-stack">
      <span className="mn-spec-menu-anchor">
        <button type="button" className="mn-button mn-button--secondary" {...menu.triggerProps}>
          <span>Class actions</span>
          <Icon name="chevron-down" className="mn-button__icon" />
        </button>
        <div className="mn-menu" aria-label="Class actions" {...menu.menuProps}>
          {items.map((item, index) => (
            <button key={item.label} type="button" className="mn-menu__item" {...menu.itemProps(index)}>
              {item.label}
            </button>
          ))}
        </div>
      </span>
      <p className="mn-preview-caption">{chosen ? `Chose: ${chosen}.` : 'Nothing chosen yet.'}</p>
      <StateReadout machine="menu-button" state={menu.state} />
    </div>
  );
}

// ---------- toast ----------

export function ToastHookDemo() {
  const toast = useToast();
  return (
    <div className="mn-preview-stack">
      <div className="mn-preview-row">
        <button
          type="button"
          className="mn-button"
          onClick={() =>
            toast.show({
              tone: 'success',
              message: 'Assignment sent to 12 students.',
              action: { label: 'Undo', run: () => ({ tone: 'info', message: 'Assignment not sent.' }) },
            })
          }
        >
          Send assignment
        </button>
        <button type="button" className="mn-button mn-button--secondary" onClick={() => toast.show({ tone: 'info', message: 'Settings saved.' })}>
          Save settings
        </button>
      </div>
      <div className="mn-toast-region" role="status">
        {toast.toast ? (
          <div className="mn-toast" data-tone={toast.toast.tone === 'info' ? undefined : toast.toast.tone} {...toast.toastProps}>
            <Icon name={toast.toast.tone === 'warning' ? 'warning' : toast.toast.tone === 'success' ? 'check' : 'info'} />
            <span>{toast.toast.message}</span>
            {toast.toast.action ? (
              <button type="button" className="mn-button mn-button--ghost" data-size="sm" onClick={() => toast.act(toast.toast!.id)}>
                {toast.toast.action.label}
              </button>
            ) : null}
            <button type="button" className="mn-icon-button" data-size="sm" aria-label="Dismiss" onClick={() => toast.dismiss(toast.toast!.id)}>
              <Icon name="close" />
            </button>
          </div>
        ) : null}
      </div>
      <StateReadout machine="toast" state={toast.state} />
    </div>
  );
}
