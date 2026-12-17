import tokens from '../../tokens/tokens.json';
import { withBase } from '../paths';
import { MOTION_INDEX } from '../fixtures';
import { MotionMoments, MotionTracks, ReducedMotionNote } from './MotionDemos';
import { Section, SubSection } from './primitives';

// Motion: a proof being turned and marked. Calm, short, exact; no overshoot curve in the core.

const motion = tokens.primitive.motion as Record<string, { $value: string; $description: string }>;
const easing = tokens.primitive.easing as Record<string, { $value: number[]; $description: string }>;

export function MotionSection() {
  const durations = Object.fromEntries(Object.entries(motion).map(([name, token]) => [name, token.$value]));
  return (
    <Section
      id="motion"
      title="Motion"
      lead={
        <>
          Motion says what just happened: short, exact, never a bounce. Every pattern, its trigger, timing and reduced-motion fallback is in the{' '}
          <a className="mn-link" href={withBase('/design/motion')}>
            motion catalogue
          </a>
          .
        </>
      }
    >
      <SubSection id={MOTION_INDEX[0].id} title={MOTION_INDEX[0].label} note="Use only these. The validator rejects literal durations and curves outside tokens/.">
        <dl className="mn-preview-token-list">
          {Object.entries(motion).map(([name, token]) => (
            <div key={name}>
              <dt>
                <code>--mn-motion-{name}</code> <span className="mn-preview-caption">{token.$value}</span>
              </dt>
              <dd>{token.$description}</dd>
            </div>
          ))}
          {Object.entries(easing).map(([name, token]) => (
            <div key={name}>
              <dt>
                <code>--mn-easing-{name}</code> <span className="mn-preview-caption">cubic-bezier {token.$value.join(', ')}</span>
              </dt>
              <dd>{token.$description}</dd>
            </div>
          ))}
        </dl>
        <MotionTracks durations={durations} />
      </SubSection>
      <SubSection id={MOTION_INDEX[1].id} title={MOTION_INDEX[1].label} note="Constant moments (every key) get a press; frequent ones (every Question) a short enter; rare ones (a milestone) one emblem, once.">
        <MotionMoments />
        <ReducedMotionNote />
      </SubSection>
    </Section>
  );
}
