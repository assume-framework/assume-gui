import { createContext, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { GraphActions } from '../components/graph/useGraphActions';
import type { ScenarioContextValue } from './context';
import { saveScenarios } from './storage';
import type { Issues, Scenario, ScenarioEntry, Workspace } from './types';
import { createEntry, duplicateScenario, simulationId, uniqueName } from './workspace';

/** Everything that changes the list of scenarios. All functions are stable. */
export interface WorkspaceActions {
  /** Shows the scenario in the editor. */
  select: (id: string) => void;
  /** Adds a scenario (a fresh one if none is given) and shows it in the editor. */
  add: (scenario?: Scenario, name?: string) => void;
  /** Adds a copy of the scenario, with its own simulation id, and shows it in the editor. */
  duplicate: (id: string) => void;
  rename: (id: string, name: string) => void;
  /** Removes the scenario. The last one cannot be removed. */
  remove: (id: string) => void;
  setIssuesFor: (id: string, issues: Issues) => void;
  /** The scenario as it is now, including unsaved edits in the editor. */
  getScenario: (id: string) => ScenarioEntry | undefined;
  /** Saves all scenarios to `localStorage`. */
  save: () => void;
}

export interface WorkspaceContextValue {
  /** All scenarios. The active one carries the configuration and issues of the editor. */
  scenarios: ScenarioEntry[];
  activeId: string;
  actions: WorkspaceActions;
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used inside a WorkspaceContext provider');
  return ctx;
}

/**
 * Owns the list of scenarios. The active scenario is edited in place: its configuration lives in
 * the scenario state and its drawing in React Flow, so the stored entry of the active scenario is
 * only brought up to date when it is left, saved or read.
 */
export function useWorkspaceState(
  initial: Workspace,
  editor: ScenarioContextValue,
  graph: GraphActions
): WorkspaceContextValue {
  const [workspace, setWorkspace] = useState(initial);
  // Read by the actions, so that they are stable and never see stale state, also when they are
  // called after an `await`, as the Run view does once a submission is done.
  const live = useRef({ workspace, editor, graph });
  useLayoutEffect(() => {
    live.current = { workspace, editor, graph };
  });

  const actions = useMemo<WorkspaceActions>(() => {
    const commit = (next: Workspace) => {
      live.current = { ...live.current, workspace: next };
      setWorkspace(next);
    };

    /** The workspace with the active entry brought up to date with the editor. */
    const snapshot = (): Workspace => {
      const { workspace: ws, editor: ed, graph: gr } = live.current;
      return {
        ...ws,
        scenarios: ws.scenarios.map((e) =>
          e.id === ws.activeId
            ? { ...e, scenario: { config: ed.config, layout: gr.getLayout() }, issues: ed.issues }
            : e
        ),
      };
    };

    /** Commits the workspace with the given entry loaded into the editor. */
    const activate = (ws: Workspace, entry: ScenarioEntry) => {
      live.current.editor.actions.replaceConfig(entry.scenario.config, entry.issues);
      live.current.graph.replaceGraph(entry.scenario);
      commit({ ...ws, activeId: entry.id });
    };

    const addEntry = (ws: Workspace, scenario: Scenario | undefined, name: string) => {
      const entry = createEntry(
        uniqueName(
          name,
          ws.scenarios.map((e) => e.name)
        ),
        scenario
      );
      activate({ ...ws, scenarios: [...ws.scenarios, entry] }, entry);
    };

    return {
      select: (id) => {
        if (id === live.current.workspace.activeId) return;
        const ws = snapshot();
        const entry = ws.scenarios.find((e) => e.id === id);
        if (entry) activate(ws, entry);
      },
      add: (scenario, name = 'Scenario') => addEntry(snapshot(), scenario, name),
      duplicate: (id) => {
        const ws = snapshot();
        const source = ws.scenarios.find((e) => e.id === id);
        if (!source) return;
        const copy = duplicateScenario(
          source.scenario,
          ws.scenarios.map((e) => simulationId(e.scenario))
        );
        addEntry(ws, copy, `${source.name} (copy)`);
      },
      rename: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const ws = live.current.workspace;
        commit({
          ...ws,
          scenarios: ws.scenarios.map((e) => (e.id === id ? { ...e, name: trimmed } : e)),
        });
      },
      remove: (id) => {
        const ws = snapshot();
        const index = ws.scenarios.findIndex((e) => e.id === id);
        if (index < 0 || ws.scenarios.length <= 1) return;
        const rest = ws.scenarios.filter((e) => e.id !== id);
        if (id === ws.activeId) {
          activate({ ...ws, scenarios: rest }, rest[Math.min(index, rest.length - 1)]);
        } else {
          commit({ ...ws, scenarios: rest });
        }
      },
      setIssuesFor: (id, issues) => {
        const ws = live.current.workspace;
        if (id === ws.activeId) {
          live.current.editor.actions.setIssues(issues);
          return;
        }
        commit({
          ...ws,
          scenarios: ws.scenarios.map((e) => (e.id === id ? { ...e, issues } : e)),
        });
      },
      getScenario: (id) => snapshot().scenarios.find((e) => e.id === id),
      save: () => saveScenarios(snapshot().scenarios),
    };
  }, []);

  const { config, issues } = editor;
  const scenarios = useMemo(
    () =>
      workspace.scenarios.map((e) =>
        e.id === workspace.activeId ? { ...e, scenario: { ...e.scenario, config }, issues } : e
      ),
    [workspace, config, issues]
  );

  return useMemo(
    () => ({ scenarios, activeId: workspace.activeId, actions }),
    [scenarios, workspace.activeId, actions]
  );
}
