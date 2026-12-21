import type { Dispatch, SetStateAction } from 'react';
import Cockpit from './Cockpit';
import ScenarioList from '../scenarios/ScenarioList';
import { useGraphActions } from '../graph/useGraphActions';
import { useScenario } from '../../scenario/context';
import { useWorkspace } from '../../scenario/workspaceContext';
import { createInitialScenario } from '../../scenario/model';
import { parseScenarioFile, serializeScenario } from '../../scenario/serialization';
import type { AlertState } from '../types';

export type GlobalSidebarProps = {
  setAlert: Dispatch<SetStateAction<AlertState>>;
  clearSelection: () => void;
};

export default function GlobalSidebar({ setAlert, clearSelection }: GlobalSidebarProps) {
  const { config, actions } = useScenario();
  const workspace = useWorkspace();
  const graph = useGraphActions();
  const active = workspace.scenarios.find((e) => e.id === workspace.activeId);

  const reset = () => {
    if (!confirm(`Are you sure you want to reset the scenario "${active?.name ?? ''}"?`)) {
      return;
    }
    const scenario = createInitialScenario();
    actions.replaceConfig(scenario.config);
    graph.replaceGraph(scenario);
    clearSelection();
    setAlert({ message: 'Scenario reset. Save to keep the change.', severity: 'success' });
  };

  /** An uploaded scenario file is added as a new scenario, named after the file. */
  const setFlowByJson = (data: string, fileName: string) => {
    try {
      const scenario = parseScenarioFile(data);
      workspace.actions.add(scenario, fileName.replace(/\.json$/i, '') || 'Scenario');
      clearSelection();
    } catch (e) {
      setAlert({
        message: e instanceof Error ? e.message : 'Could not read the file',
        severity: 'error',
      });
    }
  };

  const save = () => {
    workspace.actions.save();
    setAlert({ message: 'All scenarios saved', severity: 'success' });
  };

  const download = () => {
    const blob = serializeScenario({ config, layout: graph.getLayout() });
    const href = URL.createObjectURL(new Blob([blob], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = href;
    const name = (active?.name ?? 'simulation').replace(/[^\w.-]+/g, '_');
    link.download = `${name}-${Date.now().toString()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
  };

  return (
    <div className="flex min-h-full flex-col">
      <ScenarioList onSwitch={clearSelection} />
      <div className="mt-auto border-t border-gray-300 px-8 py-4">
        <Cockpit reset={reset} save={save} download={download} setFlowByJson={setFlowByJson} />
      </div>
    </div>
  );
}
