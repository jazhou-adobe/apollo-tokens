'use client';

import { useEffect } from 'react';

// The line under a live demo naming the controller state it is in. It also marks that state's node in the controller's
// diagram ([data-machine] → [data-state-node]), so the drawing follows the demo. Only data attributes change.
export function StateReadout({ machine, state, detail }: { machine: string; state: string; detail?: string }) {
  useEffect(() => {
    const nodes = document.querySelectorAll<SVGGElement>(`[data-machine="${machine}"] [data-state-node]`);
    for (const node of nodes) node.dataset.current = node.dataset.stateNode === state ? 'true' : 'false';
  }, [machine, state]);
  return (
    <p className="mn-spec-readout">
      <span className="mn-preview-label">State</span> <code>{state}</code>
      {detail ? <span className="mn-preview-caption"> · {detail}</span> : null}
    </p>
  );
}
