import { BLUEPRINT_INDEX } from './components/BlueprintSections';
import { MUSIC_WIDGET_INDEX } from './components/MusicWidgetsSection';
import { PROGRESS_WIDGET_INDEX } from './components/ProgressWidgetsSection';

// The /design page outline: section order, titles and sidebar index. Each section's id is the anchor its <Section>
// renders; every item id is a sub-section anchor, so each component is one click away from the sidebar. Fixture data on
// screens that show it carries an "Illustrative data" badge: no real learners, classes or results.

export const FOUNDATION_INDEX = [
  { id: 'colour-roles', label: 'Three inks and colour roles' },
  { id: 'contrast', label: 'Contrast gates' },
  { id: 'type', label: 'Type and numerals' },
  { id: 'notation', label: 'Notation sizing' },
  { id: 'space-shape', label: 'Space, shape and depth' },
  { id: 'knobs', label: 'Junior and Stand knobs' },
] as const;

export const CORE_INDEX = [
  { id: 'cc-containers', label: 'Containers: card, panel, shelf, tray' },
  { id: 'cc-actions', label: 'Buttons, icon buttons and links' },
  { id: 'cc-feedback', label: 'Alerts and spinner' },
  { id: 'cc-inputs', label: 'Fields, chips, switches, stepper, slider' },
  { id: 'cc-navigation', label: 'Page frame, app bar, Try bar, nav, tabs' },
  { id: 'cc-overlays', label: 'Dialog, sheet, menu, popover, tooltip, toast' },
  { id: 'cc-data', label: 'Table, list rows, badges, numerals, empty states' },
] as const;

export const MOTION_INDEX = [
  { id: 'motion-tokens', label: 'Durations and easings' },
  { id: 'motion-moments', label: 'Press, enter, answer marks, skeleton' },
] as const;

export const SECTIONS = [
  { id: 'foundations', label: 'Foundations', items: FOUNDATION_INDEX },
  { id: 'core-components', label: 'Core components', items: CORE_INDEX },
  { id: 'music-widgets', label: 'Music widgets', items: MUSIC_WIDGET_INDEX },
  { id: 'progress-widgets', label: 'Progress and teacher widgets', items: PROGRESS_WIDGET_INDEX },
  { id: 'blueprints', label: 'Blueprints', items: BLUEPRINT_INDEX },
  { id: 'motion', label: 'Motion', items: MOTION_INDEX },
  { id: 'agent-recipe', label: 'Agent recipe' },
] as const;
