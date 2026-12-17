import { Section } from './primitives';

// The agent recipe: the screen-generation contract (agent-contract/screen-generation-rules.md) on one page.

const STEPS = [
  { title: 'Name the actor, goal and setting', body: '“An adult cellist on a music stand answers Interval size Questions at Level 2 with a MIDI keyboard.”' },
  { title: 'Pick one blueprint', body: 'From patterns/learner-blueprints.md, teacher-blueprints.md or system-blueprints.md. Its regions and states are the skeleton; never invent a page type.' },
  { title: 'Pick theme and knob on <html>', body: 'data-theme music-notes-light or music-notes-dark; data-knob junior for children, stand on a music stand, never both; data-density compact on teacher pages only.' },
  { title: 'Lay out the regions', body: 'mn-page (or mn-try-bar and mn-question on a Try), then panel, cards, shelves and trays. One plate per Question screen.' },
  { title: 'Compose mn-* components', body: 'Only classes from the Class index, with the data-* and ARIA attributes their doc defines. Never hand-roll a staff, keypad, piano, meter, tap pad, dialog, menu or chart.' },
  { title: 'Declare the input routes', body: 'Buttons, keyboard, piano, MIDI, mic, tap. Whenever an audio route is on screen, a non-audio route is too.' },
  { title: 'Bind tokens by role', body: 'Every visual value is an --mn-* variable or a semantic Tailwind utility. Each ink keeps its one job: cyan is where you are, yellow is what to look at.' },
  { title: 'Wire behaviour', body: 'The APG pattern each doc names; remappable shortcuts only while the answer area is active; pedal keys on Try screens; one status announcement per Question.' },
  { title: 'Write in a good teacher’s voice', body: 'Warm, exact, brief; name the musical fact; glossary words; no exclamation marks; a wrong answer always shows the right one.' },
  { title: 'Add every non-happy state', body: 'Empty, loading, error, offline; on a Try also input paused, permission states and sounds loading.' },
  { title: 'Check accessibility', body: 'Contrast, notation 7:1, focus, targets (44 base, 56 Junior and Stand, 24 compact floor), right and wrong without colour, Stand at distance, reduced motion.' },
  { title: 'Hand off with the checklist', body: 'Actor, blueprint, theme, knob, classes, routes, tokens, states, non-colour cues, keyboard path, copy.' },
];

const MARKUP = `<html data-theme="music-notes-light" data-knob="stand">
  <a class="mn-skip-link" href="#question">Skip to the Question</a>
  <header class="mn-try-bar" aria-label="Try">
    <span class="mn-try-bar__trainer">Level 2</span>
    <span class="mn-try-bar__count" aria-live="polite">Question 3 of 10</span>
    <span class="mn-try-bar__status"><!-- mn-midi-status, compact --></span>
    <span class="mn-try-bar__end"><button class="mn-button mn-button--ghost">Stop for now</button></span>
  </header>
  <main class="mn-question" id="question">
    <h1 class="mn-visually-hidden">Intervals, Question 3</h1>
    <p class="mn-question__prompt">Name the size of each Interval, left to right.</p>
    <div class="mn-question__plate"><!-- mn-staff with one mn-cursor --></div>
    <div class="mn-question__answer"><!-- mn-keypad mn-keypad--interval-size --></div>
    <p class="mn-question__status" role="status"></p>
  </main>
</html>`;

export function AgentRecipeSection() {
  return (
    <Section
      id="agent-recipe"
      kicker="For agents"
      title="Agent recipe"
      lead="Twelve steps from agent-contract/screen-generation-rules.md. Follow them in order; the validator and the preview check the rest."
    >
      <ol className="mn-preview-recipe">
        {STEPS.map((step) => (
          <li key={step.title}>
            <h3 className="mn-preview-heading-md">{step.title}</h3>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
      <figure className="mn-preview-stack">
        <figcaption className="mn-preview-label">The worked example&apos;s skeleton: an Intervals Question on a music stand</figcaption>
        <pre className="mn-preview-code" tabIndex={0}>
          <code>{MARKUP}</code>
        </pre>
      </figure>
    </Section>
  );
}
