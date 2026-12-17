// Illustrative data for the progress and teacher widgets and the blueprints. Every learner, class, date and result here is
// example data, labelled as such wherever it is shown.

export type Grade = 'A' | 'B' | 'C' | 'D';

/** Engraved emblems: Bravura (SMuFL) code points, set in font-music and always aria-hidden beside the Trainer's name. */
export const EMBLEMS = {
  intervals: '\uE1D5\uE1D5',
  'tenor-clef': '\uE05C',
  signatures: '\uE262\uE086\uE088',
  terms: '\uE522',
  ornaments: '\uE566',
  'note-speed': '\uE1D5',
  'rhythm-reader': '\uE1D7\uE1D7',
  'sight-reading': '\uE050',
} as const;

export type TrainerId = keyof typeof EMBLEMS;

export type LevelOption = {
  id: string;
  name: string;
  description: string;
  grade?: string;
  state?: 'current' | 'suggested' | 'secure' | 'custom';
  status: string;
  harder?: boolean;
};

export const INTERVAL_LEVELS: LevelOption[] = [
  { id: 'l1', name: 'Level 1', description: 'Treble clef; 2 notes; semitones and tones only.', grade: 'AMEB Grade 1', state: 'secure', status: 'Your best: A' },
  { id: 'l2', name: 'Level 2', description: 'Treble, bass or tenor clef; 2–4 notes; adds augmented unisons.', grade: 'AMEB Grade 2', state: 'current', status: 'Your best: B' },
  { id: 'l3', name: 'Level 3', description: 'Any clef; 3–4 notes; adds diminished 3rds and augmented 2nds.', grade: 'AMEB Grade 3', state: 'suggested', status: 'Suggested next' },
  { id: 'l4', name: 'Level 4', description: 'Any clef; 4 notes with accidentals; every Interval name to the 3rd.', status: 'Not tried yet', harder: true },
  { id: 'custom', name: 'Custom set', description: 'Tenor clef, Interval names to the 3rd, 3 Tries.', state: 'custom', status: 'From your teacher' },
];

export type TrainerTileData = {
  id: TrainerId;
  name: string;
  summary: string;
  action: string;
  assigned?: string;
  lastUsed?: boolean;
};

export const TRAINERS: TrainerTileData[] = [
  { id: 'intervals', name: 'Intervals', summary: 'Level 2 · best B · last practised Tuesday', action: 'Continue at Level 2', lastUsed: true },
  { id: 'signatures', name: 'Key and time signatures', summary: 'Level 1 · best A · last practised Monday', action: 'Continue at Level 1', assigned: 'Set by your teacher, due Friday' },
  { id: 'tenor-clef', name: 'Tenor clef', summary: 'Level 3 · best C · last practised 2 weeks ago', action: 'Continue at Level 3' },
  { id: 'terms', name: 'Terms and signs', summary: 'Not tried yet', action: 'Start at Level 1' },
  { id: 'note-speed', name: 'Note speed', summary: 'Level 1 · best B · last practised Sunday', action: 'Continue at Level 1' },
  { id: 'rhythm-reader', name: 'Rhythm reader', summary: 'Not tried yet', action: 'Start at Level 1' },
  { id: 'sight-reading', name: 'Sight-reading', summary: 'Not tried yet', action: 'Start at Level 1' },
];

export type AttemptData = {
  id: string;
  trainer: string;
  level: string;
  date: string;
  grade?: Grade;
  right: string;
  status?: { tone: 'outline' | 'info'; text: string };
};

export const ATTEMPTS: AttemptData[] = [
  { id: 'a1', trainer: 'Intervals', level: 'Level 2', date: 'Tue 14 Oct, 4:10 pm', grade: 'B', right: '8 of 10' },
  { id: 'a2', trainer: 'Key and time signatures', level: 'Level 1', date: 'Mon 13 Oct, 5:02 pm', grade: 'A', right: '10 of 10', status: { tone: 'info', text: 'Assigned' } },
  { id: 'a3', trainer: 'Intervals', level: 'Level 2', date: 'Sun 12 Oct, 10:30 am', right: '3 of 4 answered', status: { tone: 'outline', text: 'Abandoned after 4' } },
  { id: 'a4', trainer: 'Tenor clef', level: 'Level 3', date: 'Thu 9 Oct, 6:15 pm', grade: 'C', right: '6 of 10' },
];

export type PracticeDay = {
  initial: string;
  day: string;
  date: number;
  state: 'practised' | 'not-yet' | 'rest' | 'today';
  minutes?: number;
  today?: boolean;
};

export const PRACTICE_WEEK: PracticeDay[] = [
  { initial: 'M', day: 'Monday', date: 13, state: 'practised', minutes: 15 },
  { initial: 'T', day: 'Tuesday', date: 14, state: 'practised', minutes: 12 },
  { initial: 'W', day: 'Wednesday', date: 15, state: 'not-yet' },
  { initial: 'T', day: 'Thursday', date: 16, state: 'practised', minutes: 15, today: true },
  { initial: 'F', day: 'Friday', date: 17, state: 'not-yet' },
  { initial: 'S', day: 'Saturday', date: 18, state: 'rest' },
  { initial: 'S', day: 'Sunday', date: 19, state: 'not-yet' },
];

export const PRACTICE_WEEK_TODAY_OPEN: PracticeDay[] = PRACTICE_WEEK.map((day) => (day.today ? { ...day, state: 'today', minutes: undefined } : day));

export type SkillNode = {
  id: string;
  name: string;
  emblem: TrainerId;
  state: 'not-started' | 'in-progress' | 'secure' | 'needs-review' | 'current';
  status: string;
  suggested?: boolean;
};

export const SKILL_GROUPS: { id: string; title: string; nodes: SkillNode[] }[] = [
  {
    id: 'reading',
    title: 'Reading notes · AMEB Grade 2',
    nodes: [
      { id: 'n1', name: 'Note speed, Level 1', emblem: 'note-speed', state: 'secure', status: 'Secure: A twice' },
      { id: 'n2', name: 'Tenor clef, Level 1', emblem: 'tenor-clef', state: 'needs-review', status: 'Worth a review' },
      { id: 'n3', name: 'Tenor clef, Level 2', emblem: 'tenor-clef', state: 'in-progress', status: 'Best: C' },
    ],
  },
  {
    id: 'intervals',
    title: 'Intervals · AMEB Grade 2',
    nodes: [
      { id: 'n4', name: 'Intervals, Level 1', emblem: 'intervals', state: 'secure', status: 'Secure: A twice' },
      { id: 'n5', name: 'Intervals, Level 2', emblem: 'intervals', state: 'current', status: 'You are here · Best: B' },
      { id: 'n6', name: 'Intervals, Level 3', emblem: 'intervals', state: 'not-started', status: 'Not started', suggested: true },
    ],
  },
  {
    id: 'signs',
    title: 'Terms, signs and Ornaments · AMEB Grade 2',
    nodes: [
      { id: 'n7', name: 'Terms and signs, Level 1', emblem: 'terms', state: 'in-progress', status: 'Best: B' },
      { id: 'n8', name: 'Ornaments, Level 1', emblem: 'ornaments', state: 'not-started', status: 'Not started' },
    ],
  },
];

export type SeriesPoint = { label: string; value: number };

export const ACCURACY_TREND: { name: string; series: 1 | 2; marker: 'circle' | 'square'; dash?: boolean; points: SeriesPoint[] }[] = [
  {
    name: 'Level 2, right answers of 10',
    series: 1,
    marker: 'circle',
    points: [
      { label: '3 Mar', value: 6 },
      { label: '8 Mar', value: 7 },
      { label: '12 Mar', value: 6 },
      { label: '18 Mar', value: 8 },
      { label: '24 Mar', value: 8 },
      { label: '30 Mar', value: 9 },
    ],
  },
  {
    name: 'Level 1, right answers of 10',
    series: 2,
    marker: 'square',
    dash: true,
    points: [
      { label: '3 Mar', value: 8 },
      { label: '8 Mar', value: 9 },
      { label: '12 Mar', value: 9 },
      { label: '18 Mar', value: 10 },
      { label: '24 Mar', value: 9 },
      { label: '30 Mar', value: 10 },
    ],
  },
];

export const TIME_BY_NAME: SeriesPoint[] = [
  { label: 'minor 2nd', value: 3.1 },
  { label: 'major 2nd', value: 2.6 },
  { label: 'augmented unison', value: 5.4 },
  { label: 'minor 3rd', value: 3.8 },
  { label: 'augmented 2nd', value: 6.2 },
];

export const BREAKDOWN: { name: string; right: number; asked: number }[] = [
  { name: 'minor 2nd', right: 3, asked: 3 },
  { name: 'major 2nd', right: 3, asked: 3 },
  { name: 'minor 3rd', right: 2, asked: 3 },
  { name: 'augmented 2nd', right: 0, asked: 1 },
];

// ---------- teacher ----------

export type AssignmentStatus = 'not-started' | 'in-progress' | 'done' | 'past-due';

export const STATUS_WORDS: Record<AssignmentStatus, string> = {
  'not-started': 'Not started',
  'in-progress': 'In progress',
  done: 'Done',
  'past-due': 'Past due date',
};

export type Student = {
  id: string;
  name: string;
  initials: string;
  hue: 1 | 2 | 3 | 4 | 5;
  lastPractised: string;
  lastActiveRank: number;
  daysThisWeek: number;
  status: AssignmentStatus;
  tries: number;
};

export const STUDENTS: Student[] = [
  { id: 's1', name: 'Ari Chen', initials: 'AC', hue: 3, lastPractised: 'Last practised today', lastActiveRank: 1, daysThisWeek: 4, status: 'done', tries: 3 },
  { id: 's2', name: 'Bea Novak', initials: 'BN', hue: 1, lastPractised: 'Last practised Monday', lastActiveRank: 3, daysThisWeek: 2, status: 'in-progress', tries: 2 },
  { id: 's3', name: 'Jonah Reid', initials: 'JR', hue: 5, lastPractised: 'Not practised yet', lastActiveRank: 6, daysThisWeek: 0, status: 'not-started', tries: 0 },
  { id: 's4', name: 'Maya Okafor', initials: 'MO', hue: 2, lastPractised: 'Last practised Tuesday', lastActiveRank: 2, daysThisWeek: 3, status: 'in-progress', tries: 2 },
  { id: 's5', name: 'Sam Patel', initials: 'SP', hue: 4, lastPractised: 'Last practised 2 weeks ago', lastActiveRank: 5, daysThisWeek: 0, status: 'past-due', tries: 1 },
  { id: 's6', name: 'Tess Moreau', initials: 'TM', hue: 1, lastPractised: 'Last practised Sunday', lastActiveRank: 4, daysThisWeek: 1, status: 'done', tries: 3 },
];

export const CLASSES = [
  { id: '4b', name: 'Class 4B', students: 14 },
  { id: 'cello', name: 'Thursday cello group', students: 6 },
  { id: 'ameb3', name: 'AMEB Grade 3 theory', students: 9 },
];

export type AssignmentData = {
  id: string;
  title: string;
  due: string;
  learnerDue: string;
  done: number;
  of: number;
  teacherStatus: 'draft' | 'sent' | 'done' | 'past-due';
  learnerTries: number;
  learnerOf: number;
};

export const ASSIGNMENTS: AssignmentData[] = [
  { id: 'as1', title: 'Intervals · Level 2 · 3 Tries', due: 'Due Fri 21 Nov', learnerDue: 'Due Friday', done: 9, of: 14, teacherStatus: 'sent', learnerTries: 2, learnerOf: 3 },
  { id: 'as2', title: 'Key and time signatures · Level 1 · 2 Tries', due: 'Due Mon 10 Nov', learnerDue: 'Due Monday', done: 12, of: 14, teacherStatus: 'past-due', learnerTries: 2, learnerOf: 2 },
  { id: 'as3', title: 'Terms and signs · Level 1 · 1 Try', due: 'No due date', learnerDue: 'No due date', done: 14, of: 14, teacherStatus: 'done', learnerTries: 1, learnerOf: 1 },
  { id: 'as4', title: 'Tenor clef · Custom set · 3 Tries', due: 'No due date', learnerDue: 'No due date', done: 0, of: 14, teacherStatus: 'draft', learnerTries: 0, learnerOf: 3 },
];

export type ResultCell = { grade?: Grade; tries: number; of: number; status: AssignmentStatus };

export const RESULT_COLUMNS = ['Intervals · Level 2', 'Signatures · Level 1', 'Terms · Level 1'];

export const RESULTS: Record<string, ResultCell[]> = {
  s1: [
    { grade: 'A', tries: 3, of: 3, status: 'done' },
    { grade: 'A', tries: 2, of: 2, status: 'done' },
    { grade: 'B', tries: 1, of: 1, status: 'done' },
  ],
  s2: [
    { grade: 'C', tries: 2, of: 3, status: 'in-progress' },
    { grade: 'B', tries: 2, of: 2, status: 'done' },
    { tries: 0, of: 1, status: 'not-started' },
  ],
  s3: [
    { tries: 0, of: 3, status: 'not-started' },
    { tries: 0, of: 2, status: 'past-due' },
    { tries: 0, of: 1, status: 'not-started' },
  ],
  s4: [
    { grade: 'B', tries: 2, of: 3, status: 'in-progress' },
    { grade: 'A', tries: 2, of: 2, status: 'done' },
    { grade: 'A', tries: 1, of: 1, status: 'done' },
  ],
  s5: [
    { grade: 'D', tries: 1, of: 3, status: 'in-progress' },
    { tries: 0, of: 2, status: 'past-due' },
    { tries: 0, of: 1, status: 'not-started' },
  ],
  s6: [
    { grade: 'B', tries: 3, of: 3, status: 'done' },
    { grade: 'C', tries: 2, of: 2, status: 'done' },
    { grade: 'A', tries: 1, of: 1, status: 'done' },
  ],
};
