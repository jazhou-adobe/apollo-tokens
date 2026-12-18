'use client';

import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { MenuButton, Switch } from '../demos';
import { Icon, type IconName } from '../Icon';
import { Avatar, EmptyState, VisuallyHidden } from '../primitives';
import { useLandmarkLabel, useLandmarkName } from '../landmark-scope';
import { CopyIcon, StateShape } from './shapes';
import { LevelPicker } from './level-picker';
import { Grade, PracticeWeek } from './widgets';
import {
  ASSIGNMENTS,
  CLASSES,
  INTERVAL_LEVELS,
  PRACTICE_WEEK,
  RESULTS,
  RESULT_COLUMNS,
  STATUS_WORDS,
  STUDENTS,
  type AssignmentData,
  type AssignmentStatus,
  type ResultCell,
  type Student,
} from './fixtures';

// Teacher widgets (components/teacher-widgets.md). Every teacher region sets data-density="compact". Lists sort by
// name, last active or status: never by grade, accuracy or practice time, and nothing ranks one student against another.

const STATUS_TONE: Record<AssignmentStatus, 'success' | 'info' | 'outline' | 'warning'> = {
  done: 'success',
  'in-progress': 'info',
  'not-started': 'outline',
  'past-due': 'warning',
};

function StatusMark({ status }: { status: AssignmentStatus }) {
  if (status === 'done') return <Icon name="check" />;
  if (status === 'in-progress') return <StateShape shape="half" />;
  if (status === 'past-due') return <Icon name="calendar" />;
  return <StateShape shape="outline" />;
}

export function StatusBadge({ status, className }: { status: AssignmentStatus; className?: string }) {
  return (
    <span className={className ? `mn-badge ${className}` : 'mn-badge'} data-tone={STATUS_TONE[status]}>
      <StatusMark status={status} /> {STATUS_WORDS[status]}
    </span>
  );
}

// ---------- Class switcher (APG Menu Button, the core MenuButton from demos.tsx) ----------

export function ClassSwitcher({ current = '4b' }: { current?: string }) {
  const active = CLASSES.find((item) => item.id === current) ?? CLASSES[0];
  return (
    <MenuButton
      className="mn-class-switcher"
      label="Choose a class"
      trigger={
        <>
          <span data-part="name">{active.name}</span>
          <span data-part="count"> · {active.students} students</span>
          <Icon name="chevron-down" />
        </>
      }
      items={[
        ...CLASSES.map((item) => ({ kind: 'radio' as const, group: 'class', checked: item.id === active.id, label: `${item.name} · ${item.students} students` })),
        { kind: 'separator' as const },
        { kind: 'item' as const, label: 'New class…', icon: 'edit' as const },
        { kind: 'item' as const, label: 'Manage classes', icon: 'settings' as const },
      ]}
    />
  );
}

// ---------- Share code ----------

export function ShareCode({ code = 'KXPRMV', label = 'Class code' }: { code?: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const spaced = `${code.slice(0, 3)} ${code.slice(3)}`;
  return (
    <div className="mn-share-code">
      <span className="mn-field__label">{label}</span>
      <a className="mn-share-code__code" href={`#join-${code}`}>
        {spaced}
      </a>
      <button
        type="button"
        className="mn-icon-button mn-share-code__copy"
        aria-label={`Copy ${label.toLowerCase()}`}
        title={`Copy ${label.toLowerCase()}`}
        onClick={() => {
          navigator.clipboard?.writeText(code).catch(() => undefined);
          setCopied(true);
        }}
      >
        {copied ? <Icon name="check" /> : <CopyIcon />}
      </button>
      <span role="status" data-part="status">
        {copied ? 'Copied' : ''}
      </span>
    </div>
  );
}

// ---------- Roster ----------

const FILTERS: AssignmentStatus[] = ['not-started', 'in-progress', 'done', 'past-due'];
const STATUS_ORDER: Record<AssignmentStatus, number> = { 'not-started': 0, 'in-progress': 1, 'past-due': 2, done: 3 };
type RosterSort = 'name' | 'active' | 'status';

function SortButton({ label, sort, current, onSort }: { label: string; sort: RosterSort; current: RosterSort; onSort: (sort: RosterSort) => void }) {
  return (
    <button type="button" data-part="sort" onClick={() => onSort(sort)}>
      {label}
      {current === sort ? <Icon name="chevron-down" /> : null}
    </button>
  );
}

export function Roster({ state = 'populated', className = 'Class 4B', students = STUDENTS }: { state?: 'populated' | 'empty' | 'loading' | 'error' | 'offline'; className?: string; students?: Student[] }) {
  const id = useId();
  const regionName = useLandmarkName(`${className} roster`);
  const [filters, setFilters] = useState<AssignmentStatus[]>([]);
  const [sort, setSort] = useState<RosterSort>('name');
  const [query, setQuery] = useState('');
  const [showCode, setShowCode] = useState(false);
  const rows = students
    .filter((student) => (filters.length ? filters.includes(student.status) : true))
    .filter((student) => student.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'active' ? a.lastActiveRank - b.lastActiveRank : STATUS_ORDER[a.status] - STATUS_ORDER[b.status]));
  const ariaSort = (key: RosterSort) => (sort === key ? 'ascending' : undefined);

  if (state === 'empty') {
    return (
      <div className="mn-roster">
        <EmptyState icon="user" title={`No students in ${className} yet.`} action={<ShareCode />}>
          Share the class code so they can join.
        </EmptyState>
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div className="mn-roster">
        <div className="mn-alert" data-tone="destructive" role="alert">
          <span className="mn-alert__mark">
            <Icon name="close" />
          </span>
          <div className="mn-alert__body">
            <strong className="mn-preview-label">The roster didn&apos;t load.</strong>
            <p>Your students&apos; work is safe. Try again in a moment.</p>
            <button type="button" className="mn-button mn-button--secondary" data-size="sm">
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mn-roster" aria-busy={state === 'loading' ? 'true' : undefined}>
      {state === 'offline' ? (
        <div className="mn-alert" role="status">
          <span className="mn-alert__mark">
            <Icon name="offline" />
          </span>
          <div className="mn-alert__body">
            <strong className="mn-preview-label">You&apos;re offline.</strong>
            <p>Showing the roster saved on this device; changes are paused.</p>
          </div>
        </div>
      ) : null}
      <div className="mn-roster__toolbar">
        <div className="mn-field">
          <label className="mn-field__label" htmlFor={`${id}-search`}>
            Search students
          </label>
          <input id={`${id}-search`} className="mn-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className="mn-chip-group" role="group" aria-labelledby={`${id}-filter`}>
          <span id={`${id}-filter`} className="mn-field__label">
            Assignment status
          </span>
          <div data-part="chips">
            {FILTERS.map((filter) => {
              const pressed = filters.includes(filter);
              return (
                <button
                  key={filter}
                  type="button"
                  className="mn-chip"
                  aria-pressed={pressed}
                  onClick={() => setFilters((current) => (pressed ? current.filter((item) => item !== filter) : [...current, filter]))}
                >
                  {pressed ? <Icon name="check" /> : null}
                  <span>{STATUS_WORDS[filter]}</span>
                </button>
              );
            })}
          </div>
        </div>
        <button type="button" className="mn-button mn-button--secondary" aria-expanded={showCode} onClick={() => setShowCode((value) => !value)} aria-disabled={state === 'offline' ? 'true' : undefined}>
          <Icon name="plus" className="mn-button__icon" />
          <span>Add students</span>
        </button>
        {showCode ? <ShareCode /> : null}
      </div>
      {state === 'loading' ? (
        <div className="mn-preview-stack" data-gap="tight">
          <span className="mn-preview-caption" role="status">
            Loading the roster…
          </span>
          {[0, 1, 2, 3].map((row) => (
            <span key={row} className="mn-skeleton" data-shape="row" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="mn-empty-state" role="status">
          <p className="mn-empty-state__title">No students match {filters.length ? `\u2018${filters.map((filter) => STATUS_WORDS[filter]).join(', ')}\u2019` : `\u2018${query}\u2019`}.</p>
          <div className="mn-empty-state__action">
            <button
              type="button"
              className="mn-button mn-button--secondary"
              onClick={() => {
                setFilters([]);
                setQuery('');
              }}
            >
              Clear filters
            </button>
          </div>
        </div>
      ) : (
        <div className="mn-table__scroll" role="region" aria-label={regionName} tabIndex={0}>
          <table className="mn-table">
            <caption className="mn-visually-hidden">
              {className}: {rows.length} students (example data). Sorted by {sort === 'name' ? 'name' : sort === 'active' ? 'last active' : 'assignment status'}.
            </caption>
            <thead>
              <tr>
                <th scope="col" aria-sort={ariaSort('name')}>
                  <SortButton label="Student" sort="name" current={sort} onSort={setSort} />
                </th>
                <th scope="col" aria-sort={ariaSort('active')}>
                  <SortButton label="Practice" sort="active" current={sort} onSort={setSort} />
                </th>
                <th scope="col" aria-sort={ariaSort('status')}>
                  <SortButton label="Intervals · Level 2" sort="status" current={sort} onSort={setSort} />
                </th>
                <th scope="col">
                  <span className="mn-visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((student) => (
                <tr key={student.id}>
                  <th scope="row">
                    <a className="mn-roster__student" href="#bp-student-detail">
                      <Avatar initials={student.initials} hue={student.hue} size="sm" />
                      <span>{student.name}</span>
                    </a>
                  </th>
                  <td className="mn-roster__activity">
                    <span>{student.lastPractised}</span>
                    <span className="mn-list-row__meta">
                      {student.daysThisWeek} {student.daysThisWeek === 1 ? 'day' : 'days'} this week
                    </span>
                  </td>
                  <td className="mn-roster__assignment">
                    <StatusBadge status={student.status} />
                    <span className="mn-list-row__meta">{student.tries} of 3 Tries</span>
                  </td>
                  <td>
                    <MenuButton
                      className="mn-preview-anchor"
                      iconOnly
                      label={`More actions for ${student.name.split(' ')[0]}`}
                      trigger={<Icon name="menu" />}
                      items={[
                        { kind: 'item', label: 'Message', icon: 'edit' },
                        { kind: 'item', label: 'Move to another class…', icon: 'user' },
                        { kind: 'separator' },
                        { kind: 'item', label: 'Remove from class…', icon: 'trash', destructive: true },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ---------- Student summary ----------

export function StudentSummary({ student = STUDENTS[3], className = 'Class 4B', headingLevel = 'h3' }: { student?: Student; className?: string; headingLevel?: 'h1' | 'h2' | 'h3' }) {
  const id = useId();
  const H = headingLevel;
  const label = useLandmarkLabel(`${id}-name`, student.name);
  return (
    <section className="mn-student-summary" {...label}>
      <div className="mn-student-summary__name">
        <Avatar initials={student.initials} hue={student.hue} size="lg" />
        <div>
          <H id={`${id}-name`}>{student.name}</H>
          <p className="mn-list-row__meta">{className}</p>
        </div>
      </div>
      <div className="mn-student-summary__activity">
        <PracticeWeek days={PRACTICE_WEEK} title="Practice this week" headingLevel="h4" summary="Practised on 3 days this week, 42 minutes in all." readOnly />
      </div>
      <div className="mn-student-summary__focus">
        <h4 data-part="title">Trainers</h4>
        <ul>
          <li>
            Intervals · Level 2 · best <Grade grade="B" /> <span className="mn-list-row__meta">(best C in March)</span>
          </li>
          <li>
            Key and time signatures · Level 1 · best <Grade grade="A" />
          </li>
          <li>
            Tenor clef · Level 2 · best <Grade grade="C" />
          </li>
        </ul>
        <h4 data-part="title">Worth a review</h4>
        <ul data-part="review">
          <li>
            <span data-part="highlight">
              <StateShape shape="arrow" /> Tenor clef, Level 1: notes above the staff
            </span>
          </li>
          <li>
            <span data-part="highlight">
              <StateShape shape="arrow" /> Intervals: augmented 2nds (1 of 4 right)
            </span>
          </li>
        </ul>
      </div>
      <div className="mn-student-summary__note mn-field">
        <label className="mn-field__label" htmlFor={`${id}-note`}>
          Your note
        </label>
        <p id={`${id}-note-hint`} className="mn-field__hint">
          Only you can see this.
        </p>
        <textarea id={`${id}-note`} className="mn-textarea" rows={3} aria-describedby={`${id}-note-hint`} defaultValue="Reads treble well; tenor clef ledger lines still slow." />
      </div>
    </section>
  );
}

// ---------- Assignment row ----------

const TEACHER_STATUS: Record<AssignmentData['teacherStatus'], { tone: 'outline' | 'info' | 'success' | 'warning'; icon: IconName; text: string }> = {
  draft: { tone: 'outline', icon: 'edit', text: 'Draft' },
  sent: { tone: 'info', icon: 'arrow-right', text: 'Sent' },
  done: { tone: 'success', icon: 'check', text: 'Done' },
  'past-due': { tone: 'warning', icon: 'calendar', text: 'Past due date' },
};

export function AssignmentRow({ assignment, audience = 'teacher', href = '#bp-results' }: { assignment: AssignmentData; audience?: 'teacher' | 'learner'; href?: string }) {
  const teacher = audience === 'teacher';
  const value = teacher ? assignment.done : assignment.learnerTries;
  const max = teacher ? assignment.of : assignment.learnerOf;
  const valueText = teacher ? `${value} of ${max} students done` : `${value} of ${max} Tries`;
  const status = teacher ? TEACHER_STATUS[assignment.teacherStatus] : { tone: 'info' as const, icon: 'calendar' as IconName, text: assignment.learnerDue };
  return (
    <li className="mn-list-row mn-assignment-row">
      <span className="mn-list-row__text">
        <a className="mn-assignment-row__title" href={href}>
          {assignment.title}
        </a>
        <span className="mn-list-row__meta mn-assignment-row__due">{teacher ? assignment.due : assignment.learnerDue}</span>
      </span>
      <span className="mn-assignment-row__progress">
        <span className="mn-progress" role="progressbar" aria-label={assignment.title} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={valueText} style={{ '--mn-progress-value': `${(value / max) * 100}%` } as CSSProperties} />
        <span data-part="value">{valueText}</span>
      </span>
      {teacher || assignment.learnerDue !== 'No due date' ? (
        <span className="mn-badge mn-assignment-row__status" data-tone={status.tone}>
          <Icon name={status.icon} /> {status.text}
        </span>
      ) : null}
    </li>
  );
}

export function AssignmentList({ assignments = ASSIGNMENTS, audience = 'teacher' }: { assignments?: AssignmentData[]; audience?: 'teacher' | 'learner' }) {
  return (
    <ul data-part="rows" className="mn-preview-stack" data-gap="tight">
      {assignments.map((assignment) => (
        <AssignmentRow key={assignment.id} assignment={assignment} audience={audience} />
      ))}
    </ul>
  );
}

// ---------- Count stepper: the core number stepper for whole counts (Tries required, practice days a week) ----------

/** A whole-number stepper. `error` names the fix under the control and is linked to the value by aria-describedby. */
export function CountStepper({ label, unit, min, max, initial, onChange, error }: { label: string; unit: [string, string]; min: number; max: number; initial: number; onChange?: (value: number) => void; error?: string }) {
  const id = useId();
  const [value, setValue] = useState(initial);
  const words = (count: number) => `${count} ${count === 1 ? unit[0] : unit[1]}`;
  function set(next: number) {
    const clamped = Math.min(max, Math.max(min, next));
    setValue(clamped);
    onChange?.(clamped);
  }
  const moves: Record<string, number> = { ArrowUp: value + 1, ArrowDown: value - 1, PageUp: value + 10, PageDown: value - 10, Home: min, End: max };
  return (
    <div className="mn-field">
      <span className="mn-field__label" id={`${id}-label`}>
        {label}
      </span>
      <div className="mn-number-stepper">
        <button type="button" className="mn-number-stepper__decrement" aria-label={`Fewer, ${words(Math.max(min, value - 1))}`} aria-disabled={value <= min ? 'true' : undefined} onClick={() => set(value - 1)}>
          <Icon name="minus" />
        </button>
        <input
          className="mn-input mn-number-stepper__value"
          role="spinbutton"
          inputMode="numeric"
          aria-labelledby={`${id}-label`}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={words(value)}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          value={value}
          onChange={(event) => set(Number(event.target.value.replace(/\D/g, '')) || min)}
          onKeyDown={(event) => {
            if (!(event.key in moves)) return;
            event.preventDefault();
            set(moves[event.key]);
          }}
        />
        <button type="button" className="mn-number-stepper__increment" aria-label={`More, ${words(Math.min(max, value + 1))}`} aria-disabled={value >= max ? 'true' : undefined} onClick={() => set(value + 1)}>
          <Icon name="plus" />
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mn-field__error">
          <Icon name="close" /> {error}
        </p>
      ) : null}
    </div>
  );
}

// ---------- Assignment builder ----------

type BuilderState = 'new' | 'editing' | 'invalid' | 'sending' | 'sent' | 'failed' | 'editing-sent';
const ROUTES = ['Buttons', 'Computer keyboard', 'On-screen piano', 'MIDI keyboard', 'Microphone'];

export function AssignmentBuilder({ state: initial = 'new', preview, docked = true }: { state?: BuilderState; preview?: ReactNode; docked?: boolean }) {
  const id = useId();
  const [state, setState] = useState<BuilderState>(initial);
  const [tries, setTries] = useState(3);
  const [whole, setWhole] = useState(true);
  const invalid = state === 'invalid';
  const formLabel = useLandmarkLabel(`${id}-title`, 'New assignment');
  const summary = `Intervals, ${invalid ? 'no Level chosen' : 'Level 2'}, ${tries} ${tries === 1 ? 'Try' : 'Tries'}, at least B, due Friday 21 Nov, for ${whole ? '14 students' : '3 students'}`;
  return (
    <form
      className="mn-assignment-builder"
      {...formLabel}
      aria-busy={state === 'sending' ? 'true' : undefined}
      onSubmit={(event) => {
        event.preventDefault();
        setState('sent');
      }}
    >
      <h3 id={`${id}-title`} className="mn-visually-hidden">
        New assignment
      </h3>
      {state === 'failed' ? (
        <div className="mn-alert" data-tone="destructive" role="alert">
          <span className="mn-alert__mark">
            <Icon name="close" />
          </span>
          <div className="mn-alert__body">
            <strong className="mn-preview-label">The assignment wasn&apos;t sent.</strong>
            <p>Nothing went to students. Your choices are kept; try again.</p>
          </div>
        </div>
      ) : null}
      {state === 'editing-sent' ? (
        <div className="mn-alert" role="status">
          <span className="mn-alert__mark">
            <Icon name="info" />
          </span>
          <div className="mn-alert__body">
            <strong className="mn-preview-label">Editing a sent assignment</strong>
            <p>Changes apply to Tries from now on. Finished Tries keep their grades.</p>
          </div>
        </div>
      ) : null}
      <div className="mn-assignment-builder__trainer mn-field">
        <label className="mn-field__label" htmlFor={`${id}-trainer`}>
          Trainer
        </label>
        <select id={`${id}-trainer`} className="mn-select" defaultValue="intervals">
          <option value="intervals">Intervals</option>
          <option value="signatures">Key and time signatures</option>
          <option value="tenor">Tenor clef</option>
          <option value="terms">Terms and signs</option>
        </select>
      </div>
      <div className="mn-assignment-builder__level" aria-invalid={invalid ? 'true' : undefined}>
        <LevelPicker name={`${id}-level`} options={invalid ? INTERVAL_LEVELS.map((level) => ({ ...level, state: level.state === 'current' ? undefined : level.state })) : INTERVAL_LEVELS} />
        {invalid ? (
          <p className="mn-field__error">
            <Icon name="close" /> Choose at least one Level or a custom set.
          </p>
        ) : null}
      </div>
      <fieldset className="mn-assignment-builder__settings">
        <legend className="mn-field__label">Settings</legend>
        <CountStepper label="Tries required" unit={['Try', 'Tries']} min={1} max={10} initial={3} onChange={setTries} />
        <div className="mn-field">
          <label className="mn-field__label" htmlFor={`${id}-pass`}>
            Pass mark <span className="mn-preview-caption">(optional)</span>
          </label>
          <select id={`${id}-pass`} className="mn-select" defaultValue="B">
            <option value="">No pass mark</option>
            <option value="A">At least grade A</option>
            <option value="B">At least grade B</option>
            <option value="C">At least grade C</option>
          </select>
        </div>
        <Switch label="Timing counts toward the grade" />
        <fieldset data-part="routes">
          <legend className="mn-field__label">Input routes allowed</legend>
          {ROUTES.map((route, index) => (
            <label key={route} className="mn-checkbox">
              <input type="checkbox" defaultChecked={index < 3} disabled={index === 0} aria-describedby={index === 0 ? `${id}-buttons-note` : undefined} />
              <span>{route}</span>
            </label>
          ))}
          <p id={`${id}-buttons-note`} className="mn-field__hint">
            Buttons are always allowed.
          </p>
        </fieldset>
      </fieldset>
      <fieldset className="mn-assignment-builder__recipients">
        <legend className="mn-field__label">For</legend>
        <label className="mn-radio">
          <input type="radio" name={`${id}-for`} checked={whole} onChange={() => setWhole(true)} />
          <span>Whole class (14 students)</span>
        </label>
        <label className="mn-radio">
          <input type="radio" name={`${id}-for`} checked={!whole} onChange={() => setWhole(false)} />
          <span>Chosen students</span>
        </label>
        {!whole ? (
          <button type="button" className="mn-button mn-button--secondary" data-size="sm">
            Choose students (3 chosen)
          </button>
        ) : null}
      </fieldset>
      <div className="mn-assignment-builder__due mn-field">
        <label className="mn-field__label" htmlFor={`${id}-due`}>
          Due date <span className="mn-preview-caption">(optional)</span>
        </label>
        <p id={`${id}-due-hint`} className="mn-field__hint">
          Students can still practise after the date.
        </p>
        <input id={`${id}-due`} className="mn-input" type="date" defaultValue="2026-11-21" aria-describedby={`${id}-due-hint`} />
      </div>
      {preview ? (
        <div data-part="preview">
          <p className="mn-field__label">Example Question from Level 2 (example Question)</p>
          {preview}
        </div>
      ) : null}
      <div className="mn-tray mn-assignment-builder__summary" data-sticky={docked ? 'true' : undefined}>
        <p className="mn-tray__label" aria-live="polite">
          {summary}
        </p>
        <div className="mn-tray__actions mn-assignment-builder__actions">
          <button type="button" className="mn-button mn-button--secondary" onClick={() => setState('editing')}>
            Save draft
          </button>
          <button type="submit" className="mn-button" aria-busy={state === 'sending' ? 'true' : undefined}>
            <Icon name="arrow-right" className="mn-button__icon" />
            <span>{state === 'sending' ? 'Sending…' : 'Send assignment'}</span>
          </button>
        </div>
      </div>
      {state === 'sent' ? (
        <div className="mn-toast" data-tone="success" role="status">
          <Icon name="check" />
          <span>Assignment sent to {whole ? 14 : 3} students.</span>
          <button type="button" className="mn-button mn-button--ghost" data-size="sm" onClick={() => setState('editing')}>
            <Icon name="undo" className="mn-button__icon" />
            <span>Undo</span>
          </button>
          <button type="button" className="mn-icon-button" data-size="sm" aria-label="Dismiss" onClick={() => setState('editing')}>
            <Icon name="close" />
          </button>
        </div>
      ) : null}
    </form>
  );
}

// ---------- Results table ----------

// The link names itself with its visible words first (grade, Tries, status), then who and what, unseen.
function cellContext(student: Student, column: string) {
  return `, , . Open Attempts`;
}

export function ResultsTable({ state = 'ready' }: { state?: 'ready' | 'empty' | 'loading' | 'error' | 'exporting' }) {
  const id = useId();
  const regionName = useLandmarkName('Results, Class 4B');
  const [sort, setSort] = useState<{ by: 'name' } | { by: 'status'; column: number }>({ by: 'name' });
  const students = [...STUDENTS].sort((a, b) =>
    sort.by === 'name' ? a.name.localeCompare(b.name) : STATUS_ORDER[RESULTS[a.id][sort.column].status] - STATUS_ORDER[RESULTS[b.id][sort.column].status] || a.name.localeCompare(b.name),
  );
  const counts = RESULT_COLUMNS.map((_, column) => {
    const tally: Record<AssignmentStatus, number> = { done: 0, 'in-progress': 0, 'not-started': 0, 'past-due': 0 };
    for (const student of STUDENTS) tally[RESULTS[student.id][column].status] += 1;
    return (['done', 'in-progress', 'not-started', 'past-due'] as AssignmentStatus[])
      .filter((status) => tally[status])
      .map((status) => `${tally[status]} ${STATUS_WORDS[status].toLowerCase()}`)
      .join(' · ');
  });

  return (
    <div className="mn-results-table" aria-busy={state === 'loading' ? 'true' : undefined}>
      <div className="mn-results-table__filter">
        {[
          ['Trainer', ['All Trainers', 'Intervals', 'Key and time signatures', 'Terms and signs']],
          ['Date range', ['This term', 'Last 4 weeks', 'All time']],
          ['Student status', ['Any status', 'Not started', 'In progress', 'Done', 'Past due date']],
        ].map(([label, options], index) => (
          <div key={label as string} className="mn-field">
            <label className="mn-field__label" htmlFor={`${id}-filter-${index}`}>
              {label as string}
            </label>
            <select id={`${id}-filter-${index}`} className="mn-select">
              {(options as string[]).map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </div>
        ))}
        <div className="mn-results-table__export">
          <button type="button" className="mn-button mn-button--secondary" data-size="sm" aria-busy={state === 'exporting' ? 'true' : undefined}>
            <Icon name="arrow-right" className="mn-button__icon" />
            <span>{state === 'exporting' ? 'Preparing CSV…' : 'Download CSV'}</span>
          </button>
          <button type="button" className="mn-button mn-button--ghost" data-size="sm">
            Print
          </button>
        </div>
      </div>
      {state === 'error' ? (
        <div className="mn-alert" data-tone="destructive" role="alert">
          <span className="mn-alert__mark">
            <Icon name="close" />
          </span>
          <div className="mn-alert__body">
            <strong className="mn-preview-label">Results didn&apos;t load.</strong>
            <p>Your students&apos; Attempts are safe. Try again in a moment.</p>
          </div>
        </div>
      ) : state === 'empty' ? (
        <EmptyState
          icon="calendar"
          title="No assignments yet."
          action={
            <a className="mn-button" href="#bp-assignment-builder">
              New assignment
            </a>
          }
        >
          Results appear here once students start an assignment.
        </EmptyState>
      ) : state === 'loading' ? (
        <div className="mn-preview-stack" data-gap="tight">
          <span className="mn-preview-caption" role="status">
            Loading results…
          </span>
          {[0, 1, 2, 3].map((row) => (
            <span key={row} className="mn-skeleton" data-shape="row" />
          ))}
        </div>
      ) : (
        <div className="mn-table__scroll" role="region" aria-label={regionName} tabIndex={0}>
          <table className="mn-table">
            <caption className="mn-visually-hidden">Results for Class 4B by assignment, students in {sort.by === 'name' ? 'name order' : 'status order'} (example data)</caption>
            <thead>
              <tr>
                <th scope="col" aria-sort={sort.by === 'name' ? 'ascending' : undefined}>
                  <button type="button" data-part="sort" onClick={() => setSort({ by: 'name' })}>
                    Student {sort.by === 'name' ? <Icon name="chevron-down" /> : null}
                  </button>
                </th>
                {RESULT_COLUMNS.map((column, index) => (
                  <th key={column} scope="col" aria-sort={sort.by === 'status' && sort.column === index ? 'ascending' : undefined}>
                    <button type="button" data-part="sort" onClick={() => setSort({ by: 'status', column: index })}>
                      {column} {sort.by === 'status' && sort.column === index ? <Icon name="chevron-down" /> : null}
                      <span className="mn-visually-hidden">, sort by status</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <th scope="row">{student.name}</th>
                  {RESULTS[student.id].map((cell, index) => (
                    <td key={index} className="mn-results-table__cell" data-state={cell.status}>
                      <a className="mn-results-table__drill" href="#bp-student-detail">
                        {cell.grade ? <Grade grade={cell.grade} /> : null}
                        <span>
                          {cell.tries} of {cell.of} Tries
                        </span>
                        <span data-part="status">
                          <StatusMark status={cell.status} /> {STATUS_WORDS[cell.status]}
                        </span>
                        <VisuallyHidden>{cellContext(student, RESULT_COLUMNS[index])}</VisuallyHidden>
                      </a>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Status counts</th>
                {counts.map((count, index) => (
                  <td key={index}>{count}</td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
