import { SendOutlined } from '@mui/icons-material';
import { CircularProgress } from '@mui/material';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { sendData } from '../../api/sendData';
import { useWorkspace } from '../../scenario/workspaceContext';
import type { AlertState } from '../types';

interface RunViewProps {
  setAlert: Dispatch<SetStateAction<AlertState>>;
  /** Inactive views stay mounted (hidden) so that a running submission keeps its state. */
  active: boolean;
}

const button =
  'flex cursor-pointer items-center rounded-xl border bg-gray-50 px-4 py-2 hover:bg-gray-100 active:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60';

export default function RunView({ setAlert, active }: RunViewProps) {
  const { scenarios, activeId, actions } = useWorkspace();
  // The scenario being submitted. Only one runs at a time, the backend works on one at a time.
  const [runningId, setRunningId] = useState<string | null>(null);
  const selected = scenarios.find((e) => e.id === activeId);

  /** Submits the scenario selected in the sidebar and waits until the backend is done with it. */
  const submit = async () => {
    if (runningId) return;
    // Read the scenario fresh, with the latest edits of the editor.
    const entry = actions.getScenario(activeId);
    if (!entry) return;
    const { id, name } = entry;
    const { config } = entry.scenario;
    setRunningId(id);
    actions.setIssuesFor(id, {});
    try {
      const response = await sendData(config);
      if (response.success) {
        setAlert({ message: `${name} submitted successfully`, severity: 'success' });
        return;
      }
      // A validation error: mark the field, the sidebar and the editor show it.
      if (
        response.id &&
        response.field &&
        response.message &&
        (response.id in config.nodes || response.id in config.edges)
      ) {
        actions.setIssuesFor(id, {
          [response.id]: [{ field: response.field, message: response.message }],
        });
        setAlert({
          message: `${name}: invalid configuration: ${response.message}`,
          severity: 'warning',
        });
        return;
      }
      console.error('Unknown error: ', response);
      setAlert({
        message: `${name}: ${response.message ?? 'Submission failed. Please try again.'}`,
        severity: 'error',
      });
    } finally {
      setRunningId(null);
    }
  };

  const running = scenarios.find((e) => e.id === runningId);

  return (
    <main className={active ? 'min-h-0 grow overflow-y-auto px-8 py-6' : 'hidden'}>
      <button
        type="button"
        className={button}
        onClick={() => void submit()}
        disabled={runningId !== null}
        aria-busy={runningId !== null}
        title={running ? `${running.name} is being submitted` : undefined}
      >
        <SendOutlined />
        <span className="px-3">Submit {selected?.name ?? ''}</span>
        {runningId && <CircularProgress size={16} thickness={5} color="success" />}
      </button>
    </main>
  );
}
