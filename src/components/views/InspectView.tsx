import { InsightsOutlined, OpenInNew } from '@mui/icons-material';
import { useMemo } from 'react';
import { buildGrafanaResultsHref } from '../../api/grafana';
import { useScenario } from '../../scenario/context';
import { useWorkspace } from '../../scenario/workspaceContext';
import { WORLD_ID } from '../../scenario/model';

export default function InspectView() {
  // The configuration of the scenario selected in the sidebar.
  const { config } = useScenario();
  const { scenarios, activeId } = useWorkspace();
  const name = scenarios.find((e) => e.id === activeId)?.name ?? '';

  // World time range and simulation id, e.g. `/grafana/?var-simulation=...&from=...&to=...`
  const grafanaResultsHref = useMemo(() => {
    const world = config.nodes[WORLD_ID];
    if (!world) return '/grafana';
    return buildGrafanaResultsHref(world.data.start, world.data.end, world.data.simulation_id);
  }, [config]);

  return (
    <main className="min-h-0 grow overflow-y-auto px-8 py-6">
      <a
        className="inline-flex items-center rounded-xl border bg-gray-50 px-4 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none active:bg-gray-200"
        href={grafanaResultsHref}
        target="_blank"
        rel="noopener noreferrer"
        title="Opens the results in Grafana, in a new tab"
      >
        <InsightsOutlined />
        <span className="px-3">Results of {name}</span>
        <OpenInNew fontSize="small" className="text-gray-500" />
      </a>
    </main>
  );
}
