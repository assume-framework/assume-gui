/** Pure functions on the workspace, the list of scenarios. No React. */
import { WORLD_ID, createInitialScenario } from './model';
import { parseScenario } from './serialization';
import {
  WORKSPACE_FORMAT,
  type Scenario,
  type ScenarioEntry,
  type Workspace,
  type WorkspaceFile,
} from './types';

export function createEntry(name: string, scenario: Scenario = createInitialScenario()) {
  const entry: ScenarioEntry = { id: crypto.randomUUID(), name, scenario, issues: {} };
  return entry;
}

export function createWorkspace(scenario?: Scenario): Workspace {
  const entry = createEntry('Scenario 1', scenario);
  return { scenarios: [entry], activeId: entry.id };
}

/** `base`, or `base 2`, `base 3`, ... whichever is not taken yet. */
export function uniqueName(base: string, taken: Iterable<string>): string {
  const names = new Set(taken);
  if (!names.has(base)) return base;
  let n = 2;
  while (names.has(`${base} ${n}`)) n++;
  return `${base} ${n}`;
}

export function simulationId(scenario: Scenario): string {
  return scenario.config.nodes[WORLD_ID]?.data.simulation_id?.trim() ?? '';
}

/**
 * A copy of the scenario with its own simulation id, so that its results do not overwrite the
 * results of the original in the database.
 */
export function duplicateScenario(scenario: Scenario, takenIds: Iterable<string>): Scenario {
  const copy: Scenario = structuredClone(scenario);
  const world = copy.config.nodes[WORLD_ID];
  const id = simulationId(scenario);
  if (world && id) {
    const taken = new Set(takenIds);
    let n = 2;
    while (taken.has(`${id}_${n}`)) n++;
    world.data = { ...world.data, simulation_id: `${id}_${n}` };
  }
  return copy;
}

export function serializeWorkspace({ scenarios, activeId }: Workspace): string {
  const file: WorkspaceFile = {
    format: WORKSPACE_FORMAT,
    version: 1,
    activeId,
    scenarios: scenarios.map(({ id, name, scenario }) => ({ id, name, ...scenario })),
  };
  return JSON.stringify(file);
}

export function parseWorkspaceFile(text: string): Workspace {
  const raw = JSON.parse(text) as Partial<WorkspaceFile> | null;
  if (raw?.format !== WORKSPACE_FORMAT || raw.version !== 1) {
    throw new Error('Invalid workspace: unknown format or version');
  }
  if (!Array.isArray(raw.scenarios) || raw.scenarios.length === 0) {
    throw new Error('Invalid workspace: no scenarios');
  }
  const scenarios = raw.scenarios.map((s, i): ScenarioEntry => {
    const id = typeof s.id === 'string' && s.id ? s.id : crypto.randomUUID();
    const name = typeof s.name === 'string' && s.name ? s.name : `Scenario ${i + 1}`;
    return { id, name, scenario: parseScenario(s), issues: {} };
  });
  const activeId = scenarios.some((s) => s.id === raw.activeId)
    ? (raw.activeId as string)
    : scenarios[0].id;
  return { scenarios, activeId };
}
