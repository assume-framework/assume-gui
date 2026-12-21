import type { Dispatch, SetStateAction } from 'react';

import Graph, { type Selection } from '../graph/Graph';
import type { Scenario } from '../../scenario/types';
import type { AlertState } from '../types';

interface BuildViewProps {
  /** Drawn on first render only; afterwards React Flow owns nodes and edges. */
  initial: Scenario;
  setAlert: Dispatch<SetStateAction<AlertState>>;
  /** Inactive views stay mounted (hidden) so React Flow keeps its nodes. */
  active: boolean;
  /** Opens a node or edge in the sidebar editor. */
  setSelection: (selection: Selection) => void;
  clearSelection: () => void;
}

export default function BuildView({
  initial,
  setAlert,
  active,
  setSelection,
  clearSelection,
}: BuildViewProps) {
  return (
    <div className={active ? 'flex min-h-0 grow' : 'hidden'}>
      <Graph
        initial={initial}
        setSelection={setSelection}
        setAlert={setAlert}
        onPaneClick={clearSelection}
      />
    </div>
  );
}
