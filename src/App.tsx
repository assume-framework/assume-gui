import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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
import { scenarioFromUrl, syncUrl, viewFromUrl } from './routing';

export default function App() {
  // The scenario named in the URL is opened, if it exists, else the one that was saved as active.
  const [{ initialWorkspace, initial }] = useState(() => {
    const saved = loadWorkspace();
    const fromUrl = saved.scenarios.find((e) => e.id === scenarioFromUrl());
    const active = fromUrl ?? saved.scenarios.find((e) => e.id === saved.activeId)!;
    return { initialWorkspace: { ...saved, activeId: active.id }, initial: active.scenario };
  });
  // The simulation parameters of the scenario in the editor. This is all the backend gets to see.
  const scenario = useScenarioState(initial.config);
  const { config } = scenario;
  const graphActions = useGraphActions();
  const workspace = useWorkspaceState(initialWorkspace, scenario, graphActions);
  const [alert, setAlert] = useState<AlertState>({ message: '', severity: 'info' });
  const [view, setView] = useState<View>(viewFromUrl);
  // The node or edge open in the sidebar editor. Only the Build view can select one.
  const [selection, setSelection] = useState<Selection | null>(null);
  const clearSelection = useCallback(() => setSelection(null), []);
  const { activeId, actions: workspaceActions } = workspace;
  // A selection belongs to the scenario it was made in, so it is dropped whenever another scenario
  // opens, whether from the scenario list, an upload or back and forward.
  const [selectionScenarioId, setSelectionScenarioId] = useState(activeId);
  if (selectionScenarioId !== activeId) {
    setSelectionScenarioId(activeId);
    setSelection(null);
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') clearSelection();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearSelection]);

  // The URL follows the view and scenario, see `routing.ts`.
  const activeIdRef = useRef(activeId);
  useEffect(() => {
    activeIdRef.current = activeId;
    syncUrl(view, activeId);
  }, [view, activeId]);

  // Back and forward restore the view and scenario of the URL. If that scenario no longer exists,
  // the current one stays open and goes back into the URL.
  useEffect(() => {
    const handlePopState = () => {
      const next = viewFromUrl();
      setView(next);
      const id = scenarioFromUrl();
      if (id && workspaceActions.getScenario(id)) workspaceActions.select(id);
      else syncUrl(next, activeIdRef.current);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [workspaceActions]);

  const scenarioJson = useMemo(
    () => serializeScenario({ config, layout: graphActions.getLayout() }),
    [config, graphActions]
  );

  return (
    <WorkspaceContext.Provider value={workspace}>
      <ScenarioContext.Provider value={scenario}>
        <div className="flex min-h-0 grow flex-col">
          <AlertSnackbar alert={alert} onClose={() => setAlert({ ...alert, message: '' })} />
          <Header view={view} onViewChange={setView} />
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
