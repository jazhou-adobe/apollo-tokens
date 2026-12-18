import type { ReactNode } from 'react';
import { AccountMenu, ChipRadioGroup, ChipToggleGroup, DateRangeField, ErrorSummary, GrownUpGate, MenuButton, RadioGroup, SheetDemo, StaffSizeSlider, Switch, Tabs, TempoStepper, VolumeSlider } from './demos';
import { Icon } from './Icon';
import { Landmark } from './landmark-scope';
import { Alert, Avatar, Badge, Button, Card, Disclosure, EmptyState, Field, Footer, Frame, IconButton, Illustrative, Kbd, ListRow, Panel, PrintHeader, Progress, Section, Shelf, Skeleton, Spinner, SubSection } from './primitives';
import { Calibration, InputSource, LevelMeter, MicChip, MidiStatus, PermissionCard, PitchMeter } from './music/audio';
import { CountIn, Metronome, TapPad } from './music/timing';
import { Feedback, ShortcutHints } from './music/feedback';
import { Playback } from './music/playback';
import { InstrumentPicker } from './music/instrument';
import { Keypad } from './music/keypad';
import { Piano } from './music/piano';
import { ScoreScroll } from './music/score-scroll';
import { Staff, type StaffBar } from './music/staff';
import { GRADE_RULE, WRONG_QUESTIONS } from './ProgressWidgetsSection';
import { AssignmentBuilder, AssignmentList, AssignmentRow, ClassSwitcher, CountStepper, ResultsTable, Roster, ShareCode, StudentSummary } from './progress/teacher';
import { SkillMap } from './progress/skill-map';
import { StateShape } from './progress/shapes';
import { AttemptList, BarChart, LineChart, Milestone, PracticeWeek, TileGrid, TryProgress, TryResult } from './progress/widgets';
import { LevelPicker } from './progress/level-picker';
import { AttemptComment, AttemptCommentSummary, IntervalsTheoryCard, PracticeLog, StudentsDirectory } from './progress/coverage';
import { ACCURACY_TREND, ASSIGNMENTS, ATTEMPTS, BREAKDOWN, CLASSES, INTERVAL_LEVELS, PRACTICE_WEEK, SKILL_GROUPS, TIME_BY_NAME, TRAINERS } from './progress/fixtures';

// Blueprints (patterns/learner-blueprints.md, teacher-blueprints.md, system-blueprints.md): every page as a framed mock at
// desk and phone widths, composed only from the core primitives, the music widgets and the progress and teacher widgets.
// Teacher frames set data-density="compact"; a few frames set data-knob to show the Junior or Stand form of a page.

export const BLUEPRINT_INDEX: { id: string; label: string }[] = [
  { id: 'bp-home', label: 'Home' },
  { id: 'bp-trainer-start', label: 'Trainer start' },
  { id: 'bp-question', label: 'Try: Question screen' },
  { id: 'bp-question-ear', label: 'Try: ear-training Question' },
  { id: 'bp-feedback', label: 'Try: feedback' },
  { id: 'bp-try-result', label: 'Try result' },
  { id: 'bp-review-mistakes', label: 'Review mistakes' },
  { id: 'bp-history', label: 'History' },
  { id: 'bp-assignment-detail', label: 'Assignment detail' },
  { id: 'bp-statistics', label: 'Statistics' },
  { id: 'bp-skill-map', label: 'Skill map' },
  { id: 'bp-settings', label: 'Settings' },
  { id: 'bp-classes', label: 'Teacher: classes' },
  { id: 'bp-roster', label: 'Teacher: class roster' },
  { id: 'bp-students', label: 'Teacher: students' },
  { id: 'bp-student-detail', label: 'Teacher: student detail' },
  { id: 'bp-assignments', label: 'Teacher: assignments' },
  { id: 'bp-assignment-builder', label: 'Teacher: assignment builder' },
  { id: 'bp-results', label: 'Teacher: results' },
  { id: 'bp-sign-in', label: 'Sign-in' },
  { id: 'bp-onboarding', label: 'Onboarding and placement' },
  { id: 'bp-permission', label: 'Permission prompts' },
  { id: 'bp-account', label: 'Account and privacy' },
  { id: 'bp-about', label: 'About, licences and accessibility' },
  { id: 'bp-print-report', label: 'Print report' },
  { id: 'bp-empty', label: 'Empty' },
  { id: 'bp-loading', label: 'Loading' },
  { id: 'bp-offline', label: 'Offline' },
  { id: 'bp-error', label: 'Error' },
  { id: 'bp-not-found', label: 'Not found' },
];

type Device = 'desk' | 'phone';

// ---------- frames ----------

function Blueprint({
  id,
  title,
  note,
  density,
  knob,
  phoneKnob,
  render,
}: {
  id: string;
  title: string;
  note: string;
  density?: 'compact';
  knob?: 'junior' | 'stand';
  phoneKnob?: 'junior' | 'stand';
  render: (device: Device, scope: string) => ReactNode;
}) {
  return (
    <div className="mn-preview-stack">
      <Frame id={id} title={`${title} · desk`} note={note} flush>
        <div data-density={density} data-knob={knob}>
          {render('desk', `${id}-desk`)}
        </div>
      </Frame>
      <Frame id={`${id}-phone`} title={`${title} · phone${phoneKnob ? ` · ${phoneKnob === 'junior' ? 'Junior' : 'Stand'}` : ''}`} device="phone" flush>
        <div data-density={density} data-knob={phoneKnob}>
          {render('phone', `${id}-phone`)}
        </div>
      </Frame>
    </div>
  );
}

// ---------- chrome ----------

const LEARNER_LINKS = [
  { label: 'Home', href: '#bp-home', icon: 'home' as const },
  { label: 'History', href: '#bp-history', icon: 'history' as const },
  { label: 'Statistics', href: '#bp-statistics', icon: 'chart' as const },
  { label: 'Skill map', href: '#bp-skill-map', icon: 'map' as const },
];

function SkipLink({ scope, children = 'Skip to main content' }: { scope: string; children?: string }) {
  return (
    <a className="mn-skip-link" href={`#${scope}-main`}>
      {children}
    </a>
  );
}

function LearnerChrome({ device, scope, current, children, bottomNav = true, signedOut, footer = true }: { device: Device; scope: string; current?: string; children: ReactNode; bottomNav?: boolean; signedOut?: boolean; footer?: boolean }) {
  return (
    <>
      <SkipLink scope={scope} />
      <header className="mn-app-bar">
        <a className="mn-app-bar__wordmark" href="#bp-home">
          Music Notes
        </a>
        {device === 'desk' && !signedOut ? (
          <Landmark as="nav" name="Main">
            <ul className="mn-preview-row">
              {LEARNER_LINKS.map((link) => (
                <li key={link.label}>
                  <a className="mn-link" href={link.href} aria-current={current === link.label ? 'page' : undefined}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </Landmark>
        ) : null}
        {signedOut ? null : (
          <div className="mn-app-bar__actions">
            <IconButton icon="settings" label="Settings" />
            {device === 'desk' ? <AccountMenu /> : null}
          </div>
        )}
      </header>
      {children}
      {device === 'phone' && bottomNav && !signedOut ? (
        <Landmark as="nav" className="mn-bottom-nav" name="Main">
          {LEARNER_LINKS.map((link) => (
            <a key={link.label} className="mn-bottom-nav__item" href={link.href} aria-current={current === link.label ? 'page' : undefined}>
              <Icon name={link.icon} />
              <span>{link.label}</span>
            </a>
          ))}
        </Landmark>
      ) : null}
      {footer ? <Footer /> : null}
    </>
  );
}

const TEACHER_LINKS = [
  { label: 'Classes', href: '#bp-classes', icon: 'user' as const },
  { label: 'Students', href: '#bp-students', icon: 'user' as const },
  { label: 'Assignments', href: '#bp-assignments', icon: 'calendar' as const },
  { label: 'Results', href: '#bp-results', icon: 'chart' as const },
];

function TeacherChrome({ device, scope, current, children }: { device: Device; scope: string; current: string; children: ReactNode }) {
  return (
    <>
      <SkipLink scope={scope} />
      <header className="mn-app-bar">
        <a className="mn-app-bar__wordmark" href="#bp-roster">
          Music Notes
        </a>
        <Badge tone="outline" icon="user">
          Teacher
        </Badge>
        <ClassSwitcher />
        <div className="mn-app-bar__actions">{device === 'desk' ? <AccountMenu /> : <SheetDemo side="start" />}</div>
      </header>
      {device === 'desk' ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <Landmark as="nav" className="mn-side-nav" name="Teacher" style={{ flex: '0 0 auto' }}>
            {TEACHER_LINKS.map((link) => (
              <a key={link.label} className="mn-side-nav__item" href={link.href} aria-current={current === link.label ? 'page' : undefined}>
                <Icon name={link.icon} />
                <span>{link.label}</span>
              </a>
            ))}
          </Landmark>
          <div style={{ flex: '999 1 calc(var(--mn-layout-try-max) / 2)', minInlineSize: 0 }}>{children}</div>
        </div>
      ) : (
        children
      )}
      <Footer />
    </>
  );
}

function Page({ scope, title, extra, feedback, children, hiddenTitle }: { scope: string; title: string; extra?: ReactNode; feedback?: ReactNode; children: ReactNode; hiddenTitle?: boolean }) {
  return (
    <div className="mn-page" id={`${scope}-main`} tabIndex={-1}>
      <div className={hiddenTitle ? 'mn-visually-hidden' : 'mn-page__head'}>
        {hiddenTitle ? null : (
          <svg className="mn-register-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="6" />
            <path d="M12 1.5v21M1.5 12h21" />
          </svg>
        )}
        <h4 className="mn-page__title">{title}</h4>
        {extra}
      </div>
      <div className="mn-page__feedback">{feedback}</div>
      <div className="mn-page__main">{children}</div>
    </div>
  );
}

function Breadcrumbs({ device, trail }: { device: Device; trail: { label: string; href: string }[] }) {
  const parent = trail[trail.length - 2];
  if (device === 'phone') {
    return (
      <Landmark as="nav" className="mn-breadcrumbs" name="Breadcrumb">
        <a className="mn-link" href={parent.href}>
          <Icon name="chevron-left" /> {parent.label}
        </a>
      </Landmark>
    );
  }
  return (
    <Landmark as="nav" className="mn-breadcrumbs" name="Breadcrumb">
      <ol>
        {trail.map((item, index) => (
          <li key={item.label}>
            <a className="mn-link" href={item.href} aria-current={index === trail.length - 1 ? 'page' : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </Landmark>
  );
}

function TryBar({ trainer, current, total = 10, status }: { trainer: string; current: number; total?: number; status?: ReactNode }) {
  return (
    <header className="mn-try-bar" aria-label="Try">
      <span className="mn-try-bar__trainer">{trainer}</span>
      <span className="mn-try-bar__count">
        <TryProgress current={current} total={total} />
      </span>
      <span className="mn-try-bar__status">{status}</span>
      <span className="mn-try-bar__end">
        <Button variant="ghost">Stop for now</Button>
      </span>
    </header>
  );
}

// ---------- shared music fixtures ----------

const QUESTION_BARS: StaffBar[] = [{ notes: [{ pitch: 'D4', duration: 'quarter' }, { pitch: 'Eb4', duration: 'quarter' }, { pitch: 'F#4', duration: 'quarter' }], barline: 'final' }];
const QUESTION_DESCRIPTION = 'Tenor clef. Three notes: D in the top space, E flat on the top line, F sharp in the space above the staff.';
const FEEDBACK_BARS: StaffBar[] = [
  {
    notes: [
      { pitch: 'D4', duration: 'quarter' },
      { pitch: 'Eb4', duration: 'quarter', mark: { result: 'correct', label: 'Right', short: 'Right' } },
      { pitch: 'F#4', duration: 'quarter', mark: { result: 'incorrect', label: '1.5 tones', short: '1.5' } },
    ],
    barline: 'final',
  },
];
const RHYTHM_BARS: StaffBar[] = [
  { notes: [{ duration: 'quarter' }, { duration: 'eighth' }, { duration: 'eighth' }, { duration: 'half' }] },
  { notes: [{ duration: 'quarter', dotted: true }, { duration: 'eighth' }, { duration: 'quarter' }, { duration: 'quarter' }], barline: 'final' },
];
const SHORTCUTS = [
  { keys: ['1', '2', '3'], action: 'Interval size' },
  { keys: ['Enter', 'Space'], action: 'Next', pedal: true },
];

/** A page's lead: the one finding that matters and the one thing to do about it, before any supporting detail. */
function Lead({ finding, action }: { finding: string; action: ReactNode }) {
  return (
    <div className="mn-preview-stack" data-gap="tight">
      <p className="mn-preview-body-lg mn-preview-measure">{finding}</p>
      <div>{action}</div>
    </div>
  );
}

// ---------- learner ----------

function HomePage({ device, scope, firstVisit }: { device: Device; scope: string; firstVisit?: boolean }) {
  return (
    <LearnerChrome device={device} scope={scope} current="Home">
      <Page
        scope={scope}
        title="Good evening, Alex"
        extra={<Illustrative />}
        feedback={device === 'phone' ? <Alert title="You're offline.">Trainers still work; your Tries sync later.</Alert> : null}
      >
        {firstVisit ? (
          <p>Pick any Trainer to start.</p>
        ) : (
          <Card cropped title="Continue" meta="Intervals · Level 2 · Question 4 of 10 last time" headingLevel={4} actions={<Button size="lg" icon="play" href="#bp-question">Continue</Button>} />
        )}
        <Shelf title="Assigned by your teacher">
          <ul className="mn-preview-stack" data-gap="tight">
            <AssignmentRow assignment={ASSIGNMENTS[0]} audience="learner" href="#bp-assignment-detail" />
          </ul>
          {firstVisit ? null : <AttemptCommentSummary href="#bp-assignment-detail" />}
        </Shelf>
        <Shelf title="Trainers">
          <TileGrid trainers={device === 'phone' ? TRAINERS.slice(0, 4) : TRAINERS.slice(0, 6)} headingLevel="h4" />
          <a className="mn-link" href="#bp-skill-map">
            All Trainers
          </a>
        </Shelf>
        <PracticeWeek days={PRACTICE_WEEK} headingLevel="h4" summary="You practised on 3 days this week, 42 minutes in all." goal="Goal: 4 days a week. 1 more day to go this week." />
      </Page>
    </LearnerChrome>
  );
}

function TrainerStartPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope} bottomNav={false}>
      <Page
        scope={scope}
        title="Intervals"
        extra={<p className="mn-preview-caption">Name how far apart neighbouring notes are, by size and by name.</p>}
      >
        <Breadcrumbs
          device={device}
          trail={[
            { label: 'Home', href: '#bp-home' },
            { label: 'Intervals', href: '#bp-trainer-start' },
          ]}
        />
        <IntervalsTheoryCard headingLevel="h5" state={device === 'phone' ? 'collapsed' : 'open'} />
        <Badge tone="info" icon="calendar">
          From your teacher: Level 2, 3 Tries
        </Badge>
        <LevelPicker name={`${scope}-level`} options={INTERVAL_LEVELS} startHref="#bp-question" />
        <InputSource options={['buttons', 'keyboard', 'piano', 'midi', 'mic']} value="mic" />
        <PermissionCard device="mic" state="explain" />
        <Disclosure summary="Options">
          <div className="mn-preview-stack">
            <Switch label="Show note names" defaultOn />
            <Switch label="Count-in" defaultOn />
            <Switch label="Show timer" />
            <Switch label="Wait mode" />
            <ChipRadioGroup label="Clef" options={['Treble', 'Bass', 'Tenor']} defaultValue="Tenor" />
            <TempoStepper />
          </div>
        </Disclosure>
        <div>
          <Button size="lg" icon="play" kbd="Enter" href="#bp-question">
            Start Try
          </Button>
        </div>
      </Page>
    </LearnerChrome>
  );
}

function QuestionPage({ scope, route = 'buttons', stand }: { scope: string; route?: 'buttons' | 'midi' | 'mic' | 'tap' | 'passage'; stand?: boolean }) {
  const status =
    route === 'midi' ? <MidiStatus state="connected" compact device="P-45 (example device)" /> : route === 'mic' ? <MicChip state="listening" /> : undefined;
  return (
    <>
      <SkipLink scope={scope}>Skip to the Question</SkipLink>
      <TryBar trainer={stand ? 'Level 2' : route === 'tap' ? 'Rhythm reader · Level 1' : route === 'passage' ? 'Sight-reading · Level 2' : 'Intervals · Level 2'} current={3} status={status} />
      <Page scope={scope} title={route === 'tap' ? 'Rhythm reader, Question 3' : 'Intervals, Question 3'} hiddenTitle>
        <div className="mn-question">
          <p className="mn-question__prompt">
            {route === 'tap' ? 'Tap the rhythm after the count-in.' : route === 'passage' ? 'Play the passage as it scrolls. Wait mode is on.' : 'Name the size of each Interval, left to right.'}
          </p>
          <div className="mn-question__plate">
            {route === 'passage' ? (
              <ScoreScroll state="waiting" waitMode />
            ) : route === 'tap' ? (
              <Staff variant="rhythm" time={[4, 4]} bars={RHYTHM_BARS} description="Two bars in 4/4: crotchet, two quavers, minim; dotted crotchet, quaver, two crotchets." />
            ) : (
              <Staff clef="tenor" bars={QUESTION_BARS} cursor={{ scope: 'interval', bar: 0, note: 0, toNote: 1 }} description={QUESTION_DESCRIPTION} />
            )}
          </div>
          <div className="mn-question__answer">
            {route === 'buttons' ? (
              <>
                <Keypad variant="interval-size" label="Interval size" />
                <ShortcutHints items={SHORTCUTS} />
              </>
            ) : null}
            {route === 'midi' ? (
              <>
                <Piano from="C4" octaves={1} echo keys={{ D4: { state: 'heard' } }} />
                <Disclosure summary="Or answer with buttons">
                  <Keypad variant="interval-size" label="Interval size" />
                </Disclosure>
              </>
            ) : null}
            {route === 'mic' ? (
              <>
                <PitchMeter state="flat" note="D4" cents={-12} />
                <Disclosure summary="Or answer with buttons">
                  <Keypad variant="interval-size" label="Interval size" />
                </Disclosure>
              </>
            ) : null}
            {route === 'tap' ? (
              <>
                <CountIn state="counting" beats={4} current={2} />
                <TapPad state="count-in" />
                <Metronome state="count-in" tempo={72} beats={4} current={2} />
              </>
            ) : null}
            {route === 'passage' ? (
              <Disclosure summary="Or answer with letters">
                <Keypad variant="letters" label="Note letter" />
              </Disclosure>
            ) : null}
          </div>
          <p className="mn-question__status" role="status">
            {route === 'midi' ? 'Heard D. Play the next note.' : route === 'mic' ? 'Listening. Play the first note.' : route === 'tap' ? 'Count-in: beat 2 of 4.' : route === 'passage' ? 'Waiting for G.' : ''}
          </p>
        </div>
      </Page>
    </>
  );
}

function FeedbackPage({ scope, result = 'partial' }: { scope: string; result?: 'partial' | 'correct' }) {
  return (
    <>
      <SkipLink scope={scope}>Skip to the Question</SkipLink>
      <TryBar trainer="Intervals · Level 2" current={3} />
      <Page scope={scope} title="Intervals, Question 3" hiddenTitle>
        <div className="mn-question">
          <p className="mn-question__prompt">Name the size of each Interval, left to right.</p>
          <div className="mn-question__plate">
            {result === 'partial' ? (
              <Staff clef="tenor" bars={FEEDBACK_BARS} description={QUESTION_DESCRIPTION} />
            ) : (
              <Staff
                clef="tenor"
                bars={[{ notes: [{ pitch: 'D4', duration: 'quarter' }, { pitch: 'Eb4', duration: 'quarter', mark: { result: 'correct', label: 'Right', short: 'Right' } }, { pitch: 'F4', duration: 'quarter', mark: { result: 'correct', label: 'Right', short: 'Right' } }], barline: 'final' }]}
                description="Tenor clef. Three notes: D in the top space, E flat on the top line, F in the space above the staff."
              />
            )}
          </div>
          <div className="mn-question__answer">
            <Keypad variant="interval-size" label="Interval size" answered results={result === 'partial' ? { tone: 'incorrect', 'tone-and-a-half': 'revealed' } : { tone: 'correct' }} />
            {result === 'partial' ? (
              <Feedback
                result="partial"
                verdict="1 of 2 right"
                fact="D–E♭: minor 2nd, a semitone. E♭–F♯: augmented 2nd, 1.5 tones."
                answer="You chose Tone for E♭–F♯. It's 1.5 tones: E♭ to F♯ spans three semitones."
                why="F♯ is spelled from F, so E♭ to F♯ is a 2nd, stretched to 1.5 tones: an augmented 2nd."
              />
            ) : (
              <Feedback result="correct" verdict="2 of 2 right" fact="D–E♭: minor 2nd, a semitone. E♭–F: major 2nd, a tone." />
            )}
          </div>
          <p className="mn-question__status" role="status">
            {result === 'partial' ? '1 of 2 right. E flat to F sharp is an augmented 2nd, 1.5 tones.' : '2 of 2 right.'}
          </p>
        </div>
      </Page>
    </>
  );
}

function TryResultPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope} bottomNav={false}>
      <Page scope={scope} title="Intervals · Level 2" extra={<Illustrative />}>
        <TryResult
          title="Intervals · Level 2"
          grade={device === 'desk' ? 'A' : 'B'}
          right={device === 'desk' ? 10 : 8}
          of={10}
          time="2:41"
          pace="about 16 seconds a Question"
          best={device === 'desk' ? 'Your best at Level 2 was B; this Try is your first A.' : 'Your best at Level 2: A'}
          rule={GRADE_RULE}
          stepUp={device === 'desk' ? 'Step up when 9 of 10 are right in 3 s each. This Try met it: Level 3 is suggested next.' : 'Step up when 9 of 10 are right in 3 s each. This Try: 8 of 10.'}
          breakdown={BREAKDOWN}
          wrong={device === 'phone' ? WRONG_QUESTIONS : []}
          breakdownOpen={device === 'desk'}
          headingLevel="h4"
          milestone={device === 'desk' ? <Milestone emblem="intervals" title="First A at Level 2" fact="You named all ten Intervals, including the augmented 2nds." headingLevel="h4" /> : undefined}
        />
      </Page>
    </LearnerChrome>
  );
}

function HistoryPage({ device, scope }: { device: Device; scope: string }) {
  const attempts = (
    <div className="mn-preview-stack">
      {device === 'desk' ? (
        <div className="mn-preview-row" data-wrap="true" data-numeric="true">
          <ChipToggleGroup label="Trainer" options={['Intervals', 'Signatures', 'Tenor clef']} defaultValues={['Intervals']} />
          <Field id={`${scope}-level`} label="Level">
            <select id={`${scope}-level`} className="mn-select">
              <option>Any Level</option>
              <option>Level 1</option>
              <option>Level 2</option>
            </select>
          </Field>
          <DateRangeField legend="Dates" defaultFrom="2026-10-01" defaultTo="2026-10-17" />
        </div>
      ) : (
        <SheetDemo side="bottom" />
      )}
      <h5 className="mn-preview-label">This week</h5>
      <AttemptList attempts={ATTEMPTS.slice(0, 3)} />
      <h5 className="mn-preview-label">Last week</h5>
      <AttemptList attempts={ATTEMPTS.slice(3)} />
      <div>
        <Button variant="secondary">Show earlier Attempts</Button>
      </div>
    </div>
  );
  return (
    <LearnerChrome device={device} scope={scope} current="History">
      <Page scope={scope} title="History" extra={<Illustrative />}>
        <Tabs
          label="History"
          tabs={
            device === 'desk'
              ? [
                  { id: 'attempts', label: 'Attempts', content: attempts },
                  { id: 'log', label: 'Practice log', content: <PracticeLog headingLevel="h5" /> },
                ]
              : [
                  { id: 'log', label: 'Practice log', content: <PracticeLog headingLevel="h5" /> },
                  { id: 'attempts', label: 'Attempts', content: attempts },
                ]
          }
        />
      </Page>
    </LearnerChrome>
  );
}

function StatisticsPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope} current="Statistics">
      <Page
        scope={scope}
        title="Statistics"
        extra={
          <Field id={`${scope}-trainer`} label="Trainer">
            <select id={`${scope}-trainer`} className="mn-select" defaultValue="intervals">
              <option value="intervals">Intervals</option>
              <option value="signatures">Key and time signatures</option>
            </select>
          </Field>
        }
      >
        <Lead
          finding="In Intervals, Level 2 you went from 6 to 9 right of 10 in March. Augmented 2nds are still the slowest, about 6 seconds each."
          action={
            <Button icon="play" href="#bp-trainer-start">
              Practise augmented 2nds
            </Button>
          }
        />
        <Tabs
          label="Statistics views"
          tabs={[
            {
              id: 'accuracy',
              label: 'Accuracy',
              content: (
                <LineChart
                  title="Right answers per Try"
                  finding="Intervals, Level 2: right answers rose from 6 to 9 of 10 over March (example data)."
                  series={ACCURACY_TREND}
                  min={0}
                  max={10}
                  ticks={[0, 5, 10]}
                  unit="right of 10"
                  latestLabel={(value) => `${value} of 10`}
                  headingLevel="h4"
                />
              ),
            },
            {
              id: 'time',
              label: 'Time',
              content: (
                <BarChart
                  title="Time per Question by Interval name"
                  finding="Augmented 2nds take longest, about 6 seconds each (example data)."
                  points={TIME_BY_NAME}
                  max={8}
                  ticks={[0, 4, 8]}
                  unit="Seconds per Question"
                  format={(value) => `${value} s`}
                  headingLevel="h4"
                />
              ),
            },
            {
              id: 'weakest',
              label: 'Weakest',
              content: (
                <div className="mn-preview-stack">
                  <Landmark as="div" className="mn-table__scroll" role="region" name="Slowest Interval names" tabIndex={0}>
                    <table className="mn-table">
                      <caption>Slowest Interval names this month (example data)</caption>
                      <thead>
                        <tr>
                          <th scope="col">Interval name</th>
                          <th scope="col" data-numeric="true">
                            Time (s)
                          </th>
                          <th scope="col" data-numeric="true">
                            Right (of asked)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th scope="row">augmented 2nd</th>
                          <td data-numeric="true">6.2</td>
                          <td data-numeric="true">1 of 4</td>
                        </tr>
                        <tr>
                          <th scope="row">augmented unison</th>
                          <td data-numeric="true">5.4</td>
                          <td data-numeric="true">2 of 3</td>
                        </tr>
                      </tbody>
                    </table>
                  </Landmark>
                  <div>
                    <Button icon="play" href="#bp-trainer-start">
                      Practise these
                    </Button>
                  </div>
                </div>
              ),
            },
          ]}
        />
      </Page>
    </LearnerChrome>
  );
}

function SkillMapPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope} current="Skill map">
      <Page
        scope={scope}
        title="Skill map"
        extra={
          <Field id={`${scope}-board`} label="Exam board">
            <select id={`${scope}-board`} className="mn-select" defaultValue="ameb">
              <option value="ameb">AMEB</option>
              <option value="abrsm">ABRSM</option>
              <option value="trinity">Trinity</option>
              <option value="none">No exam board</option>
            </select>
          </Field>
        }
      >
        <ul className="mn-legend" aria-label="What each node shows">
          {(
            [
              ['outline', 'Not started'],
              ['half', 'In progress, with your best grade'],
              ['filled-check', 'Secure'],
              ['arrow', 'Worth a review'],
              ['here', 'You are here'],
            ] as const
          ).map(([shape, words]) => (
            <li key={shape} className="mn-legend__key">
              <StateShape shape={shape} />
              <span>{words}</span>
            </li>
          ))}
        </ul>
        <SkillMap groups={device === 'phone' ? SKILL_GROUPS.slice(1, 2) : SKILL_GROUPS} headingLevel="h4" label={`Skill map ${device}`} />
        {device === 'phone' ? (
          <div>
            <Button variant="secondary" icon="arrow-right">
              Next group: Terms, signs and Ornaments
            </Button>
          </div>
        ) : null}
      </Page>
    </LearnerChrome>
  );
}

function SettingsPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope}>
      <Page scope={scope} title="Settings">
        <Panel title="Instrument" description="Sets your usual clefs and how the microphone and MIDI keyboard judge the notes you play.">
          <InstrumentPicker defaultValue={device === 'phone' ? 'trumpet' : 'cello'} />
        </Panel>
        <Panel title="Display" description="Saved as you change it.">
          <div className="mn-preview-stack">
            <RadioGroup legend="Theme" name={`${scope}-theme`} options={['Light', 'Dark', 'Match device']} defaultValue="Light" />
            <RadioGroup legend="Size" name={`${scope}-knob`} options={['Standard', 'Junior: bigger keys and fewer choices', 'Stand: read from the music stand']} defaultValue="Standard" />
            <StaffSizeSlider />
            <Switch label="Uniform stems" />
            <Switch label="Show note names by default" />
          </div>
        </Panel>
        {device === 'desk' ? (
          <>
            <Panel title="Answering">
              <div className="mn-preview-stack">
                <InputSource options={['buttons', 'keyboard', 'piano', 'midi', 'mic']} value="buttons" />
                <Switch label="Keyboard shortcuts" defaultOn />
                <p className="mn-preview-caption">
                  <Kbd>Space</Kbd> <Kbd>Enter</Kbd> Next Question · <Button variant="ghost" size="sm">Change</Button>
                </p>
                <Switch label="Move on after feedback" />
              </div>
            </Panel>
            <Panel title="MIDI">
              <div className="mn-preview-stack">
                <MidiStatus state="connected" device="P-45 (example device)" />
                <Piano from="C4" octaves={1} echo keys={{ E4: { state: 'heard' } }} />
              </div>
            </Panel>
            <Panel title="Microphone">
              <div className="mn-preview-stack">
                <PermissionCard device="mic" state="granted" />
                <MicChip state="hearing" note="A4" />
                <LevelMeter state="good" level={0.6} />
                <PitchMeter state="in-tune" note="A4" cents={3} />
                <Calibration state="result" />
              </div>
            </Panel>
            <Panel title="Sound">
              <VolumeSlider />
            </Panel>
          </>
        ) : (
          <Panel title="MIDI">
            <MidiStatus state="unsupported" />
          </Panel>
        )}
        <Panel title="Practice goal">
          <div className="mn-preview-stack">
            <CountStepper label="Days a week" unit={['day', 'days']} min={1} max={7} initial={4} />
            <ChipToggleGroup label="Rest day" options={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} defaultValues={['Sat']} />
          </div>
        </Panel>
        <div>
          <Button variant="destructive" icon="trash">
            Reset History…
          </Button>
        </div>
      </Page>
    </LearnerChrome>
  );
}


const EAR_SHORTCUTS = [
  { keys: ['Space'], action: 'Play or replay', pedal: true },
  { keys: ['1', '2', '3', '4'], action: 'Chord quality' },
  { keys: ['Enter'], action: 'Next', pedal: true },
];

function EarQuestionPage({ scope, kind = 'interval' }: { scope: string; kind?: 'interval' | 'chord' }) {
  const chord = kind === 'chord';
  return (
    <>
      <SkipLink scope={scope}>Skip to the Question</SkipLink>
      <TryBar trainer={chord ? 'Chord qualities · Level 1' : 'Intervals by ear · Level 2'} current={4} />
      <Page scope={scope} title={chord ? 'Chord qualities, Question 4' : 'Intervals by ear, Question 4'} hiddenTitle>
        <div className="mn-question">
          <p className="mn-question__prompt">{chord ? 'Name the chord you hear.' : 'Name the Interval you hear, from the lower note up.'}</p>
          <div className="mn-question__plate">
            {chord ? (
              <Playback label="Play the chord" content="chord" notes={[['C4', 'Eb4', 'G4']]} replays={2} />
            ) : (
              <Playback label="Play the Interval" content="interval" notes={[['E4'], ['C5']]} replays={2} state="ended" replaysUsed={1} />
            )}
          </div>
          <div className="mn-question__answer">
            <Keypad variant={chord ? 'chord-quality' : 'interval-name'} label={chord ? 'Chord quality' : 'Interval name'} />
            <ShortcutHints items={chord ? EAR_SHORTCUTS : EAR_SHORTCUTS.filter((item) => item.action !== 'Chord quality')} />
          </div>
          <p className="mn-question__status" role="status">
            {chord ? 'Listening first. Press Play or Space; the keys work at any time.' : 'Played twice. 1 replay left.'}
          </p>
        </div>
      </Page>
    </>
  );
}

function ReviewMistakesPage({ device, scope }: { device: Device; scope: string }) {
  const step = WRONG_QUESTIONS[0];
  return (
    <>
      <SkipLink scope={scope}>Skip to the mistake</SkipLink>
      <header className="mn-try-bar" aria-label="Review">
        <span className="mn-try-bar__trainer">Review · Intervals, Level 2</span>
        <span className="mn-try-bar__count">{device === 'desk' ? 'Mistake 1 of 2' : 'Both mistakes reviewed'}</span>
        <span className="mn-try-bar__status" />
        <span className="mn-try-bar__end">
          <Button variant="ghost" href="#bp-try-result">
            Done
          </Button>
        </span>
      </header>
      {device === 'desk' ? (
        <Page scope={scope} title="Review mistakes, 1 of 2" hiddenTitle>
          <div className="mn-question">
            <p className="mn-question__prompt">Question 4: name the size of each Interval, left to right.</p>
            <div className="mn-question__plate">{step.plate}</div>
            <div className="mn-question__answer">
              <Feedback
                result="incorrect"
                verdict="Not quite"
                fact="E♭ to F♯ is an augmented 2nd: a 2nd stretched to 1.5 tones."
                answer={`You chose ${step.yours}. It's ${step.right}.`}
                why="F♯ is spelled from F, so E♭ to F♯ is a 2nd. Three semitones make it augmented, not a minor 3rd."
                nextLabel="Next mistake"
              />
              <ShortcutHints
                items={[
                  { keys: ['→', 'Space'], action: 'Next mistake', pedal: true },
                  { keys: ['←'], action: 'Previous mistake', pedal: true },
                  { keys: ['R'], action: 'Replay' },
                ]}
              />
            </div>
            <p className="mn-question__status" role="status">
              Mistake 1 of 2. The right answer is on the plate and in words.
            </p>
          </div>
        </Page>
      ) : (
        <Page scope={scope} title="Review mistakes: done">
          <Panel title="That's both mistakes." description="An augmented 2nd and a major 2nd. Practise those Intervals again at Level 2?" cropped>
            <div className="mn-preview-row" data-wrap="true">
              <Button icon="play" kbd="Enter" href="#bp-question">
                Practise these
              </Button>
              <Button variant="secondary" href="#bp-try-result">
                Back to the result
              </Button>
            </div>
          </Panel>
        </Page>
      )}
    </>
  );
}

function AssignmentDetailPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope} current="Home">
      <Page scope={scope} title="Intervals · Level 2 · 3 Tries" extra={<><span className="mn-preview-caption">Set by Ms Rivera</span><Illustrative /></>}>
        <Breadcrumbs
          device={device}
          trail={[
            { label: 'Home', href: '#bp-home' },
            { label: 'Intervals, Level 2', href: '#bp-assignment-detail' },
          ]}
        />
        <Lead
          finding="You've done 2 of 3 Tries. Your best is B; the pass mark is at least B."
          action={
            <Button size="lg" icon="play" href="#bp-trainer-start">
              Start Try 3
            </Button>
          }
        />
        <section className="mn-page-section" data-kind="facts">
          <h5 className="mn-page-section__title">What to do</h5>
          <ul className="mn-preview-stack" data-gap="tight">
            <li className="mn-preview-row" data-align="center">
              <Icon name="calendar" /> Due Fri 21 Nov. You can still practise after that.
            </li>
            <li>
              <Progress label="Tries done" value={2} max={3} valueText="2 of 3 Tries" />
            </li>
            <li className="mn-preview-row" data-align="center">
              <Icon name="flag" /> Pass mark: at least grade B.
            </li>
            <li className="mn-preview-row" data-align="center">
              <Icon name="keyboard" /> Answer with buttons, the computer keyboard or the on-screen piano.
            </li>
            <li className="mn-preview-row" data-align="center">
              <Icon name="clock" /> Timing doesn&rsquo;t count toward the grade.
            </li>
          </ul>
        </section>
        <Shelf title="Your Tries">
          <AttemptList attempts={ATTEMPTS.slice(0, 2)} />
        </Shelf>
        <AttemptComment mode="view" headingLevel="h4" />
      </Page>
    </LearnerChrome>
  );
}

// ---------- teacher ----------

function RosterPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <TeacherChrome device={device} scope={scope} current="Classes">
      <Page scope={scope} title="Class 4B" extra={<><span className="mn-preview-caption">14 students</span><ShareCode /></>}>
        <Lead
          finding="Week 3, Intervals Level 2: 9 of 14 have finished; 3 haven't started yet."
          action={
            <Button icon="arrow-right" href="#bp-results">
              See the results
            </Button>
          }
        />
        <Roster />
      </Page>
    </TeacherChrome>
  );
}

function StudentDetailPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <TeacherChrome device={device} scope={scope} current="Students">
      <Page scope={scope} title="Maya Okafor" hiddenTitle>
        <Breadcrumbs
          device={device}
          trail={[
            { label: 'Class 4B', href: '#bp-roster' },
            { label: 'Maya', href: '#bp-student-detail' },
          ]}
        />
        <StudentSummary headingLevel="h3" />
        <Tabs
          label="Maya's work"
          tabs={[
            { id: 'assignments', label: 'Assignments', content: <AssignmentList assignments={ASSIGNMENTS.slice(0, 3)} audience="learner" /> },
            { id: 'attempts', label: 'Attempts', content: <AttemptList attempts={ATTEMPTS} /> },
            {
              id: 'statistics',
              label: 'Statistics',
              content: (
                <LineChart
                  title="Maya: right answers per Try"
                  finding="Intervals, Level 2: Maya's right answers rose from 6 to 9 of 10 over March (example data)."
                  series={ACCURACY_TREND.slice(0, 1)}
                  min={0}
                  max={10}
                  ticks={[0, 5, 10]}
                  unit="right of 10"
                  latestLabel={(value) => `${value} of 10`}
                  headingLevel="h4"
                />
              ),
            },
          ]}
        />
      </Page>
    </TeacherChrome>
  );
}

function AssignmentBuilderPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <TeacherChrome device={device} scope={scope} current="Assignments">
      <Page scope={scope} title="New assignment">
        <Breadcrumbs
          device={device}
          trail={[
            { label: 'Assignments', href: '#bp-assignment-builder' },
            { label: 'New', href: '#bp-assignment-builder' },
          ]}
        />
        <div className="mn-workspace">
          <div className="mn-workspace__main">
            <AssignmentBuilder state={device === 'phone' ? 'invalid' : 'new'} />
          </div>
          <Landmark as="aside" className="mn-workspace__aside" name="Example Question">
            <p className="mn-field__label">Example Question from Level 2 (example Question)</p>
            <Staff clef="tenor" bars={QUESTION_BARS} description={`Example Question. ${QUESTION_DESCRIPTION}`} />
          </Landmark>
        </div>
      </Page>
    </TeacherChrome>
  );
}

function ResultsPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <TeacherChrome device={device} scope={scope} current="Results">
      <Page scope={scope} title="Results · Class 4B" extra={<Illustrative />}>
        <ResultsTable state={device === 'phone' ? 'exporting' : 'ready'} />
      </Page>
    </TeacherChrome>
  );
}


function ClassesPage({ device, scope }: { device: Device; scope: string }) {
  const invalid = device === 'phone';
  return (
    <TeacherChrome device={device} scope={scope} current="Classes">
      <Page scope={scope} title="Classes" extra={<><Illustrative /><Button icon="plus">New class</Button></>}>
        <Landmark as="div" className="mn-table__scroll" role="region" name="Classes" tabIndex={0}>
          <table className="mn-table">
            <caption>Your classes, by name (example data)</caption>
            <thead>
              <tr>
                <th scope="col">Class</th>
                <th scope="col" data-numeric="true">
                  Students
                </th>
                <th scope="col">Current assignment</th>
                <th scope="col">
                  <span className="mn-visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {CLASSES.map((item, index) => (
                <tr key={item.id}>
                  <th scope="row">
                    <a className="mn-link" href="#bp-roster">
                      {item.name}
                    </a>
                  </th>
                  <td data-numeric="true">{item.students}</td>
                  <td>{index === 0 ? 'Intervals · Level 2, due Fri 21 Nov' : index === 1 ? 'No assignment open' : 'Key signatures · Level 1, no due date'}</td>
                  <td>
                    <MenuButton
                      className="mn-preview-anchor"
                      iconOnly
                      label={`More actions for ${item.name}`}
                      trigger={<Icon name="menu" />}
                      items={[
                        { kind: 'item', label: 'Edit class', icon: 'edit' },
                        { kind: 'separator' },
                        { kind: 'item', label: 'Archive class…', icon: 'trash', destructive: true },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Landmark>
        <div className="mn-page-section" data-kind="form">
          <Panel title={invalid ? 'New class' : 'Edit class: Class 4B'} description="Shown in a sheet: from the side from md, from the bottom below.">
            <form className="mn-preview-stack" noValidate>
              {invalid ? <ErrorSummary focusOnMount={false} errors={[{ fieldId: `${scope}-class-name`, message: 'Enter a class name.' }]} /> : null}
              <Field id={`${scope}-class-name`} label="Class name" error={invalid ? 'Enter a class name.' : undefined}>
                <input id={`${scope}-class-name`} className="mn-input" defaultValue={invalid ? '' : 'Class 4B'} aria-invalid={invalid ? 'true' : undefined} aria-describedby={invalid ? `${scope}-class-name-error` : undefined} />
              </Field>
              <ChipToggleGroup label="Intervals: Levels students can choose" options={['Level 1', 'Level 2', 'Level 3', 'Level 4']} defaultValues={['Level 1', 'Level 2', 'Level 3']} />
              <ChipToggleGroup label="Key and time signatures: Levels" options={['Level 1', 'Level 2', 'Level 3']} defaultValues={['Level 1']} />
              <fieldset className="mn-preview-stack" data-gap="tight">
                <legend className="mn-field__label">Allowed answer routes</legend>
                {['Buttons', 'Computer keyboard', 'On-screen piano', 'MIDI keyboard', 'Microphone'].map((route, index) => (
                  <label key={route} className="mn-checkbox">
                    <input type="checkbox" defaultChecked={index < 4} disabled={index === 0} aria-describedby={index === 0 ? `${scope}-buttons-note` : undefined} />
                    <span>{route}</span>
                  </label>
                ))}
                <p id={`${scope}-buttons-note`} className="mn-field__hint">
                  Buttons are always allowed.
                </p>
              </fieldset>
              <div className="mn-preview-row" data-wrap="true">
                <Button type="submit">Save class</Button>
                <Button variant="ghost">Cancel</Button>
              </div>
            </form>
          </Panel>
        </div>
      </Page>
    </TeacherChrome>
  );
}

function AssignmentsPage({ device, scope }: { device: Device; scope: string }) {
  const byStatus = (status: 'draft' | 'sent' | 'past-due' | 'done') => ASSIGNMENTS.filter((item) => item.teacherStatus === status);
  return (
    <TeacherChrome device={device} scope={scope} current="Assignments">
      <Page
        scope={scope}
        title="Assignments"
        extra={
          <>
            <Field id={`${scope}-class`} label="Class">
              <select id={`${scope}-class`} className="mn-select" defaultValue="4b">
                {CLASSES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>
            <Button icon="plus" href="#bp-assignment-builder">
              New assignment
            </Button>
          </>
        }
      >
        <Illustrative />
        <Tabs
          label="Assignments by status"
          tabs={[
            { id: 'open', label: `Open (${byStatus('sent').length})`, content: <AssignmentList assignments={byStatus('sent')} /> },
            { id: 'drafts', label: `Drafts (${byStatus('draft').length})`, content: <AssignmentList assignments={byStatus('draft')} /> },
            { id: 'past-due', label: `Past due date (${byStatus('past-due').length})`, content: <AssignmentList assignments={byStatus('past-due')} /> },
            {
              id: 'closed',
              label: `Closed (${byStatus('done').length})`,
              content: (
                <div className="mn-preview-stack">
                  <p className="mn-preview-caption">Closed: students can still practise, but Tries no longer count.</p>
                  <AssignmentList assignments={byStatus('done')} />
                </div>
              ),
            },
          ]}
        />
      </Page>
    </TeacherChrome>
  );
}

function StudentsPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <TeacherChrome device={device} scope={scope} current="Students">
      <Page scope={scope} title="Students" extra={<><span className="mn-preview-caption">6 students in 3 classes</span><Illustrative /></>}>
        <StudentsDirectory classFilter={<ChipToggleGroup label="Class" options={CLASSES.map((item) => item.name)} defaultValues={[]} />} />
      </Page>
    </TeacherChrome>
  );
}

// ---------- system ----------

function SignInPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope} signedOut>
      <Page scope={scope} title="Sign in" hiddenTitle>
        <div className="mn-system-state">
          <Panel title="Music Notes" description="Music theory and sight-reading practice for your instrument." cropped>
            <form className="mn-preview-stack">
              {device === 'phone' ? (
                <Alert tone="destructive" role="alert" title="That email and password don't match.">
                  Try again or reset your password.
                </Alert>
              ) : null}
              <Field id={`${scope}-email`} label="Email">
                <input id={`${scope}-email`} className="mn-input" type="email" autoComplete="email" defaultValue={device === 'phone' ? 'alex@example.com' : undefined} />
              </Field>
              <Field id={`${scope}-password`} label="Password">
                <input id={`${scope}-password`} className="mn-input" type="password" autoComplete="current-password" aria-invalid={device === 'phone' ? 'true' : undefined} />
              </Field>
              <div className="mn-preview-row" data-wrap="true">
                <Button type="submit">Sign in</Button>
                <a className="mn-link" href="#bp-sign-in">
                  Reset your password
                </a>
              </div>
              <Field id={`${scope}-code`} label="Join a class with a code" hint="6 letters from your teacher, for example KXPRMV." error={device === 'phone' ? 'Enter a class code of 6 letters, for example KXPRMV.' : undefined}>
                <input id={`${scope}-code`} className="mn-input" style={{ fontFamily: 'var(--mn-type-code-family)' }} inputMode="text" autoCapitalize="characters" aria-invalid={device === 'phone' ? 'true' : undefined} defaultValue={device === 'phone' ? 'KXP' : undefined} />
              </Field>
            </form>
          </Panel>
        </div>
      </Page>
    </LearnerChrome>
  );
}

const ONBOARDING_STEPS = [
  { label: "Who's practising", state: 'done' as const },
  { label: 'Instrument', state: 'current' as const },
  { label: 'Exam board', state: 'upcoming' as const },
  { label: 'Where to start', state: 'upcoming' as const },
];

function OnboardingSteps() {
  return (
    <Landmark as="nav" className="mn-onboarding-steps" name="Setting up">
      <ol>
        {ONBOARDING_STEPS.map((step, index) => (
          <li key={step.label} className="mn-onboarding-steps__item" data-state={step.state === 'current' ? undefined : step.state} aria-current={step.state === 'current' ? 'step' : undefined}>
            <span data-part="number" aria-hidden="true">
              {step.state === 'done' ? <Icon name="check" /> : index + 1}
            </span>
            <span data-part="label">
              <span className="mn-visually-hidden">Step {index + 1}: </span>
              {step.label}
            </span>
            <span data-part="state">{step.state === 'done' ? 'Done' : step.state === 'current' ? 'Now' : 'Next'}</span>
          </li>
        ))}
      </ol>
      <div data-part="compact">
        <Progress label="Step 2 of 4" value={2} max={4} valueText="Step 2 of 4: Instrument" />
      </div>
    </Landmark>
  );
}

function OnboardingPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope} bottomNav={false}>
      <Page scope={scope} title="Set up Music Notes">
        <OnboardingSteps />
        <Panel title="Instrument" description="Sets your usual clefs and how mic and MIDI judge notes. You can change it later.">
          <div className="mn-preview-stack">
            <InstrumentPicker label="What do you play?" defaultValue={device === 'phone' ? 'clarinet' : 'cello'} />
            <div className="mn-preview-row" data-wrap="true">
              <Button icon="arrow-right">Continue</Button>
              <Button variant="ghost">Skip</Button>
            </div>
          </div>
        </Panel>
        {device === 'desk' ? (
          <Panel title="Where to start: placement result" description="From a short placement Try. Placement never gives a grade.">
            <ul className="mn-preview-stack" data-gap="tight">
              {['Start Intervals at Level 2', 'Start Tenor clef at Level 1', 'Start Key and time signatures at Level 1'].map((line) => (
                <li key={line} className="mn-preview-row" data-justify="between">
                  <span>{line}</span>
                  <a className="mn-link" href="#bp-trainer-start">
                    Change
                  </a>
                </li>
              ))}
            </ul>
          </Panel>
        ) : null}
      </Page>
    </LearnerChrome>
  );
}

function PermissionPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope} bottomNav={false} footer={false}>
      {device === 'desk' ? (
        <Page scope={scope} title="Use your microphone">
          <PermissionCard device="mic" state="explain" />
          <Panel title="Check: play any note" description="After you allow the microphone.">
            <div className="mn-preview-stack">
              <MicChip state="hearing" note="G3" />
              <LevelMeter state="good" level={0.55} />
              <PitchMeter state="in-tune" note="G3" cents={-4} />
            </div>
          </Panel>
          <Calibration state="instructions" />
        </Page>
      ) : (
        <Page scope={scope} title="Connect a MIDI keyboard">
          <PermissionCard device="midi" state="unsupported" />
          <MidiStatus state="unsupported" />
          <Button variant="secondary" href="#bp-trainer-start">
            Use buttons instead
          </Button>
        </Page>
      )}
    </LearnerChrome>
  );
}

function EmptyPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope} current="History">
      <Page scope={scope} title="History">
        <EmptyState
          icon="history"
          title="No Tries yet."
          action={
            <Button href="#bp-home" icon="arrow-right">
              Choose a Trainer
            </Button>
          }
        >
          Your History fills in as you practise.
        </EmptyState>
        {device === 'desk' ? (
          <div data-density="compact">
            <EmptyState icon="user" title="No students in Class 4B yet." action={<ShareCode />}>
              Share the class code so they can join.
            </EmptyState>
          </div>
        ) : null}
      </Page>
    </LearnerChrome>
  );
}

function LoadingPage({ device, scope }: { device: Device; scope: string }) {
  if (device === 'phone') {
    return (
      <>
        <SkipLink scope={scope}>Skip to the Question</SkipLink>
        <TryBar trainer="Intervals · Level 2" current={1} />
        <Page scope={scope} title="Intervals, Question 1" hiddenTitle>
          <div className="mn-question">
            <p className="mn-question__prompt">Name the size of each Interval, left to right.</p>
            <div className="mn-question__plate">
              <Staff clef="tenor" bars={QUESTION_BARS} cursor={{ scope: 'interval', bar: 0, note: 0, toNote: 1 }} description={QUESTION_DESCRIPTION} />
            </div>
            <div className="mn-question__answer">
              <Keypad variant="interval-size" label="Interval size" />
            </div>
            <p className="mn-question__status">
              <Spinner>Loading piano sounds… The buttons work now.</Spinner>
            </p>
          </div>
        </Page>
      </>
    );
  }
  return (
    <LearnerChrome device={device} scope={scope} current="Statistics">
      <Page scope={scope} title="Statistics">
        <Skeleton label="Loading Statistics…" shape="chart" />
        <Skeleton label="Loading your History…" rows={4} />
      </Page>
    </LearnerChrome>
  );
}

function OfflinePage({ device, scope }: { device: Device; scope: string }) {
  if (device === 'phone') {
    return (
      <LearnerChrome device={device} scope={scope} bottomNav={false}>
        <Page scope={scope} title="Intervals · Level 2">
          <TryResult state="saved-offline" title="Intervals · Level 2" grade="B" right={8} of={10} time="2:41" best="Your best at Level 2: A" rule={GRADE_RULE} breakdown={BREAKDOWN} breakdownOpen={false} headingLevel="h4" />
        </Page>
      </LearnerChrome>
    );
  }
  return (
    <div data-density="compact">
      <TeacherChrome device={device} scope={scope} current="Classes">
        <Page scope={scope} title="Class 4B">
          <Roster state="offline" />
        </Page>
      </TeacherChrome>
    </div>
  );
}

function ErrorPage({ device, scope }: { device: Device; scope: string }) {
  if (device === 'desk') {
    return (
      <LearnerChrome device={device} scope={scope} current="Home">
        <Page
          scope={scope}
          title="Good evening, Alex"
          feedback={
            <Alert tone="warning" title="We couldn't load piano sounds." action={<Button variant="secondary" size="sm">Try again</Button>}>
              You can still answer with the buttons.
            </Alert>
          }
        >
          <TileGrid trainers={TRAINERS.slice(0, 3)} headingLevel="h4" />
        </Page>
      </LearnerChrome>
    );
  }
  return (
    <LearnerChrome device={device} scope={scope} current="Statistics">
      <Page scope={scope} title="Statistics didn't load" hiddenTitle>
        <SystemState
          mark={'\uE4C0'}
          title="Something went wrong loading Statistics."
          body={
            <>
              <p>Your Attempts are safe. Try again, or go back home.</p>
              <p className="mn-preview-caption">Reference: ST-2041 (example)</p>
            </>
          }
          primary={<Button icon="replay">Try again</Button>}
          secondary={
            <Button variant="secondary" icon="home" href="#bp-home">
              Home
            </Button>
          }
        />
      </Page>
    </LearnerChrome>
  );
}

function SystemState({ mark, title, body, primary, secondary }: { mark: string; title: string; body: ReactNode; primary: ReactNode; secondary: ReactNode }) {
  return (
    <div className="mn-card mn-system-state">
      <span className="mn-system-state__mark" aria-hidden="true">
        {mark}
      </span>
      <h5 className="mn-system-state__title" tabIndex={-1}>
        {title}
      </h5>
      <div className="mn-system-state__body">{body}</div>
      <div className="mn-system-state__actions">
        {primary}
        {secondary}
      </div>
    </div>
  );
}

function NotFoundPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope}>
      <Page scope={scope} title="Not found" hiddenTitle>
        {device === 'desk' ? (
          <SystemState
            mark={'\uE4E3'}
            title="We can't find that page"
            body={<p>The link may be old. Your Trainers and History are where you left them.</p>}
            primary={
              <Button icon="home" href="#bp-home">
                Home
              </Button>
            }
            secondary={
              <Button variant="secondary" href="#bp-home">
                Trainers
              </Button>
            }
          />
        ) : (
          <SystemState
            mark={'\uE4E3'}
            title="This assignment was removed by your teacher."
            body={<p>Your Tries on it stay in your History.</p>}
            primary={
              <Button icon="home" href="#bp-home">
                Home
              </Button>
            }
            secondary={
              <Button variant="secondary" href="#bp-history">
                History
              </Button>
            }
          />
        )}
      </Page>
    </LearnerChrome>
  );
}


function AccountPage({ device, scope }: { device: Device; scope: string }) {
  const junior = device === 'phone';
  return (
    <LearnerChrome device={device} scope={scope}>
      <Page scope={scope} title="Account and privacy" extra={<Illustrative />}>
        <Breadcrumbs
          device={device}
          trail={[
            { label: 'Settings', href: '#bp-settings' },
            { label: 'Account and privacy', href: '#bp-account' },
          ]}
        />
        <section id={`${scope}-profile`} className="mn-page-section" data-kind="form">
          <h5 className="mn-page-section__title">Profile</h5>
          <form className="mn-preview-stack">
            <Field id={`${scope}-name`} label="Name">
              <input id={`${scope}-name`} className="mn-input" autoComplete="name" defaultValue={junior ? 'Sam' : 'Alex Rivera'} />
            </Field>
            {junior ? null : (
              <Field id={`${scope}-email`} label="Email">
                <input id={`${scope}-email`} className="mn-input" type="email" autoComplete="email" defaultValue="alex@example.com" />
              </Field>
            )}
            <div>
              <Button type="submit" variant="secondary">
                Save profile
              </Button>
            </div>
          </form>
        </section>
        {junior ? null : (
          <section id={`${scope}-learners`} className="mn-page-section">
            <div className="mn-page-section__head">
              <h5 className="mn-page-section__title">Learners on this account</h5>
              <Button variant="secondary" size="sm" icon="plus">
                Add a learner
              </Button>
            </div>
            <ul className="mn-page-section__list">
              <ListRow lead={<Avatar initials="AR" hue={2} />} title="Alex Rivera" meta="Adult learner · you" />
              <ListRow
                lead={<Avatar initials="SP" hue={4} />}
                title="Sam"
                meta="Junior · cello"
                trail={
                  <Badge tone="outline" icon="user">
                    Junior
                  </Badge>
                }
              />
            </ul>
          </section>
        )}
        <section id={`${scope}-data`} className="mn-page-section">
          <h5 className="mn-page-section__title">Your data</h5>
          <p className="mn-page-section__lead">
            Music Notes keeps your Attempts, your practice log and your settings. Nothing the microphone hears is recorded or uploaded. There are no analytics or advertising cookies, so there is no cookie banner.
          </p>
          <div>
            <Button variant="secondary" icon="arrow-right">
              Download my data
            </Button>
          </div>
        </section>
        <section id={`${scope}-delete`} className="mn-page-section" data-kind="consequence">
          <h5 className="mn-page-section__title">Delete your data</h5>
          <p className="mn-page-section__lead">Deleting can&rsquo;t be undone. Download your data first if you want a copy.</p>
          <ul className="mn-page-section__consequences">
            {junior ? (
              <li>
                <p>Removes every Attempt, grade and practice-log entry of Sam&rsquo;s. Sam&rsquo;s name and settings stay. A grown-up confirms first.</p>
                <GrownUpGate purpose="delete" triggerLabel="Delete Sam's History…" />
              </li>
            ) : (
              <>
                <li>
                  <p>Removes every Attempt, grade and practice-log entry. Your profile, learners and settings stay.</p>
                  <Button variant="destructive" icon="trash">
                    Delete my History…
                  </Button>
                </li>
                <li>
                  <p>Removes the account, every learner on it and all their History, then signs you out.</p>
                  <Button variant="destructive" icon="trash">
                    Delete account…
                  </Button>
                </li>
              </>
            )}
          </ul>
        </section>
      </Page>
    </LearnerChrome>
  );
}

function AboutPage({ device, scope }: { device: Device; scope: string }) {
  const sections = [
    {
      id: 'about',
      label: 'About',
      content: (
        <div className="mn-preview-stack mn-preview-measure">
          <p>Music Notes helps instrument learners practise music theory and sight reading, a few minutes at a time, and helps their teachers set that practice.</p>
          <p>It works with buttons, a computer keyboard, an on-screen piano, a MIDI keyboard, a microphone or tapping.</p>
        </div>
      ),
    },
    {
      id: 'licences',
      label: 'Licences',
      content: (
        <div className="mn-preview-stack mn-preview-measure">
          <p>Music is engraved in Bravura by Steinberg, used under the SIL Open Font License 1.1.</p>
          <p>
            <a className="mn-link" href="https://openfontlicense.org" target="_blank" rel="noreferrer">
              Read the SIL Open Font License 1.1 <Icon name="external" />
              <span className="mn-visually-hidden"> (opens in a new tab)</span>
            </a>
          </p>
          <Disclosure summary="Open-source notices">
            <p>Each library used, its licence and its copyright line, listed here in the product.</p>
          </Disclosure>
        </div>
      ),
    },
    {
      id: 'privacy',
      label: 'Privacy',
      content: (
        <div className="mn-preview-stack mn-preview-measure">
          <p>Music Notes stores only what it needs to work: your Attempts, practice log and settings. It has no non-essential storage, no analytics and no audio upload; what the microphone hears stays on this device. So there is no consent banner.</p>
          <a className="mn-link" href="#bp-account">
            Download or delete your data
          </a>
        </div>
      ),
    },
    {
      id: 'accessibility',
      label: 'Accessibility statement',
      content: (
        <div className="mn-preview-stack mn-preview-measure">
          <p>We aim to meet WCAG 2.2 level AA.</p>
          <ul className="mn-preview-stack" data-gap="tight">
            <li>Every Trainer works with the keyboard, and Stand reads page-turner pedals (arrows, Space, Return).</li>
            <li>Junior and Stand make targets, type and notation larger.</li>
            <li>Every audio input has a button alternative; right and wrong always have a mark or words, never colour alone.</li>
          </ul>
          <p>Known limits: Web MIDI isn&rsquo;t available in some browsers; the microphone needs a quiet room to hear single notes well.</p>
          <p>
            Found a problem? <a className="mn-link" href="#help">Tell us</a>. Last reviewed 18 Dec 2026 (example date).
          </p>
        </div>
      ),
    },
  ];
  return (
    <LearnerChrome device={device} scope={scope}>
      <Page scope={scope} title="About Music Notes">
        {device === 'desk' ? (
          <Tabs label="About Music Notes" tabs={sections} />
        ) : (
          <div className="mn-preview-stack" data-gap="loose">
            <Landmark as="nav" name="On this page">
              <ul className="mn-preview-stack" data-gap="tight">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a className="mn-link" href={`#${scope}-${section.id}`}>
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Landmark>
            {sections.map((section) => (
              <section key={section.id} id={`${scope}-${section.id}`} className="mn-preview-stack" aria-labelledby={`${scope}-${section.id}-title`}>
                <h5 id={`${scope}-${section.id}-title`} className="mn-preview-heading-md">
                  {section.label}
                </h5>
                {section.content}
              </section>
            ))}
          </div>
        )}
      </Page>
    </LearnerChrome>
  );
}

function PrintReportPage({ device, scope }: { device: Device; scope: string }) {
  return (
    <LearnerChrome device={device} scope={scope} bottomNav={false}>
      <Page
        scope={scope}
        title="Intervals · Level 2"
        extra={
          <>
            <Illustrative />
            <span data-print="hide">
              <Button variant="secondary" icon="arrow-right">
                Print
              </Button>
            </span>
          </>
        }
      >
        <PrintHeader title="Intervals, Level 2 · Try result" meta="Alex Rivera · Tue 14 Oct 2026 · printed from Music Notes" />
        <TryResult
          title="Intervals · Level 2"
          grade="B"
          right={8}
          of={10}
          time="2:41"
          best="Your best at Level 2: A"
          rule={GRADE_RULE}
          breakdown={BREAKDOWN}
          wrong={device === 'desk' ? WRONG_QUESTIONS : []}
          breakdownOpen
          headingLevel="h4"
        />
        <div data-print="keep">
          <AttemptComment mode="view" headingLevel="h4" />
        </div>
      </Page>
    </LearnerChrome>
  );
}

// ---------- section ----------

export function BlueprintSections() {
  return (
    <Section
      id="blueprints"
      title="Blueprints"
      lead="Every page at desk and phone widths, built only from the components above."
    >
      <Illustrative>Illustrative data throughout (example data)</Illustrative>

      <SubSection id="bp-learner" title="Learner blueprints" note="Home, Trainer start, the Try (Question, ear-training Question and feedback), Try result, Review mistakes, History with the practice log, assignment detail, Statistics, skill map and settings.">
        <Blueprint id="bp-home" title="Home" note="Continue card, assignments, Trainer tiles and the practice week. Phone: offline note in the feedback slot, bottom nav." phoneKnob="junior" render={(device, scope) => <HomePage device={device} scope={scope} />} />
        <Blueprint id="bp-trainer-start" title="Trainer start" note="About Intervals (the theory card, open on the first visit; collapsed on the phone), Level, how to answer (the mic needs permission, explained inline, buttons stay available), options, Start Try." render={(device, scope) => <TrainerStartPage device={device} scope={scope} />} />
        <Blueprint id="bp-question" title="Try: Question screen" note="Try bar and the fixed Question order: prompt, plate, answer, status. Buttons route." render={(_, scope) => <QuestionPage scope={scope} />} />
        <div className="mn-preview-grid" data-cols="2">
          <Frame id="bp-question-midi" title="Try: Question · MIDI keyboard · Stand" note="Hands-free: the played note answers; the echo piano takes no touch; buttons wait under a disclosure." flush>
            <div data-knob="stand">
              <QuestionPage scope="bp-question-midi" route="midi" stand />
            </div>
          </Frame>
          <Frame id="bp-question-mic" title="Try: Question · microphone" note="The mic chip in the Try bar, the pitch meter, and buttons as the fallback." device="phone" flush>
            <QuestionPage scope="bp-question-mic" route="mic" />
          </Frame>
          <Frame id="bp-question-tap" title="Try: Question · tap the rhythm" note="Count-in, the rhythm staff, the tap pad and the metronome." device="phone" flush>
            <QuestionPage scope="bp-question-tap" route="tap" />
          </Frame>
          <Frame id="bp-question-passage" title="Try: Question · passage in time" note="The scrolling score replaces the plate; Wait mode holds for the right note." flush>
            <QuestionPage scope="bp-question-passage" route="passage" />
          </Frame>
        </div>
        <div className="mn-preview-grid" data-cols="2">
          <Frame id="bp-question-ear" title="Try: ear-training Question · interval" note="Listen, then answer: playback in the plate slot (1 replay left), Interval names below. Sound only on a press." flush>
            <EarQuestionPage scope="bp-question-ear" />
          </Frame>
          <Frame id="bp-question-ear-chord" title="Try: ear-training Question · chord quality" note="Ready, not yet played: the keys already work." device="phone" flush>
            <EarQuestionPage scope="bp-question-ear-chord" kind="chord" />
          </Frame>
        </div>
        <Blueprint id="bp-feedback" title="Try: feedback" note="The same screen after answering: marks on the plate, results on the keys, the fact and the right answer in words. Phone: all right." render={(device, scope) => <FeedbackPage scope={scope} result={device === 'desk' ? 'partial' : 'correct'} />} />
        <Blueprint id="bp-try-result" title="Try result" note="Desk: a first A earns a milestone above the grade. Phone: grade B with the wrong Questions as plates." render={(device, scope) => <TryResultPage device={device} scope={scope} />} />
        <Blueprint id="bp-review-mistakes" title="Review mistakes" note="One wrong Question at a time in the Try layout: the plate with both answers marked, the fact, Why, Replay and Next mistake. Phone: the end panel with Practise these." render={(device, scope) => <ReviewMistakesPage device={device} scope={scope} />} />
        <Blueprint id="bp-history" title="History" note="Attempts grouped by week, finished and abandoned alike. Phone: filters in a bottom sheet." render={(device, scope) => <HistoryPage device={device} scope={scope} />} />
        <Blueprint id="bp-assignment-detail" title="Assignment detail" note="What the teacher asked for: one lead sentence and Start Try 3, the due date in words, Tries done of required, pass mark, your Tries and the teacher's comment. Phone: Junior." phoneKnob="junior" render={(device, scope) => <AssignmentDetailPage device={device} scope={scope} />} />
        <Blueprint id="bp-statistics" title="Statistics" note="One finding and one action lead; then Accuracy, Time and Weakest tabs." render={(device, scope) => <StatisticsPage device={device} scope={scope} />} />
        <Blueprint id="bp-skill-map" title="Skill map" note="Groups by skill and exam grade with a legend in words. Phone (Junior): one group at a time." phoneKnob="junior" render={(device, scope) => <SkillMapPage device={device} scope={scope} />} />
        <Blueprint id="bp-settings" title="Settings" note="Display, answering, MIDI, microphone, sound and practice goal; each control saves as it changes. Phone: MIDI unsupported in this browser." render={(device, scope) => <SettingsPage device={device} scope={scope} />} />
      </SubSection>

      <SubSection id="bp-teacher" title="Teacher blueprints" note="Compact density, side nav from lg (a start sheet below), one class at a time. No page ranks students.">
        <Blueprint id="bp-classes" title="Classes" note="Every class with its students, share code and current assignment; the class form (a sheet) sets the Levels students can choose and the allowed answer routes. Phone: a new class missing its name, with the error summary." density="compact" render={(device, scope) => <ClassesPage device={device} scope={scope} />} />
        <Blueprint id="bp-roster" title="Class roster" note="One finding and one action lead; then the roster with filters and row menus." density="compact" render={(device, scope) => <RosterPage device={device} scope={scope} />} />
        <Blueprint id="bp-students" title="Students" note="Every student across classes: search with a live count, class filter, row selection with the bulk tray. Sorted by name; never by grade." density="compact" render={(device, scope) => <StudentsPage device={device} scope={scope} />} />
        <Blueprint id="bp-student-detail" title="Student detail" note="The student summary, then Assignments, Attempts and Statistics tabs, compared only with the student's own past." density="compact" render={(device, scope) => <StudentDetailPage device={device} scope={scope} />} />
        <Blueprint id="bp-assignments" title="Assignments" note="By class, in tabs by status with counts: open, drafts, past due date (neutral, still open) and closed. New assignment opens the builder." density="compact" render={(device, scope) => <AssignmentsPage device={device} scope={scope} />} />
        <Blueprint id="bp-assignment-builder" title="Assignment builder" note="The form with an example Question beside it and the summary docked below. Phone: invalid, naming the fix." density="compact" render={(device, scope) => <AssignmentBuilderPage device={device} scope={scope} />} />
        <Blueprint id="bp-results" title="Results" note="Students in name order, statuses in words, status counts per column, CSV and Print. Phone: export preparing." density="compact" render={(device, scope) => <ResultsPage device={device} scope={scope} />} />
      </SubSection>

      <SubSection id="bp-system" title="System blueprints" note="Sign-in, onboarding and placement, permission prompts, account and privacy, about and licences, the print report, and the empty, loading, offline, error and not found states.">
        <Blueprint id="bp-sign-in" title="Sign-in" note="A crop-marked panel, the form and the class code. Phone: wrong password and a short class code, each naming the fix." render={(device, scope) => <SignInPage device={device} scope={scope} />} />
        <Blueprint id="bp-onboarding" title="Onboarding and placement" note="Optional and skippable: four steps, the current one with the cyan boundary. Phone: the compact Step 2 of 4." render={(device, scope) => <OnboardingPage device={device} scope={scope} />} />
        <Blueprint id="bp-permission" title="Permission prompts" note="Desk: the microphone explained before asking, then the check and calibration. Phone: no Web MIDI in this browser, with the alternatives." render={(device, scope) => <PermissionPage device={device} scope={scope} />} />
        <Blueprint id="bp-account" title="Account and privacy" note="Profile, learners on a family account, and your data in plain words: download, delete. Phone (Junior): deleting History sits behind the grown-up check." phoneKnob="junior" render={(device, scope) => <AccountPage device={device} scope={scope} />} />
        <Blueprint id="bp-about" title="About, licences and accessibility" note="The footer's targets: about, the Bravura SIL OFL licence, privacy with no consent banner (nothing non-essential is stored), and the accessibility statement. Phone: sections stacked with an in-page list." render={(device, scope) => <AboutPage device={device} scope={scope} />} />
        <Blueprint id="bp-print-report" title="Print report" note="On screen: the Try result with Print. Print the page (Ctrl/⌘ + P) to see the printed form: a print header, chrome and controls dropped, plates and the comment kept whole." render={(device, scope) => <PrintReportPage device={device} scope={scope} />} />
        <Blueprint id="bp-empty" title="Empty" note="What is missing, why it matters, one action. Never blame." render={(device, scope) => <EmptyPage device={device} scope={scope} />} />
        <Blueprint id="bp-loading" title="Loading" note="Desk: skeletons in the final layout with a text label. Phone: sounds loading on a Try; the buttons work meanwhile." render={(device, scope) => <LoadingPage device={device} scope={scope} />} />
        <Blueprint id="bp-offline" title="Offline" note="Desk: a teacher page read-only from the device. Phone: a Try result saved on this device." render={(device, scope) => <OfflinePage device={device} scope={scope} />} />
        <Blueprint id="bp-error" title="Error" note="Desk: a recoverable alert in the feedback slot. Phone: an unrecoverable page error as a system state." render={(device, scope) => <ErrorPage device={device} scope={scope} />} />
        <Blueprint id="bp-not-found" title="Not found" note="Desk: a missing page. Phone: an assignment the teacher removed." render={(device, scope) => <NotFoundPage device={device} scope={scope} />} />
      </SubSection>
    </Section>
  );
}
