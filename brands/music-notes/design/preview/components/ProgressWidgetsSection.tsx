import { Illustrative, Section, StateLabel, SubSection } from './primitives';
import { Staff } from './music/staff';
import { LandmarkScope } from './landmark-scope';
import { ClassSwitcher, AssignmentBuilder, AssignmentList, AssignmentRow, ResultsTable, Roster, ShareCode, StudentSummary } from './progress/teacher';
import { SkillMap } from './progress/skill-map';
import { AttemptList, BarChart, ChartState, Grade, LineChart, Milestone, PracticeWeek, TileGrid, TryProgress, TryResult } from './progress/widgets';
import { LevelPicker } from './progress/level-picker';
import { AttemptComment, AttemptCommentSummary, IntervalsTheoryCard, PracticeLog } from './progress/coverage';
import { ACCURACY_TREND, ASSIGNMENTS, ATTEMPTS, BREAKDOWN, INTERVAL_LEVELS, PRACTICE_WEEK, PRACTICE_WEEK_TODAY_OPEN, SKILL_GROUPS, TIME_BY_NAME, TRAINERS } from './progress/fixtures';

// The "Progress and teacher widgets" section of /design: every widget in components/progress-widgets.md and
// components/teacher-widgets.md with its states. Teacher widgets sit in data-density="compact" regions.

export const PROGRESS_WIDGET_INDEX: { id: string; label: string }[] = [
  { id: 'pw-level-picker', label: 'Level picker' },
  { id: 'pw-trainer-tile', label: 'Trainer tile' },
  { id: 'pw-try-progress', label: 'Try progress' },
  { id: 'pw-grade', label: 'Grade' },
  { id: 'pw-try-result', label: 'Try result' },
  { id: 'pw-attempt-row', label: 'Attempt row' },
  { id: 'pw-practice-week', label: 'Practice week' },
  { id: 'pw-practice-log', label: 'Practice log' },
  { id: 'pw-milestone', label: 'Milestone' },
  { id: 'pw-skill-map', label: 'Skill map' },
  { id: 'pw-theory-card', label: 'Theory card' },
  { id: 'pw-chart', label: 'Chart' },
  { id: 'tw-class-switcher', label: 'Class switcher' },
  { id: 'tw-roster', label: 'Roster' },
  { id: 'tw-student-summary', label: 'Student summary' },
  { id: 'tw-assignment-builder', label: 'Assignment builder' },
  { id: 'tw-assignment-row', label: 'Assignment row' },
  { id: 'tw-share-code', label: 'Share code' },
  { id: 'tw-results-table', label: 'Results table' },
  { id: 'tw-attempt-comment', label: 'Attempt comment' },
];

/** The two wrong Questions of the example Try, as small plates with their marks and ghost notes. */
export const WRONG_QUESTIONS = [
  {
    id: 'q4',
    yours: 'Tone',
    right: '1.5 tones (E♭ to F♯, an augmented 2nd)',
    plate: (
      <Staff
        clef="tenor"
        bars={[{ notes: [{ pitch: 'Eb4', duration: 'quarter' }, { pitch: 'F#4', duration: 'quarter', mark: { result: 'incorrect', label: 'You chose Tone; it is 1.5 tones', short: '1.5' } }], barline: 'final' }]}
        description="Question 4. Tenor clef: E flat on the top line, then F sharp in the space above the staff."
      />
    ),
  },
  {
    id: 'q7',
    yours: 'Semitone',
    right: 'Tone (B to C♯, a major 2nd)',
    plate: (
      <Staff
        clef="bass"
        bars={[{ notes: [{ pitch: 'B2', duration: 'quarter' }, { pitch: 'C3', duration: 'quarter', ghost: 'C#3', mark: { result: 'incorrect', label: 'It was C sharp', short: 'C♯' } }], barline: 'final' }]}
        description="Question 7. Bass clef: B on the second line, then C in the second space."
      />
    ),
  },
];

export const GRADE_RULE = 'A is 9 or 10 right, B is 7 or 8, C is 5 or 6 and D is 4 or fewer. Timing does not count at this Level. This Try: 8 of 10 right, so grade B.';

export function ProgressWidgetsSection() {
  return (
    <Section
      id="progress-widgets"
      title="Progress and teacher widgets"
      lead="A learner compared only with themselves; a teacher's class, never ranked."
    >
      <Illustrative>Illustrative data throughout (example data)</Illustrative>

      <SubSection id="pw-level-picker" title="Level picker" note="A radio group of Level cards. The remembered Level is chosen (heavy boundary and check); a suggestion says so in words; nothing is locked. Arrow keys move within the group.">
        <LevelPicker name="pw-level" options={INTERVAL_LEVELS} />
      </SubSection>

      <SubSection id="pw-trainer-tile" title="Trainer tile" note="The heading link stretches over the tile. Crop marks only on the tile last used; an assigned tile carries the teacher's badge in words.">
        <StateLabel>Last used · assigned · not tried yet</StateLabel>
        <TileGrid trainers={[TRAINERS[0], TRAINERS[1], TRAINERS[3]]} />
      </SubSection>

      <SubSection id="pw-try-progress" title="Try progress" note="Done steps filled, the current step a cyan boundary shape, upcoming steps muted. Steps never show right or wrong during the Try.">
        <div className="mn-preview-stack">
          <StateLabel>Question 3 of 10, timer on</StateLabel>
          <TryProgress current={3} total={10} elapsed="1:12" />
          <StateLabel>Timed Level</StateLabel>
          <TryProgress current={14} total={20} timedLeft="0:42" />
        </div>
      </SubSection>

      <SubSection id="pw-grade" title="Grade" note="One ink for every grade; the word Grade always before the letter. D is Grade D, never red.">
        <div className="mn-preview-row" data-align="end">
          <Grade grade="A" size="xl" />
          <Grade grade="B" size="xl" />
          <Grade grade="C" />
          <Grade grade="D" />
        </div>
      </SubSection>

      <SubSection id="pw-try-result" title="Try result" note="The grade in a crop-marked card, the score and time, your own best, how the grade is worked out, the step-up rule, the breakdown with every wrong Question, and the next actions.">
        <div className="mn-preview-stack" data-gap="loose">
          <StateLabel>Finished</StateLabel>
          <TryResult
            title="Intervals · Level 2"
            grade="B"
            right={8}
            of={10}
            time="2:41"
            pace="about 16 seconds a Question"
            best="Your best at Level 2: A"
            rule={GRADE_RULE}
            stepUp="Step up when 9 of 10 are right in 3 s each. This Try: 8 of 10."
            breakdown={BREAKDOWN}
            wrong={WRONG_QUESTIONS}
          />
          <div className="mn-preview-grid" data-cols="3">
            <div className="mn-preview-stack">
              <StateLabel>Stopped early</StateLabel>
              <TryResult state="stopped" title="Intervals · Level 2" right={3} of={10} answered={4} time="1:05" best="Your best at Level 2: A" rule={GRADE_RULE} breakdown={BREAKDOWN.slice(0, 2)} breakdownOpen={false} />
            </div>
            <div className="mn-preview-stack">
              <StateLabel>Saving</StateLabel>
              <TryResult state="saving" title="Intervals · Level 2" grade="B" right={8} of={10} time="2:41" best="Your best at Level 2: A" rule={GRADE_RULE} breakdown={BREAKDOWN} breakdownOpen={false} />
            </div>
            <div className="mn-preview-stack">
              <StateLabel>Saved offline</StateLabel>
              <TryResult state="saved-offline" title="Intervals · Level 2" grade="B" right={8} of={10} time="2:41" best="Your best at Level 2: A" rule={GRADE_RULE} breakdown={BREAKDOWN} breakdownOpen={false} />
            </div>
          </div>
        </div>
      </SubSection>

      <SubSection id="pw-attempt-row" title="Attempt row" note="Finished and abandoned Attempts listed alike, neutrally. The Trainer name opens the Attempt.">
        <AttemptList attempts={ATTEMPTS} />
      </SubSection>

      <SubSection id="pw-practice-week" title="Practice week" note="Which days had practice this week. A missed day is just empty: no broken chain, no loss copy. Today has the cyan boundary; the rest day shows a dash.">
        <div className="mn-preview-grid" data-cols="2">
          <PracticeWeek days={PRACTICE_WEEK} summary="You practised on 3 days this week, 42 minutes in all." goal="Goal: 4 days a week. 1 more day to go this week." />
          <PracticeWeek days={PRACTICE_WEEK_TODAY_OPEN} title="This week (today not yet)" summary="3 days of practice this week. Nice and steady." />
        </div>
      </SubSection>

      <SubSection id="pw-practice-log" title="Practice log" note="The learner's own record of practice on the instrument. The note beside the form says, every time, that logged practice never changes practice minutes or the practice week. Add an entry, delete one and Undo.">
        <div className="mn-preview-stack" data-gap="loose">
          <StateLabel>Ready (interactive)</StateLabel>
          <LandmarkScope name="Practice log, Ready"><PracticeLog /></LandmarkScope>
          <div className="mn-preview-grid" data-cols="3">
            <div className="mn-preview-stack">
              <StateLabel>Empty</StateLabel>
              <LandmarkScope name="Practice log, Empty"><PracticeLog state="empty" headingLevel="h4" /></LandmarkScope>
            </div>
            <div className="mn-preview-stack">
              <StateLabel>Invalid</StateLabel>
              <LandmarkScope name="Practice log, Invalid"><PracticeLog state="invalid" headingLevel="h4" /></LandmarkScope>
            </div>
            <div className="mn-preview-stack">
              <StateLabel>Saved offline</StateLabel>
              <LandmarkScope name="Practice log, Saved offline"><PracticeLog state="saved-offline" headingLevel="h4" /></LandmarkScope>
            </div>
          </div>
        </div>
      </SubSection>

      <SubSection id="pw-milestone" title="Milestone" note="Rare: a first A at a Level, a Level reached, your own goal met. Inline above the grade, one at a time, never a modal or a sound. The emblem enters once.">
        <Milestone emblem="intervals" title="First A at Level 2" fact="You named all ten Intervals, including the augmented 2nds." />
      </SubSection>

      <SubSection id="pw-skill-map" title="Skill map" note="Groups by skill and exam grade, read in order. Status in words and shapes: outline, half, filled with a check, the highlighter arrow for a review, the cyan boundary for where you are. Never locked.">
        <SkillMap groups={SKILL_GROUPS} label="Skill map example" />
      </SubSection>

      <SubSection id="pw-theory-card" title="Theory card" note="One idea, one small plate, the fact in the caption. Inline on Trainer start in a disclosure (open on the first visit, collapsed after); from a skill-map node in a sheet with a link to the Trainer. The highlighted note carries its ink arrow and label.">
        <div className="mn-preview-stack" data-gap="loose">
          <div className="mn-preview-grid" data-cols="2">
            <div className="mn-preview-stack">
              <StateLabel>Inline, open (first visit)</StateLabel>
              <LandmarkScope name="Theory card, Inline open"><IntervalsTheoryCard headingLevel="h4" /></LandmarkScope>
            </div>
            <div className="mn-preview-stack">
              <StateLabel>Sheet, from a skill-map node</StateLabel>
              <LandmarkScope name="Theory card, Sheet"><IntervalsTheoryCard variant="sheet" headingLevel="h4" /></LandmarkScope>
            </div>
          </div>
          <div className="mn-preview-grid" data-cols="3">
            <div className="mn-preview-stack">
              <StateLabel>Inline, collapsed</StateLabel>
              <LandmarkScope name="Theory card, Inline collapsed"><IntervalsTheoryCard state="collapsed" headingLevel="h4" /></LandmarkScope>
            </div>
            <div className="mn-preview-stack">
              <StateLabel>Plate loading</StateLabel>
              <LandmarkScope name="Theory card, Plate loading"><IntervalsTheoryCard variant="sheet" state="loading" headingLevel="h4" /></LandmarkScope>
            </div>
            <div className="mn-preview-stack">
              <StateLabel>Plate error</StateLabel>
              <LandmarkScope name="Theory card, Plate error"><IntervalsTheoryCard variant="sheet" state="error" headingLevel="h4" /></LandmarkScope>
            </div>
          </div>
        </div>
      </SubSection>

      <SubSection id="pw-chart" title="Chart" note="A finding sentence, a plot with markers, dashes and direct labels, a legend when there are two series, and the same numbers in a table.">
        <div className="mn-preview-stack" data-gap="loose">
          <div className="mn-preview-grid" data-cols="2">
            <LineChart
              title="Intervals: right answers per Try"
              finding="Intervals, Level 2: right answers rose from 6 to 9 of 10 over March (example data)."
              series={ACCURACY_TREND}
              min={0}
              max={10}
              ticks={[0, 5, 10]}
              unit="right of 10"
              latestLabel={(value) => `${value} of 10`}
            />
            <BarChart
              title="Time per Question by Interval name"
              finding="Augmented 2nds take longest, about 6 seconds each (example data)."
              points={TIME_BY_NAME}
              max={8}
              ticks={[0, 4, 8]}
              unit="Seconds per Question"
              format={(value) => `${value} s`}
            />
          </div>
          <div className="mn-preview-grid" data-cols="3">
            <ChartState state="loading" title="Accuracy" />
            <ChartState state="not-enough" title="Accuracy at Level 3" />
            <ChartState state="error" title="Time per Question" />
          </div>
        </div>
      </SubSection>

      <div data-density="compact" className="mn-preview-stack" data-gap="loose">
        <SubSection id="tw-class-switcher" title="Class switcher" note="A menu button in the teacher app bar. Classes are radio items (check and bold on the current class), then New class and Manage classes.">
          <ClassSwitcher />
        </SubSection>

        <SubSection id="tw-roster" title="Roster" note="Sorted by name by default, or by last active or assignment status; never by grade. Filters toggle by status; the row menu names the student.">
          <div className="mn-preview-stack" data-gap="loose">
            <StateLabel>Populated (try the filters)</StateLabel>
            <Roster />
            <div className="mn-preview-grid" data-cols="2">
              <div className="mn-preview-stack">
                <StateLabel>Empty</StateLabel>
                <Roster state="empty" />
              </div>
              <div className="mn-preview-stack">
                <StateLabel>Loading</StateLabel>
                <Roster state="loading" />
              </div>
            </div>
            <StateLabel>Error</StateLabel>
            <Roster state="error" />
          </div>
        </SubSection>

        <SubSection id="tw-student-summary" title="Student summary" note="The head of a student detail page. Compared with the student's own past only; review items carry the highlighter behind the words and an ink arrow.">
          <StudentSummary />
        </SubSection>

        <SubSection id="tw-assignment-builder" title="Assignment builder" note="Trainer, Level or custom set, settings, recipients and due date, with the assignment in one sentence in a docked tray. Sending is busy, sent shows a toast with Undo, failure keeps everything.">
          <div className="mn-preview-stack" data-gap="loose">
            <StateLabel>New</StateLabel>
            <AssignmentBuilder
              docked={false}
              preview={
                <Staff
                  clef="tenor"
                  bars={[{ notes: [{ pitch: 'D4', duration: 'quarter' }, { pitch: 'Eb4', duration: 'quarter' }, { pitch: 'F#4', duration: 'quarter' }], barline: 'final' }]}
                  description="Example Question. Tenor clef: D, E flat, F sharp."
                />
              }
            />
            <div className="mn-preview-grid" data-cols="2">
              <div className="mn-preview-stack">
                <StateLabel>Invalid</StateLabel>
                <LandmarkScope name={`Assignment builder, Invalid`}>
                  <AssignmentBuilder state="invalid" docked={false} />
                </LandmarkScope>
              </div>
              <div className="mn-preview-stack">
                <StateLabel>Failed</StateLabel>
                <LandmarkScope name={`Assignment builder, Failed`}>
                  <AssignmentBuilder state="failed" docked={false} />
                </LandmarkScope>
              </div>
            </div>
            <div className="mn-preview-grid" data-cols="2">
              <div className="mn-preview-stack">
                <StateLabel>Sending</StateLabel>
                <LandmarkScope name={`Assignment builder, Sending`}>
                  <AssignmentBuilder state="sending" docked={false} />
                </LandmarkScope>
              </div>
              <div className="mn-preview-stack">
                <StateLabel>Sent</StateLabel>
                <LandmarkScope name={`Assignment builder, Sent`}>
                  <AssignmentBuilder state="sent" docked={false} />
                </LandmarkScope>
              </div>
            </div>
          </div>
        </SubSection>

        <SubSection id="tw-assignment-row" title="Assignment row" note="Teachers see Draft, Sent, Done and Past due date with progress across students; learners see their own Tries and the due day, never late.">
          <div className="mn-preview-stack">
            <StateLabel>Teacher</StateLabel>
            <AssignmentList />
            <StateLabel>Learner</StateLabel>
            <ul className="mn-preview-stack" data-gap="tight">
              <AssignmentRow assignment={ASSIGNMENTS[0]} audience="learner" />
              <AssignmentRow assignment={ASSIGNMENTS[2]} audience="learner" />
            </ul>
          </div>
        </SubSection>

        <SubSection id="tw-share-code" title="Share code" note="Six letters with no I, L, O, 0 or 1, spaced for reading aloud; Copy says Copied in words.">
          <ShareCode />
        </SubSection>

        <SubSection id="tw-results-table" title="Results table" note="Students in name order, assignments as columns. Each cell holds the best grade, Tries and a status word; column footers count statuses, never a class average.">
          <div className="mn-preview-stack" data-gap="loose">
            <ResultsTable />
            <div className="mn-preview-grid" data-cols="3">
              <div className="mn-preview-stack">
                <StateLabel>Empty</StateLabel>
                <ResultsTable state="empty" />
              </div>
              <div className="mn-preview-stack">
                <StateLabel>Loading</StateLabel>
                <ResultsTable state="loading" />
              </div>
              <div className="mn-preview-stack">
                <StateLabel>Error</StateLabel>
                <ResultsTable state="error" />
              </div>
            </div>
          </div>
        </SubSection>
      </div>

      <SubSection id="tw-attempt-comment" title="Attempt comment" note="The teacher marks one bar (highlight, ink arrow and Bar label) and writes one sentence; the learner sees it on the Attempt and, until opened, on Home. Teacher states are compact; the learner views use learner density.">
        <div className="mn-preview-stack" data-gap="loose">
          <div data-density="compact" className="mn-preview-stack" data-gap="loose">
            <StateLabel>Teacher, editing (interactive: mark a bar, type, Save)</StateLabel>
            <LandmarkScope name="Attempt comment, Editing"><AttemptComment headingLevel="h4" /></LandmarkScope>
            <div className="mn-preview-grid" data-cols="2">
              <div className="mn-preview-stack">
                <StateLabel>Empty</StateLabel>
                <LandmarkScope name="Attempt comment, Empty"><AttemptComment state="empty" headingLevel="h4" /></LandmarkScope>
              </div>
              <div className="mn-preview-stack">
                <StateLabel>Invalid</StateLabel>
                <LandmarkScope name="Attempt comment, Invalid"><AttemptComment state="invalid" headingLevel="h4" /></LandmarkScope>
              </div>
              <div className="mn-preview-stack">
                <StateLabel>Failed</StateLabel>
                <LandmarkScope name="Attempt comment, Failed">
                  <AttemptComment state="failed" headingLevel="h4" />
                </LandmarkScope>
              </div>
              <div className="mn-preview-stack">
                <StateLabel>Saved</StateLabel>
                <LandmarkScope name="Attempt comment, Saved"><AttemptComment state="saved" headingLevel="h4" /></LandmarkScope>
              </div>
            </div>
          </div>
          <div className="mn-preview-grid" data-cols="2">
            <div className="mn-preview-stack">
              <StateLabel>Learner, on the Attempt</StateLabel>
              <LandmarkScope name="Attempt comment, Learner"><AttemptComment mode="view" headingLevel="h4" /></LandmarkScope>
            </div>
            <div className="mn-preview-stack">
              <StateLabel>Learner, on Home: unread, then read</StateLabel>
              <AttemptCommentSummary />
              <AttemptCommentSummary unread={false} />
            </div>
          </div>
        </div>
      </SubSection>
    </Section>
  );
}
