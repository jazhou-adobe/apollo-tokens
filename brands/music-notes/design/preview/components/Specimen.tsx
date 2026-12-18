'use client';

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { MidiStatus } from './music/audio';
import { Feedback, ShortcutHints } from './music/feedback';
import { useKnob } from './music/hooks';
import { Keypad, type KeyResult } from './music/keypad';
import { Staff, type StaffBar } from './music/staff';
import { PRACTICE_WEEK, TRAINERS, type Grade as GradeLetter } from './progress/fixtures';
import { PracticeWeek, TileGrid, TryProgress, TryResult } from './progress/widgets';
import { Icon } from './Icon';
import { CropMarks, Disclosure, Illustrative, RegisterMark } from './primitives';

// /specimen: a full Try Question screen (interactive) and the learner home, composed from the music and progress widgets.
// Everything on it is illustrative.

type Part = { from: string; to: string; answer: string; sizeWords: string; name: string };

const QUESTIONS: { notes: string[]; parts: Part[] }[] = [
  {
    notes: ['D4', 'Eb4', 'F#4'],
    parts: [
      { from: 'D', to: 'E♭', answer: 'semitone', sizeWords: 'a semitone', name: 'minor 2nd' },
      { from: 'E♭', to: 'F♯', answer: 'tone-and-a-half', sizeWords: '1.5 tones', name: 'augmented 2nd' },
    ],
  },
  {
    notes: ['G4', 'A4', 'Bb4'],
    parts: [
      { from: 'G', to: 'A', answer: 'tone', sizeWords: 'a tone', name: 'major 2nd' },
      { from: 'A', to: 'B♭', answer: 'semitone', sizeWords: 'a semitone', name: 'minor 2nd' },
    ],
  },
  {
    notes: ['C5', 'D5', 'F5'],
    parts: [
      { from: 'C', to: 'D', answer: 'tone', sizeWords: 'a tone', name: 'major 2nd' },
      { from: 'D', to: 'F', answer: 'tone-and-a-half', sizeWords: '1.5 tones', name: 'minor 3rd' },
    ],
  },
];

const KEY_WORDS: Record<string, string> = { semitone: 'Semitone', tone: 'Tone', 'tone-and-a-half': '1.5 tones' };
const SHORTCUT_KEYS: Record<string, string> = { '1': 'semitone', '2': 'tone', '3': 'tone-and-a-half' };

// The specimen opens at Question 3: Questions 1 and 2 (two Intervals each) were answered right before it (illustrative).
const TOTAL = 10;
const MIDI_DEVICE = 'P-45 (example device)';
const EARLIER = { asked: 2, right: 2, parts: [{ name: 'minor 2nd', right: true }, { name: 'major 2nd', right: true }, { name: 'major 2nd', right: true }, { name: 'minor 3rd', right: true }] };
const GRADE_RULE = 'A is 9 or 10 right, B is 7 or 8, C is 5 or 6 and D is 4 or fewer. A stopped Try gets a grade only when at least half its Questions were answered.';

function gradeFor(right: number): GradeLetter {
  return right >= 9 ? 'A' : right >= 7 ? 'B' : right >= 5 ? 'C' : 'D';
}

type Answered = { right: boolean; parts: { name: string; right: boolean }[] };
// try-question's two ends (components/controllers.json): the last Question's Next finishes the Try; "Stop for now" stops it.
type Outcome = 'finished' | 'stopped';

export function TrySpecimen() {
  const stand = useKnob() === 'stand';
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [history, setHistory] = useState<Answered[]>([]);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const questionRef = useRef<HTMLDivElement>(null);
  const gradeRef = useRef<HTMLHeadingElement>(null);
  const question = QUESTIONS[index % QUESTIONS.length];
  const number = EARLIER.asked + 1 + index;
  const done = answers.length === question.parts.length;
  const right = question.parts.filter((part, at) => answers[at] === part.answer).length;

  function answer(id: string) {
    if (done) return;
    setAnswers((current) => (current.length < question.parts.length ? [...current, id] : current));
  }

  function record(): Answered[] {
    if (!done) return history;
    return [...history, { right: right === question.parts.length, parts: question.parts.map((part, at) => ({ name: part.name, right: answers[at] === part.answer })) }];
  }

  // feedback → presenting while Questions remain; on the last Question, feedback → finished (never back to the start).
  // Each step writes absolute values from this render, so a repeated Return or pedal press records the answer once.
  function next() {
    if (!done || outcome) return;
    setHistory(record());
    setAnswers([]);
    if (number === TOTAL) setOutcome('finished');
    else setIndex(index + 1);
  }

  // "Stop for now": the stopped Try, saved as it stands. No confirmation; the Attempt is kept in History.
  function stop() {
    if (outcome) return;
    setHistory(record());
    setOutcome('stopped');
  }

  function restart() {
    setHistory([]);
    setIndex(0);
    setAnswers([]);
    setOutcome(null);
  }

  // Either end hands focus to the result heading (try-result).
  useEffect(() => {
    if (outcome) gradeRef.current?.focus();
  }, [outcome]);

  // Moving on (next Question or Try again) hands focus to the Question, so Return, Space and the pedal keep working.
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current && !outcome) questionRef.current?.focus();
    moved.current = true;
  }, [index, outcome]);

  const isControl = (target: EventTarget) => target instanceof HTMLElement && target.closest('a, button, input, select, textarea, summary') !== null;

  // Shortcuts belong to the Question (components/answer-widgets.md): a key handler on the Question, never on the window.
  // 1–3 answer only from the plate or the answer area (a keypad key included), never from the feedback panel or another
  // control; Return or Space (a page-turner pedal) moves on while the Question owns focus, and stays native on a button.
  function onQuestionKey(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement;
    if (!done && SHORTCUT_KEYS[event.key]) {
      const inAnswer = target === event.currentTarget || target.closest('.mn-question__plate, .mn-question__answer') !== null;
      if (!inAnswer || target.closest('.mn-feedback') || (isControl(target) && !target.closest('.mn-keypad'))) return;
      answer(SHORTCUT_KEYS[event.key]);
    } else if (done && (event.key === 'Enter' || event.key === ' ') && !isControl(target)) {
      event.preventDefault();
      next();
    }
  }

  // The Try result: Return or the pedal is "Try again" while the result owns focus.
  function onResultKey(event: ReactKeyboardEvent<HTMLElement>) {
    if ((event.key === 'Enter' || event.key === ' ') && !isControl(event.target)) {
      event.preventDefault();
      restart();
    }
  }

  if (outcome) {
    const finished = outcome === 'finished';
    const asked = EARLIER.asked + history.length;
    const rightSoFar = EARLIER.right + history.filter((item) => item.right).length;
    const names = new Map<string, { right: number; asked: number }>();
    for (const part of [...EARLIER.parts, ...history.flatMap((item) => item.parts)]) {
      const row = names.get(part.name) ?? { right: 0, asked: 0 };
      names.set(part.name, { right: row.right + (part.right ? 1 : 0), asked: row.asked + 1 });
    }
    return (
      <div className="mn-preview-specimen__try">
        <div className="mn-page" id="specimen-question" ref={questionRef} tabIndex={-1} onKeyDown={onResultKey}>
          <div className="mn-page__main">
            <TryResult
              state={outcome}
              title="Intervals · Level 2"
              grade={finished || asked * 2 >= TOTAL ? gradeFor(rightSoFar) : undefined}
              right={rightSoFar}
              of={TOTAL}
              answered={asked}
              time={finished ? '3:20' : '1:05'}
              best="Your best at Level 2: A"
              rule={GRADE_RULE}
              breakdown={[...names].map(([name, row]) => ({ name, ...row }))}
              breakdownOpen={false}
              headingLevel="h2"
              headingRef={gradeRef}
              onTryAgain={restart}
              links={{ level: '#specimen-home', review: '#specimen-home', home: '#specimen-home' }}
            />
          </div>
        </div>
      </div>
    );
  }

  const bars: StaffBar[] = [
    {
      notes: question.notes.map((pitch, at) => {
        const part = at > 0 ? question.parts[at - 1] : undefined;
        const given = part ? answers[at - 1] : undefined;
        if (!done || !part || !given) return { pitch, duration: 'quarter' as const };
        return given === part.answer
          ? { pitch, duration: 'quarter' as const, mark: { result: 'correct' as const, label: 'Right', short: 'Right' } }
          : { pitch, duration: 'quarter' as const, mark: { result: 'incorrect' as const, label: KEY_WORDS[part.answer], short: KEY_WORDS[part.answer] } };
      }),
      barline: 'final',
    },
  ];

  const current = Math.min(answers.length, question.parts.length - 1);
  const last = question.parts[question.parts.length - 1];
  const lastGiven = answers[question.parts.length - 1];
  const results: Record<string, KeyResult> = {};
  if (done) {
    if (lastGiven === last.answer) results[last.answer] = 'correct';
    else {
      results[lastGiven] = 'incorrect';
      results[last.answer] = 'revealed';
    }
  }
  const wrong = question.parts.map((part, at) => ({ part, given: answers[at] })).filter(({ part, given }) => given !== part.answer);
  const fact = question.parts.map((part) => `${part.from}–${part.to}: ${part.name}, ${part.sizeWords}.`).join(' ');
  const keypad = (
    <Keypad key={index} variant="interval-size" label="Interval size" results={results} selected={done ? undefined : answers[answers.length - 1]} answered={done} onAnswer={answer} />
  );
  const hints = (
    <ShortcutHints
      items={[
        { keys: ['1', '2', '3'], action: 'Interval size' },
        { keys: ['↵'], action: 'Next Question', pedal: true },
        { keys: ['Space'], action: 'Next Question (pedal)', pedal: true },
      ]}
    />
  );
  const progressText = answers.length ? `Recorded: ${KEY_WORDS[answers[0]]} for ${question.parts[0].from}–${question.parts[0].to}. Now ${question.parts[1].from}–${question.parts[1].to}.` : '';

  return (
    <div className="mn-preview-specimen__try">
      <a className="mn-skip-link" href="#specimen-question">
        Skip to the Question
      </a>
      <header className="mn-try-bar" aria-label="Try">
        <span className="mn-try-bar__trainer">{stand ? 'Level 2' : 'Intervals · Level 2'}</span>
        <span className="mn-try-bar__count">
          <TryProgress current={number} total={TOTAL} />
        </span>
        <span className="mn-try-bar__status">{stand ? <MidiStatus state="connected" compact device={MIDI_DEVICE} /> : null}</span>
        <span className="mn-try-bar__end">
          <button type="button" className="mn-button mn-button--ghost" onClick={stop}>
            Stop for now
          </button>
        </span>
      </header>
      <div className="mn-question" id="specimen-question" ref={questionRef} tabIndex={-1} onKeyDown={onQuestionKey}>
        <CropMarks />
        <h2 className="mn-visually-hidden">Intervals, Question {number}</h2>
        <p className="mn-question__prompt">Name the size of each Interval, left to right.</p>
        <div className="mn-question__plate">
          <Staff
            key={index}
            time={undefined}
            bars={bars}
            description={`Treble clef. Three notes: ${question.notes.map((pitch) => pitch.replace('b', ' flat').replace('#', ' sharp').replace(/\d/, '')).join(', ')}.`}
            cursor={done ? undefined : { scope: 'interval', bar: 0, note: current, toNote: current + 1 }}
          />
        </div>
        <div className="mn-question__answer">
          {done ? (
            <Feedback
              result={right === question.parts.length ? 'correct' : right === 0 ? 'incorrect' : 'partial'}
              verdict={right === question.parts.length ? 'Right' : `${right} of ${question.parts.length} right`}
              fact={fact}
              answer={
                wrong.length
                  ? wrong.map(({ part, given }) => `You chose ${KEY_WORDS[given]} for ${part.from}–${part.to}. It's ${part.sizeWords}.`).join(' ')
                  : undefined
              }
              why="Count semitones from the lower note: each piano key, black or white, is one semitone."
              focusNext
              onNext={next}
            />
          ) : null}
          {stand ? (
            // Stand: hands-free first. The MIDI keyboard answers (status in the Try bar); the keypad and its hints wait in one disclosure.
            <Disclosure summary="Or answer with buttons">
              {keypad}
              {hints}
            </Disclosure>
          ) : (
            <>
              {keypad}
              {hints}
            </>
          )}
        </div>
        <p className="mn-question__status" role="status">
          {done ? '' : stand ? progressText || 'Listening. Play the first note, or answer with buttons.' : progressText}
        </p>
      </div>
    </div>
  );
}

const NAV = [
  { label: 'Home', icon: 'home' as const },
  { label: 'History', icon: 'history' as const },
  { label: 'Statistics', icon: 'chart' as const },
  { label: 'Skill map', icon: 'map' as const },
];

export function HomeSpecimen() {
  return (
    <div className="mn-preview-specimen__home">
      <header className="mn-app-bar">
        <a className="mn-app-bar__wordmark" href="#specimen-home">
          Music Notes
        </a>
        <nav aria-label="Main">
          <ul>
            {NAV.map((item, at) => (
              <li key={item.label}>
                <a className="mn-link" href="#specimen-home" aria-current={at === 0 ? 'page' : undefined}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mn-app-bar__actions">
          <button type="button" className="mn-icon-button" aria-label="Settings">
            <Icon name="settings" />
          </button>
        </div>
      </header>
      <div className="mn-page" id="specimen-home">
        <div className="mn-page__head">
          <RegisterMark />
          <h2 className="mn-page__title">Good evening, Alex</h2>
          <Illustrative />
        </div>
        <div className="mn-page__feedback" />
        <div className="mn-page__main">
          <section className="mn-card" aria-labelledby="specimen-continue">
            <CropMarks />
            <div className="mn-card__head">
              <h3 id="specimen-continue" className="mn-preview-heading-md">
                Continue: Intervals, Level 2
              </h3>
              <p className="mn-preview-caption">Last Try on Tuesday: grade B, 8 of 10 right.</p>
            </div>
            <div className="mn-card__actions">
              <a className="mn-button" data-size="lg" href="#specimen-question">
                <Icon name="play" className="mn-button__icon" />
                <span>Continue</span>
              </a>
            </div>
          </section>
          <section className="mn-shelf" aria-labelledby="specimen-trainers">
            <div className="mn-shelf__head">
              <RegisterMark />
              <h3 id="specimen-trainers" className="mn-preview-heading-md">
                Trainers
              </h3>
            </div>
            <TileGrid trainers={TRAINERS} headingLevel="h4" />
          </section>
          <PracticeWeek days={PRACTICE_WEEK} summary="You practised on 3 days this week, 42 minutes in all." />
          <div className="mn-preview-stats">
            <div className="mn-stat">
              <span className="mn-stat__label">Practice this week</span>
              <span className="mn-stat__value">
                <span className="mn-numeral" data-size="lg">
                  42
                </span>
                <span className="mn-preview-caption">minutes</span>
              </span>
            </div>
            <div className="mn-stat">
              <span className="mn-stat__label">Tries this week</span>
              <span className="mn-stat__value">
                <span className="mn-numeral" data-size="lg">
                  6
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
      <nav className="mn-bottom-nav" aria-label="Main">
        {NAV.map((item, at) => (
          <a key={item.label} className="mn-bottom-nav__item" href="#specimen-home" aria-current={at === 0 ? 'page' : undefined}>
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
}
