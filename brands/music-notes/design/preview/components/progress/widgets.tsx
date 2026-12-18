import { useId, type CSSProperties, type ReactNode, type Ref } from 'react';
import { Icon } from '../Icon';
import { Badge, CropMarks, Disclosure, Legend, VisuallyHidden } from '../primitives';
import { Landmark } from '../landmark-scope';
import { ChartMarker, StateShape, type MarkerName } from './shapes';
import { EMBLEMS, type AttemptData, type Grade as GradeLetter, type PracticeDay, type SeriesPoint, type TrainerTileData } from './fixtures';

// Progress widgets (components/progress-widgets.md): server-safe markup over the mn-* classes styled in
// preview/domain/progress.css. State lives on data-state, data-grade and ARIA attributes; inner parts that the doc
// does not name use data-part, never an invented class.

type Heading = 'h2' | 'h3' | 'h4';

export function Emblem({ id, size }: { id: keyof typeof EMBLEMS; size?: 'lg' }) {
  return (
    <span data-part="emblem" data-size={size} aria-hidden="true">
      {EMBLEMS[id]}
    </span>
  );
}

// ---------- Grade ----------

export function Grade({ grade, size = 'md' }: { grade: GradeLetter; size?: 'xl' | 'md' }) {
  return (
    <span className="mn-grade" data-grade={grade} data-size={size}>
      <span data-part="word">Grade</span> <span data-part="letter">{grade}</span>
    </span>
  );
}

// ---------- Trainer tile ----------

export function TrainerTile({ trainer, href = '#bp-trainer-start', headingLevel = 'h3' }: { trainer: TrainerTileData; href?: string; headingLevel?: Heading }) {
  const H = headingLevel;
  return (
    <article className="mn-card mn-trainer-tile" data-state={trainer.assigned ? 'assigned' : undefined}>
      {trainer.lastUsed ? <CropMarks /> : null}
      <span className="mn-trainer-tile__emblem" aria-hidden="true">
        {EMBLEMS[trainer.id]}
      </span>
      <H className="mn-trainer-tile__name">
        <a href={href}>{trainer.name}</a>
      </H>
      <p className="mn-trainer-tile__summary">
        {trainer.lastUsed ? <VisuallyHidden>Last used. </VisuallyHidden> : null}
        {trainer.summary}
      </p>
      <p className="mn-trainer-tile__action">
        {trainer.assigned ? (
          <Badge tone="info" icon="calendar">
            {trainer.assigned}
          </Badge>
        ) : (
          <>
            {trainer.action} <Icon name="arrow-right" />
          </>
        )}
      </p>
    </article>
  );
}

export function TileGrid({ trainers, headingLevel }: { trainers: TrainerTileData[]; headingLevel?: Heading }) {
  return (
    <ul className="mn-tile-grid">
      {trainers.map((trainer) => (
        <li key={trainer.id}>
          <TrainerTile trainer={trainer} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  );
}

// ---------- Try progress ----------

export function TryProgress({ current, total, elapsed, timedLeft }: { current: number; total: number; elapsed?: string; timedLeft?: string }) {
  const valueText = `Question ${current} of ${total}`;
  return (
    <div className="mn-try-progress">
      <p className="mn-try-progress__count" aria-live="polite">
        {timedLeft ? (
          <>
            <span data-part="number">{timedLeft}</span> left
          </>
        ) : (
          <>
            Question <span data-part="number">{current}</span> of {total}
          </>
        )}
      </p>
      <div className="mn-try-progress__track" role="progressbar" aria-label="Try progress" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current} aria-valuetext={valueText}>
        {Array.from({ length: total }, (_, index) => {
          const step = index + 1;
          const state = step < current ? 'done' : step === current ? 'current' : 'upcoming';
          return <span key={step} className="mn-try-progress__step" data-state={state} aria-current={state === 'current' ? 'step' : undefined} />;
        })}
      </div>
      {elapsed ? (
        <p className="mn-try-progress__timer">
          <span data-part="number">{elapsed}</span> elapsed
        </p>
      ) : null}
    </div>
  );
}

// ---------- Milestone ----------

export function Milestone({ emblem, title, fact, headingLevel = 'h3' }: { emblem: keyof typeof EMBLEMS; title: string; fact: string; headingLevel?: Heading }) {
  const H = headingLevel;
  return (
    <Landmark as="section" className="mn-milestone" role="status" name={title}>
      <CropMarks />
      <span className="mn-milestone__emblem" aria-hidden="true">
        {EMBLEMS[emblem]}
      </span>
      <H className="mn-milestone__title">{title}</H>
      <p className="mn-milestone__fact">{fact}</p>
      <button type="button" className="mn-button mn-button--secondary mn-milestone__dismiss">
        Continue
      </button>
    </Landmark>
  );
}

// ---------- Try result ----------

export type WrongQuestion = { id: string; plate: ReactNode; yours: string; right: string };

export function TryResult({
  state = 'finished',
  title,
  grade,
  right,
  of,
  answered,
  time,
  pace,
  best,
  rule,
  stepUp,
  breakdown,
  wrong = [],
  milestone,
  juniorFact,
  breakdownOpen = true,
  headingLevel = 'h3',
  links = {},
  onTryAgain,
  headingRef,
}: {
  state?: 'finished' | 'stopped' | 'saving' | 'saved-offline';
  title: string;
  grade?: GradeLetter;
  right: number;
  of: number;
  answered?: number;
  time: string;
  pace?: string;
  best: string;
  rule: string;
  stepUp?: string;
  breakdown: { name: string; right: number; asked: number }[];
  wrong?: WrongQuestion[];
  milestone?: ReactNode;
  juniorFact?: string;
  breakdownOpen?: boolean;
  headingLevel?: Heading;
  /** Where the actions go; the blueprint anchors by default. */
  links?: Partial<Record<'tryAgain' | 'level' | 'review' | 'home', string>>;
  /** A live Try restarts in place: "Try again" becomes a button. */
  onTryAgain?: () => void;
  /** The grade heading, so the screen can move focus to it when the result appears. */
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const H = headingLevel;
  const id = useId();
  const stopped = state === 'stopped';
  return (
    <div className="mn-try-result" data-state={state} aria-busy={state === 'saving' ? 'true' : undefined}>
      {milestone}
      <p className="mn-preview-caption" role="status">
        {state === 'stopped' ? `Stopped after ${answered ?? right} Questions. Saved in History.` : null}
        {state === 'saving' ? 'Saving your Attempt…' : null}
        {state === 'saved-offline' ? 'Saved on this device. It will sync later.' : null}
        {state === 'finished' ? `${title}: ${grade ? `grade ${grade}, ` : ''}${right} of ${of} right.` : null}
      </p>
      <div className="mn-card mn-try-result__grade">
        <CropMarks />
        <H id={`${id}-grade`} ref={headingRef} tabIndex={-1}>
          {grade ? <Grade grade={grade} size="xl" /> : <span data-part="no-grade">No grade: fewer than half were answered</span>}
        </H>
        <div data-part="figures">
          <p className="mn-try-result__score">
            <span data-part="number">{right}</span> of {of} {stopped ? 'right so far' : 'right'}
          </p>
          <p className="mn-try-result__time">
            Time <span data-part="number">{time}</span>
            {pace ? <span data-part="pace">, {pace}</span> : null}
          </p>
        </div>
        {juniorFact ? <p data-part="junior-fact">{juniorFact}</p> : null}
      </div>
      <p className="mn-try-result__best">
        <Icon name="history" /> {best}
      </p>
      {stepUp ? (
        <p className="mn-try-result__step-up">
          <Icon name="arrow-right" /> {stepUp}
        </p>
      ) : null}
      <div className="mn-try-result__explain">
        <Disclosure summary="How the grade is worked out">
          <p>{rule}</p>
        </Disclosure>
      </div>
      <details className="mn-disclosure mn-try-result__breakdown" open={breakdownOpen}>
        <summary>
          <Icon name="chevron-right" />
          Breakdown by Interval name
        </summary>
        <div>
          <table className="mn-table">
            <caption className="mn-visually-hidden">Right answers by Interval name in this Try (example data)</caption>
            <thead>
              <tr>
                <th scope="col">Interval name</th>
                <th scope="col" data-numeric="true">
                  Right (of asked)
                </th>
              </tr>
            </thead>
            <tbody>
              {breakdown.map((row) => (
                <tr key={row.name}>
                  <th scope="row">{row.name}</th>
                  <td data-numeric="true">
                    {row.right} of {row.asked}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {wrong.length ? (
            <ul data-part="wrong" aria-label="Questions to look at again">
              {wrong.map((question) => (
                <li key={question.id}>
                  {question.plate}
                  <p>
                    <span data-part="yours">
                      <Icon name="close" /> Your answer: {question.yours}
                    </span>
                    <span data-part="right">
                      <Icon name="check" /> Right answer: {question.right}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </details>
      <div className="mn-try-result__actions">
        {onTryAgain ? (
          <button type="button" className="mn-button" data-size="lg" onClick={onTryAgain}>
            <Icon name="replay" className="mn-button__icon" />
            <span>Try again</span>
            <kbd className="mn-kbd">Enter</kbd>
          </button>
        ) : (
          <a className="mn-button" data-size="lg" href={links.tryAgain ?? '#bp-question'}>
            <Icon name="replay" className="mn-button__icon" />
            <span>Try again</span>
            <kbd className="mn-kbd">Enter</kbd>
          </a>
        )}
        <a className="mn-button mn-button--secondary" href={links.level ?? '#bp-trainer-start'}>
          <span>Choose another Level</span>
        </a>
        {/* "Review mistakes" opens the saved Attempt, so it joins the actions once the save lands; the rest never wait on it. */}
        {state === 'saving' ? null : (
          <a className="mn-button mn-button--secondary" href={links.review ?? '#bp-feedback'}>
            <span>Review mistakes</span>
          </a>
        )}
        <a className="mn-button mn-button--ghost" href={links.home ?? '#bp-home'}>
          <Icon name="home" className="mn-button__icon" />
          <span>Home</span>
        </a>
      </div>
    </div>
  );
}

// ---------- Attempt row ----------

export function AttemptRow({ attempt, emblem = 'intervals', href = '#bp-try-result' }: { attempt: AttemptData; emblem?: keyof typeof EMBLEMS; href?: string }) {
  return (
    <li className="mn-list-row mn-attempt-row">
      <span className="mn-list-row__lead">
        <Emblem id={emblem} />
      </span>
      <span className="mn-list-row__text">
        <a className="mn-attempt-row__trainer" href={href}>
          {attempt.trainer}
        </a>
        <span className="mn-list-row__meta">
          <span className="mn-attempt-row__level">{attempt.level}</span> · <time className="mn-attempt-row__date">{attempt.date}</time>
        </span>
      </span>
      <span className="mn-list-row__trail">
        <span className="mn-attempt-row__result">
          {attempt.grade ? <Grade grade={attempt.grade} /> : null}
          <span>{attempt.right}</span>
        </span>
        {attempt.status ? (
          <span className="mn-badge mn-attempt-row__status" data-tone={attempt.status.tone}>
            <Icon name={attempt.status.tone === 'info' ? 'calendar' : 'pause'} /> {attempt.status.text}
          </span>
        ) : null}
      </span>
    </li>
  );
}

export function AttemptList({ attempts, emblems }: { attempts: AttemptData[]; emblems?: (keyof typeof EMBLEMS)[] }) {
  return (
    <ul data-part="rows" className="mn-preview-stack" data-gap="tight">
      {attempts.map((attempt, index) => (
        <AttemptRow key={attempt.id} attempt={attempt} emblem={emblems?.[index] ?? (attempt.trainer.startsWith('Key') ? 'signatures' : attempt.trainer.startsWith('Tenor') ? 'tenor-clef' : 'intervals')} />
      ))}
    </ul>
  );
}

// ---------- Practice week ----------

function dayPhrase(day: PracticeDay) {
  const practised = day.state === 'practised' ? `practised ${day.minutes} minutes` : day.state === 'rest' ? 'rest day' : 'not yet';
  return `${day.day} ${day.date}${day.today || day.state === 'today' ? ', today' : ''}, ${practised}`;
}

export function PracticeWeek({
  days,
  summary,
  goal,
  title = 'This week',
  headingLevel = 'h3',
  readOnly,
}: {
  days: PracticeDay[];
  summary: string;
  goal?: string;
  title?: string;
  headingLevel?: Heading;
  readOnly?: boolean;
}) {
  const H = headingLevel;
  const id = useId();
  return (
    <Landmark as="section" className="mn-practice-week" name={title} headingId={id} data-readonly={readOnly ? 'true' : undefined}>
      <H id={id} data-part="title">
        {title}
      </H>
      <ol aria-label={`Practice days, ${title.toLowerCase()}`}>
        {days.map((day) => (
          <li key={day.day} className="mn-practice-week__day" data-state={day.state} aria-current={day.today || day.state === 'today' ? 'date' : undefined}>
            <span className="mn-visually-hidden">{dayPhrase(day)}</span>
            <span data-part="initial" aria-hidden="true">
              {day.initial}
            </span>
            <span data-part="date" aria-hidden="true">
              {day.date}
            </span>
            <span data-part="mark" aria-hidden="true">
              {day.state === 'practised' ? <StateShape shape="filled-check" /> : day.state === 'rest' ? <StateShape shape="dash" /> : <StateShape shape="outline" />}
            </span>
            <span data-part="minutes" aria-hidden="true">
              {day.state === 'practised' ? `${day.minutes} min` : day.state === 'rest' ? 'Rest day' : day.state === 'today' ? 'Today' : ''}
            </span>
          </li>
        ))}
      </ol>
      <p className="mn-practice-week__summary">{summary}</p>
      {goal ? (
        <p className="mn-practice-week__goal">
          <Icon name="flag" /> {goal}
        </p>
      ) : null}
    </Landmark>
  );
}

// ---------- Charts ----------

type Series = { name: string; series: 1 | 2 | 3 | 4 | 5; marker: MarkerName; dash?: boolean; points: SeriesPoint[] };

const pos = (x: number, y: number) => ({ '--chart-x': x, '--chart-y': y }) as CSSProperties;

function ChartTable({ caption, columns, rows }: { caption: string; columns: string[]; rows: (string | number)[][] }) {
  return (
    <details className="mn-disclosure mn-chart__table">
      <summary>
        <Icon name="chevron-right" />
        Show data table
      </summary>
      <Landmark as="div" className="mn-table__scroll" role="region" name={caption} tabIndex={0}>
        <table className="mn-table">
          <caption>{caption}</caption>
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={column} scope="col" data-numeric={index ? 'true' : undefined}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={String(row[0])}>
                <th scope="row">{row[0]}</th>
                {row.slice(1).map((cell, index) => (
                  <td key={index} data-numeric="true">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Landmark>
    </details>
  );
}

export function LineChart({
  title,
  finding,
  series,
  min,
  max,
  ticks,
  unit,
  latestLabel,
  headingLevel = 'h3',
}: {
  title: string;
  finding: string;
  series: Series[];
  min: number;
  max: number;
  ticks: number[];
  unit: string;
  latestLabel: (value: number) => string;
  headingLevel?: Heading;
}) {
  const H = headingLevel;
  const labels = series[0].points.map((point) => point.label);
  const x = (index: number) => (labels.length === 1 ? 50 : (index / (labels.length - 1)) * 100);
  const y = (value: number) => 100 - ((value - min) / (max - min)) * 100;
  return (
    <figure className="mn-chart mn-chart--line">
      <figcaption className="mn-chart__finding">
        <H data-part="title">{title}</H>
        <p>{finding}</p>
      </figcaption>
      <div className="mn-chart__plot" role="img" aria-label={`${title}. ${finding}`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {ticks.map((tick) => (
            <line key={tick} className="mn-chart__axis" x1="0" x2="100" y1={y(tick)} y2={y(tick)} data-grid={tick === min ? undefined : 'true'} />
          ))}
          {series.map((line) => (
            <polyline
              key={line.name}
              className="mn-chart__series"
              data-series={line.series}
              data-dash={line.dash ? 'true' : undefined}
              points={line.points.map((point, index) => `${x(index)},${y(point.value)}`).join(' ')}
            />
          ))}
        </svg>
        {ticks.map((tick) => (
          <span key={tick} className="mn-chart__axis" data-axis="y" style={pos(0, y(tick))} aria-hidden="true">
            {tick}
          </span>
        ))}
        {labels.map((label, index) => (
          <span key={label} className="mn-chart__axis" data-axis="x" style={pos(x(index), 100)} aria-hidden="true">
            {label}
          </span>
        ))}
        {series.map((line) =>
          line.points.map((point, index) => (
            <span key={`${line.name}-${point.label}`} className="mn-chart__point" data-series={line.series} style={pos(x(index), y(point.value))} aria-hidden="true">
              <ChartMarker marker={line.marker} />
            </span>
          )),
        )}
        {series.map((line) => {
          const last = line.points[line.points.length - 1];
          return (
            <span key={`${line.name}-label`} className="mn-chart__label" data-series={line.series} style={pos(100, y(last.value))} aria-hidden="true">
              {latestLabel(last.value)}
            </span>
          );
        })}
      </div>
      {series.length > 1 ? <Legend items={series.map((line) => ({ label: line.name, series: line.series, marker: line.marker, dash: line.dash }))} /> : null}
      <ChartTable
        caption={`${title} (example data)`}
        columns={['Date', ...series.map((line) => `${line.name} (${unit})`)]}
        rows={labels.map((label, index) => [label, ...series.map((line) => line.points[index].value)])}
      />
    </figure>
  );
}

export function BarChart({
  title,
  finding,
  points,
  max,
  ticks,
  unit,
  format,
  headingLevel = 'h3',
}: {
  title: string;
  finding: string;
  points: SeriesPoint[];
  max: number;
  ticks: number[];
  unit: string;
  format: (value: number) => string;
  headingLevel?: Heading;
}) {
  const H = headingLevel;
  const band = 100 / points.length;
  const y = (value: number) => 100 - (value / max) * 100;
  return (
    <figure className="mn-chart mn-chart--bar">
      <figcaption className="mn-chart__finding">
        <H data-part="title">{title}</H>
        <p>{finding}</p>
      </figcaption>
      <div className="mn-chart__plot" role="img" aria-label={`${title}. ${finding}`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {ticks.map((tick) => (
            <line key={tick} className="mn-chart__axis" x1="0" x2="100" y1={y(tick)} y2={y(tick)} data-grid={tick === 0 ? undefined : 'true'} />
          ))}
          <g className="mn-chart__series" data-series="1">
            {points.map((point, index) => (
              <rect key={point.label} className="mn-chart__point" x={index * band + band * 0.2} width={band * 0.6} y={y(point.value)} height={100 - y(point.value)} />
            ))}
          </g>
        </svg>
        {ticks.map((tick) => (
          <span key={tick} className="mn-chart__axis" data-axis="y" style={pos(0, y(tick))} aria-hidden="true">
            {tick}
          </span>
        ))}
        {points.map((point, index) => (
          <span key={point.label} className="mn-chart__axis" data-axis="x" data-wrap="true" style={pos(index * band + band / 2, 100)} aria-hidden="true">
            {point.label}
          </span>
        ))}
        {points.map((point, index) => (
          <span key={`${point.label}-value`} className="mn-chart__label" data-placement="above" style={pos(index * band + band / 2, y(point.value))} aria-hidden="true">
            {format(point.value)}
          </span>
        ))}
      </div>
      <ChartTable caption={`${title} (example data)`} columns={['Interval name', unit]} rows={points.map((point) => [point.label, point.value])} />
    </figure>
  );
}

export function ChartState({ state, title }: { state: 'loading' | 'not-enough' | 'error'; title: string }) {
  return (
    <figure className="mn-chart" aria-busy={state === 'loading' ? 'true' : undefined}>
      <figcaption className="mn-chart__finding">
        <span data-part="title">{title}</span>
        <p role="status">
          {state === 'loading' ? 'Loading Statistics…' : state === 'not-enough' ? 'Finish 2 Tries at this Level to see a trend.' : "We couldn't load this chart. Your Attempts are safe."}
        </p>
      </figcaption>
      {state === 'loading' ? <span className="mn-skeleton" data-shape="chart" /> : null}
      {state === 'error' ? (
        <div className="mn-alert" data-tone="destructive" role="alert">
          <span className="mn-alert__mark">
            <Icon name="close" />
          </span>
          <div className="mn-alert__body">
            <strong className="mn-preview-label">Statistics didn&apos;t load</strong>
            <button type="button" className="mn-button mn-button--secondary" data-size="sm">
              Try again
            </button>
          </div>
        </div>
      ) : null}
    </figure>
  );
}
