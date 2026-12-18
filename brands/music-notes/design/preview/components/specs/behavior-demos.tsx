import type { ReactNode } from 'react';
import { RadioGroup, StaffSizeSlider, Switch, TempoStepper, ToggleButtonDemo, Toggletip, TooltipButton } from '../demos';
import { LandmarkScope } from '../landmark-scope';
import { CalibrationFlow, InputSourceFlow } from '../music/audio-demos';
import { NoteNameQuestion, PianoQuestion, SelectableQuestion } from '../music/demos';
import { Metronome } from '../music/timing';
import { INTERVAL_LEVELS, PRACTICE_WEEK, SKILL_GROUPS } from '../progress/fixtures';
import { LevelPicker } from '../progress/level-picker';
import { SkillMap } from '../progress/skill-map';
import { AssignmentBuilder, Roster } from '../progress/teacher';
import { PracticeWeek } from '../progress/widgets';
import {
  AnswerShortcutsDemo,
  AsyncActionDemo,
  ClipboardCopyDemo,
  CountInDemo,
  DialogDemo,
  DisclosureDemo,
  FieldValidationDemo,
  MenuButtonDemo,
  MicPermissionDemo,
  MidiConnectionDemo,
  ScorePlaybackDemo,
  TabsDemo,
  TapRhythmDemo,
  ToastHookDemo,
  TryQuestionDemo,
  TryResultDemo,
} from './hook-demos';

/*
 * Live demos for /design/behavior, keyed by controller id. Two kinds:
 * - Hook harnesses (hook-demos.tsx) around the reference hooks in preview/controllers/; their readout follows the hook's
 *   state id and marks it on the diagram.
 * - Embeds: the preview's own interactive widgets, unchanged, for controllers whose implementation is that widget.
 * A controller with neither shows its tables only.
 */

type Demo = { intro: string; node: ReactNode };

const HOOK_DEMOS: Record<string, Demo> = {
  'try-question': {
    intro:
      'Three Questions on useTryQuestion. Start a Try, then answer with the keys, open a Hint, take Next, or Stop for now. Simulate the microphone going away to see paused.',
    node: <TryQuestionDemo />,
  },
  'answer-shortcuts': {
    intro: 'useAnswerShortcuts on a Question region: letters A–G answer only while focus is inside it. Turn shortcuts off, or remap C and press a new key.',
    node: <AnswerShortcutsDemo />,
  },
  'count-in': { intro: 'useCountIn at 72 beats a minute: Start counts one bar on the clock; Cancel returns to waiting.', node: <CountInDemo /> },
  'tap-rhythm': { intro: 'useTapRhythm: taps during the count-in are ignored; each tap is scored on time, early, late or extra.', node: <TapRhythmDemo /> },
  'score-playback': {
    intro: 'useScrollingScore in Wait mode: Play counts in, then the cursor waits for each note. Simulate the notes played.',
    node: <ScorePlaybackDemo />,
  },
  'mic-permission': {
    intro: 'useMicPermission: the explanation first, then the browser prompt, then listening. Simulate what the pitch detector hears.',
    node: <MicPermissionDemo />,
  },
  'midi-connection': {
    intro: 'useMidiConnection: the explanation first, then the browser prompt, then the device or a fallback.',
    node: <MidiConnectionDemo />,
  },
  'try-result': {
    intro: 'useTryResult: the result arrives while the Attempt saves. Pick how the save goes, then finish a Try.',
    node: <TryResultDemo />,
  },
  'async-action': { intro: 'useAsyncAction: pick how the server answers, then Save. Pressing again while busy does nothing.', node: <AsyncActionDemo /> },
  'field-validation': {
    intro: 'useFieldValidation: no error while pristine; the first check is on blur after typing, then on every input. Submit checks at once.',
    node: <FieldValidationDemo />,
  },
  'modal-dialog': {
    intro: 'useDialog: focus starts on Cancel; Escape or Cancel returns focus to the trigger. Pick how the server answers Remove.',
    node: <DialogDemo />,
  },
  'clipboard-copy': {
    intro: 'useClipboardCopy: the button says Copied and the status line confirms once.',
    node: <ClipboardCopyDemo machine="clipboard-copy" />,
  },
  'share-code-copy': { intro: 'The class code on useClipboardCopy, as on the roster header.', node: <ClipboardCopyDemo machine="share-code-copy" /> },
  disclosure: { intro: 'useDisclosure: the button carries aria-expanded; the region is hidden when collapsed.', node: <DisclosureDemo /> },
  tabs: { intro: 'useTabs: Tab into the list, then Left, Right, Home and End; while focus is in the list the state is navigating.', node: <TabsDemo /> },
  'menu-button': { intro: 'useMenuButton: Enter, Space or Down opens on the first item; Escape closes and returns focus.', node: <MenuButtonDemo /> },
  toast: {
    intro: 'useToast: one region; a newer toast replaces the older; nothing leaves on a timer. Undo replaces it with the result.',
    node: <ToastHookDemo />,
  },
};

const EMBEDS: Record<string, Demo> = {
  'keypad-answer': {
    intro: 'The reference Keypad, embedded unchanged. Tap a letter or type A–G; a wrong key is marked and the right one revealed.',
    node: <NoteNameQuestion />,
  },
  'piano-keyboard': { intro: 'The on-screen piano. Play the named note with a click, a tap or the computer keyboard row.', node: <PianoQuestion /> },
  'staff-selection': { intro: 'Select notes on the staff with the arrow keys and Space, or by clicking them.', node: <SelectableQuestion /> },
  metronome: { intro: 'The live metronome: start, stop, mute, and change the tempo.', node: <Metronome live /> },
  'input-source': { intro: 'Choose how to answer. Microphone and MIDI open their permission flow before they are selected.', node: <InputSourceFlow /> },
  calibration: { intro: 'Play one note so the microphone can set its level.', node: <CalibrationFlow /> },
  'level-picker': {
    intro: 'Pick a Level; Start takes the chosen one.',
    node: <LevelPicker name="behavior-level" options={INTERVAL_LEVELS} startHref="#level-picker" />,
  },
  'practice-week': {
    intro: 'This week at a glance; each day names its state in words.',
    node: (
      <PracticeWeek
        days={PRACTICE_WEEK}
        headingLevel="h4"
        summary="You practised on 3 days this week, 42 minutes in all."
        goal="Goal: 4 days a week. 1 more day to go this week."
      />
    ),
  },
  'skill-map': {
    intro: 'Move through the skill map; each node says its state.',
    node: <SkillMap groups={SKILL_GROUPS.slice(0, 1)} headingLevel="h4" label="Skill map (behaviour demo)" />,
  },
  'assignment-builder': {
    intro: 'Build an assignment. Submit with a missing field to see the error summary.',
    node: <AssignmentBuilder state="new" docked={false} />,
  },
  'list-query': { intro: 'Search, filter and sort the class roster.', node: <Roster /> },
  'toggle-button': { intro: 'A toggle button carries its state in aria-pressed and a check icon.', node: <ToggleButtonDemo /> },
  'radio-group': {
    intro: 'Arrow keys move the choice within the group.',
    node: <RadioGroup legend="Knob" name="behavior-knob" options={['None', 'Junior', 'Stand']} defaultValue="None" />,
  },
  switch: { intro: 'A switch says On or Off in words beside the track.', node: <Switch label="Count-in before rhythm Questions" defaultOn /> },
  'number-stepper': { intro: 'Step the tempo with the buttons or the arrow keys; it stops at its limits.', node: <TempoStepper /> },
  slider: { intro: 'Drag or use the arrow keys; the value is spoken as text.', node: <StaffSizeSlider /> },
  toggletip: {
    intro: 'Press the term to open its definition; press again or Escape to close.',
    node: <Toggletip term="What's an Interval?">An Interval is two neighbouring notes read left to right.</Toggletip>,
  },
  tooltip: { intro: 'Hover or focus the icon button: its name shows after a short delay.', node: <TooltipButton icon="replay" label="Replay the notes" /> },
  'theme-switch': {
    intro: 'This page’s own Theme, Knob and Density menus in the sidebar are the live demo.',
    node: <p>Change the theme in the sidebar: every swatch, diagram and table on this page re-renders from the tokens.</p>,
  },
};

// Hook harnesses win where both exist: they report the controller's own state ids.
export const BEHAVIOR_DEMOS: Record<string, Demo> = Object.fromEntries(
  Object.entries({ ...EMBEDS, ...HOOK_DEMOS }).map(([id, demo]) => [
    id,
    { intro: demo.intro, node: <LandmarkScope name={`${id} demo`}>{demo.node}</LandmarkScope> },
  ]),
);
