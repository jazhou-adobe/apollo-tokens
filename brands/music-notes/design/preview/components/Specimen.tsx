'use client';

import { useEffect, useState } from 'react';
import { Feedback, ShortcutHints } from './music/feedback';
import { Keypad, type KeyResult } from './music/keypad';
import { Staff, type StaffBar } from './music/staff';
import { PRACTICE_WEEK, TRAINERS } from './progress/fixtures';
import { PracticeWeek, TileGrid, TryProgress } from './progress/widgets';
import { Icon } from './Icon';
import { CropMarks, Illustrative, RegisterMark } from './primitives';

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

export function TrySpecimen() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const question = QUESTIONS[index % QUESTIONS.length];
  const number = 3 + index;
  const done = answers.length === question.parts.length;
  const right = question.parts.filter((part, at) => answers[at] === part.answer).length;

  function answer(id: string) {
    if (done) return;
    setAnswers((current) => (current.length < question.parts.length ? [...current, id] : current));
  }

  function next() {
    setIndex((current) => (current + 1) % 8);
    setAnswers([]);
  }

  // Shortcuts while the answer area is active: 1–3 answer; Return or Space (a page-turner pedal) moves on.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.target instanceof HTMLElement && event.target.closest('input, select, textarea')) return;
      if (!done && SHORTCUT_KEYS[event.key]) answer(SHORTCUT_KEYS[event.key]);
      else if (done && (event.key === 'Enter' || event.key === ' ') && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault();
        next();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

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

  return (
    <div className="mn-preview-specimen__try">
      <a className="mn-skip-link" href="#specimen-question">
        Skip to the Question
      </a>
      <header className="mn-try-bar" aria-label="Try">
        <span className="mn-try-bar__trainer">Intervals · Level 2</span>
        <span className="mn-try-bar__count">
          <TryProgress current={number} total={10} />
        </span>
        <span className="mn-try-bar__status" />
        <span className="mn-try-bar__end">
          <button type="button" className="mn-button mn-button--ghost">
            Stop for now
          </button>
        </span>
      </header>
      <div className="mn-question" id="specimen-question">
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
          <Keypad key={index} variant="interval-size" label="Interval size" results={results} selected={done ? undefined : answers[answers.length - 1]} answered={done} onAnswer={answer} />
          <ShortcutHints
            items={[
              { keys: ['1', '2', '3'], action: 'Interval size' },
              { keys: ['↵'], action: 'Next Question', pedal: true },
              { keys: ['Space'], action: 'Next Question (pedal)', pedal: true },
            ]}
          />
        </div>
        <p className="mn-question__status" role="status">
          {done ? '' : answers.length ? `Recorded: ${KEY_WORDS[answers[0]]} for ${question.parts[0].from}–${question.parts[0].to}. Now ${question.parts[1].from}–${question.parts[1].to}.` : ''}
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
