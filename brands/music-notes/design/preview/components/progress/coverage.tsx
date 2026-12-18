'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '../Icon';
import { Alert, Badge, Button, CropMarks, Field, Skeleton, Spinner, describedBy } from '../primitives';
import { Landmark, useLandmarkLabel, useLandmarkName } from '../landmark-scope';
import { Staff, type StaffBar } from '../music/staff';
import { CountStepper } from './teacher';
import { DateField, SearchField, SelectableTable, dateInWords } from '../demos';
import { STATUS_WORDS, STUDENTS } from './fixtures';

// Coverage additions to the progress and teacher widgets: the theory card (G-07), the practice log (G-22) and the
// Attempt comment (G-23). Markup over the mn-* classes in preview/domain/progress.css; state on data-state, data-mode
// and ARIA; inner parts the docs do not name use data-part.

type Heading = 'h2' | 'h3' | 'h4' | 'h5';

// ---------- Theory card ----------

export type TheoryTerm = { term: string; meaning: string };

export type TheoryCardProps = {
  title: string;
  /** Exam grade the skill maps to: "AMEB Grade 2 theory". */
  grade?: string;
  explain: ReactNode;
  plate: ReactNode;
  /** The fact the plate shows, in words. */
  caption: string;
  terms?: TheoryTerm[];
  /** Ear-training skills: the Question playback control. */
  listen?: ReactNode;
  /** Sheet variant: the link to the Trainer start. */
  action?: ReactNode;
  variant?: 'inline' | 'sheet';
  state?: 'open' | 'collapsed' | 'loading' | 'error';
  /** Inline only: the disclosure's summary, "About Intervals". */
  summary?: string;
  headingLevel?: Heading;
};

function TheoryBody({ title, grade, explain, plate, caption, terms, listen, action, state, headingLevel = 'h3', headingId }: TheoryCardProps & { headingId: string }) {
  const H = headingLevel;
  return (
    <>
      <CropMarks />
      <H id={headingId} className="mn-theory-card__title">
        {title}
      </H>
      {grade ? (
        <span className="mn-theory-card__grade">
          <Badge tone="outline" icon="flag">
            {grade}
          </Badge>
        </span>
      ) : null}
      <div className="mn-theory-card__explain">{explain}</div>
      <figure className="mn-theory-card__plate" aria-busy={state === 'loading' ? 'true' : undefined}>
        {state === 'loading' ? (
          <Skeleton label="Loading the example…" shape="staff" />
        ) : state === 'error' ? (
          <div data-part="error" role="status">
            <Icon name="warning" /> <span>The example didn&rsquo;t load.</span>
            <Button variant="secondary" size="sm" icon="replay">
              Try again
            </Button>
          </div>
        ) : (
          plate
        )}
        <figcaption>{caption}</figcaption>
      </figure>
      {listen ? <div className="mn-theory-card__listen">{listen}</div> : null}
      {terms?.length ? (
        <dl className="mn-theory-card__terms">
          {terms.map((item) => (
            <div key={item.term}>
              <dt>{item.term}</dt>
              <dd>{item.meaning}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {action ? <div className="mn-theory-card__actions">{action}</div> : null}
    </>
  );
}

/** Theory card (G-07): inline on Trainer start inside a disclosure, or as the body of a sheet from a skill-map node. */
export function TheoryCard(props: TheoryCardProps) {
  const { variant = 'inline', state = 'open', summary, title } = props;
  const headingId = useId();
  const label = useLandmarkLabel(headingId, title);
  const [open, setOpen] = useState(state !== 'collapsed');
  if (variant === 'sheet') {
    return (
      <section className="mn-theory-card mn-theory-card--sheet" data-state={state === 'collapsed' ? 'open' : state} {...label}>
        <TheoryBody {...props} headingId={headingId} />
      </section>
    );
  }
  return (
    <details className="mn-disclosure" open={open} onToggle={(event) => setOpen((event.currentTarget as HTMLDetailsElement).open)}>
      <summary>
        <Icon name="chevron-right" />
        {summary ?? `About ${title}`}
      </summary>
      <div>
        <section className="mn-theory-card mn-theory-card--inline" data-state={open ? (state === 'collapsed' ? 'open' : state) : 'collapsed'} {...label}>
          <TheoryBody {...props} headingId={headingId} />
        </section>
      </div>
    </details>
  );
}

/** The Intervals theory card used on Trainer start and the skill map. */
export function IntervalsTheoryCard({ variant, state, headingLevel, listen }: { variant?: 'inline' | 'sheet'; state?: TheoryCardProps['state']; headingLevel?: Heading; listen?: ReactNode }) {
  return (
    <TheoryCard
      variant={variant}
      state={state}
      headingLevel={headingLevel}
      listen={listen}
      title="What's an Interval?"
      summary="About Intervals"
      grade="AMEB Grade 2 theory"
      explain={
        <>
          <p>An Interval is the distance between two notes. Count the letter names from the lower note to the higher, both included: E up to C is E, F, G, A, B, C, a 6th.</p>
          <p data-part="more">The Interval size counts semitones; the Interval name joins the quality and the number, so 8 semitones from E to C is a minor 6th.</p>
        </>
      }
      plate={
        <Staff
          clef="treble"
          showNoteNames
          bars={[{ notes: [{ pitch: 'E4', duration: 'half' }, { pitch: 'C5', duration: 'half' }], barline: 'final' }]}
          highlight={{ bar: 0, note: 1, label: '6th' }}
          description="Treble clef: E on the bottom line, then C in the third space."
        />
      }
      caption="E to C is a minor 6th up: six letter names, 8 semitones."
      terms={[
        { term: 'Interval size', meaning: 'How many semitones or tones apart.' },
        { term: 'Interval name', meaning: 'Quality and number: minor 6th.' },
      ]}
      action={
        variant === 'sheet' ? (
          <Button icon="arrow-right" href="#bp-trainer-start">
            Open Intervals
          </Button>
        ) : undefined
      }
    />
  );
}

// ---------- Practice log ----------

/** One logged practice. `date` is ISO (yyyy-mm-dd) and shown in words ("Fri 16 Oct"). */
export type LogEntry = { id: string; date: string; minutes: number; what: string; note?: string };

export const LOG_ENTRIES: LogEntry[] = [
  { id: 'l3', date: '2026-10-16', minutes: 30, what: 'D major scale, Minuet in G', note: 'Slow bow on bar 12.' },
  { id: 'l2', date: '2026-10-14', minutes: 40, what: 'Studies book, page 9' },
  { id: 'l1', date: '2026-10-13', minutes: 25, what: 'Open-string warm-up, Minuet in G' },
];

type LogState = 'empty' | 'ready' | 'editing' | 'adding' | 'invalid' | 'saved' | 'saved-offline';
type LogDraft = { date: string; minutes: number; what: string; note: string };

const LOG_TODAY = '2026-10-17';
/** The visible minutes control: the stepper, or the chosen chip under Junior. */
const MINUTES_FIELD = '.mn-number-stepper__value, [data-part="minutes-chips"] [aria-checked="true"]';

const NOTE_TEXT = "For your own record. Logged practice doesn't change your practice minutes or this week's practice days; those count time in Trainers.";
const NOTE_JUNIOR = "This is just for you. It doesn't change your practice days.";
const JUNIOR_MINUTES = [10, 15, 20, 30];

/** Practice log (G-22): the learner's record of instrument practice outside Trainers. Never feeds practice minutes. */
export function PracticeLog({ state: initial = 'ready', entries: initialEntries = LOG_ENTRIES, headingLevel = 'h3', title = 'Practice log' }: { state?: LogState; entries?: LogEntry[]; headingLevel?: Heading; title?: string }) {
  const H = headingLevel;
  const id = useId();
  const [state, setState] = useState<LogState>(initial);
  const [entries, setEntries] = useState<LogEntry[]>(initial === 'empty' ? [] : initialEntries);
  const [date, setDate] = useState(LOG_TODAY);
  const [minutes, setMinutes] = useState(initial === 'invalid' ? 0 : 20);
  const [what, setWhat] = useState(initial === 'invalid' ? '' : 'Minuet in G, bars 9–16');
  const [note, setNote] = useState('');
  // Edit loads an entry into the same form; Cancel puts back what the form held before (the draft).
  const [editing, setEditing] = useState<{ id: string; draft: LogDraft } | null>(null);
  // Remounts the date field and the stepper, which keep their own value, when Edit or Cancel loads new values.
  const [formKey, setFormKey] = useState(0);
  const [removed, setRemoved] = useState<{ entry: LogEntry; index: number } | null>(null);
  const [done, setDone] = useState<'added' | 'updated' | 'restored' | null>(null);
  // The entry just saved or restored: the practice-log-entry motion pattern (components/motion.json) enters it alone.
  const [newId, setNewId] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const formName = useLandmarkName(editing ? 'Edit practice entry' : 'Add practice to your log');

  const total = entries.reduce((sum, entry) => sum + entry.minutes, 0);
  const minutesError = state === 'invalid' && (minutes < 1 || minutes > 300) ? 'Enter minutes from 1 to 300.' : undefined;
  const whatError = state === 'invalid' && !what.trim() ? 'Say what you practised, for example "D major scale".' : undefined;
  const editedEntry = editing ? entries.find((entry) => entry.id === editing.id) : undefined;

  /** Focus after the next paint, once the DOM shows the new state. */
  function focusLater(selector: string) {
    requestAnimationFrame(() => {
      const root = document.getElementById(`${id}-log`);
      const target = [...(root?.querySelectorAll<HTMLElement>(selector) ?? [])].find((element) => element.offsetParent !== null);
      target?.focus();
    });
  }

  function load(values: LogDraft) {
    setDate(values.date);
    setMinutes(values.minutes);
    setWhat(values.what);
    setNote(values.note);
    setFormKey((key) => key + 1);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (state === 'adding') return;
    setRemoved(null);
    setDone(null);
    if (minutes < 1 || minutes > 300 || !what.trim()) {
      setState('invalid');
      focusLater(minutes < 1 || minutes > 300 ? MINUTES_FIELD : `#${CSS.escape(`${id}-what`)}`);
      return;
    }
    setState('adding');
    const entry: LogEntry = { id: editing?.id ?? `l${Date.now()}`, date, minutes, what: what.trim(), note: note.trim() || undefined };
    const edited = !!editing;
    timer.current = window.setTimeout(() => {
      // Newest first by date; a new entry goes ahead of others on the same day.
      setEntries((list) => [entry, ...list.filter((item) => item.id !== entry.id)].sort((a, b) => b.date.localeCompare(a.date)));
      setNewId(entry.id);
      setDone(edited ? 'updated' : 'added');
      setEditing(null);
      setWhat('');
      setNote('');
      setState('saved');
    }, 700);
  }

  function edit(entry: LogEntry) {
    setRemoved(null);
    setDone(null);
    setEditing({ id: entry.id, draft: editing?.draft ?? { date, minutes, what, note } });
    load({ date: entry.date, minutes: entry.minutes, what: entry.what, note: entry.note ?? '' });
    setState('editing');
    focusLater(MINUTES_FIELD);
  }

  function cancel() {
    if (!editing) return;
    load(editing.draft);
    setEditing(null);
    setState(entries.length === 0 ? 'empty' : 'ready');
    focusLater(`[data-entry="${editing.id}"] [data-action="edit"]`);
  }

  function remove(index: number) {
    const entry = entries[index];
    if (editing?.id === entry.id) {
      load(editing.draft);
      setEditing(null);
    }
    setDone(null);
    setRemoved({ entry, index });
    setEntries((list) => list.filter((_, i) => i !== index));
    setState(entries.length === 1 ? 'empty' : 'ready');
    const next = entries[index + 1] ?? entries[index - 1];
    focusLater(next ? `[data-entry="${next.id}"] [data-action="delete"]` : MINUTES_FIELD);
  }

  function undo() {
    if (!removed) return;
    setEntries((list) => [...list.slice(0, removed.index), removed.entry, ...list.slice(removed.index)]);
    setNewId(removed.entry.id);
    setRemoved(null);
    setDone('restored');
    setState('ready');
    focusLater(`[data-entry="${removed.entry.id}"] [data-action="delete"]`);
  }

  const status = removed ? (
    <>
      Entry deleted.{' '}
      <button type="button" className="mn-button mn-button--ghost" data-size="sm" onClick={undo}>
        <Icon name="undo" className="mn-button__icon" />
        <span>Undo</span>
      </button>
    </>
  ) : done === 'added' ? (
    'Added to your log.'
  ) : done === 'updated' ? (
    'Entry updated.'
  ) : done === 'restored' ? (
    'Entry restored.'
  ) : state === 'saved-offline' ? (
    'Saved on this device. It will sync later.'
  ) : null;

  return (
    <Landmark
      as="section"
      id={`${id}-log`}
      className="mn-practice-log"
      name={title}
      headingId={`${id}-title`}
      data-state={entries.length === 0 && (state === 'ready' || state === 'saved') ? 'empty' : state}
    >
      <H id={`${id}-title`} className="mn-practice-log__title">
        {title}
      </H>
      <p className="mn-practice-log__note">
        <Icon name="info" />
        <span data-part="full">{NOTE_TEXT}</span>
        <span data-part="junior">{NOTE_JUNIOR}</span>
      </p>
      <form
        className="mn-practice-log__form"
        aria-busy={state === 'adding' ? 'true' : undefined}
        onSubmit={submit}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && editing) {
            event.preventDefault();
            cancel();
          }
        }}
        noValidate
        aria-label={formName}
      >
        {editedEntry ? (
          <p data-part="editing">
            <Icon name="edit" /> Editing the entry for {dateInWords(editedEntry.date)}. Save it, or Cancel to leave it as it was.
          </p>
        ) : null}
        <DateField key={`date-${formKey}`} id={`${id}-date`} label="Date" defaultValue={date} onChange={setDate} />
        <div data-part="minutes-stepper">
          <CountStepper key={`minutes-${formKey}`} label="Minutes" unit={['minute', 'minutes']} min={0} max={300} initial={minutes} onChange={setMinutes} error={minutesError} />
        </div>
        <fieldset data-part="minutes-chips" className="mn-preview-stack" data-gap="tight">
          <legend className="mn-field__label">Minutes</legend>
          <div className="mn-chip-group" role="radiogroup" aria-label="Minutes">
            {JUNIOR_MINUTES.map((value) => (
              <button key={value} type="button" role="radio" className="mn-chip" aria-checked={minutes === value} onClick={() => setMinutes(value)}>
                {minutes === value ? <Icon name="check" /> : null}
                <span>{value} min</span>
              </button>
            ))}
          </div>
        </fieldset>
        <Field id={`${id}-what`} label="What you practised" hint="Scales, pieces or studies." error={whatError}>
          <input
            id={`${id}-what`}
            className="mn-input"
            value={what}
            onChange={(event) => setWhat(event.target.value)}
            aria-invalid={whatError ? 'true' : undefined}
            aria-describedby={describedBy(`${id}-what`, { hint: true, error: !!whatError })}
          />
        </Field>
        <Field id={`${id}-note`} label="Note" optional>
          <input id={`${id}-note`} className="mn-input" value={note} onChange={(event) => setNote(event.target.value)} />
        </Field>
        <div data-part="submit">
          <Button type="submit" icon={editing ? 'check' : 'plus'} busy={state === 'adding'}>
            {editing ? 'Save entry' : 'Add to log'}
          </Button>
          {editing ? (
            <button type="button" className="mn-button mn-button--ghost" onClick={cancel}>
              <span>Cancel</span>
            </button>
          ) : null}
        </div>
      </form>
      <p data-part="status" role="status">
        {status}
      </p>
      {entries.length === 0 ? (
        <p data-part="empty">Nothing logged yet. Add the practice you do on your instrument, if you like to keep a record.</p>
      ) : (
        <>
          <ul className="mn-practice-log__entries mn-motion-practice-log-entry" aria-label="Logged practice, newest first">
            {entries.map((entry, index) => (
              <li key={entry.id} className="mn-practice-log__entry" data-entry={entry.id} data-new={entry.id === newId ? 'true' : undefined} data-editing={entry.id === editing?.id ? 'true' : undefined}>
                <time data-part="date" dateTime={entry.date}>
                  {dateInWords(entry.date)}
                </time>
                <span data-part="minutes">
                  <span data-part="number">{entry.minutes}</span> min
                </span>
                <span data-part="what">
                  {entry.what}
                  {entry.note ? <span data-part="detail">{entry.note}</span> : null}
                </span>
                <span data-part="actions">
                  {entry.id === editing?.id ? (
                    <Badge tone="info" icon="edit">
                      Editing
                    </Badge>
                  ) : null}
                  <button type="button" className="mn-icon-button" data-size="sm" data-action="edit" aria-label={`Edit entry, ${dateInWords(entry.date)}`} aria-pressed={entry.id === editing?.id ? 'true' : undefined} onClick={() => edit(entry)}>
                    <Icon name="edit" />
                  </button>
                  <button type="button" className="mn-icon-button" data-size="sm" data-action="delete" aria-label={`Delete entry, ${dateInWords(entry.date)}`} onClick={() => remove(index)}>
                    <Icon name="trash" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          <p className="mn-practice-log__total">
            Logged this week: <span data-part="number">{total}</span> minutes. Not counted in practice minutes.
          </p>
        </>
      )}
    </Landmark>
  );
}

// ---------- Attempt comment ----------

export const COMMENT_BARS: StaffBar[] = [
  { notes: [{ pitch: 'D4', duration: 'quarter' }, { pitch: 'Eb4', duration: 'quarter' }, { pitch: 'F#4', duration: 'half' }] },
  { notes: [{ pitch: 'G4', duration: 'quarter' }, { pitch: 'F#4', duration: 'quarter' }, { pitch: 'Eb4', duration: 'half' }], barline: 'final' },
];
export const COMMENT_DESCRIPTION = 'Tenor clef, two bars. Bar 1: D, E flat, F sharp. Bar 2: G, F sharp, E flat.';
export const COMMENT_TEXT = "Bar 2: count the semitones from F♯ down to E♭ before you choose; it's 1.5 tones, an augmented 2nd.";

type CommentState = 'empty' | 'editing' | 'invalid' | 'saving' | 'saved' | 'failed';
const LIMIT = 280;

/** Attempt comment (G-23): a teacher marks one bar of an Attempt and writes one sentence the learner sees. */
export function AttemptComment({
  mode = 'edit',
  state: initial = 'editing',
  student = 'Maya',
  author = 'Ms Rivera',
  when = 'Tue 14 Oct',
  bars = COMMENT_BARS,
  description = COMMENT_DESCRIPTION,
  bar: initialBar = 1,
  text: initialText = COMMENT_TEXT,
  headingLevel = 'h3',
}: {
  mode?: 'edit' | 'view';
  state?: CommentState;
  student?: string;
  author?: string;
  when?: string;
  bars?: StaffBar[];
  description?: string;
  /** The marked bar, 0-based; null for no bar. */
  bar?: number | null;
  text?: string;
  headingLevel?: Heading;
}) {
  const H = headingLevel;
  const id = useId();
  const [state, setState] = useState<CommentState>(initial);
  const label = useLandmarkLabel(`${id}-title`, mode === 'view' ? 'Your teacher\u2019s comment' : `Comment for ${student}`);
  const [bar, setBar] = useState<number | null>(initial === 'empty' ? null : initialBar);
  const [text, setText] = useState(initial === 'empty' ? '' : initial === 'invalid' ? '' : initialText);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const view = mode === 'view' || state === 'saved';
  const options: (number | null)[] = [...bars.map((_, index) => index), null];
  const left = LIMIT - text.length;
  const error = state === 'invalid' ? `Write a comment of up to ${LIMIT} characters.` : undefined;
  const plate = (
    <figure className="mn-attempt-comment__plate">
      <Staff clef="tenor" bars={bars} highlight={bar === null ? undefined : { bar, label: `Bar ${bar + 1}` }} description={`${description}${bar === null ? '' : ` Bar ${bar + 1} is marked by the teacher.`}`} />
    </figure>
  );

  function save() {
    if (!text.trim() || text.length > LIMIT) {
      setState('invalid');
      return;
    }
    setState('saving');
    timer.current = window.setTimeout(() => setState('saved'), 700);
  }

  function onChipKey(event: KeyboardEvent, index: number) {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + options.length) % options.length;
    setBar(options[next]);
    chipRefs.current[next]?.focus();
  }

  if (view) {
    return (
      <section className="mn-attempt-comment" data-mode="view" data-state={mode === 'view' ? 'read' : 'saved'} {...label}>
        <H id={`${id}-title`} data-part="title">
          {mode === 'view' ? 'Your teacher\u2019s comment' : `Comment for ${student}`}
        </H>
        {plate}
        <blockquote className="mn-attempt-comment__text">
          <p>{text}</p>
        </blockquote>
        <p className="mn-attempt-comment__author">
          {author} · <time>{when}</time>
        </p>
        {mode === 'edit' ? (
          <>
            <p data-part="status" role="status">
              <Icon name="check" /> Comment saved. {student} will see it on this Attempt and on her Home.
            </p>
            <div className="mn-attempt-comment__actions">
              <button type="button" className="mn-button mn-button--secondary" onClick={() => setState('editing')}>
                <Icon name="edit" className="mn-button__icon" />
                <span>Edit comment</span>
              </button>
            </div>
          </>
        ) : null}
      </section>
    );
  }

  return (
    <section className="mn-attempt-comment" data-mode="edit" data-state={state} {...label} aria-busy={state === 'saving' ? 'true' : undefined}>
      <H id={`${id}-title`} data-part="title">
        Comment for {student}
      </H>
      {state === 'failed' ? (
        <Alert tone="destructive" role="alert" title="The comment wasn’t saved.">
          Your words are still here. Try again.
        </Alert>
      ) : null}
      {state === 'empty' ? <p data-part="empty">No comment yet. Mark a bar, then write one sentence.</p> : null}
      {plate}
      <div className="mn-attempt-comment__bar">
        <span id={`${id}-bar`} className="mn-field__label">
          Mark a bar
        </span>
        <div className="mn-chip-group" role="radiogroup" aria-labelledby={`${id}-bar`}>
          {options.map((option, index) => {
            const checked = option === bar;
            return (
              <button
                key={option ?? 'none'}
                ref={(node) => {
                  chipRefs.current[index] = node;
                }}
                type="button"
                role="radio"
                className="mn-chip"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => setBar(option)}
                onKeyDown={(event) => onChipKey(event, index)}
              >
                {checked ? <Icon name="check" /> : null}
                <span>{option === null ? 'No bar' : `Bar ${option + 1}`}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="mn-attempt-comment__text">
        <Field id={`${id}-text`} label="Comment" hint={`One sentence for ${student}: the musical fact and what to do.`} error={error}>
          <textarea
            id={`${id}-text`}
            className="mn-textarea"
            rows={3}
            value={text}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={[describedBy(`${id}-text`, { hint: true, error: !!error }), `${id}-count`].filter(Boolean).join(' ')}
            onChange={(event) => {
              setText(event.target.value);
              if (state !== 'editing') setState('editing');
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                save();
              }
            }}
          />
        </Field>
        <p id={`${id}-count`} data-part="count" data-over={left < 0 ? 'true' : undefined} aria-live="polite">
          {left >= 0 ? `${left} characters left` : `${-left} characters too many`}
        </p>
      </div>
      <p className="mn-attempt-comment__author">
        {author} · <time>{when}</time>
      </p>
      <div className="mn-attempt-comment__actions">
        <button type="button" className="mn-button" aria-busy={state === 'saving' ? 'true' : undefined} onClick={save}>
          {state === 'saving' ? <Spinner>Save comment</Spinner> : <span>Save comment</span>}
        </button>
        {state !== 'empty' ? (
          <button
            type="button"
            className="mn-button mn-button--ghost"
            onClick={() => {
              setText('');
              setBar(null);
              setState('empty');
            }}
          >
            <Icon name="trash" className="mn-button__icon" />
            <span>Delete comment</span>
          </button>
        ) : null}
      </div>
    </section>
  );
}

/** The learner's one-line summary of a new comment, on Home and the assignment detail. */
export function AttemptCommentSummary({ trainer = 'Intervals, Level 2', bar = 2, text = COMMENT_TEXT, unread = true, href = '#bp-try-result', author = 'Ms Rivera' }: { trainer?: string; bar?: number; text?: string; unread?: boolean; href?: string; author?: string }) {
  const short = text.length > 64 ? `${text.slice(0, 61).trimEnd()}…` : text;
  return (
    <div className="mn-attempt-comment mn-attempt-comment--summary" data-mode="view" data-state={unread ? 'unread' : 'read'}>
      {unread ? (
        <Badge tone="info" icon="edit">
          New comment
        </Badge>
      ) : null}
      <p data-part="line">
        {author} commented on {trainer}, bar {bar}: <q className="mn-attempt-comment__text">{short}</q>
      </p>
      <a className="mn-link" href={href}>
        See it on the Attempt <Icon name="arrow-right" />
      </a>
    </div>
  );
}

// ---------- Students directory (P-04 blueprint): search filters the selectable table ----------

const STATUS_TONE = { done: 'success', 'past-due': 'warning', 'in-progress': 'info', 'not-started': 'outline' } as const;
const STATUS_ICON = { done: 'check', 'past-due': 'calendar', 'in-progress': 'clock', 'not-started': 'clock' } as const;

/** The teacher's Students page body: search with a live count over the selectable table it filters. */
export function StudentsDirectory({ classFilter }: { classFilter?: ReactNode }) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const students = needle ? STUDENTS.filter((student) => student.name.toLowerCase().includes(needle)) : STUDENTS;
  return (
    <>
      <SearchField label="Search students" items={STUDENTS.map((student) => student.name)} noun={['student', 'students']} showList={false} count={students.length} onQueryChange={setQuery} />
      {classFilter}
      {students.length ? (
        <SelectableTable
          caption="Students, by name (example data)"
          columns={['Student', 'Classes', 'Last practised', 'Current assignment']}
          rows={students.map((student, index) => ({
            id: student.id,
            name: student.name,
            cells: [
              index % 2 ? 'Class 4B' : 'Class 4B, Thursday cello group',
              student.lastPractised.replace('Last practised ', ''),
              <Badge key="status" tone={STATUS_TONE[student.status]} icon={STATUS_ICON[student.status]}>
                {STATUS_WORDS[student.status]}
              </Badge>,
            ],
          }))}
        />
      ) : null}
    </>
  );
}
