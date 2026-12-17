import type { Metadata } from 'next';
import { ActiveTheme } from '../../preview/components/ActiveTheme';
import { Keypad } from '../../preview/components/music/keypad';
import { Staff } from '../../preview/components/music/staff';
import { CropMarks } from '../../preview/components/primitives';
import { TryProgress } from '../../preview/components/progress/widgets';
import { THEMES } from '../../preview/themes';

export const metadata: Metadata = { title: 'Music Notes theme thumbnail' };

// Static route: a Question screen sized to the thumbnail viewport (--mn-layout-thumbnail-width × -height), so /overview
// can show every theme and knob at once. Theme, colour option and knob come from the query (see app/layout.tsx).
export const dynamic = 'force-static';

export default function TilePage() {
  return (
    <main className="mn-preview-tile" id="main" aria-labelledby="tile-title">
      <header className="mn-try-bar" aria-label="Try">
        <h1 id="tile-title" className="mn-try-bar__trainer">
          Intervals · Level 2
        </h1>
        <span className="mn-try-bar__count">
          <TryProgress current={3} total={10} />
        </span>
        <span className="mn-try-bar__end">
          <ActiveTheme options={THEMES} lead="Illustrative" />
        </span>
      </header>
      <div className="mn-preview-tile__body">
        <div className="mn-question mn-preview-tile__question">
          <CropMarks />
          <p className="mn-question__prompt">Name the size of each Interval, left to right.</p>
          <div className="mn-question__plate">
            <Staff
              bars={[{ notes: [{ pitch: 'D4', duration: 'quarter' }, { pitch: 'Eb4', duration: 'quarter' }, { pitch: 'F#4', duration: 'quarter' }], barline: 'final' }]}
              description="Treble clef. Three notes: D, E flat, F sharp."
              cursor={{ scope: 'interval', bar: 0, note: 0, toNote: 1 }}
              highlight={{ bar: 0, note: 2, label: 'Look at the sharp' }}
            />
          </div>
          <div className="mn-question__answer">
            <Keypad variant="interval-size" label="Interval size" />
          </div>
        </div>
      </div>
    </main>
  );
}
