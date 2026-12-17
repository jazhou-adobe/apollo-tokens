'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { MusicIcon } from './icons';
import { useKnob } from './hooks';
import { INSTRUMENT_ORDER, INSTRUMENTS, rangeWords, soundingOf, transpositionWords, type InstrumentId } from './instruments';
import { Staff } from './staff';
import { parsePitch, pitchLabel } from './theory';

/** One instrument's profile: clefs, transposition in words with a written/sounding example, range, and how mic and MIDI judge. */
export function InstrumentProfile({ instrument: id }: { instrument: InstrumentId }) {
  const instrument = INSTRUMENTS[id];
  const sounding = soundingOf(id, instrument.example);
  const writtenLabel = pitchLabel(parsePitch(instrument.example));
  const clef = instrument.clefs[0];
  const transposes = instrument.transpose !== 0;
  return (
    <div className="mn-instrument-picker__profile">
      <p className="mn-instrument-picker__transposition">{transpositionWords(id)}</p>
      <div data-part="examples">
        <div data-part="example">
          <p>{transposes ? `Written ${writtenLabel}` : `Written and sounding: ${writtenLabel}`}</p>
          <Staff clef={clef} bars={[{ notes: [{ pitch: instrument.example, duration: 'whole', name: true }], barline: 'final' }]} description={`${instrument.clefWords.split(' (')[0]}: written ${writtenLabel}.`} />
        </div>
        {transposes ? (
          <div data-part="example">
            <p>Sounds {sounding}</p>
            <Staff clef={clef} bars={[{ notes: [{ pitch: sounding, duration: 'whole', name: true }], barline: 'final' }]} description={`The same note as it sounds: ${sounding}.`} />
          </div>
        ) : null}
      </div>
      <dl data-part="facts">
        <div>
          <dt>Clefs</dt>
          <dd>{instrument.clefWords}</dd>
        </div>
        <div>
          <dt>Range</dt>
          <dd className="mn-instrument-picker__range">{rangeWords(id)} Levels use less (illustrative).</dd>
        </div>
      </dl>
      <p className="mn-instrument-picker__judging">
        {transposes
          ? `Mic and MIDI judge the written note: when you play written ${writtenLabel}, the mic hears ${sounding}, and your ${writtenLabel} is marked right.`
          : 'Mic and MIDI compare the note you play with the written note.'}
      </p>
    </div>
  );
}

export interface InstrumentPickerProps {
  /** Controlled choice; pair with onChange. */
  value?: InstrumentId;
  /** Uncontrolled initial choice. */
  defaultValue?: InstrumentId;
  onChange?: (id: InstrumentId) => void;
  /** The instruments offered (default: all seven in the brief's order). */
  options?: InstrumentId[];
  label?: string;
}

/** Instrument picker: a radio group of instruments; the chosen one's profile sits under it. Sets default clefs and how mic and MIDI judge. */
export function InstrumentPicker({ value: controlled, defaultValue, onChange, options = INSTRUMENT_ORDER, label = 'Your instrument' }: InstrumentPickerProps) {
  const junior = useKnob() === 'junior';
  const labelId = useId();
  const [own, setOwn] = useState<InstrumentId>(controlled ?? defaultValue ?? options[0]);
  const value = controlled ?? own;
  const refs = useRef(new Map<InstrumentId, HTMLButtonElement>());
  const choose = (id: InstrumentId) => {
    setOwn(id);
    onChange?.(id);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, id: InstrumentId) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = options[(options.indexOf(id) + step + options.length) % options.length];
    choose(next);
    refs.current.get(next)?.focus();
  };
  return (
    <div className="mn-instrument-picker" data-state={value ? 'chosen' : 'choosing'}>
      <p id={labelId} className="mn-field__label">
        {label}
      </p>
      <div className="mn-instrument-picker__options" role="radiogroup" aria-labelledby={labelId}>
        {options.map((id) => {
          const instrument = INSTRUMENTS[id];
          const checked = id === value;
          return (
            <button
              key={id}
              ref={(element) => {
                if (element) refs.current.set(id, element);
                else refs.current.delete(id);
              }}
              type="button"
              role="radio"
              className="mn-instrument-picker__option"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              onClick={() => choose(id)}
              onKeyDown={(event) => onKeyDown(event, id)}
            >
              <span data-part="text">
                <strong>{instrument.name}</strong>
                {!junior ? <span>{instrument.clefWords}</span> : null}
                <span>{instrument.transpose === 0 ? 'Sounds as written' : instrument.transpose === -12 ? 'Sounds an octave lower' : 'Sounds a tone lower'}</span>
              </span>
              {checked ? <MusicIcon name="check" /> : null}
            </button>
          );
        })}
      </div>
      <InstrumentProfile instrument={value} />
    </div>
  );
}
