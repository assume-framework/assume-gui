import { parseScenarioFile } from './serialization';
import type { Workspace } from './types';
import { createWorkspace, parseWorkspaceFile, serializeWorkspace } from './workspace';

/** All scenarios, see {@link WorkspaceFile}. */
export const WORKSPACE_KEY = 'scenarios';
/** A single scenario, as saved before there were several. Read once, then replaced. */
export const LEGACY_SCENARIO_KEY = 'flow';

/** The saved scenarios, or one fresh scenario if nothing (valid) was saved. */
export const loadWorkspace = (): Workspace => {
  const saved = localStorage.getItem(WORKSPACE_KEY);
  if (saved) {
    try {
      return parseWorkspaceFile(saved);
    } catch (e) {
      console.warn('Discarding unreadable saved scenarios', e);
      localStorage.removeItem(WORKSPACE_KEY);
    }
  }
  const legacy = localStorage.getItem(LEGACY_SCENARIO_KEY);
  if (legacy) {
    try {
      return createWorkspace(parseScenarioFile(legacy));
    } catch (e) {
      console.warn('Discarding unreadable saved flow', e);
      localStorage.removeItem(LEGACY_SCENARIO_KEY);
    }
  }
  return createWorkspace();
};

export const saveWorkspace = (workspace: Workspace) => {
  localStorage.setItem(WORKSPACE_KEY, serializeWorkspace(workspace));
  localStorage.removeItem(LEGACY_SCENARIO_KEY);
};
