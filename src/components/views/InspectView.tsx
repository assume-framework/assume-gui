import { OpenInNew } from '@mui/icons-material';
import { useMemo } from 'react';
import { useScenario } from '../../scenario/context';
import { useWorkspace } from '../../scenario/workspaceContext';
import { WORLD_ID } from '../../scenario/model';

export default function InspectView() {
  // The configuration of the scenario selected in the sidebar.
  const { config } = useScenario();
  const { scenarios, activeId } = useWorkspace();
  const name = scenarios.find((e) => e.id === activeId)?.name ?? '';

  const grafanaResultsHref = useMemo(() => {
    const { start, end, simulation_id } = config.nodes[WORLD_ID].data;
    const toIso = (value: string) => {
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? '' : date.toISOString();
    };
    const params = new URLSearchParams({
      from: toIso(start),
      to: toIso(end),
      'var-simulation': simulation_id ?? '',
    });
    return `/grafana/?${params.toString()}`;
  }, [config]);
  const embeddedHref = `${grafanaResultsHref}&kiosk=true`;

  return (
    <main className="flex min-h-0 grow flex-col gap-4 px-8 py-6">
      <iframe
        key={embeddedHref}
        src={embeddedHref}
        title={`Grafana results of ${name}`}
        className="min-h-0 w-full grow rounded-xl border"
      />
      <div className="flex items-center">
        <a
          className="inline-flex items-center rounded-xl border bg-gray-50 px-4 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:outline-none active:bg-gray-200"
          href={grafanaResultsHref}
          target="_blank"
          rel="noopener noreferrer"
          title="Opens the results in Grafana, in a new tab"
        >
          <span className="pr-3">Open in a new tab</span>
          <OpenInNew fontSize="small" className="text-gray-500" />
        </a>
      </div>
    </main>
  );
}
