import { CORE_INDEX } from '../fixtures';
import {
  AccountMenu,
  Banner,
  BusyButtonDemo,
  ChipRadioGroup,
  ChipToggleGroup,
  Combobox,
  DateField,
  DateRangeField,
  DeleteDialogDemo,
  ErrorSummary,
  ErrorSummaryFormDemo,
  GrownUpGate,
  PrintButton,
  RadioGroup,
  RangePicker,
  SearchField,
  SelectableTable,
  RenameDialogDemo,
  RowOverflowMenu,
  SheetDemo,
  StaffSizeSlider,
  Switch,
  Tabs,
  TempoStepper,
  ToastDemo,
  Toggletip,
  ToggleButtonDemo,
  TooltipButton,
  VolumeSlider,
} from './demos';
import { Icon } from './Icon';
import { Landmark } from './landmark-scope';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CropMarks,
  Disclosure,
  Divider,
  EmptyState,
  Field,
  Footer,
  IconButton,
  Illustrative,
  Kbd,
  Legend,
  ListRow,
  Numeral,
  Panel,
  PrintHeader,
  Progress,
  Section,
  Shelf,
  Skeleton,
  Spinner,
  Stat,
  StateLabel,
  SubSection,
  Tray,
  VisuallyHidden,
} from './primitives';

// Every component of the five core docs (containers-and-primitives, inputs, navigation-and-chrome, overlays,
// data-display) with its states. Fixture names and numbers are illustrative.

const id = (key: string) => CORE_INDEX.find((entry) => entry.id === key)!;

const CLEF_GLYPHS = { Treble: '\uE050', Bass: '\uE062', Alto: '\uE05C', Tenor: '\uE05C' };

export function CoreComponentsSection() {
  return (
    <Section
      id="core-components"
      title="Core components"
      lead="The quiet frame around the music: the plate stays the loudest thing on screen."
    >
      <Containers />
      <Actions />
      <Feedback />
      <Inputs />
      <Navigation />
      <Overlays />
      <DataDisplay />
    </Section>
  );
}

function Containers() {
  const entry = id('cc-containers');
  return (
    <SubSection id={entry.id} title={entry.label} note="Panel for the workspace, cards for objects, shelves for collections, trays for temporary tools. Crop marks frame at most one container per region.">
      <div className="mn-preview-grid" data-cols="3">
        <div className="mn-preview-stack" data-gap="tight">
          <StateLabel>Card, default</StateLabel>
          <Card title="Intervals" meta="Level 2 · last Try on Tuesday" actions={<Button variant="secondary" size="sm">Change Level</Button>}>
            <p>Name the size of each Interval, from a semitone to an octave.</p>
          </Card>
        </div>
        <div className="mn-preview-stack" data-gap="tight">
          <StateLabel>Card, selected (aria-current)</StateLabel>
          <Card title="Key signatures" meta="Level 1 · major Keys to four sharps" current>
            <p>Heavy ink boundary and a check: chosen, not “where you are”.</p>
          </Card>
        </div>
        <div className="mn-preview-stack" data-gap="tight">
          <StateLabel>Card with crop marks (a result)</StateLabel>
          <Card title="Try result" meta="Intervals · Level 2" cropped badge={<Illustrative />}>
            <p className="mn-preview-row" data-align="baseline">
              <Numeral value="B" size="lg" /> <span>Grade B. 8 of 10 right in 3 min 40 s.</span>
            </p>
          </Card>
        </div>
      </div>
      <div className="mn-preview-grid" data-cols="2">
        <Panel
          title="Audio and input"
          description="How you answer, and what you hear."
          toolbar={<IconButton icon="settings" label="More audio settings" />}
          foot={<span className="mn-preview-caption">Changes save as you make them.</span>}
        >
          <div className="mn-preview-stack">
            <Switch label="Count-in before rhythm Questions" defaultOn />
            <Switch label="Play the Question aloud" />
          </div>
        </Panel>
        <div className="mn-preview-stack">
          <Shelf title="Recent Attempts" tools={<Button variant="ghost" size="sm">Show all</Button>}>
            <ul className="mn-shelf__items">
              <li className="mn-card">
                <strong>Intervals · Level 2</strong>
                <span className="mn-preview-caption">Grade B · Tuesday</span>
              </li>
              <li className="mn-card">
                <strong>Rhythm · Level 1</strong>
                <span className="mn-preview-caption">Grade A · Monday</span>
              </li>
            </ul>
          </Shelf>
          <Shelf title="Assignments" busy>
            <Skeleton label="Loading your assignments…" rows={2} />
          </Shelf>
        </div>
      </div>
      <div className="mn-preview-grid" data-cols="2">
        <Shelf title="Students">
          <EmptyState icon="user" title="No students in Class 4B yet" action={<Button variant="secondary">Show class code</Button>}>
            Share the class code so they can join.
          </EmptyState>
        </Shelf>
        <div className="mn-preview-stack">
          <StateLabel>Tray: shortcut hints</StateLabel>
          <Tray label={<span>Keyboard: <Kbd>1</Kbd> <Kbd>2</Kbd> <Kbd>3</Kbd> Interval size, <Kbd>↵</Kbd> Next</span>} actions={<Button variant="ghost" size="sm">Change shortcuts</Button>} />
          <StateLabel>Tray: sticky save bar (elevation-raised)</StateLabel>
          <Tray sticky label="2 unsaved changes" actions={<><Button variant="ghost" size="sm">Discard</Button><Button size="sm">Save settings</Button></>} />
          <StateLabel>Divider, crop marks and register mark</StateLabel>
          <div className="mn-panel">
            <CropMarks />
            <p>A thin rule separates two groups when spacing alone is not enough.</p>
            <Divider />
            <p className="mn-preview-row" data-align="center">
              <svg className="mn-register-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false">
                <circle cx="12" cy="12" r="6" />
                <path d="M12 1.5v21M1.5 12h21" />
              </svg>
              <span>The register mark opens a section; it is never a bullet or a status.</span>
            </p>
          </div>
        </div>
      </div>
      <div className="mn-preview-stack">
        <StateLabel>App banner: page-wide, stays until dismissed, never timed, never during a Try</StateLabel>
        <Banner title="A new version of Music Notes is ready" action={<Button variant="secondary" size="sm">Reload now</Button>}>
          Reload when you finish this page. Nothing you have done is lost.
        </Banner>
        <Banner tone="warning" title="Sync is paused">
          You are offline. Your Tries are kept on this device and sync when you are back online.
        </Banner>
        <Banner tone="destructive" title="We couldn't save your settings" action={<Button variant="secondary" size="sm">Try again</Button>}>
          Your Trainers still work. Settings you change now apply on this device only.
        </Banner>
      </div>
    </SubSection>
  );
}

function Actions() {
  const entry = id('cc-actions');
  return (
    <SubSection id={entry.id} title={entry.label} note="Primary actions are key-black ink, so cyan and yellow stay free for their jobs. Hover underlines the label; press settles by press-scale.">
      <div className="mn-preview-stack" data-gap="loose">
        <div className="mn-preview-row">
          <Button icon="play">Start Try</Button>
          <Button variant="secondary" icon="replay">
            Replay
          </Button>
          <Button variant="ghost">Stop for now</Button>
          <Button variant="destructive" icon="trash">
            Delete assignment
          </Button>
        </div>
        <div className="mn-preview-row" data-align="center">
          <StateLabel>Sizes</StateLabel>
          <Button size="sm" variant="secondary">
            Small
          </Button>
          <Button variant="secondary">Default</Button>
          <Button size="lg" variant="secondary">
            Large
          </Button>
          <Button kbd="↵">Next Question</Button>
        </div>
        <div className="mn-preview-row" data-align="start">
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>Toggle (aria-pressed)</StateLabel>
            <ToggleButtonDemo />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>Busy (aria-busy)</StateLabel>
            <BusyButtonDemo />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>Disabled, with its reason</StateLabel>
            <Button disabledReason="Choose at least one student first." disabledReasonId="cc-disabled-reason">
              Send assignment
            </Button>
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <StateLabel>Icon buttons with tooltips</StateLabel>
            <div className="mn-preview-row">
              <TooltipButton icon="replay" label="Replay the notes" />
              <TooltipButton icon="metronome" label="Metronome settings" />
              <IconButton icon="close" label="Close" size="sm" />
            </div>
          </div>
        </div>
        <p className="mn-preview-measure">
          Links are underlined ink: <a className="mn-link" href="#cc-actions">How grades are worked out</a>, or{' '}
          <a className="mn-link" href="https://www.smufl.org/" rel="noreferrer" target="_blank">
            the SMuFL standard (opens in a new tab)
          </a>
          . Cyan is never a link colour.
        </p>
      </div>
    </SubSection>
  );
}

function Feedback() {
  const entry = id('cc-feedback');
  return (
    <SubSection id={entry.id} title={entry.label} note="What happened, what still works, what to do. Tone is a thick border on every edge plus a mark; a wrong answer is never an alert.">
      <div className="mn-preview-grid" data-cols="2">
        <Alert title="Piano sounds are on">Loaded in 2 seconds. You can turn them off in Audio settings.</Alert>
        <Alert tone="success" title="MIDI keyboard connected">P-45 (example device) is ready. Play any key to check it.</Alert>
        <Alert tone="warning" title="This browser has no Web MIDI" action={<Button variant="secondary" size="sm">Use the on-screen piano</Button>}>
          You can still answer with the on-screen piano or the buttons.
        </Alert>
        <Alert tone="destructive" role="alert" title="We couldn't load piano sounds" action={<Button variant="secondary" size="sm">Try again</Button>}>
          You can still answer with the buttons.
        </Alert>
      </div>
      <div className="mn-preview-row" data-align="center">
        <Spinner>Loading piano sounds…</Spinner>
        <span className="mn-preview-caption">
          Visually hidden text: “85 ms early<VisuallyHidden>, 85 milliseconds early</VisuallyHidden>” reads in full to a screen reader.
        </span>
      </div>
    </SubSection>
  );
}

function Inputs() {
  const entry = id('cc-inputs');
  return (
    <SubSection id={entry.id} title={entry.label} note="Fields for Trainer start, settings, onboarding and the assignment builder. Answers to Questions never use a form input.">
      <div className="mn-preview-grid" data-cols="3">
        <Field id="cc-name" label="Your name" hint="Shown to your teacher.">
          <input id="cc-name" className="mn-input" placeholder="For example, Alex" aria-describedby="cc-name-hint" />
        </Field>
        <Field id="cc-code" label="Class code" error="Enter a class code of 6 letters, for example KXPRMV.">
          <input id="cc-code" className="mn-input" defaultValue="KXP" aria-invalid="true" aria-describedby="cc-code-error" data-type="code" />
        </Field>
        <Field id="cc-share" label="Share code" hint="Read-only: students type this to join.">
          <input id="cc-share" className="mn-input" defaultValue="KXPRMV" readOnly aria-describedby="cc-share-hint" data-type="code" />
        </Field>
        <Field id="cc-disabled" label="Exam board" hint="Set by your teacher for this class.">
          <select id="cc-disabled" className="mn-select" disabled aria-describedby="cc-disabled-hint">
            <option>AMEB</option>
          </select>
        </Field>
        <Field id="cc-instrument" label="Instrument">
          <select id="cc-instrument" className="mn-select" defaultValue="Cello">
            {['Piano', 'Violin', 'Viola', 'Cello', 'Flute', 'Clarinet', 'Trumpet', 'Guitar'].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </Field>
        <Field id="cc-note" label="Note to Maya" optional>
          <textarea id="cc-note" className="mn-textarea" rows={3} defaultValue="Count the letter names first, then the semitones." />
        </Field>
      </div>
      <div className="mn-preview-grid" data-cols="3">
        <ChipRadioGroup label="Clef" options={['Treble', 'Bass', 'Alto', 'Tenor']} defaultValue="Treble" glyphs={CLEF_GLYPHS} />
        <ChipToggleGroup label="Practice days" options={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} defaultValues={['Mon', 'Wed', 'Fri']} />
        <RadioGroup legend="Knob" name="cc-knob" options={['None', 'Junior', 'Stand']} defaultValue="None" />
      </div>
      <div className="mn-preview-grid" data-cols="3">
        <div className="mn-preview-stack">
          <label className="mn-checkbox">
            <input type="checkbox" defaultChecked />
            <span>Send a reminder the day before</span>
          </label>
          <label className="mn-checkbox">
            <input type="checkbox" />
            <span>Show the timer</span>
          </label>
          <label className="mn-checkbox">
            <input type="checkbox" disabled />
            <span>Uniform stems (needs a staff size of medium or larger)</span>
          </label>
          <Switch label="Show note names" defaultOn />
          <Switch label="Count-in" />
        </div>
        <TempoStepper />
        <div className="mn-preview-stack" data-gap="loose">
          <StaffSizeSlider />
          <VolumeSlider />
        </div>
      </div>
      <div className="mn-preview-grid" data-cols="2">
        <div className="mn-preview-stack">
          <StateLabel>Error summary: submit with gaps; focus moves to the summary, each line links to its field</StateLabel>
          <ErrorSummaryFormDemo />
        </div>
        <div className="mn-preview-stack">
          <StateLabel>Error summary, static (sign-in, two errors)</StateLabel>
          <ErrorSummary
            focusOnMount={false}
            errors={[
              { fieldId: 'cc-name', message: 'Enter your name, as your teacher knows you.' },
              { fieldId: 'cc-code', message: 'Enter a class code of 6 letters, for example KXPRMV.' },
            ]}
          />
        </div>
      </div>
      <div className="mn-preview-grid" data-cols="3">
        <DateField id="cc-due" label="Due date" hint="Students see the day and date in words." defaultValue="2027-03-12" prefix="Due" />
        <DateField id="cc-due-empty" label="Due date" defaultValue="" prefix="Due" />
        <DateField id="cc-due-error" label="Due date" defaultValue="2026-12-01" prefix="Due" error="Choose a due date after today, 18 Dec." />
      </div>
      <div className="mn-preview-grid" data-cols="2">
        <DateRangeField legend="Show Attempts between" defaultFrom="2027-03-01" defaultTo="2027-03-14" />
        <DateRangeField legend="Results between (end before start)" defaultFrom="2027-03-14" defaultTo="2027-03-01" />
      </div>
      <div className="mn-preview-grid" data-cols="2">
        <div className="mn-preview-stack">
          <StateLabel>Note range: violin, MIDI connected</StateLabel>
          <RangePicker legend="Your note range (violin)" clef="treble" limits={[55, 100]} initial={[55, 76]} midi="connected" />
        </div>
        <div className="mn-preview-stack">
          <StateLabel>Note range: cello, no Web MIDI in this browser</StateLabel>
          <RangePicker legend="Your note range (cello)" clef="bass" limits={[36, 81]} initial={[36, 57]} midi="unsupported" />
        </div>
      </div>
      <div className="mn-preview-grid" data-cols="2">
        <div className="mn-preview-stack">
          <StateLabel>Search field: type to see the count; try “zz” for no match</StateLabel>
          <SearchField label="Search students in Class 4B" noun={['student', 'students']} placeholder="First name" items={['Maya', 'Jun', 'Priya', 'Tom', 'Leila', 'Noah', 'Sam', 'Alex']} />
        </div>
        <div className="mn-preview-stack">
          <StateLabel>Combobox (APG): type ahead, arrows, Enter, Escape</StateLabel>
          <Combobox label="Instrument" hint="Mic and MIDI answers follow your instrument's transposition." defaultValue="Cello" otherLabel="Other" options={['Piano', 'Violin', 'Cello', 'Guitar', 'Flute', 'Clarinet in B♭', 'Trumpet in B♭', 'Other']} />
          <Combobox label="Student" hint="Start typing a first name." options={['Alex Rivera', 'Jun Park', 'Leila Haddad', 'Maya Chen', 'Noah Byrne', 'Priya Nair', 'Sam Rivera', 'Tom Okafor']} />
          <Combobox label="Class" options={['Class 4B', 'Class 5A', 'Year 6 Strings', 'Grade 3 Theory (Tuesday)', 'Grade 5 Theory (Thursday)']} defaultValue="Class 4B" />
        </div>
      </div>
      <p className="mn-preview-row" data-align="center">
        <StateLabel>Shortcut caps</StateLabel>
        <Kbd>A</Kbd>
        <Kbd>1</Kbd>
        <Kbd>Space</Kbd>
        <Kbd>↵</Kbd>
        <Kbd>←</Kbd>
        <Kbd>→</Kbd>
        <span className="mn-preview-caption">Hidden on touch-only devices.</span>
      </p>
    </SubSection>
  );
}

function Navigation() {
  const entry = id('cc-navigation');
  return (
    <SubSection
      id={entry.id}
      title={entry.label}
      note="Learner pages: app bar, with the bottom nav below lg. During a Try: the Try bar only. Teacher pages: app bar, side nav, compact density."
    >
      <div className="mn-preview-frame">
        <div className="mn-preview-frame__caption">
          <span className="mn-preview-label">Learner page frame: skip link (Tab into the frame to see it), app bar, page head, feedback slot</span>
        </div>
        <div className="mn-preview-frame__body" data-flush="true">
          <a className="mn-skip-link" href="#cc-navigation">
            Skip to main content
          </a>
          <header className="mn-app-bar">
            <a className="mn-app-bar__wordmark" href="#cc-navigation">
              Music Notes
            </a>
            <nav aria-label="Main">
              <ul className="mn-preview-row">
                {['Home', 'History', 'Statistics', 'Skill map'].map((item, index) => (
                  <li key={item}>
                    <a className="mn-link" href="#cc-navigation" aria-current={index === 0 ? 'page' : undefined}>
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mn-app-bar__actions">
              <IconButton icon="settings" label="Settings" />
              <AccountMenu />
            </div>
          </header>
          <div className="mn-page">
            <div className="mn-page__head">
              <svg className="mn-register-mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false">
                <circle cx="12" cy="12" r="6" />
                <path d="M12 1.5v21M1.5 12h21" />
              </svg>
              <h3 className="mn-page__title">Good evening, Alex</h3>
              <Illustrative />
            </div>
            <div className="mn-page__feedback" />
            <div className="mn-page__main">
              <nav className="mn-breadcrumbs" aria-label="Breadcrumb">
                <ol>
                  <li>
                    <a className="mn-link" href="#cc-navigation">
                      Home
                    </a>
                  </li>
                  <li>
                    <a className="mn-link" href="#cc-navigation" aria-current="page">
                      Intervals
                    </a>
                  </li>
                </ol>
              </nav>
              <p>You practised on 3 days this week.</p>
            </div>
          </div>
          <nav className="mn-bottom-nav" aria-label="Main">
            {[
              { label: 'Home', icon: 'home' as const },
              { label: 'History', icon: 'history' as const },
              { label: 'Statistics', icon: 'chart' as const },
              { label: 'Skill map', icon: 'map' as const },
            ].map((item, index) => (
              <a key={item.label} className="mn-bottom-nav__item" href="#cc-navigation" aria-current={index === 0 ? 'page' : undefined}>
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>
      <div className="mn-preview-frame">
        <div className="mn-preview-frame__caption">
          <span className="mn-preview-label">Try bar: the only chrome during a Try</span>
        </div>
        <div className="mn-preview-frame__body" data-flush="true">
          <header className="mn-try-bar" aria-label="Try">
            <span className="mn-try-bar__trainer">Intervals · Level 2</span>
            <span className="mn-try-bar__count" aria-live="polite">
              Question <span className="mn-numeral" data-size="lg">3</span> of 10
            </span>
            <span className="mn-try-bar__status">
              <span className="mn-badge" data-tone="listening">
                <Icon name="midi" /> Listening: MIDI
              </span>
            </span>
            <span className="mn-try-bar__end">
              <Button variant="ghost">Stop for now</Button>
            </span>
          </header>
        </div>
      </div>
      <div className="mn-preview-grid" data-cols="2">
        <div className="mn-preview-frame">
          <div className="mn-preview-frame__caption">
            <span className="mn-preview-label">Side nav (teacher, lg and up)</span>
          </div>
          <div className="mn-preview-frame__body" data-density="compact">
            <nav className="mn-side-nav" aria-label="Teacher">
              {[
                { label: 'Classes', icon: 'user' as const },
                { label: 'Students', icon: 'user' as const },
                { label: 'Assignments', icon: 'calendar' as const },
                { label: 'Results', icon: 'chart' as const },
              ].map((item, index) => (
                <a key={item.label} className="mn-side-nav__item" href="#cc-navigation" aria-current={index === 2 ? 'page' : undefined}>
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                </a>
              ))}
            </nav>
          </div>
        </div>
        <div className="mn-preview-frame">
          <div className="mn-preview-frame__caption">
            <span className="mn-preview-label">Tabs (arrow keys move and select)</span>
          </div>
          <div className="mn-preview-frame__body">
            <Tabs
              label="Statistics views"
              tabs={[
                { id: 'accuracy', label: 'Accuracy', content: <p>Right answers by Interval name over your last 10 Tries (example data).</p> },
                { id: 'time', label: 'Time', content: <p>Seconds per Question, by Level (example data).</p> },
                { id: 'weakest', label: 'Weakest', content: <p>Minor 6th and augmented 4th need the most work (example data).</p> },
              ]}
            />
          </div>
        </div>
      </div>
      <div className="mn-preview-frame">
        <div className="mn-preview-frame__caption">
          <span className="mn-preview-label">Footer: learner, teacher and system pages; never on Try screens</span>
        </div>
        <div className="mn-preview-frame__body" data-flush="true">
          <Footer />
        </div>
      </div>
    </SubSection>
  );
}

function Overlays() {
  const entry = id('cc-overlays');
  return (
    <SubSection
      id={entry.id}
      title={entry.label}
      note="Open only on the person's action, close the way people expect, never leave on a timer, return focus to the trigger. While a Question is on screen nothing opens on its own; under Stand nothing opens mid-Try."
    >
      <div className="mn-preview-grid" data-cols="2">
        <div className="mn-preview-stack">
          <StateLabel>Dialogs (native dialog, showModal)</StateLabel>
          <div className="mn-preview-row">
            <RenameDialogDemo />
            <DeleteDialogDemo />
          </div>
          <StateLabel>Sheets</StateLabel>
          <div className="mn-preview-row">
            <SheetDemo side="end" />
            <SheetDemo side="bottom" />
            <SheetDemo side="start" />
          </div>
        </div>
        <div className="mn-preview-stack">
          <StateLabel>Menu button and row overflow</StateLabel>
          <div className="mn-preview-row" data-align="center">
            <AccountMenu />
            <span className="mn-preview-row" data-align="center">
              Maya <RowOverflowMenu name="Maya" />
            </span>
          </div>
          <StateLabel>Popover (toggletip) for a Term</StateLabel>
          <p className="mn-preview-row" data-align="center">
            Time class: compound duple
            <Toggletip term="compound duple">Compound duple: two beats in a bar, each split in three, as in 6/8.</Toggletip>
          </p>
        </div>
      </div>
      <div className="mn-preview-stack">
        <StateLabel>Toasts (one region, bottom edge; the newest replaces the last)</StateLabel>
        <ToastDemo />
      </div>
      <div className="mn-preview-stack">
        <StateLabel>Grown-up check (Junior only): type the number in digits; a wrong answer gives a new number, never a lockout or a timer</StateLabel>
        <div className="mn-preview-row" data-align="start">
          <div className="mn-preview-stack" data-gap="tight">
            <GrownUpGate purpose="mic" triggerLabel="Set up the microphone" />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <GrownUpGate purpose="midi" triggerLabel="Connect a MIDI keyboard" />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <GrownUpGate purpose="link" triggerLabel="Open the SMuFL website" />
          </div>
          <div className="mn-preview-stack" data-gap="tight">
            <GrownUpGate purpose="delete" triggerLabel="Delete Sam's History…" />
          </div>
        </div>
      </div>
    </SubSection>
  );
}

const ROWS = [
  { name: 'minor 3rd', asked: 12, right: 11, time: '3.1' },
  { name: 'major 3rd', asked: 12, right: 10, time: '3.4' },
  { name: 'perfect 4th', asked: 10, right: 9, time: '3.0' },
  { name: 'augmented 4th', asked: 8, right: 4, time: '5.8' },
  { name: 'minor 6th', asked: 9, right: 5, time: '5.2' },
];

function DataDisplay() {
  const entry = id('cc-data');
  return (
    <SubSection id={entry.id} title={entry.label} note="Every number has a label and a unit in words; tables carry the numbers behind every chart. Badges are words with icons, never rewards.">
      <div className="mn-preview-row" data-justify="between">
        <div className="mn-preview-stats">
          <Stat label="Practice this week" value="42" unit="minutes" />
          <Stat label="Tries" value="6" />
          <Stat label="Average grade" value="B" />
        </div>
        <Illustrative>Example data</Illustrative>
      </div>
      <Landmark as="div" className="mn-table__scroll" role="region" name="Results by Interval name" tabIndex={0}>
        <table className="mn-table">
          <caption>Results by Interval name, last 10 Tries (example data)</caption>
          <thead>
            <tr>
              <th scope="col">Interval name</th>
              <th scope="col" data-numeric="true" aria-sort="descending">
                <button type="button">
                  Asked <Icon name="chevron-down" />
                </button>
              </th>
              <th scope="col" data-numeric="true">
                Right (of asked)
              </th>
              <th scope="col" data-numeric="true">
                Time (s)
              </th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.name}>
                <th scope="row">{row.name}</th>
                <td data-numeric="true">{row.asked}</td>
                <td data-numeric="true">{row.right}</td>
                <td data-numeric="true">{row.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Landmark>
      <div className="mn-preview-grid" data-cols="2">
        <div className="mn-preview-stack">
          <StateLabel>List rows</StateLabel>
          <ul className="mn-preview-list">
            <ListRow lead={<Icon name="midi" />} title="P-45 (example device)" meta="MIDI input · connected" trail={<Badge tone="success" icon="check">Connected</Badge>} />
            <ListRow lead={<Avatar initials="MA" hue={1} size="sm" />} title="Maya" meta="Week 3: Intervals, Level 2 · 2 of 3 Tries done" trail={<RowOverflowMenu name="Maya" />} />
            <ListRow lead={<Icon name="settings" />} title="Audio settings" meta="Piano sounds, metronome, count-in" href="#cc-data" trail={<Icon name="chevron-right" />} />
          </ul>
        </div>
        <div className="mn-preview-stack">
          <StateLabel>Badges</StateLabel>
          <div className="mn-preview-row">
            <Badge icon="info">AMEB Grade 3</Badge>
            <Badge tone="outline" icon="edit">
              Draft
            </Badge>
            <Badge tone="info" icon="calendar">
              Due Friday
            </Badge>
            <Badge tone="success" icon="check">
              Sent
            </Badge>
            <Badge tone="warning" icon="warning">
              Past due date
            </Badge>
            <Badge tone="listening" icon="mic">
              Listening
            </Badge>
            <Badge tone="milestone" icon="star">
              First A
            </Badge>
          </div>
          <Progress label="Week 3 assignment" value={2} max={3} valueText="2 of 3 Tries done" />
          <Progress label="Loading piano sounds" value={64} max={100} valueText="64%" />
          <StateLabel>Numerals</StateLabel>
          <div className="mn-preview-row" data-align="baseline">
            <Numeral value="A" size="xl" />
            <Numeral value="72" size="lg" unit="beats a minute" />
            <Numeral value="8/10" size="md" unit="right" />
          </div>
          <StateLabel>Avatars</StateLabel>
          <div className="mn-preview-row" data-align="center">
            <Avatar initials="MA" hue={1} size="sm" />
            <Avatar initials="JU" hue={2} size="md" />
            <Avatar initials="PR" hue={3} size="lg" />
            <span className="mn-preview-caption">Initials only, decorative beside the name. No photos.</span>
          </div>
        </div>
      </div>
      <div className="mn-preview-grid" data-cols="3">
        <div className="mn-preview-stack">
          <StateLabel>Legend: marker shape and dash, then the name</StateLabel>
          <Legend
            items={[
              { label: 'Intervals', series: 1, marker: 'circle' },
              { label: 'Key signatures', series: 2, marker: 'square', dash: true },
              { label: 'Rhythm', series: 3, marker: 'triangle' },
            ]}
          />
          <Disclosure summary="How is the grade worked out?">
            <p>Right answers out of 10 set the grade: A for 9 or 10, B for 7 or 8, C for 5 or 6, D below 5. Time never lowers it.</p>
          </Disclosure>
        </div>
        <div className="mn-preview-stack">
          <StateLabel>Skeleton (loading)</StateLabel>
          <Skeleton label="Loading your History…" rows={3} />
          <Skeleton label="Loading the staff…" shape="staff" />
        </div>
        <div className="mn-preview-stack">
          <StateLabel>Empty state</StateLabel>
          <EmptyState icon="history" title="No Tries yet" action={<Button>Choose a Trainer</Button>}>
            Your History fills in as you practise.
          </EmptyState>
        </div>
      </div>
      <Skeleton label="Loading Statistics…" shape="chart" />
      <div className="mn-preview-stack">
        <StateLabel>Row selection and bulk tray: tick rows, or tick the header for all (mixed when some)</StateLabel>
        <SelectableTable
          caption="Class 4B students (example data)"
          columns={['Student', 'Instrument', 'Last active']}
          rows={[
            { id: 'maya', name: 'Maya Chen', cells: ['Cello', 'Today'] },
            { id: 'jun', name: 'Jun Park', cells: ['Violin', 'Yesterday'] },
            { id: 'priya', name: 'Priya Nair', cells: ['Piano', 'Mon 8 Mar'] },
            { id: 'tom', name: 'Tom Okafor', cells: ['Trumpet in B♭', 'Fri 5 Mar'] },
            { id: 'leila', name: 'Leila Haddad', cells: ['Flute', 'Not yet'] },
          ]}
        />
      </div>
      <div className="mn-preview-stack">
        <StateLabel>Print: the header below prints above a report; chrome, trays and select boxes drop out</StateLabel>
        <PrintHeader title="Results by Interval name" meta="Alex Rivera · Intervals, Level 2 · printed Fri 12 Mar (example data)" />
        <p className="mn-preview-caption">Print this page to see the white page, ink at full contrast and link addresses written out.</p>
        <div className="mn-preview-row">
          <PrintButton />
        </div>
      </div>
    </SubSection>
  );
}
