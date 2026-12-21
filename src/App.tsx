import { useCallback, useEffect, useMemo, useState } from 'react';

import type { AlertState, View } from './components/types';
import { loadWorkspace } from './scenario/storage';
import { ScenarioContext, useScenarioState } from './scenario/context';
import { WorkspaceContext, useWorkspaceState } from './scenario/workspaceContext';
import { useGraphActions } from './components/graph/useGraphActions';
import { serializeScenario } from './scenario/serialization';
import Header from './components/layout/Header';
import BuildView from './components/views/BuildView';
import Sidebar from './components/sidebar/Sidebar';
import type { Selection } from './components/graph/Graph';
import RunView from './components/views/RunView';
import InspectView from './components/views/InspectView';
import DiscussSimulationChat from './components/chat/DiscussSimulationChat';
import AlertSnackbar from './components/layout/AlertSnackbar';

export default function App() {
  const [initialWorkspace] = useState(loadWorkspace);
  const [initial] = useState(
    () => initialWorkspace.scenarios.find((e) => e.id === initialWorkspace.activeId)!.scenario
  );
  // The simulation parameters of the scenario in the editor. This is all the backend gets to see.
  const scenario = useScenarioState(initial.config);
  const { config } = scenario;
  const graphActions = useGraphActions();
  const workspace = useWorkspaceState(initialWorkspace, scenario, graphActions);
  const [alert, setAlert] = useState<AlertState>({ message: '', severity: 'info' });
  const [view, setView] = useState<View>('Build');
  // The node or edge open in the sidebar editor. Only the Build view can select one.
  const [selection, setSelection] = useState<Selection | null>(null);
  const clearSelection = useCallback(() => setSelection(null), []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') clearSelection();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearSelection]);

  const changeView = (next: View) => {
    if (next !== 'Build') clearSelection();
    setView(next);
  };

  const scenarioJson = useMemo(
    () => serializeScenario({ config, layout: graphActions.getLayout() }),
    [config, graphActions]
  );

  return (
    <WorkspaceContext.Provider value={workspace}>
      <ScenarioContext.Provider value={scenario}>
        <div className="flex min-h-0 grow flex-col">
          <AlertSnackbar alert={alert} onClose={() => setAlert({ ...alert, message: '' })} />
          <Header view={view} onViewChange={changeView} />
          <div className="flex min-h-0 grow">
            <Sidebar
              selection={view === 'Build' ? selection : null}
              setAlert={setAlert}
              clearSelection={clearSelection}
            />
            <div className="flex min-h-0 min-w-0 grow flex-col">
              <BuildView
                initial={initial}
                setAlert={setAlert}
                active={view === 'Build'}
                setSelection={setSelection}
                clearSelection={clearSelection}
              />
              <RunView setAlert={setAlert} active={view === 'Run'} />
              {view === 'Inspect' && <InspectView />}
            </div>
            <DiscussSimulationChat scenarioJson={scenarioJson} />
          </div>
        </div>
      </ScenarioContext.Provider>
    </WorkspaceContext.Provider>
  );
}
